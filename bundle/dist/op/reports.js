import { columnToNumber, numberToColumn } from '../formula.js';
import { absoluteColumnRef, findSheet, parseRange } from './core.js';
import { applyConditionalFormatting, applyStyle } from './formatting.js';
import { applyFilterToRange } from './filters.js';
import { sortRange } from './sorting.js';
import { shiftWorkbookRows } from './structure.js';
const SUBTOTAL_CODES = {
    sum: 9,
    average: 1,
    count: 2,
    max: 4,
    min: 5,
};
export function applySubtotal(workbook, options) {
    const parsed = parseRange(workbook, options.range);
    const groupCol = columnToNumber(options.groupColumn);
    if (groupCol < parsed.startCol || groupCol > parsed.endCol) {
        throw new Error(`subtotal group column outside range: ${options.groupColumn}`);
    }
    for (const summary of options.summaryColumns) {
        const col = columnToNumber(summary.column);
        if (col < parsed.startCol || col > parsed.endCol) {
            throw new Error(`subtotal summary column outside range: ${summary.column}`);
        }
        if (!SUBTOTAL_CODES[summary.function])
            throw new Error(`unsupported subtotal function: ${summary.function}`);
    }
    const sheet = parsed.sheet;
    const header = parsed.startRow;
    const firstData = parsed.startRow + 1;
    const lastData = parsed.endRow;
    const groups = [];
    let current = null;
    for (let row = firstData; row <= lastData; row++) {
        const raw = sheet.getCell(`${numberToColumn(groupCol)}${row}`).value;
        const key = raw === null || raw === undefined ? '' : String(raw);
        if (!current || current.value !== key) {
            current = { value: key, startRow: row, endRow: row };
            groups.push(current);
        }
        else {
            current.endRow = row;
        }
    }
    for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
        const group = groups[groupIndex];
        const finalStartRow = group.startRow + groupIndex;
        const finalEndRow = group.endRow + groupIndex;
        const insertRow = finalEndRow + 1;
        sheet.spliceRows(insertRow, 0, []);
        shiftWorkbookRows(workbook, sheet.name, insertRow, 1);
        const label = sheet.getCell(`${numberToColumn(groupCol)}${insertRow}`);
        label.value = `${group.value} 汇总`;
        label.font = { bold: true };
        for (const summary of options.summaryColumns) {
            const col = columnToNumber(summary.column);
            const cell = sheet.getCell(`${numberToColumn(col)}${insertRow}`);
            cell.value = {
                formula: `SUBTOTAL(${SUBTOTAL_CODES[summary.function]},${numberToColumn(col)}${finalStartRow}:${numberToColumn(col)}${finalEndRow})`,
            };
            cell.font = { bold: true };
        }
    }
    if (options.addGrandTotal ?? true) {
        const totalRow = parsed.endRow + groups.length + 1;
        sheet.spliceRows(totalRow, 0, []);
        shiftWorkbookRows(workbook, sheet.name, totalRow, 1);
        const label = sheet.getCell(`${numberToColumn(groupCol)}${totalRow}`);
        label.value = '总计';
        label.font = { bold: true };
        for (const summary of options.summaryColumns) {
            const col = columnToNumber(summary.column);
            const cell = sheet.getCell(`${numberToColumn(col)}${totalRow}`);
            cell.value = {
                formula: `SUBTOTAL(${SUBTOTAL_CODES[summary.function]},${numberToColumn(col)}${firstData}:${numberToColumn(col)}${lastData + groups.length})`,
            };
            cell.font = { bold: true };
        }
    }
    void header;
    return groups.length + (options.addGrandTotal ?? true ? 1 : 0);
}
/**
 * One-shot report template: sort, subtotals, a dynamic SUMIFS summary sheet,
 * auto filter, header style, frozen header, and optional number format.
 * Ordering matters: subtotals run before the summary so its SUMIFS ranges
 * already cover the final data block (subtotal rows do not match group keys).
 */
