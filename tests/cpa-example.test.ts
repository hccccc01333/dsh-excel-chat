import { test } from 'node:test'
import assert from 'node:assert/strict'
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  CPA_EXAMPLE_PATH,
  CPA_ROW_FORMULAS,
  CPA_SHEET,
  CPA_SUMMARY_FORMULAS,
  writeCpaExample,
} from '../scripts/make-cpa-example.mjs'
import { readWorkbookCells, validateWorkbookFile } from '../src/workbook.ts'
import { operateWorkbookFile } from '../src/operations.ts'

/**
 * The CPA example exists to show that two structurally valid summary formulas
 * can answer different questions. If the file ever starts carrying an anomaly
 * of its own, the formula checker would steal the lesson and the reader would
 * debug the sample instead of the exercise.
 */
test('the CPA example is clean and keeps both summary formulas', async () => {
  const validation = await validateWorkbookFile(CPA_EXAMPLE_PATH)
  assert.equal(validation.errors.length, 0)
  assert.equal(validation.anomalies.length, 0, 'the example must not carry anomalies of its own')
  assert.equal(validation.formulaCount, 4)

  const cells = await readWorkbookCells(await readFile(CPA_EXAMPLE_PATH))
  assert.equal(cells[`${CPA_SHEET}!D2`], CPA_ROW_FORMULAS[0])
  assert.equal(cells[`${CPA_SHEET}!D3`], CPA_ROW_FORMULAS[1])
  assert.equal(cells[`${CPA_SHEET}!B7`], CPA_SUMMARY_FORMULAS[0])
  assert.equal(cells[`${CPA_SHEET}!C7`], CPA_SUMMARY_FORMULAS[1])
  assert.equal(cells[`${CPA_SHEET}!B2`], '800')
  assert.equal(cells[`${CPA_SHEET}!B3`], '400')
  assert.equal(cells[`${CPA_SHEET}!C2`], '40')
  assert.equal(cells[`${CPA_SHEET}!C3`], '40')
})

test('the CPA example notes spell out the two exercises and their expected numbers', async () => {
  const cells = await readWorkbookCells(await readFile(CPA_EXAMPLE_PATH))
  const notes = Object.entries(cells)
    .filter(([id]) => /!A1\d$/.test(id))
    .map(([, text]) => text)
    .join('\n')
  assert.ok(notes.includes('C3 从 40 改成 10'), 'exercise 1 must say which input to change')
  assert.ok(notes.includes('1200 ÷ 50 = 24'), 'exercise 1 must give the account-level result')
  assert.ok(notes.includes('IF(C3=0,"",B3/C3)'), 'exercise 2 must give the blanking formula')
  assert.ok(notes.includes('1200 ÷ 40 = 30'), 'exercise 2 must give the account-level result')
})

test('the committed CPA example matches what the generator produces', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'vera-cpa-example-'))
  try {
    const regenerated = await writeCpaExample(join(dir, 'cpa-comparison.xlsx'))
    assert.deepEqual(
      await readWorkbookCells(await readFile(regenerated)),
      await readWorkbookCells(await readFile(CPA_EXAMPLE_PATH)),
    )
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('changing C3 keeps both summary formulas intact (exercise path)', async () => {
  // The workbook itself is static, but the exercise only makes sense if an
  // in-place edit leaves the two summary formulas and the surrounding data
  // untouched. Copy it, set C3, and confirm the rest survives.
  const dir = await mkdtemp(join(tmpdir(), 'vera-cpa-exercise-'))
  try {
    const working = join(dir, 'working.xlsx')
    await copyFile(CPA_EXAMPLE_PATH, working)
    await operateWorkbookFile(working, [{ op: 'set', cells: { [`${CPA_SHEET}!C3`]: 10 } }], working)
    const cells = await readWorkbookCells(await readFile(working))
    assert.equal(cells[`${CPA_SHEET}!D2`], CPA_ROW_FORMULAS[0])
    assert.equal(cells[`${CPA_SHEET}!D3`], CPA_ROW_FORMULAS[1])
    assert.equal(cells[`${CPA_SHEET}!B7`], CPA_SUMMARY_FORMULAS[0])
    assert.equal(cells[`${CPA_SHEET}!C7`], CPA_SUMMARY_FORMULAS[1])
    assert.equal(cells[`${CPA_SHEET}!B3`], '400')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
