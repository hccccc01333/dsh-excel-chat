import { useEffect, useRef, useState } from 'react'
import { numberToColumn } from '../formula.ts'
import { headerText, matches, normalize, position, transcription, type SheetIR, type CellIR } from '../resheet/sheet.ts'
import { changeSheet, evaluate, type Change } from '../resheet/calculate.ts'
import { t } from './locale.ts'
import { CalculatorView, initialTrial, type Trial } from './calculator.tsx'
import type { Scenario } from '../resheet/simulation.ts'
import { display, visibleChanges, cardCounts } from './resheet-display.ts'

type Mode = 'image' | 'grid' | 'both' | 'calculator'
interface Response { savedAt?: number; sheet: SheetIR; image?: string; revision: number; path?: string; canUndo?: boolean; canRedo?: boolean }
interface Props {
  id: string
  onCounts: (counts: ReturnType<typeof cardCounts>) => void
  run: (payload: unknown) => Promise<{ kind: string; text?: string }>
  openFile?: (path: string) => void
}
const label = (zh: string, en: string) => t('rsLanguage') === 'en' ? en : zh
const marks = {
  image: 'M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4 M16 8h.1',
  both: 'M3 4h18v16H3z M12 4v16 M15 9h3 M15 13h3 M6 14l2-3 1 2',
  grid: 'M3 4h18v16H3z M3 9h18 M3 14h18 M9 4v16 M15 4v16',
  calculator: 'M5 2h14v20H5z M8 6h8 M8 10h1 M12 10h1 M16 10h.1 M8 14h1 M12 14h1 M16 14v4 M8 18h1 M12 18h1',
  expand: 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
  collapse: 'M3 9h6V3 M15 3v6h6 M21 15h-6v6 M9 21v-6H3',
  export: 'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
  saved: 'M3 12l6 6L21 6',
  undo: 'M8 5l-5 5 5 5 M3 10h11a6 6 0 0 1 6 6v2',
  redo: 'M16 5l5 5-5 5 M21 10H10a6 6 0 0 0-6 6v2',
}
function Mark({ name }: { name: keyof typeof marks }) {
  return <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={marks[name]} /></svg>
}
function updated(c: CellIR) {
  if (c.edited !== undefined && c.edited !== c.rawText) return true
  return !!c.formula && typeof c.value === 'number' && !matches({ ...c, ...normalize(c.rawText) }, c.value)
}
const status = (c: CellIR) => ({
  recognized: c.correction ? label('已校对', 'Checked') : label('原始数据', 'Recognized'), pending: label('待确认', 'Review'),
  conflict: label('计算冲突', 'Mismatch'), verified: label('公式已验证', 'Verified'),
  user_confirmed: label('用户已确认', 'Confirmed'),
})[c.status]

export function RecoveringView() {
  const [seconds, tick] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => tick(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])
  return <div className="dshe rs-progress" role="status">
    <strong>ReSheet</strong>
    <span>{seconds < 12 ? label('正在识别表格…', 'Reading the table…')
      : label('仍在等待识别结果，无需重复发送', 'Still waiting for recognition. No need to resend.')}</span>
    <time aria-hidden="true">{seconds}s</time>
  </div>
}

