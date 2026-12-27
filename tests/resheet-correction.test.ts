import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Context } from '@deepseek-ai/cordis'
import { changeSheet } from '../src/resheet/calculate.ts'
import { inferFormulas } from '../src/resheet/inference.ts'
import { buildCalculator, simulate } from '../src/resheet/simulation.ts'
import { parseGrid, headerText, type SheetIR } from '../src/resheet/sheet.ts'
import { RecoveryStore, type Recovery } from '../src/resheet/storage.ts'
import { createReSheet } from '../src/resheet/index.ts'
import { newWorkbook } from '../src/exceljs.ts'
import { workbookBytes } from '../src/resheet/workbook.ts'
import { visibleChanges, cardCounts } from '../src/client/resheet-display.ts'

const source = {type:'screenshot' as const,path:'test.png',width:400,height:250}
const get = (sheet:SheetIR,address:string) => sheet.cells.find(c=>c.address===address)!
function sample() {
  const sheet=parseGrid({
    rows:[['商品','单价','数童','销售额'],['A','12','5','60'],['B','21','4','8'],['C','25','3','75'],['合计','','','219']],
    x:[0,250,500,750,1000],y:[0,200,400,600,800,1000],uncertain:['C1','D3']
  },source,'test')
  sheet.recognition={mode:'hybrid',reviewed:2,failed:0}
  get(sheet,'C1').ocr={reason:'uncertain',review:'数量'}
  get(sheet,'D3').ocr={reason:'truncated',review:'84',enhanced:'84'}
  return inferFormulas(sheet)
}
const readings = [{address:'C1',action:'review' as const},{address:'D3',action:'enhanced' as const}]

test('Card totals follow the draft and rounding-only transitions stay out of the change list',()=>{
  const before = sample()
  const after = changeSheet(before,readings)
  assert.deepEqual(cardCounts(after),{recoveryId:'test',formulas:4,conflicts:0})
  assert.equal(cardCounts(before).formulas,0)
  const displayed = get(before,'A3')
  Object.assign(displayed,{rawText:'4.59%',value:0.0459,decimals:2,dataType:'percentage'})
  Object.assign(get(after,'A3'),displayed,{formula:'=5/109',value:5/109})
  assert.deepEqual(visibleChanges(before,after).map(c=>c.id),['C1','D3'])
  assert.equal(get(after,'A3').value,5/109)
  get(after,'A3').value=9/109
  assert.deepEqual(visibleChanges(before,after).find(c=>c.id==='A3'),{id:'A3',before:'4.59%',after:'8.26%'})
})

test('Correcting a heading and a result restores details, totals, simulation and Excel evidence',async()=>{
  const original=sample()
  const corrected=changeSheet(original,readings)
  assert.equal(original.fields[2],'unknown')
  assert.equal(get(original,'D3').value,8)
  assert.equal(headerText(corrected,2),'数量')
  assert.equal(corrected.fields[2],'qty')
  assert.equal(corrected.warnings.length,0)
  assert.equal(get(corrected,'D3').formula,'=B3*C3')
  assert.equal(get(corrected,'D5').formula,'=SUM(D2:D4)')
  assert.deepEqual(buildCalculator(corrected).rows,[2,3,4])
  const {next}=simulate(corrected,{row:3,adjustments:[{column:'C',value:5}]})
  assert.equal(get(next,'D5').value,240)
  const book=newWorkbook()
  await book.xlsx.load(await workbookBytes(next))
  assert.equal(book.getWorksheet('ReSheet')!.getCell('D3').result,105)
  assert.equal(book.getWorksheet('Original')!.getCell('D3').value,'8')
  assert.equal(book.getWorksheet('OCR')!.getCell('J3').value,'84')
  assert.equal(book.getWorksheet('OCR')!.getCell('K3').value,'enhanced')
})

test('Revalidation uses source evidence, then replays manual inputs, locked values and custom formulas',()=>{
  const edited=changeSheet(sample(),[{address:'C3',value:'10'},{address:'D2',action:'keep'},{address:'D4',value:'=B4*C4+1'}])
  const fixed=changeSheet(edited,readings)
  assert.equal(get(fixed,'D2').formula,undefined)
  assert.equal(get(fixed,'D4').formula,'=B4*C4+1')
  assert.equal(get(fixed,'D3').value,210)
  assert.equal(get(fixed,'D5').value,346)
  assert.equal(fixed.formulas.find(g=>g.target==='D')?.matched,3)
  const again=changeSheet(fixed,readings)
  assert.deepEqual(again.formulas,fixed.formulas)
  assert.equal(get(again,'D5').value,346)
})

