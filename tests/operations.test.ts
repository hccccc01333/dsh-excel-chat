import { test } from 'node:test'
import { excelOperationSchema } from '../src/operation-schema.ts'
import { t } from '../src/i18n.ts'
import assert from 'node:assert/strict'
import ExcelJS from 'exceljs'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { crc32 } from 'node:zlib'
import { strFromU8, unzipSync } from 'fflate'
import {
  applyOperationsToWorkbook,
  operateWorkbookFile,
  shiftFormulaReferences,
  type ExcelOperation,
} from '../src/operations.ts'
import { readPatchLog, rollbackPatchLog } from '../src/diff.ts'
import { readWorkbookCells } from '../src/workbook.ts'

async function makeWorkbook(ops: (workbook: ExcelJS.Workbook) => void): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'vera-operations-'))
  const path = join(dir, 'book.xlsx')
  const workbook = new ExcelJS.Workbook()
  ops(workbook)
  await writeFile(path, await workbook.xlsx.writeBuffer())
  return path
}

async function readAfter(path: string, operations: ExcelOperation[], outName = 'out.xlsx'): Promise<Record<string, string>> {
  const outPath = join(join(path, '..'), outName)
  await applyOperationsToWorkbook(path, operations, outPath)
  return readWorkbookCells(await readFile(outPath))
}

// Read one entry out of an .xlsx (a zip) without shelling out to `unzip`, which
// is absent on a stock Windows box and unavailable in sandboxed runners.
async function readZipEntry(filePath: string, entry: string): Promise<string> {
  const files = unzipSync(await readFile(filePath))
  const data = files[entry]
  assert.ok(data, `zip entry not found: ${entry}`)
  return strFromU8(data)
}

function formulaFixture(): (workbook: ExcelJS.Workbook) => void {
  return (workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B2').value = 10
    sheet.getCell('C2').value = 4
    sheet.getCell('D2').value = { formula: 'B2-C2' }
    sheet.getCell('B3').value = 20
    sheet.getCell('C3').value = 5
    sheet.getCell('D3').value = { formula: 'B3-C3' }
    sheet.getCell('B4').value = 30
    sheet.getCell('C4').value = 6
    sheet.getCell('D4').value = { formula: 'B4-C4' }
  }
}

test('set writes values and formulas into a workbook copy', async () => {
  const path = await makeWorkbook(formulaFixture())
  const cells = await readAfter(path, [{
    op: 'set',
    cells: { 'Sheet1!D4': '=B4-C3', 'Sheet1!E1': 'total' },
  }])
  assert.equal(cells['Sheet1!D4'], '=B4-C3')
  assert.equal(cells['Sheet1!E1'], 'total')
})

test('set types numbers, dates, and booleans instead of writing text', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'typed.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'set',
    cells: {
      'Sheet1!A1': '100',
      'Sheet1!A2': '2026-01-15',
      'Sheet1!A3': 'true',
      'Sheet1!A4': 'abc',
    },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A1').value, 100)
  assert.ok(sheet.getCell('A2').value instanceof Date)
  assert.equal(sheet.getCell('A3').value, true)
  assert.equal(sheet.getCell('A4').value, 'abc')
})

test('set accepts typed scalars instead of throwing on content.trim', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'scalars.xlsx')
  const when = new Date(2026, 0, 15)
  await applyOperationsToWorkbook(path, [{
    op: 'set',
    cells: {
      'Sheet1!A1': 42,
      'Sheet1!A2': true,
      'Sheet1!A3': false,
      'Sheet1!A4': 'abc',
      'Sheet1!A5': '=1+1',
      'Sheet1!A6': when,
      'Sheet1!A7': 3.5,
    },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A1').value, 42)
  assert.equal(sheet.getCell('A2').value, true)
  assert.equal(sheet.getCell('A3').value, false)
  assert.equal(sheet.getCell('A4').value, 'abc')
  assert.deepEqual(sheet.getCell('A5').value, { formula: '1+1' })
  assert.ok(sheet.getCell('A6').value instanceof Date)
  assert.equal(sheet.getCell('A7').value, 3.5)
})

test('set clears a cell for null and keeps the workbook readable for unusable scalars', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'old'
    sheet.getCell('B1').value = { formula: '1+1' }
  })
  const outPath = join(join(path, '..'), 'degraded.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'set',
    cells: {
      'Sheet1!A1': null,
      'Sheet1!B1': null,
      'Sheet1!A2': Number.NaN,
      'Sheet1!A3': { nested: 'object' } as unknown as string,
    },
  }], outPath)
  const cells = await readWorkbookCells(await readFile(outPath))
  assert.equal(cells['Sheet1!A1'], undefined)
  assert.equal(cells['Sheet1!B1'], undefined)
  assert.equal(cells['Sheet1!A2'], 'NaN')
  assert.equal(cells['Sheet1!A3'], '[object Object]')
})

test('fill down copies a formula and shifts relative rows, keeping absolute rows', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('D2').value = { formula: 'B2-$C$2' }
  })
  const cells = await readAfter(path, [{ op: 'fill', source: 'Sheet1!D2', target: 'Sheet1!D2:D4' }])
  assert.equal(cells['Sheet1!D2'], '=B2-$C$2')
  assert.equal(cells['Sheet1!D3'], '=B3-$C$2')
  assert.equal(cells['Sheet1!D4'], '=B4-$C$2')
})

test('fill right shifts relative columns', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B2').value = { formula: 'A2*2' }
  })
  const cells = await readAfter(path, [{ op: 'fill', source: 'Sheet1!B2', target: 'Sheet1!B2:D2' }])
  assert.equal(cells['Sheet1!B2'], '=A2*2')
  assert.equal(cells['Sheet1!C2'], '=B2*2')
  assert.equal(cells['Sheet1!D2'], '=C2*2')
})

test('insertRows moves cells and shifts same-sheet formula references', async () => {
  const path = await makeWorkbook(formulaFixture())
  const cells = await readAfter(path, [{ op: 'insertRows', sheet: 'Sheet1', row: 3, count: 1 }])
  assert.equal(cells['Sheet1!D2'], '=B2-C2')
  assert.equal(cells['Sheet1!D3'], undefined) // inserted empty row
  assert.equal(cells['Sheet1!D4'], '=B4-C4')  // old D3 moved down, references shifted
  assert.equal(cells['Sheet1!D5'], '=B5-C5')  // old D4 moved down
})

test('deleteRows removes rows and shifts references below the deletion', async () => {
  const path = await makeWorkbook(formulaFixture())
  const cells = await readAfter(path, [{ op: 'deleteRows', sheet: 'Sheet1', row: 3, count: 1 }])
  assert.equal(cells['Sheet1!D2'], '=B2-C2')
  assert.equal(cells['Sheet1!D3'], '=B3-C3') // old D4
  assert.equal(cells['Sheet1!D4'], undefined)
})

test('insertRows also shifts cross-sheet references into the edited sheet', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet1 = workbook.addWorksheet('Sheet1')
    sheet1.getCell('B2').value = 1
    const sheet2 = workbook.addWorksheet('Sheet2')
    sheet2.getCell('E2').value = { formula: 'Sheet1!B2*2' }
    sheet2.getCell('E3').value = { formula: 'Sheet1!B3*2' }
  })
  const cells = await readAfter(path, [{ op: 'insertRows', sheet: 'Sheet1', row: 2, count: 1 }])
  assert.equal(cells['Sheet2!E2'], '=Sheet1!B3*2')
  assert.equal(cells['Sheet2!E3'], '=Sheet1!B4*2')
})

test('insertColumns shifts formula references to the right', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A2').value = 1
    sheet.getCell('B2').value = { formula: 'A2*2' }
    sheet.getCell('C2').value = { formula: 'B2*2' }
  })
  const cells = await readAfter(path, [{ op: 'insertColumns', sheet: 'Sheet1', column: 'B', count: 1 }])
  assert.equal(cells['Sheet1!B2'], undefined) // inserted empty column
  assert.equal(cells['Sheet1!C2'], '=A2*2')   // old B2
  assert.equal(cells['Sheet1!D2'], '=C2*2')   // old C2, reference shifted
})

test('deleteColumns removes columns and shifts references after the deletion', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A2').value = 1
    sheet.getCell('B2').value = { formula: 'A2*2' }
    sheet.getCell('C2').value = { formula: 'B2*2' }
    sheet.getCell('D2').value = { formula: 'C2*2' }
  })
  const outPath = join(join(path, '..'), 'delcol.xlsx')
  const result = await applyOperationsToWorkbook(path, [
    { op: 'deleteColumns', sheet: 'Sheet1', column: 'B', count: 1 },
  ], outPath)
  // Asserted through t() so the check holds in either language, and so what it pins is
  // the message a user actually sees. These warnings used to be English-only while
  // Chinese is the default, and a regex on the English text could not notice.
  assert.ok(result.warnings.some((warning) => warning.message === t('公式 {cell} 引用了 {sheet} 中被删除的列', { cell: 'Sheet1!C2', sheet: 'Sheet1' })))
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('B2').formula, '#REF!*2') // old C2, reference into deleted B became #REF!
  assert.equal(sheet.getCell('C2').formula, 'B2*2')  // old D2, reference shifted C -> B
  assert.equal(sheet.getCell('D2').value, null)
})

test('deleteRows turns references into deleted rows into #REF!', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('D2').value = { formula: 'B2-C2' }
    sheet.getCell('D3').value = { formula: 'B3-C3' }
    sheet.getCell('E2').value = { formula: 'D2+D3' }
  })
  const outPath = join(join(path, '..'), 'ref.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'deleteRows', sheet: 'Sheet1', row: 3, count: 1 },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('E2').formula, 'D2+#REF!')
})

test('renameSheet updates references across the workbook', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet1 = workbook.addWorksheet('Sheet1')
    sheet1.getCell('B2').value = 1
    const sheet2 = workbook.addWorksheet('Sheet2')
    sheet2.getCell('E2').value = { formula: 'Sheet1!B2*2' }
  })
  const cells = await readAfter(path, [{ op: 'renameSheet', oldName: 'Sheet1', newName: 'Data' }])
  assert.equal(cells['Sheet2!E2'], '=Data!B2*2')
  assert.ok(!Object.keys(cells).some((id) => id.startsWith('Sheet1!')))
  assert.ok(Object.keys(cells).some((id) => id.startsWith('Data!')))
})

test('renameSheet does not corrupt a sheet whose name starts with the old name', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('A')
    const aa = workbook.addWorksheet('AA')
    aa.getCell('B1').value = 5
    const other = workbook.addWorksheet('Other')
    other.getCell('C1').value = { formula: 'AA!B1+A!B1' }
  })
  const cells = await readAfter(path, [{ op: 'renameSheet', oldName: 'A', newName: 'Z' }])
  // "AA!B1" must survive; only the standalone "A!B1" ref is renamed to "Z!B1".
  assert.equal(cells['Other!C1'], '=AA!B1+Z!B1')
})

test('addSheet and deleteSheet change the workbook sheet set', async () => {
  const path = await makeWorkbook(formulaFixture())
  const addedPath = join(join(path, '..'), 'added.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'addSheet', name: 'Notes' }], addedPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(addedPath)
  assert.ok(workbook.getWorksheet('Notes'))

  const removedPath = join(join(path, '..'), 'removed.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'deleteSheet', name: 'Sheet1' }], removedPath)
  const after = new ExcelJS.Workbook()
  await after.xlsx.readFile(removedPath)
  assert.equal(after.getWorksheet('Sheet1'), undefined)
})

test('merge and unmerge toggle the merged range', async () => {
  const path = await makeWorkbook(formulaFixture())
  const mergedPath = join(join(path, '..'), 'merged.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'merge', range: 'Sheet1!A1:B2' }], mergedPath)
  const merged = new ExcelJS.Workbook()
  await merged.xlsx.readFile(mergedPath)
  assert.deepEqual(merged.getWorksheet('Sheet1')!.model.merges, ['A1:B2'])

  const unmergedPath = join(join(path, '..'), 'unmerged.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'unmerge', range: 'Sheet1!A1:B2' }], unmergedPath)
  const unmerged = new ExcelJS.Workbook()
  await unmerged.xlsx.readFile(unmergedPath)
  assert.deepEqual(unmerged.getWorksheet('Sheet1')!.model.merges, [])
})

test('clear empties the selected cells', async () => {
  const path = await makeWorkbook(formulaFixture())
  const cells = await readAfter(path, [{ op: 'clear', cells: ['Sheet1!D3', 'Sheet1!B3'] }])
  assert.equal(cells['Sheet1!D3'], undefined)
  assert.equal(cells['Sheet1!B3'], undefined)
  assert.equal(cells['Sheet1!D2'], '=B2-C2')
})

test('copyRange copies values and shifts formulas by the destination offset', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'copied.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'copyRange', source: 'Sheet1!B2:D3', target: 'Sheet1!E2' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('E2').value, 10)
  assert.equal(sheet.getCell('F2').value, 4)
  assert.equal(sheet.getCell('G2').formula, 'E2-F2') // formula shifted +3 columns
  assert.equal(sheet.getCell('G3').formula, 'E3-F3')
})

  test('copyRange accepts a range target of matching size', async () => {
    // From a real benchmark failure. The model planned
    //   ... set C2:C4 to IF formulas ... then copyRange(source="订单!C2:C4", target="订单!B2:B4")
    // and got "invalid target cell: 订单!B2:B4". The strategy was wrong for other reasons —
    // it needed valuesOnly, because copyRange shifts relative references by design — but the
    // tool was narrower than the operation: a range-to-range paste is the natural spelling
    // of "put this block there", and the anchor is the top-left either way.
    const path = await makeWorkbook(formulaFixture())
    const outPath = join(join(path, '..'), 'copied-range.xlsx')
    await applyOperationsToWorkbook(path, [
      { op: 'copyRange', source: 'Sheet1!B2:D3', target: 'Sheet1!E2:G3' },
    ], outPath)
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.readFile(outPath)
    const sheet = workbook.getWorksheet('Sheet1')!
    assert.equal(sheet.getCell('E2').value, 10)
    assert.equal(sheet.getCell('G2').formula, 'E2-F2')
  })

  test('copyRange refuses a range target that cannot hold the source', async () => {
    // The size check is the reason accepting a range is safe. A 3x3 block pasted into a
    // 2x3 target would silently drop a row, and a silent drop is worse than a refusal.
    const path = await makeWorkbook(formulaFixture())
    const outPath = join(join(path, '..'), 'mismatch.xlsx')
    await assert.rejects(
      () => applyOperationsToWorkbook(path, [
        { op: 'copyRange', source: 'Sheet1!B2:D3', target: 'Sheet1!E2:G2' },
      ], outPath),
      /is 1x3 but the source is 2x3/,
    )
  })

  test('copyRange with move clears the source range', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'moved.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'copyRange', source: 'Sheet1!B2:C2', target: 'Sheet1!E2', move: true },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('B2').value, null)
  assert.equal(sheet.getCell('E2').value, 10)
})

test('fillSeries fills numeric and date sequences', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 1
    sheet.getCell('C1').value = new Date(2026, 0, 1)
  })
  const outPath = join(join(path, '..'), 'series.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'fillSeries', start: 'Sheet1!A1', target: 'Sheet1!A1:A5' },
    { op: 'fillSeries', start: 'Sheet1!C1', target: 'Sheet1!C1:C3' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A5').value, 5)
  const third = sheet.getCell('C3').value as Date
  assert.equal(third.getFullYear(), 2026)
  assert.equal(third.getMonth(), 0)
  assert.equal(third.getDate(), 3)
})

test('fillSeries copies a formula start cell with shifted references', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '数量'
    sheet.getCell('A2').value = { formula: 'B2*2' }
    sheet.getCell('B2').value = 3
  })
  const outPath = join(join(path, '..'), 'series-formula.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'fillSeries', start: 'Sheet1!A2', target: 'Sheet1!A2:A3' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A2').formula, 'B2*2')
  assert.equal(sheet.getCell('A3').formula, 'B3*2')
})

