import { test } from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { Context } from '@deepseek-ai/cordis'
import { AttachmentId, AttachmentStore } from '@deepseek-ai/dsh-attachment'
import { LlmRuntime, LlmAdapter, type GenerateOptions } from '@deepseek-ai/dsh-llm'
import { mountTools } from './host-runtime.ts'
import { executeOne } from './execute-one.ts'
import * as plugin from '../src/index.ts'
import { newWorkbook } from '../src/exceljs.ts'
import { RecoveryStore } from '../src/resheet/storage.ts'
import { createReSheet } from '../src/resheet/index.ts'
import { alignGrid, gridHint, detectLines } from '../src/resheet/grid-lines.ts'
import { headerText, normalize, parseGrid, type SheetIR } from '../src/resheet/sheet.ts'
import { inferFormulas } from '../src/resheet/inference.ts'
import { changeSheet, evaluate } from '../src/resheet/calculate.ts'
import { workbookBytes } from '../src/resheet/workbook.ts'
import { recover, visionProvider } from '../src/resheet/recognition.ts'
import { IncompleteGrid, planBands, readBands } from '../src/resheet/long-table.ts'
import { stitch } from '../src/resheet/stitch.ts'
import { buildCalculator, simulate, adjustedText } from '../src/resheet/simulation.ts'
import { readReview, verifyLocal } from '../src/resheet/hybrid.ts'
import { regions } from '../src/resheet/ocr-layout.ts'

const source = { type: 'screenshot' as const, width: 800, height: 320, path: 'sales.png' }
const headers = ['商品', '单价', '销量', '销售额', '单位成本', '总成本', '利润', '利润率']
const sales = [headers,
  ['A', 100, 50, '5,000.00', 60, 3000, 2000, '40%'],
  ['B', 200, 30, 6000, 120, 3600, 2400, '40%'],
  ['C', 150, 40, 6000, 100, 4000, 2000, '33.33%']]
function grid(rows: (number | string)[][]) {
  const edges = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n * 1000)
  return { x: edges(rows[0].length), y: edges(rows.length), rows: rows.map(row => row.map(String)) }
}
const make = (rows = sales) => inferFormulas(parseGrid(grid(rows), source, 'test'))
const get = (sheet: SheetIR, address: string) => sheet.cells.find(c => c.address === address)!

test('local mode has no vision dependency and cannot escalate or fall back to a full image', async () => {
  const tools=new Map()
  let network=0
  const ctx={
    get:(name:string)=>{
      if (name==='attachments') return {readImage:async()=>({data:Buffer.from('not a grid')})}
      if (name==='llm') network++
    },
    effect:(fn:()=>void)=>fn(),
    tools:{register(def){tools.set(def.name,def)}},
  } as unknown as Context
  const agent={id:'private',session:{deriveMessages:()=>[{role:'user',source:{kind:'user'},content:[{type:'image',attachment:image}]}]}}
  createReSheet(ctx,{persistReSheet:false,resheetMode:'local'}).registerTools()
  const run=(mode:string)=>tools.get('excel_resheet').execute({mode},{agent})
  await assert.rejects(run('auto'),/本地 OCR/)
  await assert.rejects(run('vision'),/发送范围/)
  await assert.rejects(run('hybrid'),/发送范围/)
  assert.equal(network,0)
})

test('hybrid review sees only flagged cells and preserves disagreement, history and literal Excel text', async () => {
  const local={...grid(sales),headerRow:1,issues:new Map([['E2',{reason:'unclear',alternative:'80'}]])}
  const {sheet}=await verifyLocal(local,source,'draft',true,async cells=>{
    assert.deepEqual(cells.map(c=>c.address),['E2'])
    return {values:['=B2*C2']}
  })
  assert.equal(get(sheet,'E2').value,60)
  assert.deepEqual(sheet.recognition,{mode:'hybrid',reviewed:1,failed:0})
  assert.equal(sheet.warnings[0].address,'E2')
  const confirmed=changeSheet(sheet,[{address:'E2',action:'review'}])
  assert.equal(get(confirmed,'E2').formula,undefined)
  assert.equal(get(confirmed,'E2').value,'=B2*C2')
  const book=newWorkbook()
  await book.xlsx.load(await workbookBytes(confirmed))
  assert.equal(book.getWorksheet('ReSheet')!.getCell('E2').formula,undefined)
  assert.equal(book.getWorksheet('Original')!.getCell('E2').value,'60')
  assert.equal(book.getWorksheet('OCR')!.getCell('D2').value,'=B2*C2')
  assert.equal(get(sheet,'E2').value,60)
})

test('hybrid review keeps arithmetic conflicts even when both readers agree and skips clean sheets',async()=>{
  let calls=0
  const review=async cells=>{calls++;assert.deepEqual(cells.map(c=>c.address),['D4']);return {values:['6500']}}
  await verifyLocal({...grid(sales),headerRow:1,issues:new Map()},source,'ok',true,review)
  assert.equal(calls,0)
  const rows=[['商品','单价','数量','总价'],['A',100,20,2000],['B',200,30,6000],['C',150,40,6500],['D',300,10,3000]]
  const {sheet}=await verifyLocal({...grid(rows),headerRow:1,issues:new Map()},source,'bad',true,review)
  inferFormulas(sheet)
  assert.equal(get(sheet,'D4').value,6500)
  assert.equal(get(sheet,'D4').status,'conflict')
  assert.equal(get(sheet,'D4').ocr?.review,'6500')
  assert.equal(calls,1)
})

