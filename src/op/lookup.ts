/**
 * Interval ("approximate VLOOKUP") lookups against a rule table.
 *
 * `joinSheets` handles exact matches; this handles "which band does this value
 * fall into" — commissions, discounts, grades, freight tiers and the like.
 */
import type ExcelJS from 'exceljs'
import { columnToNumber, numberToColumn } from '../formula.ts'
import type { ExcelOperation } from '../operation-types.ts'
import { cellContentOf, parseNumericText, parseRange, qualifySheetName, writeContent } from './core.ts'
import { plainContent } from '../workbook.ts'

type LookupOperation = Extract<ExcelOperation, { op: 'lookupApprox' }>

type Bound = number | string
type Rule = { bound: Bound; values: ExcelJS.CellValue[] }

function comparable(text: string): Bound {
  const numeric = parseNumericText(text)
  return numeric === null ? text : numeric
}

function literal(value: string | number | undefined): string {
  if (value === undefined) return '""'
  return typeof value === 'number' ? String(value) : `"${String(value).replace(/"/g, '""')}"`
}

export function lookupApprox(workbook: ExcelJS.Workbook, operation: LookupOperation): number {
  const main = parseRange(workbook, operation.source)
  const table = parseRange(workbook, operation.table)
  const keyColumn = columnToNumber(operation.keyColumn)
  const lowerColumn = operation.lowerBoundColumn
    ? columnToNumber(operation.lowerBoundColumn)
    : table.startCol
  if (keyColumn < main.startCol || keyColumn > main.endCol) {
    throw new Error(`lookupApprox keyColumn ${operation.keyColumn} is outside ${operation.source}`)
  }
  if (operation.valueColumns.length === 0 || operation.valueColumns.length !== operation.outputColumns.length) {
    throw new Error('lookupApprox valueColumns and outputColumns must be non-empty and equally long')
  }
  const valueColumns = operation.valueColumns.map((column) => columnToNumber(column))
  for (const column of [lowerColumn, ...valueColumns]) {
    if (column < table.startCol || column > table.endCol) {
      throw new Error(`lookupApprox column ${numberToColumn(column)} is outside ${operation.table}`)
    }
  }

  const rules: Rule[] = []
  for (let row = Math.min(table.startRow, table.endRow) + 1; row <= Math.max(table.startRow, table.endRow); row += 1) {
    const boundText = plainContent(cellContentOf(table.sheet.getCell(row, lowerColumn)))
    if (boundText === '') continue
    rules.push({
      bound: comparable(boundText),
      values: valueColumns.map((column) => table.sheet.getCell(row, column).value),
    })
  }
  if (rules.length === 0) throw new Error(`lookupApprox rule table ${operation.table} has no data rows`)
  for (let index = 1; index < rules.length; index += 1) {
    if (rules[index]!.bound < rules[index - 1]!.bound) {
      throw new Error('lookupApprox lower bounds must be in ascending order')
    }
  }

  const formulaMode = (operation.writeMode ?? 'formula') === 'formula'
  const firstTableRow = Math.min(table.startRow, table.endRow) + 1
  const lastTableRow = Math.max(table.startRow, table.endRow)
  const firstCol = Math.min(lowerColumn, ...valueColumns)
  const lastCol = Math.max(lowerColumn, ...valueColumns)
  const tableRef = `${qualifySheetName(table.sheet.name)}!$${numberToColumn(firstCol)}$${firstTableRow}:$${numberToColumn(lastCol)}$${lastTableRow}`
  const miss = literal(operation.missValue)
  const nearest = operation.matchMode === 'nearest'
  let written = 0

  for (let row = Math.min(main.startRow, main.endRow) + 1; row <= Math.max(main.startRow, main.endRow); row += 1) {
    const keyCell = main.sheet.getCell(row, keyColumn)
    const keyText = plainContent(cellContentOf(keyCell))
    if (keyText === '') continue
    const key = comparable(keyText)
    let values: ExcelJS.CellValue[]
    if (formulaMode) {
      values = valueColumns.map((column) => null)
    } else {
      let match: Rule | undefined
      if (nearest) {
        match = rules.reduce((best, rule) => {
          const distance = typeof rule.bound === 'number' && typeof key === 'number'
            ? Math.abs(rule.bound - key)
            : Number.MAX_SAFE_INTEGER
          const bestDistance = typeof best.bound === 'number' && typeof key === 'number'
            ? Math.abs(best.bound - key)
            : Number.MAX_SAFE_INTEGER
          return distance < bestDistance ? rule : best
        }, rules[0]!)
      } else {
        match = [...rules].reverse().find((rule) => rule.bound <= key)
      }
      values = match
        ? match.values
        : valueColumns.map(() => operation.missValue ?? '')
    }
    operation.outputColumns.forEach((outputColumn, index) => {
      const cell = main.sheet.getCell(row, columnToNumber(outputColumn))
      if (formulaMode) {
        const columnIndex = valueColumns[index]! - firstCol + 1
        const lookup = `VLOOKUP(${operation.keyColumn}${row},${tableRef},${columnIndex},TRUE)`
        const formula = `=IFERROR(${lookup},${miss})`
        writeContent(cell, formula)
      } else {
        writeContent(cell, values[index] ?? operation.missValue ?? '')
      }
      written += 1
    })
  }
  return written
}
