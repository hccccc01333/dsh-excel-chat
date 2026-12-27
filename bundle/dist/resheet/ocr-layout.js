import { numberToColumn } from '../formula.js';
// Only infer a broken rule from a separator that is strongly visible in
// other cells on the same axis. Reject non-rectangular components.
export function regions(pixels, width, xs, ys) {
    const columns = xs.length - 1, rows = ys.length - 1;
    const parent = Array.from({ length: columns * rows }, (_, i) => i);
    function root(i) {
        while (parent[i] !== i) {
            parent[i] = parent[parent[i]];
            i = parent[i];
        }
        return i;
    }
    function axis(lines, cross, stride, step, vertical) {
        for (let i = 1; i < lines.length - 1; i++) {
            const strength = cross.slice(1).map((end, j) => {
                let best = 0;
                const start = cross[j] + 3, length = end - 3 - start;
                if (length < 9)
                    return 0.5;
                for (let offset = -2; offset <= 2; offset++) {
                    let hits = 0;
                    for (let p = start; p < end - 3; p++) {
                        const k = (lines[i] + offset) * stride + p * step;
                        if (Math.abs(pixels[k] - pixels[k - stride]) >= 14)
                            hits++;
                    }
                    best = Math.max(best, hits / length);
                }
                return best;
            });
            if (!strength.some(v => v >= 0.9))
                continue;
            strength.forEach((v, j) => {
                if (v > 0.45)
                    return;
                const cell = vertical ? j * columns + i : i * columns + j;
                parent[root(cell)] = root(cell - (vertical ? 1 : columns));
            });
        }
    }
    axis(xs, ys, 1, width, true);
    axis(ys, xs, width, 1, false);
    const groups = new Map();
    for (let i = 0; i < parent.length; i++) {
        const k = root(i);
        if (!groups.has(k))
            groups.set(k, []);
        groups.get(k).push(i);
    }
    const mergedRanges = [];
    const boxes = new Map();
    const id = (c, r) => numberToColumn(c + 1) + (r + 1);
    for (const group of groups.values()) {
        const first = group[0], last = group.at(-1);
        const c = first % columns, r = Math.floor(first / columns), right = last % columns, bottom = Math.floor(last / columns);
        if (group.length > 1) {
            if (group.length !== (right - c + 1) * (bottom - r + 1) || group.some(k => k % columns < c || k % columns > right)) {
                throw new Error('本地 OCR 无法确认合并区域，请使用边框清晰的矩形表格');
            }
            mergedRanges.push(id(c, r) + ':' + id(right, bottom));
        }
        boxes.set(first, { right: xs[right + 1], bottom: ys[bottom + 1] });
    }
    return { boxes, mergedRanges };
}
