import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { executeCommand, runWorkbench } from '../src/client/command-remote.ts'
import { TOOLVIEW_CSS } from '../src/client/styles.ts'

test('commands select one host signature and never replay an edit', async () => {
  const calls: unknown[][] = []
  const result = { kind: 'success', text: 'ok' }
  const gateway = { has() {}, async execute(...args: unknown[]) {
    calls.push(args)
    return { ok: true, value: { result } }
  } }
  const legacy = { async execute(...args: unknown[]) { calls.push(args); return { result } } }
  const line = '/excel-resheet {"action":"edit"}'
  assert.equal(await executeCommand(gateway, line, 'session', true), result)
  assert.equal(await executeCommand(gateway, line, 'session', false), result)
  assert.equal(await executeCommand(legacy, line, 'session', false), result)
  assert.deepEqual(calls, [['session', line, []], [line, []], ['session', line]])
})

test('ReSheet uses a session RPC and never resubmits rejected edits as chat commands', async () => {
  const calls: unknown[] = []
  const payload = { id: 'sheet1', action: 'edit', revision: 3, change: { address: 'C2', value: '60' } }
  const connection = { rpc: { async call(route, endpoint, data, signal) {
    assert.ok(signal instanceof AbortSignal)
    calls.push([route, endpoint, data])
    return { ok: false, error: { message: 'rejected' } }
  } } }
  await assert.rejects(runWorkbench(connection, 'session1', payload), /rejected/)
  assert.deepEqual(calls, [['/api', 'excelReSheet/interact',
    { args: { agentId: 'session1', rawInput: JSON.stringify(payload) } }]])
})

test('toolview styles inherit the DSH theme tokens', () => {
  for (const token of [
    '--dsw-alias-bg-layer-1',
    '--dsw-alias-bg-layer-2',
    '--dsw-alias-border-l1',
    '--dsw-alias-brand-primary',
    '--dsw-alias-label-primary',
    '--dsw-alias-label-secondary',
    '--dsw-alias-state-success-primary',
    '--dsw-alias-state-warn-primary',
    '--dsw-alias-state-error-primary',
  ]) {
    assert.ok(TOOLVIEW_CSS.includes(`var(${token}`), `missing theme token ${token}`)
  }
  assert.match(TOOLVIEW_CSS, /color-scheme:\s*light dark/)
})

test('toolview styles are scoped and keep a focus ring in forced colors', () => {
  assert.ok(TOOLVIEW_CSS.startsWith('\n.dshe {'))
  assert.match(TOOLVIEW_CSS, /:focus-visible/)
  assert.match(TOOLVIEW_CSS, /@media \(forced-colors: active\)/)
  assert.match(TOOLVIEW_CSS, /prefers-reduced-motion/)
  assert.match(TOOLVIEW_CSS, /@container \(max-width: 520px\)/)
})

test('the fill-composer receipt gives hover, press and live-region feedback', () => {
  assert.match(TOOLVIEW_CSS, /\.dshe-btn:hover[^}]*box-shadow/)
  assert.match(TOOLVIEW_CSS, /\.dshe-btn:active\s*\{\s*scale:/)
  assert.match(TOOLVIEW_CSS, /\.dshe-use__tip\[data-visible\]\s*\{\s*opacity: 1/)
  // Opacity, not display:none, keeps the status text in the accessibility tree.
  assert.ok(!/\.dshe-use__tip[^}]*display:\s*none/.test(TOOLVIEW_CSS))
})

test('excel_find has its own toolview slot and result table', async () => {
  const root = new URL('..', import.meta.url)
  const index = await readFile(new URL('src/client/index.tsx', root), 'utf8')
  const components = await readFile(new URL('src/client/components.tsx', root), 'utf8')
  assert.match(index, /FIND_TOOLS\s*=\s*new Set\(\['excel_find'\]\)/)
  assert.ok(index.includes('...FIND_TOOLS'), 'find tool must be registered into the slot')
  assert.match(components, /export function FindView/)
  assert.ok(components.includes('matchedCol'), 'match table needs a localized header')
})

test('sheet tabs are owned by the view so edits carry an unambiguous sheet', async () => {
  const root = new URL('..', import.meta.url)
  const index = await readFile(new URL('src/client/index.tsx', root), 'utf8')
  assert.ok(index.includes('showBottomBar: false'), 'library tabs must be off')
  assert.match(index, /role="tablist"/, 'the view must render its own sheet tabs')
  assert.ok(index.includes('selectSheet(sheets, currentIndex)'), 'the grid must see one sheet')
  assert.ok(TOOLVIEW_CSS.includes('.dshe-sheet-tab--active'), 'active tab needs a visible state')
})