test('hybrid enforces a crop budget, validates all readings and honors cancellation',async()=>{
  const data={...grid(sales),headerRow:1,issues:new Map(make().cells.map(c=>[c.address,{reason:'unclear'}]))}
  let seen=0
  const invalid=await verifyLocal(data,source,'bad',false,async cells=>{seen=cells.length;return {values:['1']}})
  assert.equal(seen,8)
  assert.equal(invalid.sheet.recognition?.failed,8)
  assert.equal(invalid.sheet.warnings.length,32)
  assert.equal(get(invalid.sheet,'B2').value,100)
  assert.throws(()=>readReview({values:[1]},1),/格式/)
  assert.throws(()=>readReview({values:['x'.repeat(4097)]},1),/格式/)
  const controller=new AbortController()
  await assert.rejects(verifyLocal(data,source,'aborted',false,async()=>{
    controller.abort(new Error('stop'));return {values:[]}
  },controller.signal),/stop/)
})

test('local layout only joins rectangular gaps supported by visible rules',()=>{
  const pixels=new Uint8Array(90*90).fill(255)
  for(let y=0;y<90;y++) for(let x=0;x<90;x++){
    if ((x===30 && y>=30) || x===60 || (y===30 && x<60) || y===60) pixels[y*90+x]=0
  }
  const edges=[0,30,60,90]
  assert.deepEqual(regions(pixels,90,edges,edges).mergedRanges,['A1:B1','C1:C2'])
  for(let y=0;y<30;y++)pixels[y*90+60]=255
  assert.throws(()=>regions(pixels,90,edges,edges),/合并区域/)
})

test('PNG rules correct displaced vision boundaries even when the screenshot has margins', async () => {
  const png = await readFile(new URL('../examples/resheet-conflict.png', import.meta.url))
  const rows = [['商品','单价','数量','总价'], ['A','100','20','2000'], ['B','200','30','6000'],
    ['C','150','40','6500'], ['D','300','10','3000']]
  const initial = { rows, x: [0,250,500,750,1000], y: [0,100,300,500,700,1000] }
  assert.deepEqual(gridHint(detectLines(png, 736, 400)), { rows: 5, columns: 4 })
  assert.equal(gridHint(detectLines(png.subarray(0, 70), 736, 400)), undefined)
  assert.equal(gridHint({ x: [0, 110, 300], y: [0, 500, 1000] }), undefined)
  const corrected = alignGrid(initial, png, 736, 400)
  const sheet = parseGrid(corrected, { ...source, width: 736, height: 400 }, 'offset')
  assert.deepEqual(get(sheet, 'D4').bbox, { x: 528, y: 232, width: 160, height: 64 })
  assert.equal(alignGrid(initial, png.subarray(0, 70), 736, 400), initial)
  const mismatch = { ...initial, rows: rows.slice(1) }
  assert.equal(alignGrid(mismatch, png, 736, 400), mismatch)
  const blank = rows.map(r => [...r])
  blank[4][1] = ''
  const checked = alignGrid({ rows: blank, mergedRanges: ['A5:B5'] }, png, 736, 400)
  assert.deepEqual(parseGrid(checked,source,'test').mergedRanges, [])
})

test('embedded spreadsheet skips the chat chrome and UI headers but retains visible empty rows', async () => {
  const data = await readFile(new URL('../assets/panel-preview.png', import.meta.url))
  const rules = detectLines(data,1440,860)
  assert.deepEqual(gridHint(rules),{rows:10,columns:5})
  assert.ok(Math.abs(rules!.x[0]*1.44-543)<3)
  assert.ok(Math.abs(rules!.y[0]*0.86-459)<3)
  assert.equal(gridHint({x:[0,500,1000], y:[0,400,600,800,1000]}),undefined)
  const mismatched = {rows:[['A','B'],['C','D']]}
  assert.equal(alignGrid(mismatched,data,1440,860),mismatched)
})

test('normalization keeps IDs and source tokens, checks boundaries and protects merged cells', () => {
  for (const [text, expected] of [['0012', '0012'], ['1234567890123456', '1234567890123456'], ['￥1,234.50', 1234.5],
    ['(1,235)', -1235], ['0.25亿元', 25000000], ['1.2万', 12000], ['50％', 0.5], ['2024年2月29日', '2024-02-29'],
    ['2023/2/29', '2023/2/29'], ['1,23', '1,23'], ['', null], ['=1+1', '=1+1']] as const) {
    assert.equal(normalize(text).value, expected)
  }
  const data = grid([['标题', ''], ['编号', '金额'], [1234, '4,500.00']])
  const sheet = parseGrid({ ...data, headerRow: 2, mergedRanges: ['A1:B1'], uncertain: ['B3'] }, source, 'test')
  assert.equal(get(sheet, 'A1').bbox.width, 800)
  assert.equal(get(sheet, 'A3').value, '1234')
  assert.equal(get(sheet, 'B3').confidence, null)
  assert.equal(sheet.warnings[0].address, 'B3')
  assert.throws(() => parseGrid({ ...data, x: [0, 100, 99] }, source, 'test'))
  assert.throws(() => parseGrid({ ...data, mergedRanges: ['A2:B2'] }, source, 'test'))
  assert.throws(() => parseGrid({ ...data, mergedRanges: ['A1:XFD9999'] }, source, 'test'))
  assert.throws(() => changeSheet(sheet, [{ address: 'B1', value: 'x' }]))
})

test('multi-level headers inherit vertical roles, ID formatting and units without copying OCR text', () => {
  const rows = [['编号','单价（元）','销售情况',''], ['','','数量','销售额（万元）'],
    ['1234','200','100','2'],['2323','300','100','3'],['3141','100','400','4']]
  const sheet = inferFormulas(parseGrid({ ...grid(rows), headerRow:2, mergedRanges:['A1:A2','B1:B2','C1:D1'] }, source, 'nested'))
  assert.equal(headerText(sheet,1),'单价（元）')
  assert.equal(get(sheet,'A3').value,'1234')
  assert.equal(get(sheet,'B2').rawText,'')
  assert.equal(get(sheet,'B2').coveredBy,'B1')
  assert.equal(get(sheet,'D3').formula,'=(B3*C3)/10000')
  assert.equal(get(changeSheet(sheet,[{address:'B3', value:'350'}]),'D3').value,3.5)
})

