import { inferFormulas } from './inference.js';
import { readLocal, sharpHost } from './local-ocr.js';
import { parseGrid, position } from './sheet.js';
import { enhance } from './enhance.js';
// Re-encode only the interiors of the selected cells on a blank canvas.
// There is no full-image fallback, even on decoder, provider or schema errors.
export async function reviewStrip(data, cells, signal, quality) {
    const sharp = sharpHost();
    const original = sharp(data, { limitInputPixels: 6_000_000, failOn: 'error' });
    const overlays = [];
    for (const [index, { bbox }] of cells.entries()) {
        signal?.throwIfAborted();
        const left = Math.ceil(bbox.x) + 1, top = Math.ceil(bbox.y) + 1;
        const width = Math.floor(bbox.x + bbox.width) - 1 - left, height = Math.floor(bbox.y + bbox.height) - 1 - top;
        if (width < 3 || height < 3)
            throw new Error('单元格区域过小');
        // Crop before filtering. Even the enhancement kernel cannot sample
        // neighbouring cells. The pair always refers to the same source box.
        const crop = original.clone().extract({ left, top, width, height });
        const options = { fit: 'contain', background: 'white' };
        const input = await crop.clone().resize(372, 72, options).png().toBuffer();
        const y = index * 84 + 6;
        overlays.push({ input, left: 6, top: y });
        if (quality) {
            const gray = await crop.flatten({ background: 'white' }).greyscale().raw().toBuffer();
            const extra = await sharp(enhance(gray, width, quality), { raw: { width, height, channels: 1 } })
                .resize(372, 72, options).png().toBuffer();
            overlays.push({ input: extra, left: 390, top: y });
        }
    }
    return sharp({ create: { width: quality ? 768 : 384, height: 84 * cells.length, channels: 3, background: '#c3cbd1' } })
        .composite(overlays).png().toBuffer();
}
// Spend the crop budget on cells that can change the interpretation of
// a whole column or affect multiple outputs. Never add an unflagged input.
function reviewPlan(sheet, issues, conflicts) {
    const uses = new Map();
    const related = new Set();
    for (const group of sheet.formulas) {
        for (const [target, expression] of Object.entries(group.expressions)) {
            for (const source of expression.match(/[A-Z]+[0-9]+/g) ?? []) {
                if (!issues.has(source))
                    continue;
                uses.set(source, (uses.get(source) ?? 0) + 1);
                if (conflicts.has(target))
                    related.add(source);
            }
        }
    }
    const candidates = sheet.cells.filter(c => !c.coveredBy && issues.has(c.address));
    const ranked = candidates.map(cell => {
        const { row, col } = position(cell.address);
        const header = row <= sheet.headerRow;
        const numeric = typeof cell.value === 'number';
        const metric = !['input', 'unknown'].includes(sheet.fields[col - 1]);
        const risk = conflicts.has(cell.address) ? 100 : related.has(cell.address) ? 90 :
            header && (!cell.rawText || !metric) ? 80 : !cell.rawText ? 75 :
                metric && !numeric ? 65 : header ? 55 : metric || numeric ? 45 : 20;
        return { cell, score: risk + Math.min(8, uses.get(cell.address) ?? 0) };
    });
    const limit = Math.min(12, Math.floor(sheet.cells.length / 4));
    const selected = ranked.sort((a, b) => b.score - a.score).slice(0, limit).map(item => item.cell);
    return { selected, deferred: candidates.length - selected.length };
}
export function readReview(output, count) {
    const values = output?.values;
    if (!Array.isArray(values) || values.length !== count ||
        values.some(v => v !== null && (typeof v !== 'string' || v.length > 4096)))
        throw new Error('局部复核格式不完整');
    return values;
}
export async function verifyLocal(grid, source, id, infer, review, signal) {
    const sheet = parseGrid(grid, source, id);
    for (const c of sheet.cells)
        if (grid.evidence?.has(c.address))
            c.ocr = grid.evidence.get(c.address);
    signal?.throwIfAborted();
    const issues = structuredClone(grid.issues);
    const conflicts = new Set();
    let analysis = sheet;
    if (infer && review) {
        analysis = inferFormulas(structuredClone(sheet));
        for (const cell of analysis.cells) {
            if (cell.status === 'conflict') {
                conflicts.add(cell.address);
                if (!issues.has(cell.address))
                    issues.set(cell.address, { reason: '与其他行的计算规律不符' });
            }
        }
    }
    const suspects = sheet.cells.filter(c => issues.has(c.address));
    const recognition = { mode: review ? 'hybrid' : 'local', reviewed: 0, failed: 0 };
    sheet.recognition = recognition;
    if (grid.quality)
        recognition.enhancedPages = 1;
    let visionMs = 0;
    const { selected, deferred } = review ? reviewPlan(analysis, issues, conflicts) : { selected: [], deferred: 0 };
    if (deferred)
        recognition.deferred = deferred;
    if (review && selected.length) {
        const start = performance.now();
        try {
            signal?.throwIfAborted();
            const values = readReview(await review(selected), selected.length);
            signal?.throwIfAborted();
            values.forEach((v, i) => {
                if (v === null) {
                    recognition.failed++;
                    return;
                }
                issues.get(selected[i].address).review = v;
                recognition.reviewed++;
            });
        }
        catch {
            signal?.throwIfAborted();
            recognition.failed = selected.length;
        }
        visionMs = Math.round(performance.now() - start);
    }
    for (const cell of suspects) {
        const evidence = issues.get(cell.address);
        cell.ocr = { ...cell.ocr, ...evidence };
        // An agreement never validates arithmetic. A disagreement is evidence,
        // not an edit. Keep the local transcription until the user decides.
        const disagrees = evidence.review !== undefined && evidence.review !== cell.rawText;
        if (disagrees || (evidence.review === undefined && !conflicts.has(cell.address)) ||
            (evidence.review === '' && cell.rawText === '')) {
            sheet.warnings.push({ address: cell.address, message: disagrees ? '本地 OCR 与局部复核不一致' : evidence.reason });
        }
    }
    return { sheet, visionMs };
}
export async function recognizeOcr(data, source, id, lines, store, infer, review, signal) {
    const grid = await readLocal(data, source.width, source.height, lines, signal);
    let calls = 0;
    const result = await verifyLocal(grid, source, id, infer, review ? async (cells) => {
        const strip = await reviewStrip(data, cells, signal, grid.quality);
        signal?.throwIfAborted();
        const ref = await store.saveImage({ data: strip, mediaType: 'image/png', name: 'resheet-review.png' });
        signal?.throwIfAborted();
        calls++;
        return review(ref, cells.length, signal);
    } : undefined, signal);
    return { ...result, calls };
}