test('style applies font, fill, number format, and alignment to a range', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'styled.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'style',
    range: 'Sheet1!A1:B2',
    style: {
      bold: true,
      fontColor: 'FF0000',
      fill: 'FFFF00',
      numberFormat: '#,##0.00',
      hAlign: 'center',
      wrapText: true,
    },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const cell = workbook.getWorksheet('Sheet1')!.getCell('A1')
  assert.equal(cell.font.bold, true)
  assert.equal(cell.font.color.argb, 'FFFF0000')
  assert.equal((cell.fill as { fgColor?: { argb?: string } }).fgColor?.argb, 'FFFFFF00')
  assert.equal(cell.numFmt, '#,##0.00')
  assert.equal(cell.alignment.horizontal, 'center')
  assert.equal(cell.alignment.wrapText, true)
})

test('style supports font size/name and per-side borders', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'bordered.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'style',
    range: 'Sheet1!A1:B2',
    style: {
      fontSize: 14,
      fontName: '微软雅黑',
      border: {
        top: { style: 'thin', color: 'FF0000' },
        bottom: { style: 'double', color: '0000FF' },
      },
    },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const cell = workbook.getWorksheet('Sheet1')!.getCell('A1')
  assert.equal(cell.font.size, 14)
  assert.equal(cell.font.name, '微软雅黑')
  assert.equal(cell.border?.top?.style, 'thin')
  assert.equal((cell.border?.top?.color as { argb?: string }).argb, 'FFFF0000')
  assert.equal(cell.border?.bottom?.style, 'double')
})

test('setColumnWidth, setRowHeight, and freezePanes update sheet layout', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'layout.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'setColumnWidth', sheet: 'Sheet1', column: 'B', width: 24 },
    { op: 'setRowHeight', sheet: 'Sheet1', row: 1, height: 30 },
    { op: 'freezePanes', sheet: 'Sheet1', row: 2, column: 'B' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getColumn('B').width, 24)
  assert.equal(sheet.getRow(1).height, 30)
  assert.equal(sheet.views[0]!.state, 'frozen')
  assert.equal(sheet.views[0]!.ySplit, 1)
})

test('findReplace swaps text across cells and reports the count', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'old name'
    sheet.getCell('A2').value = 'OLD NAME'
    sheet.getCell('A3').value = 'keep'
  })
  const outPath = join(join(path, '..'), 'replaced.xlsx')
  const result = await applyOperationsToWorkbook(path, [
    { op: 'findReplace', find: 'old', replace: 'new', sheet: 'Sheet1', matchCase: false },
  ], outPath)
  assert.equal(result.warnings[0]!.message, t('findReplace 替换了 {count} 处', { count: 2 }))
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A1').value, 'new name')
  assert.equal(sheet.getCell('A2').value, 'new NAME')
  assert.equal(sheet.getCell('A3').value, 'keep')
})

test('duplicateSheet copies values and merges; hideSheet and setTabColor update the sheet', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 1
    sheet.mergeCells('A1:B1')
  })
  const outPath = join(join(path, '..'), 'sheets.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'duplicateSheet', name: 'Sheet1', newName: 'Copy' },
    { op: 'hideSheet', name: 'Copy' },
    { op: 'setTabColor', name: 'Copy', color: '00AA00' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const copy = workbook.getWorksheet('Copy')!
  assert.equal(copy.getCell('A1').value, 1)
  assert.deepEqual(copy.model.merges, ['A1:B1'])
  assert.equal(copy.state, 'hidden')
  assert.equal(copy.properties.tabColor?.argb, 'FF00AA00')
})

test('sortRange sorts by one key descending and keeps the header row in place', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'Name'
    sheet.getCell('B1').value = 'Score'
    sheet.getCell('A2').value = 'Alice'
    sheet.getCell('B2').value = 90
    sheet.getCell('A3').value = 'Bob'
    sheet.getCell('B3').value = 70
    sheet.getCell('A4').value = 'Carol'
    sheet.getCell('B4').value = 80
  })
  const outPath = join(join(path, '..'), 'sorted.xlsx')
  const result = await applyOperationsToWorkbook(path, [
    { op: 'sortRange', range: 'Sheet1!A1:B4', keys: [{ column: 'B', direction: 'desc' }], headerRows: 1 },
  ], outPath)
  assert.ok(result.warnings.some((warning) => warning.message.startsWith('sortRange')))
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A1').value, 'Name')
  assert.equal(sheet.getCell('A2').value, 'Alice')
  assert.equal(sheet.getCell('A3').value, 'Carol')
  assert.equal(sheet.getCell('A4').value, 'Bob')
})

test('dataValidation adds a dropdown list and numeric between rules', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'validated.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'dataValidation', range: 'Sheet1!A2:A4', type: 'list', formula1: '高,中,低', allowBlank: true },
    {
      op: 'dataValidation',
      range: 'Sheet1!B2:B4',
      type: 'whole',
      operator: 'between',
      formula1: '1',
      formula2: '100',
      error: '必须填写 1-100 的整数',
      errorTitle: '输入错误',
    },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A2').dataValidation?.type, 'list')
  assert.deepEqual(sheet.getCell('A2').dataValidation?.formulae, ['"高,中,低"'])
  assert.equal(sheet.getCell('B3').dataValidation?.type, 'whole')
  assert.equal(sheet.getCell('B3').dataValidation?.operator, 'between')
  assert.deepEqual(sheet.getCell('B3').dataValidation?.formulae, [1, 100])
  assert.equal(sheet.getCell('B3').dataValidation?.error, '必须填写 1-100 的整数')
})

test('conditionalFormatting adds a cellIs rule with a red fill', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B2').value = 90
    sheet.getCell('B3').value = 70
    sheet.getCell('B4').value = 80
  })
  const outPath = join(join(path, '..'), 'cf.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'conditionalFormatting',
    range: 'Sheet1!B2:B4',
    rules: [{
      type: 'cellIs',
      operator: 'greaterThan',
      formula: 80,
      style: { fill: 'FF0000', bold: true, fontColor: 'FFFFFF' },
    }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const cf = (sheet as unknown as { conditionalFormattings?: Array<{ ref: string; rules: Array<{ type: string; operator: string; style?: { fill?: { bgColor?: { argb?: string } } } }> }> }).conditionalFormattings
  const entry = cf?.[0]
  assert.ok(entry, 'conditional formatting missing')
  assert.equal(entry!.ref, 'B2:B4')
  assert.equal(entry!.rules[0]!.type, 'cellIs')
  assert.equal(entry!.rules[0]!.operator, 'greaterThan')
  assert.equal(entry!.rules[0]!.style?.fill?.bgColor?.argb, 'FFFF0000')
})

test('conditionalFormatting supports dataBar, containsText, and top10 rules', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B2').value = 90
    sheet.getCell('B3').value = 70
    sheet.getCell('B4').value = 80
    sheet.getCell('A2').value = '正常'
    sheet.getCell('A3').value = '异常'
    sheet.getCell('A4').value = '正常'
  })
  const outPath = join(join(path, '..'), 'cf-rich.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'conditionalFormatting',
    range: 'Sheet1!B2:B4',
    rules: [
      { type: 'dataBar', color: '63BE7B' },
      { type: 'top10', rank: 2 },
    ],
  }, {
    op: 'conditionalFormatting',
    range: 'Sheet1!A2:A4',
    rules: [{ type: 'containsText', text: '异常', style: { fill: 'FF0000' } }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const cf = (sheet as unknown as { conditionalFormattings: Array<{ rules: Array<{ type: string }> }> }).conditionalFormattings
  const ruleTypes = cf.flatMap((entry) => entry.rules.map((rule) => rule.type))
  assert.ok(ruleTypes.includes('dataBar'))
  assert.ok(ruleTypes.includes('top10'))
  assert.ok(ruleTypes.includes('containsText'))
})

test('conditionalFormatting supports duplicate, blank, error, average, and timePeriod rules', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A2').value = 'x'
    sheet.getCell('A3').value = 'x'
    sheet.getCell('B2').value = 1
    sheet.getCell('B3').value = 2
  })
  const outPath = join(join(path, '..'), 'cf-more.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'conditionalFormatting',
    range: 'Sheet1!A2:A4',
    rules: [
      { type: 'duplicateValues', style: { fill: 'FFEB84' } },
      { type: 'blanks', style: { fill: 'F8696B' } },
      { type: 'errors', style: { fill: 'FF0000' } },
    ],
  }, {
    op: 'conditionalFormatting',
    range: 'Sheet1!B2:B4',
    rules: [
      { type: 'aboveAverage' },
      { type: 'timePeriod', timePeriod: 'today' },
      { type: 'notContainsText', text: 'x' },
    ],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const cf = (sheet as unknown as { conditionalFormattings: Array<{ rules: Array<{ type: string; formulae?: string[] }> }> }).conditionalFormattings
  const types = cf.flatMap((entry) => entry.rules.map((rule) => rule.type))
  assert.ok(types.includes('aboveAverage'))
  assert.ok(types.includes('timePeriod'))
  const formulae = cf.flatMap((entry) => entry.rules.flatMap((rule) => rule.formulae ?? []))
  assert.ok(formulae.some((formula) => formula.includes('ISBLANK')))
  assert.ok(formulae.some((formula) => formula.includes('ISERROR')))
  assert.ok(formulae.some((formula) => formula.includes('COUNTIF') && formula.includes('>1')))
  assert.ok(formulae.some((formula) => formula.includes('SEARCH("x"')))
})

test('fuzzyMatch writes typed numbers instead of text', async () => {
  const path = await makeWorkbook((workbook) => {
    const source = workbook.addWorksheet('订单')
    source.getCell('A2').value = 'Widget'
    const target = workbook.addWorksheet('价目表')
    target.getCell('A2').value = 'Widget'
    target.getCell('B2').value = 25.5
  })
  const outPath = join(join(path, '..'), 'fuzzy-typed.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'fuzzyMatch', source: '订单!A2:A2', sourceKey: 'A',
    target: '价目表!A2:B2', targetKey: 'A', valueColumn: 'B', outputColumn: 'C', threshold: 0.6,
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const value = workbook.getWorksheet('订单')!.getCell('C2').value
  assert.equal(value, 25.5)
  assert.equal(typeof value, 'number')
})

test('addChart normalizes reversed ranges and parses formatted numbers', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A2').value = 'b'
    sheet.getCell('A3').value = 'a'
    sheet.getCell('B2').value = '1,234'
    sheet.getCell('B3').value = '¥500'
  })
  const outPath = join(join(path, '..'), 'chart-reversed.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addChart', categories: 'Sheet1!A3:A2', values: 'Sheet1!B3:B2',
  }], outPath)
  const chart = await readZipEntry(outPath, 'xl/charts/chart1.xml')
  assert.match(chart, /<c:f>Sheet1!\$A\$2:\$A\$3<\/c:f>/)
  assert.match(chart, /<c:v>1234<\/c:v>/)
  assert.match(chart, /<c:v>500<\/c:v>/)
})

test('autoFilter rejects criteria outside the range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B1').value = 'name'
    sheet.getCell('B2').value = 'x'
  })
  await assert.rejects(
    applyOperationsToWorkbook(path, [{
      op: 'autoFilter', range: 'Sheet1!B1:B2',
      criteria: [{ column: 'A', value: 'x' }],
    }], join(join(path, '..'), 'bad-filter.xlsx')),
    /outside range/,
  )
})

test('setCellProtection unlocks input cells and hides formulas for protected templates', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'name'
    sheet.getCell('B1').value = 'total'
    sheet.getCell('A2').value = 'x'
    sheet.getCell('B2').value = { formula: 'A2&"!"', result: 'x!' }
  })
  const outPath = join(join(path, '..'), 'protected.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'setCellProtection', range: 'Sheet1!A2:A2', locked: false },
    { op: 'setCellProtection', range: 'Sheet1!B2:B2', locked: true, hidden: true },
    { op: 'protectSheet', sheet: 'Sheet1' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A2').protection.locked, false)
  assert.equal(sheet.getCell('B2').protection.locked, true)
  assert.equal(sheet.getCell('B2').protection.hidden, true)
})

test('pivot builds a row-by-column cross-tab', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('销售')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '渠道'
    sheet.getCell('C1').value = '金额'
    ;[['华东', '线上', 10], ['华东', '线下', 20], ['华南', '线上', 5], ['华南', '线下', 7]].forEach((row, index) => {
      row.forEach((value, col) => { sheet.getCell(index + 2, col + 1).value = value })
    })
  })
  const outPath = join(join(path, '..'), 'pivot-crosstab.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'pivot', source: '销售!A1:C5', rowField: 'A', columnField: 'B', valueField: 'C',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const output = workbook.getWorksheet('销售透视')!
  assert.equal(output.getCell('A2').value, '华东')
  assert.equal(output.getCell('B1').value, '线上 - 求和:金额')
  assert.equal(output.getCell('C1').value, '线下 - 求和:金额')
  assert.equal(output.getCell('B2').value, 10)
  assert.equal(output.getCell('C2').value, 20)
  assert.equal(output.getCell('B3').value, 5)
  const table = await readZipEntry(outPath, 'xl/pivotTables/pivotTable1.xml')
  assert.match(table, /<colFields count="1"><field x="1"\/><\/colFields>/)
  assert.match(table, /<colItems count="2"><i><x v="0"\/><\/i><i><x v="1"\/><\/i><\/colItems>/)
  assert.match(table, /rowGrandTotals="0" colGrandTotals="0"/)
})

test('pivot applies a page field filter', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('销售')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('C1').value = '年份'
    ;[['华东', 10, '2024'], ['华东', 20, '2025'], ['华南', 5, '2024']].forEach((row, index) => {
      row.forEach((value, col) => { sheet.getCell(index + 2, col + 1).value = value })
    })
  })
  const outPath = join(join(path, '..'), 'pivot-page.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'pivot', source: '销售!A1:C4', rowField: 'A', valueField: 'B',
    pageField: 'C', pageItem: '2025',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const output = workbook.getWorksheet('销售透视')!
  assert.equal(output.getCell('B2').value, 20)
  assert.equal(output.getCell('A3').value, null)
  const table = await readZipEntry(outPath, 'xl/pivotTables/pivotTable1.xml')
  assert.match(table, /<pageFields count="1"><pageField fld="2" item="1"\/><\/pageFields>/)
})

test('pivot combines a column field with multiple measures', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('销售')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '渠道'
    sheet.getCell('C1').value = '金额'
    sheet.getCell('D1').value = '数量'
    ;[['华东', '线上', 10, 2], ['华东', '线下', 20, 3], ['华南', '线上', 5, 1]].forEach((row, index) => {
      row.forEach((value, col) => { sheet.getCell(index + 2, col + 1).value = value })
    })
  })
  const outPath = join(join(path, '..'), 'pivot-cross-multi.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'pivot', source: '销售!A1:D4', rowField: 'A', columnField: 'B',
    valueField: 'C', valueFields: [{ column: 'D' }],
  }], outPath)
  const table = await readZipEntry(outPath, 'xl/pivotTables/pivotTable1.xml')
  assert.match(table, /<colFields count="1"><field x="1"\/><\/colFields>/)
  assert.equal((table.match(/<dataField /g) ?? []).length, 2)
})

