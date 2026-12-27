import { createRequire } from 'node:module';
import { numberToColumn } from '../formula.js';
import { position } from './sheet.js';
// Balance the last band as well as the first. Bound provider fan-out even
// for a spurious line detection on a large image.
export function planBands(grid) {
    const n = grid.y.length - 1, columns = grid.x.length - 1;
    if (n < 48 || !grid.cuts?.length || columns < 2 || columns > 32)
        return;
    const size = Math.min(32, Math.floor(224 / columns));
    const count = Math.ceil(n / size);
    if (count > 8)
        return;
    const bands = [];
    let start = 0;
    for (let i = 1; i < count; i++) {
        const ideal = Math.round(i * n / count);
        const end = grid.cuts.filter(c => c > start && Math.abs(c - ideal) <= Math.floor(size / 5))
            .sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))[0];
        if (!end)
            return;
        bands.push({ start, end });
        start = end;
    }
    bands.push({ start, end: n });
    return bands;
}
export class IncompleteGrid extends Error {
}
function section(value, band, columns) {
    const block = value;
    const count = band.end - band.start;
    if (!Array.isArray(block?.rows) || block.rows.length !== count ||
        block.rows.some(row => !Array.isArray(row) || row.length !== columns ||
            row.some(v => typeof v !== 'string' || v.length > 4096))) {
        throw new IncompleteGrid('分段行列数或文本格式不符');
    }
    if (!band.start && block.headerRow !== undefined &&
        (!Number.isInteger(block.headerRow) || block.headerRow < 0 || block.headerRow > count)) {
        throw new IncompleteGrid('分段表头超出范围');
    }
    function shift(address) {
        const { row, col } = position(address);
        if (row > count || col > columns)
            throw new IncompleteGrid('分段单元格超出范围');
        return numberToColumn(col) + (band.start + row);
    }
    const mergedRanges = (block.mergedRanges ?? []).map(range => {
        const parts = range.split(':');
        if (parts.length !== 2)
            throw new IncompleteGrid('分段合并范围无效');
        return parts.map(shift).join(':');
    });
    return {
        rows: block.rows, headerRow: block.headerRow, fields: block.fields, mergedRanges,
        uncertain: (block.uncertain ?? []).map(shift),
        confidence: Object.fromEntries(Object.entries(block.confidence ?? {}).map(([id, v]) => [shift(id), v])),
    };
}
export async function readBands(bands, columns, crop, provider, signal) {
    const controller = new AbortController();
    const active = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
    const blocks = [];
    let cursor = 0, calls = 0, retries = 0;
    async function worker() {
        while (cursor < bands.length) {
            active.throwIfAborted();
            const index = cursor++, band = bands[index];
            const image = await crop(band);
            for (let attempt = 0;; attempt++) {
                active.throwIfAborted();
                try {
                    calls++;
                    const value = await provider.recognize(image, active, {
                        rows: band.end - band.start, columns, section: band.start ? 'body' : 'first',
                    });
                    active.throwIfAborted();
                    blocks[index] = section(value, band, columns);
                    break;
                }
                catch (error) {
                    active.throwIfAborted();
                    if (error instanceof IncompleteGrid && !attempt && retries < 2) {
                        retries++;
                        continue;
                    }
                    const message = error instanceof Error ? error.message : '识别失败';
                    throw new Error(`长表第 ${band.start + 1}–${band.end} 行未完成，未生成残缺表格。${message}`);
                }
            }
        }
    }
    try {
        await Promise.all([worker(), worker()]);
    }
    catch (error) {
        controller.abort(error);
        throw error;
    }
    // Concatenate by physical position, never by row contents. Legitimate
    // duplicate transactions on opposite sides of a cut must both survive.
    return {
        grid: {
            rows: blocks.flatMap(b => b.rows), headerRow: blocks[0].headerRow, fields: blocks[0].fields,
            mergedRanges: blocks.flatMap(b => b.mergedRanges ?? []),
            uncertain: blocks.flatMap(b => b.uncertain ?? []),
            confidence: Object.assign({}, ...blocks.map(b => b.confidence)),
        },
        parts: bands.length, calls, retries,
    };
}
export async function recognizeLongTable(grid, data, image, store, provider, signal) {
    const bands = planBands(grid);
    if (!bands)
        return;
    let raster;
    try {
        const sharp = createRequire(import.meta.resolve('@deepseek-ai/dsh-attachment'))('sharp');
        raster = sharp(data, { limitInputPixels: 6_000_000, failOn: 'error' });
        const meta = await raster.metadata();
        if (meta.width !== image.width || meta.height !== image.height || (meta.orientation ?? 1) !== 1)
            return;
    }
    catch {
        return;
    } // No host decoder: retain the single-image path.
    const left = Math.round(grid.x[0] * image.width / 1000);
    const width = Math.round(grid.x.at(-1) * image.width / 1000) - left;
    const y = grid.y.map(p => Math.round(p * image.height / 1000));
    return readBands(bands, grid.x.length - 1, async ({ start, end }) => {
        const bytes = await raster.clone().extract({ left, width, top: y[start], height: y[end] - y[start] }).png().toBuffer();
        signal?.throwIfAborted();
        return store.saveImage({ data: bytes, mediaType: 'image/png', name: `resheet-rows-${start + 1}-${end}.png` });
    }, provider, signal);
}