test('total margin follows verified totals, preserves disagreements and avoids zero divisors', () => {
  const rows = [['部门','销售收入','销售成本','毛利','毛利率'],['一',100,60,40,'40%'],
    ['二',200,230,'(30)','-15%'],['三',300,250,50,'16.67%']]
  const totals = (rate: string) => make([...rows,['合计',600,540,60,rate]])
  const sheet = totals('10%')
  assert.equal(get(sheet,'E5').formula,'=D5/B5')
  assert.equal(get(changeSheet(sheet,[{address:'C3',value:'200'}]),'E5').value,0.15)
  const conflict = get(totals('12%'),'E5')
  assert.equal(conflict.status,'conflict')
  assert.equal(conflict.value,0.12)
  assert.equal(conflict.formula,undefined)
  const zero = make([...rows,['冲销',-600,-540,-60,'10%'],['合计',0,0,0,'0%']])
  assert.equal(get(zero,'E6').formula,undefined)
  const incomplete = make([...rows,['合计',600,'',60,'10%']])
  assert.equal(get(incomplete,'E5').formula,'=D5/B5')
  const missing = make([...rows,['合计',600,540,'','10%']])
  assert.equal(get(missing,'E5').formula,undefined)
})

test('directed recovery keeps other explanations for review, propagates edits and rejects cycles atomically', async () => {
  const sheet = make()
  assert.equal(sheet.cells.filter(c => c.formula).length, 12)
  assert.equal(get(sheet, 'D2').formula, '=B2*C2')
  assert.equal(get(sheet, 'H4').formula, '=G4/D4')
  assert.ok(sheet.formulas.some(g => g.expressions.D2 === '=F2+G2'))
  assert.throws(() => changeSheet(sheet, [{ address: 'B2', value: '99' }, { address: 'C2', value: '=G2' }]), /循环/)
  assert.throws(() => changeSheet(sheet, [{ address: 'C2', value: '0' }]), /除数/)
  assert.throws(() => changeSheet(sheet, [{ address: 'C2', value: '=WEBSERVICE("https://example.com")' }]))
  assert.equal(get(sheet, 'B2').value, 100)
  const changed = changeSheet(sheet, [{ address: 'C2', value: '60' }])
  assert.deepEqual(['D2', 'F2', 'G2', 'H2'].map(a => get(changed, a).value), [6000, 3600, 2400, 0.4])
  assert.equal(get(changed, 'C2').rawText, '50')
  const book = newWorkbook()
  await book.xlsx.load(await workbookBytes(changed))
  assert.equal(book.worksheets[0].getCell('D2').formula, 'B2*C2')
  assert.equal(book.worksheets[0].getCell('D2').result, 6000)
  assert.equal(book.worksheets[0].getCell('H4').numFmt, '0.00%')
  assert.equal(book.worksheets[1].getCell('D2').value, '5,000.00')
})

test('inverse identities do not turn known inputs into pending outputs in either column order', () => {
  for (const first of [true, false]) {
    const sheet = make([['商品', '销售额', '总成本', '利润'], ['A', 5000, 3000, 2000],
      ['B', 6000, 3600, 2400], ['C', 6000, 4000, 2000]].map(row => first ? row : row.reverse()))
    const output = first ? 'D2' : 'A2'
    const cost = first ? 'C2' : 'B2'
    assert.equal(get(sheet, cost).status, 'recognized')
    assert.equal(get(sheet, output).formula, first ? '=B2-C2' : '=C2-B2')
    assert.equal(get(changeSheet(sheet, [{ address: cost, value: '2700' }]), output).value, 2300)
  }
})

test('6500 mismatch stays unchanged until explicitly accepted, including after column confirmation', () => {
  const sheet = make([['商品', '单价', '数量', '总价'], ['A', 100, 20, 2000], ['B', 200, 30, 6000],
    ['C', 150, 40, 6500], ['D', 300, 10, 3000]])
  assert.equal(get(sheet, 'D4').status, 'conflict')
  const applied = changeSheet(sheet, [{ address: 'D2', action: 'column' }])
  assert.equal(get(applied, 'D4').value, 6500)
  assert.equal(get(applied, 'D4').formula, undefined)
  assert.equal(get(applied, 'D5').formula, '=B5*C5')
  const fixed = changeSheet(applied, [{ address: 'D4', action: 'accept' }])
  assert.equal(get(fixed, 'D4').value, 6000)
  assert.equal(get(fixed, 'D4').rawText, '6500')
  assert.equal(get(changeSheet(fixed, [{ address: 'D4', action: 'keep' }]), 'D4').value, 6500)
})

test('few samples, equal alternatives and uncertain readings cannot create silent formulas', () => {
  assert.equal(get(make(sales.slice(0, 3)), 'D2').status, 'pending')
  const ambiguous = make([['单价', '数量', '数量', '金额'], [4, 2, 2, 8], [6, 3, 3, 18], [2, 8, 8, 16]])
  assert.equal(get(ambiguous, 'D2').status, 'pending')
  const uncertain = inferFormulas(parseGrid({ ...grid(sales), uncertain: ['C2'] }, source, 'test'))
  assert.equal(get(uncertain, 'D2').formula, undefined)
  assert.equal(get(uncertain, 'G2').formula, undefined)
})

test('arithmetic, summary functions, percentages, growth and literal strings survive export', async () => {
  const sheet = make([['项目', '上期', '本期', '增长率'], ['=2*3', 100, 110, '10%'],
    ['B', 50, 100, '100%'], ['C', 200, 180, '-10%'], ['合计', 350, 390, '']])
  assert.equal(get(sheet, 'B5').formula, '=SUM(B2:B4)')
  assert.equal(get(sheet, 'D2').formula, '=(C2-B2)/B2')
  for (const [fn, answer] of [['SUM', 350], ['AVERAGE', 350/3], ['MIN', 50], ['MAX', 200]] as const) {
    assert.equal(evaluate(`=${fn}($B$2:B4)`, id => get(sheet, id).value), answer)
  }
  const book = newWorkbook()
  await book.xlsx.load(await workbookBytes(sheet))
  assert.equal(book.worksheets[0].getCell('A2').formula, undefined)
  assert.equal(book.worksheets[0].getCell('A2').value, '=2*3')
})