test('pivot supports multiple measures', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('C1').value = '数量'
    ;[['华东', 10, 2], ['华南', 20, 3], ['华东', 5, 1]].forEach((row, index) => {
      row.forEach((value, col) => { sheet.getCell(index + 2, col + 1).value = value })
    })
  })
  const outPath = join(join(path, '..'), 'pivot-multi.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'pivot', source: '订单!A1:C4', rowField: 'A', valueField: 'B',
    valueFields: [{ column: 'C', aggregate: 'sum' }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const output = workbook.getWorksheet('订单透视')!
  assert.equal(output.getCell('B1').value, '求和:金额')
  assert.equal(output.getCell('C1').value, '求和:数量')
  assert.equal(output.getCell('B2').value, 15)
  assert.equal(output.getCell('C2').value, 3)
  const table = await readZipEntry(outPath, 'xl/pivotTables/pivotTable1.xml')
  assert.equal((table.match(/<dataField /g) ?? []).length, 2)
  assert.match(table, /<colFields count="1"><field x="-2"\/><\/colFields>/)
  const cache = await readZipEntry(outPath, 'xl/pivotCache/pivotCacheDefinition1.xml')
  assert.match(cache, /<cacheFields count="3">/)
})

test('pivot creates a native pivot table with cache parts and aggregated cells', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '金额'
    ;[['华东', 10], ['华南', 20], ['华东', 5], ['华北', 7]].forEach(([label, amount], index) => {
      sheet.getCell(`A${index + 2}`).value = label
      sheet.getCell(`B${index + 2}`).value = amount
    })
  })
  const outPath = join(join(path, '..'), 'pivot.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'pivot', source: '订单!A1:B5', rowField: 'A', valueField: 'B', aggregate: 'sum',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const output = workbook.getWorksheet('订单透视')!
  assert.equal(output.getCell('A1').value, '地区')
  assert.equal(output.getCell('A2').value, '华东')
  assert.equal(output.getCell('B2').value, 15)
  assert.equal(output.getCell('A3').value, '华南')
  assert.equal(output.getCell('B3').value, 20)
  const cache = await readZipEntry(outPath, 'xl/pivotCache/pivotCacheDefinition1.xml')
  assert.match(cache, /<worksheetSource ref="A1:B5" sheet="订单"\/>/)
  assert.match(cache, /<s v="华东"\/>/)
  const table = await readZipEntry(outPath, 'xl/pivotTables/pivotTable1.xml')
  assert.match(table, /<location ref="A1:B4"/)
  assert.match(table, /<dataField name="金额" fld="1" baseField="0"/)
  assert.match(table, /<item x="0"\/>/)
  assert.match(table, /<i t="grand"><x\/><\/i>/)
  const records = await readZipEntry(outPath, 'xl/pivotCache/pivotCacheRecords1.xml')
  assert.match(records, /<r><x v="0"\/><n v="10"\/><\/r>/)
  assert.match(records, /<r><x v="0"\/><n v="5"\/><\/r>/)
  const tableRels = await readZipEntry(outPath, 'xl/pivotTables/_rels/pivotTable1.xml.rels')
  assert.match(tableRels, /pivotCacheDefinition1\.xml/)
  const book = await readZipEntry(outPath, 'xl/workbook.xml')
  assert.match(book, /<pivotCaches><pivotCache cacheId="1" r:id="rId\d+"\/><\/pivotCaches>/)
  const sheetRels = await readZipEntry(outPath, 'xl/worksheets/_rels/sheet2.xml.rels')
  assert.match(sheetRels, /pivotTable1\.xml/)
  const { validateStructure } = await import('../src/package-check.ts')
  assert.deepEqual(validateStructure(await readFile(outPath)), [], 'the pivot package must stay structurally valid')
})

test('addChart reuses an existing drawing and keeps drawing before legacyDrawing', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'k'
    sheet.getCell('A2').value = 'v'
    sheet.getCell('B1').value = 1
    sheet.getCell('B2').value = 2
  })
  const outPath = join(join(path, '..'), 'chart-comment.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'insertImage', cell: 'Sheet1!D1', base64: TINY_PNG },
    { op: 'addChart', categories: 'Sheet1!A1:A2', values: 'Sheet1!B1:B2', anchor: 'Sheet1!F1' },
    { op: 'addComment', cell: 'Sheet1!A1', text: 'note' },
  ], outPath)
  const sheetXml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.equal((sheetXml.match(/<drawing\b/g) ?? []).length, 1)
  assert.equal((sheetXml.match(/<legacyDrawing\b/g) ?? []).length, 1)
  assert.ok(sheetXml.indexOf('<drawing') < sheetXml.indexOf('<legacyDrawing'), 'drawing must precede legacyDrawing')
  const rels = await readZipEntry(outPath, 'xl/worksheets/_rels/sheet1.xml.rels')
  assert.equal((rels.match(/\/drawing"/g) ?? []).length, 1, 'the image drawing must not be orphaned')
  const drawing = await readZipEntry(outPath, 'xl/drawings/drawing1.xml')
  assert.match(drawing, /<xdr:pic>/, 'the original image survived')
  assert.match(drawing, /<c:chart/, 'the chart was appended to the same drawing')
})

test('parseRange rejects out-of-bounds rows and normalizes reversed ranges', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'one'
    sheet.getCell('A2').value = 'two'
  })
  await assert.rejects(
    applyOperationsToWorkbook(path, [{ op: 'style', range: 'Sheet1!A1048577', style: { bold: true } }], join(join(path, '..'), 'bad-row.xlsx')),
    /row must be 1\.\.1048576/,
  )
  const outPath = join(join(path, '..'), 'reversed.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'clearRange', range: 'Sheet1!A2:A1', mode: 'contents' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  assert.equal(workbook.getWorksheet('Sheet1')!.getCell('A1').value, null)
  assert.equal(workbook.getWorksheet('Sheet1')!.getCell('A2').value, null)
})

test('addTable rejects duplicate headers and table names', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'Name'
    sheet.getCell('B1').value = 'Name'
    sheet.getCell('A2').value = 1
    sheet.getCell('B2').value = 2
  })
  await assert.rejects(
    applyOperationsToWorkbook(path, [{ op: 'addTable', range: 'Sheet1!A1:B2', name: 'T' }], join(join(path, '..'), 'dup-header.xlsx')),
    /unique column header names/,
  )
  const second = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'Name'
    sheet.getCell('B1').value = 'Amount'
    sheet.getCell('A2').value = 1
    sheet.getCell('B2').value = 2
  })
  await assert.rejects(
    applyOperationsToWorkbook(second, [
      { op: 'addTable', range: 'Sheet1!A1:B2', name: 'T' },
      { op: 'addTable', range: 'Sheet1!A1:B2', name: 'T' },
    ], join(join(second, '..'), 'dup-name.xlsx')),
    /already exists/,
  )
})

test('insertImage rejects non-positive dimensions', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1').getCell('A1').value = 'x'
  })
  await assert.rejects(
    applyOperationsToWorkbook(path, [
      { op: 'insertImage', cell: 'Sheet1!B2', base64: TINY_PNG, width: -10, height: -20 },
    ], join(join(path, '..'), 'bad-image.xlsx')),
    /width must be a positive number/,
  )
})

test('multiple autoFilter criteria on one column merge into one filterColumn', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '金额'
    ;[5, 50, 500].forEach((value, index) => { sheet.getCell(index + 2, 1).value = value })
  })
  const outPath = join(join(path, '..'), 'two-criteria.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'autoFilter', range: 'Sheet1!A1:A4',
    criteria: [
      { column: 'A', operator: 'gt', value: '10' },
      { column: 'A', operator: 'lt', value: '100' },
    ],
  }], outPath)
  const sheetXml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.equal((sheetXml.match(/<filterColumn\b/g) ?? []).length, 1)
  assert.match(sheetXml, /<customFilters and="1">/)
  assert.equal((sheetXml.match(/<customFilter\b/g) ?? []).length, 2)
})

test('addComment appends to an existing comments part instead of creating a second one', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'old'
    sheet.getCell('A1').note = 'original note'
  })
  const outPath = join(join(path, '..'), 'append-comment.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'addComment', cell: 'Sheet1!B2', text: 'new note' },
  ], outPath)
  const files = unzipSync(new Uint8Array(await readFile(outPath)))
  const commentParts = Object.keys(files).filter((name) => /^xl\/comments\d+\.xml$/.test(name))
  assert.equal(commentParts.length, 1)
  const comments = strFromU8(files[commentParts[0]!]!)
  assert.match(comments, /original note/)
  assert.match(comments, /new note/)
  const rels = strFromU8(files['xl/worksheets/_rels/sheet1.xml.rels']!)
  assert.equal((rels.match(/relationships\/comments"/g) ?? []).length, 1)
  const sheetXml = strFromU8(files['xl/worksheets/sheet1.xml']!)
  assert.equal((sheetXml.match(/<legacyDrawing\b/g) ?? []).length, 1)
  const vmlParts = Object.keys(files).filter((name) => /^xl\/drawings\/vmlDrawing\d+\.vml$/.test(name))
  assert.equal(vmlParts.length, 1)
})

test('user text containing quotes stays a valid Excel formula string', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'a"b'
  })
  const outPath = join(join(path, '..'), 'escaped-formulas.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'conditionalFormatting', range: 'Sheet1!A1:A3', rules: [{ type: 'containsText', text: 'a"b' }] },
    { op: 'dataValidation', range: 'Sheet1!B1', type: 'list', formula1: 'He said "Hi",OK' },
    { op: 'setHyperlink', cell: 'Sheet1!C1', location: 'Sheet1!A1', text: 'go"now' },
  ], outPath)
  const sheetXml = (await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')).replaceAll('&quot;', '"')
  assert.match(sheetXml, /SEARCH\("a""b",A1\)/)
  assert.match(sheetXml, /"He said ""Hi"",OK"/)
  assert.match(sheetXml, /HYPERLINK\("#Sheet1!A1","go""now"\)/)
})

test('deriveColumn writes live formulas for a whole derived column', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '编号'
    sheet.getCell('B1').value = '地区'
    sheet.getCell('C1').value = '日期'
    sheet.getCell('A2').value = 1
    sheet.getCell('B2').value = '华东'
    sheet.getCell('C2').value = new Date(2025, 0, 15)
    sheet.getCell('A3').value = 2
    sheet.getCell('B3').value = '华南'
    sheet.getCell('C3').value = new Date(2025, 4, 20)
  })
  const outPath = join(join(path, '..'), 'derive.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'deriveColumn', range: '订单!A1:C3', column: 'D',
    kind: 'yearMonth', sourceColumn: 'C', header: '年月',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('订单')!
  assert.equal(sheet.getCell('D1').value, '年月')
  assert.deepEqual(sheet.getCell('D2').value, { formula: 'TEXT(C2,"yyyy-mm")' })
  assert.deepEqual(sheet.getCell('D3').value, { formula: 'TEXT(C3,"yyyy-mm")' })
})

test('deriveColumn buckets values and concatenates columns', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '省'
    sheet.getCell('B1').value = '市'
    sheet.getCell('C1').value = '金额'
    sheet.getCell('A2').value = '江苏'
    sheet.getCell('B2').value = '南京'
    sheet.getCell('C2').value = 8000
    sheet.getCell('A3').value = '广东'
    sheet.getCell('B3').value = '深圳'
    sheet.getCell('C3').value = 60000
  })
  const outPath = join(join(path, '..'), 'derive-more.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'deriveColumn', range: '订单!A1:C3', column: 'D', kind: 'concat', sourceColumns: ['A', 'B'], separator: '-' },
    { op: 'deriveColumn', range: '订单!A1:C3', column: 'E', kind: 'bucket', sourceColumn: 'C',
      buckets: ['10000', '50000'], labels: ['小额', '中额', '大额'] },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('订单')!
  assert.deepEqual(sheet.getCell('D2').value, { formula: 'A2&"-"&B2' })
  assert.deepEqual(sheet.getCell('E2').value, { formula: 'IF(C2<10000,"小额",IF(C2<50000,"中额","大额"))' })
  assert.deepEqual(sheet.getCell('E3').value, { formula: 'IF(C3<10000,"小额",IF(C3<50000,"中额","大额"))' })
})

test('lookupApprox fills rule-table values with interval matches', async () => {
  const path = await makeWorkbook((workbook) => {
    const orders = workbook.addWorksheet('订单')
    orders.getCell('A1').value = '编号'
    orders.getCell('B1').value = '金额'
    ;[1, 5000, 20000].forEach((value, index) => {
      orders.getCell(index + 2, 1).value = value
      orders.getCell(index + 2, 2).value = index === 0 ? 0 : value
    })
    const rules = workbook.addWorksheet('规则')
    rules.getCell('A1').value = '下界'
    rules.getCell('B1').value = '提成'
    ;[['0', 0.01], ['10000', 0.03], ['50000', 0.05]].forEach((row, index) => {
      rules.getCell(index + 2, 1).value = row[0] as string
      rules.getCell(index + 2, 2).value = row[1] as number
    })
  })
  const outPath = join(join(path, '..'), 'lookup.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'lookupApprox', source: '订单!A1:B4', keyColumn: 'B',
    table: '规则!A1:B4', valueColumns: ['B'], outputColumns: ['C'], writeMode: 'value',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const orders = workbook.getWorksheet('订单')!
  assert.equal(orders.getCell('C2').value, 0.01)
  assert.equal(orders.getCell('C3').value, 0.01)
  assert.equal(orders.getCell('C4').value, 0.03)
})

test('addChart emits area, scatter, doughnut and stacked charts', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'X'
    sheet.getCell('B1').value = 'Y'
    ;[[1, 10], [2, 20], [3, 15]].forEach((row, index) => {
      sheet.getCell(index + 2, 1).value = row[0]
      sheet.getCell(index + 2, 2).value = row[1]
    })
  })
  const outPath = join(join(path, '..'), 'chart-types.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'addChart', categories: 'Sheet1!A2:A4', values: 'Sheet1!B2:B4', type: 'area', grouping: 'stacked', anchor: 'Sheet1!D2' },
    { op: 'addChart', categories: 'Sheet1!A2:A4', values: 'Sheet1!B2:B4', type: 'scatter', anchor: 'Sheet1!D20' },
    { op: 'addChart', categories: 'Sheet1!A2:A4', values: 'Sheet1!B2:B4', type: 'doughnut', anchor: 'Sheet1!D38' },
    { op: 'addChart', categories: 'Sheet1!A2:A4', values: 'Sheet1!B2:B4', type: 'column', grouping: 'percentStacked', anchor: 'Sheet1!D56' },
  ], outPath)
  const files = unzipSync(new Uint8Array(await readFile(outPath)))
  const charts = Object.keys(files).filter((name) => /^xl\/charts\/chart\d+\.xml$/.test(name))
    .sort().map((name) => strFromU8(files[name]!))
  assert.equal(charts.length, 4)
  assert.match(charts[0]!, /<c:areaChart><c:grouping val="stacked"\/>/)
  assert.match(charts[1]!, /<c:scatterChart><c:scatterStyle val="lineMarker"\/>/)
  assert.match(charts[1]!, /<c:xVal><c:numRef>/)
  assert.equal((charts[1]!.match(/<c:valAx\b/g) ?? []).length, 2)
  assert.match(charts[2]!, /<c:doughnutChart>/)
  assert.match(charts[2]!, /<c:holeSize val="50"\/>/)
  assert.match(charts[3]!, /<c:barChart><c:barDir val="col"\/><c:grouping val="percentStacked"\/>/)
})

