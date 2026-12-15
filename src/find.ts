/**
 * Workbook-wide find. Excel's Find dialog works on the open sheet by default;
 * this tool searches every sheet (or one named sheet) and returns stable cell
 * ids so the result can be fed straight into excel_read / excel_operate.
 */
import { readFile } from 'node:fs/promises'
import { readWorkbookDetail } from './read.ts'
import { t } from './i18n.ts'

export type FindMode = 'contains' | 'whole' | 'regex'

export interface FindOptions {
  query: string
  sheet?: string
  mode?: FindMode
  caseSensitive?: boolean
  /** Search cached cell values (the default). */
  inValues?: boolean
  /** Search formula text as well (the default). */
  inFormulas?: boolean
  maxResults?: number
}

export interface FindMatch {
  sheet: string
  /** Address without the sheet prefix, e.g. "C12". */
  cell: string
  /** Canonical `Sheet!C12` id accepted by excel_read / excel_operate. */
  id: string
  type: string
  value: string | number | boolean | null
  formula?: string
  /** The substring that actually matched, for regex and partial searches. */
  match: string
}

export interface FindResult {
  query: string
  mode: FindMode
  sheetsSearched: number
  cellsSearched: number
  matches: FindMatch[]
  totalMatches: number
  truncated: boolean
}

function escapeLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function textOf(value: string | number | boolean | null): string {
  if (value === null) return ''
  return String(value)
}

/** Search a workbook without modifying it. */
export async function findInWorkbook(path: string, options: FindOptions): Promise<FindResult> {
  const query = options.query
  if (typeof query !== 'string' || query === '') throw new Error(t('查找关键词不能为空'))
  const mode: FindMode = options.mode === 'whole' || options.mode === 'regex' ? options.mode : 'contains'
  const flags = options.caseSensitive ? '' : 'i'
  let pattern: RegExp
  try {
    pattern = new RegExp(mode === 'regex' ? query : escapeLiteral(query), flags)
  } catch (error) {
    throw new Error(t('查找正则无效：{message}', {
      message: error instanceof Error ? error.message : String(error),
    }))
  }
  const maxResults = Number.isFinite(options.maxResults) && (options.maxResults ?? 0) > 0
    ? Math.floor(options.maxResults!)
    : 100
  const searchValues = options.inValues !== false
  const searchFormulas = options.inFormulas !== false

  const sheets = await readWorkbookDetail(path, {
    sheet: options.sheet,
  })
  const matches: FindMatch[] = []
  let cellsSearched = 0
  let totalMatches = 0
  for (const sheet of sheets) {
    for (const cell of sheet.cells) {
      cellsSearched += 1
      const candidates: Array<{ text: string; formula?: string }> = []
      if (searchValues) candidates.push({ text: textOf(cell.value) })
      if (searchFormulas && cell.formula !== undefined) {
        candidates.push({ text: cell.formula, formula: cell.formula })
      }
      let hit: { text: string; formula?: string } | undefined
      let matched = ''
      for (const candidate of candidates) {
        if (candidate.text === '') continue
        pattern.lastIndex = 0
        const found = pattern.exec(candidate.text)
        if (found === null) continue
        if (mode === 'whole' && found[0] !== candidate.text) continue
        hit = candidate
        matched = found[0]
        break
      }
      if (hit === undefined) continue
      totalMatches += 1
      if (matches.length >= maxResults) continue
      const bang = cell.id.lastIndexOf('!')
      matches.push({
        sheet: sheet.sheet,
        cell: bang < 0 ? cell.id : cell.id.slice(bang + 1),
        id: cell.id,
        type: cell.type,
        value: cell.value,
        ...(hit.formula === undefined ? {} : { formula: hit.formula }),
        match: matched,
      })
    }
  }
  return {
    query,
    mode,
    sheetsSearched: sheets.length,
    cellsSearched,
    matches,
    totalMatches,
    truncated: totalMatches > matches.length,
  }
}