test('ReSheetBench: 100 generated profit sheets, ten deterministic input perturbations per sheet', () => {
  let seed = 104729
  function draw() {
    seed = (seed * 16807) % 2147483647
    return seed % 100 + 1
  }
  for (let sample = 0; sample < 100; sample++) {
    const rows = Array.from({ length: 6 }, (_, i) => {
      const p = draw() + 100, q = draw(), c = draw()
      return [String.fromCharCode(65 + i), p, q, p*q, c, c*q, (p-c)*q, ((p-c)/p*100).toFixed(2) + '%']
    })
    const sheet = make([headers, ...rows])
    assert.equal(sheet.cells.filter(c => c.formula).length, 24)
    for (let trial = 0; trial < 10; trial++) {
      const p = draw()+100, q = draw(), c = draw(), r = draw() % 6 + 2
      const updated = changeSheet(sheet, [{ address: 'B'+r, value: String(p) }, { address: 'C'+r, value: String(q) },
        { address: 'E'+r, value: String(c) }])
      assert.deepEqual(['D','F','G','H'].map(col => get(updated, col+r).value), [p*q, q*c, (p-c)*q, (p-c)/p])
    }
  }
})

const image = { attachmentId: AttachmentId('fake-image'), width: 800, height: 320, mediaType: 'image/png' as const, bytes: 3 }

test('long-table planner respects separators, limits fan-out and covers each row once', () => {
  const makeGrid = (count: number) => ({
    x: Array.from({length:9},(_,i) => i*125),
    y: Array.from({length:count+1},(_,i) => i*1000/count),
    cuts: Array.from({length:count-1},(_,i) => i+1),
  })
  assert.equal(planBands(makeGrid(47)), undefined)
  assert.equal(planBands(makeGrid(600)), undefined)
  assert.equal(planBands({...makeGrid(130), cuts:[1,2,3]}), undefined)
  const geometry = makeGrid(130)
  geometry.cuts = geometry.cuts.filter(c => c !== 26)
  const bands = planBands(geometry)!
  assert.equal(bands.length,5)
  assert.notEqual(bands[0].end,26)
  assert.deepEqual(bands.flatMap(({start,end}) => Array.from({length:end-start},(_,i)=>start+i)),
    Array.from({length:130},(_,i)=>i))
})

test('out-of-order sections retain duplicate rows, local evidence and merges, and retry only the short section', async () => {
  const bands = [{start:0,end:2},{start:2,end:4},{start:4,end:6}]
  const refs = bands.map(b=>({...image,name:String(b.start)}))
  const attempts = [0,0,0]
  let release!: () => void
  const slow = new Promise<void>(resolve=>{release=resolve})
  let running = 0, max = 0
  const result = await readBands(bands,2,async b=>refs[bands.indexOf(b)],{
    async recognize(ref,signal,hint) {
      const i = refs.indexOf(ref as typeof refs[number])
      attempts[i]++
      max = Math.max(max,++running)
      try {
        assert.equal(hint?.section,i===0?'first':'body')
        assert.equal(signal?.aborted,false)
        if (i === 0) {
          await slow
          return { rows:[['商品','数量'],['梨','20']],headerRow:1,fields:['input','qty'] }
        }
        if (i === 1) return { rows:attempts[i]===1 ? [['梨','20']] : [['梨','20'],['茶','50']], uncertain:['B2'] }
        release()
        return {rows:[['备注',''],['奶','40']],mergedRanges:['A1:B1'],confidence:{B2:0.4}}
      } finally { running-- }
    },
  })
  assert.deepEqual(attempts,[1,2,1])
  assert.equal(result.calls,4)
  assert.equal(max,2)
  const sheet = parseGrid({...grid(result.grid.rows), ...result.grid},source,'split')
  assert.equal(sheet.rows,6)
  assert.equal(get(sheet,'A2').value,get(sheet,'A3').value)
  assert.deepEqual(sheet.mergedRanges,['A5:B5'])
  assert.equal(get(sheet,'B5').coveredBy,'A5')
  assert.equal(get(sheet,'B6').confidence,0.4)
  assert.deepEqual(sheet.warnings.map(w=>w.address),['B4','B6'])
})

test('partial, cancelled and invalid responses never create a partial worksheet', async () => {
  const bands = [{start:0,end:1},{start:1,end:2}]
  const crop = async (b: typeof bands[number])=>({...image,name:String(b.start)})
  let firstCalls=0, lastCalls=0
  await assert.rejects(readBands(bands,2,crop,{async recognize(ref) {
    if (ref.name==='0') {firstCalls++; return {rows:[['a','b']]}}
    lastCalls++
    throw new IncompleteGrid('invalid JSON')
  }}),/第 2–2 行.*invalid JSON/)
  assert.equal(firstCalls,1)
  assert.equal(lastCalls,2)
  await assert.rejects(readBands(bands,2,crop,{async recognize() {
    return {rows:[['a','b']],mergedRanges:['A1:A2']}
  }}), /超出范围/)
  let calls=0
  await assert.rejects(readBands(bands,2,crop,{async recognize() {calls++}},AbortSignal.abort()),{name:'AbortError'})
  assert.equal(calls,0)
})

test('vision calls propagate the conversation ID and isolate standalone requests', async () => {
  const ids: string[] = []
  const ctx = { get: () => ({
    async *stream(options: GenerateOptions) {
      ids.push(String(options.sessionId))
      yield { type: 'text-delta', text: JSON.stringify(grid(sales)) }
    },
  }) } as unknown as Context
  const route = { provider: 'test', model: 'vision' }
  await visionProvider(ctx, route, 'active-session').recognize(image)
  await visionProvider(ctx, route).recognize(image)
  await visionProvider(ctx, route).recognize(image)
  assert.equal(ids[0], 'active-session')
  assert.match(ids[1], /^[a-f0-9-]{36}$/i)
  assert.notEqual(ids[1], ids[2])
})