test('addChart supports multiple series, a legend and axis titles', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '月份'
    sheet.getCell('B1').value = '收入'
    sheet.getCell('C1').value = '成本'
    ;[['1月', 100, 60], ['2月', 120, 70]].forEach((row, index) => {
      row.forEach((value, col) => { sheet.getCell(index + 2, col + 1).value = value })
    })
  })
  const outPath = join(join(path, '..'), 'chart-multi.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addChart', categories: 'Sheet1!A2:A3', values: 'Sheet1!B2:B3',
    series: [{ values: 'Sheet1!C2:C3' }], type: 'line',
    xAxisTitle: '月份', yAxisTitle: '金额',
  }], outPath)
  const chart = await readZipEntry(outPath, 'xl/charts/chart1.xml')
  assert.equal((chart.match(/<c:ser>/g) ?? []).length, 2)
  assert.match(chart, /<c:idx val="0"\/><c:order val="0"\/>/)
  assert.match(chart, /<c:idx val="1"\/><c:order val="1"\/>/)
  assert.match(chart, /<c:v>收入<\/c:v>/)
  assert.match(chart, /<c:v>成本<\/c:v>/)
  assert.match(chart, /<c:legend><c:legendPos val="r"\/><\/c:legend>/)
  assert.match(chart, /<a:t>月份<\/a:t>/)
  assert.match(chart, /<a:t>金额<\/a:t>/)
})

test('addChart writes chart and drawing parts without Excel', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '金额'
    ;[['华东', 12], ['华南', 18], ['华北', 9]].forEach(([label, amount], index) => {
      sheet.getCell(`A${index + 2}`).value = label
      sheet.getCell(`B${index + 2}`).value = amount
    })
  })
  const outPath = join(join(path, '..'), 'chart.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addChart', categories: 'Sheet1!A2:A4', values: 'Sheet1!B2:B4',
    type: 'column', title: '地区金额', anchor: 'Sheet1!D2',
  }], outPath)
  const chart = await readZipEntry(outPath, 'xl/charts/chart1.xml')
  assert.match(chart, /<c:barChart>/)
  assert.match(chart, /<c:barDir val="col"\/>/)
  assert.match(chart, /<c:f>Sheet1!\$A\$2:\$A\$4<\/c:f>/)
  assert.match(chart, /<c:f>Sheet1!\$B\$2:\$B\$4<\/c:f>/)
  assert.match(chart, /<a:t>地区金额<\/a:t>/)
  assert.match(chart, /<c:pt idx="1"><c:v>18<\/c:v><\/c:pt>/)
  const drawing = await readZipEntry(outPath, 'xl/drawings/drawing1.xml')
  assert.match(drawing, /<xdr:col>3<\/xdr:col>/)
  assert.match(drawing, /<xdr:row>1<\/xdr:row>/)
  const rels = await readZipEntry(outPath, 'xl/drawings/_rels/drawing1.xml.rels')
  assert.match(rels, /Type="[^"]*\/chart" Target="\.\.\/charts\/chart1\.xml"/)
  const sheetXml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.match(sheetXml, /<drawing r:id="rId/)
  const sheetRels = await readZipEntry(outPath, 'xl/worksheets/_rels/sheet1.xml.rels')
  assert.match(sheetRels, /Type="[^"]*\/drawing" Target="\.\.\/drawings\/drawing1\.xml"/)
})

test('autoFilter with criteria hides rows and saves the filter in xlsx XML', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '金额'
    ;[500, 1500, 2000, 800].forEach((value, index) => { sheet.getCell(`A${index + 2}`).value = value })
  })
  const outPath = join(join(path, '..'), 'filter-criteria.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'autoFilter', range: 'Sheet1!A1:A5',
    criteria: [{ column: 'A', operator: 'gt', value: '1000' }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getRow(2).hidden, true)
  assert.equal(sheet.getRow(3).hidden, false)
  assert.equal(sheet.getRow(4).hidden, false)
  assert.equal(sheet.getRow(5).hidden, true)
  const xml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.match(xml, /<filterColumn colId="0"><customFilters><customFilter operator="greaterThan" val="1000"\/><\/customFilters><\/filterColumn>/)
})

test('autoFilter contains criteria are saved as selected filter values', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '地区'
    ;['华东', '华南', '华东一区', '华北'].forEach((value, index) => { sheet.getCell(`A${index + 2}`).value = value })
  })
  const outPath = join(join(path, '..'), 'filter-contains.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'autoFilter', range: 'Sheet1!A1:A5',
    criteria: [{ column: 'A', operator: 'contains', value: '华东' }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getRow(2).hidden, false)
  assert.equal(sheet.getRow(3).hidden, true)
  assert.equal(sheet.getRow(4).hidden, false)
  const xml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.match(xml, /<filter val="华东"\/>/)
  assert.match(xml, /<filter val="华东一区"\/>/)
  assert.doesNotMatch(xml, /<filter val="华南"\/>/)
})

test('findReplace supports whole-cell, regex and range-restricted matching', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '华东'
    sheet.getCell('A2').value = '华东一区'
    sheet.getCell('A3').value = 'A-100'
    sheet.getCell('B1').value = '华东'
  })
  const outPath = join(join(path, '..'), 'find-options.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'findReplace', find: '华东', replace: 'EA', wholeCell: true, sheet: 'Sheet1' },
    { op: 'findReplace', find: '^A-(\\d+)$', replace: 'X$1', regex: true, range: 'Sheet1!A3:A3' },
  ], outPath)
  const cells = await readWorkbookCells(await readFile(outPath))
  assert.equal(cells['Sheet1!A1'], 'EA')
  assert.equal(cells['Sheet1!A2'], '华东一区', 'substring should not match with wholeCell')
  assert.equal(cells['Sheet1!B1'], 'EA', 'the first op targets the whole sheet')
  assert.equal(cells['Sheet1!A3'], 'X100')
})

test('dataValidation can remove a range and keeps INDIRECT formulas unquoted', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    for (let row = 1; row <= 3; row += 1) sheet.getCell(`A${row}`).dataValidation = { type: 'list', formulae: ['"a,b"'] }
  })
  const outPath = join(join(path, '..'), 'dv-options.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'dataValidation', range: 'Sheet1!A2:A3', type: 'list', formula1: 'unused', remove: true },
    { op: 'dataValidation', range: 'Sheet1!A1', type: 'list', formula1: 'INDIRECT("省份!A2:A10")' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const validations = (sheet as unknown as { dataValidations: { model: Record<string, { formulae?: string[] }> } }).dataValidations.model
  assert.deepEqual(Object.keys(validations), ['A1'])
  assert.equal(validations['A1']!.formulae?.[0], 'INDIRECT("省份!A2:A10")')
})

test('merge with groupColumn combines consecutive equal values only', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    ;['销售', '销售', '销售', '技术', '技术', '销售'].forEach((value, index) => {
      sheet.getCell(`A${index + 1}`).value = value
    })
  })
  const outPath = join(join(path, '..'), 'merge-runs.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'merge', range: 'Sheet1!A1:A6', groupColumn: 'A',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.deepEqual(sheet.model.merges.sort(), ['A1:A3', 'A4:A5'])
})

test('normalizeText toNumber converts pasted numeric text without touching labels', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '１,２３４'
    sheet.getCell('A2').value = '¥ 2,500'
    sheet.getCell('A3').value = '(1,234)'
    sheet.getCell('A4').value = '12.5%'
    sheet.getCell('A5').value = '订单 123'
    sheet.getCell('A6').value = '=1+1'
  })
  const outPath = join(join(path, '..'), 'numeric-text.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'normalizeText', range: 'Sheet1!A1:A6', toNumber: true,
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A1').value, 1234)
  assert.equal(sheet.getCell('A2').value, 2500)
  assert.equal(sheet.getCell('A3').value, -1234)
  assert.equal(sheet.getCell('A4').value, 0.125)
  assert.equal(sheet.getCell('A4').numFmt, '0.00%')
  assert.equal(sheet.getCell('A5').value, '订单 123')
  assert.equal(sheet.getCell('A6').value, '=1+1', 'formula text must not be turned into a number')
})

test('date criteria compare as timestamps, and empty text does not match zero', async () => {
  const { matchesCriterion } = await import('../src/op/filters.ts')
  const date = new Date('2024-06-01T00:00:00.000Z')
  assert.equal(matchesCriterion(date, 'gte', '2024-05-01'), true)
  assert.equal(matchesCriterion(date, 'lt', '2024-07-01'), true)
  assert.equal(matchesCriterion(0, 'eq', ''), false)
  assert.equal(matchesCriterion('', 'eq', ''), true)
})

test('aggregateReport keeps date groups as real dates so SUMIFS can match', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('销售')
    sheet.getCell('A1').value = '日期'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('A2').value = new Date('2024-01-01T00:00:00.000Z')
    sheet.getCell('B2').value = 12
  })
  const outPath = join(join(path, '..'), 'aggregate-date.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'aggregateReport', source: '销售!A1:B2', groupColumn: 'A',
    metrics: [{ column: 'B', function: 'sum' }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const summary = workbook.getWorksheet('销售-汇总')!
  const value = summary.getCell('A2').value
  assert.ok(value instanceof Date, `expected a Date group label, got ${JSON.stringify(value)}`)
  assert.equal(value.toISOString(), '2024-01-01T00:00:00.000Z')
})

test('copyRange keeps a date a date instead of writing quoted text', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = new Date('2024-01-15T08:30:00.000Z')
  })
  const outPath = join(join(path, '..'), 'date-copy.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'copyRange', source: 'Sheet1!A1', target: 'Sheet1!A2',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const value = workbook.getWorksheet('Sheet1')!.getCell('A2').value
  assert.ok(value instanceof Date, `expected a Date, got ${JSON.stringify(value)}`)
  assert.equal(value.toISOString(), '2024-01-15T08:30:00.000Z')
})

test('deleting a range collapses a whole-range reference to one #REF!', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = { formula: 'SUM(A5:A6)', result: 0 }
  })
  const cells = await readAfter(path, [{ op: 'deleteRows', sheet: 'Sheet1', row: 5, count: 2 }], 'deleted-ref.xlsx')
  assert.equal(cells['Sheet1!A1'], '=SUM(#REF!)')
})

test('row insertion keeps the cached result next to a shifted formula', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A2').value = 20
    sheet.getCell('B2').value = { formula: 'A2*2', result: 40 }
  })
  const outPath = join(join(path, '..'), 'cached.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'insertRows', sheet: 'Sheet1', row: 1, count: 1 }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const value = workbook.getWorksheet('Sheet1')!.getCell('B3').value as { formula?: string; result?: number }
  assert.equal(value.formula, 'A3*2')
  assert.equal(value.result, 40, 'the cached result was lost, so valuesOnly pastes will copy the formula')
})

test('deleting rows moves merges, conditional formatting, filters and validations with them', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B4').value = 'header'
    sheet.mergeCells('B4:C4')
    sheet.addConditionalFormatting({ ref: 'B4:D6', rules: [{ type: 'expression', formulae: ['ISBLANK(B4)'] }] })
    sheet.autoFilter = { from: 'B4', to: 'D6' }
    for (let row = 4; row <= 6; row += 1) {
      sheet.getCell(`B${row}`).dataValidation = { type: 'list', formulae: ['"a,b"'] }
    }
  })
  const outPath = join(join(path, '..'), 'ranges-shifted.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'deleteRows', sheet: 'Sheet1', row: 2, count: 1 }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const model = sheet.model as unknown as {
    merges?: string[]
    conditionalFormattings?: Array<{ ref?: string }>
    dataValidations?: Record<string, unknown>
  }
  assert.deepEqual(model.merges, ['B3:C3'])
  assert.deepEqual(model.conditionalFormattings?.map((entry) => entry.ref), ['B3:D5'])
  assert.deepEqual(Object.keys(model.dataValidations ?? {}).sort(), ['B3', 'B4', 'B5'])
  const filter = sheet.autoFilter as unknown
  const filterText = typeof filter === 'string'
    ? filter
    : `${(filter as { from?: string }).from}:${(filter as { to?: string }).to}`
  assert.equal(filterText, 'B3:D5', JSON.stringify(filter))
})

test('conditional format expressions use the range anchor, not A1', async () => {
  // Excel evaluates cfRule formulae relative to the top-left cell of sqref.
  // A1 placeholders made a rule on C5:C5 decide from A5's unrelated value.
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A5').value = 'different'
    sheet.getCell('C5').value = 'x'
  })
  const outPath = join(join(path, '..'), 'cf-anchor.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'conditionalFormatting',
    range: 'Sheet1!C5:C7',
    rules: [
      { type: 'blanks', style: { fill: 'F8696B' } },
      { type: 'duplicateValues', style: { fill: 'FFEB84' } },
      { type: 'containsText', text: 'x', style: { fill: 'FFFF00' } },
    ],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const cf = (sheet as unknown as { conditionalFormattings: Array<{ rules: Array<{ formulae?: string[] }> }> }).conditionalFormattings
  const formulae = cf.flatMap((entry) => entry.rules.flatMap((rule) => rule.formulae ?? []))
  assert.ok(formulae.some((formula) => formula === 'ISBLANK(C5)'), formulae.join('|'))
  assert.ok(formulae.some((formula) => /COUNTIF\(\$C\$5:\$C\$7,C5\)/.test(formula)), formulae.join('|'))
  assert.ok(formulae.some((formula) => /SEARCH\("x",C5\)/.test(formula)), formulae.join('|'))
  assert.ok(!formulae.some((formula) => /(?:^|[^A-Z])A1(?:[^0-9]|$)/.test(formula)), formulae.join('|'))
})

test('autoFilter adds filter dropdowns to the header range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'Name'
    sheet.getCell('B1').value = 'Score'
    sheet.getCell('A2').value = 'Alice'
    sheet.getCell('B2').value = 90
  })
  const outPath = join(join(path, '..'), 'filtered.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'autoFilter', range: 'Sheet1!A1:B2' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const filter = workbook.getWorksheet('Sheet1')!.autoFilter
  assert.equal(filter, 'A1:B2')
})

test('addTable registers a structured table with striped rows', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'Name'
    sheet.getCell('B1').value = 'Score'
    sheet.getCell('A2').value = 'Alice'
    sheet.getCell('B2').value = 90
    sheet.getCell('A3').value = 'Bob'
    sheet.getCell('B3').value = 70
  })
  const outPath = join(join(path, '..'), 'table.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addTable',
    name: 'SalesTable',
    range: 'Sheet1!A1:B3',
    showRowStripes: true,
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const tables = Object.values(workbook.getWorksheet('Sheet1')!.tables) as Array<{
    name: string
    model: { tableRef: string }
  }>
  assert.equal(tables.length, 1)
  assert.equal(tables[0]!.name, 'SalesTable')
  assert.equal(tables[0]!.model.tableRef, 'A1:B3')
})

test('subtotal inserts per-group summary rows and a grand total', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '类别'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('A2').value = 'A'
    sheet.getCell('B2').value = 10
    sheet.getCell('A3').value = 'A'
    sheet.getCell('B3').value = 20
    sheet.getCell('A4').value = 'B'
    sheet.getCell('B4').value = 5
    sheet.getCell('A5').value = 'B'
    sheet.getCell('B5').value = 15
  })
  const outPath = join(join(path, '..'), 'subtotal.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'subtotal',
    sheet: 'Sheet1',
    range: 'Sheet1!A1:B5',
    groupColumn: 'A',
    summaryColumns: [{ column: 'B', function: 'sum' }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A4').value, 'A 汇总')
  assert.equal(sheet.getCell('B4').formula, 'SUBTOTAL(9,B2:B3)')
  assert.equal(sheet.getCell('A7').value, 'B 汇总')
  assert.equal(sheet.getCell('B7').formula, 'SUBTOTAL(9,B5:B6)')
  assert.equal(sheet.getCell('A8').value, '总计')
  assert.equal(sheet.getCell('B8').formula, 'SUBTOTAL(9,B2:B7)')
  assert.equal(sheet.getCell('B4').font.bold, true)
})

