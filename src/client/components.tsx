/**
 * Presentation for the settled excel_* tool results.
 *
 * These components only render the plain JSON the Host tools return; they keep
 * no copy of the workbook and never send commands themselves. Callbacks are
 * supplied by the toolview so an example prompt or a repaired file can be
 * acted on with one click.
 */
import { useEffect, useId, useState, type ReactNode } from 'react'
import { t } from './locale.ts'

export type UseText = (text: string) => void
export interface ToolCardState {
  expanded: boolean
  toggle: () => void
}

export interface RepairLike {
  id?: unknown
  kind?: unknown
  oldValue?: unknown
  newValue?: unknown
}

export interface AnomalyLike {
  total?: unknown
  formulaCount?: unknown
  cellCount?: unknown
  byKind?: unknown
}

/**
 * Shared compact card shell: one always-visible summary row that expands on
 * click. The chat stays scannable while collapsed, and the expanded body caps
 * its own height so one large result cannot take over the conversation.
 */
export function ToolCard({
  icon,
  title,
  summary,
  badge,
  tone = 'accent',
  card,
  children,
}: {
  icon: string
  title: string
  summary?: string
  badge?: ReactNode
  tone?: 'accent' | 'success' | 'warn' | 'error'
  card: ToolCardState
  children: ReactNode
}): ReactNode {
  const bodyId = useId()
  return (
    <section className={`dshe dshe-panel dshe-card${card.expanded ? ' dshe-card--open' : ''}`}>
      <button
        type="button"
        className="dshe-card__head"
        aria-expanded={card.expanded}
        aria-controls={bodyId}
        onClick={card.toggle}
      >
        <span className={`dshe-icon dshe-card__icon dshe-card__icon--${tone}`} aria-hidden="true">{icon}</span>
        <span className="dshe-card__title">{title}</span>
        {summary !== undefined && summary !== '' && (
          <span className="dshe-card__summary" title={summary}>{summary}</span>
        )}
        {badge !== undefined && <span className="dshe-card__badge">{badge}</span>}
        <span className="dshe-card__chevron" aria-hidden="true">›</span>
      </button>
      {card.expanded && <div className="dshe-card__body" id={bodyId}>{children}</div>}
    </section>
  )
}

let lastUseMessage = ''

/** One-click "put this into the composer" affordance with a visible receipt. */
export function UseButton({ text, useText, label = t('fillComposer') }: {
  text: string
  useText?: UseText
  label?: string
}): ReactNode {
  // A receipt counter, not a boolean: a second click restarts the timer instead
  // of silently extending the first one. The button stays enabled so a failed
  // or undone insert can be retried.
  const [receipt, setReceipt] = useState(0)
  const [message, setMessage] = useState('')
  useEffect(() => {
    setReceipt(0)
    setMessage('')
  }, [text])
  useEffect(() => {
    if (receipt === 0) return
    const timer = setTimeout(() => {
      setReceipt(0)
      setMessage('')
    }, 2400)
    return () => clearTimeout(timer)
  }, [receipt])
  if (typeof useText !== 'function') return null
  const used = receipt > 0
  return (
    <span className="dshe-use">
      <button
        type="button"
        className={`dshe-btn${used ? ' dshe-btn--quiet' : ''}`}
        title={text}
        onClick={() => {
          useText(text)
          let next = t('filledTip')
          // Screen readers skip a live region message identical to the previous
          // one; a no-break space keeps repeated receipts announced.
          if (next === lastUseMessage) next += '\u00A0'
          lastUseMessage = next
          setMessage(next)
          setReceipt((count) => count + 1)
        }}
      >
        {used ? t('filled') : label}
      </button>
      <span className="dshe-use__tip" role="status" data-visible={used ? '' : undefined}>{message}</span>
    </span>
  )
}

/** Per-sheet one-liners from excel_menu / excel_insight summaries. */
export function SheetLines({ lines }: { lines: string[] }): ReactNode {
  if (lines.length === 0) return null
  return (
    <ul className="dshe-sheets">
      {lines.map((line, index) => {
        const cut = line.indexOf('：')
        const name = cut > 0 ? line.slice(0, cut) : null
        return (
          <li className="dshe-sheet" key={`${line}-${index}`}>
            {name !== null && <span className="dshe-sheet__name">{name}</span>}
            <span className="dshe-sheet__meta">{name !== null ? line.slice(cut) : line}</span>
          </li>
        )
      })}
    </ul>
  )
}

function splitLines(value: string): string[] {
  return value.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== '')
}

export interface MenuData {
  summary?: unknown
  suggestions?: unknown
  note?: unknown
}

