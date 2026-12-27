import { inflateSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { position } from './sheet.js';
// Read only the common non-interlaced RGB(A) screenshots already admitted by
// the DSH attachment store. No resampling or re-encoding of the evidence.
function scanlines(data, width, height) {
    const png = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    if (png.length < 33 || png.toString('hex', 0, 8) !== '89504e470d0a1a0a' ||
        png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height ||
        png[24] !== 8 || ![2, 6].includes(png[25]) || png[28] !== 0 ||
        width * height > 6_000_000 || Math.max(width, height) > 16384)
        return;
    const channels = png[25] === 2 ? 3 : 4;
    const stride = width * channels + 1;
    const chunks = [];
    for (let i = 8; i + 12 <= png.length;) {
        const size = png.readUInt32BE(i);
        if (i + 12 + size > png.length || chunks.length > 4096)
            return;
        if (png.toString('ascii', i + 4, i + 8) === 'IDAT')
            chunks.push(png.subarray(i + 8, i + 8 + size));
        i += size + 12;
    }
    const size = stride * height;
    const bytes = inflateSync(Buffer.concat(chunks), { maxOutputLength: size });
    if (bytes.length !== size)
        return;
    const gray = new Uint8Array(width * height);
    for (let row = 0; row < height; row++) {
        const base = row * stride;
        const filter = bytes[base];
        if (filter > 4)
            return;
        for (let i = base + 1; filter && i < base + stride; i++) {
            const left = i > base + channels ? bytes[i - channels] : 0;
            const above = row ? bytes[i - stride] : 0;
            if (filter === 1)
                bytes[i] += left;
            else if (filter === 2)
                bytes[i] += above;
            else if (filter === 3)
                bytes[i] += (left + above) >> 1;
            else {
                const corner = row && i > base + channels ? bytes[i - stride - channels] : 0;
                const pa = Math.abs(above - corner), pb = Math.abs(left - corner);
                const pc = Math.abs(left + above - 2 * corner);
                bytes[i] += pa <= pb && pa <= pc ? left : pb <= pc ? above : corner;
            }
        }
        for (let x = 0; x < width; x++) {
            const i = base + 1 + x * channels;
            const luminance = (bytes[i] + 2 * bytes[i + 1] + bytes[i + 2]) >> 2;
            const alpha = channels === 4 ? bytes[i + 3] : 255;
            gray[row * width + x] = 255 - (255 - luminance) * alpha / 255;
        }
    }
    return gray;
}
function lines(votes, crossSize) {
    const points = [];
    // Require long, near-contiguous edges. Collapse both sides of a thin rule.
    for (let i = 1; i < votes.length; i++) {
        if (votes[i] < 0.55 * crossSize)
            continue;
        const start = i;
        // A solid two-pixel border has an edge, a flat pixel and a second
        // edge. Allow that single gap without joining separate cell rules.
        while (i + 1 < votes.length) {
            if (votes[i + 1] >= 0.55 * crossSize)
                i++;
            else if (i + 2 < votes.length && votes[i + 2] >= 0.55 * crossSize)
                i += 2;
            else
                break;
        }
        if (i - start > 4)
            return;
        points.push(Math.floor((i + start) / 2));
    }
    const end = votes.length;
    if (points.length < 2)
        return;
    if (points[0] <= 2)
        points[0] = 0;
    if (end - points.at(-1) <= 2)
        points[points.length - 1] = end;
    if (points.some((p, i) => i && p - points[i - 1] < 8))
        return;
    return points.map(p => 1000 * p / end);
}
export function detectLines(png, width, height) {
    if (!width || !height)
        return;
    let pixels;
    try {
        pixels = scanlines(png, width, height);
    }
    catch {
        return;
    }
    if (!pixels)
        return;
    return detectRules(pixels, width, height, 14) ?? embeddedGrid(pixels, width, height);
}
// A spreadsheet inside an app window can occupy much less than half of
// the screenshot. Find thin, light rules sharing a span on each axis.
// Only use an unambiguous rectangular lattice with matching endpoints.
function embeddedGrid(gray, width, height) {
    if (width < 320 || height < 160)
        return;
    function runs(size, cross, stride, step) {
        const groups = new Map();
        for (let p = 1; p < size - 1; p++) {
            let start = cross, end = -1, votes = 0;
            for (let q = 0, i = p * stride; q < cross; q++, i += step) {
                const v = gray[i];
                if (v < 180 || v > 241 || gray[i - stride] - v < 14 || gray[i + stride] - v < 14)
                    continue;
                start = Math.min(start, q);
                end = q;
                votes++;
            }
            if (votes < Math.max(60, cross * 0.1, (end - start) * 0.8))
                continue;
            const group = groups.get(end) ?? { edges: [], start, end };
            group.start = Math.min(start, group.start);
            group.edges.push(p);
            groups.set(end, group);
        }
        return [...groups.values()].filter(({ edges }) => {
            if (edges.length < 4)
                return false;
            const pitch = edges[1] - edges[0];
            return pitch >= 12 && edges.every((p, i) => Math.abs(p - edges[0] - pitch * i) <= 1);
        });
    }
    const xs = runs(width, height, 1, width);
    if (xs.length !== 1)
        return;
    const ys = runs(height, width, width, 1);
    if (ys.length !== 1)
        return;
    function axis(edges, start, end, size) {
        if (Math.abs(edges.at(-1) - end) > 3)
            return;
        // Row/column index strips may replace the first line with a fill.
        if (Math.abs(edges[0] - start) > 3) {
            const first = 2 * edges[0] - edges[1];
            if (first < 0 || Math.abs(first - start) > 3)
                return;
            edges = [first, ...edges];
        }
        return edges.map(p => 1000 * p / size);
    }
    const x = axis(xs[0].edges, ys[0].start, ys[0].end, width);
    const y = axis(ys[0].edges, xs[0].start, xs[0].end, height);
    return x && y ? { x, y } : undefined;
}
// DSH's local attachment package ships Sharp. Keep the dependency optional
// for lightweight hosts. Only inspect the grayscale plane, leaving the JPEG
// attachment used for evidence and model input untouched.
export async function detectJpegLines(bytes, width, height) {
    if (width <= 0 || height <= 0 || width * height > 6_000_000 || Math.max(width, height) > 16384 ||
        bytes[0] !== 0xff || bytes[1] !== 0xd8)
        return;
    try {
        const fromHost = createRequire(import.meta.resolve('@deepseek-ai/dsh-attachment'));
        const sharp = fromHost('sharp');
        const image = sharp(bytes, { limitInputPixels: 6_000_000, failOn: 'error' });
        const meta = await image.metadata();
        if (meta.format !== 'jpeg' || meta.width !== width || meta.height !== height || (meta.orientation ?? 1) !== 1)
            return;
        const pixels = await image.greyscale().raw().toBuffer();
        if (pixels.length === width * height)
            return detectRules(pixels, width, height, 28);
    }
    catch { /* Use model coordinates if this host has no JPEG decoder. */ }
}
function detectRules(pixels, width, height, threshold) {
    const vertical = new Uint32Array(width), horizontal = new Uint32Array(height);
    // JPEG compression can erase a horizontal rule or alternate its contrast
    // with the block phase. Keep the stricter edge threshold for other images.
    const faint = threshold === 28 ? new Uint32Array(height) : undefined;
    for (let i = 0; i < pixels.length; i++) {
        if (i % width && Math.abs(pixels[i] - pixels[i - 1]) >= threshold)
            vertical[i % width]++;
        if (i < width)
            continue;
        const contrast = Math.abs(pixels[i] - pixels[i - width]);
        if (contrast >= threshold)
            horizontal[Math.floor(i / width)]++;
        if (faint && contrast >= 21)
            faint[Math.floor(i / width)]++;
    }
    const x = lines(vertical, height);
    let y = lines(horizontal, width);
    if (!x || !y)
        return;
    if (faint) {
        const expanded = lines(faint, width);
        // Require a real edge across most of the image, a regular pitch below
        // the header, and every strong edge still present within two pixels.
        if (expanded && expanded.length > y.length && expanded.length >= 5) {
            const pitch = expanded[2] - expanded[1];
            const regular = expanded.slice(2).every((v, i) => Math.abs(v - expanded[i + 1] - pitch) < pitch * 0.08);
            let j = 0;
            for (const v of expanded)
                if (Math.abs(v - y[j]) * height <= 2000)
                    j++;
            if (regular && j === y.length) {
                y = expanded;
                horizontal.set(faint);
            }
        }
    }
    // A merged heading may have a partial divider at the normal row pitch.
    // Recover it only when there is an actual long edge in the gap.
    if (y.length >= 5) {
        const pitch = y[2] - y[1];
        if (Math.abs(y[1] - y[0] - 2 * pitch) < 0.08 * pitch &&
            y.slice(2).every((v, i) => Math.abs(v - y[i + 1] - pitch) < 0.08 * pitch)) {
            const middle = (y[0] + y[1]) / 2;
            const px = Math.round(middle * height / 1000);
            const span = (x.at(-1) - x[0]) * width / 1000;
            if (horizontal[px - 1] >= 0.3 * span && horizontal[px + 1] >= 0.3 * span)
                y.splice(1, 0, middle);
        }
    }
    const grid = { x, y };
    const hint = gridHint(grid);
    if (!hint)
        return grid;
    const full = completeGeometry(grid, hint);
    if (!full)
        return grid;
    // A blank next to a label (especially a total) is often mistaken for
    // a merge. Require a continuous, fixed-position edge inside that row.
    const xs = full.x.map(v => Math.round(v * width / 1000));
    const ys = full.y.map(v => Math.round(v * height / 1000));
    const dividers = ys.slice(1).map((end, r) => {
        const result = new Uint8Array(hint.columns);
        const top = ys[r] + 3, bottom = end - 3;
        if (bottom - top < 10)
            return result;
        for (let c = 1; c < hint.columns; c++) {
            for (let dx = -2; dx <= 2; dx++) {
                let hits = 0;
                for (let y = top; y < bottom; y++) {
                    const k = y * width + xs[c] + dx;
                    if (Math.abs(pixels[k] - pixels[k - 1]) >= threshold)
                        hits++;
                }
                if (hits >= (bottom - top) * 0.95) {
                    result[c] = 1;
                    break;
                }
            }
        }
        return result;
    });
    if (hint.rows < 48)
        return { ...grid, dividers };
    // Never cut a vertical merge. Require evidence of a separator across
    // every column, not just the majority vote used for detecting a row.
    const cuts = [];
    for (let row = 1; row < hint.rows; row++) {
        const cy = Math.round(full.y[row] * height / 1000);
        const continuous = xs.slice(1).every((end, c) => {
            const left = xs[c] + 2, right = end - 2;
            if (right <= left)
                return false;
            let hits = 0;
            for (let i = left; i < right; i++) {
                for (let j = cy - 2; j <= cy + 2; j++) {
                    const k = j * width + i;
                    if (Math.abs(pixels[k] - pixels[k - width]) >= threshold) {
                        hits++;
                        break;
                    }
                }
            }
            return hits >= (right - left) * 0.8;
        });
        if (continuous)
            cuts.push(row);
    }
    return { ...full, cuts, dividers };
}
// A flush crop can omit its last line. For a pre-recognition hint require
// a repeating pitch all the way to that missing edge.
function hintedCount(edges) {
    const first = edges[0], last = edges.at(-1);
    if ((first === 0) === (last === 1000))
        return edges.length - 1;
    const pitch = (last - first) / (edges.length - 1);
    const gap = first === 0 ? 1000 - last : first;
    if (edges.length < 3 || Math.abs(gap - pitch) > pitch * 0.1 ||
        edges.some((p, i) => i && Math.abs(p - edges[i - 1] - pitch) > pitch * 0.1))
        return 0;
    return edges.length;
}
export function gridHint(lines) {
    if (!lines)
        return;
    // In a multi-tier heading a short horizontal divider may fall below
    // the vote threshold. Do not prompt the model with a truncated count.
    const gaps = lines.y.slice(1).map((p, i) => p - lines.y[i]);
    const pitch = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
    if (gaps.length >= 3 && gaps.some(gap => gap >= 1.8 * pitch))
        return;
    const rows = hintedCount(lines.y), columns = hintedCount(lines.x);
    if (rows >= 2 && columns >= 2 && rows <= 2000 && columns <= 64 && rows * columns <= 12000) {
        return { rows, columns };
    }
}
function confirmed(edges, count) {
    if (edges.length === count + 1)
        return edges;
    if (edges.length !== count)
        return;
    if (edges[0] === 0 && edges.at(-1) !== 1000)
        return [...edges, 1000];
    if (edges[0] !== 0 && edges.at(-1) === 1000)
        return [0, ...edges];
}
export function completeGeometry(lines, hint) {
    const x = confirmed(lines.x, hint.columns), y = confirmed(lines.y, hint.rows);
    return x && y ? { x, y } : undefined;
}
/** A local hint never overrides the number of cells transcribed by the provider. */
export function applyLines(grid, lines) {
    const table = grid;
    const rows = table?.rows?.length, cols = table?.rows?.[0]?.length;
    if (!lines || !rows || !cols)
        return grid;
    const x = confirmed(lines.x, cols), y = confirmed(lines.y, rows);
    if (!x || !y)
        return grid;
    const { dividers } = lines;
    if (dividers?.length === rows && dividers[0].length === cols && Array.isArray(table.mergedRanges) &&
        table.mergedRanges.length <= rows * cols) {
        const mergedRanges = table.mergedRanges.filter(range => {
            const [a, b, extra] = range.split(':');
            if (extra !== undefined || !b)
                return true;
            const start = position(a), end = position(b);
            if (start.row !== end.row || start.row > rows || end.col > cols || end.col <= start.col)
                return true;
            return !dividers[start.row - 1].slice(start.col, end.col).every(Boolean);
        });
        return { ...table, x, y, mergedRanges };
    }
    return { ...table, x, y };
}
export function alignGrid(grid, png, width, height) {
    return applyLines(grid, detectLines(png, width, height));
}
