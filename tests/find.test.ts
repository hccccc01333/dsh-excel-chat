import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import ExcelJS from 'exceljs'
import { findInWorkbook } from '../src/find.ts'

async function fixture(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-find-'))
  const path = join(dir, 'products.xlsx')
  const workbook = new ExcelJS.Workbook()
  const orders = workbook.addWorksheet('订单')
  orders.getCell('A1').value = '产品'
  orders.getCell('B2').value = { formula: 'A2*2' }
  orders.getCell('C3').value = 'Apple'
  orders.getCell('D4').value = 'apple pie'
  const other = workbook.addWorksheet('其他')
  other.getCell('A1').value = 'APPLE'
  await writeFile(path, await workbook.xlsx.writeBuffer())
  return path
}

test('find searches every sheet and is case-insensitive by default', async () => {
  const result = await findInWorkbook(await fixture(), { query: 'apple' })
  assert.equal(result.sheetsSearched, 2)
  assert.deepEqual(result.matches.map((match) => match.id), [
    '订单!C3', '订单!D4', '其他!A1',
  ])
  assert.equal(result.totalMatches, 3)
  assert.equal(result.truncated, false)
})

test('find can restrict to one sheet and cap its results', async () => {
  const result = await findInWorkbook(await fixture(), {
    query: 'apple', sheet: '订单', maxResults: 1,
  })
  assert.deepEqual(result.matches.map((match) => match.id), ['订单!C3'])
  assert.equal(result.totalMatches, 2)
  assert.equal(result.truncated, true)
})

test('whole mode matches the complete cell; case-sensitive mode honours casing', async () => {
  const path = await fixture()
  const whole = await findInWorkbook(path, { query: 'Apple', mode: 'whole', caseSensitive: true })
  assert.deepEqual(whole.matches.map((match) => match.id), ['订单!C3'])
  const wholeInsensitive = await findInWorkbook(path, { query: 'Apple', mode: 'whole' })
  assert.deepEqual(wholeInsensitive.matches.map((match) => match.id), ['订单!C3', '其他!A1'])
  const sensitive = await findInWorkbook(path, { query: 'apple', caseSensitive: true })
  assert.deepEqual(sensitive.matches.map((match) => match.id), ['订单!D4'])
})

test('find can search formulas instead of values', async () => {
  const result = await findInWorkbook(await fixture(), {
    query: 'A2', inValues: false, inFormulas: true,
  })
  assert.deepEqual(result.matches, [{
    sheet: '订单',
    cell: 'B2',
    id: '订单!B2',
    type: 'formula',
    value: null,
    formula: '=A2*2',
    match: 'A2',
  }])
})

test('regex mode reports the matched substring and rejects bad patterns', async () => {
  const path = await fixture()
  const result = await findInWorkbook(path, { query: '^app', mode: 'regex' })
  assert.deepEqual(result.matches.map((match) => [match.id, match.match]), [
    ['订单!C3', 'App'], ['订单!D4', 'app'], ['其他!A1', 'APP'],
  ])
  await assert.rejects(() => findInWorkbook(path, { query: '(', mode: 'regex' }), /查找正则无效/)
  await assert.rejects(() => findInWorkbook(path, { query: '' }), /查找关键词不能为空/)
})
