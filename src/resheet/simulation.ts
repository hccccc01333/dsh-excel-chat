import { numberToColumn } from '../formula.ts'
import { changeSheet, evaluate, type Change } from './calculate.ts'
import { isSummary } from './inference.ts'
import { headerText, normalize, position, transcription, type CellIR, type Field, type SheetIR } from './sheet.ts'

export interface Adjustment {
  column: string
  factor?: number
  value?: number
}
export interface Scenario { row?: number; adjustments: Adjustment[] }
type Variable = {
  index: number
  column: string
  label: string
  field: Field
  percentage: boolean
}
export interface Calculator {
  rows: number[]
  excluded: number[]
  inputs: Variable[]
  outputs: Variable[]
}
export type Metric = {
  column: string
  label: string
  percentage: boolean
  method: 'value' | 'sum' | 'average' | 'weighted'
  before: number
  after: number
  delta: number
}

export function at(sheet: SheetIR, row: number, index: number) {
  return sheet.cells[(row - 1) * sheet.columns + index]
}

// Discover actual operands through the same parser that performs recalculation.
// A suggestive heading alone is never enough to make a cell a control.
export function buildCalculator(sheet: SheetIR): Calculator {
  const flagged = new Set(sheet.warnings.map(w => w.address))
  const rows: number[] = [], excluded: number[] = []
  let inputCols: Set<number> | undefined, outputCols: Set<number> | undefined
  const intersect = (a: Set<number> | undefined, b: Set<number>) =>
    a ? new Set([...a].filter(c => b.has(c))) : b
  for (let row = sheet.headerRow+1; row <= sheet.rows; row++) {
    if (isSummary(transcription(at(sheet,row,0)))) continue
    const cells = sheet.cells.slice((row-1)*sheet.columns,row*sheet.columns)
    if (!cells.some(c => typeof c.value === 'number')) continue
    const operands = new Set<number>(), results = new Set<number>()
    let unsafe = cells.some(c => c.status === 'pending' || c.status === 'conflict' ||
      (flagged.has(c.address) && c.status !== 'user_confirmed'))
    if (!unsafe) {
      cells.forEach((cell, index) => {
        if (!cell.formula) return
        const refs = new Set<number>()
        evaluate(cell.formula, address => {
          const p = position(address)
          if (p.row !== row) unsafe = true
          refs.add(p.col - 1)
          return at(sheet,p.row,p.col-1).value
        })
        if (!refs.size) return
        results.add(index)
        for (const c of refs) {
          const input = cells[c]
          if (input && !input.formula && !input.inferredFormula && !input.coveredBy && typeof input.value === 'number' &&
              !/^(编号|序号|编码|产品编号|工号|学号|id|sku|日期|date|手机号|电话)$/i.test(headerText(sheet,c).trim())) operands.add(c)
        }
      })
    }
    if (unsafe || !operands.size) { excluded.push(row); continue }
    rows.push(row)
    inputCols = intersect(inputCols, operands)
    outputCols = intersect(outputCols, results)
  }
  function describe(cols?: Set<number>): Variable[] {
    return [...cols ?? []].sort((a,b) => a-b).flatMap(index => {
      const column = numberToColumn(index+1)
      const percentage = at(sheet, rows[0], index).dataType === 'percentage'
      if (rows.some(r => (at(sheet,r,index).dataType === 'percentage') !== percentage)) return []
      return [{ index, column, label: headerText(sheet,index) || column, field: sheet.fields[index], percentage }]
    })
  }
  return { rows, excluded, inputs: describe(inputCols), outputs: describe(outputCols) }
}

