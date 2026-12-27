// Offline replay: simulate accepting every differing vision suggestion in a
// saved ReSheetBench run. Ground truth is used strictly for scoring.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { newWorkbook } from '../bundle/dist/exceljs.js'
import { changeSheet } from '../bundle/dist/resheet/calculate.js'
import { workbookBytes } from '../bundle/dist/resheet/workbook.js'
import { startCase, scoreFormulas, scoreChange, scoreBook } from './resheet-score.mjs'

const dir = process.argv[2]
if (!dir) throw Error('Pass the directory of a hybrid ReSheetBench run')
const read = async name => JSON.parse(await readFile(join(dir,name+'.json'),'utf8'))
const report = await read('report')
if (report.mode!=='hybrid' || !report.cases.length || report.cases.length!==report.planned) throw Error('Expected a complete hybrid run')

function measure(test,sheet) {
  const score = startCase(test)
  scoreFormulas(score,test,sheet)
  let next = sheet
  for (const step of test.changes) {
    try {
      next = changeSheet(next,[{address:step.input,value:String(step.newInput)}])
      scoreChange(score,step,next)
    } catch (e) { score.issues.push(e.message) }
  }
  return {score,next}
}

const cases = []
for (const {name} of report.cases) {
  if (!/^[\w-]+$/.test(name)) throw Error('Invalid case name')
  const source = await read(name+'-ocr')
  const edits = source.cells.filter(c=>!c.coveredBy && c.ocr?.review!==undefined && c.ocr.review!==c.rawText)
    .map(c=>({address:c.address,action:'review'}))
  const corrected = changeSheet(source,edits)
  const truth = await read(name+'-truth')
  const test = {...truth,name,truth:truth.formulas}
  const before = measure(test,source).score
  const {score,next} = measure(test,corrected)
  const book = newWorkbook()
  await book.xlsx.load(await workbookBytes(next))
  scoreBook(score,source,next,book)
  const text = truth.rows.flat()
  const exact = corrected.cells.filter((c,i)=>(c.correction?.text ?? c.rawText)===text[i]).length
  if (exact!==text.length || corrected.cells.length!==text.length) score.issues.push('transcription')
  cases.push({name,accepted:edits.map(c=>c.address),exact,cells:text.length,
    formulasBefore:before.verifiedFormulas,formulasAfter:score.verifiedFormulas,expected:score.expectedFormulas,
    calculations:score.calculations,changesBefore:before.perturbations,changesAfter:score.perturbations,
    planned:score.plannedChanges,exported:score.exportedFormulas,preserved:score.preserved,issues:score.issues})
}
console.log(JSON.stringify({mode:'simulated confirmation of recorded suggestions',cases},null,2))
if (cases.some(c=>c.issues.length)) process.exitCode=1
