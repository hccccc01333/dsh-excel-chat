import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { TOOLVIEW_CSS } from '../src/client/styles.ts'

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
    '.dshe-menu__item',
    '.dshe-stats',
    '.dshe-finding',
    '.dshe-table',
    '.dshe-old',
    '.dshe-new',
    '.dshe-grid-frame',
    '.dshe-status',
  ]) {
    assert.ok(TOOLVIEW_CSS.includes(selector), `missing style ${selector}`)
  }
})