test('subtotal shifts formulas that reference the edited range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '类别'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('A2').value = 'A'
    sheet.getCell('B2').value = 10
    sheet.getCell('A3').value = 'A'
    sheet.getCell('B3').value = 20
    sheet.getCell('A4').value = 'B'
    sheet.getCell('B4').value = 5
    sheet.getCell('A5').value = 'B'
    sheet.getCell('B5').value = 15
    const summary = workbook.addWorksheet('汇总')
    summary.getCell('A1').value = '类别'
    summary.getCell('A2').value = 'A'
    summary.getCell('B2').value = { formula: 'SUMIFS(Sheet1!B2:B5,Sheet1!A2:A5,A2)' }
  })
  const outPath = join(join(path, '..'), 'subtotal-shift.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'subtotal',
    sheet: 'Sheet1',
    range: 'Sheet1!A1:B5',
    groupColumn: 'A',
    summaryColumns: [{ column: 'B', function: 'sum' }],
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  assert.equal(
    workbook.getWorksheet('汇总')!.getCell('B2').formula,
    'SUMIFS(Sheet1!B2:B6,Sheet1!A2:A6,A2)',
  )
})

test('aggregateReport builds a dynamic summary sheet with SUMIFS formulas', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '类别'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('C1').value = '数量'
    sheet.getCell('A2').value = 'A'
    sheet.getCell('B2').value = 10
    sheet.getCell('C2').value = 2
    sheet.getCell('A3').value = 'A'
    sheet.getCell('B3').value = 20
    sheet.getCell('C3').value = 4
    sheet.getCell('A4').value = 'B'
    sheet.getCell('B4').value = 5
    sheet.getCell('C4').value = 1
  })
  const outPath = join(join(path, '..'), 'report-summary.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'aggregateReport',
    source: 'Sheet1!A1:C4',
    groupColumn: 'A',
    metrics: [
      { column: 'B', function: 'sum' },
      { column: 'C', function: 'average' },
    ],
  }], outPath)
  const cells = await readWorkbookCells(await readFile(outPath))
  assert.equal(cells['Sheet1-汇总!A1'], '类别')
  assert.equal(cells['Sheet1-汇总!B1'], '金额 合计')
  assert.equal(cells['Sheet1-汇总!A2'], 'A')
  assert.equal(cells['Sheet1-汇总!B2'], '=SUMIFS(Sheet1!$B$2:$B$4,Sheet1!$A$2:$A$4,A2)')
  assert.equal(cells['Sheet1-汇总!C2'], '=AVERAGEIFS(Sheet1!$C$2:$C$4,Sheet1!$A$2:$A$4,A2)')
  assert.equal(cells['Sheet1-汇总!A4'], '总计')
  assert.equal(cells['Sheet1-汇总!B4'], '=SUM(B2:B3)')
})

test('filterToRange writes rows matching criteria to a target range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '名称'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('A2').value = '苹果'
    sheet.getCell('B2').value = 10
    sheet.getCell('A3').value = '香蕉'
    sheet.getCell('B3').value = 5
    sheet.getCell('A4').value = '苹果'
    sheet.getCell('B4').value = 20
    sheet.getCell('A5').value = '橙子'
    sheet.getCell('B5').value = 8
  })
  const cells = await readAfter(path, [{
    op: 'filterToRange',
    source: 'Sheet1!A1:B5',
    criteria: [{ column: 'A', operator: 'eq', value: '苹果' }],
    target: 'Sheet1!D1',
  }])
  assert.equal(cells['Sheet1!D1'], '名称')
  assert.equal(cells['Sheet1!D2'], '苹果')
  assert.equal(cells['Sheet1!E2'], '10')
  assert.equal(cells['Sheet1!D3'], '苹果')
  assert.equal(cells['Sheet1!E3'], '20')
  assert.equal(cells['Sheet1!D4'], undefined)
})

test('protectSheet and unprotectSheet round-trip through a file', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'protected.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'protectSheet', sheet: 'Sheet1', password: 'secret' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  sheet.unprotect('secret')
  sheet.getCell('A1').value = 1 // still writable after unprotect
  assert.equal(sheet.getCell('A1').value, 1)
})

test('pageSetup sets print area, orientation, and margins', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'page.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'pageSetup',
    sheet: 'Sheet1',
    printArea: 'A1:D10',
    orientation: 'landscape',
    fitToPage: true,
    fitToWidth: 1,
    margins: { top: 0.5, left: 0.3 },
    centerHorizontally: true,
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const pageSetup = workbook.getWorksheet('Sheet1')!.pageSetup
  assert.equal(pageSetup.printArea, 'A1:D10')
  assert.equal(pageSetup.orientation, 'landscape')
  assert.equal(pageSetup.fitToPage, true)
  assert.equal(pageSetup.fitToWidth, 1)
  assert.equal(pageSetup.margins?.top, 0.5)
  assert.equal(pageSetup.horizontalCentered, true)
})

test('definedName registers a named range on the workbook', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'named.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'definedName',
    name: 'SalesRange',
    ref: "Sheet1!$A$1:$D$10",
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const names = workbook.definedNames.model as Array<{ name: string; ranges: string[] }>
  assert.ok(names.some((entry) => entry.name === 'SalesRange' && entry.ranges.some((range) => range.includes('$A$1:$D$10'))))
})

test('importCsv and exportCsv round-trip with typed values and formula-injection guard', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '名称'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('A2').value = '苹果'
    sheet.getCell('B2').value = 100
    sheet.getCell('A3').value = '=注入'
  })
  const dir = join(join(path, '..'))
  const csvPath = join(dir, 'out.csv')
  await applyOperationsToWorkbook(path, [
    { op: 'exportCsv', file: csvPath, sheet: 'Sheet1' },
  ], join(dir, 'exported.xlsx'))
  const csv = await readFile(csvPath, 'utf8')
  assert.ok(csv.includes('名称,金额'))
  assert.ok(csv.includes('苹果,100'))
  assert.ok(csv.includes("'=注入"))

  const importOut = join(dir, 'imported.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'importCsv', file: csvPath, sheet: '导入' },
  ], importOut)
  const cells = await readWorkbookCells(await readFile(importOut))
  assert.equal(cells['导入!A1'], '名称')
  assert.equal(cells['导入!B2'], '100')
})

test('mailMerge expands a template with placeholders per data record', async () => {
  const path = await makeWorkbook((workbook) => {
    const template = workbook.addWorksheet('Sheet1')
    template.getCell('A1').value = '{姓名}'
    template.getCell('B1').value = '你好，{金额} 元'
    const data = workbook.addWorksheet('Sheet2')
    data.getCell('A1').value = '姓名'
    data.getCell('B1').value = '金额'
    data.getCell('A2').value = '张三'
    data.getCell('B2').value = 100
    data.getCell('A3').value = '李四'
    data.getCell('B3').value = 200
  })
  const cells = await readAfter(path, [{
    op: 'mailMerge',
    template: 'Sheet1!A1:B1',
    data: 'Sheet2!A1:B3',
    outputSheet: '通知',
  }])
  assert.equal(cells['通知!A1'], '张三')
  assert.equal(cells['通知!B1'], '你好，100 元')
  assert.equal(cells['通知!A2'], '李四')
  assert.equal(cells['通知!B2'], '你好，200 元')
})

test('operateWorkbookFile returns post-operation validation and flags broken patterns', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'edited.xlsx')
  const result = await operateWorkbookFile(path, [
    { op: 'set', cells: { 'Sheet1!D4': '=B4-C3' } },
  ], outPath)
  assert.equal(result.outputPath, outPath)
  assert.ok(result.validation.anomalies.some((anomaly) => anomaly.kind === 'reference-offset' && anomaly.cell === 'Sheet1!D4'))
})

test('operateWorkbookFile writes a patch log and rollback restores the original cells', async () => {
  const path = await makeWorkbook(formulaFixture())
  const outPath = join(join(path, '..'), 'undo-edit.xlsx')
  const result = await operateWorkbookFile(path, [
    { op: 'set', cells: { 'Sheet1!D4': '=B4-C3' } },
    { op: 'style', range: 'Sheet1!A1:B2', style: { bold: true } },
  ], outPath)
  assert.ok(result.patchLog.endsWith('.patch.json'))
  const before = await readWorkbookCells(await readFile(path))
  await rollbackPatchLog(outPath, await readPatchLog(result.patchLog), outPath)
  const restored = await readWorkbookCells(await readFile(outPath))
  assert.deepEqual(restored, before)
})

test('shiftFormulaReferences moves relative rows only when gated by the threshold', () => {
  assert.equal(shiftFormulaReferences('=B2-C2', 'Sheet1', 'Sheet1', { rowDelta: 1, rowThreshold: 3 }), '=B2-C2')
  assert.equal(shiftFormulaReferences('=B3-C3', 'Sheet1', 'Sheet1', { rowDelta: 1, rowThreshold: 3 }), '=B4-C4')
  // Cross-sheet reference stays; same-sheet reference shifts.
  assert.equal(shiftFormulaReferences('=Sheet2!B3-C3', 'Sheet1', 'Sheet1', { rowDelta: 1, rowThreshold: 3 }), '=Sheet2!B3-C4')
})

function cleaningFixture(): (workbook: ExcelJS.Workbook) => void {
  return (workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '名称'
    sheet.getCell('B1').value = '数量'
    sheet.getCell('C1').value = '备注'
    sheet.getCell('A2').value = '苹果'
    sheet.getCell('B2').value = 10
    sheet.getCell('A3').value = '苹果'
    sheet.getCell('B3').value = 10
    sheet.getCell('A4').value = '香蕉'
    sheet.getCell('B4').value = 5
    sheet.getCell('A5').value = '  橘子 '
    sheet.getCell('B5').value = 8
    sheet.getCell('A7').value = '梨'
    sheet.getCell('B7').value = 3
    sheet.getCell('A8').value = 'SKU-01'
    sheet.getCell('A9').value = 'SKU-02'
  }
}

test('dedupeRows removes duplicate rows and keeps first or last occurrence', async () => {
  const path = await makeWorkbook(cleaningFixture())
  const first = await readAfter(path, [{ op: 'dedupeRows', sheet: 'Sheet1', keep: 'first' }])
  assert.equal(first['Sheet1!A2'], '苹果')
  assert.equal(first['Sheet1!A3'], '香蕉')
  const firstApples = Object.keys(first).filter((id) => /^Sheet1!A\d+$/.test(id) && first[id] === '苹果').length
  assert.equal(firstApples, 1)
  const last = await readAfter(path, [{ op: 'dedupeRows', sheet: 'Sheet1', keep: 'last' }])
  assert.equal(last['Sheet1!A2'], '苹果')
  assert.equal(last['Sheet1!A3'], '香蕉')
  const lastApples = Object.keys(last).filter((id) => /^Sheet1!A\d+$/.test(id) && last[id] === '苹果').length
  assert.equal(lastApples, 1)
})

test('dedupeRows can key on specific columns only', async () => {
  const path = await makeWorkbook(cleaningFixture())
  const cells = await readAfter(path, [{ op: 'dedupeRows', sheet: 'Sheet1', columns: ['A'] }])
  const names = Object.keys(cells).filter((id) => /^Sheet1!A\d+$/.test(id)).map((id) => cells[id])
  assert.deepEqual(names, ['名称', '苹果', '香蕉', '  橘子 ', '梨', 'SKU-01', 'SKU-02'])
})

test('fillMissing fills blanks with a fixed value or forward from above', async () => {
  const path = await makeWorkbook(cleaningFixture())
  const fixed = await readAfter(path, [{ op: 'fillMissing', range: 'Sheet1!A2:B9', mode: 'value', value: '无' }])
  assert.equal(fixed['Sheet1!A6'], '无')
  assert.equal(fixed['Sheet1!B6'], '无')
  const forward = await readAfter(path, [{ op: 'fillMissing', range: 'Sheet1!A2:B9', mode: 'forward' }])
  assert.equal(forward['Sheet1!A6'], '  橘子 ')
  assert.equal(forward['Sheet1!B6'], '8')
})

test('removeEmptyRows deletes fully empty rows inside the range', async () => {
  const path = await makeWorkbook(cleaningFixture())
  const cells = await readAfter(path, [{ op: 'removeEmptyRows', range: 'Sheet1!A2:B9' }])
  assert.equal(cells['Sheet1!A6'], '梨')
  assert.equal(cells['Sheet1!A7'], 'SKU-01')
})

test('removeEmptyColumns deletes fully empty columns inside the range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '名称'
    sheet.getCell('B1').value = '数量'
    sheet.getCell('A2').value = '苹果'
    sheet.getCell('B2').value = 10
  })
  const outPath = join(join(path, '..'), 'no-empty-col.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'removeEmptyColumns', range: 'Sheet1!A1:C9' }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(await readFile(outPath))
  assert.equal(workbook.getWorksheet('Sheet1')!.columnCount, 2)
})

test('trimText and changeCase normalize text cells', async () => {
  const path = await makeWorkbook(cleaningFixture())
  const trimmed = await readAfter(path, [{ op: 'trimText', range: 'Sheet1!A2:A9' }])
  assert.equal(trimmed['Sheet1!A5'], '橘子')
  const upper = await readAfter(path, [{ op: 'changeCase', range: 'Sheet1!A2:A9', case: 'upper' }])
  assert.equal(upper['Sheet1!A2'], '苹果')
  const proper = await readAfter(path, [{
    op: 'set',
    cells: { 'Sheet1!A5': 'orange juice' },
  }, { op: 'changeCase', range: 'Sheet1!A5:A5', case: 'proper' }])
  assert.equal(proper['Sheet1!A5'], 'Orange Juice')
})

test('normalizeText converts fullwidth characters and collapses whitespace', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'ＡＢＣ　１２３'
    sheet.getCell('A2').value = '  a   b  '
    sheet.getCell('A3').value = '正常文本'
  })
  const cells = await readAfter(path, [{ op: 'normalizeText', range: 'Sheet1!A1:A3' }])
  assert.equal(cells['Sheet1!A1'], 'ABC 123')
  assert.equal(cells['Sheet1!A2'], 'a b')
  assert.equal(cells['Sheet1!A3'], '正常文本')
})

test('splitColumn splits text into new columns and shifts existing columns right', async () => {
  const path = await makeWorkbook(cleaningFixture())
  const cells = await readAfter(path, [{
    op: 'splitColumn',
    sheet: 'Sheet1',
    column: 'A',
    delimiter: '-',
    startRow: 8,
    endRow: 9,
  }])
  assert.equal(cells['Sheet1!A8'], 'SKU')
  assert.equal(cells['Sheet1!B8'], '01')
  assert.equal(cells['Sheet1!A9'], 'SKU')
  assert.equal(cells['Sheet1!B9'], '02')
  assert.equal(cells['Sheet1!C2'], '10')
})

test('splitColumn supports fixed-width splitting', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '310101199001011234'
    sheet.getCell('A2').value = '110108198507154321'
  })
  const cells = await readAfter(path, [{
    op: 'splitColumn',
    sheet: 'Sheet1',
    column: 'A',
    widths: [6, 8, 4],
    startRow: 1,
  }])
  assert.equal(cells['Sheet1!A1'], '310101')
  assert.equal(cells['Sheet1!B1'], '19900101')
  assert.equal(cells['Sheet1!C1'], '1234')
  assert.equal(cells['Sheet1!A2'], '110108')
  assert.equal(cells['Sheet1!B2'], '19850715')
  assert.equal(cells['Sheet1!C2'], '4321')
})

test('splitColumn fixed width keeps overflow text as a trailing column', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'ABCDEFG'
  })
  const cells = await readAfter(path, [{
    op: 'splitColumn',
    sheet: 'Sheet1',
    column: 'A',
    widths: [2, 2],
    startRow: 1,
  }])
  assert.equal(cells['Sheet1!A1'], 'AB')
  assert.equal(cells['Sheet1!B1'], 'CD')
  assert.equal(cells['Sheet1!C1'], 'EFG', 'text past the last width must not be dropped')
})

