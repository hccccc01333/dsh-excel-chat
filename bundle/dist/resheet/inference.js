import { numberToColumn } from '../formula.js';
import { calculate, evaluate } from './arithmetic.js';
import { headerText, matches, transcription } from './sheet.js';
const rules = [
    ['grossPay', 'basePay', '+', 'bonus'], ['discounted', 'price', '*', 'discount'],
    ['sales', 'price', '*', 'qty'], ['cost', 'unitCost', '*', 'qty'],
    ['profit', 'sales', '-', 'cost'], ['margin', 'profit', '/', 'sales'],
    ['completion', 'actual', '/', 'target'], ['growth', 'current', 'growth', 'prior'],
];
const inputs = ['basePay', 'bonus', 'discount', 'price', 'qty', 'unitCost', 'input', 'prior', 'current', 'target', 'actual'];
const aggregates = {
    合计: 'SUM', 总计: 'SUM', 小计: 'SUM', 平均: 'AVERAGE', 平均值: 'AVERAGE', 最大值: 'MAX', 最小值: 'MIN',
    total: 'SUM', sum: 'SUM', average: 'AVERAGE', max: 'MAX', min: 'MIN',
};
export function isSummary(text) {
    return Object.hasOwn(aggregates, text.trim().toLowerCase());
}
function unit(header) {
    const suffix = header.match(/[（(](万亿|亿|万)元[）)]/)?.[1];
    return suffix === '万亿' ? 1e12 : suffix === '亿' ? 1e8 : suffix === '万' ? 1e4 : 1;
}
const column = (c) => numberToColumn(c + 1);
function binary(a, op, b) {
    return op === 'growth' ? `(${a}-${b})/${b}` : a + op + b;
}
function compute(a, op, b) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case 'growth': return (a - b) / b;
    }
}
/** Score is a ranking heuristic. Only unique, semantically directed and tested patterns are installed. */
export function inferFormulas(sheet) {
    const at = (r, c) => sheet.cells[(r - 1) * sheet.columns + c];
    const header = (c) => headerText(sheet, c) || column(c);
    // A header unit scales the whole column. Explicit suffixes on data cells
    // were already normalized by the parser, so never apply both scales.
    const scales = sheet.fields.map((_, c) => {
        const scale = unit(header(c));
        if (scale === 1)
            return 1;
        for (let r = sheet.headerRow + 1; r <= sheet.rows; r++) {
            if (/[亿万]元?$/.test(transcription(at(r, c)).trim()))
                return 1;
        }
        return scale;
    });
    const flagged = new Set(sheet.warnings.map(w => w.address));
    const data = [];
    const summaries = new Map();
    for (let r = sheet.headerRow + 1; r <= sheet.rows; r++) {
        const key = transcription(at(r, 0)).trim().toLowerCase();
        if (isSummary(key))
            summaries.set(r, aggregates[key]);
        else
            data.push(r);
    }
    const cells = new Map(sheet.cells.map(cell => [cell.address, cell]));
    const numeric = sheet.fields.map((_, i) => i).filter(c => data.some(r => typeof at(r, c).value === 'number'));
    const pending = [];
    const ratios = new Map();
    const operand = (c, r) => scales[c] === 1 ? column(c) + r : `(${column(c)}${r}*${scales[c]})`;
    const byTarget = new Map();
    const upstream = new Set();
    for (const target of numeric) {
        if (inputs.includes(sheet.fields[target]))
            continue;
        const candidates = [];
        const others = numeric.filter(c => c !== target);
        const samples = data.filter(r => typeof at(r, target).value === 'number');
        if (!samples.length)
            continue;
        for (const a of others)
            for (const b of others) {
                if (a === b)
                    continue;
                for (const op of ['*', '+', '-', '/', 'growth']) {
                    if ((op === '*' || op === '+') && a > b)
                        continue;
                    const directed = rules.some(([out, left, operation, right]) => out === sheet.fields[target] && operation === op &&
                        ((left === sheet.fields[a] && right === sheet.fields[b]) ||
                            ((op === '*' || op === '+') && left === sheet.fields[b] && right === sheet.fields[a])));
                    // Bound generic search for wide screenshots. Always check business rules.
                    if (!directed && (numeric.length > 16 && (Math.abs(a - target) > 4 || Math.abs(b - target) > 4)))
                        continue;
                    const conflicts = [];
                    const observations = new Set();
                    let tested = 0;
                    for (const r of samples) {
                        const x = at(r, a).value, y = at(r, b).value;
                        if (typeof x !== 'number' || typeof y !== 'number')
                            continue;
                        const result = compute(x * scales[a], op, y * scales[b]) / scales[target];
                        tested++;
                        if (matches(at(r, target), result))
                            observations.add(`${x},${y}`);
                        else
                            conflicts.push(at(r, target).address);
                    }
                    const matched = tested - conflicts.length;
                    if (!matched || matched / tested < (directed ? 0.6 : 0.8) || (!directed && matched < 2))
                        continue;
                    const accuracy = matched / tested;
                    const coverage = matched / samples.length;
                    const forward = a < target && b < target;
                    const score = 0.4 * accuracy + 0.2 * (directed ? 1 : 0.35) + 0.15 * coverage +
                        0.15 * (directed || forward ? 1 : 0.3) + 0.1 * (op === 'growth' ? 0.9 : 1);
                    if (score < 0.6)
                        continue;
                    const expressions = {};
                    for (const r of samples) {
                        if (typeof at(r, a).value === 'number' && typeof at(r, b).value === 'number') {
                            const expression = binary(operand(a, r), op, operand(b, r));
                            expressions[at(r, target).address] = scales[target] !== 1
                                ? `=(${expression})/${scales[target]}` : '=' + expression;
                        }
                    }
                    if (directed) {
                        upstream.add(a);
                        upstream.add(b);
                    }
                    candidates.push({ target: column(target), label: binary(header(a), op, header(b)), directed,
                        ratio: directed && (op === '/' || op === 'growth') ? [a, b, op] : undefined,
                        independent: observations.size >= 3, score: Math.round(score * 1000) / 1000, matched, tested, conflicts, expressions });
                }
            }
        candidates.sort((left, right) => Number(right.directed) - Number(left.directed) || right.score - left.score);
        if (candidates.length)
            byTarget.set(target, candidates);
    }
    // An inverse identity (sales = cost + profit) must not block the supported
    // forward rule (profit = sales - cost), regardless of column order.
    for (const [target, candidates] of byTarget) {
        const best = candidates[0];
        if (!best.directed && upstream.has(target))
            continue;
        sheet.formulas.push(...candidates.slice(0, 3).map(({ directed, independent, ratio, ...entry }) => entry));
        const unique = !candidates.slice(1).some(c => c.directed === best.directed && c.score >= best.score - 0.025);
        if (best.ratio && unique && best.independent && !best.conflicts.length && best.score >= 0.95) {
            ratios.set(target, best.ratio);
        }
        for (const [id, formula] of Object.entries(best.expressions)) {
            const cell = cells.get(id);
            cell.inferredFormula = formula;
            cell.status = best.conflicts.includes(id) ? 'conflict' : 'pending';
            if (cell.status === 'pending' && best.directed && best.independent && unique && best.score >= 0.95) {
                pending.push({ cell, formula });
            }
        }
    }
    // Multiple subtotal levels must never be double counted.
    let start = sheet.headerRow + 1;
    const subtotals = [];
    for (const [row, func] of summaries) {
        const key = transcription(at(row, 0)).trim();
        if (key === '小计')
            subtotals.push(row);
        if (func === 'SUM' && key !== '小计' && subtotals.length > 1 && start === row) {
            for (const c of numeric) {
                const cell = at(row, c);
                const parts = subtotals.map(r => at(r, c));
                if (typeof cell.value !== 'number' || !parts.every(part => part.inferredFormula?.startsWith('=SUM(')))
                    continue;
                const formula = '=' + parts.map(part => part.address).join('+');
                if (formula.length > 180)
                    continue;
                const valid = matches(cell, evaluate(formula, id => cells.get(id).value));
                cell.inferredFormula = formula;
                cell.status = valid ? 'pending' : 'conflict';
                sheet.formulas.push({ target: cell.address, label: formula.slice(1), score: valid ? 0.9 : 0.6,
                    matched: Number(valid), tested: 1, conflicts: valid ? [] : [cell.address], expressions: { [cell.address]: formula } });
                if (valid)
                    pending.push({ cell, formula });
            }
            subtotals.length = 0;
        }
        if (row - start >= 1 && (start === sheet.headerRow + 1 || key === '小计')) {
            for (const c of numeric) {
                const cell = at(row, c);
                if (typeof cell.value !== 'number')
                    continue;
                let end = row - 1;
                while (end >= start && summaries.has(end))
                    end--;
                if (end < start)
                    continue;
                const expression = `=${func}(${column(c)}${start}:${column(c)}${end})`;
                let count = 0;
                for (let r = start; r <= end; r++)
                    if (typeof at(r, c).value === 'number')
                        count++;
                if (!count)
                    continue;
                const valid = matches(cell, evaluate(expression, id => cells.get(id).value));
                if (func === 'SUM' && ['price', 'discount', 'discounted', 'unitCost', 'margin', 'growth', 'completion'].includes(sheet.fields[c]))
                    continue;
                cell.inferredFormula = expression;
                cell.status = valid ? 'pending' : 'conflict';
                sheet.formulas.push({ target: cell.address, label: expression.slice(1), score: valid ? 0.9 : 0.6,
                    matched: Number(valid), tested: 1, conflicts: valid ? [] : [cell.address], expressions: { [cell.address]: expression } });
                if (valid && count >= 3 && count === end - start + 1)
                    pending.push({ cell, formula: expression });
            }
        }
        if (key === '小计')
            start = row + 1;
        else if (row < sheet.rows && !summaries.has(row + 1))
            start = row + 1;
    }
    // A total margin is the ratio of totals. Require the same validated detail
    // pattern and two scheduled aggregates so an edit can propagate all the way.
    const totals = new Set(pending.map(p => p.cell.address));
    for (const [row, func] of summaries) {
        if (func !== 'SUM')
            continue;
        for (const [target, [a, b, op]] of ratios) {
            const cell = at(row, target);
            if (typeof cell.value !== 'number' || scales[target] !== 1 ||
                !totals.has(at(row, a).address) || !totals.has(at(row, b).address) || at(row, b).value === 0)
                continue;
            const formula = '=' + binary(operand(a, row), op, operand(b, row));
            const valid = matches(cell, evaluate(formula, id => cells.get(id).value));
            cell.inferredFormula = formula;
            cell.status = valid ? 'pending' : 'conflict';
            sheet.formulas.push({ target: cell.address, label: binary(header(a), op, header(b)), score: valid ? 0.9 : 0.6,
                matched: Number(valid), tested: 1, conflicts: valid ? [] : [cell.address], expressions: { [cell.address]: formula } });
            if (valid)
                pending.push({ cell, formula });
        }
    }
    // Resolve dependencies before installing a formula. Re-check against the full precision chain.
    const scheduled = new Map(pending.map(p => [p.cell.address, p]));
    const visiting = new Set();
    function verify(id) {
        const cell = cells.get(id);
        if (flagged.has(id) || cell.status === 'conflict' || visiting.has(id))
            throw new Error('需要复核');
        const entry = scheduled.get(id);
        if (entry) {
            visiting.add(id);
            try {
                const result = evaluate(entry.formula, verify);
                if (matches(cell, result)) {
                    cell.formula = entry.formula;
                    cell.value = result;
                    cell.status = 'verified';
                }
            }
            finally {
                scheduled.delete(id);
                visiting.delete(id);
            }
        }
        if (cell.status === 'pending')
            throw new Error('上游公式待确认');
        return cell.value;
    }
    for (const { cell } of pending) {
        try {
            verify(cell.address);
        }
        catch { /* retain the recognized value and candidate */ }
    }
    calculate(sheet);
    return sheet;
}