test('pasted screenshot uses the latest user message only', async () => {
  const ctx = { get: () => ({}) } as unknown as Context
  const message = { role: 'user', source: { kind: 'user' }, content: [{ type: 'image', attachment: image }] }
  const messages = [message]
  const agent = { id: 'a', session: { deriveMessages: () => messages } }
  const provider = { recognize: async () => grid(sales) }
  const { sheet } = await recover(ctx, agent, provider)
  assert.equal(get(sheet, 'D2').bbox.x, 300)
  messages.push({ ...message, content: [] })
  await assert.rejects(recover(ctx, agent, provider), /粘贴/)
})

test('three ordered screenshots preserve legitimate duplicates, local coordinates and IDs without headers', () => {
  const header = ['编号','单价','数量','总价']
  const a = [101,4,2,8], b = [102,6,3,18], c = [103,8,4,32], d = [104,9,3,27], e = [105,1,3,3]
  const first = parseGrid(grid([header,a,a,b,c]),source,'one')
  const second = parseGrid({ ...grid([header,b,c,d]), uncertain:['D3'], confidence:{B2:0.4} },
    { ...source, width:400 },'two')
  const third = parseGrid({ ...grid([c,d,e]),headerRow:0 },{ ...source,height:180 },'three')
  const result = inferFormulas(stitch([first,second,third]))
  assert.deepEqual(result.source.pages?.map(p=>p.rowMap),[[1,2,3,4,5],[1,4,5,6],[5,6,7]])
  assert.deepEqual(result.cells.filter(c=>c.address[0]==='A').map(c=>c.value),['编号','101','101','102','103','104','105'])
  assert.equal(get(result,'D7').formula,'=B7*C7')
  assert.equal(get(result,'B4').confidence,0.4)
  assert.deepEqual(result.warnings.map(w=>w.address),['B4','D5'])
  assert.deepEqual(result.source.pages![1].repeatedBoxes[7],get(second,'D2').bbox)
  assert.deepEqual(get(result,'D6').bbox,get(second,'D4').bbox)
  assert.deepEqual(get(result,'C7').bbox,get(third,'C3').bbox)
})

test('only exact, unique overlap runs can be dropped without user input', () => {
  const h = ['商品','数量'], a = ['A',1], b = ['B',2], c = ['C',3], d = ['D',4]
  const page = (...rows: (string|number)[][]) => parseGrid(grid([h,...rows]),source,'t')
  const left = page(a,b,c)
  assert.throws(()=>stitch([left,page(c,d)]),/overlapRows/)
  assert.throws(()=>stitch([left,page(b,['C',9],d)]),/overlapRows/)
  assert.throws(()=>stitch([left,page(b,['C',9],d)],[2]),/不一致/)
  assert.throws(()=>stitch([left,page(b,c)]),/没有新增/)
  assert.throws(()=>stitch([page(a,b,b),page(b,b,c)]),/overlapRows/)
  assert.throws(()=>stitch([page(a,b,c,b,c),page(b,c,d)]),/overlapRows/)
  assert.throws(()=>stitch([left,parseGrid(grid([['商品','金额'],b,c,d]),source,'x')]),/表头/)
  assert.throws(()=>stitch([left,parseGrid(grid(sales),source,'x')]),/列数/)
  assert.equal(stitch([left,page(c,d)],[0]).rows,6)
  assert.equal(stitch([left,page(c,d)],[1]).rows,5)
  assert.equal(stitch([left,page(d)],[0]).rows,5)
})

test('stitch repeated merged headings once and reject inconsistent merges across the join', () => {
  const header = [['产品',''],['名称','价格']]
  const first = parseGrid({ ...grid([...header,['A',1],['B',2],['C',3]]),headerRow:2,mergedRanges:['A1:B1'] },source,'a')
  const next = { ...grid([...header,['B',2],['C',3],['备注','']]),headerRow:2 }
  const second = parseGrid({ ...next,mergedRanges:['A1:B1','A5:B5'] },source,'b')
  const joined = stitch([first,second])
  assert.deepEqual(joined.mergedRanges,['A1:B1','A6:B6'])
  assert.equal(get(joined,'B6').coveredBy,'A6')
  assert.throws(()=>stitch([first,parseGrid(next,source,'x')]),/合并结构/)
  const across = parseGrid({ ...next,mergedRanges:['A1:B1','B4:B5'] },source,'x')
  assert.throws(()=>stitch([first,across]),/跨越拼接/)
})

test('pasted multi-page drafts reopen by owner and never pollute the single-image cache', async () => {
  const file = join(await mkdtemp(join(tmpdir(),'rs-pages-')), 'state.sqlite')
  const refs = [image,{ ...image, attachmentId:AttachmentId('page-two') }]
  const agent = { id:'alice', model:{ current:()=>({provider:'p',model:'m'}) },
    session:{ deriveMessages:()=>[{role:'user',source:{kind:'user'},content:refs.map(attachment=>({type:'image',attachment}))}] } }
  const definitions = new Map()
  let scans = 0
  const ctx = {
    get: (key: string) => key === 'attachments' ? {
      readImage: async ref => ({data:Buffer.from(ref.attachmentId)}),
    } : { async *stream() {
      const rows = ++scans === 2 ? [headers,sales[2],sales[3],['D',2,5,10,1,5,5,'50%']] : sales
      yield {type:'text-delta',text:JSON.stringify(grid(rows))}
    } },
    effect:(cb:()=>void)=>cb(),tools:{register(def){definitions.set(def.name,def)}},
  } as unknown as Context
  const store = new RecoveryStore(file)
  createReSheet(ctx,{},store).registerTools()
  const run = (args={}) => definitions.get('excel_resheet').execute(args,{agent})
  await assert.rejects(run({overlapRows:[0,0]}),/overlapRows/)
  const multi = await run()
  assert.equal(multi.rows,5)
  assert.equal(multi.savedLocally,true)
  refs.pop()
  assert.equal((await run()).rows,4)
  assert.equal(scans,3)
  refs.push(image)
  await assert.rejects(run(),/重复截图/)
  assert.equal(scans,3)
  store.close()
  const reopen = new RecoveryStore(file)
  const api = createReSheet(ctx,{},reopen)
  const read = (page:number,owner='alice')=>api.command({agent:{id:owner},rawInput:JSON.stringify({
    id:multi.recoveryId,action:'image',page,
  })})
  assert.equal((await read(2,'bob')).kind,'error')
  assert.equal((await read(3)).kind,'error')
  assert.equal(JSON.parse((await read(2)).text).image,'data:image/png;base64,'+Buffer.from('page-two').toString('base64'))
  reopen.close()
})

