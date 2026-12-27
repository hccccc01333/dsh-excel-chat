import { createRequire } from 'node:module';
import { numberToColumn } from '../formula.js';
import { completeGeometry, gridHint } from './grid-lines.js';
import { field, normalize } from './sheet.js';
import { digitReadings, isolated, numericReading } from './ocr-glyphs.js';
import { windowsOcr } from './windows-ocr.js';
import { enhance, imageQuality, reconcile } from './enhance.js';
import { regions } from './ocr-layout.js';
// Codes may legitimately mix letters and numbers. Flag an outlier, never
// synthesize a letter from its position or the surrounding sequence.
export function singleLetterColumn(values) {
    const filled = values.filter(Boolean);
    return filled.length >= 5 && filled.filter(v => /^[A-Za-z]$/.test(v)).length >= 0.8 * filled.length;
}
export function sharpHost() {
    try {
        return createRequire(import.meta.resolve('@deepseek-ai/dsh-attachment'))('sharp');
    }
    catch {
        throw new Error('本地 OCR 需要 DSH 的 Sharp 图片组件');
    }
}
function shade(value, background) {
    const contrast = background < 128 ? value - background : background - value;
    return 255 - Math.min(255, Math.max(0, contrast - 12) * 255 / (Math.max(background, 255 - background) - 12));
}
// Find the text inside each cell without touching the attachment. Whiten
// rules and reverse light-on-dark headings before the system OCR pass.
function ink(pixels, stride, xs, ys, issues, boxes) {
    const crops = [];
    const columns = xs.length - 1;
    for (let r = 0; r < ys.length - 1; r++)
        for (let c = 0; c < columns; c++) {
            const box = boxes.get(r * columns + c);
            if (!box)
                continue;
            const x0 = xs[c] + 2, x1 = box.right - 2, y0 = ys[r] + 2, y1 = box.bottom - 2;
            const address = numberToColumn(c + 1) + (r + 1);
            const sample = [];
            for (let x = x0; x < x1; x += 3)
                sample.push(pixels[y0 * stride + x], pixels[(y1 - 1) * stride + x]);
            sample.sort((a, b) => a - b);
            const background = sample[Math.floor(sample.length / 2)];
            let left = x1, right = x0, top = y1, bottom = y0, count = 0;
            for (let y = y0; y < y1; y++)
                for (let x = x0; x < x1; x++) {
                    if (shade(pixels[y * stride + x], background) > 175)
                        continue;
                    left = Math.min(left, x);
                    right = Math.max(right, x);
                    top = Math.min(top, y);
                    bottom = Math.max(bottom, y);
                    count++;
                }
            if (!count)
                continue;
            if (count < 4 || left === x0 || right === x1 - 1 || top === y0 || bottom === y1 - 1) {
                issues.set(address, { reason: '内容过小或贴近边界' });
            }
            crops.push({ index: r * columns + c, background, left, top, width: right - left + 1, height: bottom - top + 1 });
        }
    return crops;
}
const pitch = 72;
// A single isolated letter may be ignored by the system OCR. Put two
// artificial zeroes OUTSIDE the source rectangle and discard their boxes.
function flank(buffer, stride, cx, cy, height) {
    for (let j = -height; j <= height; j++)
        for (let i = -height; i <= height; i++) {
            const d = (i / (height * 0.29)) ** 2 + (j / (height * 0.5)) ** 2;
            if (d <= 1 && d >= 0.52)
                buffer[(cy + j) * stride + cx + i] = 0;
        }
}
// Assemble bounded OCR pages with a known mapping to cells. Coordinates on
// these transient pages must never be used as the source image coordinates.
async function render(pixels, stride, crops, columns, pass, signal) {
    if (!crops.length)
        return [];
    const sharp = sharpHost();
    const blocks = [];
    let canvas = Buffer.alloc(2048 * 1728, 255), slots = [], x = 0, y = 0;
    async function flush() {
        if (!slots.length)
            return;
        const height = y + pitch;
        const png = await sharp(canvas.subarray(0, 2048 * height), { raw: { width: 2048, height, channels: 1 } }).png().toBuffer();
        blocks.push({ png, slots });
        slots = [];
        canvas.fill(255);
        x = 0;
        y = 0;
    }
    for (const crop of crops) {
        signal?.throwIfAborted();
        const second = pass === 'second', repeat = pass === 'repeat';
        const size = repeat || pass === 'check' ? 44 : crop.index < columns ? (second ? 33 : 44) : second ? 30 : 36;
        const scale = Math.min(size / crop.height, 1850 / crop.width, 5);
        const width = Math.max(1, Math.round(crop.width * scale)), height = Math.max(1, Math.round(crop.height * scale));
        const short = !repeat && width <= height * 1.05;
        const padding = short ? 64 : 30;
        const span = repeat ? 3 * width + 8 : width;
        if (x + span + 2 * padding > 2048) {
            if (y + pitch * 2 > 1728)
                await flush();
            else {
                x = 0;
                y += pitch;
            }
        }
        const left = x + padding, top = y + Math.floor((pitch - height) / 2);
        const src = Buffer.alloc(crop.width * crop.height);
        for (let j = 0; j < crop.height; j++)
            for (let i = 0; i < crop.width; i++) {
                src[j * crop.width + i] = shade(pixels[(crop.top + j) * stride + crop.left + i], crop.background);
            }
        const text = await sharp(src, { raw: { width: crop.width, height: crop.height, channels: 1 } })
            .resize(width, height, { fit: 'fill' }).greyscale().raw().toBuffer();
        for (let k = 0; k < (repeat ? 3 : 1); k++) {
            for (let j = 0; j < height; j++)
                text.copy(canvas, (top + j) * 2048 + left + k * (width + 4), j * width, (j + 1) * width);
        }
        if (short) {
            const gap = Math.round(height * 0.65);
            flank(canvas, 2048, left - gap, y + pitch / 2, height);
            flank(canvas, 2048, left + width + gap, y + pitch / 2, height);
        }
        slots.push({ index: crop.index, left, top, width: span, height, words: [] });
        x += span + 2 * padding;
    }
    await flush();
    return blocks;
}
function decode(slots, words, result) {
    for (const w of words) {
        const x = w.x + w.width / 2, y = w.y + w.height / 2;
        const slot = slots.find(s => x >= s.left - 2 && x <= s.left + s.width + 2 && y >= s.top - 2 && y <= s.top + s.height + 2);
        if (slot)
            slot.words.push(w);
    }
    for (const slot of slots) {
        const line = slot.words.sort((a, b) => a.x - b.x);
        result[slot.index] = line.map((w, i) => {
            let text = w.text.normalize('NFKC');
            // Chinese OCR often returns the same glyph for ',' and '.'. Use
            // the actual aspect of a detached punctuation mark between digits.
            if ((text === ',' || text === '、') && w.height <= w.width * 1.28 && /\d$/.test(line[i - 1]?.text) && /^\d/.test(line[i + 1]?.text))
                text = '.';
            if (i && w.x - line[i - 1].x - line[i - 1].width > slot.height * 0.26 &&
                /[a-z]$/i.test(line[i - 1].text) && /^[a-z]/i.test(text))
                text = ' ' + text;
            return text;
        }).join('');
    }
}
export async function readLocal(data, width, height, lines, signal) {
    const hint = gridHint(lines);
    const grid = hint && lines && completeGeometry(lines, hint);
    if (!grid || !hint)
        throw new Error('本地 OCR 需要边框连续的单张矩形表格，请裁剪或换用清晰截图。未发送图片到视觉模型');
    const sharp = sharpHost();
    const image = sharp(data, { limitInputPixels: 6_000_000, failOn: 'error' });
    const meta = await image.metadata();
    if (meta.width !== width || meta.height !== height || (meta.orientation ?? 1) !== 1)
        throw new Error('请先校正图片方向再使用本地 OCR');
    const pixels = await image.flatten({ background: 'white' }).greyscale().raw().toBuffer();
    const xs = grid.x.map(v => Math.round(v * width / 1000)), ys = grid.y.map(v => Math.round(v * height / 1000));
    const { boxes, mergedRanges } = regions(pixels, width, xs, ys);
    const quality = imageQuality(pixels, width, xs, ys);
    const options = { width, xs, ys, boxes, mergedRanges, grid, hint };
    const normal = await prepare(pixels, options, signal);
    // A noisy enhancement must not invalidate an otherwise readable page.
    const improved = quality ? await prepare(enhance(pixels, width, quality), options, signal, !!normal) : undefined;
    if (!normal && !improved)
        throw new Error('本地 OCR 每张截图支持 1 至 2000 个有内容的单元格');
    const pages = [...(normal?.pages ?? []), ...(improved?.pages ?? [])];
    const words = await windowsOcr(pages, signal);
    if (!normal)
        return { ...improved.finish(words), quality };
    const base = normal.finish(words);
    if (!improved || !quality)
        return base;
    return reconcile(base, improved.finish(words.slice(normal.pages.length)), quality, { pixels, width, crops: normal.crops });
}
async function prepare(pixels, layout, signal, optional = false) {
    const { width, xs, ys, boxes, mergedRanges, grid, hint } = layout;
    const issues = new Map();
    const crops = ink(pixels, width, xs, ys, issues, boxes);
    if (!crops.length || (optional && crops.length > 2000))
        return;
    if (crops.length > 2000)
        throw new Error('本地 OCR 每张截图支持 1 至 2000 个有内容的单元格');
    const byIndex = new Map(crops.map(c => [c.index, c]));
    const singles = crops.flatMap(c => isolated(pixels, width, c) ?? []);
    const a = await render(pixels, width, crops, hint.columns, 'first', signal);
    const b = await render(pixels, width, crops, hint.columns, 'second', signal);
    const extra = await render(pixels, width, singles, hint.columns, 'repeat', signal);
    // Small runs of digits can drop out completely at one scale. Bound
    // additional work and keep all passes in the same Windows OCR process.
    const short = crops.filter(c => c.index >= hint.columns && c.height >= 10 &&
        c.width > c.height && c.width <= c.height * 2.5).slice(0, 256);
    const checks = await render(pixels, width, short, hint.columns, 'check', signal);
    const blocks = [...a, ...b, ...extra, ...checks];
    return { pages: blocks.map(b => b.png), finish, crops: byIndex };
    function finish(words) {
        const primary = Array(hint.rows * hint.columns).fill(''), secondary = [...primary];
        const repeated = [...primary], enlarged = [...primary];
        let page = 0;
        for (const [batch, readings] of [[a, primary], [b, secondary], [extra, repeated], [checks, enlarged]]) {
            for (const block of batch)
                decode(block.slots, words[page++], readings);
        }
        for (const { index } of crops) {
            const id = numberToColumn(index % hint.columns + 1) + (Math.floor(index / hint.columns) + 1);
            if (issues.has(id))
                continue;
            if (!primary[index])
                issues.set(id, { reason: '有可见内容但未识别', alternative: secondary[index] });
            else if (primary[index] !== secondary[index])
                issues.set(id, { reason: '两次本地识别不一致', alternative: secondary[index] });
        }
        const rows = Array.from({ length: hint.rows }, (_, r) => primary.slice(r * hint.columns, (r + 1) * hint.columns));
        const heading = (row) => row.some(Boolean) && !row.some(v => typeof normalize(v).value === 'number');
        const headerRow = !heading(rows[0]) ? 0 : mergedRanges.some(r => /^[A-Z]+1:/.test(r)) && heading(rows[1]) ? 2 : 1;
        const evidence = new Map();
        for (const crop of singles) {
            const i = crop.index, r = Math.floor(i / hint.columns), c = i % hint.columns;
            const id = numberToColumn(c + 1) + (r + 1);
            const ch = /^([A-Za-z0-9])\1\1$/.exec(repeated[i].replaceAll(' ', ''))?.[1];
            repeated[i] = ch ?? '';
            if (!ch || r < headerRow || !issues.has(id) || issues.get(id)?.reason === '内容过小或贴近边界')
                continue;
            // An isolated digit in a name or code could be a letter (B/8, I/1).
            // Only numeric columns below may fill such a gap.
            if (!primary[i] && /\d/.test(ch))
                continue;
            if (crop === byIndex.get(i) && (!primary[i] || primary[i] === ch) && (!secondary[i] || secondary[i] === ch)) {
                rows[r][c] = ch;
                issues.delete(id);
                evidence.set(id, { reason: '单字符重复识别核对', native: primary[i], alternative: secondary[i], supplement: ch });
            }
        }
        const glyphs = digitReadings(pixels, width, crops, primary, secondary);
        for (let c = 0; c < hint.columns; c++) {
            if (headerRow) {
                const native = rows[headerRow - 1][c];
                // A system recognizer may split the two halves of a Chinese character.
                // Rejoin only in known header vocabulary, never in user records or IDs.
                const joined = native.replaceAll('亻立', '位').replaceAll('钅肖', '销').replaceAll('氵闰', '润');
                if (joined !== native && field(joined) !== 'unknown') {
                    const id = numberToColumn(c + 1) + headerRow;
                    rows[headerRow - 1][c] = joined;
                    evidence.set(id, { native, reason: '表头偏旁合并' });
                }
            }
            const label = headerRow ? rows[headerRow - 1][c] : '';
            const role = field(label);
            const filled = rows.slice(headerRow).map(r => r[c]).filter(Boolean);
            if ((role === 'input' || role === 'unknown') && singleLetterColumn(filled)) {
                for (let r = headerRow; r < rows.length; r++) {
                    const id = numberToColumn(c + 1) + (r + 1);
                    if (/^\d$/.test(rows[r][c]) && !issues.has(id)) {
                        issues.set(id, { reason: '同列大多是单个字母，请核对数字与字母' });
                    }
                }
            }
            if (/货号|编号|代码|编码|条码|手机号|电话|邮编|证件号|序列号|\b(?:sku|id|code|barcode|serial)\b/i.test(label) && role !== 'input')
                continue;
            if (role === 'input' && filled.length >= 5) {
                // Stable ID formats help flag I/1 or O/0 confusion. Never rewrite codes.
                const pattern = (v) => v.replace(/[a-zA-Z]/g, 'A').replace(/\d/g, '9');
                const counts = new Map();
                for (const v of filled)
                    counts.set(pattern(v), (counts.get(pattern(v)) ?? 0) + 1);
                const dominant = [...counts].find(([key, n]) => key.includes('9') && n >= 0.8 * filled.length)?.[0];
                if (dominant)
                    for (let r = headerRow; r < rows.length; r++) {
                        const text = rows[r][c], id = numberToColumn(c + 1) + (r + 1);
                        if (text && /\d/.test(text) && pattern(text) !== dominant && !issues.has(id)) {
                            issues.set(id, { reason: '编号格式与同列多数记录不同' });
                        }
                    }
            }
            if (role === 'input' || (role === 'unknown' && (filled.length < 2 ||
                filled.filter(v => typeof normalize(v).value === 'number').length < filled.length * 0.5)))
                continue;
            for (let r = headerRow; r < rows.length; r++) {
                const id = numberToColumn(c + 1) + (r + 1), text = rows[r][c];
                const index = r * hint.columns + c, value = glyphs.get(index);
                const crop = byIndex.get(index);
                if (crop && issues.get(id)?.reason !== '内容过小或贴近边界' &&
                    (/[一S]/.test(text + secondary[index]) || /^-?\d{4,}%$/.test(text) || issues.has(id))) {
                    const first = primary[index], second = secondary[index], larger = enlarged[index];
                    let checked = numericReading(pixels, width, crop, first, second, repeated[index]);
                    let supplement = repeated[index] || undefined;
                    if (!checked && larger && (!first || !second) && (first || second)) {
                        checked = numericReading(pixels, width, crop, first || second, larger);
                        supplement = larger;
                    }
                    if (checked !== undefined) {
                        rows[r][c] = checked;
                        issues.delete(id);
                        evidence.set(id, { reason: '核对原图数字、负号与小数点', native: first, alternative: second, supplement });
                        continue;
                    }
                }
                if (value && (value === text || value === secondary[index] || normalize(text).dataType === 'text' ||
                    (/^\d{4,}%$/.test(text) && value.replace('.', '') === text)) &&
                    issues.get(id)?.reason !== '内容过小或贴近边界') {
                    rows[r][c] = value;
                    const detail = { reason: '同图数字字形核对', native: text, alternative: secondary[index] };
                    if (value === text || value === secondary[index]) {
                        issues.delete(id);
                        evidence.set(id, detail);
                    }
                    else
                        issues.set(id, detail);
                    continue;
                }
                if (role !== 'unknown' && text && normalize(text).dataType === 'text' && typeof normalize(secondary[index]).value === 'number') {
                    rows[r][c] = secondary[index];
                    issues.set(id, { reason: '两次读数不同，选用符合列类型的读数', native: text, alternative: secondary[index] });
                }
                if (!issues.has(id) && ((text && normalize(text).dataType === 'text') || /^\d{4,}%$/.test(text))) {
                    issues.set(id, { reason: '数值列中出现异常字符' });
                }
            }
        }
        return { ...grid, rows, headerRow, mergedRanges, issues, evidence };
    }
}
