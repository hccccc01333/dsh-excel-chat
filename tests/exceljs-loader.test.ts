import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newWorkbook, unwrapExcelJS } from '../src/exceljs.ts'

test('unwrapExcelJS accepts direct exports, a namespace, and nested defaults', () => {
  const exports = { Workbook: class {} }
  assert.equal(unwrapExcelJS(exports), exports)
  assert.equal(unwrapExcelJS({ default: exports }), exports)
  assert.equal(unwrapExcelJS({ default: { default: exports } }), exports)
  assert.equal(unwrapExcelJS({ 'module.exports': exports }), exports)
  assert.equal(unwrapExcelJS({}), undefined)
  assert.equal(unwrapExcelJS(null), undefined)
})

test('newWorkbook builds an ExcelJS workbook through the resolved exports', () => {
  const workbook = newWorkbook()
  assert.equal(typeof workbook.addWorksheet, 'function')
})
