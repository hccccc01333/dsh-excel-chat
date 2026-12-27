import { numberToColumn, columnToNumber } from '../formula.ts'

export type Field = 'price' | 'qty' | 'sales' | 'unitCost' | 'cost' | 'profit' | 'margin'
  | 'basePay' | 'bonus' | 'grossPay' | 'discount' | 'discounted' | 'target' | 'actual' | 'completion' | 'prior' | 'current' | 'growth' | 'input' | 'unknown'
export type Value = string | number | boolean | null
export type OcrEvidence = {
  reason: string
  native?: string
  alternative?: string
  supplement?: string
  enhanced?: string
  review?: string
}
export interface CellIR {
  address: string
  rawText: string
  /** Confirmed source transcription, independent of later scenario edits. */
  correction?: { text: string; via: 'review' | 'enhanced' | 'correct' | 'verify' }
  value: Value
  dataType: 'text' | 'empty' | 'currency' | 'number' | 'percentage' | 'date'
  decimals: number
  confidence: number | null
  ocr?: OcrEvidence
  bbox: { x: number; y: number; width: number; height: number }
  status: 'recognized' | 'verified' | 'pending' | 'conflict' | 'user_confirmed'
  inferredFormula?: string
  formula?: string
  edited?: string
  coveredBy?: string
}
export interface Candidate {
  target: string
  label: string
  score: number
  matched: number
  tested: number
  conflicts: string[]
  expressions: Record<string, string>
}
export interface SourcePage {
  width: number
  height: number
  headerRows: number
  overlapRows: number
  /** Physical row index -> one-based workbook row, including repeated headers. */
  rowMap: number[]
  /** Only duplicated cells need a second bounding box. */
  repeatedBoxes: CellIR['bbox'][]
}
export interface SheetIR {
  id: string
  name: string
  recognition?: { mode: 'local' | 'hybrid'; reviewed: number; failed: number; enhancedPages?: number; deferred?: number }
  source: { type: 'screenshot'; path: string; width: number; height: number; pages?: SourcePage[] }
  rows: number
  columns: number
  headerRow: number
  fields: Field[]
  cells: CellIR[]
  mergedRanges: string[]
  formulas: Candidate[]
  inferenceDisabled?: boolean
  warnings: { address: string; message: string }[]
}

export function transcription(cell: CellIR) {
  return cell.correction?.text ?? cell.rawText
}
export function isIdentifier(title: string) {
  return /^(?:编号|序号|编码|产品编号|工号|学号|id|sku)$/i.test(title.trim())
}

// A vertical merge can end on the leaf header row. Keep the covered cells
// empty for evidence/export and use the anchor for semantics in that column.
export function headerText(sheet: Pick<SheetIR, 'cells' | 'columns' | 'headerRow'>, index: number) {
  const { headerRow, columns, cells } = sheet
  if (!headerRow) return ''
  const cell = cells[(headerRow - 1) * columns + index]
  if (!cell?.coveredBy) return cell ? transcription(cell) : ''
  const { col, row } = position(cell.coveredBy)
  return col === index + 1 ? transcription(cells[(row - 1) * columns + index]) : ''
}

export function normalize(raw: string): Pick<CellIR, 'value' | 'dataType' | 'decimals'> {
  const text = raw.trim().normalize('NFKC').replaceAll('−', '-')
  const literal = { value: raw, dataType: 'text' as const, decimals: 0 }
  if (!text) return { value: null, dataType: 'empty', decimals: 0 }
  const date = /^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?$/.exec(text)
  if (date) {
    const iso = `${date[1]}-${date[2].padStart(2, '0')}-${date[3].padStart(2, '0')}`
    const time = Date.parse(iso)
    if (Number.isFinite(time) && new Date(time).toISOString().startsWith(iso)) {
      return { value: iso, dataType: 'date', decimals: 0 }
    }
  }
  const accounting = /^\(.*\)$/.test(text)
  const parts = /^([+-]?)([¥$€£]?)\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)\s*(%|万亿?元?|亿[元]?|元)?$/.exec(
    accounting ? text.slice(1, -1) : text,
  )
  if (!parts || (accounting && parts[1])) return literal
  const [, sign, currency, digits, unit = ''] = parts
  const plain = digits.replaceAll(',', '')
  if (/^0\d/.test(plain) || plain.replace(/[.]/g, '').length > 15) return literal
  const power = unit === '%' ? -2 : unit.startsWith('万亿') ? 12
    : unit.startsWith('万') ? 4 : unit.startsWith('亿') ? 8 : 0
  const value = Number(plain + 'e' + power) * (accounting || sign === '-' ? -1 : 1)
  const decimals = plain.split('.')[1]?.length ?? 0
  return { value: value || 0, dataType: unit === '%' ? 'percentage' : currency || unit ? 'currency' : 'number', decimals }
}

export function matches(cell: CellIR, result: number): boolean {
  if (typeof cell.value !== 'number' || !Number.isFinite(result)) return false
  const scale = cell.dataType === 'percentage' ? 0.01
    : /万亿元?$/.test(transcription(cell)) ? 1e12 : /亿元?$/.test(transcription(cell)) ? 1e8 : /万元?$/.test(transcription(cell)) ? 1e4 : 1
  const tolerance = 0.5 * 10 ** -cell.decimals * scale
  return Math.abs(result - cell.value) < tolerance + Number.EPSILON * Math.abs(result)
}

