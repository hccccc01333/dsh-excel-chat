import { numberToColumn } from '../formula.js';
import { position } from './sheet.js';
/** Only the local arithmetic subset can reach Excel as executable formulas. */
export function evaluate(formula, read) {
    const body = formula.slice(1).toUpperCase();
    if (!formula.startsWith('=') || body.length > 180)
        throw new Error('无效公式');
    const tokens = body.match(/\$?[A-Z]{1,3}\$?\d+|AVERAGE|MAX|MIN|SUM|\d+(?:\.\d+)?|[()+*/:-]/g) ?? [];
    if (tokens.join('') !== body)
        throw new Error('仅支持表内四则运算和 SUM、AVERAGE、MIN、MAX');
    let index = 0;
    function take(token) {
        if (tokens[index] !== token)
            throw new Error('公式格式错误');
        index++;
    }
    function atom() {
        const token = tokens[index++];
        if (token === '-')
            return -atom();
        if (token === '(') {
            const value = expression();
            take(')');
            return value;
        }
        if (['SUM', 'AVERAGE', 'MAX', 'MIN'].includes(token)) {
            take('(');
            const a = position(tokens[index++]?.replaceAll('$', ''));
            take(':');
            const b = position(tokens[index++]?.replaceAll('$', ''));
            take(')');
            if (a.row > b.row || a.col > b.col || (b.row - a.row + 1) * (b.col - a.col + 1) > 12000)
                throw new Error('无效引用范围');
            const values = [];
            for (let r = a.row; r <= b.row; r++)
                for (let c = a.col; c <= b.col; c++) {
                    const value = read(numberToColumn(c) + r);
                    if (typeof value === 'number')
                        values.push(value);
                }
            if (!values.length)
                throw new Error('引用范围内没有数值');
            if (token === 'MIN')
                return Math.min(...values);
            if (token === 'MAX')
                return Math.max(...values);
            return values.reduce((a, b) => a + b, 0) / (token === 'AVERAGE' ? values.length : 1);
        }
        if (/^\d/.test(token))
            return Number(token);
        if (!token)
            throw new Error('公式缺少操作数');
        const address = token.replaceAll('$', '');
        position(address);
        const value = read(address);
        if (typeof value !== 'number')
            throw new Error(`${address} 缺少数值`);
        return value;
    }
    function term() {
        let n = atom();
        while (['*', '/'].includes(tokens[index])) {
            const op = tokens[index++];
            const right = atom();
            if (op === '/' && right === 0)
                throw new Error('除数不能为零');
            n = op === '*' ? n * right : n / right;
        }
        return n;
    }
    function expression() {
        let n = term();
        while (['+', '-'].includes(tokens[index]))
            n += tokens[index++] === '+' ? term() : -term();
        return n;
    }
    const value = expression();
    if (index !== tokens.length || !Number.isFinite(value))
        throw new Error('无效计算结果');
    return value || 0;
}
export function calculate(sheet) {
    const cells = new Map(sheet.cells.map(c => [c.address, c]));
    const active = new Set();
    const values = new Map();
    let budget = 250000;
    function read(address) {
        if (--budget < 0)
            throw new Error('引用范围过多');
        if (values.has(address))
            return values.get(address);
        const cell = cells.get(address);
        if (!cell || cell.coveredBy)
            throw new Error(`无法引用 ${address}`);
        if (active.has(address))
            throw new Error(`循环引用 ${address}`);
        active.add(address);
        const value = cell.formula ? evaluate(cell.formula, read) : cell.value;
        active.delete(address);
        values.set(address, value);
        return value;
    }
    for (const cell of cells.values())
        if (!cell.coveredBy)
            read(cell.address);
    for (const cell of cells.values())
        if (cell.formula)
            cell.value = values.get(cell.address);
}