export function applyReport(workbook, options) {
    const parsed = parseRange(workbook, options.source);
    const sheet = parsed.sheet;
    const groupCol = columnToNumber(options.groupColumn);
    if (groupCol < parsed.startCol || groupCol > parsed.endCol) {
        throw new Error(`report group column outside range: ${options.groupColumn}`);
    }
    if (options.sort ?? true) {
        sortRange(workbook, options.source, [{ column: options.groupColumn }], 1);
    }
    let finalEndRow = parsed.endRow;
    if (options.subtotal ?? true) {
        const subtotalMetrics = options.metrics.map((metric) => ({
            column: metric.column,
            function: metric.function === 'counta' ? 'count' : metric.function,
        }));
        const inserted = applySubtotal(workbook, {
            op: 'subtotal',
            sheet: sheet.name,
            range: options.source,
            groupColumn: options.groupColumn,
            summaryColumns: subtotalMetrics,
            addGrandTotal: true,
        });
        finalEndRow = parsed.endRow + inserted;
    }
    const summarySheet = options.outputSheet ?? `${sheet.name}-汇总`;
    applyAggregateReport(workbook, {
        op: 'aggregateReport',
        source: `${sheet.name}!${numberToColumn(parsed.startCol)}${parsed.startRow}:${numberToColumn(parsed.endCol)}${finalEndRow}`,
        groupColumn: options.groupColumn,
        metrics: options.metrics,
        outputSheet: summarySheet,
    });
    if (options.autoFilter ?? true) {
        sheet.autoFilter = {
            from: { row: parsed.startRow, column: parsed.startCol },
            to: { row: finalEndRow, column: parsed.endCol },
        };
    }
    if (options.headerStyle ?? true) {
        applyStyle(workbook, `${sheet.name}!${numberToColumn(parsed.startCol)}${parsed.startRow}:${numberToColumn(parsed.endCol)}${parsed.startRow}`, {
            bold: true,
            fill: 'D9D9D9',
        });
    }
    if (options.freezeHeader ?? true) {
        sheet.views = [{
                state: 'frozen',
                xSplit: Math.max(0, parsed.startCol - 1),
                ySplit: Math.max(0, parsed.startRow),
                topLeftCell: `${numberToColumn(parsed.startCol)}${parsed.startRow + 1}`,
            }];
    }
    if (options.numberFormat) {
        for (const metric of options.metrics) {
            const col = columnToNumber(metric.column);
            for (let row = parsed.startRow; row <= finalEndRow; row++) {
                sheet.getCell(`${numberToColumn(col)}${row}`).numFmt = options.numberFormat;
            }
        }
        const summary = findSheet(workbook, summarySheet);
        if (summary) {
            options.metrics.forEach((metric, index) => {
                const col = numberToColumn(2 + index);
                for (let row = 1; row <= summary.rowCount; row++) {
                    summary.getCell(`${col}${row}`).numFmt = options.numberFormat;
                }
            });
        }
    }
}
const ROLE_LABELS = {
    ops: '运营报表',
    product: '产品分析',
    data: '数据分析',
};
/**
 * Role-based one-shot preset: 运营 gets a report with data bars, 产品 and 数分
 * get a report with color scales, and 数分 additionally writes a filtered copy.
 */
export function applyPreset(workbook, options) {
    const parsed = parseRange(workbook, options.source);
    const sheet = parsed.sheet;
    const summarySheet = `${sheet.name}-${ROLE_LABELS[options.role]}`;
    if (options.filter) {
        const filterSheetName = `${sheet.name}-筛选`;
        if (!findSheet(workbook, filterSheetName))
            workbook.addWorksheet(filterSheetName);
        applyFilterToRange(workbook, {
            op: 'filterToRange',
            source: options.source,
            criteria: [options.filter],
            target: `${filterSheetName}!A1`,
        });
    }
    applyReport(workbook, {
        op: 'report',
        source: options.source,
        groupColumn: options.groupColumn,
        metrics: options.metrics,
        numberFormat: '#,##0.00',
        outputSheet: summarySheet,
    });
    for (const metric of options.metrics) {
        const col = numberToColumn(columnToNumber(metric.column));
        const range = `${sheet.name}!${col}${parsed.startRow}:${col}${sheet.rowCount}`;
        if (options.role === 'ops') {
            applyConditionalFormatting(workbook, range, [{ type: 'dataBar', color: '63BE7B' }]);
        }
        else {
            applyConditionalFormatting(workbook, range, [{
                    type: 'colorScale',
                    minColor: 'F8696B',
                    midColor: 'FFEB84',
                    maxColor: '63BE7B',
                }]);
        }
    }
}
const REPORT_FUNCTIONS = {
    sum: 'SUMIFS',
    average: 'AVERAGEIFS',
    count: 'COUNTIFS',
    counta: 'COUNTIFS',
    max: 'MAXIFS',
    min: 'MINIFS',
};
const REPORT_LABELS = {
    sum: '合计',
    average: '平均',
    count: '计数',
    counta: '非空计数',
    max: '最大',
    min: '最小',
};
// v0.48.0 stored no report bounds. Recognize each contiguous metric by its
// header, group formulas and exact footer, including stale footers from reruns.
function previousMetricEnd(sheet, column) {
    const header = sheet.findCell(1, column)?.value;
    if (typeof header !== 'string')
        return 0;
    const metric = Object.keys(REPORT_LABELS).find(key => header.endsWith(` ${REPORT_LABELS[key]}`));
    if (!metric)
        return 0;
    const col = numberToColumn(column);
    let end = 0;
    for (let row = 2; row <= sheet.rowCount; row++) {
        const formula = sheet.findCell(row, column)?.formula;
        if (!formula)
            break;
        if (formula.startsWith(`${REPORT_FUNCTIONS[metric]}(`) && formula.endsWith(`,A${row})`))
            continue;
        if (sheet.findCell(row, 1)?.value !== '总计' || formula !== `SUM(${col}2:${col}${row - 1})`)
            break;
        end = row;
    }
    return end;
}
function clearReportOverflow(sheet, lastRow, lastColumn) {
    function clearColumn(col, end) {
        const first = col > lastColumn ? 1 : lastRow + 1;
        for (let row = first; row <= end; row++) {
            const cell = sheet.findCell(row, col);
            if (!cell || cell.isMerged)
                continue;
            cell.value = null;
            // Drop the generated bold style without mutating shared ExcelJS styles.
            if (cell.font?.bold && Object.keys(cell.font).length === 1)
                cell.style = { ...cell.style, font: undefined };
        }
    }
    // Keep A intact until every metric has checked its footer against the label.
    const width = sheet.findRow(1)?.cellCount ?? 0;
    let groupEnd = 0;
    for (let col = 2; col <= width; col++) {
        const end = previousMetricEnd(sheet, col);
        if (!end)
            break;
        if (col === 2)
            groupEnd = end;
        clearColumn(col, end);
    }
    clearColumn(1, groupEnd);
}
/**
 * True when a row carries SUBTOTAL formulas. That is the marker `applySubtotal`
 * writes, and the only subtotal marker that does not depend on the label's
 * language — the labels themselves are workbook data and stay untranslated.
 */
