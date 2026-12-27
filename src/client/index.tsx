/**
 * dsh-excel-chat browser half: registers per-tool renderers into the keyed
 * `tool.call.toolview` seat, so selecting an excel_* tool row in chat shows a
 * real spreadsheet grid (x-data-spreadsheet) in the right details column
 * instead of raw JSON or a text table.
 *
 * Editing: the grid is live-editable; committing a cell fills the composer
 * draft through `inputActions.setDraft` and submits it, so the agent applies
 * the change via excel_operate.set and re-previews. excel_autofix / excel_task
 * results render as an old→new repair diff. Menu examples and insight advice
 * are one click away from becoming a composer draft.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as XSpreadsheetModule from 'x-data-spreadsheet/dist/xspreadsheet.js'
import xspreadsheetCss from 'x-data-spreadsheet/dist/xspreadsheet.css'
import type { ToolCallViewProps } from '@deepseek-ai/dsh-client-ui-tool/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import {
  activeSheetName,
  applyCellOverrides,
  findCellText,
  FULLSCREEN_RENDER_COLS,
  FULLSCREEN_RENDER_ROWS,
  columnName,
  measureSheets,
  parseCellId,
  selectSheet,
  toGridData,
  type TableShape,
} from './view-model.ts'
import {
  captureWindowListeners,
  keepGridFocusInPlace,
  removeCapturedListeners,
  scopeGlobalTypingToGrid,
  type WindowListener,
} from './dom-guards.ts'
import { executeCommand, runWorkbench, type WorkbenchConnection, type CommandOutcome, type CommandsRemote } from './command-remote.ts'
import { RecoveringView, ReSheetView } from './resheet.tsx'
import resheetCss from './resheet.css'
import { TOOLVIEW_CSS } from './styles.ts'
import { LOCALE_DICTS, LOCALE_NS, setTranslator, t, type Translate } from './locale.ts'
import {
  DiffView,
  FindView,
  InsightView,
  MenuView,
  ProfileView,
  SemanticProfileView,
  SummaryView,
  ToolCard,
  TraceView,
  ValidationView,
  WorkbookDiffView,
  type DiffData,
  type FindData,
  type InsightData,
  type MenuData,
  type ProfileData,
  type SemanticProfileData,
  type ToolCardState,
  type UseText,
  type ValidationData,
  type TraceData,
  type WorkbookDiffData,
} from './components.tsx'

const RESHEET_TOOLS = new Set(['excel_resheet', 'excel_review_recovery', 'excel_recalculate', 'excel_resheet_export'])
/** Tools whose settled result is a cell table (excel_read / excel_preview). */
const TABLE_TOOLS = new Set(['excel_read', 'excel_preview'])
/** Tools whose settled result is a report/summary object. */
const SUMMARY_TOOLS = new Set(['excel_insight', 'excel_operate', 'excel_autofix', 'excel_task', 'excel_menu'])
/** Tools whose result carries repair diffs (old → new). */
const DIFF_TOOLS = new Set(['excel_autofix', 'excel_task'])
/** Tools whose settled result is a workbook-wide find match table. */
const FIND_TOOLS = new Set(['excel_find'])
/** Workbooks structural profile. */
const PROFILE_TOOLS = new Set(['excel_profile'])
/** Semantic column roles and sheet grain. */
const SEMANTIC_PROFILE_TOOLS = new Set(['excel_semantic_profile'])
/** Formula health scan. */
const VALIDATION_TOOLS = new Set(['excel_validate_formulas'])
/** Dependency trace around one cell. */
const TRACE_TOOLS = new Set(['excel_trace'])
/** Cell-level diff between two workbooks. */
const WORKBOOK_DIFF_TOOLS = new Set(['excel_diff_workbook'])

export const inject = ['slots', 'remote.commands', 'locale']

interface GridInstance {
  loadData(data: unknown): void
  on(event: string, callback: (...args: unknown[]) => void): void
  /** Not on the public typings, but the library exposes its sheet object. */
  sheet?: { reload(): void }
}

// UMD build exposes a factory (window.x_spreadsheet / module default): call it
// WITHOUT `new`, it returns the sheet instance.
const Spreadsheet = (
  (window as unknown as { x_spreadsheet?: unknown }).x_spreadsheet
  ?? (XSpreadsheetModule as { default?: unknown }).default
  ?? XSpreadsheetModule
) as (el: HTMLElement, options: Record<string, unknown>) => GridInstance

