import { calculate } from './arithmetic.js';
import { inferFormulas } from './inference.js';
import { field, headerText, isIdentifier, normalize, position, transcription } from './sheet.js';
export { calculate, evaluate } from './arithmetic.js';
/** Reconstruct from the confirmed screenshot, never from formula caches or
 * scenario values. Explicit overrides are replayed after numeric verification. */
export function rebuild(sheet) {
    const overrides = new Map();
    const corrected = new Set();
    const codes = sheet.fields.map((_, index) => {
        const title = headerText(sheet, index);
        const leaf = sheet.cells[(sheet.headerRow - 1) * sheet.columns + index];
        const anchor = leaf?.coveredBy ? sheet.cells.find(c => c.address === leaf.coveredBy) : leaf;
        if (anchor?.correction)
            sheet.fields[index] = field(title);
        return isIdentifier(title);
    });
    for (const cell of sheet.cells) {
        const { address, edited, value, dataType, decimals, formula } = cell;
        if (cell.status === 'user_confirmed') {
            overrides.set(address, { edited, value, dataType, decimals, formula, status: 'user_confirmed' });
        }
        const text = transcription(cell);
        const { row, col } = position(address);
        Object.assign(cell, normalize(text));
        if (row > sheet.headerRow && codes[col - 1] && text) {
            cell.value = text;
            cell.dataType = 'text';
        }
        delete cell.formula;
        delete cell.inferredFormula;
        delete cell.edited;
        cell.status = 'recognized';
        if (cell.correction) {
            corrected.add(address);
            cell.edited = text;
        }
    }
    sheet.warnings = sheet.warnings.filter(w => !corrected.has(w.address));
    sheet.formulas = [];
    if (!sheet.inferenceDisabled)
        inferFormulas(sheet);
    for (const cell of sheet.cells) {
        const pinned = overrides.get(cell.address);
        if (pinned)
            Object.assign(cell, pinned);
    }
    calculate(sheet);
    return sheet;
}
/** Work on a copy. Failed verification, including downstream division by zero, aborts the entire batch. */
export function changeSheet(sheet, changes) {
    if (!Array.isArray(changes) || changes.length > sheet.cells.length)
        throw new Error('无效修改列表');
    const next = structuredClone(sheet);
    const cells = new Map(next.cells.map(c => [c.address, c]));
    const corrections = changes.filter(c => ['correct', 'verify', 'review', 'enhanced'].includes(c.action ?? ''));
    if (corrections.length) {
        if (corrections.length !== changes.length)
            throw new Error('请将校对与试算分开提交');
        const seen = new Set();
        for (const { address, action, value } of corrections) {
            const cell = cells.get(address);
            if (!cell || cell.coveredBy || seen.has(address))
                throw new Error('无效或重复的校对地址 ' + address);
            seen.add(address);
            if (action !== 'correct' && action !== 'verify' && action !== 'review' && action !== 'enhanced')
                throw new Error('无效校对操作');
            const text = action === 'correct' ? value : action === 'verify' ? cell.rawText : cell.ocr?.[action];
            if (typeof text !== 'string' || text.length > 4096)
                throw new Error('无效或缺少校对读数 ' + address);
            cell.correction = { text, via: action };
        }
        return rebuild(next);
    }
    function confirm(cell, formula) {
        if (formula)
            cell.formula = formula;
        else
            delete cell.formula;
        cell.status = 'user_confirmed';
    }
    for (const change of changes) {
        const cell = cells.get(change.address);
        if (!cell || cell.coveredBy)
            throw new Error(`无效单元格 ${change.address}`);
        if (change.action === 'keep') {
            const { col, row } = position(cell.address);
            const original = normalize(cell.rawText);
            if (cell.rawText && row > sheet.headerRow && isIdentifier(headerText(sheet, col - 1))) {
                original.dataType = 'text';
                original.value = cell.rawText;
            }
            Object.assign(cell, original, { edited: cell.rawText });
            confirm(cell);
        }
        else if (change.action === 'accept' || change.action === 'column') {
            const group = change.candidate === undefined ? next.formulas.find(g => g.expressions[cell.address]) : next.formulas[change.candidate];
            if (!group?.expressions[cell.address])
                throw new Error('没有可用的候选公式');
            for (const [id, formula] of Object.entries(group.expressions)) {
                const target = cells.get(id);
                if (change.action === 'column') {
                    if (group.conflicts.includes(id) || target.status === 'conflict' || target.status === 'user_confirmed')
                        continue;
                }
                else if (id !== cell.address)
                    continue;
                confirm(target, formula);
                target.edited = formula;
            }
        }
        else if (change.action === undefined && typeof change.value === 'string' && change.value.length <= 4096) {
            const input = change.value;
            const formula = input.startsWith('=') ? input.toUpperCase() : undefined;
            if (!formula)
                Object.assign(cell, normalize(input));
            else if (typeof cell.value !== 'number')
                cell.dataType = 'number';
            cell.edited = input;
            confirm(cell, formula);
        }
        else
            throw new Error('请输入新值或选择候选公式');
    }
    calculate(next);
    return next;
}