test('splitColumn rejects ambiguous or missing split modes', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'split-bad.xlsx')
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'splitColumn', sheet: 'Sheet1', column: 'A', startRow: 1,
    }], outPath),
    /requires delimiter or widths/,
  )
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'splitColumn', sheet: 'Sheet1', column: 'A', delimiter: '-', widths: [2], startRow: 1,
    }], outPath),
    /not both/,
  )
})

test('highlightRows fills whole rows that match all criteria', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '产品'
    sheet.getCell('B1').value = '金额'
    sheet.getCell('A2').value = '苹果'
    sheet.getCell('B2').value = 10
    sheet.getCell('A3').value = '香蕉'
    sheet.getCell('B3').value = 20
    sheet.getCell('A4').value = '苹果'
    sheet.getCell('B4').value = 30
  })
  const outPath = join(join(path, '..'), 'highlight.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'highlightRows',
    sheet: 'Sheet1',
    range: 'Sheet1!A1:B4',
    criteria: [{ column: 'A', operator: 'eq', value: '苹果' }],
    style: { fill: 'FF00FF' },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(await readFile(outPath))
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A2').fill.fgColor?.argb?.toUpperCase().endsWith('FF00FF'), true)
  assert.equal(sheet.getCell('B4').fill.fgColor?.argb?.toUpperCase().endsWith('FF00FF'), true)
  assert.notEqual(sheet.getCell('A3').fill?.type, 'pattern')
})

test('fuzzyMatch matches source keys to target keys by similarity and writes values back', async () => {
  const path = await makeWorkbook((workbook) => {
    const source = workbook.addWorksheet('订单')
    source.getCell('A1').value = '名称'
    source.getCell('B1').value = '数量'
    source.getCell('A2').value = '苹果'
    source.getCell('B2').value = 10
    source.getCell('A3').value = '苹 果'
    source.getCell('B3').value = 5
    source.getCell('A4').value = '香蕉'
    source.getCell('B4').value = 8
    source.getCell('A5').value = '橙子'
    source.getCell('B5').value = 3
    const target = workbook.addWorksheet('价目表')
    target.getCell('A1').value = '名称'
    target.getCell('B1').value = '编码'
    target.getCell('A2').value = '苹果'
    target.getCell('B2').value = 'P01'
    target.getCell('A3').value = '香蕉'
    target.getCell('B3').value = 'P02'
    target.getCell('A4').value = '梨'
    target.getCell('B4').value = 'P03'
  })
  const cells = await readAfter(path, [{
    op: 'fuzzyMatch',
    source: '订单!A2:B5',
    sourceKey: 'A',
    target: '价目表!A2:B4',
    targetKey: 'A',
    valueColumn: 'B',
    outputColumn: 'C',
    threshold: 0.6,
    scoreColumn: 'D',
  }])
  assert.equal(cells['订单!C2'], 'P01')
  assert.equal(cells['订单!C3'], 'P01')
  assert.equal(cells['订单!C4'], 'P02')
  assert.equal(cells['订单!C5'], undefined)
  assert.ok(Number(cells['订单!D2']) >= 0.9)
})

test('hideRows hides and shows a range, surviving the save round-trip', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    for (let row = 1; row <= 4; row++) sheet.getCell(`A${row}`).value = row
  })
  const outPath = join(join(path, '..'), 'hidden.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'hideRows', sheet: 'Sheet1', from: 2, to: 3 }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getRow(2).hidden, true)
  assert.equal(sheet.getRow(3).hidden, true)
  assert.equal(sheet.getRow(4).hidden, false)
  await applyOperationsToWorkbook(outPath, [{ op: 'hideRows', sheet: 'Sheet1', from: 2, to: 3, hidden: false }], join(join(path, '..'), 'shown.xlsx'))
  const shown = new ExcelJS.Workbook()
  await shown.xlsx.readFile(join(join(path, '..'), 'shown.xlsx'))
  assert.equal(shown.getWorksheet('Sheet1')!.getRow(2).hidden, false)
})

test('hideRows keeps empty rows hidden across the round-trip', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'head'
    sheet.getCell('A5').value = 'tail'
  })
  const cells = await readAfter(path, [{ op: 'hideRows', sheet: 'Sheet1', from: 2, to: 4 }], 'empty-hidden.xlsx')
  assert.equal(cells['Sheet1!A5'], 'tail')
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(join(join(path, '..'), 'empty-hidden.xlsx'))
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getRow(2).hidden, true)
  assert.equal(sheet.getRow(3).hidden, true)
  assert.equal(sheet.getRow(4).hidden, true)
})

test('hideColumns hides and shows columns', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'a'
    sheet.getCell('B1').value = 'b'
    sheet.getCell('C1').value = 'c'
    sheet.getCell('D1').value = 'd'
  })
  const outPath = join(join(path, '..'), 'cols.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'hideColumns', sheet: 'Sheet1', columns: ['B', 'D'] }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getColumn('B').hidden, true)
  assert.equal(sheet.getColumn('D').hidden, true)
  assert.equal(sheet.getColumn('C').hidden, false)
})

test('groupRows sets outline levels and collapses; groupColumns groups columns', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    for (let row = 1; row <= 5; row++) sheet.getCell(`A${row}`).value = row
    sheet.getCell('B1').value = 'b1'
    sheet.getCell('C1').value = 'c1'
  })
  const outPath = join(join(path, '..'), 'grouped.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'groupRows', sheet: 'Sheet1', start: 3, end: 4, collapse: true },
    { op: 'groupColumns', sheet: 'Sheet1', from: 'B', to: 'C' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getRow(3).outlineLevel, 1)
  assert.equal(sheet.getRow(4).outlineLevel, 1)
  assert.equal(sheet.getRow(3).hidden, true)
  assert.equal(sheet.getRow(5).outlineLevel, 0)
  assert.equal(sheet.getColumn('B').outlineLevel, 1)
  assert.equal(sheet.getColumn('C').outlineLevel, 1)
  assert.ok((sheet.properties.outlineLevelRow ?? 0) >= 1)
  assert.ok((sheet.properties.outlineLevelCol ?? 0) >= 1)
})

test('autoFitColumnWidths sizes columns from content with CJK counted double', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'id'
    sheet.getCell('A2').value = 12345678901
    sheet.getCell('B1').value = '名称'
    sheet.getCell('B2').value = '苹果手机'
  })
  const outPath = join(join(path, '..'), 'fitted.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'autoFitColumnWidths', sheet: 'Sheet1' }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  // "12345678901" = 11 chars + padding.
  assert.equal(sheet.getColumn('A').width, 13)
  // "苹果手机" = 8 display columns + padding.
  assert.equal(sheet.getColumn('B').width, 10)
})

test('unfreezePanes clears a frozen view', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.views = [{ state: 'frozen', xSplit: 0, ySplit: 1, topLeftCell: 'A2' }]
    sheet.getCell('A1').value = 'head'
  })
  const outPath = join(join(path, '..'), 'unfrozen.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'unfreezePanes', sheet: 'Sheet1' }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const views = workbook.getWorksheet('Sheet1')!.views
  assert.ok(!Array.isArray(views) || !views.some((view: any) => view.state === 'frozen'))
})

test('copyRange valuesOnly pastes cached formula results instead of formulas', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B2').value = 10
    sheet.getCell('C2').value = 4
    // Real .xlsx files carry cached formula results alongside the formula.
    sheet.getCell('D2').value = { formula: 'B2-C2', result: 6 }
    sheet.getCell('D3').value = { formula: 'B2*C2', result: 40 }
  })
  const cells = await readAfter(path, [{
    op: 'copyRange',
    source: 'Sheet1!D2:D3',
    target: 'Sheet1!F2',
    valuesOnly: true,
  }])
  assert.equal(cells['Sheet1!F2'], '6')
  assert.equal(cells['Sheet1!F3'], '40')
})

test('transpose copies a range transposed and shifts relative references', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'x'
    sheet.getCell('B1').value = 'y'
    sheet.getCell('A2').value = 1
    sheet.getCell('B2').value = { formula: 'A2*10' }
  })
  const cells = await readAfter(path, [{
    op: 'transpose',
    source: 'Sheet1!A1:B2',
    target: 'Sheet1!D1',
  }])
  // Transpose swaps rows and columns: B1 lands at D2, A2 at E1.
  assert.equal(cells['Sheet1!D1'], 'x')
  assert.equal(cells['Sheet1!E1'], '1')
  assert.equal(cells['Sheet1!D2'], 'y')
  // B2 -> E2 shifts its relative reference by +3 columns: A2 becomes D2.
  assert.equal(cells['Sheet1!E2'], '=D2*10')
})

test('clearRange contents keeps styles while formats keeps values', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'keep'
    sheet.getCell('A1').font = { bold: true }
    sheet.getCell('B1').value = 'drop'
    sheet.getCell('B1').font = { bold: true }
  })
  const cells = await readAfter(path, [
    { op: 'clearRange', range: 'Sheet1!A1:A1', mode: 'formats' },
    { op: 'clearRange', range: 'Sheet1!B1:B1', mode: 'contents' },
  ])
  assert.equal(cells['Sheet1!A1'], 'keep')
  assert.equal(cells['Sheet1!B1'], undefined)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(join(join(path, '..'), 'out.xlsx'))
  const sheet = workbook.getWorksheet('Sheet1')!
  // formats: value kept, style reset.
  assert.notEqual(sheet.getCell('A1').font?.bold, true)
  // contents: value gone, style untouched.
  assert.equal(sheet.getCell('B1').font?.bold, true)
})

test('copyRange onto an overlapping range copies the original values (no read-after-write corruption)', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('S')
    sheet.getCell('A1').value = 1
    sheet.getCell('A2').value = 2
    sheet.getCell('A3').value = 3
  })
  // Copy A1:A3 down onto A3:A5: A3 is both source (3) and dest (1). Without a
  // source snapshot the dest reads the already-overwritten A3.
  const cells = await readAfter(path, [{ op: 'copyRange', source: 'S!A1:A3', target: 'S!A3' }])
  assert.equal(cells['S!A3'], '1')
  assert.equal(cells['S!A4'], '2')
  assert.equal(cells['S!A5'], '3')
})

test('joinSheets copies multiple lookup columns back by exact key match', async () => {
  const path = await makeWorkbook((workbook) => {
    const orders = workbook.addWorksheet('订单')
    orders.getCell('A1').value = '客户'
    orders.getCell('B1').value = '金额'
    orders.getCell('A2').value = '北京公司'
    orders.getCell('B2').value = 100
    orders.getCell('A3').value = '上海公司'
    orders.getCell('B3').value = 200
    orders.getCell('A4').value = '广州公司'
    orders.getCell('B4').value = 50
    const crm = workbook.addWorksheet('CRM')
    crm.getCell('A1').value = '公司'
    crm.getCell('B1').value = '负责人'
    crm.getCell('C1').value = '电话'
    crm.getCell('A2').value = '上海公司'
    crm.getCell('B2').value = '李四'
    crm.getCell('C2').value = '13900000000'
    crm.getCell('A3').value = '北京公司'
    crm.getCell('B3').value = '张三'
    crm.getCell('C3').value = '13811112222'
  })
  const cells = await readAfter(path, [{
    op: 'joinSheets',
    source: '订单!A1:B4',
    sourceKey: 'A',
    lookup: 'CRM!A1:C3',
    lookupKey: 'A',
    valueColumns: ['B', 'C'],
    outputColumns: ['C', 'D'],
    missValue: '未匹配',
  }])
  assert.equal(cells['订单!C2'], '张三')
  assert.equal(cells['订单!D2'], '13811112222')
  assert.equal(cells['订单!C3'], '李四')
  assert.equal(cells['订单!C4'], '未匹配')
  assert.equal(cells['订单!D4'], '未匹配')
})

test('crosstab builds a live two-dimension summary with totals', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('数据')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '季度'
    sheet.getCell('C1').value = '销售额'
    const rows: Array<[string, string, number]> = [
      ['华东', 'Q1', 100],
      ['华北', 'Q1', 80],
      ['华东', 'Q2', 120],
      ['华南', 'Q2', 60],
    ]
    rows.forEach(([region, quarter, amount], i) => {
      sheet.getCell(`A${2 + i}`).value = region
      sheet.getCell(`B${2 + i}`).value = quarter
      sheet.getCell(`C${2 + i}`).value = amount
    })
  })
  const outPath = join(join(path, '..'), 'crosstab.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'crosstab',
    source: '数据!A1:C5',
    rowColumn: 'A',
    columnColumn: 'B',
    metric: { column: 'C', function: 'sum' },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const output = workbook.getWorksheet('数据-交叉表')!
  assert.equal(output.getCell('A1').value, '地区\\季度')
  assert.equal(output.getCell('B1').value, 'Q1')
  assert.equal(output.getCell('C1').value, 'Q2')
  assert.deepEqual([output.getCell('A2').value, output.getCell('A3').value, output.getCell('A4').value], ['华东', '华北', '华南'])
  assert.match(String(output.getCell('B2').formula ?? ''), /SUMIFS/)
  assert.match(String(output.getCell('C2').formula ?? ''), /SUMIFS/)
  assert.equal(output.getCell('A5').value, '总计')
  assert.match(String(output.getCell('D5').formula ?? ''), /SUM\(/)
})

test('crosstab count ignores the metric column to keep criteria pairs even', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('数据')
    sheet.getCell('A1').value = '地区'
    sheet.getCell('B1').value = '季度'
    sheet.getCell('C1').value = '金额'
    const rows: Array<[string, string, number]> = [['华东', 'Q1', 100], ['华东', 'Q2', 120], ['华北', 'Q1', 80]]
    rows.forEach(([a, b, c], i) => {
      sheet.getCell(`A${2 + i}`).value = a
      sheet.getCell(`B${2 + i}`).value = b
      sheet.getCell(`C${2 + i}`).value = c
    })
  })
  const outPath = join(join(path, '..'), 'crosstab-count.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'crosstab',
    source: '数据!A1:C4',
    rowColumn: 'A',
    columnColumn: 'B',
    metric: { column: 'C', function: 'count' },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const output = workbook.getWorksheet('数据-交叉表')!
  // COUNTIFS must reference only the two criteria ranges (no leading sum range).
  assert.match(String(output.getCell('B2').formula ?? ''), /^COUNTIFS\(/)
  assert.doesNotMatch(String(output.getCell('B2').formula ?? ''), /C\$?:?C.*COUNTIFS/)
})

test('setHyperlink writes external and internal links that survive saving', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    workbook.addWorksheet('明细')
    sheet.getCell('A1').value = 'old'
  })
  const outPath = join(join(path, '..'), 'links.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'setHyperlink', cell: 'Sheet1!A1', url: 'https://example.com', text: '官网' },
    { op: 'setHyperlink', cell: 'Sheet1!B1', location: '明细!A1', text: '跳转明细' },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  const external = sheet.getCell('A1').value as any
  assert.equal(external.text, '官网')
  assert.equal(external.hyperlink, 'https://example.com')
  const internal = sheet.getCell('B1').value as any
  assert.equal(internal.formula, 'HYPERLINK("#\'明细\'!A1","跳转明细")')
})

test('printTitles repeats header rows on every printed page', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'head'
  })
  const outPath = join(join(path, '..'), 'titles.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'printTitles', sheet: 'Sheet1', rows: '1:1', columns: 'A:A' }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const pageSetup = workbook.getWorksheet('Sheet1')!.pageSetup as any
  assert.equal(pageSetup.printTitlesRow, '1:1')
  assert.equal(pageSetup.printTitlesColumn, 'A:A')
})

test('style strikeThrough and textRotation persist after saving', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'done'
  })
  const outPath = join(join(path, '..'), 'styled.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'style',
    range: 'Sheet1!A1:A1',
    style: { strikeThrough: true, textRotation: 45, shrinkToFit: true, indent: 1 },
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const cell = workbook.getWorksheet('Sheet1')!.getCell('A1')
  assert.equal(cell.font?.strike, true)
  assert.equal(cell.alignment?.textRotation, 45)
  assert.equal(cell.alignment?.shrinkToFit, true)
})