function isSubtotalRow(sheet, row, metricColumns) {
    return metricColumns.some((column) => {
        const value = sheet.getCell(`${numberToColumn(columnToNumber(column))}${row}`).value;
        const formula = value !== null && typeof value === 'object' ? value.formula : undefined;
        return typeof formula === 'string' && formula.trimStart().toUpperCase().startsWith('SUBTOTAL(');
    });
}
export function applyAggregateReport(workbook, options) {
    const parsed = parseRange(workbook, options.source);
    const groupCol = columnToNumber(options.groupColumn);
    const sourceSheet = parsed.sheet.name;
    const firstData = parsed.startRow + 1;
    const lastData = parsed.endRow;
    const groupRange = absoluteColumnRef(sourceSheet, numberToColumn(groupCol), firstData, lastData);
    const groupValues = [];
    const seen = new Set();
    for (let row = firstData; row <= lastData; row++) {
        // Skip subtotal rows. `report` inserts them into the source before building
        // this summary (so the SUMIFS ranges below cover the final, sorted block),
        // which means the block handed to us contains derived rows as well as data.
        // Their label is "华东 汇总" / "总计" — a *different* string from every real
        // group key — so without this check each one becomes a phantom group, and the
        // grand-total row then sums the real groups twice over. Detected by the
        // SUBTOTAL formula rather than by the label, because the label is data and
        // therefore language-dependent.
        if (isSubtotalRow(parsed.sheet, row, options.metrics.map((metric) => metric.column)))
            continue;
        const raw = parsed.sheet.getCell(`${numberToColumn(groupCol)}${row}`).value;
        const key = raw === null || raw === undefined ? '' : String(raw);
        if (!seen.has(key)) {
            seen.add(key);
            groupValues.push({ key, value: raw });
        }
    }
    const outputSheetName = options.outputSheet ?? `${sourceSheet}-汇总`;
    let output = findSheet(workbook, outputSheetName);
    if (!output)
        output = workbook.addWorksheet(outputSheetName);
    else
        clearReportOverflow(output, groupValues.length + 2, options.metrics.length + 1);
    const groupHeader = String(parsed.sheet.getCell(`${numberToColumn(groupCol)}${parsed.startRow}`).value ?? options.groupColumn);
    output.getCell('A1').value = groupHeader;
    output.getCell('A1').font = { bold: true };
    options.metrics.forEach((metric, index) => {
        const metricCol = columnToNumber(metric.column);
        const header = String(parsed.sheet.getCell(`${numberToColumn(metricCol)}${parsed.startRow}`).value ?? metric.column);
        const cell = output.getCell(`${numberToColumn(2 + index)}1`);
        cell.value = `${header} ${REPORT_LABELS[metric.function]}`;
        cell.font = { bold: true };
        void metricCol;
    });
    for (let index = 0; index < groupValues.length; index++) {
        const row = 2 + index;
        const groupCell = output.getCell(`A${row}`);
        // Write the original typed value: turning a date group into `String(Date)`
        // produced a label the SUMIFS criteria could never match, so every metric
        // came back zero.
        groupCell.value = groupValues[index].value;
        options.metrics.forEach((metric, metricIndex) => {
            const metricCol = columnToNumber(metric.column);
            const metricRange = absoluteColumnRef(sourceSheet, numberToColumn(metricCol), firstData, lastData);
            const fn = REPORT_FUNCTIONS[metric.function];
            const criteria = `A${row}`;
            output.getCell(`${numberToColumn(2 + metricIndex)}${row}`).value = {
                formula: `${fn}(${metricRange},${groupRange},${criteria})`,
            };
        });
    }
    const lastGroupRow = 1 + groupValues.length;
    options.metrics.forEach((metric, metricIndex) => {
        const col = numberToColumn(2 + metricIndex);
        output.getCell(`${col}${lastGroupRow + 1}`).value = {
            formula: `SUM(${col}2:${col}${lastGroupRow})`,
        };
        output.getCell(`${col}${lastGroupRow + 1}`).font = { bold: true };
    });
    output.getCell(`A${lastGroupRow + 1}`).value = '总计';
    output.getCell(`A${lastGroupRow + 1}`).font = { bold: true };
}