test('cache reuses original recognition only in the same conversation, attachment, route and inference mode', async () => {
  let requests = 0
  const definitions = new Map()
  const ctx = {
    get: (name: string) => name === 'attachments' ? {} : {
      async *stream() {
        requests++
        yield { type: 'text-delta', text: JSON.stringify(grid(sales)) }
      },
    },
    effect: (fn: () => void) => fn(),
    tools: { register(def) { definitions.set(def.name, def) } },
  } as unknown as Context
  createReSheet(ctx, { persistReSheet: false }).registerTools()
  const attachment = { ...image }
  const session = { deriveMessages: () => [{ role: 'user', source: { kind: 'user' }, content: [{ type: 'image', attachment }] }] }
  const route = { provider: 'test', model: 'first' }
  const agent = { id: 'a', session, model: { current: () => route } }
  const call = (args = {}) => definitions.get('excel_resheet').execute(args, { agent })
  const original = await call()
  await definitions.get('excel_recalculate').execute({ recoveryId: original.recoveryId, column: 'E', factor: 0.9, commit: true }, { agent })
  const copy = await call()
  assert.notEqual(copy.recoveryId, original.recoveryId)
  assert.equal(copy.timing.mode, 'cache')
  const review = await definitions.get('excel_review_recovery').execute({ recoveryId: copy.recoveryId, address: 'E2' }, { agent })
  assert.equal(review.cell.value, 60)
  assert.equal(requests, 1)
  await call({ fresh: true })
  await call({ inferFormulas: false })
  agent.id = 'b'
  await call()
  route.model = 'other'
  await call()
  attachment.attachmentId = AttachmentId('other')
  await call()
  assert.equal(requests, 6)
})

test('real DSH registry, simulated image provider, workbench revision checks, what-if and new-file export', async () => {
  const ctx = new Context()
  await mountTools(ctx)
  await ctx.plugin(LlmRuntime)
  class Store extends AttachmentStore {
    async saveImage() { return image }
    async readImage() { return { ref: image, data: new Uint8Array([1, 2, 3]) } }
  }
  new Store(ctx)
  class Adapter extends LlmAdapter {
    async *stream(opts: GenerateOptions) {
      assert.equal(opts.model, 'vision-test')
      assert.ok(opts.messages[0].content.some(c => c.type === 'image'))
      yield { type: 'text-delta' as const, index: 0, text: JSON.stringify(grid(sales)) }
      yield { type: 'finish' as const, reason: { kind: 'stop' as const } }
    }
  }
  ctx.llm.registerAdapter(['test-route'], new Adapter())
  let command
  ctx.provide('commands', { register(def) {
    if (def.name === 'excel-resheet') command = def.handler
    return () => {}
  } })
  const fiber = await ctx.plugin(plugin, { visionProvider: 'test-route', visionModel: 'vision-test' })
  const dir = await mkdtemp(join(tmpdir(), 'resheet-test-'))
  const path = join(dir, 'sales.png')
  await writeFile(path, 'png')
  try {
    const recovery = await executeOne(ctx, 'recover', 'excel_resheet', { images: [path] })
    assert.equal(!!recovery.isError, false, JSON.stringify(recovery))
    const { recoveryId, groups } = recovery.value as any
    assert.equal(groups.length, 4)
    const preview = await executeOne(ctx, 'preview', 'excel_recalculate', { recoveryId, column: 'E', factor: 0.9 })
    assert.equal((preview.value as any).totals.G.delta, 1060)
    const review = await executeOne(ctx, 'review', 'excel_review_recovery', { recoveryId, address: 'E2' })
    assert.equal((review.value as any).cell.value, 60)
    const setup = await executeOne(ctx,'inputs','excel_review_recovery',{recoveryId})
    assert.deepEqual((setup.value as any).calculator.inputs.map(c=>c.column), ['B','C','E'])
    const adjustments = [{column:'C',factor:1.2},{column:'E',factor:0.9}]
    const combined = await executeOne(ctx,'combined','excel_recalculate',{recoveryId,adjustments})
    assert.equal(!!combined.isError,false,JSON.stringify(combined))
    assert.equal((combined.value as any).metrics.find(m=>m.column==='G').after,8952)
    assert.equal((combined.value as any).previewOnly,true)
    assert.equal((combined.value as any).revision,0)
    const run = (action: string, revision: number, owner?: string) => command({
      agent: owner ? { id: owner } : undefined,
      rawInput: JSON.stringify({ id: recoveryId, action, revision, change: { address: 'C2', value: '60' } }),
    })
    assert.equal((await run('open', 0, 'other')).kind, 'error')
    assert.equal(JSON.parse((await run('open', 0)).text).image, 'data:image/png;base64,AQID')
    assert.equal((await run('edit', 0)).kind, 'success')
    assert.equal((await run('edit', 0)).kind, 'error')
    const outPath = join(dir, 'sales.xlsx')
    const result = await executeOne(ctx, 'export', 'excel_resheet_export', { recoveryId, outPath })
    assert.equal((result.value as any).outputPath, outPath)
    const book = newWorkbook()
    await book.xlsx.load(await readFile(outPath))
    assert.equal(book.worksheets[0].getCell('G2').result, 2400)
    assert.equal((await executeOne(ctx, 'export-again', 'excel_resheet_export', { recoveryId, outPath })).isError, true)
    assert.equal(get(JSON.parse((await run('reset', 1)).text).sheet, 'C2').value, 50)
    const undo = JSON.parse((await run('undo', 2)).text)
    assert.equal(get(undo.sheet, 'G2').value, 2400)
    assert.equal(undo.canRedo, true)
    assert.equal((await run('redo', 2)).kind, 'error')
    assert.equal(get(JSON.parse((await run('redo', 3)).text).sheet, 'G2').value, 2000)
    await run('undo', 4)
    await run('edit', 5)
    assert.equal((await run('redo', 6)).kind, 'error')
    const apply = (revision:number, adjustments:object[])=>command({rawInput:JSON.stringify({
      id:recoveryId,action:'scenario',revision,scenario:{adjustments},
    })})
    assert.equal((await apply(5,adjustments)).kind,'error')
    assert.equal((await apply(6,[{column:'G',value:1}])).kind,'error')
    assert.equal((await apply(6,[{column:'C',factor:0}])).kind,'error')
    const applied = JSON.parse((await apply(6,adjustments)).text)
    assert.equal(applied.revision,7)
    assert.equal(get(applied.sheet,'C2').value,72)
    assert.equal(get(applied.sheet,'E2').value,54)
    assert.equal(get(applied.sheet,'G2').value,3312)
    const rolled = JSON.parse((await run('undo',7)).text)
    assert.equal(get(rolled.sheet,'E2').value,60)
    assert.equal(get(rolled.sheet,'C2').value,60)
    assert.equal(get(JSON.parse((await run('redo',8)).text).sheet,'G2').value,3312)
  } finally {
    await fiber.dispose()
  }
})

