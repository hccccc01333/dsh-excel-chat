import { columnToNumber, numberToColumn, parseCellId } from '../formula.js';
import { t } from '../i18n.js';
import { contentToCellValue } from '../workbook.js';
import { RANGE_LINE, cellContentOf, findSheet, parseRange, parseTargetCell, qualifySheetName, requireSheet, resolveCell, shiftFormulaReferences, writeContent } from './core.js';
export function applyFill(workbook, sourceId, targetRange) {
    const source = resolveCell(workbook, sourceId);
    const sourceCell = parseCellId(sourceId);
    const bang = targetRange.lastIndexOf('!');
    const rawSheet = bang >= 0 ? targetRange.slice(0, bang) : null;
    const body = bang >= 0 ? targetRange.slice(bang + 1) : targetRange;
    const match = RANGE_LINE.exec(body);
    if (!match)
        throw new Error(`invalid fill target: ${targetRange}`);
    const targetSheetName = rawSheet ?? sourceCell.sheet;
    const sheet = findSheet(workbook, targetSheetName);
    if (!sheet)
        requireSheet(workbook, targetSheetName);
    const startCol = columnToNumber(match[1]);
    const startRow = Number(match[2]);
    // No colon: filling that one cell, which is a 1×1 target.
    const endCol = match[3] ? columnToNumber(match[3]) : startCol;
    const endRow = match[4] ? Number(match[4]) : startRow;
    const content = cellContentOf(source);
    if (!content)
        return;
    for (let col = startCol; col <= endCol; col++) {
        for (let row = startRow; row <= endRow; row++) {
            if (col === columnToNumber(sourceCell.column) && row === sourceCell.row)
                continue;
            const cell = sheet.getCell(`${numberToColumn(col)}${row}`);
            const rowDelta = row - sourceCell.row;
            const colDelta = col - columnToNumber(sourceCell.column);
            const value = content.startsWith('=')
                ? shiftFormulaReferences(content, sourceCell.sheet, null, { rowDelta, colDelta })
                : content;
            writeContent(cell, value);
        }
    }
}
export function copyRange(workbook, sourceRange, targetCell, move, valuesOnly = false, warnings, opIndex = 0) {
    const parsed = parseRange(workbook, sourceRange);
    const bang = targetCell.lastIndexOf('!');
    const targetSheetName = bang >= 0 ? targetCell.slice(0, bang) : parsed.sheet.name;
    const targetBody = bang >= 0 ? targetCell.slice(bang + 1) : targetCell;
    const match = /^([A-Za-z]{1,3})(\d+)$/.exec(targetBody);
    // A range target is accepted and means "paste the block starting at its top-left".
    // `copyRange(source="订单!C2:C4", target="订单!B2:B4")` is how the model expressed
    // "fill down", and rejecting it cost a benchmark task: the strategy was right and the
    // tool was narrower than the operation. When the target is a range its size must match
    // the source — a three-row block pasted into two rows silently drops a row, and that is
    // worth refusing rather than trimming.
    const targetRange = match ? null : /^([A-Za-z]{1,3})(\d+):([A-Za-z]{1,3})(\d+)$/.exec(targetBody);
    if (!match && !targetRange)
        throw new Error(`invalid target cell: ${targetCell}`);
    const targetSheet = findSheet(workbook, targetSheetName);
    if (!targetSheet)
        requireSheet(workbook, targetSheetName);
    if (targetRange) {
        const rows = Number(targetRange[4]) - Number(targetRange[2]) + 1;
        const cols = columnToNumber(targetRange[3]) - columnToNumber(targetRange[1]) + 1;
        const sourceRows = parsed.endRow - parsed.startRow + 1;
        const sourceCols = parsed.endCol - parsed.startCol + 1;
        if (rows !== sourceRows || cols !== sourceCols) {
            throw new Error(`copyRange target ${targetCell} is ${rows}x${cols} but the source is ${sourceRows}x${sourceCols}`);
        }
    }
    const targetCol = columnToNumber((match ?? targetRange)[1]);
    const targetRow = Number((match ?? targetRange)[2]);
    // Snapshot the source block before writing: copying onto an overlapping
    // range (down/right) would otherwise read cells that earlier writes already
    // replaced, corrupting the result.
    const snapshot = [];
    for (let row = parsed.startRow; row <= parsed.endRow; row++) {
        for (let col = parsed.startCol; col <= parsed.endCol; col++) {
            const source = parsed.sheet.getCell(`${numberToColumn(col)}${row}`);
            snapshot.push({ row, col, formula: source.formula, result: source.formula ? source.result : undefined, value: source.value, content: cellContentOf(source) });
        }
    }
    for (const { row, col, formula, result, value, content } of snapshot) {
        const destCol = targetCol + (col - parsed.startCol);
        const destRow = targetRow + (row - parsed.startRow);
        const dest = targetSheet.getCell(`${numberToColumn(destCol)}${destRow}`);
        if (valuesOnly) {
            // Paste-special: values only. Formulas contribute their last cached
            // result; empty cells clear the destination.
            if (formula) {
                if (result === undefined || result === null) {
                    // No cached value (common for freshly written formulas): fall back
                    // to copying the shifted formula so nothing is lost.
                    dest.value = {
                        formula: shiftFormulaReferences(content, parsed.sheet.name, null, {
                            rowDelta: destRow - row,
                            colDelta: destCol - col,
                        }).slice(1),
                    };
                    warnings?.push({ op: opIndex, message: t('copyRange valuesOnly：部分公式无缓存结果，已按公式复制') });
                }
                else {
                    dest.value = result;
                }
            }
            else {
                dest.value = value;
            }
            continue;
        }
        if (!content) {
            dest.value = null;
            continue;
        }
        dest.value = content.startsWith('=')
            ? {
                formula: shiftFormulaReferences(content, parsed.sheet.name, null, {
                    rowDelta: destRow - row,
                    colDelta: destCol - col,
                }).slice(1),
            }
            : contentToCellValue(content);
    }
    if (move) {
        for (let row = parsed.startRow; row <= parsed.endRow; row++) {
            for (let col = parsed.startCol; col <= parsed.endCol; col++) {
                // Clear the source only for cells that the destination did not also
                // write into (fully non-overlapping copies); overlapping in-place moves
                // keep the copied block intact.
                const cleared = targetCol + (col - parsed.startCol);
                const clearedRow = targetRow + (row - parsed.startRow);
                const outsideDest = cleared < parsed.startCol || cleared > parsed.endCol ||
                    clearedRow < parsed.startRow || clearedRow > parsed.endRow ||
                    targetSheet.name !== parsed.sheet.name;
                if (outsideDest)
                    parsed.sheet.getCell(`${numberToColumn(col)}${row}`).value = null;
            }
        }
    }
}
export function fillSeries(workbook, startId, targetRange, step) {
    const startCell = resolveCell(workbook, startId);
    const startParsed = parseCellId(startId);
    const range = parseRange(workbook, targetRange);
    const startCol = columnToNumber(startParsed.column);
    if (startParsed.row !== range.startRow || startCol !== range.startCol) {
        throw new Error('fillSeries start cell must be the top-left cell of the target range');
    }
    const startContent = cellContentOf(startCell);
    if (startContent.startsWith('=')) {
        for (let row = range.startRow; row <= range.endRow; row++) {
            for (let col = range.startCol; col <= range.endCol; col++) {
                if (row === startParsed.row && col === startCol)
                    continue;
                const cell = range.sheet.getCell(`${numberToColumn(col)}${row}`);
                const shifted = shiftFormulaReferences(startContent, startParsed.sheet, null, {
                    rowDelta: row - startParsed.row,
                    colDelta: col - startCol,
                });
                writeContent(cell, shifted);
            }
        }
        return;
    }
    const base = typeof startCell.value === 'number'
        ? startCell.value
        : startCell.value instanceof Date
            ? startCell.value.getTime()
            : null;
    if (base === null)
        throw new Error('fillSeries start cell must be a number or date');
    const isDate = startCell.value instanceof Date;
    const stepValue = step ?? (isDate ? 86_400_000 : 1);
    let index = 0;
    for (let row = range.startRow; row <= range.endRow; row++) {
        for (let col = range.startCol; col <= range.endCol; col++) {
            if (row === startParsed.row && col === startCol)
                continue;
            index += 1;
            range.sheet.getCell(`${numberToColumn(col)}${row}`).value = isDate
                ? new Date(base + stepValue * index)
                : base + stepValue * index;
        }
    }
}
export function findReplace(workbook, find, replace, sheetName, matchCase, range, wholeCell = false, regex = false) {
    let count = 0;
    const pattern = regex
        ? new RegExp(find, matchCase ? 'g' : 'gi')
        : new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi');
    const replaceIn = (cell) => {
        const content = cellContentOf(cell);
        if (!content)
            return;
        pattern.lastIndex = 0;
        let replaced;
        if (wholeCell) {
            const match = pattern.exec(content);
            pattern.lastIndex = 0;
            replaced = match && match.index === 0 && match[0].length === content.length ? replace : content;
        }
        else {
            replaced = content.replace(pattern, replace);
        }
        if (replaced === content)
            return;
        count += 1;
        cell.value = content.startsWith('=') ? { formula: replaced.slice(1) } : contentToCellValue(replaced);
    };
    const visit = (sheet) => {
        sheet.eachRow({ includeEmpty: false }, (row) => {
            row.eachCell({ includeEmpty: false }, replaceIn);
        });
    };
    if (range) {
        const parsed = parseRange(workbook, range);
        for (let row = parsed.startRow; row <= parsed.endRow; row += 1) {
            for (let col = parsed.startCol; col <= parsed.endCol; col += 1) {
                replaceIn(parsed.sheet.getCell(`${numberToColumn(col)}${row}`));
            }
        }
    }
    else if (sheetName) {
        const sheet = findSheet(workbook, sheetName);
        if (!sheet)
            requireSheet(workbook, sheetName);
        visit(sheet);
    }
    else {
        workbook.eachSheet(visit);
    }
    return count;
}
/** Merge consecutive rows carrying the same value in one column of a range. */
export function mergeEqualRuns(workbook, range, groupColumn) {
    const parsed = parseRange(workbook, range);
    const col = columnToNumber(groupColumn);
    if (col < parsed.startCol || col > parsed.endCol) {
        throw new Error(`groupColumn ${groupColumn} is outside range ${range}`);
    }
    const letter = numberToColumn(col);
    let merged = 0;
    let runStart = parsed.startRow;
    let previous = null;
    for (let row = parsed.startRow; row <= parsed.endRow + 1; row += 1) {
        const cell = row <= parsed.endRow ? parsed.sheet.getCell(`${letter}${row}`) : null;
        const key = cell && cell.value !== null && cell.value !== undefined
            ? cellContentOf(cell).trim()
            : null;
        if (key === previous)
            continue;
        if (previous !== null && runStart < row - 1) {
            parsed.sheet.mergeCells(`${letter}${runStart}:${letter}${row - 1}`);
            merged += 1;
        }
        runStart = row;
        previous = key;
    }
    return merged;
}
export function duplicateSheet(workbook, name, newName) {
    const source = findSheet(workbook, name);
    if (!source)
        requireSheet(workbook, name);
    if (findSheet(workbook, newName))
        throw new Error(`sheet already exists: ${newName}`);
    const copy = workbook.addWorksheet(newName);
    source.eachRow({ includeEmpty: false }, (row) => {
        row.eachCell({ includeEmpty: false }, (cell) => {
            copy.getCell(cell.address).value = cell.value;
        });
    });
    for (const merged of source.model.merges ?? [])
        copy.mergeCells(merged);
}
export function renameSheetReferences(workbook, oldName, newName) {
    const oldQuoted = `'${oldName.replace(/'/g, "''")}'!`;
    const newQuoted = `'${newName.replace(/'/g, "''")}'!`;
    const newBare = `${qualifySheetName(newName)}!`;
    // Bare references need token boundaries so renaming "A" does not corrupt
    // "AA!" (oldBare is a substring of "AA!"). Match only when the name is not
    // preceded by an identifier char (including CJK) / quote / $ and is followed
    // by a cell ref.
    const bareRef = new RegExp(`(?<![\\p{L}\\p{N}_$'])${escapeRegExp(oldName)}!(?=[A-Za-z$])`, 'gu');
    workbook.eachSheet((sheet) => {
        sheet.eachRow({ includeEmpty: false }, (row) => {
            row.eachCell({ includeEmpty: false }, (cell) => {
                if (!cell.formula)
                    return;
                const formula = cell.formula
                    .replaceAll(oldQuoted, newQuoted)
                    .replace(bareRef, () => newBare);
                if (formula !== cell.formula)
                    cell.value = { formula };
            });
        });
    });
}
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
export function applyMerge(workbook, range, unmerge) {
    const bang = range.lastIndexOf('!');
    const rawSheet = bang >= 0 ? range.slice(0, bang) : null;
    const body = bang >= 0 ? range.slice(bang + 1) : range;
    if (!rawSheet)
        throw new Error(`merge range requires a sheet: ${range}`);
    const sheet = findSheet(workbook, rawSheet);
    if (!sheet)
        requireSheet(workbook, rawSheet);
    if (unmerge)
        sheet.unMergeCells(body);
    else
        sheet.mergeCells(body);
}
export function transposeRange(workbook, sourceRange, targetCell) {
    const parsed = parseRange(workbook, sourceRange);
    const target = parseTargetCell(workbook, targetCell, parsed.sheet.name);
    // Snapshot the whole source block first: transposing onto the source (or an
    // overlapping area) must not read cells that earlier writes already replaced.
    const snapshot = [];
    for (let row = parsed.startRow; row <= parsed.endRow; row++) {
        for (let col = parsed.startCol; col <= parsed.endCol; col++) {
            const source = parsed.sheet.getCell(`${numberToColumn(col)}${row}`);
            snapshot.push({ row, col, content: cellContentOf(source), raw: source.value });
        }
    }
    // Transposing onto the source footprint: clear the source block first so a
    // non-square source (e.g. 2x4 -> 4x2) does not leave stale cells behind.
    if (target.sheet.name === parsed.sheet.name) {
        const destLastRow = target.row + (parsed.endCol - parsed.startCol);
        const destLastCol = target.col + (parsed.endRow - parsed.startRow);
        const overlaps = target.row <= parsed.endRow && destLastRow >= parsed.startRow &&
            target.col <= parsed.endCol && destLastCol >= parsed.startCol;
        if (overlaps) {
            for (let row = parsed.startRow; row <= parsed.endRow; row++) {
                for (let col = parsed.startCol; col <= parsed.endCol; col++) {
                    parsed.sheet.getCell(`${numberToColumn(col)}${row}`).value = null;
                }
            }
        }
    }
    for (const { row, col, content, raw } of snapshot) {
        // (row,col) maps to (targetRow + colOffset, targetCol + rowOffset).
        const destRow = target.row + (col - parsed.startCol);
        const destCol = target.col + (row - parsed.startRow);
        const dest = target.sheet.getCell(`${numberToColumn(destCol)}${destRow}`);
        if (!content)
            continue;
        dest.value = content.startsWith('=')
            ? contentToCellValue(shiftFormulaReferences(content, parsed.sheet.name, null, {
                rowDelta: destRow - row,
                colDelta: destCol - col,
            }))
            : raw;
    }
}
export function clearRange(workbook, range, mode) {
    const parsed = parseRange(workbook, range);
    for (let row = parsed.startRow; row <= parsed.endRow; row++) {
        for (let col = parsed.startCol; col <= parsed.endCol; col++) {
            const cell = parsed.sheet.getCell(`${numberToColumn(col)}${row}`);
            if (mode === 'contents') {
                cell.value = null;
            }
            else if (mode === 'formats') {
                cell.style = {};
            }
            else {
                cell.value = null;
                cell.style = {};
            }
        }
    }
}
