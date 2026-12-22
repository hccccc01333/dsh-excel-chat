/**
 * Builds the second sample workbook in `examples/`: two summary formulas that
 * both return 15 at first glance, yet answer different questions.
 *
 * Two invented ad rows: 800 spend / 40 conversions and 400 spend / 40
 * conversions, so per-row cost per conversion is 20 and 10. The simple
 * average of those two (15) is not the account's blended cost (15 as well,
 * while both inputs stay equal). Change C3 from 40 to 10 and the two split:
 * 30 for the average, 24 for the account. Set C3 to 0, blank D3 with
 * `=IF(C3=0,"",B3/C3)`, and the 400 in B3 still belongs in account spend:
 * 1200 / 40 = 30.
 *
 * The workbook itself contains the starting data only. The notes below the
 * table spell out the two edits so the reader can make them in a copy.
 *
 *   node scripts/make-cpa-example.mjs
 */
import { mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import ExcelJS from 'exceljs'

function isMain() {
  return process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
}

const ROOT = fileURLToPath(new URL('..', import.meta.url))

export const CPA_EXAMPLE_PATH = join(ROOT, 'examples', 'cpa-comparison.xlsx')
export const CPA_SHEET = '广告成本'
export const CPA_HEADERS = ['广告系列', '花费', '转化', '每次转化成本']
/** Two invented rows, in sheet order; column D is derived. */
export const CPA_ROWS = [
  ['购物广告', 800, 40],
  ['品牌搜索', 400, 40],
]
export const CPA_ROW_FORMULAS = ['=B2/C2', '=B3/C3']
/** Two summary formulas in the lower table, both 15 on the starting data. */
export const CPA_SUMMARY_FORMULAS = ['=AVERAGE(D2:D3)', '=SUM(B2:B3)/SUM(C2:C3)']
export const CPA_SUMMARY_LABELS = ['简单平均', '账户整体']
export const CPA_SUMMARY_NOTES = ['各广告系列的每次转化成本取平均', '账户总花费 ÷ 账户总转化']
export const CPA_NOTES = [
  '练习 1：把 C3 从 40 改成 10。',
  '简单平均变成 30，账户整体是 1200 ÷ 50 = 24。',
  '练习 2：把 C3 改成 0，D3 写成 =IF(C3=0,"",B3/C3) 留空。',
  'B3 的 400 仍计入账户总花费，账户整体是 1200 ÷ 40 = 30。',
  '两个公式的结构都没有错；公式体检只核对引用是否一致，不判断该用哪种口径。',
]

/** Write the example workbook and return its path. */
export async function writeCpaExample(path = CPA_EXAMPLE_PATH) {
  mkdirSync(dirname(path), { recursive: true })
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'dsh-excel-chat'
  // Excel should calculate the formulas when the reader opens the file: the
  // cached values ExcelJS writes are not there for a formula cell.
  workbook.calcProperties.fullCalcOnLoad = true
  const sheet = workbook.addWorksheet(CPA_SHEET)

  sheet.addRow(CPA_HEADERS)
  sheet.getRow(1).font = { bold: true }
  CPA_ROWS.forEach((row, index) => {
    sheet.addRow([...row, { formula: CPA_ROW_FORMULAS[index].slice(1) }])
  })

  sheet.getCell('A5').value = '两种汇总口径（初始结果都是 15）'
  sheet.getCell('A5').font = { bold: true }
  // One formula per column: `detectPatternAnomalies` compares formulas inside
  // a column, so putting both summaries in one column would make this clean
  // example report two false "structure mismatch" anomalies.
  sheet.getCell('B6').value = CPA_SUMMARY_LABELS[0]
  sheet.getCell('C6').value = CPA_SUMMARY_LABELS[1]
  sheet.getRow(6).font = { bold: true }
  sheet.getCell('B7').value = { formula: CPA_SUMMARY_FORMULAS[0].slice(1) }
  sheet.getCell('C7').value = { formula: CPA_SUMMARY_FORMULAS[1].slice(1) }
  sheet.getCell('B7').numFmt = '0.00'
  sheet.getCell('C7').numFmt = '0.00'
  sheet.getCell('B8').value = CPA_SUMMARY_NOTES[0]
  sheet.getCell('C8').value = CPA_SUMMARY_NOTES[1]

  CPA_NOTES.forEach((note, index) => {
    const row = 10 + index
    sheet.getCell(`A${row}`).value = note
  })

  sheet.columns.forEach((column, index) => { column.width = [30, 22, 12, 42][index] })
  sheet.getColumn('D').numFmt = '0.00'
  sheet.getColumn('C').numFmt = '0'
  await workbook.xlsx.writeFile(path)
  return path
}

if (isMain()) {
  const path = await writeCpaExample()
  console.log(`wrote ${path}`)
}
