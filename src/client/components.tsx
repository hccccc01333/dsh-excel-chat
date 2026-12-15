/**
 * Presentation for the settled excel_* tool results.
 *
 * These components only render the plain JSON the Host tools return; they keep
 * no copy of the workbook and never send commands themselves. Callbacks are
 * supplied by the toolview so an example prompt or a repaired file can be
 * acted on with one click.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { t } from './locale.ts'

export type UseText = (text: string) => void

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

/** Shared card frame: a small header that names the result and a body. */
export function Panel({
  eyebrow,
  title,
  icon,
  badge,
  children,
}: {
  eyebrow: string
  title: string
  icon: string
  badge?: ReactNode
  children: ReactNode
}): ReactNode {
  return (
    <div className="dshe dshe-panel">
      <header className="dshe-panel__head">
        <div className="dshe-panel__heading">
          <span className="dshe-icon" aria-hidden="true">{icon}</span>
          <div>
            <span className="dshe-eyebrow">{eyebrow}</span>
            <h3 className="dshe-panel__title">{title}</h3>
          </div>
        </div>
        {badge !== undefined && <div className="dshe-flow">{badge}</div>}
      </header>
      <div className="dshe-panel__body">{children}</div>
    </div>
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
export function MenuView({ data, useText }: { data: MenuData; useText?: UseText }): ReactNode {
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
    <Panel eyebrow={t('workbench')} title={t('能力清单')} icon="☆" badge={
      <span className="dshe-pill dshe-pill--accent">{t('nActions', { count: items.length })}</span>
    }>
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
    </Panel>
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
export function InsightView({ data, useText }: { data: InsightData; useText?: UseText }): ReactNode {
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

  return (
    <Panel eyebrow={t('dataInsight')} title={t('insight')} icon="◈" badge={
      <>
        <span className={`dshe-pill ${alerts > 0 ? 'dshe-pill--error' : ''}`}>{alerts} {t('alerts')}</span>
        <span className={`dshe-pill ${warns > 0 ? 'dshe-pill--warn' : ''}`}>{warns} {t('warns')}</span>
      </>
    }>
      <dl className="dshe-stats">
        <div className="dshe-stat"><dt>{t('sheets')}</dt><dd>{groups.length}</dd></div>
        <div className="dshe-stat dshe-stat--error"><dt>{t('alerts')}</dt><dd>{alerts}</dd></div>
        <div className="dshe-stat dshe-stat--warn"><dt>{t('warns')}</dt><dd>{warns}</dd></div>
        <div className="dshe-stat"><dt>{t('infos')}</dt><dd>{all.length - alerts - warns}</dd></div>
      </dl>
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
    </Panel>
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
export function DiffView({ data, openFile }: { data: DiffData; openFile?: (path: string) => void }): ReactNode {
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

  return (
    <Panel eyebrow={t('formulaHealth')} title={t('autofix')} icon="✓" badge={badge}>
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
    </Panel>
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
export function FindView({ data }: { data: FindData }): ReactNode {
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
  return (
    <Panel eyebrow={t('find')} title={String(data.query ?? t('find'))} icon="⌕" badge={
      <span className="dshe-pill dshe-pill--accent">{t('nMatches', { count: total })}</span>
    }>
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
    </Panel>
  )
}

/** Structured summary for excel_operate / excel_task: no raw JSON dump. */
export function SummaryView({ lines, counts }: { lines: string[]; counts: string[] }): ReactNode {
  if (lines.length === 0 && counts.length === 0) return null
  return (
    <div className="dshe dshe-panel">
      <header className="dshe-panel__head">
        <div className="dshe-panel__heading">
          <span className="dshe-icon" aria-hidden="true">▤</span>
          <div>
            <span className="dshe-eyebrow">{t('result')}</span>
            <h3 className="dshe-panel__title">{t('result')}</h3>
          </div>
        </div>
      </header>
      <div className="dshe-panel__body">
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
      </div>
    </div>
  )
}