/**
 * Minimal Client context surface. `@deepseek-ai/dsh-client-runtime` was removed
 * in DSH 0.2.2, so name only what this plugin actually calls.
 */
interface ClientContext {
  get(name: string): unknown
  effect(callback: () => void | (() => void), label?: string): void
  locale?: {
    register(ns: string, locale: string, dict: Record<string, string>): () => void
    bind(ns: string): Translate
  }
  slots: {
    inject(name: string, factory: () => unknown): unknown
    register(entry: { name: string; key: string }, component: unknown): unknown
  }
}

async function runCommand(line: string, sessionId: string, phasedView: boolean): Promise<CommandOutcome> {
  if (commandsRemote === null) throw new Error(t('commandNotReady'))
  const result = await executeCommand(commandsRemote, line, sessionId, phasedView)
  if (result === undefined || typeof result.kind !== 'string') {
    throw new Error(t('commandUnexpected'))
  }
  return result
}

/** Set once by the client plugin body; used by the toolview for in-place edits. */
let commandsRemote: CommandsRemote | null = null
let workbenchConnection: WorkbenchConnection | undefined

function settledText(block: ToolCallViewProps['block']): string | null {
  if (!('kind' in block)) return null
  const parts = block.content.map((item) => (item.type === 'text' ? item.text : JSON.stringify(item)))
  return parts.join('\n') || null
}

/** Inline viewport height; the fullscreen overlay uses most of the window. */
const INLINE_VIEW_HEIGHT = 320

interface HostDisclosure {
  expanded: boolean
  toggle: () => void
}

/**
 * One disclosure per tool call. DSH supplies `useDisclosure` so the host resets
 * expanded cards with the enclosing Turn; when a harness omits it, a local
 * boolean keeps keyboard toggling functional. Grids start collapsed like the
 * host's own tool rows, so the transcript alone stays compact.
 */
function useToolCardDisclosure(useHost?: () => HostDisclosure): ToolCardState {
  const [expanded, setExpanded] = useState(false)
  const host = typeof useHost === 'function' ? useHost() : undefined
  if (host !== undefined) return { expanded: host.expanded, toggle: host.toggle }
  return { expanded, toggle: () => setExpanded((value) => !value) }
}

