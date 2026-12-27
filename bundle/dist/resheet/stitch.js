import { parseGrid, position } from './sheet.js';
function rowsOf(sheet) {
    return Array.from({ length: sheet.rows }, (_, i) => sheet.cells.slice(i * sheet.columns, (i + 1) * sheet.columns));
}
function overlap(left, right, count, page, anchors) {
    const matches = (n) => n <= left.length && n <= right.length &&
        left.slice(left.length - n).every((key, i) => key === right[i]);
    if (count !== undefined) {
        if (!Number.isInteger(count) || count < 0 || !matches(count)) {
            throw new Error(`第 ${page} 张与上一张的指定重叠行不一致，请核对顺序、数字和行数`);
        }
        return count;
    }
    // Never deduplicate globally. An exact run must touch both edges and have
    // two independent anchors. Repeated runs can otherwise erase real records.
    const candidates = [];
    for (let n = 1; n <= Math.min(left.length, right.length); n++) {
        if (left[left.length - n] === right[0] && matches(n))
            candidates.push(n);
        if (candidates.length > 1)
            break;
    }
    const unique = (rows) => {
        const counts = new Map();
        for (const key of rows)
            counts.set(key, (counts.get(key) ?? 0) + 1);
        return (key) => counts.get(key) === 1;
    };
    const n = candidates[0];
    if (candidates.length === 1 && n >= 2 &&
        right.slice(0, n).filter(unique(left)).filter(unique(right)).filter(key => anchors.has(key)).length >= 2)
        return n;
    throw new Error(`第 ${page} 张与上一张无法唯一确定重叠行。请按顺序重发，保留至少两条不同的完整重叠记录，或由用户确认每对相邻图片的重叠数据行数 overlapRows（不含表头，无重叠填 0）。`);
}
/** All pages have been validated separately. Remap evidence first, then
 * normalize under the first header so IDs on headerless pages remain text. */
export function stitch(sheets, counts) {
    const first = sheets[0];
    const { columns, headerRow } = first;
    const pages = [];
    const rows = [];
    const boxes = [];
    const evidence = new Map();
    const confidence = {};
    const uncertain = new Set();
    const mergedRanges = [];
    const headers = rowsOf(first).slice(0, headerRow).map(row => JSON.stringify(row.map(c => c.rawText)));
    let previous = [];
    for (const [i, sheet] of sheets.entries()) {
        const fail = (reason) => { throw new Error(`第 ${i + 1} 张截图${reason}，请核对后重新发送`); };
        if (sheet.columns !== columns)
            fail('列数不一致');
        const physical = rowsOf(sheet);
        const keys = physical.map(row => JSON.stringify(row.map(c => c.rawText)));
        const h = headers.every((key, j) => keys[j] === key) ? headerRow : 0;
        const body = keys.slice(h);
        if (!body.length)
            fail('缺少数据行');
        if (i && !h && sheet.headerRow && !previous.includes(keys[0]))
            fail('表头不一致或缺失，请保留相同表头或重叠记录');
        const anchors = new Set(keys.filter((_, r) => physical[r].filter(c => c.rawText.trim()).length >= 2));
        const n = i ? overlap(previous, body, counts?.[i - 1], i + 1, anchors) : 0;
        if (n === body.length)
            fail('没有新增记录，可能重复或顺序错误');
        const skip = i ? h + n : 0;
        const start = rows.length;
        if (start + sheet.rows - skip > Math.min(2000, Math.floor(12000 / columns)))
            fail('拼接后超出 2000 行或 12000 格');
        const rowMap = keys.map((_, j) => j < h ? j + 1 : start + j - skip + 1);
        const remap = (a) => a.replace(/\d+$/, r => String(rowMap[Number(r) - 1]));
        const repeats = new Set();
        for (const range of sheet.mergedRanges) {
            const [a, b] = range.split(':');
            const top = position(a).row, bottom = position(b).row;
            if ((top <= skip && bottom > skip) || (top <= h && bottom > h))
                fail('合并区域跨越拼接边界');
            const mapped = remap(a) + ':' + remap(b);
            if (top <= skip)
                repeats.add(mapped);
            else
                mergedRanges.push(mapped);
        }
        if (i) {
            const repeatedRows = new Set(rowMap.slice(0, skip));
            for (const range of mergedRanges) {
                const [a, b] = range.split(':').map(position);
                if (a.row <= start && (repeatedRows.has(a.row) || repeatedRows.has(b.row)) && !repeats.delete(range)) {
                    fail('重复区域合并结构不一致');
                }
            }
            if (repeats.size)
                fail('重复区域合并结构不一致');
        }
        for (const [j, row] of physical.entries()) {
            if (j >= skip) {
                rows.push(row.map(c => c.rawText));
                boxes.push(...row.map(c => c.bbox));
            }
            for (const c of row)
                if (c.ocr) {
                    const address = remap(c.address);
                    if (!evidence.has(address) || c.ocr.review !== undefined &&
                        (c.ocr.review !== c.rawText || evidence.get(address)?.review === undefined))
                        evidence.set(address, c.ocr);
                }
            for (const c of row)
                if (c.confidence !== null) {
                    const address = remap(c.address);
                    confidence[address] = Math.min(confidence[address] ?? 1, c.confidence);
                }
        }
        for (const warning of sheet.warnings)
            uncertain.add(remap(warning.address));
        pages.push({ width: sheet.source.width, height: sheet.source.height, headerRows: h,
            overlapRows: n, rowMap, repeatedBoxes: sheet.cells.slice(0, skip * columns).map(c => c.bbox) });
        previous = body;
    }
    const edges = (n) => Array.from({ length: n + 1 }, (_, i) => i * 1000 / n);
    const result = parseGrid({ rows, x: edges(columns), y: edges(rows.length), headerRow, fields: first.fields,
        mergedRanges, confidence, uncertain: [...uncertain] }, { ...first.source, pages }, first.id);
    result.cells.forEach((cell, i) => {
        cell.bbox = boxes[i];
        if (evidence.has(cell.address))
            cell.ocr = evidence.get(cell.address);
    });
    if (first.recognition)
        result.recognition = {
            mode: first.recognition.mode,
            reviewed: sheets.reduce((sum, s) => sum + (s.recognition?.reviewed ?? 0), 0),
            failed: sheets.reduce((sum, s) => sum + (s.recognition?.failed ?? 0), 0),
            enhancedPages: sheets.reduce((sum, s) => sum + (s.recognition?.enhancedPages ?? 0), 0),
            deferred: sheets.reduce((sum, s) => sum + (s.recognition?.deferred ?? 0), 0),
        };
    return result;
}