test('mixed header units, salary addition, discounts and successive aggregate rows', () => {
  const scaled = make([['单价（元）', '数量', '金额（万元）'], [200, 100, 2], [300, 100, 3], [100, 100, 1]])
  assert.equal(get(scaled, 'C2').formula, '=(A2*B2)/10000')
  assert.equal(get(changeSheet(scaled, [{ address: 'A2', value: '350' }]), 'C2').value, 3.5)
  const salaries = make([['姓名', '基本工资', '奖金', '应发工资'], ['A', 200, 10, 210], ['B', 300, 20, 320],
    ['C', 400, 30, 430], ['合计', 900, 60, 960], ['平均', 300, 20, 320], ['最大值', 400, 30, 430]])
  assert.equal(get(salaries, 'D2').formula, '=B2+C2')
  assert.equal(get(salaries, 'D6').formula, '=AVERAGE(D2:D4)')
  assert.equal(get(salaries, 'D7').formula, '=MAX(D2:D4)')
  const discounts = make([['原价', '折扣', '折后价'], [100, '80%', 80], [30, '70%', 21], [40, '50%', 20]])
  assert.equal(get(discounts, 'C2').formula, '=A2*B2')
})

test('calculator discovers real inputs, excludes summaries and weights margins across rows', async () => {
  const sheet = make([...sales,['合计','',120,17000,'',10600,6400,'37.65%']])
  const plan = buildCalculator(sheet)
  assert.deepEqual(plan.rows,[2,3,4])
  assert.deepEqual(plan.inputs.map(v=>v.field),['price','qty','unitCost'])
  const {next,metrics,changedInputs} = simulate(sheet,{adjustments:[{column:'E',factor:0.9},{column:'C',factor:1.2}]})
  assert.equal(changedInputs,6)
  assert.equal(get(next,'G5').value,8952)
  assert.equal(get(next,'G5').formula,'=SUM(G2:G4)')
  assert.equal(get(next,'E2').rawText,'60')
  assert.equal(get(sheet,'E2').value,60)
  const rate = metrics.find(m=>m.column==='H')!
  assert.equal(rate.method,'weighted')
  assert.ok(Math.abs(rate.before-6400/17000)<1e-12)
  assert.ok(Math.abs(rate.after-8952/20400)<1e-12)
  const file = newWorkbook()
  await file.xlsx.load(await workbookBytes(next))
  assert.equal(file.getWorksheet('Original')!.getCell('E2').value,'60')
  assert.equal(file.getWorksheet('ReSheet')!.getCell('G5').result,8952)
  assert.equal(file.getWorksheet('ReSheet')!.getCell('C2').value,60)
})

test('scenarios rebase on one draft, isolate rows and reject invalid input atomically', () => {
  const sheet = make()
  const trial = (price:number)=>simulate(sheet,{row:2,adjustments:[{column:'B',value:price}]})
  assert.deepEqual([120,150,180].map(n=>trial(n).metrics.find(m=>m.column==='G')!.after),[3000,4500,6000])
  assert.equal(get(trial(120).next,'G3').value,2400)
  assert.equal(get(sheet,'G2').value,2000)
  assert.throws(()=>trial(0),/除数/)
  assert.throws(()=>trial(Infinity),/数值/)
  assert.throws(()=>simulate(sheet,{row:1,adjustments:[]}),/明细行/)
  for (const adjustments of [[{column:'G',value:2}],[{column:'C',factor:-1}],[{column:'C',factor:2,value:9}],
    [{column:'B',value:5},{column:'b',value:6}]]) assert.throws(()=>simulate(sheet,{adjustments}))
  assert.equal(get(sheet,'B2').value,100)
  sheet.warnings.push({address:'C2',message:'check'})
  const safe = simulate(sheet,{adjustments:[{column:'C',factor:2}]})
  assert.deepEqual(buildCalculator(sheet).excluded,[2])
  assert.equal(get(safe.next,'C2').value,50)
  assert.equal(safe.changedInputs,2)
  assert.equal(buildCalculator(make(sales.slice(0,3))).inputs.length,0)
})

