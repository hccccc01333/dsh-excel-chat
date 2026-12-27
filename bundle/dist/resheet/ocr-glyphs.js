import { normalize } from './sheet.js';
// Compare only glyphs from this screenshot. Separate characters at clear
// vertical gaps, retaining baseline and stroke positions for punctuation.
function split(data, stride, crop) {
    const { width, height, left, top, background } = crop;
    const glyphs = [];
    if (height < 7 || height > 64 || width > 1000 || background < 160)
        return glyphs;
    const contrast = (x, y) => Math.max(0, background - data[(top + y) * stride + left + x]);
    let start = -1, high = height, low = -1;
    for (let x = 0; x <= width; x++) {
        let stroke = false;
        if (x < width)
            for (let y = 0; y < height; y++)
                if (contrast(x, y) >= 0.5 * background) {
                    stroke = true;
                    high = Math.min(high, y);
                    low = Math.max(low, y);
                }
        if (stroke) {
            if (start < 0)
                start = x;
        }
        else if (start >= 0) {
            const w = x - start, h = low - high + 1;
            const pixels = new Uint8Array(w * h);
            for (let j = 0; j < h; j++)
                for (let i = 0; i < w; i++)
                    pixels[j * w + i] = contrast(start + i, high + j) * 255 / background;
            glyphs.push({ left: start, top: high, width: w, height: h, pixels });
            start = -1;
            high = height;
            low = -1;
        }
    }
    return glyphs;
}
// A flat cap, left stem, middle bar and lower right bowl distinguish a 5
// from a curved S. Reject joined strokes and small, ambiguous glyphs.
function five(g) {
    const { width: w, height: h, pixels } = g;
    if (h < 10 || w < 5 || w > h * 0.85 || w < h * 0.36)
        return false;
    const rows = Array.from({ length: h }, (_, y) => pixels.subarray(y * w, (y + 1) * w));
    const bar = (a, b) => rows.slice(Math.floor(h * a), Math.ceil(h * b))
        .some(row => row.filter(v => v >= 127).length >= w * 0.62);
    const stem = rows.slice(Math.ceil(h * 0.16), Math.floor(h * 0.4));
    const bowl = rows.slice(Math.ceil(h * 0.61), Math.floor(h * 0.81));
    return bar(0, 0.13) && bar(0.34, 0.54) && bar(0.85, 1) &&
        stem.every(row => row.slice(0, Math.ceil(w / 3)).some(v => v >= 127) && !row.slice(Math.ceil(w / 2)).some(v => v >= 127)) &&
        bowl.every(row => row.slice(Math.floor(w * 0.65)).some(v => v >= 127) && !row.slice(0, Math.floor(w / 3)).some(v => v >= 127));
}
function minus(g, h) {
    const center = (g.top + g.height / 2) / h;
    return center >= 0.36 && center <= 0.7 && g.width >= h * 0.24 && g.width <= h * 0.78 &&
        g.width >= 3 * g.height && g.pixels.filter(v => v >= 127).length >= g.width * 0.8;
}
// Require both sides of a closed oval and another pass that actually read 0.
function zero(g) {
    const { width: w, height: h, pixels } = g;
    if (w < 5 || h < 10 || w > h * 0.9)
        return false;
    for (let y = Math.ceil(h * 0.25); y < h * 0.75; y++) {
        const row = pixels.subarray(y * w, (y + 1) * w);
        if (!row.slice(0, Math.ceil(w / 3)).some(v => v >= 127) ||
            !row.slice(Math.floor(w * 2 / 3)).some(v => v >= 127) || row[Math.floor(w / 2)] >= 127)
            return false;
    }
    return true;
}
// Tiny bitmap zeros can be transcribed as the Chinese enclosure radical.
// Require an exact digit count and a closed outline with inset corners.
export function bitmapNumber(data, stride, crop, text) {
    if (crop.height > 14 || !/^\d[\d囗]{1,14}$/.test(text) || !text.includes('囗'))
        return;
    const glyphs = split(data, stride, crop);
    if (glyphs.length !== text.length)
        return;
    for (let i = 0; i < text.length; i++) {
        const g = glyphs[i], w = g.width;
        if (g.height < crop.height * 0.8)
            return;
        if (text[i] !== '囗')
            continue;
        if (!zero(g))
            return;
        for (const edge of [g.pixels.slice(0, w), g.pixels.slice(-w)]) {
            if (edge[0] >= 127 || edge[w - 1] >= 127 || edge.filter(v => v >= 127).length < w / 2)
                return;
        }
    }
    const value = text.replaceAll('囗', '0');
    if (typeof normalize(value).value === 'number')
        return value;
}
// Low contrast can turn a minus into an extra leading dot. Only inspect
// malformed two-dot readings, never a legitimate decimal like .25.
export function softMinus(data, stride, crop, text) {
    if (!/^[.、]\d+\.\d+%?$/.test(text) || crop.height < 10 || crop.height > 64 || crop.background < 160)
        return;
    let top = crop.height, bottom = -1, columns = 0;
    for (let x = 0; x < crop.width; x++) {
        let hits = 0;
        for (let y = 0; y < crop.height; y++) {
            if (crop.background - data[(crop.top + y) * stride + crop.left + x] < crop.background * 0.29)
                continue;
            hits++;
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
        }
        if (!hits && columns)
            break;
        if (hits)
            columns++;
    }
    const center = (top + bottom + 1) / (2 * crop.height);
    if (columns >= crop.height * 0.22 && columns <= crop.height * 0.66 && columns >= 1.5 * (bottom - top + 1) &&
        center > 0.38 && center < 0.7)
        return '-' + text.slice(1);
}
// Offer the isolated character to the OCR engine in a repeated strip.
// Leave a visible minus outside the strip and verify it independently.
export function isolated(data, stride, crop) {
    if (crop.width > 1.3 * crop.height)
        return;
    const glyphs = split(data, stride, crop);
    if (glyphs.length === 1 && crop.width <= crop.height * 1.05)
        return crop;
    if (glyphs.length !== 2 || !minus(glyphs[0], crop.height) || glyphs[1].height < crop.height * 0.8)
        return;
    const offset = glyphs[1].left;
    return { ...crop, left: crop.left + offset, width: crop.width - offset };
}
// Only call in numeric columns. Never derive a digit from the result of a
// formula. Both readings must agree on all digits after checking the pixels.
export function numericReading(data, stride, crop, first, second, repeat) {
    if (crop.height < 10 || crop.height > 64 || crop.width > 1000)
        return;
    const marks = split(data, stride, crop);
    if (!marks.length || marks.length > 24)
        return;
    const negative = minus(marks[0], crop.height);
    const digits = negative ? marks.slice(1) : marks;
    if (!digits.length)
        return;
    const dot = digits.findIndex(g => g.height <= crop.height * 0.23 && g.width <= crop.height * 0.25 &&
        g.top >= crop.height * 0.7 && g.width / g.height >= 0.6 && g.width / g.height <= 1.6);
    // Adjacent digits can touch. Verifying just a sign does not require
    // separating them when both passes agree and the literal is numeric.
    if (negative && first === second && /^一\d+(?:\.\d+)?%?$/.test(first) &&
        !/^一\d{4,}%$/.test(first) && typeof normalize('-' + first.slice(1)).value === 'number') {
        return '-' + first.slice(1);
    }
    function read(input, isolated = false) {
        let text = input;
        if (negative && five(digits[0]) && /^[\u4e00-\u9fff]/.test(input) && !input.startsWith('一') &&
            first !== second && input.length === digits.length)
            text = '-5' + input.slice(1);
        if (text.endsWith('%') && text.includes('°'))
            text = text.replace('°', '.');
        if (!/^[一−-]?[0-9SC]+(?:\.[0-9SC]+)?%?$/.test(text))
            return;
        if (/^[一−-]/.test(text)) {
            if (!negative)
                return;
            text = text.slice(1);
        }
        else if (negative && !isolated)
            return;
        if (text.endsWith('%') && !text.includes('.') && digits.length === text.length + 1 && dot > 0 && dot < text.length - 1) {
            text = text.slice(0, dot) + '.' + text.slice(dot);
        }
        if (/^[0-9SC]{4,}%$/.test(text))
            return;
        if (digits.length !== text.length || text.indexOf('.') !== dot)
            return;
        for (let i = 0; i < text.length; i++) {
            if (text[i] === 'S' && !five(digits[i]))
                return;
            if (text[i] === 'C' && (!zero(digits[i]) || ![first, second].some(v => v[i + Number(negative)] === '0')))
                return;
            if (/[0-9S]/.test(text[i]) && digits[i].height < crop.height * 0.7)
                return;
        }
        const value = (negative ? '-' : '') + text.replaceAll('S', '5').replaceAll('C', '0');
        if (typeof normalize(value).value === 'number')
            return value;
    }
    const a = read(first), b = read(second);
    if (a && a === b)
        return a;
    if (repeat && digits.length === 1 && /^\d$/.test(repeat) && (!first || !second)) {
        const v = read(repeat, true);
        if (v && (!first || a === v) && (!second || b === v))
            return v;
    }
}
export function digitReadings(data, stride, crops, first, second) {
    const samples = new Map();
    const candidates = new Map();
    const numeric = (text) => typeof normalize(text).value === 'number';
    for (const crop of crops) {
        const i = crop.index, text = first[i];
        if (!/\d/.test(text))
            continue;
        if (text !== second[i] || !numeric(text) || /^\d{4,}%$/.test(text)) {
            candidates.set(i, split(data, stride, crop));
            continue;
        }
        if (!/^[\d.,%]+$/.test(text))
            continue;
        const glyphs = split(data, stride, crop);
        if (glyphs.length !== text.length)
            continue;
        glyphs.forEach((g, j) => {
            const ch = text[j];
            if ((ch === '.' || ch === ',') !== (g.height < crop.height * 0.45))
                return;
            const key = g.width + 'x' + g.height + ch;
            const set = samples.get(key) ?? [];
            if (set.length < 16)
                set.push(g);
            samples.set(key, set);
        });
    }
    function recognize(g) {
        let best = '', first = Infinity, next = Infinity;
        for (const ch of '0123456789.,%') {
            const refs = samples.get(g.width + 'x' + g.height + ch);
            if (!refs || refs.length < 2)
                continue;
            let distance = Infinity;
            for (const ref of refs) {
                let sum = 0;
                for (let j = 0; j < g.pixels.length; j++)
                    sum += Math.abs(ref.pixels[j] - g.pixels[j]);
                distance = Math.min(distance, sum / g.pixels.length);
            }
            if (distance < first) {
                next = first;
                first = distance;
                best = ch;
            }
            else
                next = Math.min(next, distance);
        }
        return first <= 12 && next - first >= 14 ? best : '';
    }
    const readings = new Map();
    for (const [index, glyphs] of candidates) {
        if (glyphs.length < 2 || glyphs.length > 24)
            continue;
        const value = glyphs.map(recognize).join('');
        if (value.length === glyphs.length && numeric(value))
            readings.set(index, value);
    }
    return readings;
}