test('copyStyle paints formatting from one cell onto a target range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'model'
    sheet.getCell('A1').font = { bold: true, color: { argb: 'FFFF0000' } }
    sheet.getCell('A1').numFmt = '#,##0.00'
    sheet.getCell('B1').value = 'plain'
    sheet.getCell('B2').value = 'plain'
  })
  const outPath = join(join(path, '..'), 'painted.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'copyStyle', source: 'Sheet1!A1', target: 'Sheet1!B1:B2' }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('B1').font?.bold, true)
  assert.equal(sheet.getCell('B2').font?.bold, true)
  assert.equal(sheet.getCell('B2').numFmt, '#,##0.00')
  // Values are untouched by the format painter.
  assert.equal(sheet.getCell('B1').value, 'plain')
})

test('freezeFormulas replaces formulas with cached results', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 10
    sheet.getCell('A2').value = 4
    sheet.getCell('A3').value = { formula: 'A1+A2', result: 14 }
  })
  const cells = await readAfter(path, [{ op: 'freezeFormulas', range: 'Sheet1!A1:A3' }])
  assert.equal(cells['Sheet1!A3'], '14')
})

test('uniqueValues extracts distinct values in first-seen order', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '地区'
    const rows = ['华东', '华北', '华东', '华南', '华北', '华东']
    rows.forEach((value, i) => { sheet.getCell(`A${2 + i}`).value = value })
  })
  const cells = await readAfter(path, [{
    op: 'uniqueValues',
    source: 'Sheet1!A1:A7',
    target: 'Sheet1!C1',
    includeHeader: true,
  }])
  assert.equal(cells['Sheet1!C1'], '地区')
  assert.equal(cells['Sheet1!C2'], '华东')
  assert.equal(cells['Sheet1!C3'], '华北')
  assert.equal(cells['Sheet1!C4'], '华南')
  assert.equal(cells['Sheet1!C5'], undefined)
})

test('unmergeAll removes every merged range on the sheet', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'x'
    sheet.mergeCells('A1:B2')
    sheet.mergeCells('D1:E1')
  })
  const outPath = join(join(path, '..'), 'unmerged.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'unmergeAll', sheet: 'Sheet1' }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const sheet = workbook.getWorksheet('Sheet1')!
  assert.equal((sheet.model.merges ?? []).length, 0)
})

test('setZoom and showGridLines update the sheet view and persist', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'view.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'setZoom', sheet: 'Sheet1', zoom: 85 },
    { op: 'showGridLines', sheet: 'Sheet1', visible: false },
  ], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const view: any = workbook.getWorksheet('Sheet1')!.views[0]
  assert.equal(view.zoomScale, 85)
  assert.equal(view.showGridLines, false)
})

test('setZoom keeps frozen panes when patching the view', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.views = [{ state: 'frozen', xSplit: 0, ySplit: 1, topLeftCell: 'A2' }]
    sheet.getCell('A1').value = 'head'
  })
  const outPath = join(join(path, '..'), 'zoom-frozen.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'setZoom', sheet: 'Sheet1', zoom: 120 }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const view: any = workbook.getWorksheet('Sheet1')!.views[0]
  assert.equal(view.state, 'frozen')
  assert.equal(view.zoomScale, 120)
})

test('headerFooter writes page header and footer that survive saving', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'hf.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'headerFooter',
    sheet: 'Sheet1',
    oddHeader: '&L公司&C月报',
    oddFooter: '第 &P 页 / 共 &N 页',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const hf: any = workbook.getWorksheet('Sheet1')!.headerFooter
  assert.equal(hf.oddHeader, '&L公司&C月报')
  assert.equal(hf.oddFooter, '第 &P 页 / 共 &N 页')
})

test('moveSheet reorders tabs by position', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('A')
    workbook.addWorksheet('B')
    workbook.addWorksheet('C')
  })
  const outPath = join(join(path, '..'), 'moved.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'moveSheet', name: 'C', position: 1 }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  assert.deepEqual(workbook.worksheets.map((sheet) => sheet.name), ['C', 'A', 'B'])
})

test('setWorkbookProperties stores metadata and recalc flag', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 1
  })
  const outPath = join(join(path, '..'), 'props.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'setWorkbookProperties',
    creator: '张三',
    title: '月度报表',
    keywords: '报表,月度',
    recalcOnOpen: true,
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  assert.equal(workbook.creator, '张三')
  assert.equal(workbook.title, '月度报表')
  assert.equal(workbook.keywords, '报表,月度')
  // fullCalcOnLoad is written to workbook.xml but exceljs does not parse it
  // back; assert through the raw XML instead.
  const xml = await readZipEntry(outPath, 'xl/workbook.xml')
  assert.match(xml, /fullCalcOnLoad="1"/)
})

test('rankColumn writes live RANK formulas over the metric range', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = '姓名'
    sheet.getCell('B1').value = '分数'
    const rows: Array<[string, number]> = [['甲', 90], ['乙', 70], ['丙', 90]]
    rows.forEach(([name, score], i) => {
      sheet.getCell(`A${2 + i}`).value = name
      sheet.getCell(`B${2 + i}`).value = score
    })
  })
  const cells = await readAfter(path, [{
    op: 'rankColumn',
    range: 'Sheet1!A1:B4',
    metricColumn: 'B',
    outputColumn: 'C',
  }])
  assert.equal(cells['Sheet1!C2'], '=RANK(B2,Sheet1!$B$2:$B$4,0)')
  assert.equal(cells['Sheet1!C4'], '=RANK(B4,Sheet1!$B$2:$B$4,0)')
})

test('rowPageBreaks writes manual breaks and clearPageBreaks removes them', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    for (let row = 1; row <= 5; row++) sheet.getCell(`A${row}`).value = row
  })
  const outPath = join(join(path, '..'), 'breaks.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'rowPageBreaks', sheet: 'Sheet1', rows: [3] }], outPath)
  // ExcelJS writes but does not read back rowBreaks; assert through the XML.
  const xml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.match(xml, /<brk id="2" max="16383" min="0" man="true"\/>/)
  const noBreaksPath = join(join(path, '..'), 'nobreaks.xlsx')
  await applyOperationsToWorkbook(outPath, [{ op: 'clearPageBreaks', sheet: 'Sheet1' }], noBreaksPath)
  const xml2 = await readZipEntry(noBreaksPath, 'xl/worksheets/sheet1.xml')
  assert.doesNotMatch(xml2, /rowBreaks/)
})

test('addComment injects a comment ExcelJS can read back', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('B2').value = 100
  })
  const outPath = join(join(path, '..'), 'commented.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addComment',
    cell: 'Sheet1!B2',
    text: '金额待复核',
    author: '张三',
  }], outPath)
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  const note: any = (workbook.getWorksheet('Sheet1')!.getCell('B2') as any).note
  assert.ok(note, 'comment should survive the round-trip')
  const text = typeof note === 'string' ? note : JSON.stringify(note)
  assert.match(text, /金额待复核/)
})

test('addSparklines injects an x14 extension Excel preserves in the file', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '产品'
    const rows = [[2, 3, 4, 5], [4, 6, 8, 10]]
    rows.forEach((values, i) => {
      values.forEach((value, j) => {
        sheet.getCell(`${String.fromCharCode(66 + j)}${2 + i}`).value = value
      })
    })
  })
  const outPath = join(join(path, '..'), 'sparklines.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addSparklines',
    dataRange: '订单!B2:E3',
    locationRange: '订单!G2:G3',
    type: 'column',
  }], outPath)
  const xml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  assert.match(xml, /sparklineGroups/)
  assert.match(xml, /'订单'!B2:E2/)
  assert.match(xml, /G2/)
  assert.match(xml, /type="column"/)
})

test('addSparklines puts each sparkline at its location row, not the data row', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('B2').value = 1
    sheet.getCell('B3').value = 2
  })
  const outPath = join(join(path, '..'), 'spark-offset.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'addSparklines',
    dataRange: '订单!B2:B3',
    locationRange: '订单!G5:G6',
  }], outPath)
  const xml = await readZipEntry(outPath, 'xl/worksheets/sheet1.xml')
  // sqref must follow the location rows (G5/G6), not the data rows (G2/G3).
  assert.match(xml, /<xm:sqref>G5<\/xm:sqref>/)
  assert.match(xml, /<xm:sqref>G6<\/xm:sqref>/)
})
test('addSparklines rejects mismatched row counts', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'addSparklines',
      dataRange: 'Sheet1!B2:F5',
      locationRange: 'Sheet1!G2:G3',
    }], join(join(path, '..'), 'bad.xlsx')),
    /must match locationRange rows/,
  )
})

test('transpose onto itself transposes correctly (no read-after-write corruption)', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('S')
    sheet.getCell('A1').value = 'a'
    sheet.getCell('A2').value = 'b'
    sheet.getCell('B1').value = 'c'
    sheet.getCell('B2').value = 'd'
  })
  const cells = await readAfter(path, [{ op: 'transpose', source: 'S!A1:B2', target: 'S!A1' }])
  assert.equal(cells['S!A1'], 'a')
  assert.equal(cells['S!A2'], 'c')
  assert.equal(cells['S!B1'], 'b')
  assert.equal(cells['S!B2'], 'd')
})

test('hideRows clamps a huge range to the used rows instead of bloating the file', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('S')
    sheet.getCell('A1').value = 'x'
  })
  const outPath = join(join(path, '..'), 'clamped.xlsx')
  const result = await applyOperationsToWorkbook(path, [
    { op: 'hideRows', sheet: 'S', from: 2, to: 500000 },
  ], outPath)
  assert.ok(result.warnings.some((w) => w.message === t('hideRows 被截断到已用范围（第 {row} 行）', { row: 1 })), 'expected a clamp warning')
  // The used range is a single row; hiding "to the bottom" is a no-op and must
  // not materialize half a million empty rows (which would bloat the file).
  assert.ok((await readFile(outPath)).length < 20000, 'file should stay small')
})

test('freezeFormulas leaves uncached formulas intact instead of erasing them', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('S')
    // A formula with no cached result — exactly what excel_operate writes.
    sheet.getCell('A1').value = { formula: '2+3' }
  })
  const cells = await readAfter(path, [{ op: 'freezeFormulas', range: 'S!A1:A1' }])
  assert.equal(cells['S!A1'], '=2+3', 'uncached formula must survive, not become empty')
})

test('copyRange valuesOnly falls back to the formula when there is no cached result', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('S')
    sheet.getCell('A1').value = { formula: '2+3' }
  })
  const cells = await readAfter(path, [{
    op: 'copyRange', source: 'S!A1:A1', target: 'S!B1', valuesOnly: true,
  }])
  assert.equal(cells['S!B1'], '=2+3', 'valuesOnly must not blank an uncached formula')
})

// 1x1 PNG — the smallest valid payload, enough to prove the media part lands.
const TINY_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

// TINY_PNG's bytes with the IHDR dimensions rewritten, so the header reports a
// non-square size. The IHDR CRC is recomputed to keep the fixture well formed.
function pngWithSize(width: number, height: number): Buffer {
  const bytes = Buffer.from(TINY_PNG, 'base64')
  bytes.writeUInt32BE(width, 16)
  bytes.writeUInt32BE(height, 20)
  bytes.writeUInt32BE(crc32(bytes.subarray(12, 29)) >>> 0, 29)
  return bytes
}

async function workbookParts(path: string): Promise<string[]> {
  return Object.keys(unzipSync(new Uint8Array(await readFile(path)))).sort()
}

test('insertImage embeds an image and the result stays loadable', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'with-image.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'insertImage',
    cell: 'Sheet1!B2',
    base64: `data:image/png;base64,${TINY_PNG}`,
    width: 120,
    height: 80,
  }], outPath)
  const parts = await workbookParts(outPath)
  assert.ok(parts.some((part) => /^xl\/media\/image\d+\.png$/.test(part)), `media part missing: ${parts.join(', ')}`)
  assert.ok(parts.includes('xl/drawings/drawing1.xml'), 'drawing part missing')
  const readBack = new ExcelJS.Workbook()
  await readBack.xlsx.readFile(outPath)
  assert.equal(readBack.getWorksheet('Sheet1')!.getImages().length, 1)
})

test('insertImage keeps images that were already in the workbook', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const first = join(join(path, '..'), 'img-1.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'insertImage', cell: 'Sheet1!A1', base64: TINY_PNG },
  ], first)
  const second = join(join(path, '..'), 'img-2.xlsx')
  await applyOperationsToWorkbook(first, [
    { op: 'insertImage', cell: 'Sheet1!D4', base64: TINY_PNG, width: 40, height: 40 },
  ], second)
  const media = (await workbookParts(second)).filter((part) => /^xl\/media\/image\d+\./.test(part))
  assert.equal(media.length, 2, 'the pre-existing image must survive, not be replaced')
})

test('insertImage rejects a missing source, unsupported formats, and both sources at once', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'img-bad.xlsx')
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{ op: 'insertImage', cell: 'Sheet1!A1' }], outPath),
    /requires file or base64/,
  )
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{ op: 'insertImage', cell: 'Sheet1!A1', file: 'logo.bmp' }], outPath),
    /supports png\/jpeg\/gif/,
  )
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'insertImage', cell: 'Sheet1!A1', file: 'a.png', base64: TINY_PNG,
    }], outPath),
    /not both/,
  )
})

test('insertImage scales the missing side from the image aspect ratio', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'img-aspect.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'insertImage',
    cell: 'Sheet1!A1',
    base64: `data:image/png;base64,${pngWithSize(100, 200).toString('base64')}`,
    width: 300,
  }], outPath)
  const readBack = new ExcelJS.Workbook()
  await readBack.xlsx.readFile(outPath)
  const image = readBack.getWorksheet('Sheet1')!.getImages()[0]!
  assert.equal(image.range.ext!.width, 300)
  assert.equal(
    image.range.ext!.height,
    600,
    'height must follow the intrinsic 100x200 ratio, not collapse to a default',
  )
})

test('insertImage scales the width when only the height is given', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'img-aspect-h.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'insertImage',
    cell: 'Sheet1!A1',
    base64: `data:image/png;base64,${pngWithSize(200, 100).toString('base64')}`,
    height: 50,
  }], outPath)
  const readBack = new ExcelJS.Workbook()
  await readBack.xlsx.readFile(outPath)
  const image = readBack.getWorksheet('Sheet1')!.getImages()[0]!
  assert.equal(image.range.ext!.height, 50)
  assert.equal(image.range.ext!.width, 100)
})

async function sheetXmlOf(path: string): Promise<string> {
  const files = unzipSync(new Uint8Array(await readFile(path)))
  return new TextDecoder().decode(files['xl/worksheets/sheet1.xml']!)
}

test('showFormulas makes the saved view display formulas instead of results', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 1
    sheet.getCell('B1').value = { formula: 'A1+1' }
  })
  const outPath = join(join(path, '..'), 'show-formulas.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'showFormulas', sheet: 'Sheet1' }], outPath)
  assert.match(
    await sheetXmlOf(outPath),
    /<sheetView[^>]*showFormulas="1"/,
    'sheetView must carry showFormulas — exceljs drops the view property, so it is injected into the XML',
  )
  // Only the view changes; the formulas themselves are untouched.
  const readBack = new ExcelJS.Workbook()
  await readBack.xlsx.readFile(outPath)
  assert.equal(readBack.getWorksheet('Sheet1')!.getCell('B1').formula, 'A1+1')
})

test('showFormulas with show:false leaves the flag out', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'hide-formulas.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'showFormulas', sheet: 'Sheet1', show: false }], outPath)
  assert.doesNotMatch(await sheetXmlOf(outPath), /showFormulas=/, 'show:false must not inject the attribute')
})