test('calculator works for payroll and discounts and keeps source units', () => {
  const pay = make([['姓名','基本工资','奖金','应发工资'],['A',200,10,210],['B',300,20,320],['C',400,30,430]])
  const raise = simulate(pay,{adjustments:[{column:'C',value:100}]})
  assert.equal(raise.metrics[0].after,1200)
  const discounts = make([['原价','折扣','折后价'],[100,'80%',80],[30,'70%',21],[40,'50%',20]])
  const reduced = simulate(discounts,{row:2,adjustments:[{column:'B',value:0.75}]})
  assert.equal(get(reduced.next,'B2').edited,'75%')
  assert.equal(reduced.metrics[0].after,75)
  assert.equal(adjustedText({...get(pay,'B2'),rawText:'¥1.00万元',decimals:2},9000),'¥0.90万元')
  assert.throws(()=>adjustedText(get(pay,'B2'),1e25),/数值/)
})

test('subtotals do not feed a second SUM over the same details', () => {
  const sheet = make([['项目', '金额'], ['A', 1], ['B', 2], ['C', 3], ['小计', 6],
    ['D', 4], ['E', 5], ['F', 6], ['小计', 15], ['总计', 21]])
  assert.equal(get(sheet, 'B5').formula, '=SUM(B2:B4)')
  assert.equal(get(sheet, 'B9').formula, '=SUM(B6:B8)')
  assert.equal(get(sheet, 'B10').formula, '=B5+B9')
  assert.equal(get(changeSheet(sheet, [{ address: 'B2', value: '10' }]), 'B10').value, 30)
  assert.equal(get(sheet, 'B10').value, 21)
})

test('local recovery survives restarts, keeps evidence and history, and rejects stale or foreign edits', async () => {
  const file = join(await mkdtemp(join(tmpdir(), 'resheet-state-')), 'drafts.sqlite')
  const agent = {
    id: 'owner', model: { current: () => ({ provider: 'example', model: 'vision' }) },
    session: { deriveMessages: () => [{ role: 'user', source: { kind: 'user' }, content: [{ type: 'image', attachment: image }] }] },
  }
  let scans = 0
  function boot(missing = false, persist = true, storage = new RecoveryStore(file)) {
    const definitions = new Map()
    const ctx = {
      get: (key: string) => key === 'attachments' ? { readImage: async () => {
        if (missing) throw new Error('no attachment')
        return { data: Buffer.from('abc') }
      } } : {
        async *stream() { scans++; yield { type: 'text-delta', text: JSON.stringify(grid(sales)) } },
      },
      effect: (callback: () => void) => callback(),
      tools: { register(def) { definitions.set(def.name, def) } },
    } as unknown as Context
    const api = createReSheet(ctx, { persistReSheet: persist }, storage)
    api.registerTools()
    return {
      close: () => storage.close(),
      tool: (name: string, args: object) => definitions.get(name).execute(args, { agent }),
      async send(id: string, action = 'open', revision = 0, owner = agent.id) {
        const response = await api.command({ agent: { id: owner },
          rawInput: JSON.stringify({ id, action, revision, change: { address: 'C2', value: '60' } }) })
        if (response.kind !== 'success') throw new Error(response.text)
        return JSON.parse(response.text)
      },
    }
  }

  const first = boot()
  const { recoveryId: id, savedLocally } = await first.tool('excel_resheet', {})
  assert.equal(savedLocally, true)
  const second = boot()
  const old = await second.send(id)
  assert.equal(old.revision, 0)
  assert.equal(old.image, 'data:image/png;base64,YWJj')
  await first.send(id, 'edit')
  first.close()
  await assert.rejects(second.send(id, 'reset', 0), /新修改/)
  await assert.rejects(second.send(id, 'open', 0, 'other'), /当前会话/)
  const restored = await second.send(id)
  assert.ok(restored.savedAt)
  assert.equal(get(restored.sheet, 'C2').rawText, '50')
  assert.equal(get(restored.sheet, 'G2').value, 2400)
  assert.equal(get(restored.sheet, 'G2').formula, '=D2-F2')
  assert.deepEqual(get(restored.sheet, 'C2').bbox, get(old.sheet, 'C2').bbox)
  assert.equal((await second.send(id, 'undo', 1)).canRedo, true)
  second.close()

  const third = boot(true)
  await assert.rejects(third.send(id, 'open', 0, 'other'), /当前会话/)
  const noImage = await third.send(id)
  assert.equal(noImage.image, undefined)
  assert.equal(get(noImage.sheet, 'C2').value, 50)
  assert.equal(get((await third.send(id, 'redo', 2)).sheet, 'C2').value, 60)
  const preview = { recoveryId: id, column: 'E', factor: 0.9 }
  assert.equal((await third.tool('excel_recalculate', preview)).totals.G.delta, 1120)
  assert.equal((await third.send(id)).revision, 3)
  await third.tool('excel_recalculate', { ...preview, commit: true })
  third.close()

  const fourth = boot()
  const saved = await fourth.send(id)
  assert.equal(get(saved.sheet, 'G2').value, 2760)
  assert.equal(get(saved.sheet, 'E2').value, 54)
  assert.equal(scans, 1)
  const reset = await fourth.send(id, 'reset', 4)
  assert.equal(get(reset.sheet, 'G2').value, 2000)
  fourth.close()
  const memory = boot(false, false)
  await assert.rejects(memory.send(id), /当前会话/)
  const temporary = await memory.tool('excel_resheet', {})
  assert.equal(temporary.savedLocally, false)
  memory.close()
  const final = boot()
  await assert.rejects(final.send(temporary.recoveryId), /当前会话/)
  assert.equal(get((await final.send(id, 'undo', 5)).sheet, 'G2').value, 2760)
  final.close()

  class FailedStorage extends RecoveryStore {
    update(): number { throw new Error('full') }
  }
  const failed = boot(false, true, new FailedStorage(file))
  await assert.rejects(failed.send(id, 'reset', 6), /本地保存失败/)
  assert.equal((await failed.send(id)).revision, 6)
  failed.close()
})