test('an in-place undo restores the grid display without a fresh read', async () => {
  const root = new URL('..', import.meta.url)
  const index = await readFile(new URL('src/client/index.tsx', root), 'utf8')
  assert.ok(index.includes('applyCellOverrides'), 'the toolview must overlay local values')
  assert.ok(index.includes('sheets={displaySheets ?? value.sheets}'), 'the grid must show the overlay')
  assert.match(index, /undoTarget\.current = \{/, 'a successful set must remember the old value')
  assert.match(index, /\[target\.id\]: target\.previous/, 'undo must put that value back')
})

test('all four report views have a card, a status and a table or list style', () => {
  for (const selector of [
    '.dshe-panel',
    '.dshe-card',
    '.dshe-card__head',
    '.dshe-card__body',
    '.dshe-menu__item',
    '.dshe-stats',
    '.dshe-finding',
    '.dshe-table',
    '.dshe-old',
    '.dshe-new',
    '.dshe-grid-frame',
    '.dshe-status',
    '.dshe-section',
    '.dshe-role',
    '.dshe-trace-row',
    '.dshe-issues',
  ]) {
    assert.ok(TOOLVIEW_CSS.includes(selector), `missing style ${selector}`)
  }
})

test('every tool card starts as a compact row and expands on demand', async () => {
  const root = new URL('..', import.meta.url)
  const index = await readFile(new URL('src/client/index.tsx', root), 'utf8')
  const components = await readFile(new URL('src/client/components.tsx', root), 'utf8')
  assert.match(components, /export function ToolCard/)
  assert.match(components, /aria-expanded=\{card\.expanded\}/)
  assert.ok(components.includes('card.expanded && <div className="dshe-card__body"'), 'collapsed cards must not mount their body')
  assert.ok(!components.includes('<Panel'), 'legacy always-expanded panels must not remain')
  assert.match(index, /function useToolCardDisclosure/)
  assert.match(index, /typeof useHost === 'function' \? useHost\(\) : undefined/)
  assert.match(index, /const \[expanded, setExpanded\] = useState\(false\)/)
  assert.ok(index.includes('const INLINE_VIEW_HEIGHT = 320'), 'inline grid must be capped at 320px')
  assert.ok(TOOLVIEW_CSS.includes('max-block-size: min(420px, 68vh)'))
  assert.ok(TOOLVIEW_CSS.includes('.dshe-card__summary'))
  assert.ok(TOOLVIEW_CSS.includes('text-overflow: ellipsis'))
  assert.ok(!TOOLVIEW_CSS.includes('min-block-size: 560px'), 'old 560px inline grid height must be gone')
})

test('profile, semantic, formula health, trace and workbook diff have compact cards', async () => {
  const root = new URL('..', import.meta.url)
  const index = await readFile(new URL('src/client/index.tsx', root), 'utf8')
  const components = await readFile(new URL('src/client/components.tsx', root), 'utf8')
  for (const name of ['ProfileView', 'SemanticProfileView', 'ValidationView', 'TraceView', 'WorkbookDiffView']) {
    assert.ok(components.includes(`export function ${name}`), `missing ${name}`)
  }
  for (const tool of [
    'excel_profile',
    'excel_semantic_profile',
    'excel_validate_formulas',
    'excel_trace',
    'excel_diff_workbook',
  ]) {
    assert.ok(index.includes(`'${tool}'`), `tool set must mention ${tool}`)
  }
  assert.ok(index.includes('...PROFILE_TOOLS'), 'profile card must be registered')
  assert.ok(index.includes('...SEMANTIC_PROFILE_TOOLS'), 'semantic profile card must be registered')
  assert.ok(index.includes('...VALIDATION_TOOLS'), 'formula health card must be registered')
  assert.ok(index.includes('...TRACE_TOOLS'), 'trace card must be registered')
  assert.ok(index.includes('...WORKBOOK_DIFF_TOOLS'), 'workbook diff card must be registered')
  assert.ok(components.includes('PROFILE_COLUMN_LIMIT'), 'large profiles must be capped in the card')
  assert.ok(components.includes('ANOMALY_LIMIT'), 'long anomaly lists must be capped in the card')
  assert.ok(components.includes('TRACE_LIMIT'), 'long traces must be capped in the card')
  assert.ok(components.includes('DIFF_ROW_LIMIT'), 'long diffs must be capped in the card')
})
