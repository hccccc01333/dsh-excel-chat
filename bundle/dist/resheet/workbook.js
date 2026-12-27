import { writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { newWorkbook } from '../exceljs.js';
import { validate } from '../validator.js';
import { calculate } from './calculate.js';
import { transcription } from './sheet.js';
export async function workbookBytes(sheet) {
    calculate(sheet);
    const entries = sheet.cells.filter(c => c.formula).map(c => [sheet.name + '!' + c.address, c.formula]);
    const report = validate(Object.fromEntries(entries));
    if (report.errors.length || report.dependencyGraph.cycles.length)
        throw new Error('导出前公式校验失败');
    const book = newWorkbook();
    book.calcProperties.fullCalcOnLoad = true;
    const main = book.addWorksheet(sheet.name);
    const raw = book.addWorksheet('Original');
    if (sheet.cells.some(c => c.ocr || c.correction)) {
        const evidence = book.addWorksheet('OCR');
        evidence.views = [{ state: 'frozen', ySplit: 1 }];
        evidence.addRow(['Cell', 'Local OCR', 'Second pass', 'Vision review', 'Reason', 'Status', 'First pass', 'Additional local check', 'Enhanced OCR', 'Confirmed reading', 'Source']);
        for (const c of sheet.cells)
            if (c.ocr || c.correction) {
                evidence.addRow([c.address, c.rawText, c.ocr?.alternative ?? null, c.ocr?.review ?? null, c.ocr?.reason ?? null, c.status, c.ocr?.native ?? c.rawText, c.ocr?.supplement ?? null, c.ocr?.enhanced ?? null, c.correction?.text ?? null, c.correction?.via ?? null]);
            }
        evidence.getRow(1).font = { bold: true };
        evidence.columns.forEach((c, i) => { c.width = i === 0 ? 12 : i === 4 ? 35 : 22; });
    }
    if (sheet.source.pages) {
        const sources = book.addWorksheet('Sources');
        sources.views = [{ state: 'frozen', ySplit: 1 }];
        sources.addRow(['Image', 'Image row', 'ReSheet row', 'Role']);
        sources.getRow(1).font = { bold: true };
        sources.columns.forEach(c => { c.width = 18; });
        sheet.source.pages.forEach(({ rowMap, headerRows, overlapRows }, page) => {
            rowMap.forEach((row, j) => sources.addRow([page + 1, j + 1, row,
                j < headerRows ? 'Header' : j < headerRows + overlapRows ? 'Overlap' : 'Data']));
        });
    }
    for (const ws of [main, raw]) {
        if (sheet.headerRow)
            ws.views = [{ state: 'frozen', ySplit: sheet.headerRow }];
        for (let c = 1; c <= sheet.columns; c++)
            ws.getColumn(c).width = 16;
    }
    for (const cell of sheet.cells) {
        const target = main.getCell(cell.address);
        raw.getCell(cell.address).value = cell.rawText;
        if (cell.coveredBy)
            continue;
        if (cell.formula)
            target.value = { formula: cell.formula.slice(1), result: cell.value };
        else if (cell.dataType === 'date') {
            target.value = new Date(String(cell.value));
            target.numFmt = 'yyyy-mm-dd';
        }
        else
            target.value = cell.value;
        if (typeof cell.value === 'number') {
            const decimal = cell.decimals ? '.' + '0'.repeat(cell.decimals) : '';
            const symbol = cell.dataType === 'currency' ? (cell.formula ? transcription(cell) : cell.edited ?? cell.rawText).match(/[¥￥$€£]/)?.[0] ?? '' : '';
            target.numFmt = cell.dataType === 'percentage' ? '0' + decimal + '%'
                : (symbol ? `"${symbol}"` : '') + '#,##0' + (decimal || (cell.formula && !Number.isInteger(cell.value) ? '.00' : ''));
        }
        if (Number(target.row) <= sheet.headerRow) {
            target.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            target.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF135B52' } };
        }
        else if (cell.formula)
            target.font = { color: { argb: 'FF1558AD' } };
        if (cell.status === 'conflict' || cell.status === 'pending') {
            target.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: cell.status === 'conflict' ? 'FFFFDEDB' : 'FFFFF0CE' } };
        }
        if (cell.inferredFormula || cell.edited !== undefined) {
            target.note = [`Original!${cell.address}  ${cell.rawText}`, cell.status, cell.inferredFormula ?? ''].join('\n');
        }
        const col = main.getColumn(Number(target.col));
        col.width = Math.max(col.width ?? 0, Math.min(48, cell.rawText.length * 2 + 3));
    }
    for (const range of sheet.mergedRanges)
        main.mergeCells(range);
    const bytes = await book.xlsx.writeBuffer();
    const check = newWorkbook();
    await check.xlsx.load(bytes);
    const output = check.getWorksheet(sheet.name);
    const evidence = check.getWorksheet('Original');
    for (const cell of sheet.cells) {
        const saved = output.getCell(cell.address);
        if ((evidence.getCell(cell.address).value ?? '') !== cell.rawText ||
            (cell.formula && (saved.formula !== cell.formula.slice(1) || saved.result !== cell.value))) {
            throw new Error(`导出回读不一致 ${cell.address}`);
        }
    }
    return bytes;
}
export async function exportSheet(sheet, outPath) {
    const path = outPath ?? join(homedir(), `ReSheet-${sheet.id.slice(0, 8)}-${Date.now()}.xlsx`);
    if (!isAbsolute(path) || !/\.xlsx$/i.test(path))
        throw new Error('请指定新的 .xlsx 绝对路径');
    const bytes = await workbookBytes(sheet);
    await writeFile(path, new Uint8Array(bytes), { flag: 'wx' });
    return path;
}