/** Capability menu: numbered, scannable cards instead of a bare ordered list. */
export function MenuView({ data, useText, card }: { data: MenuData; useText?: UseText; card: ToolCardState }): ReactNode {
  const summary = typeof data.summary === 'string' ? data.summary : ''
  const note = typeof data.note === 'string' ? data.note : ''
  const items = (Array.isArray(data.suggestions) ? data.suggestions : [])
    .map((entry, index) => {
      const record = entry as Record<string, unknown>
      return {
        id: String(record.id ?? index + 1),
        title: String(record.title ?? ''),
        description: String(record.description ?? ''),
        example: String(record.example ?? ''),
      }
    })
    .filter((item) => item.title !== '')
  return (
    <ToolCard
      icon="☆"
      title={t('能力清单')}
      summary={splitLines(summary)[0] ?? t('menuSummary', { count: items.length })}
      badge={<span className="dshe-pill dshe-pill--accent">{t('nActions', { count: items.length })}</span>}
      card={card}
    >
      <SheetLines lines={splitLines(summary)} />
      {items.length > 0 && (
        <ol className="dshe-menu">
          {items.map((item, index) => (
            <li className="dshe-menu__item" key={item.id}>
              <span className="dshe-menu__num" aria-hidden="true">{index + 1}</span>
              <div>
                <div className="dshe-menu__title">{item.title}</div>
                {item.description !== '' && <p className="dshe-menu__desc">{item.description}</p>}
                {item.example !== '' && <code className="dshe-code">{item.example}</code>}
              </div>
              {item.example !== '' && <UseButton text={item.example} useText={useText} />}
            </li>
          ))}
        </ol>
      )}
      {note !== '' && <p className="dshe-note">{note}</p>}
    </ToolCard>
  )
}

const SEVERITY: Record<string, { sign: string; label: string; cls: string }> = {
  alert: { sign: '!', label: 'alerts', cls: 'dshe-sev--alert' },
  warn: { sign: '▲', label: 'warns', cls: 'dshe-sev--warn' },
  info: { sign: 'i', label: 'infos', cls: 'dshe-sev--info' },
}

export interface InsightData {
  summary?: unknown
  sheets?: unknown
  suggestions?: unknown
  actions?: unknown
}

interface Finding {
  severity: string
  category: string
  message: string
}

