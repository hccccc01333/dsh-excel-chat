import { numberToColumn } from '../formula.js';
import { field, normalize } from './sheet.js';
import { bitmapNumber, softMinus } from './ocr-glyphs.js';
// Evaluate text edges, not grid lines. Sample at most 96 cells with both
// dark-on-light and light-on-dark text, ignoring empty margins.
export function imageQuality(data, width, xs, ys) {
    const samples = [];
    const cols = xs.length - 1, count = cols * (ys.length - 1);
    for (let i = 0; i < count; i += Math.ceil(count / 96)) {
        const c = i % cols, r = Math.floor(i / cols);
        const x0 = xs[c] + 4, x1 = xs[c + 1] - 4, y0 = ys[r] + 4, y1 = ys[r + 1] - 4;
        let min = 255, max = 0, edge = 0;
        for (let y = y0; y < y1; y++)
            for (let x = x0; x < x1; x++) {
                const p = y * width + x, v = data[p];
                min = Math.min(min, v);
                max = Math.max(max, v);
                if (x > x0)
                    edge = Math.max(edge, Math.abs(v - data[p - 1]));
                if (y > y0)
                    edge = Math.max(edge, Math.abs(v - data[p - width]));
            }
        if (max - min >= 40)
            samples.push({ range: max - min, edge: edge / (max - min), height: y1 - y0 + 8 });
    }
    if (samples.length < 3)
        return;
    const median = (key) => samples.map(v => v[key]).sort((a, b) => a - b)[Math.floor(samples.length / 2)];
    if (median('range') < 108)
        return 'faint';
    if (median('edge') < 0.78)
        return 'blur';
    if (median('height') <= 28)
        return 'small';
}
// One bounded unsharp pass for blurred text. For pixelated tiny fonts,
// smooth stair steps instead. Never apply this to the user's attachment.
export function enhance(data, width, quality) {
    const result = Buffer.from(data);
    const clip = (v) => Math.max(0, Math.min(255, Math.round(v)));
    if (quality === 'faint') {
        // Contrast stretch relative to the dominant page background.
        const histogram = new Uint32Array(256);
        for (const v of data)
            histogram[v]++;
        const bg = histogram.indexOf(Math.max(...histogram));
        for (let i = 0; i < data.length; i++)
            result[i] = clip(bg + 2.5 * (data[i] - bg));
        return result;
    }
    for (let p = width + 1; p < data.length - width - 1; p++) {
        if (p % width === 0 || p % width === width - 1)
            continue;
        const center = data[p];
        const sides = data[p - width] + data[p + width] + data[p - 1] + data[p + 1];
        const corners = data[p - width - 1] + data[p - width + 1] + data[p + width - 1] + data[p + width + 1];
        const smooth = 0.16 * center + 0.12 * sides + 0.09 * corners;
        result[p] = clip(center + (quality === 'small' ? -0.6 : 2) * (center - smooth));
    }
    return result;
}
const numeric = (s) => typeof normalize(s).value === 'number';
const heading = (s) => field(s) !== 'unknown' || /^(项目|学生|姓名|部门|区域|支出|成绩|产品)$/.test(s);
export function reconcile(base, other, quality, source) {
    const evidence = base.evidence ??= new Map();
    base.quality = quality;
    const headers = base.headerRow || other.headerRow;
    base.headerRow = headers;
    for (let c = 0; c < base.rows[0].length; c++) {
        const values = base.rows.slice(headers).map(row => row[c]).filter(Boolean);
        const letters = values.length >= 4 && values.filter(v => /^[A-Za-z]$/.test(v)).length >= values.length * 0.7;
        const mostlyNumeric = values.length >= 3 && values.filter(numeric).length >= values.length * 0.6;
        const boxed = values.length >= 3 && values.filter(v => /^\d[\d囗]+$/.test(v)).length >= 0.75 * values.length;
        for (let r = 0; r < base.rows.length; r++) {
            const id = numberToColumn(c + 1) + (r + 1);
            const raw = base.rows[r][c];
            let alt = other.rows[r][c];
            const crop = source.crops.get(r * base.rows[0].length + c);
            const issue = base.issues.get(id), next = other.issues.get(id);
            const original = { ...evidence.get(id), ...issue };
            const label = headers ? base.rows[headers - 1][c] : '';
            const role = field(label);
            const isNumber = role !== 'input' && (role !== 'unknown' || mostlyNumeric);
            const isCode = /编号|编码|代码|货号|条码|型号|电话|邮编|\b(?:id|sku|code|barcode|serial)\b/i.test(label);
            if (!raw && !issue && (!alt || !crop && quality !== 'faint'))
                continue;
            const boundary = issue?.reason === '内容过小或贴近边界';
            if (crop && !isCode && !boundary && r >= headers && role !== 'input') {
                const checked = (isNumber || boxed) && quality === 'small'
                    ? bitmapNumber(source.pixels, source.width, crop, raw || issue?.alternative || '')
                    : isNumber ? softMinus(source.pixels, source.width, crop, raw) : undefined;
                if (checked) {
                    const record = { ...original, reason: '低清图像笔画核对', native: original.native ?? raw, enhanced: alt };
                    base.rows[r][c] = checked;
                    evidence.set(id, record);
                    const agreed = [alt, raw && issue?.alternative].some(v => v &&
                        v.replaceAll('囗', '0').replace(/^[.、](?=\d+\.)/, '-') === checked);
                    if (agreed)
                        base.issues.delete(id);
                    else
                        base.issues.set(id, { ...record, reason: '低清数字待复核' });
                    continue;
                }
            }
            // A single CJK token in a wide heading often means the OCR engine
            // dropped part of the field name. Prefer a complete vocabulary match.
            const partial = r < headers && crop && /^[\u4e00-\u9fff]+$/.test(raw) &&
                crop.width > crop.height * (raw.length + 0.55);
            if (r < headers && issue?.alternative && heading(issue.alternative) &&
                (!raw || partial || !heading(raw)) && issue.alternative.includes(raw))
                alt = issue.alternative;
            if (raw === alt && !issue && !partial)
                continue;
            const detail = { ...original, native: original.native ?? raw, enhanced: other.rows[r][c] };
            const betterHeader = r < headers && (partial || !heading(raw)) && heading(alt);
            // A numeric column may contain a deliberate note (e.g. 待付款).
            // Require digit-like source glyphs before accepting a numeric repair.
            const digitLike = /^[0-9S囗佣.,、%+\-一]+$/.test(raw) && /[0-9囗]/.test(raw);
            const betterNumber = r >= headers && !isCode && isNumber && digitLike && !numeric(raw) && numeric(alt);
            const corroborated = !!alt && (alt === issue?.alternative || alt === issue?.supplement);
            const supported = !next || corroborated;
            const truncated = numeric(alt) && [raw, issue?.alternative ?? ''].some(v => v.replace(/[^\d囗]/g, '').length > alt.replace(/\D/g, '').length);
            const fill = !raw && alt && (r < headers || !isNumber || numeric(alt)) && (!letters || /^[A-Za-z]$/.test(alt));
            if (!boundary && !truncated && supported && !isCode && (betterNumber || betterHeader || fill)) {
                base.rows[r][c] = alt;
                const record = { ...detail, reason: '低清增强补读' };
                evidence.set(id, record);
                base.issues.delete(id);
                continue;
            }
            if (raw === alt && issue && !next && !boundary && !isCode && !letters && role !== 'input' && numeric(raw) &&
                (!issue.alternative || !numeric(issue.alternative))) {
                base.issues.delete(id);
                evidence.set(id, { ...detail, reason: '增强与原始读数一致' });
                continue;
            }
            if (issue || partial || !raw && alt || (alt && raw !== alt &&
                (numeric(alt) || !next && (r < headers || letters)))) {
                base.issues.set(id, { ...detail, reason: issue?.reason ?? (partial ? '表头可能不完整' : '增强与原始读数不同') });
            }
        }
    }
    return base;
}