export function ReSheetView({ id, run, openFile, onCounts }: Props) {
  const [data, setData] = useState<Response>()
  const [mode, setMode] = useState<Mode>('both')
  const [trial, setTrial] = useState<Trial>(initialTrial)
  const [selected, setSelected] = useState('')
  const [preferred, setPreferred] = useState(0)
  const [pictures, setPictures] = useState<Record<number, string | null>>({})
  const [jump, setJump] = useState(0)
  const [editing, edit] = useState<'image' | 'grid' | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [changed, setChanged] = useState(new Set<string>())
  const [expanded, expand] = useState(false)
  const [changes, setChanges] = useState<{ id: string; before: string; after: string }[]>([])
  const [path, setPath] = useState('')
  const [reset, setReset] = useState(false)
  const [notice, setNotice] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (expanded) dialog.current?.showModal()
  }, [expanded])
  const sheet = data?.sheet
  const pages = sheet?.source.pages
  const row = selected ? position(selected).row : 1
  const pageIndex = pages?.[preferred]?.rowMap.includes(row) ? preferred :
    Math.max(0, pages?.findIndex(p => p.rowMap.includes(row)) ?? 0)
  const page = pages?.[pageIndex]
  const picture = pageIndex ? pictures[pageIndex] : data?.image
  function select(address: string) {
    setPreferred(pageIndex)
    setSelected(address)
  }
  // Load the original attachment on demand. A late response can only
  // populate its own page, never the currently selected page's overlay.
  const runner = useRef(run)
  runner.current = run
  useEffect(() => {
    if (!pageIndex || picture !== undefined || mode === 'grid' || mode === 'calculator') return
    let cancelled = false
    const save = (value: string | null) => {
      if (!cancelled) setPictures(prev => ({ ...prev, [pageIndex]: value }))
    }
    void runner.current({ id, action: 'image', page: pageIndex+1 }).then(result => {
      save(result.kind === 'success' && result.text ? JSON.parse(result.text).image ?? null : null)
    }).catch(() => save(null))
    return () => { cancelled = true }
  }, [id, pageIndex, picture, mode])
  function correct(...corrections: Change[]) {
    return send('correct', undefined, undefined, corrections)
  }
  async function send(action: string, change?: Change, scenario?: Scenario, corrections?: Change[]) {
    if (busy) return
    setBusy(true)
    setError('')
    setReset(false)
    try {
      // Preview locally, then commit the same operation against the host revision.
      const preview = change && data ? changeSheet(data.sheet, [change]) : undefined
      if (preview && data) setData({ ...data, sheet: preview })
      const result = await run({ id, revision: data?.revision, action, change, scenario, corrections })
      if (result.kind !== 'success' || !result.text) throw new Error(result.text || label('操作失败', 'Request failed'))
      const next = JSON.parse(result.text) as Response
      if (preview) next.sheet = preview
      if (next.path) {
        setPath(next.path)
        return
      }
      setTrial(initialTrial)
      setNotice('')
      if (corrections && sheet) {
        const added = next.sheet.cells.filter((c,i) => c.formula && !sheet.cells[i].formula).length
        const removed = next.sheet.cells.filter((c,i) => !c.formula && sheet.cells[i].formula).length
        setNotice(label(`已校对 ${corrections.length} 格 · 新增 ${added} 个公式 · 停用 ${removed} 个公式`,
          `Checked ${corrections.length} cells · ${added} formulas added · ${removed} removed`))
      }
      if (action === 'scenario') setMode('grid')
      if (action === 'open') {
        if (!next.image && !next.sheet.source.pages) setMode('grid')
        setPictures({})
        const first = next.sheet.cells.find(c => c.status === 'conflict') ??
          next.sheet.cells.find(c=>c.ocr && c.status!=='user_confirmed' && next.sheet.warnings.some(w=>w.address===c.address)) ??
          next.sheet.cells.find(c => c.status === 'user_confirmed') ??
          next.sheet.cells.find(c => c.formula || c.inferredFormula)
        select(first?.address ?? 'A1')
        setChanges([])
      } else {
        const delta = sheet ? visibleChanges(sheet,next.sheet) : []
        setChanged(new Set(delta.map(c => c.id)))
        setChanges(delta)
      }
      setData({ ...next, image: action === 'open' ? next.image : data?.image })
      onCounts(cardCounts(next.sheet))
      setPath('')
    } catch (err) {
      setData(data)
      setError(err instanceof Error ? err.message : String(err))
    } finally { setBusy(false) }
  }
  useEffect(() => { void send('open') }, [id])
  useEffect(() => {
    if (!changed.size) return
    const timer = setTimeout(() => setChanged(new Set()), 1600)
    return () => clearTimeout(timer)
  }, [changed])
  useEffect(() => {
    for (const node of panel.current?.querySelectorAll<HTMLElement>('[aria-current="true"]') ?? []) {
      const pane = node.closest<HTMLElement>('.rs-pane')
      if (!pane) continue
      const target = node.getBoundingClientRect(), view = pane.getBoundingClientRect()
      if (target.top < view.top + 24 || target.bottom > view.bottom) pane.scrollTop += target.top - view.top - view.height / 2 + target.height / 2
      if (target.left < view.left + 32 || target.right > view.right) pane.scrollLeft += target.left - view.left - view.width / 2 + target.width / 2
    }
  }, [selected, mode, sheet, expanded, jump, pageIndex, picture])
  const retry = error && <div className="rs-line" role="alert"><span>{error}</span>
    <button type="button" disabled={busy} onClick={() => void send('open')}>{label('重新载入', 'Reload')}</button></div>
  if (!sheet || !data) return <div className="rs">{retry || label('正在载入截图…', 'Loading image…')}</div>
  const cells = new Map(sheet.cells.map(c => [c.address, c]))
  const current = cells.get(selected) ?? sheet.cells[0]
  const suggestions = sheet.cells.filter(c => !c.coveredBy && !c.correction && c.status !== 'user_confirmed' &&
    c.ocr?.review !== undefined && c.ocr.review !== c.rawText)
  const issues = new Set([...sheet.warnings.filter(w => cells.get(w.address)?.status !== 'user_confirmed').map(w => w.address), ...sheet.cells.filter(c =>
    ['conflict', 'pending'].includes(c.status)).map(c => c.address)])
  const merged = new Map(sheet.mergedRanges.map(range => {
    const [start, end] = range.split(':')
    const a = position(start), b = position(end)
    return [start, { colSpan: b.col - a.col + 1, rowSpan: b.row - a.row + 1 }] as const
  }))
  const inputs = new Set<string>()
  const expression = current.formula ?? (current.status !== 'user_confirmed' ? current.inferredFormula : undefined)
  if (expression) {
    try {
      evaluate(expression, address => {
        inputs.add(address)
        return cells.get(address)?.value ?? null
      })
    } catch { /* a pending formula can lack inputs */ }
  }
  const field = (address: string) => {
    const { col } = position(address)
    return headerText(sheet, col - 1)
  }
  const initial = current.formula ?? current.edited ?? current.rawText
  function submit(value: string) {
    edit(null)
    if (value !== initial) void send('edit', { address: current.address, value })
  }
  function input(inline: boolean) {
    return <input key={current.address + ':' + data!.revision} aria-label={current.address}
      defaultValue={initial} disabled={busy} autoFocus={inline}
      onFocus={event => event.target.select()}
      onKeyDown={event => {
        event.stopPropagation()
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter') {
          event.preventDefault()
          submit(event.currentTarget.value)
        }
        if (event.key === 'Escape') {
          event.currentTarget.value = initial
          edit(null)
          event.currentTarget.blur()
        }
      }}
      onBlur={event => { if (inline) submit(event.currentTarget.value) }} />
  }
  function renderCell(c: CellIR, surface: 'image' | 'grid', box = c.bbox) {
    const { x, y, width, height } = box
    const source = page ?? sheet!.source
    const isImage = surface === 'image'
    const active = current.address === c.address
    const needsReview = issues.has(c.address)
    const text = display(c)
    const style = isImage ? {
      left: x * 100 / source.width + '%', top: y * 100 / source.height + '%',
      width: width * 100 / source.width + '%', height: height * 100 / source.height + '%',
    } : undefined
    const show = !isImage || updated(c)
    return <div key={c.address} style={style} className={isImage ? 'rs-box' : 'rs-value'}
      data-input={inputs.has(c.address) || undefined}
      data-changed={changed.has(c.address) || undefined} data-status={c.status}
      data-covered={isImage && show || undefined} aria-current={active} data-address={c.address}>
      {active && editing === surface ? input(true) : <button type="button"
        aria-label={`${c.address} ${text} ${status(c)}`}
        title={`${c.address}  ${c.rawText === text ? text : (c.rawText || '–') + ' → ' + (text || '–')}  ${c.formula ?? c.inferredFormula ?? ''}  ${status(c)}`}
        style={isImage && show ? { fontSize: `clamp(10px, min(39cqh, ${Math.min(40, 120 / Math.max(1,text.length))}cqw), 28px)` } : undefined}
        disabled={busy}
        onClick={() => { select(c.address); edit(null) }}
        onDoubleClick={() => { select(c.address); edit(surface) }}
        onKeyDown={e => { if (e.key === 'Enter') { select(c.address); edit(surface); e.preventDefault() } }}>
        {show && text}{!isImage && (needsReview || c.formula) && <sup>{needsReview ? '!' : 'ƒ'}</sup>}
      </button>}
    </div>
  }
  const savedTime = data.savedAt && new Date(data.savedAt)
  const ocr = sheet.recognition
  const content = <div className="rs" ref={panel} aria-busy={busy}>
    <div className="rs-line rs-toolbar">
      <div className="rs-tabs">{(['image', 'both', 'grid', 'calculator'] as Mode[]).map((key, i) =>
        <button key={key} type="button" aria-pressed={mode === key} disabled={!data.image && !page && (key === 'image' || key === 'both')} onClick={() => setMode(key)}>
          <Mark name={key} />{[label('原图', 'Image'), label('对照', 'Compare'), label('表格', 'Sheet'), label('试算', 'Calculator')][i]}</button>)}</div>
      <div className="rs-actions">
      {typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function' &&
        <button type="button" disabled={busy} onClick={() => expand(!expanded)}>
          <Mark name={expanded ? 'collapse' : 'expand'} />{expanded ? label('收起', 'Collapse') : label('放大', 'Expand')}</button>}
      {mode !== 'calculator' && <button type="button" className="rs-save" disabled={busy} onClick={() => void send('export')}><Mark name="export" />{label('导出 Excel', 'Export Excel')}</button>}
      </div>
    </div>
    <div className="rs-line rs-tools">
      <span className="rs-storage" role="status" data-local={!!savedTime} title={savedTime
        ? savedTime.toLocaleString() : label('重启前请导出 Excel', 'Export before restarting')}>
        {busy ? label('正在同步…', 'Syncing…') : savedTime
          ? <><Mark name="saved" />{label('已保存到本机', 'Saved locally')} <time>{savedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</time></>
          : label('临时草稿，重启前请导出', 'Temporary draft · Export before restart')}
      </span>
      <span className="rs-count">{sheet.cells.filter(c => c.formula).length} {label('个公式', 'formulas')}</span>
      {ocr && <span>{ocr.mode==='local' ? label('本地 OCR','Local OCR') :
        label('混合识别 · 已复核 ','Hybrid · Reviewed ')+ocr.reviewed+label(' 格',' cells')}
        {!!ocr.enhancedPages && <span> · {label('本地增强 ','Enhanced ')}{ocr.enhancedPages}{label(' 张',' images')}</span>}
        {!!ocr.deferred && <b data-status="pending"> · {ocr.deferred} {label('格待人工核对','need manual review')}</b>}
        {ocr.failed>0 && <b data-status="pending"> · {ocr.failed} {label('格复核未完成','unreviewed cells')}</b>}</span>}
      {issues.size > 0 && <select value="" aria-label={label('定位疑点', 'Review issues')} onChange={e => { select(e.target.value); if (mode === 'calculator') setMode('grid') }}>
        <option value="" disabled>{label('核对', 'Review')} ({issues.size})</option>
          {[...issues].map(id => <option key={id} value={id}>{id} {cells.get(id)?.ocr?.reason ?? (cells.has(id) && status(cells.get(id)!))}</option>)}
      </select>}
      <button type="button" disabled={busy || !data.canUndo} onClick={() => void send('undo')}><Mark name="undo" />{label('撤销', 'Undo')}</button>
      {data.canRedo && <button type="button" disabled={busy} onClick={() => void send('redo')}><Mark name="redo" />{label('重做', 'Redo')}</button>}
      <button type="button" disabled={busy || !data.revision} onClick={() => reset ? void send('reset') : setReset(true)}>
        {reset ? label('确认还原全部？', 'Reset all?') : label('还原', 'Reset')}</button>
      {reset && <button type="button" onClick={() => setReset(false)}>{label('取消', 'Cancel')}</button>}
    </div>
    {retry}
    {notice && <small role="status">{notice}</small>}
    {suggestions.length > 1 && <details key={data.revision} className="rs-review">
      <summary>{label('批量核对视觉建议','Check vision suggestions')} · {suggestions.length}</summary>
      <form onSubmit={e=>{
        e.preventDefault()
        const selected = new FormData(e.currentTarget).getAll('address')
        if (selected.length) void correct(...selected.map(address=>({address:String(address),action:'review' as const})))
      }}>
        {suggestions.map(c=><div className="rs-line" key={c.address}>
          <button type="button" onClick={()=>{select(c.address); if (mode==='calculator') setMode('grid')}}>{c.address}</button>
          <label><input type="checkbox" name="address" value={c.address} disabled={busy} />
            {c.rawText || '–'} → {c.ocr?.review || label('空白','Blank')}</label>
        </div>)}
        <button type="submit" disabled={busy}>{label('采用勾选的读数','Apply selected readings')}</button>
      </form>
    </details>}
    {mode === 'calculator' ? <CalculatorView sheet={sheet} trial={trial} update={setTrial} busy={busy}
      apply={scenario=>void send('scenario',undefined,scenario)} /> : <>
    {pages && page && <div className="rs-line">
      <div className="rs-tabs" role="group" aria-label={label('切换原图', 'Source images')}>
        {pages.map((p,i) => <button type="button" key={i} disabled={busy} aria-pressed={pageIndex === i}
          onClick={() => {
            edit(null)
            setPreferred(i)
            if (!p.rowMap.includes(row)) setSelected('A' + p.rowMap[p.headerRows + p.overlapRows])
            setJump(n => n+1)
          }}>{label('图', 'Image ')}{i+1}</button>)}
      </div>
      <small>{label('图内', 'Source')} {current.address.replace(/\d+$/, String(page.rowMap.indexOf(row)+1))}
        {' → '}{current.address} · {label('重叠', 'Overlap')} {page.overlapRows} {label('行', 'rows')}</small>
    </div>}
    {(!pageIndex ? !data.image : picture === null) && <div className="rs-line rs-unavailable" role="status">
      {label('原图暂不可用，仍可编辑和导出表格。', 'Image unavailable. You can still edit and export.')}
      <button type="button" disabled={busy} onClick={() => pageIndex ? setPictures({}) : void send('open')}>{label('重试', 'Retry')}</button>
    </div>}
    {path && <div className="rs-line" role="status">
      {openFile ? <button type="button" onClick={() => {
        // The host opens files in a side pane behind the modal workbench.
        expand(false)
        openFile(path)
      }}>{path}</button> : <code style={{userSelect:'text'}}>{path}</code>}
    </div>}
    <div className="rs-bar">
      {sheet.rows < 48 ? <strong>{current.address}</strong> :
        <input className="rs-address" key={current.address} defaultValue={current.address}
          aria-label={label('跳转到单元格', 'Go to cell')} title={label('输入地址并回车定位，例如 A50', 'Enter an address such as A50')}
          maxLength={8} disabled={busy} onFocus={e => e.currentTarget.select()}
          onBlur={e => { e.currentTarget.value = current.address; e.currentTarget.setCustomValidity('') }}
          onInput={e => e.currentTarget.setCustomValidity('')}
          onKeyDown={e => {
            e.stopPropagation()
            if (e.nativeEvent.isComposing) return
            const box = e.currentTarget
            if (e.key === 'Escape') box.blur()
            if (e.key !== 'Enter') return
            e.preventDefault()
            const cell = cells.get(box.value.trim().toUpperCase())
            if (!cell) {
              box.setCustomValidity(label('地址不在当前表格内', 'Address outside this sheet'))
              box.reportValidity()
              return
            }
            box.blur()
            select(cell.coveredBy ?? cell.address)
            setJump(n => n+1)
          }} />}
      <form onSubmit={e => { e.preventDefault(); submit(e.currentTarget.querySelector('input')!.value) }}>
        <i>ƒx</i>{input(false)}
        <button type="submit" disabled={busy} aria-label={label('应用', 'Apply')}>✓</button>
      </form>
    </div>
    {/* Keep the cells stationary between the two clicks of a double-click. */}
    <div className="rs-links">
      <span>{inputs.size ? label('引用', 'Inputs') : label('双击单元格编辑，回车提交', 'Double-click a cell to edit, Enter to apply')}</span>
      {[...inputs].slice(0, 6).map(address => <button type="button" key={address}
        onClick={() => select(address)}>{address} {field(address)}</button>)}
      {inputs.size > 6 && <span>+{inputs.size - 6}</span>}
    </div>
    {changes.length > 0 && <div className="rs-links rs-delta" role="status">
      <span>{label('变化', 'Changes')} · {changes.length}</span>
      {changes.slice(0, 8).map(c => <button type="button" key={c.id} onClick={() => select(c.id)}>
        <b>{c.id}</b> {field(c.id)} {c.before || '–'} → {c.after || '–'}</button>)}
      {changes.length > 8 && <span>+{changes.length - 8}</span>}
      <button type="button" aria-label={label('关闭变化记录', 'Dismiss changes')} onClick={() => setChanges([])}>×</button>
    </div>}
    <div className="rs-panes" data-mode={mode}>
      {mode !== 'grid' && <div className="rs-pane rs-source">
        {picture ? <div className="rs-picture" style={{ minWidth: Math.max(sheet.columns * 70, 320) }}>
          <img key={pageIndex} src={picture} width={(page ?? sheet.source).width} height={(page ?? sheet.source).height}
            alt={page ? label('原图 ', 'Image ') + (pageIndex + 1) : sheet.source.path} />
          {page ? page.rowMap.map((r,j) => sheet.cells.slice((r-1)*sheet.columns, r*sheet.columns).map((c,k) =>
            !c.coveredBy && renderCell(c, 'image', page.repeatedBoxes[j*sheet.columns+k])))
            : sheet.cells.map(c => !c.coveredBy && renderCell(c, 'image'))}
        </div> : (pageIndex > 0 && picture === undefined && label('正在载入截图…', 'Loading image…'))}
      </div>}
      {mode !== 'image' && <div className="rs-pane"><table><thead><tr><th></th>
        {sheet.fields.map((_, i) => <th key={i}>{numberToColumn(i+1)}</th>)}
      </tr></thead><tbody>{Array.from({ length: sheet.rows }, (_, i) =>
        <tr key={i} data-heading={i < sheet.headerRow || undefined}><th>{i + 1}</th>
          {sheet.cells.slice(i * sheet.columns, (i + 1) * sheet.columns).map(c => !c.coveredBy &&
            <td key={c.address} {...merged.get(c.address)} data-number={typeof c.value === 'number' || undefined}>
              {renderCell(c, 'grid')}</td>)}
        </tr>)}</tbody></table></div>}
    </div>
    <div className="rs-line rs-info" aria-live="polite">
      <b data-status={current.status}>{status(current)}</b>
      <span>{current.address} · {label('原值', 'Original')} {current.rawText || '–'}
        {current.rawText !== display(current) && <> → {display(current) || '–'}</>}</span>
      {current.correction && current.correction.text !== display(current) &&
        <span>{label('校对读数','Checked reading')} {current.correction.text || '–'}</span>}
      {current.status !== 'user_confirmed' && sheet.warnings.some(w => w.address === current.address) &&
        <button type="button" disabled={busy} onClick={() => void correct({address:current.address, action:'verify'})}>
          {label('原图读数正确', 'Confirm original reading')}</button>}
      <details key={current.address + ':' + data.revision} className="rs-review">
        <summary>{label('校对原图读数','Correct transcription')}</summary>
        <form className="rs-line" onSubmit={e=>{
          e.preventDefault()
          void correct({address:current.address, action:'correct', value:String(new FormData(e.currentTarget).get('reading'))})
        }}>
          <input name="reading" maxLength={4096} disabled={busy} aria-label={label('原图读数','Image reading')} defaultValue={transcription(current)} />
          <button type="submit" disabled={busy}>{label('确认校对','Confirm reading')}</button>
        </form>
        <small>{sheet.inferenceDisabled ? label('公式推断已关闭','Formula inference is off') :
          label('按原图重新验证公式，保留手动修改和试算值。','Recheck formulas and keep manual edits and scenario values.')}</small>
      </details>
    </div>
    {current.ocr && <div className="rs-review">
      <b>{current.address} · {label('初次复核原因','Initial review reason')} · {current.ocr.reason}</b>
      <div className="rs-line">
        <span>{label('本地 OCR','Local OCR')}　{current.rawText || '–'}</span>
        {current.ocr.native !== undefined && <span>{label('初次识别','First pass')}　{current.ocr.native || '–'}</span>}
        {current.ocr.alternative !== undefined && <span>{label('再次识别','Second pass')}　{current.ocr.alternative || '–'}</span>}
        {current.ocr.supplement !== undefined && <span>{label('本地补读','Local check')}　{current.ocr.supplement || '–'}</span>}
        {current.ocr.enhanced !== undefined && <span>{label('增强识别','Enhanced OCR')}　{current.ocr.enhanced || '–'}</span>}
        {current.ocr.review !== undefined && <span>{label('局部复核','Vision review')}　{current.ocr.review || '–'}</span>}
        {current.ocr.enhanced !== undefined && current.ocr.enhanced !== transcription(current) && current.ocr.enhanced !== current.ocr.review &&
          current.status!=='user_confirmed' && issues.has(current.address) &&
          <button type="button" disabled={busy} onClick={()=>void correct({address:current.address,action:'enhanced'})}>
            {label('采用增强值','Use enhanced value')}</button>}
        {current.ocr.review !== undefined && current.ocr.review !== transcription(current) && current.status!=='user_confirmed' &&
          <button type="button" disabled={busy} onClick={()=>void correct({address:current.address,action:'review'})}>
            {label('采用复核值','Use reviewed value')}</button>}
      </div>
    </div>}
    {sheet.formulas.map((group, index) => {
      const formula = group.expressions[current.address]
      if (!formula) return null
      let expected: number | null = null
      try { expected = evaluate(formula, id => cells.get(id)?.value ?? null) } catch { /* invalid after an edit */ }
      return <details className="rs-review" key={current.address + index} open={formula === (current.formula ?? current.inferredFormula)}>
        <summary><code>{formula}</code> <span>{group.label}</span> <span className="rs-match" data-all={group.matched === group.tested}>{group.matched}/{group.tested} {label('行吻合', 'matched')}</span></summary>
        <div className="rs-line">
          <span>{label('计算值', 'Result')} {expected === null ? '–' : display({ ...current, formula, value: expected })}</span>
          {formula !== current.formula && <button type="button" disabled={busy || expected === null}
            onClick={() => void send('edit', { address: current.address, action: 'accept', candidate: index })}>{label('使用公式', 'Use formula')}</button>}
          <button type="button" disabled={busy} onClick={() => void send('edit', { address: current.address, action: 'keep' })}>{label('保留原值', 'Keep original')}</button>
          {group.tested > 1 && <button type="button" disabled={busy}
            onClick={() => void send('edit', { address: current.address, action: 'column', candidate: index })}>{label('确认整列，跳过冲突及已改格', 'Apply column except conflicts and edits')}</button>}
        </div>
        {group.conflicts.length > 0 && <div>{label('读数与公式不符', 'Mismatches')} {group.conflicts.join(', ')}</div>}
      </details>
    })}
    </>}
  </div>
  return expanded ? <dialog className="dshe rs-dialog" aria-label="ReSheet" ref={dialog}
    onCancel={e => { e.preventDefault(); expand(false) }}>{content}</dialog> : content
}