/** Data insight: counts first, findings grouped by sheet, then next actions. */
export function InsightView({ data, useText, card }: { data: InsightData; useText?: UseText; card: ToolCardState }): ReactNode {
  const rawSheets = Array.isArray(data.sheets) ? data.sheets as Array<Record<string, unknown>> : []
  const groups = rawSheets.map((record) => {
    const list = Array.isArray(record.findings) ? record.findings as Array<Record<string, unknown>> : []
    const findings: Finding[] = list.map((finding) => ({
      severity: typeof finding.severity === 'string' ? finding.severity : 'info',
      category: typeof finding.category === 'string' ? finding.category : '',
      message: typeof finding.message === 'string' ? finding.message : '',
    })).filter((finding) => finding.message !== '')
    const summary = typeof record.summary === 'string' ? record.summary : ''
    return { sheet: String(record.sheet ?? ''), summary, findings }
  })
  const all = groups.flatMap((group) => group.findings)
  const alerts = all.filter((finding) => finding.severity === 'alert').length
  const warns = all.filter((finding) => finding.severity === 'warn').length
  const actions = (Array.isArray(data.actions) ? data.actions : [])
    .map((entry) => {
      const record = entry as Record<string, unknown>
      return { label: String(record.label ?? ''), prompt: String(record.prompt ?? '') }
    })
    .filter((action) => action.label !== '' && action.prompt !== '')
  // Older Host versions only send prose suggestions; keep them usable.
  const suggestionList = actions.length > 0 ? [] : (Array.isArray(data.suggestions) ? data.suggestions : [])
    .map((value) => String(value))
    .filter((value) => value !== '')

  const infos = all.length - alerts - warns
  const findingsSummary = t('insightSummary', { alerts, warns, infos })
  return (
    <ToolCard
      icon="◈"
      title={t('insight')}
      summary={findingsSummary}
      badge={<span className="dshe-pill">{t('sheetCount', { count: groups.length })}</span>}
      tone={alerts > 0 ? 'warn' : 'accent'}
      card={card}
    >
      {groups.map((group) => (
        <details className="dshe-group" key={group.sheet} open>
          <summary>{t('findings', { sheet: group.sheet || t('sheets'), count: group.findings.length })}</summary>
          <div style={{ padding: '6px 9px 0' }}>
            <SheetLines lines={splitLines(group.summary)} />
          </div>
          {group.findings.length > 0 ? (
            <ul className="dshe-findings">
              {group.findings.map((finding, index) => {
                const severity = SEVERITY[finding.severity] ?? SEVERITY.info!
                return (
                  <li className="dshe-finding" key={`${finding.message}-${index}`}>
                    <span className={`dshe-sev ${severity.cls}`}>
                      <span aria-hidden="true">{severity.sign}</span>{t(severity.label)}
                    </span>
                    <span>{finding.message}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="dshe-empty" style={{ padding: '0 9px 8px' }}>{t('noFindings')}</p>
          )}
        </details>
      ))}
      {(actions.length > 0 || suggestionList.length > 0) && (
        <div>
          <p className="dshe-note" style={{ marginBottom: 5 }}>{t('nextSteps')}</p>
          <ul className="dshe-actions">
            {actions.map((action) => (
              <li className="dshe-action" key={`${action.label}-${action.prompt}`}>
                <span className="dshe-action__label" title={action.prompt}>{action.label}</span>
                <UseButton text={action.prompt} useText={useText} />
              </li>
            ))}
            {suggestionList.map((suggestion, index) => (
              <li className="dshe-action" key={`${suggestion}-${index}`}>
                <span className="dshe-action__label">{suggestion}</span>
                <UseButton text={suggestion} useText={useText} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </ToolCard>
  )
}

function countOf(value: AnomalyLike | undefined, key: 'total' | 'formulaCount' | 'cellCount'): number | null {
  const raw = value?.[key]
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : null
}

export interface DiffData {
  message?: unknown
  before?: unknown
  after?: unknown
  repairs?: unknown
  steps?: unknown
  repairedPath?: unknown
  outputPath?: unknown
  healthScore?: unknown
}

/** Formula health check + autofix: before → after, then a cell-level diff. */
export function DiffView({ data, openFile, card }: {
  data: DiffData
  openFile?: (path: string) => void
  card: ToolCardState
}): ReactNode {
  const before = (typeof data.before === 'object' && data.before !== null ? data.before : undefined) as AnomalyLike | undefined
  const after = (typeof data.after === 'object' && data.after !== null ? data.after : undefined) as AnomalyLike | undefined
  const beforeTotal = countOf(before, 'total')
  const afterTotal = countOf(after, 'total')
  const repairs = (Array.isArray(data.repairs) ? data.repairs : []) as RepairLike[]
  const rows = repairs
    .filter((repair) => typeof repair.id === 'string')
    .map((repair) => ({
      id: String(repair.id),
      kind: String(repair.kind ?? ''),
      old: String(repair.oldValue ?? ''),
      next: String(repair.newValue ?? ''),
    }))
  const steps = Array.isArray(data.steps) ? data.steps as Array<Record<string, unknown>> : []
  const stepLines = steps.map((step) => {
    const validation = step.validation as Record<string, unknown> | undefined
    if (!validation || typeof validation !== 'object') return String(step.name ?? '')
    return `${String(step.name ?? '')}：${String(validation.before ?? '?')} → ${String(validation.after ?? '?')} 异常，修复 ${String(validation.fixed ?? 0)} 处`
  }).filter((line) => line !== '')
  const message = typeof data.message === 'string' ? data.message : ''
  const healthScore = typeof data.healthScore === 'number' && Number.isFinite(data.healthScore)
    ? Math.round(data.healthScore)
    : null
  const paths = [data.repairedPath, data.outputPath]
    .filter((path): path is string => typeof path === 'string' && path !== '')
  const clean = afterTotal === 0
  const badge = beforeTotal !== null && afterTotal !== null ? (
    <>
      {healthScore !== null && <span className="dshe-pill dshe-pill--accent">{t('healthScore', { score: healthScore })}</span>}
      <span className="dshe-pill">{t('fixedCount', { count: rows.length })}</span>
    </>
  ) : undefined

  const headline = beforeTotal !== null && afterTotal !== null
    ? `${t('beforeAnomalies')} ${beforeTotal} → ${t('afterAnomalies')} ${afterTotal}`
    : message.split(/\r?\n/)[0] ?? ''
  return (
    <ToolCard
      icon="✓"
      title={t('autofix')}
      summary={message !== '' ? message.split(/\r?\n/)[0] : headline}
      badge={badge ?? (healthScore !== null ? (
        <span className="dshe-pill dshe-pill--accent">{t('healthScore', { score: healthScore })}</span>
      ) : undefined)}
      tone={clean ? 'success' : 'warn'}
      card={card}
    >
      {message !== '' && <p className="dshe-note" style={{ whiteSpace: 'pre-wrap' }}>{message}</p>}
      {beforeTotal !== null && afterTotal !== null && (
        <div className="dshe-flow">
          <div className="dshe-flow__box">
            <strong>{beforeTotal}</strong>
            <span className="dshe-flow__label">{t('beforeAnomalies')}</span>
          </div>
          <span className="dshe-flow__arrow" aria-hidden="true">→</span>
          <div className={`dshe-flow__box${clean ? ' dshe-stat--success' : ''}`}>
            <strong>{afterTotal}</strong>
            <span className="dshe-flow__label">{t('afterAnomalies')}</span>
          </div>
          {clean && <span className="dshe-pill dshe-pill--success" role="status">{t('consistent')}</span>}
        </div>
      )}
      {rows.length > 0 && (
        <div className="dshe-table-wrap" role="region" aria-label="公式修复前后对照" tabIndex={0}>
          <table className="dshe-table">
            <thead>
              <tr><th scope="col">{t('cell')}</th><th scope="col">{t('before')}</th><th scope="col">{t('after')}</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.id}{row.kind !== '' && <span className="dshe-kind">{row.kind}</span>}</th>
                  <td><code className="dshe-old">{row.old}</code></td>
                  <td><code className="dshe-new">{row.next}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {stepLines.length > 0 && (
        <ul className="dshe-steps">{stepLines.map((line, index) => <li key={`${line}-${index}`}>{line}</li>)}</ul>
      )}
      {paths.map((path) => (
        <div className="dshe-file" key={path}>
          <span aria-hidden="true">↳</span>
          <span>{path}</span>
          {typeof openFile === 'function' && (
            <button type="button" onClick={() => openFile(path)}>{t('open')}</button>
          )}
        </div>
      ))}
    </ToolCard>
  )
}

export interface FindData {
  query?: unknown
  mode?: unknown
  sheetsSearched?: unknown
  cellsSearched?: unknown
  totalMatches?: unknown
  truncated?: unknown
  matches?: unknown
}

interface FindMatchLike {
  sheet?: unknown
  cell?: unknown
  id?: unknown
  type?: unknown
  value?: unknown
  formula?: unknown
  match?: unknown
}

/** Workbook-wide find: compact match table with the counts up front. */
export function FindView({ data, card }: { data: FindData; card: ToolCardState }): ReactNode {
  const matches = (Array.isArray(data.matches) ? data.matches : [])
    .map((entry) => entry as FindMatchLike)
    .map((entry) => ({
      sheet: String(entry.sheet ?? ''),
      cell: String(entry.cell ?? ''),
      id: String(entry.id ?? ''),
      value: entry.value === null || entry.value === undefined ? '' : String(entry.value),
      formula: typeof entry.formula === 'string' ? entry.formula : '',
      match: String(entry.match ?? ''),
    }))
  const total = typeof data.totalMatches === 'number' ? data.totalMatches : matches.length
  const sheets = typeof data.sheetsSearched === 'number' ? data.sheetsSearched : 0
  const cells = typeof data.cellsSearched === 'number' ? data.cellsSearched : 0
  const truncated = data.truncated === true
  const query = typeof data.query === 'string' && data.query !== '' ? data.query : t('find')
  return (
    <ToolCard
      icon="⌕"
      title={t('find')}
      summary={query}
      badge={<span className="dshe-pill dshe-pill--accent">{t('nMatches', { count: total })}</span>}
      tone="accent"
      card={card}
    >
      <dl className="dshe-stats">
        <div className="dshe-stat"><dt>{t('sheets')}</dt><dd>{sheets}</dd></div>
        <div className="dshe-stat"><dt>{t('cell')}</dt><dd>{cells}</dd></div>
      </dl>
      {matches.length === 0 ? (
        <p className="dshe-empty">{t('noMatches')}</p>
      ) : (
        <>
          {truncated && <p className="dshe-note">{t('truncated', { count: matches.length, total })}</p>}
          <div className="dshe-table-wrap" role="region" aria-label={t('find')} tabIndex={0}>
            <table className="dshe-table">
              <thead>
                <tr>
                  <th scope="col">{t('sheetCol')}</th>
                  <th scope="col">{t('cellCol')}</th>
                  <th scope="col">{t('matchedCol')}</th>
                  <th scope="col">{t('valueCol')}</th>
                  <th scope="col">{t('formulaCol')}</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match) => (
                  <tr key={match.id}>
                    <th scope="row">{match.sheet}</th>
                    <td><code className="dshe-code">{match.cell}</code></td>
                    <td><mark className="dshe-kind">{match.match}</mark></td>
                    <td>{match.value}</td>
                    <td>{match.formula !== '' && <code className="dshe-new">{match.formula}</code>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </ToolCard>
  )
}

/** Structured summary for excel_operate / excel_task: no raw JSON dump. */
export function SummaryView({ lines, counts, card }: {
  lines: string[]
  counts: string[]
  card: ToolCardState
}): ReactNode {
  if (lines.length === 0 && counts.length === 0) return null
  const first = lines[0]
  const summary = first === undefined
    ? counts[0] ?? ''
    : first.includes(':') ? first.slice(first.indexOf(':') + 1).trim() : first
  return (
    <ToolCard icon="▤" title={t('result')} summary={summary} card={card}>
        {counts.length > 0 && (
          <dl className="dshe-stats">
            {counts.map((entry) => {
              const cut = entry.indexOf(':')
              return (
                <div className="dshe-stat" key={entry}>
                  <dt>{cut > 0 ? entry.slice(0, cut) : entry}</dt>
                  <dd style={{ fontSize: 12 }}>{cut > 0 ? entry.slice(cut + 1).trim().replace(/[{}"]/g, '') : ''}</dd>
                </div>
              )
            })}
          </dl>
        )}
        {lines.length > 0 && (
          <dl className="dshe-kv">
            {lines.map((entry) => {
              const cut = entry.indexOf(':')
              return (
                <div key={entry} style={{ display: 'contents' }}>
                  <dt>{cut > 0 ? entry.slice(0, cut) : t('result')}</dt>
                  <dd>{cut > 0 ? entry.slice(cut + 1).trim() : entry}</dd>
                </div>
              )
            })}
          </dl>
        )}
    </ToolCard>
  )
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : undefined
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asText(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

const DTYPE_LABEL_KEYS: Record<string, string> = {
  string: 'dtype_string',
  number: 'dtype_number',
  date: 'dtype_date',
  boolean: 'dtype_boolean',
  mixed: 'dtype_mixed',
  empty: 'dtype_empty',
}

function dtypeLabel(value: unknown): string {
  return t((typeof value === 'string' && DTYPE_LABEL_KEYS[value]) || 'dtype_unknown')
}

/** Dense per-column sample: numeric/date range first, otherwise top values. */
function columnSample(column: Record<string, unknown>): string {
  const min = column.min
  const max = column.max
  if (typeof min === 'number' || typeof max === 'number') {
    return `${asText(min)} – ${asText(max)}`
  }
  const minDate = column.minDate
  const maxDate = column.maxDate
  if (typeof minDate === 'string' || typeof maxDate === 'string') {
    return `${asText(minDate)} – ${asText(maxDate)}`
  }
  const top = Array.isArray(column.topValues)
    ? column.topValues.map((entry) => asRecord(entry)?.value).filter((value) => value !== undefined)
    : []
  const samples = Array.isArray(column.samples) ? column.samples : []
  return (top.length > 0 ? top : samples).slice(0, 3).map(asText).filter((value) => value !== '').join(' · ')
}

export interface ProfileData {
  sheetCount?: unknown
  pageSize?: unknown
  sheets?: unknown
}

const PROFILE_COLUMN_LIMIT = 24

/** Workbook structure: sheet dimensions and a scannable column profile table. */
export function ProfileView({ data, card }: { data: ProfileData; card: ToolCardState }): ReactNode {
  const sheets = (Array.isArray(data.sheets) ? data.sheets : [])
    .map(asRecord)
    .filter((sheet): sheet is Record<string, unknown> => sheet !== undefined)
  const first = sheets[0]
  const firstSummary = first === undefined
    ? t('profileEmpty')
    : t('profileSummary', {
      sheet: asText(first.sheet),
      rows: asNumber(first.rowCount),
      cols: asNumber(first.columnCount),
      formulas: asNumber(first.formulaCells),
    })
  const summary = firstSummary + (sheets.length > 1 ? ` · ${t('moreSheets', { count: sheets.length - 1 })}` : '')
  return (
    <ToolCard
      icon="▦"
      title={t('profile')}
      summary={summary}
      badge={sheets.length > 1 ? <span className="dshe-pill">{t('sheetCount', { count: sheets.length })}</span> : undefined}
      card={card}
    >
      {sheets.length === 0 ? (
        <p className="dshe-empty">{t('profileEmpty')}</p>
      ) : sheets.map((sheet, sheetIndex) => {
        const sheetName = asText(sheet.sheet)
        const rows = asNumber(sheet.rowCount)
        const cols = asNumber(sheet.columnCount)
        const formulas = asNumber(sheet.formulaCells)
        const headerRow = typeof sheet.headerRow === 'number' && sheet.headerRow > 0 ? sheet.headerRow : null
        const columns = (Array.isArray(sheet.columns) ? sheet.columns : [])
          .map(asRecord)
          .filter((column): column is Record<string, unknown> => column !== undefined)
        const shown = columns.slice(0, PROFILE_COLUMN_LIMIT)
        const meta = headerRow !== null
          ? t('profileSheetMeta', { rows, cols, row: headerRow, formulas })
          : t('profileSheetMetaNoHeader', { rows, cols, formulas })
        return (
          <section className="dshe-section" key={`${sheetName}-${sheetIndex}`}>
            <div className="dshe-section__head">
              <strong className="dshe-section__title">{sheetName}</strong>
              <span className="dshe-note">{meta}</span>
            </div>
            {shown.length === 0 ? (
              <p className="dshe-empty">{t('profileNoColumns')}</p>
            ) : (
              <div className="dshe-table-wrap" role="region" aria-label={sheetName} tabIndex={0}>
                <table className="dshe-table">
                  <thead>
                    <tr>
                      <th scope="col">{t('profileCol')}</th>
                      <th scope="col">{t('profileHeader')}</th>
                      <th scope="col">{t('profileType')}</th>
                      <th scope="col">{t('profileNonEmpty')}</th>
                      <th scope="col">{t('profileMissing')}</th>
                      <th scope="col">{t('profileUnique')}</th>
                      <th scope="col">{t('profileSample')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((column, index) => {
                      const header = asText(column.header)
                      const sample = columnSample(column)
                      return (
                        <tr key={`${asText(column.column)}-${index}`}>
                          <th scope="row"><code className="dshe-code">{asText(column.column)}</code></th>
                          <td>{header === '' ? '—' : header}</td>
                          <td>{dtypeLabel(column.dtype)}</td>
                          <td>{asNumber(column.nonEmpty)}</td>
                          <td>{asNumber(column.missing)}</td>
                          <td>{asNumber(column.unique)}{column.uniqueCapped === true ? '+' : ''}</td>
                          <td>{sample === '' ? '—' : sample}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {columns.length > PROFILE_COLUMN_LIMIT && (
              <p className="dshe-note">{t('profileMoreColumns', { count: columns.length - PROFILE_COLUMN_LIMIT })}</p>
            )}
          </section>
        )
      })}
    </ToolCard>
  )
}

export interface SemanticProfileData {
  sheets?: unknown
  joinKeys?: unknown
  summary?: unknown
}

const ROLE_LABEL_KEYS: Record<string, string> = {
  time: 'roleTime',
  dimension: 'roleDimension',
  measure: 'roleMeasure',
  id: 'roleId',
  unknown: 'roleUnknown',
}

function roleLabel(value: unknown): string {
  return t((typeof value === 'string' && ROLE_LABEL_KEYS[value]) || 'roleUnknown')
}

/** Semantic layer: role chips per column, grain, derived metrics and join keys. */
export function SemanticProfileView({ data, card }: { data: SemanticProfileData; card: ToolCardState }): ReactNode {
  const sheets = (Array.isArray(data.sheets) ? data.sheets : [])
    .map(asRecord)
    .filter((sheet): sheet is Record<string, unknown> => sheet !== undefined)
  const joinKeys = Array.isArray(data.joinKeys) ? data.joinKeys.map(asRecord).filter((key): key is Record<string, unknown> => key !== undefined) : []
  const first = sheets[0]
  let summary = ''
  if (first !== undefined) {
    const columns = (Array.isArray(first.columns) ? first.columns : []).map(asRecord).filter(Boolean)
    const measures = columns.filter((column) => column?.role === 'measure').length
    summary = t('semanticSummary', {
      sheet: asText(first.sheet),
      grain: asText(first.grain) || '—',
      measures,
    })
  } else if (typeof data.summary === 'string' && data.summary.trim() !== '') {
    summary = data.summary.trim().split(/\r?\n/)[0] ?? ''
  } else {
    summary = t('semanticEmpty')
  }
  return (
    <ToolCard
      icon="◎"
      title={t('semanticProfile')}
      summary={summary}
      badge={sheets.length > 1 ? <span className="dshe-pill">{t('sheetCount', { count: sheets.length })}</span> : undefined}
      card={card}
    >
      {sheets.length === 0 ? (
        <p className="dshe-empty">{t('semanticEmpty')}</p>
      ) : sheets.map((sheet, index) => {
        const sheetName = asText(sheet.sheet)
        const columns = (Array.isArray(sheet.columns) ? sheet.columns : [])
          .map(asRecord)
          .filter((column): column is Record<string, unknown> => column !== undefined)
        const derived = (Array.isArray(sheet.derivedMetrics) ? sheet.derivedMetrics : []).map(asText).filter((line) => line !== '')
        return (
          <section className="dshe-section" key={`${sheetName}-${index}`}>
            <div className="dshe-section__head">
              <strong className="dshe-section__title">{sheetName}</strong>
              <span className="dshe-note">{t('grainLabel')}: {asText(sheet.grain) || '—'}</span>
            </div>
            <ul className="dshe-roles">
              {columns.map((column, columnIndex) => {
                const role = typeof column.role === 'string' ? column.role : 'unknown'
                const header = asText(column.header)
                return (
                  <li className={`dshe-role dshe-role--${role}`} key={`${asText(column.column)}-${columnIndex}`}>
                    <span className="dshe-role__badge">{roleLabel(role)}</span>
                    <span className="dshe-role__name">{header === '' ? asText(column.column) : header}</span>
                    <span className="dshe-role__meta">{asText(column.column)} · {dtypeLabel(column.dtype)}</span>
                  </li>
                )
              })}
            </ul>
            {derived.length > 0 && (
              <div className="dshe-derived">
                <span className="dshe-note">{t('derivedMetrics')}</span>
                <ul className="dshe-steps">
                  {derived.slice(0, 5).map((line, lineIndex) => <li key={`${line}-${lineIndex}`}>{line}</li>)}
                </ul>
              </div>
            )}
          </section>
        )
      })}
      <div className="dshe-derived">
        <span className="dshe-note">{t('joinKeys')}</span>
        {joinKeys.length === 0 ? (
          <p className="dshe-empty">{t('noJoinKeys')}</p>
        ) : (
          <ul className="dshe-roles">
            {joinKeys.map((join, index) => (
              <li className="dshe-join-key" key={`${asText(join.left)}-${asText(join.key)}-${index}`}>
                <code className="dshe-code">{asText(join.left)}.{asText(join.key)} → {asText(join.right)}.{asText(join.key)}</code>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolCard>
  )
}

export interface ValidationData {
  cellCount?: unknown
  formulaCount?: unknown
  dependencyGraph?: unknown
  columns?: unknown
  anomalies?: unknown
  errors?: unknown
}

const ANOMALY_LIMIT = 30

/** Formula health scan: anomalies and errors first, with formulas summarized. */
export function ValidationView({ data, card }: { data: ValidationData; card: ToolCardState }): ReactNode {
  const anomalies = (Array.isArray(data.anomalies) ? data.anomalies : [])
    .map(asRecord)
    .filter((entry): entry is Record<string, unknown> => entry !== undefined)
  const errors = (Array.isArray(data.errors) ? data.errors : [])
    .map(asRecord)
    .filter((entry): entry is Record<string, unknown> => entry !== undefined)
  const graph = asRecord(data.dependencyGraph)
  const cycles = Array.isArray(graph?.cycles) ? graph.cycles.filter((cycle) => Array.isArray(cycle) && cycle.length > 0) : []
  const formulaCount = asNumber(data.formulaCount)
  const errorCount = errors.length
  const tone = errorCount > 0 ? 'error' : anomalies.length > 0 ? 'warn' : 'success'
  const icon = errorCount > 0 ? '✕' : anomalies.length > 0 ? '▲' : '✓'
  const summary = errorCount > 0
    ? t('formulaErrorsSummary', { errors: errorCount, anomalies: anomalies.length })
    : anomalies.length > 0
      ? t('formulaAnomaliesSummary', { count: anomalies.length })
      : t('noFormulaAnomalies')
  const shownAnomalies = anomalies.slice(0, ANOMALY_LIMIT)
  return (
    <ToolCard
      icon={icon}
      title={t('formulaHealth')}
      summary={summary}
      badge={<span className="dshe-pill">{t('formulaCountBadge', { count: formulaCount })}</span>}
      tone={tone}
      card={card}
    >
      {errors.length > 0 && (
        <ul className="dshe-issues">
          {errors.slice(0, 10).map((error, index) => (
            <li className="dshe-issue dshe-issue--error" key={`${asText(error.id)}-${index}`}>
              <code className="dshe-code">{asText(error.id)}</code>
              <span>{asText(error.message)}</span>
            </li>
          ))}
        </ul>
      )}
      {cycles.length > 0 && (
        <p className="dshe-status dshe-status--warn" role="status">⟳ {t('cyclesFound', { count: cycles.length })}</p>
      )}
      {shownAnomalies.length > 0 && (
        <div className="dshe-table-wrap" role="region" aria-label={t('formulaHealth')} tabIndex={0}>
          <table className="dshe-table">
            <thead>
              <tr>
                <th scope="col">{t('cell')}</th>
                <th scope="col">{t('result')}</th>
                <th scope="col">{t('expectedActual')}</th>
              </tr>
            </thead>
            <tbody>
              {shownAnomalies.map((anomaly, index) => {
                const expected = asText(anomaly.expected)
                const actual = asText(anomaly.actual)
                return (
                  <tr key={`${asText(anomaly.cell)}-${index}`}>
                    <th scope="row">
                      <code className="dshe-code">{asText(anomaly.cell)}</code>
                      {typeof anomaly.kind === 'string' && anomaly.kind !== '' && (
                        <span className="dshe-kind">{anomaly.kind}</span>
                      )}
                    </th>
                    <td>{asText(anomaly.message)}</td>
                    <td>
                      {expected === '' && actual === ''
                        ? '—'
                        : <>{expected === '' ? '—' : expected} → {actual === '' ? '—' : actual}</>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {anomalies.length > ANOMALY_LIMIT && (
        <p className="dshe-note">{t('moreAnomalies', { count: anomalies.length - ANOMALY_LIMIT })}</p>
      )}
      {errors.length === 0 && anomalies.length === 0 && cycles.length === 0 && (
        <p className="dshe-empty">{t('noFormulaAnomalies')}</p>
      )}
    </ToolCard>
  )
}

export interface TraceData {
  cell?: unknown
  formula?: unknown
  direction?: unknown
  depth?: unknown
  cycles?: unknown
  precedents?: unknown
  precedentsTruncated?: unknown
  dependents?: unknown
  dependentsTruncated?: unknown
}

interface TraceStepShape {
  cell: string
  depth: string
  value: string
}

const TRACE_LIMIT = 40

function traceSteps(value: unknown): TraceStepShape[] | undefined {
  if (!Array.isArray(value)) return undefined
  return value.map((entry) => {
    const step = asRecord(entry)
    return {
      cell: asText(step?.cell),
      depth: asText(step?.depth),
      value: asText(step?.value),
    }
  })
}

function TraceSection({ title, steps, truncated, empty }: {
  title: string
  steps: TraceStepShape[] | undefined
  truncated: boolean
  empty: string
}): ReactNode {
  if (steps === undefined) return null
  const shown = steps.slice(0, TRACE_LIMIT)
  return (
    <section className="dshe-section">
      <div className="dshe-section__head">
        <strong className="dshe-section__title">{title}</strong>
        <span className="dshe-pill">{steps.length}</span>
        {truncated && <span className="dshe-pill dshe-pill--warn">{t('traceDepthTruncated')}</span>}
      </div>
      {steps.length === 0 ? (
        <p className="dshe-empty">{empty}</p>
      ) : (
        <>
          {steps.length > TRACE_LIMIT && (
            <p className="dshe-note">{t('traceTruncated', { count: shown.length, total: steps.length })}</p>
          )}
          <ul className="dshe-trace-list">
            {shown.map((step, index) => (
              <li className="dshe-trace-row" key={`${step.cell}-${step.depth}-${index}`}>
                <code className="dshe-code">{step.cell}</code>
                <span className="dshe-pill">{t('traceDepth', { depth: step.depth })}</span>
                <span className="dshe-trace-value">{step.value === '' ? '—' : step.value}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/** Dependency trace: origin formula, cycle warning, then upstream/downstream hops. */
export function TraceView({ data, card }: { data: TraceData; card: ToolCardState }): ReactNode {
  const cell = asText(data.cell) || '?'
  const formula = asText(data.formula)
  const precedents = traceSteps(data.precedents)
  const dependents = traceSteps(data.dependents)
  const cycles = Array.isArray(data.cycles) ? data.cycles.filter((cycle) => Array.isArray(cycle) && cycle.length > 0) : []
  const up = precedents === undefined ? '—' : String(precedents.length)
  const down = dependents === undefined ? '—' : String(dependents.length)
  return (
    <ToolCard
      icon="⇄"
      title={t('dependencyTrace')}
      summary={t('traceSummary', { cell, up, down })}
      badge={cycles.length > 0 ? (
        <span className="dshe-pill dshe-pill--warn">{t('cyclesFound', { count: cycles.length })}</span>
      ) : undefined}
      tone={cycles.length > 0 ? 'warn' : 'accent'}
      card={card}
    >
      <div className="dshe-trace-origin">
        <span className="dshe-note">{t('originCell')}</span>
        <code className="dshe-code">{cell}</code>
        {formula !== '' && <code className="dshe-trace-formula">{formula}</code>}
      </div>
      {cycles.length > 0 && (
        <p className="dshe-status dshe-status--warn" role="status">⟳ {t('cyclesFound', { count: cycles.length })}</p>
      )}
      <TraceSection
        title={t('precedents')}
        steps={precedents}
        truncated={data.precedentsTruncated === true}
        empty={t('noPrecedents')}
      />
      <TraceSection
        title={t('dependents')}
        steps={dependents}
        truncated={data.dependentsTruncated === true}
        empty={t('noDependents')}
      />
    </ToolCard>
  )
}

export interface WorkbookDiffData {
  entries?: unknown
}

interface WorkbookDiffEntry {
  id: string
  kind: 'added' | 'removed' | 'changed'
  oldValue: string
  newValue: string
}

const DIFF_ROW_LIMIT = 100

/** Workbook diff: added/removed/changed counts plus a compact cell diff table. */
export function WorkbookDiffView({ data, card }: { data: WorkbookDiffData; card: ToolCardState }): ReactNode {
  const entries: WorkbookDiffEntry[] = (Array.isArray(data.entries) ? data.entries : [])
    .map(asRecord)
    .filter((entry): entry is Record<string, unknown> => entry !== undefined)
    .map((entry) => {
      const kind = entry.kind === 'added' || entry.kind === 'removed' || entry.kind === 'changed'
        ? entry.kind
        : 'changed'
      return {
        id: asText(entry.id),
        kind,
        oldValue: asText(entry.oldValue),
        newValue: asText(entry.newValue),
      }
    })
  const added = entries.filter((entry) => entry.kind === 'added').length
  const removed = entries.filter((entry) => entry.kind === 'removed').length
  const changed = entries.filter((entry) => entry.kind === 'changed').length
  const summary = entries.length === 0
    ? t('diffSame')
    : t('diffSummary', { added, removed, changed })
  const shown = entries.slice(0, DIFF_ROW_LIMIT)
  const kindLabel = (kind: WorkbookDiffEntry['kind']): string =>
    kind === 'added' ? t('kindAdded') : kind === 'removed' ? t('kindRemoved') : t('kindChanged')
  return (
    <ToolCard
      icon={entries.length === 0 ? '✓' : '≠'}
      title={t('workbookDiff')}
      summary={summary}
      badge={<span className="dshe-pill">{t('nDiffs', { count: entries.length })}</span>}
      tone={entries.length === 0 ? 'success' : 'warn'}
      card={card}
    >
      {entries.length === 0 ? (
        <p className="dshe-empty">{t('workbookDiffEmpty')}</p>
      ) : (
        <>
          {entries.length > DIFF_ROW_LIMIT && (
            <p className="dshe-note">{t('moreDiffs', { count: shown.length, total: entries.length })}</p>
          )}
          <div className="dshe-table-wrap" role="region" aria-label={t('workbookDiff')} tabIndex={0}>
            <table className="dshe-table">
              <thead>
                <tr>
                  <th scope="col">{t('cell')}</th>
                  <th scope="col">{t('diffKind')}</th>
                  <th scope="col">{t('before')}</th>
                  <th scope="col">{t('after')}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((entry, index) => (
                  <tr key={`${entry.id}-${entry.kind}-${index}`}>
                    <th scope="row"><code className="dshe-code">{entry.id}</code></th>
                    <td><span className={`dshe-pill${entry.kind === 'added' ? ' dshe-pill--success' : entry.kind === 'removed' ? ' dshe-pill--error' : ''}`}>{kindLabel(entry.kind)}</span></td>
                    <td>{entry.oldValue === '' ? '—' : <code className="dshe-old">{entry.oldValue}</code>}</td>
                    <td>{entry.newValue === '' ? '—' : <code className="dshe-new">{entry.newValue}</code>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </ToolCard>
  )
}
