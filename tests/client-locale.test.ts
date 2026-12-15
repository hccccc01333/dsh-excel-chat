import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { LOCALE_DICTS } from '../src/client/locale.ts'

const root = fileURLToPath(new URL('..', import.meta.url))

test('client dictionaries cover every literal t() key in the tool cards', async () => {
  const sources = await Promise.all(
    ['index.tsx', 'components.tsx'].map((name) => readFile(`${root}src/client/${name}`, 'utf8')),
  )
  const used = new Set<string>()
  for (const source of sources) {
    for (const match of source.matchAll(/\bt\('([^']+)'/g)) used.add(match[1]!)
  }
  // Keys selected at runtime by a condition rather than passed as a literal.
  for (const key of ['exitFullscreen', 'fullscreen', 'inPlaceSave', 'inlineSave', 'alerts', 'warns', 'infos']) {
    used.add(key)
  }
  for (const key of used) {
    assert.ok(key in LOCALE_DICTS.zh, `missing Chinese copy: ${key}`)
    assert.ok(key in LOCALE_DICTS.en, `missing English copy: ${key}`)
  }
})

test('both client dictionaries stay balanced and keep {placeholders}', () => {
  const zh = LOCALE_DICTS.zh
  const en = LOCALE_DICTS.en
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  const slots = (value: string): string[] => [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort()
  for (const key of Object.keys(zh)) {
    assert.deepEqual(slots(zh[key]!), slots(en[key]!), `placeholder mismatch: ${key}`)
  }
})
