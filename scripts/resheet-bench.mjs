/**
 * Exercise the built plugin through the DSH registry. Offline by default.
 * --live uses the specified DSH installation and profile, with its normal
 * credential service. Only the two verified samples or explicitly requested generated images are sent.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire, registerHooks } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { Context } from '@deepseek-ai/cordis'
import { AttachmentId, AttachmentStore } from '@deepseek-ai/dsh-attachment'
import { LlmRuntime, LlmAdapter, ToolCallId } from '@deepseek-ai/dsh-llm'
import { corpusCase, renderCase } from './resheet-corpus.mjs'
import { startCase, scoreRecovery, scoreFormulas, scoreChange, scoreBook, finalize } from './resheet-score.mjs'
import { stressCases } from './resheet-stress.mjs'
import { longCase } from './resheet-long.mjs'
import { mountTools } from '../tests/host-runtime.ts'
import * as plugin from '../bundle/dist/index.js'
import { newWorkbook } from '../bundle/dist/exceljs.js'

const { values: args } = parseArgs({ options: {
  ocr: { type: 'string' }, seed: { type:'string' }, quality: { type:'string' },
  stress: { type: 'boolean' }, only: { type: 'string' }, long: { type: 'boolean' }, stitch: { type: 'boolean' },
  corpus: { type: 'string' }, live: { type: 'boolean' }, runtime: { type: 'string' }, profile: { type: 'string' },
  provider: { type: 'string' }, model: { type: 'string' }, out: { type: 'string' },
} })
const examples = fileURLToPath(new URL('../examples/', import.meta.url))
// Text labels are ground truth. Only the offline fixture reuses those labels
// as input, paired with normalized boundary estimates from a prior vision run.
const samples = [
  {
    name: 'sales', width: 1280, height: 256, left: 0, top: 0,
    hash: 'e169ee8659b98ceee784e71a6fd63b79ab0f4279ebbf83cf8d118ffeec7bd52c',
    x: [0,125,250,375,500,625,750,875,1000], y: [0,266,516,762,1000],
    rows: [
      ['商品','单价','销量','销售额','单位成本','总成本','利润','利润率'],
      ['A','100','50','5,000.00','60','3,000.00','2,000.00','40%'],
      ['B','200','30','6,000.00','120','3,600.00','2,400.00','40%'],
      ['C','150','40','6,000.00','100','4,000.00','2,000.00','33.33%'],
    ],
  },
  {
    name: 'conflict', width: 736, height: 400, left: 48, top: 40,
    hash: 'efededa26cfe3a8cead35b7721e2a2d1c3f74e6b3c89f771265721204e5dfa8f',
    x: [68,281,497,715,938], y: [100,260,423,585,748,918],
    rows: [['商品','单价','数量','总价'], ['A','100','20','2000'], ['B','200','30','6000'],
      ['C','150','40','6500'], ['D','300','10','3000']],
  },
]
const sales = samples[0]
sales.truth = {}
for (const [i,row] of sales.rows.slice(1).entries()) {
  const r = i+2, p = Number(row[1]), q = Number(row[2]), cost = Number(row[4])
  sales.truth['D'+r] = { formula:`B${r}*C${r}`, result:p*q }
  sales.truth['F'+r] = { formula:`C${r}*E${r}`, result:cost*q }
  sales.truth['G'+r] = { formula:`D${r}-F${r}`, result:(p-cost)*q }
  sales.truth['H'+r] = { formula:`G${r}/D${r}`, result:(p-cost)/p }
}
sales.changes = [
  {input:'C2',newInput:60,results:{D2:6000,F2:3600,G2:2400,H2:0.4}},
  {input:'E2',newInput:50,results:{D2:6000,F2:3000,G2:3000,H2:0.5}},
]
Object.assign(samples[1],{
  truth:{D2:{formula:'B2*C2',result:2000},D3:{formula:'B3*C3',result:6000},D5:{formula:'B5*C5',result:3000}},
  conflicts:['D4'], confirmation:'D2', changes:[{input:'B2',newInput:110,results:{D2:2200}}],
})
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const ctx = new Context()
if (args.ocr && (!['local','hybrid'].includes(args.ocr) || !args.runtime || !!args.live !== (args.ocr==='hybrid'))) {
  throw new Error('Use --ocr local with --runtime only, or --ocr hybrid with --runtime and explicit --live credentials')
}
const provider = args.live ? args.provider : args.ocr ? 'windows' : 'fixture'
const model = args.live ? args.model : args.ocr ? 'system OCR' : 'replay'
if (args.live && !(args.runtime && args.profile && provider && model)) {
  throw new Error('Live mode needs --runtime <DSH package root> --profile <cordis.patch.yml> --provider <route> --model <id>')
}
const parent = resolve(args.out ?? tmpdir())
await mkdir(parent, { recursive: true })
const dir = await mkdtemp(join(parent, 'resheet-bench-'))
const count = Number(args.corpus ?? 0)
if (args.corpus !== undefined && (!args.runtime || !Number.isInteger(count) || count < 1 || count > 1000)) {
  throw new Error('Use --corpus 1..1000 with --runtime <DSH package root> for the optional PNG renderer')
}
if (args.stress && (count || !args.runtime)) throw new Error('Use --stress with --runtime and without --corpus')
if (args.long && (args.stress || count || !args.runtime)) throw new Error('Use --long with --runtime and without --stress or --corpus')
if (args.stitch && (args.long || args.stress || count || !args.runtime)) throw new Error('Use --stitch alone with --runtime')
const detailed = args.stress || args.long || args.stitch
const seed = Number(args.seed ?? 1)
if (!Number.isSafeInteger(seed) || seed<0 || seed>2147483645 || (!count && (args.seed || args.quality))) {
  throw Error('Use --seed 0..2147483645 and --quality only with --corpus')
}
if (!['clean','jpeg','blur','mixed'].includes(args.quality ?? 'clean')) throw Error('Invalid --quality')
const available = args.long || args.stitch ? [await longCase(args.runtime, args.stitch)] : args.stress ? await stressCases(args.runtime) :
  count ? Array.from({length:count},(_,i)=>corpusCase(i,seed,args.quality)) : samples
const names = args.only?.split(',')
if (names && names.some(n=>!available.some(c=>c.name===n))) throw Error('Unknown --only case. Select names within this suite.')
const cases = names ? available.filter(c => names.includes(c.name)) : available
// The standalone runner loads the SDK from the checkout, outside DSH's own
// module tree. Supply the same optional raster dependency as the installed host.
if (detailed || args.ocr || count) {
  const sharpEntry = createRequire(resolve(args.runtime, 'package.json')).resolve('sharp')
  registerHooks({ resolve(name, context, next) {
    return next(name === 'sharp' ? sharpEntry : name, context)
  } })
}
const fixtures = new Map()
const report = { version:2, seed, planned:cases.length, corpus:count, quality:args.quality ?? (count ? 'clean' : undefined),
  suite:count ? 'corpus' : args.stress ? 'stress' : detailed ? cases[0].name : 'samples',
  mode: args.ocr ?? (args.live ? 'live' : 'offline fixture'), provider, model, cases: [] }
let command

async function installVision() {
  if (args.live) {
    const load = createRequire(resolve(args.runtime, 'package.json'))
    const profile = load('yaml').parse(await readFile(args.profile, 'utf8'))
    const route = profile.find(row => row.id === 'llm-pi-ai')?.config?.providers?.[provider]
    const selected = route?.models?.find(m => m.id === model)
    if (!selected?.input?.includes('image')) throw new Error('Select a configured image-capable pi-ai route')
    const { LocalAttachmentStore } = load('@deepseek-ai/dsh-attachment-local')
    new LocalAttachmentStore(ctx, { dshHome: dir })
    await ctx.plugin(load('@deepseek-ai/dsh-credentials-local').default, { watch: false })
    await ctx.plugin(load('@deepseek-ai/dsh-llm-pi-ai'), {
      providers: { [provider]: { ...route, models: [selected] } },
    })
    return
  }
  const images = new Map()
  const bands = new Map()
  class FixtureStore extends AttachmentStore {
    async saveImage({ data, mediaType, name }) {
      // Keep at most the active case, even for a thousand-image run.
      if (!args.stitch && !args.long) images.clear()
      const hash = digest(data)
      const band = args.long && /^resheet-rows-(\d+)-(\d+)\.png$/.exec(name)
      if (band) {
        const start = Number(band[1])-1, end = Number(band[2])
        const test = cases[0]
        const sharp = createRequire(resolve(args.runtime,'package.json'))('sharp')
        const width = test.cw * test.rows[0].length, height = test.rh * (end-start)
        const actual = await sharp(data).raw().toBuffer()
        const original = await sharp(test.bytes).extract({left:test.left,top:test.top+start*test.rh,width,height}).raw().toBuffer()
        assert.equal(digest(actual),digest(original),'Band pixels do not match source rows')
        bands.set(hash, {width,height, headerRow:start ? 0 : 1, rows:test.rows.slice(start,end)})
      }
      const { width, height } = bands.get(hash) ?? fixtures.get(hash)
      const ref = { attachmentId: AttachmentId(hash), width, height, bytes: data.length, mediaType, name }
      images.set(hash, { data, ref })
      return ref
    }
    async readImage(ref) { return images.get(ref.attachmentId) }
  }
  class FixtureAdapter extends LlmAdapter {
    async *stream(options) {
      assert.ok(options.sessionId, 'image calls require routing metadata')
      const ref = options.messages[0].content.find(c => c.type === 'image').attachment
      const { rows, x, y, headerRow, mergedRanges } = bands.get(ref.attachmentId) ?? fixtures.get(ref.attachmentId)
      const compact = options.messages[0].content.some(c => c.type === 'text' && c.text.includes('本地网格估计'))
      const grid = { rows, headerRow, mergedRanges, ...compact ? {} : { x, y } }
      yield { type: 'text-delta', index: 0, text: JSON.stringify(grid) }
      yield { type: 'finish', reason: { kind: 'stop' } }
    }
  }
  new FixtureStore(ctx)
  if (args.ocr==='local') return
  ctx.llm.registerAdapter([provider], new FixtureAdapter())
}

let serial = 0
async function call(name, parameters) {
  const batch = await ctx.tools.execute({
    signal: AbortSignal.timeout(args.long ? 180000 : 90000),
    calls: [{ id: ToolCallId(`rs-${++serial}`), name, arguments: JSON.stringify(parameters) }],
  })
  const { result } = batch.results[0]
  if (result.isError) throw new Error(`${name} failed: ${result.content?.[0]?.text?.slice(0, 240) ?? 'no result'}`)
  return result.value
}
async function exercise(test,entry) {
  if (count) await renderCase(args.runtime,test,dir)
  const filename = `resheet-${test.name}.${test.blurred || test.jpeg ? 'jpg' : 'png'}`
  const images = []
  fixtures.clear()
  for (const [i,page] of (test.pages ?? [test]).entries()) {
    const bytes = page.bytes ?? await readFile(join(examples, filename))
    if (page.bytes) page.hash = digest(bytes)
    assert.equal(digest(bytes),page.hash,'Fixture changed. Inspect it before running.')
    fixtures.set(page.hash,page)
    const path = join(dir,test.pages ? `stitch-${i+1}.png` : filename)
    await writeFile(path,bytes,{flag:'wx'})
    images.push(path)
  }
  entry.hash = test.pages?.map(p=>p.hash) ?? test.hash
  await writeFile(join(dir,test.name+'-truth.json'),JSON.stringify({
    rows:test.rows, headerRow:test.headerRow ?? 1, mergedRanges:test.mergedRanges ?? [],
    formulas:test.truth, conflicts:test.conflicts ?? [], confirmation:test.confirmation, changes:test.changes,
  },null,2))
  const started = Date.now()
  let recovered
  try { recovered = await call('excel_resheet', { images, fresh:true, ...(args.ocr && { mode:args.ocr }) }) }
  finally { entry.elapsedMs = Date.now()-started }
  const {recoveryId,timing,recognition} = recovered
  Object.assign(entry,{timing,recognition,warnings:recovered.warnings,formulaGroups:recovered.groups?.length ?? recovered.formulaGroups})
  let revision = 0
  async function workbench(action, change) {
    const event = await command({ rawInput: JSON.stringify({ action, change, revision, id: recoveryId }) })
    assert.equal(event.kind, 'success', event.kind === 'error' ? event.text : '')
    const reply = JSON.parse(event.text)
    revision = reply.revision
    return reply.sheet
  }
  const sheet = await workbench('open')
  scoreRecovery(entry,test,sheet)
  if (args.ocr==='hybrid') {
    // Evaluate suggestions separately. Scoring a proposed reading as an
    // automatic edit would conceal disagreements and inflate OCR accuracy.
    const truth=new Map(test.rows.flatMap((row,r)=>row.map((v,c)=>[String.fromCharCode(65+c)+(r+1),v])))
    const reviews=sheet.cells.filter(c=>c.ocr?.review!==undefined)
    entry.reviewQuality={
      proposed:reviews.length,
      matching:reviews.filter(c=>c.ocr.review===truth.get(c.address)).length,
      fixes:reviews.filter(c=>c.rawText!==truth.get(c.address) && c.ocr.review===truth.get(c.address)).map(c=>c.address),
      regressions:reviews.filter(c=>c.rawText===truth.get(c.address) && c.ocr.review!==c.rawText).map(c=>c.address),
    }
  }
  if (args.ocr || detailed || args.live) {
    await writeFile(join(dir,test.name+(args.ocr?'-ocr':'')+'.json'),JSON.stringify(sheet,null,2))
  }
  // Keep independent stages observable even if another stage fails.
  async function check(stage,callback) {
    try { await callback() }
    catch (error) { entry.issues.push(stage+' '+error.message.slice(0,240)) }
  }
  await check('routing',async()=>{
    if (args.ocr) {
      assert.equal(recognition.mode,args.ocr)
      if (args.ocr==='local') assert.equal(timing.calls,0)
      if (args.ocr==='hybrid') {
        assert.equal(recognition.failed,0,'Region review failed')
        if (test.name==='conflict') assert.equal(recognition.reviewed,1)
      }
    }
    if (args.long && !args.ocr) assert.equal(timing.mode,'segmented')
    if (args.stitch) {
      assert.equal(timing.mode, 'stitched')
      assert.deepEqual(recovered.pages.map(p => p.overlapRows), [0,3])
      entry.pages = recovered.pages
      const review = await call('excel_review_recovery', { recoveryId, address:'C10' })
      assert.deepEqual(review.sources.map(s=>s.address), ['C10','C3'])
      const event = await command({rawInput:JSON.stringify({id:recoveryId,action:'image',page:2})})
      assert.ok(JSON.parse(event.text).image.startsWith('data:image/'))
    }
  })
  if (test.name==='sales') await check('preview',async()=>{
    assert.equal(entry.formulaGroups,4)
    const preview = await call('excel_recalculate',{recoveryId,column:'E',factor:0.9})
    assert.deepEqual({...preview.totals.G},{before:6400,after:7460,delta:1060})
    assert.equal((await workbench('open')).cells[12].value,60)
  })
  if (args.stitch || args.long) await check('calculator',async()=>{
    const { calculator } = await call('excel_review_recovery', { recoveryId })
    assert.deepEqual(calculator.inputs.map(c => c.column), ['B','C','E'])
    assert.equal(calculator.detailCount, test.rows.length - 2)
    const trial = await call('excel_recalculate', { recoveryId, adjustments: [
      { column:'C', factor:1.2 }, { column:'E', factor:0.9 },
    ] })
    const details = test.rows.slice(1,-1)
    const revenue = details.reduce((total,r)=>total+Number(r[1])*Number(r[2])*1.2,0)
    const cost = details.reduce((total,r)=>total+Number(r[4])*0.9*Number(r[2])*1.2,0)
    assert.ok(Math.abs(trial.metrics.find(m=>m.column==='G').after-(revenue-cost))<1e-7)
    assert.ok(Math.abs(trial.metrics.find(m=>m.column==='H').after-(revenue-cost)/revenue)<1e-10)
    assert.equal(trial.revision,0)
    entry.calculatorInputs = trial.changedInputs
  })
  if (test.confirmation) await check('column',async()=>{
    // An explicit simulated user decision, never included in automatic metrics.
    const address = test.confirmation
    const candidate = sheet.formulas.findIndex(g=>g.expressions[address]==='='+test.truth[address].formula)
    assert.ok(candidate>=0,'No correct candidate to confirm')
    await workbench('edit',{address,action:'column',candidate})
    entry.confirmed = true
  })
  scoreFormulas(entry,test,await workbench('open'))
  if (entry.structure) await check('perturbation',async()=>{
    for (const step of test.changes) {
      entry.attempted++
      await workbench('edit',{address:step.input,value:String(step.newInput)})
      scoreChange(entry,step,await workbench('open'))
    }
  })
  if (test.name==='conflict') await check('explicit accept',async()=>{
    const review = await call('excel_review_recovery',{recoveryId,address:'D4'})
    assert.equal(review.cell.value,6500)
    assert.equal(review.cell.status,'conflict')
    assert.equal(review.candidates[0].expected,6000)
    await workbench('edit',{address:'D4',action:'accept'})
    const accepted = (await workbench('open')).cells.find(c=>c.address==='D4')
    assert.equal(accepted.formula,'=B4*C4')
    assert.equal(accepted.value,6000)
  })
  const finalSheet = await workbench('open')
  const outPath = join(dir,test.name+'.xlsx')
  await call('excel_resheet_export',{recoveryId,outPath})
  const book = newWorkbook()
  await book.xlsx.load(await readFile(outPath))
  scoreBook(entry,sheet,finalSheet,book)
  if (args.ocr) {
    const evidence=sheet.cells.filter(c=>c.ocr)
    if (evidence.length) {
      const ocr=book.getWorksheet('OCR')
      assert.equal(ocr.rowCount,evidence.length+1)
      evidence.forEach((c,i)=>{
        assert.equal(ocr.getCell('A'+(i+2)).value,c.address)
        assert.equal(ocr.getCell('B'+(i+2)).value,c.rawText)
        assert.equal(ocr.getCell('D'+(i+2)).value,c.ocr.review ?? null)
        assert.equal(ocr.getCell('G'+(i+2)).value,c.ocr.native ?? c.rawText)
        assert.equal(ocr.getCell('H'+(i+2)).value,c.ocr.supplement ?? null)
        assert.equal(ocr.getCell('I'+(i+2)).value,c.ocr.enhanced ?? null)
      })
    }
  }
  if (args.stitch) {
    const sources = book.getWorksheet('Sources')
    assert.deepEqual(sources.getRow(15).values.slice(1), [2,3,10,'Overlap'])
    assert.deepEqual(sources.lastRow.values.slice(1), [2,13,20,'Data'])
  }
  entry.exportVerified = true
}

console.log('ReSheetBench',report.mode,dir)
try {
  await mountTools(ctx)
  await ctx.plugin(LlmRuntime)
  await installVision()
  ctx.provide('commands', { register(def) {
    if (def.name === 'excel-resheet') command = def.handler
    return () => {}
  } })
  await ctx.plugin(plugin, { persistReSheet:false, ...(args.ocr==='local' ? {resheetMode:'local'} : {visionProvider:provider,visionModel:model}) })
  for (const test of cases) {
    const entry = startCase(test)
    report.cases.push(entry)
    try { await exercise(test,entry) }
    catch (error) { entry.issues.push(error.message.slice(0,400)) }
    entry.passed = !entry.issues.length && entry.exportVerified
    if (!entry.passed) {
      entry.error = entry.issues.join(' / ').slice(0,400)
      process.exitCode = 1
    }
    if (count) test.bytes = undefined
    if (cases.length<=20 || report.cases.length%50===0) {
      console.log(report.cases.length,test.name,entry.error ?? 'passed')
      await writeFile(join(dir,'report.json'),JSON.stringify(report,null,2)+'\n')
    }
  }
} finally {
  const md = finalize(report)
  await writeFile(join(dir,'report.json'),JSON.stringify(report,null,2)+'\n')
  await writeFile(join(dir,'report.md'),md)
  console.log(md.slice(0,1100))
  await ctx.fiber.dispose()
}