test('Confirming OCR cannot excuse a calculation conflict, force inference or execute text',()=>{
  const wrong=changeSheet(sample(),[readings[0],{address:'D3',action:'verify'}])
  assert.equal(get(wrong,'D3').status,'conflict')
  assert.equal(get(wrong,'D3').value,8)
  const corrected=changeSheet(wrong,[{address:'D3',action:'correct',value:'84'}])
  assert.equal(get(corrected,'D3').formula,'=B3*C3')
  const literal=changeSheet(corrected,[{address:'D3',action:'correct',value:'=1+2'}])
  assert.equal(get(literal,'D3').formula,undefined)
  assert.equal(get(literal,'D3').value,'=1+2')
  const disabled=changeSheet({...sample(),inferenceDisabled:true},readings)
  assert.deepEqual(disabled.formulas,[])
  assert.equal(get(disabled,'D3').value,84)
})

test('Unresolved input warnings block activation and repeated corrections replace stale candidates',()=>{
  const original=sample()
  original.warnings.push({address:'B3',message:'check'})
  const first=changeSheet(original,readings)
  assert.equal(get(first,'D3').status,'pending')
  assert.equal(get(first,'D5').formula,undefined)
  const second=changeSheet(first,[{address:'B3',action:'verify'}])
  assert.equal(get(second,'D5').value,219)
  const third=changeSheet(second,[{address:'C1',action:'correct',value:'编号'}])
  assert.equal(get(third,'C3').value,'4')
  assert.equal(get(third,'D3').formula,undefined)
  assert.equal(third.formulas.some(g=>g.target==='D'),false)
  const fourth=changeSheet(second,[{address:'A5',action:'correct',value:'备注'}])
  assert.equal(get(fourth,'D5').formula,undefined)
})

test('Invalid corrections and new cycles reject the entire batch without changing the draft',()=>{
  const sheet=sample()
  const before=structuredClone(sheet)
  assert.throws(()=>changeSheet(sheet,[readings[0],readings[0]]),/重复/)
  assert.throws(()=>changeSheet(sheet,[readings[0],{address:'B3',action:'enhanced'}]),/读数/)
  assert.throws(()=>changeSheet(sheet,[readings[0],{address:'B3',value:'100'}]),/分开/)
  const override=changeSheet(sheet,[{address:'B3',value:'=D3'}])
  assert.throws(()=>changeSheet(override,readings),/循环/)
  assert.deepEqual(sheet,before)
})

test('DSH batch and tool edits survive SQLite reload, undo, redo, revision checks and reset',async()=>{
  const store=new RecoveryStore(':memory:')
  try {
    const original=sample()
    const agent={id:'owner'}
    const ref={attachmentId:'img',mediaType:'image/png',width:400,height:250} as Recovery['ref']
    store.insert({sheet:original,original,ref,owner:agent.id,recognitionKey:'test',revision:0})
    const defs=new Map()
    const ctx={effect:(f:()=>unknown)=>f(),get:()=>undefined,tools:{register(def){defs.set(def.name,def)}}} as unknown as Context
    const api=createReSheet(ctx,{},store)
    api.registerTools()
    const request=(action:string,revision:number,extra={})=>api.command({agent,rawInput:JSON.stringify({id:'test',action,revision,...extra})})
    const load=()=>store.read(agent.id,'test')!
    const batch=await request('correct',0,{corrections:readings})
    assert.equal(batch.kind,'success',batch.text)
    assert.equal(get(load().sheet,'D3').value,84)
    assert.equal((await request('correct',0,{corrections:readings})).kind,'error')
    await request('undo',1)
    assert.equal(get(load().sheet,'D3').value,8)
    assert.equal(get(load().redo!,'D3').formula,'=B3*C3')
    await request('redo',2)
    await request('edit',3,{change:{address:'D3',value:'200'}})
    const review=await defs.get('excel_review_recovery').execute({recoveryId:'test',action:'correct',address:'C1',value:'销量'},{agent})
    assert.equal(review.headers[2],'销量')
    assert.equal(get(load().sheet,'D3').correction?.text,'84')
    assert.equal(get(load().sheet,'D3').value,200)
    assert.equal(get(load().sheet,'D5').value,335)
    await request('reset',5)
    assert.equal(get(load().sheet,'D3').value,8)
    assert.equal(load().sheet.warnings.length,2)
  } finally {store.close()}
})