// Preserve unit suffixes, currency and displayed precision when scaling a column.
// Reject conversions that would silently turn large/small numeric values into text.
export function adjustedText(cell: CellIR, value: number) {
  if (!Number.isFinite(value)) throw new Error('调整结果超过支持的数值范围')
  const source = (cell.edited ?? cell.rawText).trim().normalize('NFKC').replace(/\)$/, '')
  const suffix = source.match(/(万亿?元?|亿元?|元|%)$/)?.[1] ?? ''
  const prefix = source.match(/[¥$€£]/)?.[0] ?? ''
  const scale = suffix === '%' ? 0.01 : suffix.startsWith('万亿') ? 1e12 :
    suffix.startsWith('万') ? 1e4 : suffix.startsWith('亿') ? 1e8 : 1
  const magnitude = Number((Math.abs(value) / scale).toPrecision(15))
  const digits = String(magnitude)
  if (digits.includes('e') || !Number.isFinite(magnitude)) throw new Error('调整结果超过支持的数值范围')
  const decimals = Math.max(cell.decimals, digits.split('.')[1]?.length ?? 0)
  const text = (value < 0 ? '-' : '') + prefix + magnitude.toFixed(Math.min(100, decimals)) + suffix
  const parsed = normalize(text).value
  if (typeof parsed !== 'number' || Math.abs(parsed-value) > Math.abs(value)*1e-14) throw new Error('调整结果超过支持的数值精度')
  return text
}

function measure(sheet: SheetIR, next: SheetIR, plan: Calculator, rows: number[], single: boolean): Metric[] {
  return plan.outputs.map(output => {
    const { column, index, label, field, percentage } = output
    // Weight a recovered ratio by its actual denominator. A custom ratio
    // without a known denominator is explicitly shown as an average.
    const weight = field === 'margin' ? 'sales' : field === 'completion' ? 'target' : field === 'growth' ? 'prior' : undefined
    const denominator = weight ? sheet.fields.indexOf(weight) : -1
    const weighted = denominator >= 0 && rows.every(r => {
      const c = at(sheet,r,index)
      const divisor = numberToColumn(denominator+1) + r
      return c.formula === c.inferredFormula && typeof at(sheet,r,denominator).value === 'number' &&
        (c.formula?.endsWith('/' + divisor) || c.formula?.includes('/(' + divisor + '*'))
    })
    const method = single ? 'value' : weighted ? 'weighted' : percentage || weight || field === 'discounted' ? 'average' : 'sum'
    function total(source: SheetIR) {
      let sum = 0, weights = 0
      for (const row of rows) {
        const w = method === 'weighted' ? Number(at(source,row,denominator).value) : 1
        sum += Number(at(source,row,index).value) * w
        weights += w
      }
      const result = method === 'sum' ? sum : sum / weights
      if (!Number.isFinite(result)) throw new Error(label + ' 无法汇总，请检查分母或选择单行试算')
      return result
    }
    const before = total(sheet), after = total(next)
    const delta = after - before
    if (!Number.isFinite(delta)) throw new Error('变化量超出支持的数值范围')
    return { column, label, percentage, method, before, after, delta }
  })
}

/** Always calculate from the supplied revision. The workbench only sends
 * the parameters to the host, which rediscovers and validates all inputs. */
export function simulate(sheet: SheetIR, scenario: Scenario, plan = buildCalculator(sheet)) {
  if (!scenario || !Array.isArray(scenario.adjustments) || scenario.adjustments.length > plan.inputs.length ||
      !plan.inputs.length || !plan.outputs.length) throw new Error('没有匹配的可调输入，请先核对表格公式')
  const { row, adjustments } = scenario
  if (row !== undefined && !plan.rows.includes(row)) throw new Error('仅支持已核对的公式明细行')
  const rows = row === undefined ? plan.rows : [row]
  const seen = new Set<string>()
  const changes: Change[] = []
  for (const adjustment of adjustments) {
    const { column, value, factor } = adjustment
    const input = plan.inputs.find(v => v.column === column?.toUpperCase())
    if (!input || seen.has(input.column)) throw new Error('请为每个原始输入列指定一次调整')
    seen.add(input.column)
    if ((value === undefined) === (factor === undefined) || !Number.isFinite(value ?? factor) ||
        (factor !== undefined && factor < 0)) throw new Error('请输入一个数值或非负调整倍数')
    for (const r of rows) {
      const cell = at(sheet,r,input.index)
      const adjusted = value ?? Number(cell.value) * factor!
      if (adjusted === cell.value) continue
      const text = adjustedText(cell,adjusted)
      if (normalize(text).value !== cell.value) changes.push({ address: cell.address, value: text })
    }
  }
  const next = changes.length ? changeSheet(sheet,changes) : sheet
  return { next, changedInputs: changes.length, metrics: measure(sheet,next,plan,rows,row !== undefined) }
}
