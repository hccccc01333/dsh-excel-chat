import { transcription, type CellIR, type SheetIR } from '../resheet/sheet.ts'

export function display(c: CellIR) {
  if (!c.formula) return c.edited ?? transcription(c)
  if (typeof c.value !== 'number') return String(c.value ?? '')
  const pct = c.dataType === 'percentage'
  return (c.value * (pct ? 100 : 1)).toLocaleString('en-US', {
    minimumFractionDigits: c.decimals, maximumFractionDigits: Math.max(c.decimals, 2),
    useGrouping: /[,，]/.test(transcription(c)),
  }) + (pct ? '%' : '')
}

// Replacing a rounded OCR value with a full-precision formula often leaves
// the rendered percentage unchanged. Keep precision in the calculation only.
export function visibleChanges(before: SheetIR, after: SheetIR) {
  return after.cells.flatMap((cell,i) => {
    const prior = before.cells[i]
    if (!prior || cell.coveredBy || (prior.value === cell.value && prior.edited === cell.edited &&
        prior.formula === cell.formula)) return []
    const from = display(prior), to = display(cell)
    return from === to ? [] : [{id:cell.address,before:from,after:to}]
  })
}

export function cardCounts(sheet: SheetIR) {
  return { recoveryId:sheet.id, formulas:sheet.cells.filter(c=>c.formula).length,
    conflicts:sheet.cells.filter(c=>c.status==='conflict').length }
}
