import { createRequire } from 'node:module'
import * as exceljsImport from 'exceljs'
import type ExcelJS from 'exceljs'

type ExcelJSModule = { Workbook: new () => ExcelJS.Workbook }

function hasWorkbook(value: unknown): value is ExcelJSModule {
  return (typeof value === 'object' || typeof value === 'function') && value !== null
    && typeof (value as { Workbook?: unknown }).Workbook === 'function'
}

/**
 * Pick the real exports object out of whatever shape an ESM loader hands a
 * CommonJS package: the exports themselves, a module namespace, or a default
 * wrapping either of those. DSH 0.3 loads profile plugins through its own
 * resolution layer, and there `import ExcelJS from 'exceljs'` arrived as an
 * object whose `Workbook` was undefined even though the installed package was
 * fine; requiring the CommonJS entry (and unwrapping it if needed) avoids
 * depending on that interop. Whichever candidate carries `Workbook` first wins.
 */
export function unwrapExcelJS(value: unknown): ExcelJSModule | undefined {
  let current: unknown = value
  for (let depth = 0; depth < 6; depth += 1) {
    if (hasWorkbook(current)) return current
    if (current === null || (typeof current !== 'object' && typeof current !== 'function')) return undefined
    const record = current as { default?: unknown; 'module.exports'?: unknown }
    const next = record.default ?? record['module.exports']
    if (next === undefined || next === current) return undefined
    current = next
  }
  return undefined
}

let resolved: ExcelJSModule | undefined

function exceljs(): ExcelJSModule {
  if (resolved !== undefined) return resolved
  const candidates: unknown[] = []
  try {
    candidates.push(createRequire(import.meta.url)('exceljs'))
  } catch {
    // Fall through to the ESM namespace.
  }
  candidates.push(exceljsImport)
  for (const candidate of candidates) {
    const module = unwrapExcelJS(candidate)
    if (module !== undefined) {
      resolved = module
      return module
    }
  }
  throw new Error('exceljs did not expose a Workbook constructor')
}

export function newWorkbook(): ExcelJS.Workbook {
  return new (exceljs().Workbook)()
}