test('sortRange honours a custom list order', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    for (const [index, level] of ['低', '高', '中', '未知'].entries()) {
      sheet.getCell(`A${index + 1}`).value = level
      sheet.getCell(`B${index + 1}`).value = index + 1
    }
  })
  const cells = await readAfter(path, [{
    op: 'sortRange',
    range: 'Sheet1!A1:B4',
    keys: [{ column: 'A', customList: ['高', '中', '低'] }],
  }])
  assert.equal(cells['Sheet1!A1'], '高')
  assert.equal(cells['Sheet1!A2'], '中')
  assert.equal(cells['Sheet1!A3'], '低')
  assert.equal(cells['Sheet1!A4'], '未知', 'values outside the list must sort after the listed ones')
  assert.equal(cells['Sheet1!B1'], '2', 'the whole row travels with its key')
})

test('sortRange by fill colour moves the matching rows to the top, formatting included', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('Sheet1')
    sheet.getCell('A1').value = 'plain'
    sheet.getCell('A2').value = 'flagged'
    sheet.getCell('A3').value = 'plain2'
    sheet.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } }
  })
  const outPath = join(join(path, '..'), 'sort-fill.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'sortRange',
    range: 'Sheet1!A1:A3',
    keys: [{ column: 'A', by: 'fill', color: 'FF0000' }],
  }], outPath)
  const readBack = new ExcelJS.Workbook()
  await readBack.xlsx.readFile(outPath)
  const sheet = readBack.getWorksheet('Sheet1')!
  assert.equal(sheet.getCell('A1').value, 'flagged', 'the coloured row sorts first')
  const fill = sheet.getCell('A1').fill as { fgColor?: { argb?: string } }
  assert.equal(
    fill?.fgColor?.argb,
    'FFFF0000',
    'the fill has to travel with its row, or sorting by colour would be meaningless',
  )
})

test('a date written back from the reader output stays a date', async () => {
  // `cellContent` emits `toISOString()`, so `excel_read` shows a date cell as
  // `2026-01-15T01:30:00.000Z`. The date parser did not accept fractional
  // seconds or `Z`, so writing that string back left it as *text* — reading a
  // date and writing it again silently degraded the cell, and the damage was
  // invisible because the text happened to read the same.
  const workbook = new ExcelJS.Workbook()
  workbook.addWorksheet('Sheet1').getCell('A1').value = new Date(2026, 0, 15, 9, 30)
  const dir = await mkdtemp(join(tmpdir(), 'vera-date-'))
  const path = join(dir, 'book.xlsx')
  await writeFile(path, await workbook.xlsx.writeBuffer())

  const shown = (await readWorkbookCells(await readFile(path)))['Sheet1!A1']!
  const outPath = join(dir, 'out.xlsx')
  await applyOperationsToWorkbook(path, [{ op: 'set', cells: { 'Sheet1!B1': shown } }], outPath)

  const result = new ExcelJS.Workbook()
  await result.xlsx.readFile(outPath)
  const written = result.getWorksheet('Sheet1')!.getCell('B1').value
  assert.ok(written instanceof Date, `expected a Date, got ${typeof written}`)
  assert.equal((await readWorkbookCells(await readFile(outPath)))['Sheet1!B1'], shown)
})

test('date strings keep their precision and non-dates stay text', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'dates.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'set',
    cells: {
      'Sheet1!A1': '2026-01-15',
      'Sheet1!A2': '2026-01-15 09:30',
      'Sheet1!A3': '2026-01-15T09:30:00.500',
      'Sheet1!A4': '2026-01-15T09:30:00+08:00',
      'Sheet1!A5': '2026-1-5',
    },
  }], outPath)

  const result = new ExcelJS.Workbook()
  await result.xlsx.readFile(outPath)
  const sheet = result.getWorksheet('Sheet1')!
  for (const id of ['A1', 'A2', 'A3', 'A4']) {
    assert.ok(sheet.getCell(id).value instanceof Date, `${id} should be a date`)
  }
  assert.equal(sheet.getCell('A5').value, '2026-1-5', 'a non-ISO string must stay text')
  // Fractional seconds must survive rather than being truncated. A wall-clock
  // string is interpreted in the machine's own zone, so compare against the
  // instant it denotes rather than a literal UTC string — hardcoding one made
  // this test pass here and fail on CI, which runs in UTC.
  assert.equal(
    (await readWorkbookCells(await readFile(outPath)))['Sheet1!A3'],
    new Date(2026, 0, 15, 9, 30, 0, 500).toISOString(),
  )
})

test('sortRange rejects a colour key without a colour', async () => {
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1')
  })
  const outPath = join(join(path, '..'), 'sort-bad.xlsx')
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'sortRange', range: 'Sheet1!A1:A2', keys: [{ column: 'A', by: 'fill' }],
    }], outPath),
    /requires color/,
  )
})

test('a column name where a column letter belongs is rejected, not allocated', async () => {
  // `columnToNumber('Sheet1')` used to fold the string into 229493717, and
  // groupColumns passed that straight to `sheet.getColumn`, which allocated
  // until the process died with an out-of-memory error. A model that confuses a
  // column *name* for a letter has to get a clear error, not a crash.
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('Sheet1').addRow(['a', 'b'])
  })
  const outPath = join(join(path, '..'), 'group-bad.xlsx')
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'groupColumns', sheet: 'Sheet1', from: 'Sheet1', to: 'Sheet1',
    }], outPath),
    /invalid column letter/,
  )
  // A well-formed but out-of-range column must also stop before allocation.
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{
      op: 'groupColumns', sheet: 'Sheet1', from: 'A', to: 'ZZZ',
    }], outPath),
    /out of range/,
  )
})

/**
 * The dispatcher and the schema have to describe the same set of operations.
 *
 * They are two hand-maintained lists of the same thing: `excelOperationSchema`
 * decides what a caller may send, and the `switch` in `applyOperationsToWorkbook`
 * decides what happens. A schema entry with no case is an operation that validates
 * and then silently does nothing; a case with no schema entry is code no caller can
 * reach. Neither shows up as a test failure on its own, which is exactly why this
 * reads both lists and compares them.
 */
test('every schema operation has a dispatcher case, and nothing more', async () => {
  const { readFile } = await import('node:fs/promises')
  const { fileURLToPath } = await import('node:url')
  const source = await readFile(fileURLToPath(new URL('../src/operations.ts', import.meta.url)), 'utf8')

  // Scope to the dispatcher, and take only its shallowest `case` lines: handlers
  // contain switches of their own (criteria operators, sort directions), and
  // matching those would compare operators against operations.
  const start = source.indexOf('export async function applyOperationsToWorkbook')
  assert.ok(start > 0, 'the dispatcher should be findable')
  const end = source.indexOf('\n}', start)
  const body = source.slice(start, end)

  const indents = [...body.matchAll(/^( +)case '([A-Za-z]+)':/gm)].map((match) => ({ indent: match[1]!.length, op: match[2]! }))
  assert.ok(indents.length > 0, 'the dispatcher should have cases')
  const shallowest = Math.min(...indents.map((entry) => entry.indent))
  const cases = indents.filter((entry) => entry.indent === shallowest).map((entry) => entry.op)

  const handled = new Set(cases)
  const declared = new Set(excelOperationSchema.oneOf.map((branch) => branch.properties.op.enum[0]!))

  const unhandled = [...declared].filter((op) => !handled.has(op)).sort()
  const unreachable = [...handled].filter((op) => !declared.has(op)).sort()
  const duplicated = cases.filter((op, index) => cases.indexOf(op) !== index)

  assert.deepEqual(unhandled, [], 'these operations validate but have no handler')
  assert.deepEqual(unreachable, [], 'these cases handle operations the schema does not allow')
  assert.deepEqual(duplicated, [], 'these operations have more than one case, so one is dead code')
})

/**
 * A conditional-format rule has to carry every style field it declares.
 *
 * The conversion used for rules handled five of the seventeen fields in `ExcelStyle`,
 * so a rule asking for a number format, an alignment or a border produced an empty
 * `<dxf/>` — the rule applied, and the formatting the user asked for was not there.
 * Nothing failed; the rule just did less than it said. `applyStyle` had its own,
 * complete copy of the same mapping, which is how the two came to disagree.
 *
 * Read from the XML rather than through ExcelJS: a round-trip would report what the
 * reader reconstructs, and the point is what got written.
 */
test('conditionalFormatting writes every style field a rule declares', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '金额'
    sheet.getCell('A2').value = 100
    sheet.getCell('A3').value = 5
  })
  const outPath = join(join(path, '..'), 'cf-style.xlsx')
  await applyOperationsToWorkbook(path, [{
    op: 'conditionalFormatting',
    range: '订单!A2:A3',
    rules: [{
      type: 'cellIs',
      operator: 'greaterThan',
      formula: ['10'],
      style: { numberFormat: '#,##0.00', hAlign: 'center', wrapText: true, border: { bottom: { style: 'thin' } } },
    }],
  }], outPath)

  const { unzipSync, strFromU8 } = await import('fflate')
  const files = unzipSync(new Uint8Array(await readFile(outPath)))
  const dxf = /<dxfs[\s\S]*?<\/dxfs>/.exec(strFromU8(files['xl/styles.xml']!))![0]

  assert.match(dxf, /formatCode="#,##0\.00"/, 'the number format is missing from the rule')
  assert.match(dxf, /horizontal="center"/, 'the alignment is missing from the rule')
  assert.match(dxf, /wrapText="1"/, 'wrap text is missing from the rule')
  assert.match(dxf, /bottom style="thin"/, 'the border is missing from the rule')
  assert.ok(!/<dxf\/>/.test(dxf), 'the rule wrote an empty style')
})

/**
 * A single cell is a valid range, and the writer has to agree with the reader.
 *
 * `excel_read` and `preview` each carry their own tolerant range parser, and both
 * accept `Sheet!A3`; the operation dispatcher's parser required a colon and rejected
 * it. So the same string worked when reading a workbook and failed when writing one —
 * and a real run hit it, recorded in the failure taxonomy as
 * `invalid range: 区域汇总!A3（第 3 轮计划：fillSeries(target="区域汇总!A3")）`.
 * A model writing a single cell where a range is expected is not making an error.
 */
test('a range field accepts a single cell', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '产品'
    sheet.getCell('A2').value = '苹果'
    sheet.getCell('A3').value = null
  })
  const outPath = join(join(path, '..'), 'single-cell.xlsx')
  // `style` documents a range; a single cell must work as well as `A2:A2`.
  await applyOperationsToWorkbook(path, [
    { op: 'style', range: '订单!A2', style: { bold: true } },
  ], outPath)

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  assert.equal(workbook.getWorksheet('订单')!.getCell('A2').font?.bold, true)
})

test('fillSeries accepts a single-cell target', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('区域汇总')
    sheet.getCell('A1').value = 1
    sheet.getCell('A2').value = null
    sheet.getCell('A3').value = null
  })
  const outPath = join(join(path, '..'), 'fill-single.xlsx')
  // A one-cell target, which is the shape the recorded failure used. `start` must be
  // the target's top-left cell, so it is the same cell here.
  await applyOperationsToWorkbook(path, [
    { op: 'fillSeries', start: '区域汇总!A1', target: '区域汇总!A1', step: 1 },
  ], outPath)

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.readFile(outPath)
  assert.equal(workbook.getWorksheet('区域汇总')!.getCell('A1').value, 1)

  // And the multi-cell form still fills as before.
  const filled = join(join(path, '..'), 'fill-range.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'fillSeries', start: '区域汇总!A1', target: '区域汇总!A1:A3', step: 1 },
  ], filled)
  const reread = new ExcelJS.Workbook()
  await reread.xlsx.readFile(filled)
  const sheet = reread.getWorksheet('区域汇总')!
  assert.equal(sheet.getCell('A1').value, 1)
  assert.equal(sheet.getCell('A2').value, 2)
  assert.equal(sheet.getCell('A3').value, 3)
})

/**
 * The one operation nothing executed: `unprotectSheet`.
 *
 * A coverage scan over the corpus and every test file found 76 of the 77 operations
 * reached the dispatcher at least once; this was the exception. `protectSheet` was
 * tested, so the path that removes protection never ran.
 *
 * The password field is documented as "password used when protecting", not as one to
 * check against — and it cannot be checked, because ExcelJS's `unprotect()` takes no
 * argument and its password derivation is not exported. So removing protection with a
 * mismatched password is the documented behaviour, not a hole; what was missing was
 * anything at all pinning it.
 */
test('unprotectSheet removes protection, whatever password is supplied', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '产品'
  })
  const outPath = join(join(path, '..'), 'unprotect.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'protectSheet', sheet: '订单', password: 'secret' },
    { op: 'unprotectSheet', sheet: '订单', password: 'secret' },
  ], outPath)

  const { unzipSync, strFromU8 } = await import('fflate')
  const files = unzipSync(new Uint8Array(await readFile(outPath)))
  const sheetXml = strFromU8(files['xl/worksheets/sheet1.xml']!)
  assert.ok(!/<sheetProtection/.test(sheetXml), 'protection should be gone')

  // And protecting alone does write it, so the assertion above is not vacuous.
  const protectedPath = join(join(path, '..'), 'protect.xlsx')
  await applyOperationsToWorkbook(path, [
    { op: 'protectSheet', sheet: '订单', password: 'secret' },
  ], protectedPath)
  const protectedFiles = unzipSync(new Uint8Array(await readFile(protectedPath)))
  assert.match(strFromU8(protectedFiles['xl/worksheets/sheet1.xml']!), /<sheetProtection/)
})

/**
 * The executor refuses a structure operation whose span is not a positive number.
 *
 * `sanitizePlan` now rejects a missing `count`, but the executor is reachable without
 * it (`applyOperationsToWorkbook` is called directly by tests and by the offline
 * benchmark). `undefined < 1` is false, so the old inline guard let the value through to
 * `sheet.spliceRows(row, undefined)`, which removes nothing and reports nothing — the
 * task then fails its assertions with no error to explain why. Guarding here too means
 * no path can degrade silently, whatever the caller did upstream.
 */
test('a structure operation with no count is refused by the executor itself', async () => {
  const path = await makeWorkbook((workbook) => {
    const sheet = workbook.addWorksheet('订单')
    sheet.getCell('A1').value = '产品'
    sheet.getCell('A2').value = '苹果'
  })
  const outPath = join(join(path, '..'), 'bad-span.xlsx')
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{ op: 'deleteRows', sheet: '订单', row: 2 } as ExcelOperation], outPath),
    /invalid deleteRows: row=2 count=undefined/,
  )
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{ op: 'insertColumns', sheet: '订单', column: 'B' } as ExcelOperation], outPath),
    /invalid insertColumns: column=2 count=undefined/,
  )
})

test('a wrong sheet name names the sheets that do exist, and declares itself an argument error', async () => {
  // `findSheet` returning undefined used to produce "sheet not found: X" and nothing else.
  // The list the caller needs is already in the workbook, and for the planner a message it
  // cannot act on is a round spent guessing again. `kind` is the part the benchmark taxonomy
  // reads, so the classification no longer depends on the language this message is written in.
  const path = await makeWorkbook((workbook) => {
    workbook.addWorksheet('销售台账')
    workbook.addWorksheet('Sheet2')
  })
  const outPath = join(join(path, '..'), 'missing-sheet.xlsx')
  await assert.rejects(
    () => applyOperationsToWorkbook(path, [{ op: 'set', cells: { '不存在的表!A1': 'x' } }], outPath),
    (error: Error & { kind?: string }) => {
      assert.match(error.message, /不存在的表/)
      assert.match(error.message, /销售台账/)
      assert.match(error.message, /Sheet2/)
      assert.equal(error.kind, 'argument')
      return true
    },
  )
})
