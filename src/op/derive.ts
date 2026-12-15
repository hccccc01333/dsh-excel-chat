/**
 * Derive a whole column from existing cells in one operation.
 *
 * The planner used to emit `set` + `fill` for every derived column, and regularly
 * forgot the `fill` or wrote a formula with the wrong relative reference. These
 * helpers take the higher-level intent and write one live formula per row.
 */
import type ExcelJS from 'exceljs'
import { columnToNumber } from '../formula.ts'
import type { ExcelOperation } from '../operation-types.ts'
import { parseRange, writeContent } from './core.ts'

type DeriveOperation = Extract<ExcelOperation, { op: 'deriveColumn' }>

const defaultHeaders: Record<DeriveOperation['kind'], string> = {
  year: '年份', month: '月份', yearMonth: '年月', quarter: '季度',
  week: '周', weekday: '星期', dateDiff: '间隔天数', workdays: '工作日',
  monthEnd: '月末', age: '账龄', concat: '拼接结果', bucket: '分档',
}

function quoted(text: string): string {
  return `"${text.replace(/"/g, '""')}"`
}

function endExpression(value: string | undefined, row: number, kind: string): string {
  if (value === undefined) {
    if (kind === 'age') return 'TODAY()'
    throw new Error(`deriveColumn ${kind} requires endValue`)
  }
  const trimmed = value.trim()
  if (/^TODAY\(\)$/i.test(trimmed)) return 'TODAY()'
  if (trimmed.startsWith('=')) return trimmed.slice(1)
  if (/^[A-Za-z]{1,3}\d+$/.test(trimmed)) return trimmed
  if (/^[A-Za-z]{1,3}$/.test(trimmed)) return `${trimmed}${row}`
  throw new Error(`deriveColumn cannot interpret endValue "${value}"`)
}

function formulaFor(kind: DeriveOperation['kind'], operation: DeriveOperation, row: number): string {
  const source = operation.sourceColumn
  if (!source && kind !== 'concat') throw new Error(`deriveColumn ${kind} requires sourceColumn`)
  const ref = source ? `${source}${row}` : ''
  switch (kind) {
    case 'year': return `=YEAR(${ref})`
    case 'month': return `=MONTH(${ref})`
    case 'yearMonth': return `=TEXT(${ref},"yyyy-mm")`
    case 'quarter': return `=ROUNDUP(MONTH(${ref})/3,0)`
    case 'week': return `=WEEKNUM(${ref})`
    case 'weekday': return `=WEEKDAY(${ref},2)`
    case 'dateDiff': {
      const end = endExpression(operation.endValue, row, kind)
      const unit = operation.unit ?? 'day'
      if (unit === 'day') return `=${end}-${ref}`
      if (unit === 'month' || unit === 'year') return `=DATEDIF(${ref},${end},"${unit === 'month' ? 'm' : 'y'}")`
      throw new Error(`deriveColumn unsupported unit ${unit}`)
    }
    case 'workdays': return `=NETWORKDAYS(${ref},${endExpression(operation.endValue, row, kind)})`
    case 'monthEnd': return `=EOMONTH(${ref},0)`
    case 'age': return `=DATEDIF(${ref},${endExpression(operation.endValue, row, kind)},"y")`
    case 'concat': {
      const columns = operation.sourceColumns ?? []
      if (columns.length === 0) throw new Error('deriveColumn concat requires sourceColumns')
      const separator = operation.separator ?? ''
      const parts = columns.flatMap((column, index) =>
        index === 0 ? [`${column}${row}`] : [quoted(separator), `${column}${row}`])
      return `=${parts.join('&')}`
    }
    case 'bucket': {
      const buckets = operation.buckets ?? []
      const labels = operation.labels ?? []
      if (buckets.length === 0 || labels.length !== buckets.length + 1) {
        throw new Error('deriveColumn bucket needs labels.length === buckets.length + 1')
      }
      let expression = quoted(labels[labels.length - 1]!)
      for (let index = buckets.length - 1; index >= 0; index -= 1) {
        expression = `IF(${ref}<${buckets[index]},${quoted(labels[index]!)},${expression})`
      }
      return `=${expression}`
    }
  }
}

export function deriveColumn(workbook: ExcelJS.Workbook, operation: DeriveOperation): number {
  const parsed = parseRange(workbook, operation.range)
  const target = columnToNumber(operation.column)
  if (target < 1 || target > 16384) throw new Error(`deriveColumn invalid column ${operation.column}`)
  const top = Math.min(parsed.startRow, parsed.endRow)
  const bottom = Math.max(parsed.startRow, parsed.endRow)
  const headerCell = parsed.sheet.getCell(top, target)
  if (!operation.overwrite && headerCell.value !== null && headerCell.value !== undefined && headerCell.value !== '') {
    throw new Error(`deriveColumn target header ${operation.column}${top} is not empty`)
  }
  writeContent(headerCell, operation.header ?? defaultHeaders[operation.kind])
  headerCell.font = { bold: true }

  let written = 0
  for (let row = top + 1; row <= bottom; row += 1) {
    const cell = parsed.sheet.getCell(row, target)
    if (!operation.overwrite && cell.value !== null && cell.value !== undefined && cell.value !== '') {
      throw new Error(`deriveColumn target cell ${operation.column}${row} is not empty`)
    }
    writeContent(cell, formulaFor(operation.kind, operation, row))
    if (operation.numberFormat) cell.numFmt = operation.numberFormat
    written += 1
  }
  return written
}
