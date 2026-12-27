import { test } from 'node:test'
import assert from 'node:assert/strict'
import { corpusCase } from '../scripts/resheet-corpus.mjs'
import { startCase, scoreRecovery, scoreFormulas, scoreChange, scoreBook, summary } from '../scripts/resheet-score.mjs'
import { parseGrid } from '../src/resheet/sheet.ts'
import { inferFormulas } from '../src/resheet/inference.ts'
import { changeSheet } from '../src/resheet/calculate.ts'
import { workbookBytes } from '../src/resheet/workbook.ts'
import { newWorkbook } from '../src/exceljs.ts'

function replay(spec: ReturnType<typeof corpusCase>) {
  return inferFormulas(parseGrid(spec,{
    type:'screenshot', path:spec.name+'.png', width:spec.width, height:spec.height,
  }, spec.name))
}

test('ReSheetBench uses a stable, selectable seed, ten balanced scenarios and three image qualities',()=>{
  const first = corpusCase(18,42,'mixed')
  assert.deepEqual(first,corpusCase(18,42,'mixed'))
  assert.notDeepEqual(first.rows,corpusCase(18,43,'mixed').rows)
  const corpus = Array.from({length:1000},(_,i)=>corpusCase(i,1,'mixed'))
  assert.equal(new Set(corpus.map(c=>c.name)).size,1000)
  assert.deepEqual(new Set(corpus.map(c=>c.quality)),new Set(['clean','jpeg','blur']))
  const groups = Object.values(Object.groupBy(corpus,c=>c.kind))
  assert.equal(groups.length,10)
  assert.ok(groups.every(g=>g!.length===100))
  assert.equal(corpus.filter(c=>c.ambiguous).length,50)
  assert.equal(corpus.filter(c=>c.conflicts.length).length,50)
})

test('ReSheetBench replays 1000 grids with 5000 independent reference checks without Sharp or a model',()=>{
  for (let i=0;i<1000;i++) {
    const spec = corpusCase(i)
    const entry = startCase(spec)
    let sheet = replay(spec)
    scoreRecovery(entry,spec,sheet)
    if (spec.confirmation) {
      assert.equal(entry.high,0)
      const address = spec.confirmation
      const candidate = sheet.formulas.findIndex(g=>g.expressions[address]==='='+spec.truth[address].formula)
      sheet = changeSheet(sheet,[{address,action:'column',candidate}])
    }
    scoreFormulas(entry,spec,sheet)
    for (const step of spec.changes) {
      sheet = changeSheet(sheet,[{address:step.input,value:String(step.newInput)}])
      scoreChange(entry,step,sheet)
    }
    assert.deepEqual(entry.issues,[],spec.name)
    assert.equal(entry.perturbations,5)
  }
})

test('Correcting a damaged header and result restores all 1000 reference plans without masking real conflicts',()=>{
  for (let i=0;i<1000;i++) {
    const spec=corpusCase(i)
    const baseline=replay(spec)
    const target=spec.changes[0].target
    const header=target[0]+spec.headerRow
    const addresses=[header,target]
    const damaged=structuredClone(spec)
    for (const address of addresses) {
      damaged.rows[Number(address.slice(1))-1][address.charCodeAt(0)-65]='?'
    }
    const source=replay(damaged)
    const corrections=addresses.map(address=>({
      address,action:'correct' as const,value:baseline.cells.find(c=>c.address===address)!.rawText,
    }))
    let sheet=changeSheet(source,corrections)
    assert.deepEqual(sheet.fields,baseline.fields,spec.name)
    assert.deepEqual(sheet.formulas,baseline.formulas,spec.name)
    assert.deepEqual(sheet.cells.map(c=>[c.status,c.formula,c.value]),baseline.cells.map(c=>[c.status,c.formula,c.value]),spec.name)
    const entry=startCase(spec)
    if (spec.confirmation) {
      const address=spec.confirmation
      const candidate=sheet.formulas.findIndex(g=>g.expressions[address]==='='+spec.truth[address].formula)
      sheet=changeSheet(sheet,[{address,action:'column',candidate}])
    }
    scoreFormulas(entry,spec,sheet)
    for (const step of spec.changes) {
      sheet=changeSheet(sheet,[{address:step.input,value:String(step.newInput)}])
      scoreChange(entry,step,sheet)
    }
    assert.deepEqual(entry.issues,[],spec.name)
    assert.equal(entry.perturbations,5)
  }
})

test('A constant with a matching cached value fails formula precision and behavioral checks',()=>{
  const spec = corpusCase(0)
  const entry = startCase(spec)
  const sheet = replay(spec)
  const frozen = sheet.cells.find(c=>c.address==='D2')!
  frozen.formula = '='+frozen.value
  sheet.formulas[0].expressions.D2 = frozen.formula
  scoreRecovery(entry,spec,sheet)
  scoreFormulas(entry,spec,sheet)
  assert.equal(entry.highCorrect,entry.high-1)
  assert.equal(entry.recalled,entry.expectedFormulas-1)
  assert.equal(entry.calculations,entry.expectedFormulas)
  assert.equal(entry.verifiedFormulas,entry.expectedFormulas-1)
  const step = spec.changes[0]
  scoreChange(entry,step,changeSheet(sheet,[{address:step.input,value:String(step.newInput)}]))
  assert.equal(entry.perturbations,0)
  assert.match(entry.issues.at(-1),/D2/)
})

test('Report keeps failed cases in denominators and never attributes fixture text to OCR',()=>{
  const spec = corpusCase(0)
  const good = startCase(spec)
  scoreRecovery(good,spec,replay(spec))
  const lost = startCase(spec)
  const replayed = summary([good,lost],false)
  assert.equal('ocr' in replayed,false)
  assert.equal(replayed.candidateRecall.rate,0.5)
  const local = summary([good,lost],true)
  assert.equal(local.cleanOCR.rate,0.5)
  assert.equal(local.behavior.total,10)
  assert.equal(local.highPrecision.rate,1)
  assert.equal(local.ambiguity.rate,null)
  assert.equal(summary([lost],true).highPrecision.met,null)
  assert.equal(summary([lost],true).readback.rate,0)
})

test('Missing cells are scored by address and extra cells cannot inflate original preservation',async()=>{
  const spec = corpusCase(0)
  const sheet = replay(spec)
  const entry = startCase(spec)
  const missing = structuredClone(sheet)
  missing.cells.splice(5,1)
  scoreRecovery(entry,spec,missing)
  assert.deepEqual(entry.mismatches,['B2'])
  const book = newWorkbook()
  await book.xlsx.load(await workbookBytes(sheet))
  book.getWorksheet('Original')!.getCell('B2').value = 'different'
  book.getWorksheet('ReSheet')!.getCell('D2').value = 12
  assert.throws(()=>scoreBook(entry,sheet,sheet,book),/Original!B2,D2/)
  assert.equal(entry.opened,true)
  assert.equal(entry.preserved,entry.cells-1)
  assert.equal(entry.exportVerified,false)
})
