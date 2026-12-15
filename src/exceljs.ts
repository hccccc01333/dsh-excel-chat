import { createRequire } from 'node:module'
import { dirname, sep } from 'node:path'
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
 * wrapping either of those. Whichever candidate carries `Workbook` first wins.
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
  const require = createRequire(import.meta.url)
  const candidates: unknown[] = []
  try {
    candidates.push(require('exceljs'))
  } catch {
    // Fall through to the cache reset and ESM namespace below.
  }
  if (candidates.every((candidate) => unwrapExcelJS(candidate) === undefined)) {
    // A hot plugin reload in DSH 0.3 can leave ExcelJS's cached CommonJS
    // entries exporting the empty placeholder object, even though requiring the
    // package again afterwards works. Evict only ExcelJS's own cache entries
    // and retry before falling back to the ESM namespace.
    try {
      const entry = require.resolve('exceljs')
      const packageDir = dirname(entry)
      for (const key of Object.keys(require.cache)) {
        if (key === entry || key.startsWith(packageDir + sep)) delete require.cache[key]
      }
      candidates.push(require('exceljs'))
    } catch {
      // Report the shape failure below.
    }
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