const roles: [Field, RegExp][] = [
  ['price', /^(单价|售价|原价|销售单价|unitprice|price)$/],
  ['qty', /^(数量|销售数量|销量|件数|qty|quantity|units)$/],
  ['sales', /^(销售额|销售收入|营收|收入|总价|金额|revenue|sales|amount)$/],
  ['unitCost', /^(单位成本|单件成本|成本单价|进价|unitcost)$/],
  ['cost', /^(总成本|销售成本|成本|totalcost|cost)$/],
  ['profit', /^(利润|毛利|净利润|profit|grossprofit)$/],
  ['margin', /^(利润率|毛利率|净利率|margin|profitmargin)$/],
  ['basePay', /^(底薪|基本工资|基本薪资|basepay)$/], ['bonus', /^(奖金|绩效奖金|bonus)$/],
  ['grossPay', /^(应发工资|应发合计|工资合计|grosspay)$/],
  ['discount', /^(折扣|折扣率|discount)$/], ['discounted', /^(折后价|折后单价|discountedprice)$/],
  ['target', /^(目标|目标值|计划|target)$/], ['actual', /^(实际|实际值|完成量|actual)$/],
  ['completion', /^(达成率|完成率|completion)$/], ['prior', /^(上期|上月|去年|prior)$/],
  ['current', /^(本期|本月|今年|current)$/], ['growth', /^(增长率|同比增长率|环比增长率|growth)$/],
  ['input', /^(序号|编号|编码|商品|名称|日期|id|sku|name|date|产品编号|工号|学号)$/],
]
export function field(text: string, hint?: unknown): Field {
  const key = text.toLowerCase().replace(/\s|[（(].*?[）)]|[%％]/g, '')
  return roles.find(([, re]) => re.test(key))?.[0] ?? (roles.find(([role]) => role === hint)?.[0] ?? 'unknown')
}

export function position(address: string) {
  const m = /^([A-Z]{1,3})([1-9]\d{0,5})$/.exec(address)
  if (!m) throw new Error(`无效地址 ${address}`)
  return { col: columnToNumber(m[1]), row: Number(m[2]) }
}

function edges(values: unknown, count: number, size: number) {
  if (!Array.isArray(values) || values.length !== count + 1 || values.some((v, i) =>
    !Number.isFinite(v) || v < 0 || v > 1000 || (i && v <= values[i - 1]))) {
    throw new Error('表格边界与行列数不符，请裁剪为单张清晰表格再试')
  }
  return values.map(v => v * size / 1000)
}

/** A compact grid avoids repeating four coordinates for every token in the model output. */
export function parseGrid(input: unknown, source: SheetIR['source'], id: string): SheetIR {
  const grid = input as { rows: string[][]; x: number[]; y: number[]; headerRow?: number
    fields?: unknown[]; mergedRanges?: string[]; uncertain?: string[]; confidence?: Record<string, number> }
  const rows = grid?.rows?.length
  const columns = grid?.rows?.[0]?.length
  if (!Array.isArray(grid?.rows) || rows < 1 || !columns || columns > 64 || rows > 2000 || rows * columns > 12000 ||
    grid.rows.some(row => !Array.isArray(row) || row.length !== columns || row.some(v => typeof v !== 'string' || v.length > 4096))) {
    throw new Error('未识别到完整的矩形表格，支持最多 2000 行、64 列、12000 格')
  }
  const x = edges(grid.x, columns, source.width)
  const y = edges(grid.y, rows, source.height)
  const headerRow = grid.headerRow ?? 1
  if (!Number.isInteger(headerRow) || headerRow < 0 || headerRow > rows) throw new Error('无效表头行')
  const warnings: SheetIR['warnings'] = []
  const uncertain = new Set(Array.isArray(grid.uncertain) ? grid.uncertain : [])
  const cells = grid.rows.flatMap((line, r) => line.map((rawText, c): CellIR => {
    const address = numberToColumn(c + 1) + (r + 1)
    const score = grid.confidence?.[address]
    const confidence = typeof score === 'number' && score >= 0 && score <= 1 ? score : null
    if (uncertain.has(address) || (confidence !== null && confidence < 0.8)) warnings.push({ address, message: '请核对原图' })
    const data = normalize(rawText)
    return { address, rawText, ...data, confidence, status: 'recognized',
      bbox: { x: x[c], y: y[r], width: x[c+1] - x[c], height: y[r+1] - y[r] } }
  }))
  if (!cells.some(c => c.value !== null)) throw new Error('未识别到非空内容')
  const mergedRanges = grid.mergedRanges ?? []
  if (!Array.isArray(mergedRanges) || mergedRanges.length > cells.length) throw new Error('无效合并区域')
  const occupied = new Set<string>()
  for (const range of mergedRanges) {
    const [start, end, extra] = range.split(':')
    const a = position(start), b = position(end)
    if (extra !== undefined || a.row > b.row || a.col > b.col || b.col > columns || b.row > rows || start === end) {
      throw new Error(`无效合并区域 ${range}`)
    }
    for (let r = a.row; r <= b.row; r++) for (let c = a.col; c <= b.col; c++) {
      const cell = cells[(r - 1) * columns + c - 1]
      if (occupied.has(cell.address) || (cell.address !== start && cell.rawText)) throw new Error(`合并会覆盖原值 ${range}`)
      occupied.add(cell.address)
      if (cell.address !== start) cell.coveredBy = start
      else {
        cell.bbox.width = x[b.col] - x[a.col - 1]
        cell.bbox.height = y[b.row] - y[a.row - 1]
      }
    }
  }
  const fields = grid.rows[0].map((_, c) => {
    const title = headerText({ cells, columns, headerRow }, c)
    if (isIdentifier(title)) {
      for (let r = headerRow; r < rows; r++) {
        const cell = cells[r * columns + c]
        if (cell.rawText) Object.assign(cell, { dataType: 'text', value: cell.rawText })
      }
    }
    return field(title, grid.fields?.[c])
  })
  return { id, name: 'ReSheet', source, rows, columns, headerRow, fields, cells, mergedRanges, warnings, formulas: [] }
}