/** Real spreadsheet grid (Excel-like) for excel_read / excel_preview results. */
function SpreadsheetView({
  sheets,
  editable,
  onCellEdited,
}: {
  sheets: NonNullable<TableShape['sheets']>
  editable: boolean
  onCellEdited: (cellId: string, text: string, sheetName: string | null) => void
}): ReactNode {
  const ref = useRef<HTMLDivElement | null>(null)
  /** Current inner width of the column; the grid's view.width reads it. */
  const widthRef = useRef(0)
  const [initError, setInitError] = useState<string | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [viewportTick, setViewportTick] = useState(0)
  /** Our own tabs: the library's bottom bar allows browser-only renames/adds. */
  const [activeIndex, setActiveIndex] = useState(0)
  const currentIndex = Math.max(0, Math.min(activeIndex, sheets.length - 1))
  const visibleSheets = useMemo(() => selectSheet(sheets, currentIndex), [sheets, currentIndex])
  // Derived, not stored: a state copy would let the notice and the grid drift.
  const layout = useMemo(() => measureSheets(visibleSheets, fullscreen), [visibleSheets, fullscreen])
  const viewHeight = fullscreen ? Math.max(320, window.innerHeight - 96) : INLINE_VIEW_HEIGHT
  useEffect(() => {
    if (!fullscreen) return
    // Resize fires dozens of times while a window is dragged. Rebuilding the
    // grid on each event made the fullscreen view flash and dropped edits; one
    // rebuild per animation frame is enough to track the new height.
    let frame = 0
    const onResize = (): void => {
      if (frame !== 0) return
      frame = requestAnimationFrame(() => {
        frame = 0
        setViewportTick((tick) => tick + 1)
      })
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setFullscreen(false)
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [fullscreen])
  useEffect(() => {
    const el = ref.current
    if (el === null) return
    // Who had focus before the grid existed: mounting a card can pull focus into
    // it (the host focuses what it just mounted, the library focuses its
    // editor), and a canvas is nowhere to leave a caret.
    const focusedBefore = document.activeElement instanceof HTMLElement ? document.activeElement : null
    let listeners: WindowListener[] = []
    let observer: ResizeObserver | null = null
    try {
      widthRef.current = el.clientWidth || document.documentElement.clientWidth
      const built = captureWindowListeners(() => Spreadsheet(el, {
        mode: editable ? 'edit' : 'read',
        showToolbar: false,
        showBottomBar: false,
        showGrid: true,
        row: { len: layout.rows, height: 24 },
        col: { len: layout.cols, width: 110 },
        // Width matters as much as height: the library's default is the whole
        // window, which draws a grid several times wider than the details
        // column and puts its horizontal scrollbar out of reach.
        view: { height: () => viewHeight, width: () => widthRef.current },
      }))
      const ss = built.value
      listeners = built.listeners
      ss.loadData(toGridData(visibleSheets))
      if (editable) {
        ss.on('cell-edited', (editedCell, rowIndex, colIndex) => {
          // The edit event has no sheet identity. Ask the live grid which sheet
          // is on screen; a renamed/added tab yields null and the caller refuses
          // to guess an address (the old code always wrote to sheets[0]).
          const sheetName = activeSheetName(ss, visibleSheets)
          const text = editedCell && typeof editedCell === 'object'
            ? String((editedCell as { text?: unknown }).text ?? '')
            : ''
          onCellEdited(
            `${sheetName ?? visibleSheets[0]?.sheet ?? 'Sheet1'}!${columnName(Number(colIndex) + 1)}${Number(rowIndex) + 1}`,
            text,
            sheetName,
          )
        })
      }
      scopeGlobalTypingToGrid(listeners, el)
      keepGridFocusInPlace(el)
      // The column can be resized without the window resizing, and the grid
      // sizes its canvas from the width it saw at construction.
      observer = new ResizeObserver(() => {
        const width = el.clientWidth
        if (width <= 0 || width === widthRef.current) return
        widthRef.current = width
        ss.sheet?.reload()
      })
      observer.observe(el)
      setInitError(null)
      requestAnimationFrame(() => {
        if (!el.contains(document.activeElement)) return
        // `body` is what "nothing focused" looks like; focusing it is a no-op, so
        // in that case drop the focus instead of leaving it on the canvas.
        if (focusedBefore !== null && focusedBefore !== document.body && focusedBefore.isConnected) {
          focusedBefore.focus({ preventScroll: true })
        } else {
          (document.activeElement as HTMLElement | null)?.blur()
        }
      })
    } catch (error) {
      setInitError(error instanceof Error ? error.message : String(error))
    }
    return () => {
      if (observer !== null) observer.disconnect()
      removeCapturedListeners(listeners)
      el.innerHTML = ''
    }
  }, [visibleSheets, editable, fullscreen, viewportTick, layout.rows, layout.cols, viewHeight])
  const truncationNotice = layout.truncated
    ? fullscreen
      ? t('gridTruncatedFull', { rows: layout.capRows, cols: layout.capCols })
      : t('gridTruncatedInline', {
        rows: layout.capRows, cols: layout.capCols,
        fullRows: FULLSCREEN_RENDER_ROWS, fullCols: FULLSCREEN_RENDER_COLS,
      })
    : null
  const chrome = (
    <div className="dshe-grid-bar">
      <div className="dshe-flow">
        <span className="dshe-pill dshe-pill--accent">{t('sheetCount', { count: sheets.length })}</span>
        {editable && <span className="dshe-pill">{t('editable')}</span>}
      </div>
      <button
        type="button"
        className="dshe-btn"
        aria-expanded={fullscreen}
        onClick={() => setFullscreen((value) => !value)}
      >
        {t(fullscreen ? 'exitFullscreen' : 'fullscreen')}
      </button>
    </div>
  )
  const tabs = (
    <div className="dshe-sheet-tabs" role="tablist" aria-label={t('sheets')}>
      {sheets.map((sheet, index) => (
        <button
          key={`${index}:${sheet.sheet}`}
          type="button"
          role="tab"
          aria-selected={index === currentIndex}
          className={`dshe-sheet-tab${index === currentIndex ? ' dshe-sheet-tab--active' : ''}`}
          onClick={() => setActiveIndex(index)}
        >
          {sheet.sheet}
        </button>
      ))}
    </div>
  )
  const grid = (
    <>
      {chrome}
      {tabs}
      <div
        ref={ref}
        className={`dshe-grid-frame${fullscreen ? '' : ' dshe-grid-frame--inline'}`}
      />
      {truncationNotice !== null && (
        <p className="dshe-status dshe-status--warn" role="status">▲ {truncationNotice}</p>
      )}
      {initError !== null && (
        <p className="dshe-status dshe-status--error" role="status">✕ {t('gridInitFailed', { message: initError })}</p>
      )}
    </>
  )
  return fullscreen
    ? <div className="dshe dshe-overlay">{grid}</div>
    : <div className="dshe-grid-shell">{grid}</div>
}

/** Toolview for one excel_* tool: spreadsheet grid, report card, or fallback. */
export function ExcelToolView(props: ToolCallViewProps): ReactNode {
  const phasedView = 'phase' in props && props.phase === 'result'
  const { toolName, block, inputActions, openFile } = props as unknown as {
    toolName: string
    block: ToolCallViewProps['block']
    inputActions?: { setDraft?: (text: string) => void; submit?: () => void }
    openFile?: (path: string) => void
    sessionId?: string | number
  }
  const [savedNote, setSavedNote] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [dataVersion, setDataVersion] = useState(0)
  const [sheetCounts, setSheetCounts] = useState<{ recoveryId: string; formulas: number; conflicts: number }>()
  /** Local display values kept after an in-place edit so undo can restore them. */
  const [overrides, setOverrides] = useState<Record<string, string | null>>({})
  /** The last in-place edit; `/excel-undo` reverts exactly one edit. */
  const undoTarget = useRef<{ id: string; previous: string | null } | null>(null)
  const hostUseDisclosure = (props as unknown as { useDisclosure?: () => HostDisclosure }).useDisclosure
  const card = useToolCardDisclosure(hostUseDisclosure)
  const text = settledText(block)
  /**
   * Parse once per result, not once per render.
   *
   * `JSON.parse` in the render body handed the grid a brand-new `sheets` array
   * on every render of the conversation. The grid's effect keys off that array,
   * so each pass tore the spreadsheet down and rebuilt it; the rebuild forces
   * layout against an emptied card, which resets the surrounding scroll
   * container — the output jumped to the top and then back down, over and over.
   */
  const parsed = useMemo<unknown>(() => {
    if (text === null) return null
    try {
      return JSON.parse(text)
    } catch {
      // Plain-text result (e.g. running fragment) — render as-is.
      return null
    }
  }, [text])
  // A new tool result is the source of truth; local undo overlays belong only
  // to the result they were recorded against.
  useEffect(() => { setOverrides({}) }, [text])
  const parsedSheets = parsed !== null && typeof parsed === 'object'
    && Array.isArray((parsed as TableShape).sheets)
    ? (parsed as TableShape).sheets!
    : null
  const displaySheets = useMemo(
    () => parsedSheets === null ? null : applyCellOverrides(parsedSheets, overrides),
    [parsedSheets, overrides],
  )
  if (text === null) return toolName === 'excel_resheet' ? <RecoveringView /> : null
  const canEdit = TABLE_TOOLS.has(toolName) && typeof inputActions?.setDraft === 'function'
  const useText: UseText | undefined = typeof inputActions?.setDraft === 'function'
    ? (value) => inputActions.setDraft!(value)
    : undefined
  if (RESHEET_TOOLS.has(toolName) && parsed && typeof parsed === 'object' && 'recoveryId' in parsed) {
    const result = parsed as { recoveryId: string; rows: number; columns: number; formulas: number; conflicts: number; outputPath?: string; previewOnly?: boolean; timing?: { mode?: string; parts?: number; calls?: number } }
    const current = sheetCounts?.recoveryId === result.recoveryId ? sheetCounts : result
    const summary = (current === result ? t('rsSnapshot') : '') +
      t('rsSummary', { rows: result.rows, columns: result.columns, count: current.formulas, conflicts: current.conflicts })
    return <ToolCard title="ReSheet" icon="▦" summary={summary} card={card} tone={current.conflicts ? 'warn' : 'success'}>
      {result.timing?.parts && <p className="dshe-note">{t(result.timing.mode === 'stitched' ? 'rsStitched' : 'rsSegments', { parts: result.timing.parts, calls: result.timing.calls })}</p>}
      {result.outputPath && <button className="dshe-btn" type="button" onClick={() => openFile?.(result.outputPath!)}>{result.outputPath}</button>}
      {result.previewOnly && <p className="dshe-note">{t('rsPreview')}</p>}
      <ReSheetView key={result.recoveryId} id={result.recoveryId} openFile={openFile} onCounts={setSheetCounts}
        run={payload => phasedView && workbenchConnection?.rpc?.call
            ? runWorkbench(workbenchConnection, String(props.sessionId), payload)
            : runCommand('/excel-resheet ' + JSON.stringify(payload), String(props.sessionId), phasedView)} />
    </ToolCard>
  }
  if (TABLE_TOOLS.has(toolName) && parsed !== null) {
    const value = parsed as TableShape
    const tableTitle = toolName === 'excel_preview' ? t('excelPreview') : t('excelRead')
    if (Array.isArray(value.sheets) && value.sheets.length > 0) {
      const record = parsed as { path?: string; previewPath?: string }
      const filePath = record.path ?? (typeof record.previewPath === 'string' ? record.previewPath.replace(/\.preview\.html$/i, '.xlsx') : undefined)
      const inPlace = Boolean(filePath && commandsRemote)
      const commitEdit = async (cellId: string, newValue: string, sheetName: string | null) => {
        if (sheetName === null) {
          setSavedNote({ kind: 'error', text: t('sheetMismatch') })
          return
        }
        if (!inPlace || !filePath) {
          if (!newValue) return
          const instruction = t('setInstruction', { cell: cellId, value: newValue })
          inputActions?.setDraft?.(instruction)
          inputActions?.submit?.()
          return
        }
        try {
          const result = await runCommand(
            `/excel-set ${JSON.stringify({ path: filePath, cell: cellId, value: newValue })}`,
            String(props.sessionId), phasedView,
          )
          if (result.kind === 'success') {
            undoTarget.current = {
              id: cellId,
              previous: findCellText(displaySheets ?? value.sheets ?? [], cellId),
            }
            setSavedNote({ kind: 'success', text: t('savedInPlace', { message: result.text ?? `${cellId} = ${newValue}` }) })
          } else {
            setSavedNote({ kind: 'error', text: t('saveFailed', { message: result.text ?? t('unknownError') }) })
          }
        } catch (error) {
          setSavedNote({ kind: 'error', text: t('saveFailed', { message: error instanceof Error ? error.message : String(error) }) })
        }
      }
      const rollback = async () => {
        if (!filePath || !commandsRemote) return
        try {
          const result = await runCommand(
            `/excel-undo ${JSON.stringify({ path: filePath })}`,
            String(props.sessionId), phasedView,
          )
          if (result.kind === 'success') {
            const target = undoTarget.current
            if (target !== null) {
              setOverrides((current) => ({ ...current, [target.id]: target.previous }))
              undoTarget.current = null
            }
            setDataVersion((version) => version + 1)
            setSavedNote({ kind: 'success', text: t('rolledBack', { message: result.text ?? '' }) })
          } else {
            setSavedNote({ kind: 'error', text: t('rollbackFailed', { message: result.text ?? t('unknownError') }) })
          }
        } catch (error) {
          setSavedNote({ kind: 'error', text: t('rollbackFailed', { message: error instanceof Error ? error.message : String(error) }) })
        }
      }
      const firstSheet = value.sheets[0]!
      let rows = 0
      let cols = 0
      let formulas = 0
      for (const cell of Array.isArray(firstSheet.cells) ? firstSheet.cells : []) {
        const address = parseCellId(cell.id)
        if (address !== null) {
          rows = Math.max(rows, address.row)
          cols = Math.max(cols, address.col)
        }
        if (cell.formula !== undefined || cell.type === 'formula') formulas += 1
      }
      return (
        <ToolCard
          icon="▦"
          title={tableTitle}
          summary={t('tableSummary', { sheet: firstSheet.sheet, rows, cols, formulas })}
          badge={value.sheets.length > 1 ? (
            <span className="dshe-pill">{t('sheetCount', { count: value.sheets.length })}</span>
          ) : undefined}
          card={card}
        >
          <SpreadsheetView
            key={dataVersion}
            sheets={displaySheets ?? value.sheets}
            editable={canEdit || inPlace}
            onCellEdited={commitEdit}
          />
          {savedNote !== null && (
            <p className={`dshe-status dshe-status--${savedNote.kind}`} role="status">
              {savedNote.kind === 'success' ? '✓' : '✕'} {savedNote.text}
            </p>
          )}
          {(canEdit || inPlace) && (
            <div className="dshe-grid-bar" style={{ marginTop: 6 }}>
              <span className="dshe-note">
                {t(inPlace ? 'inPlaceSave' : 'inlineSave')}
              </span>
              {inPlace && (
                <button type="button" className="dshe-btn" onClick={() => { void rollback() }}>
                  {t('undo')}
                </button>
              )}
            </div>
          )}
        </ToolCard>
      )
    }
    if (typeof value.markdown === 'string') {
      return (
        <ToolCard icon="▦" title={tableTitle} summary={t('rawResult')} card={card}>
          <pre className="dshe-fallback">{value.markdown}</pre>
        </ToolCard>
      )
    }
  }
  if (DIFF_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    const diff = (
      <DiffView
        data={parsed as DiffData}
        openFile={typeof openFile === 'function' ? (path) => openFile(path) : undefined}
        card={card}
      />
    )
    return diff
  }
  if (toolName === 'excel_menu' && parsed !== null && typeof parsed === 'object') {
    return <MenuView data={parsed as MenuData} useText={useText} card={card} />
  }
  if (toolName === 'excel_insight' && parsed !== null && typeof parsed === 'object') {
    return <InsightView data={parsed as InsightData} useText={useText} card={card} />
  }
  if (FIND_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    return <FindView data={parsed as FindData} card={card} />
  }
  if (PROFILE_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    return <ProfileView data={parsed as ProfileData} card={card} />
  }
  if (SEMANTIC_PROFILE_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    return <SemanticProfileView data={parsed as SemanticProfileData} card={card} />
  }
  if (VALIDATION_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    return <ValidationView data={parsed as ValidationData} card={card} />
  }
  if (TRACE_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    return <TraceView data={parsed as TraceData} card={card} />
  }
  if (WORKBOOK_DIFF_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    return <WorkbookDiffView data={parsed as WorkbookDiffData} card={card} />
  }
  if (SUMMARY_TOOLS.has(toolName) && parsed !== null && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>
    const lines = ['message', 'summary', 'outputPath', 'repairedPath']
      .filter((key) => typeof record[key] === 'string')
      .map((key) => `${key}: ${String(record[key])}`)
    const counts = ['before', 'after']
      .filter((key) => record[key] && typeof record[key] === 'object')
      .map((key) => `${key}: ${JSON.stringify(record[key])}`)
    const summary = <SummaryView lines={lines} counts={counts} card={card} />
    if (summary !== null) return summary
  }
  return (
    <ToolCard icon="▤" title={t('rawResult')} summary={toolName} card={card}>
      <pre className="dshe-fallback">{text}</pre>
    </ToolCard>
  )
}

/** Client plugin body: register the excel_* toolviews into the details column. */
export function apply(ctx: ClientContext): void {
  workbenchConnection = ctx.get('connection') as WorkbenchConnection | undefined
  commandsRemote = (ctx.get('remote.commands') as CommandsRemote | undefined) ?? null
  // Card chrome follows the Web GUI language, independently of the Host tool
  // output language. Registering dictionaries is an owned effect so HMR
  // replacement does not leave stale keys behind.
  if (ctx.locale !== undefined) {
    const locale = ctx.locale
    ctx.effect(() => locale.register(LOCALE_NS, 'zh', LOCALE_DICTS.zh), `${LOCALE_NS}: zh`)
    ctx.effect(() => locale.register(LOCALE_NS, 'en', LOCALE_DICTS.en), `${LOCALE_NS}: en`)
    setTranslator(locale.bind(LOCALE_NS))
    ctx.effect(() => () => setTranslator(), `${LOCALE_NS}: unbind`)
  } else {
    setTranslator()
  }
  // Styles live in `apply` so disposing the plugin also removes them. The host
  // theme tokens are read lazily by CSS, so a light/dark switch needs no code.
  const sheets = document.createElement('style')
  sheets.dataset.plugin = 'dsh-excel-chat'
  sheets.textContent = xspreadsheetCss
  document.head.appendChild(sheets)
  const views = document.createElement('style')
  views.dataset.plugin = 'dsh-excel-chat-views'
  views.textContent = TOOLVIEW_CSS + resheetCss
  document.head.appendChild(views)
  ctx.effect(() => () => {
    sheets.remove()
    views.remove()
  }, 'dsh-excel-chat: styles')
  for (const tool of [
    ...RESHEET_TOOLS,
    ...TABLE_TOOLS,
    ...SUMMARY_TOOLS,
    ...FIND_TOOLS,
    ...PROFILE_TOOLS,
    ...SEMANTIC_PROFILE_TOOLS,
    ...VALIDATION_TOOLS,
    ...TRACE_TOOLS,
    ...WORKBOOK_DIFF_TOOLS,
  ]) {
    ctx.effect(
      () => ctx.slots.inject('tool.call.toolview', () => ctx.slots.register(
        { name: 'tool.call.toolview', key: tool },
        ExcelToolView,
      )),
      `dsh-excel-chat: toolview ${tool}`,
    )
  }
}
