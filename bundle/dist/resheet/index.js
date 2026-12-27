import { defineTool } from '@deepseek-ai/dsh-tools';
import { numberToColumn } from '../formula.js';
import { changeSheet, evaluate } from './calculate.js';
import { recover, visionProvider, ocrProvider } from './recognition.js';
import { headerText, position, transcription } from './sheet.js';
import { isSummary } from './inference.js';
import { adjustedText, buildCalculator, simulate } from './simulation.js';
import { exportSheet } from './workbook.js';
import { RecoveryStore, stale } from './storage.js';
function summarize({ sheet, revision, savedAt }) {
    const formulas = new Map(sheet.cells.map(c => [c.address, c.formula]));
    const confirmed = new Set(sheet.cells.filter(c => c.status === 'user_confirmed').map(c => c.address));
    const warnings = sheet.warnings.filter(w => !confirmed.has(w.address));
    const conflicts = sheet.cells.filter(c => c.status === 'conflict');
    const pending = sheet.cells.filter(c => c.status === 'pending');
    return {
        recoveryId: sheet.id, revision, savedLocally: !!savedAt, rows: sheet.rows, columns: sheet.columns,
        ...(sheet.recognition && { recognition: sheet.recognition }),
        ...(sheet.source.pages && { pages: sheet.source.pages.map(({ headerRows, overlapRows, rowMap }, i) => ({
                page: i + 1, repeatedHeaders: i ? headerRows : 0, overlapRows, firstNewRow: rowMap[i ? headerRows + overlapRows : 0],
                lastRow: rowMap.at(-1),
            })) }),
        headers: sheet.headerRow ? sheet.fields.map((_, c) => headerText(sheet, c)) : [],
        nonEmpty: sheet.cells.filter(c => c.value !== null).length,
        formulas: sheet.cells.filter(c => c.formula).length,
        groups: sheet.formulas.filter(g => Object.keys(g.expressions).some(id => formulas.get(id) === g.expressions[id]))
            .map(g => ({ target: g.target, label: g.label, matched: g.matched, tested: g.tested })),
        reviewCount: pending.length, conflicts: conflicts.length, warnings: warnings.length,
        review: [...conflicts, ...pending].slice(0, 20).map(c => ({ address: c.address, rawText: c.rawText, candidate: c.inferredFormula })),
        uncertain: warnings.slice(0, 20),
    };
}
const output = {
    schema: { type: 'object', additionalProperties: true },
    render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
};
const recoveryId = { type: 'string', required: true, description: 'recoveryId from excel_resheet in this conversation.' };
export function createReSheet(ctx, config, storage = new RecoveryStore()) {
    const sessions = new Map();
    const durable = config?.persistReSheet !== false;
    if (durable)
        ctx.effect(() => () => storage.close(), 'resheet:storage');
    function remember(state) {
        sessions.delete(state.sheet.id);
        if (sessions.size >= 16)
            sessions.delete(sessions.keys().next().value);
        sessions.set(state.sheet.id, state);
    }
    function lookup(id, agent) {
        const expired = '当前会话没有可用草稿，请重新上传截图';
        if (typeof id !== 'string' || !id)
            throw new Error(expired);
        let state = sessions.get(id);
        if (state && state.owner !== agent?.id)
            throw new Error(expired);
        if (durable && agent?.id && (!state || state.savedAt)) {
            state = storage.read(agent.id, id, state);
            if (state)
                remember(state);
        }
        if (!state)
            throw new Error(expired);
        return state;
    }
    // Publish to memory only after the database accepted the expected revision.
    function commit(state, next, undo = false) {
        const updated = { ...state, previous: undo ? undefined : state.sheet, redo: undo ? state.sheet : undefined,
            sheet: next, revision: state.revision + 1 };
        if (state.savedAt) {
            try {
                updated.savedAt = storage.update(updated);
            }
            catch (error) {
                if (error instanceof Error && error.message === stale)
                    throw error;
                throw new Error('本地保存失败，未提交本次修改。请检查磁盘空间和写入权限后重试');
            }
        }
        Object.assign(state, updated);
    }
    function registerTools() {
        ctx.effect(() => ctx.tools.register(defineTool({
            name: 'excel_resheet',
            description: 'Recover one editable ReSheet from 1–6 ordered screenshots of the same table in ONE call. Stitch vertical overlaps, infer and verify formulas, keep mismatches unchanged. Use recoveryId for follow-ups.',
            parameters: {
                images: { type: 'array', items: { type: 'string' }, description: 'Omit for pasted images. Otherwise absolute local image paths in top-to-bottom order.' },
                mode: { type: 'string', enum: ['auto', 'vision', 'local', 'hybrid'], description: 'Omit or auto uses configured mode. local uses Windows OCR only. hybrid sends only flagged crops to vision. Never escalate local to a network mode, including on errors.' },
                overlapRows: { type: 'array', items: { type: 'number' }, description: 'Omit for automatic stitching. ONLY if explicitly confirmed by user, data overlap per adjacent pair excluding headers, e.g. [2,0]. Never guess.' },
                fresh: { type: 'boolean', description: 'Set true to re-read the image when the user requests a new recognition.' },
                inferFormulas: { type: 'boolean', description: 'Infer and verify formulas (default true).' },
            },
            output,
            async execute(args, exec) {
                const agent = exec.agent;
                const configured = config?.resheetMode ?? 'vision';
                const mode = !args.mode || args.mode === 'auto' ? configured : args.mode;
                if (!['local', 'vision', 'hybrid'].includes(mode) || (configured === 'local' && mode !== 'local') ||
                    (configured === 'hybrid' && mode === 'vision'))
                    throw new Error('所选模式超出 resheetMode 允许的图片发送范围');
                const route = mode === 'local' ? undefined : config?.visionModel && config.visionProvider
                    ? { provider: config.visionProvider, model: config.visionModel } : agent?.model?.current?.();
                if (mode !== 'local' && (!!config?.visionModel !== !!config?.visionProvider || !route))
                    throw new Error('请同时配置 visionProvider 和 visionModel');
                const infer = args.inferFormulas !== false;
                const recognitionKey = JSON.stringify([mode, route?.provider, route?.model, infer]);
                function reuse(ref) {
                    if (!agent?.id || !ref.attachmentId || args.fresh)
                        return;
                    // Look up the most recent successful recognition, never a user's edits.
                    for (const prior of [...sessions.values()].reverse()) {
                        if (!prior.additionalRefs && !prior.original.recognition?.failed && prior.owner === agent.id && prior.recognitionKey === recognitionKey &&
                            prior.ref.attachmentId === ref.attachmentId)
                            return prior.original;
                    }
                }
                const provider = mode === 'vision' ? visionProvider(ctx, route, agent?.id) : ocrProvider(ctx, mode, route, agent?.id);
                const result = await recover(ctx, agent, provider, args.images, infer, exec.signal, reuse, config?.segmentReSheet !== false, args.overlapRows);
                const { ref, sheet, timing } = result;
                if (!infer)
                    sheet.inferenceDisabled = true;
                const additionalRefs = 'additionalRefs' in result ? result.additionalRefs : undefined;
                const state = { owner: agent?.id, recognitionKey, ref: { ...ref }, additionalRefs, original: sheet, sheet, revision: 0 };
                if (durable && state.owner) {
                    try {
                        state.savedAt = storage.insert(state);
                    }
                    catch { /* Preserve an expensive recognition in memory. The UI flags it as temporary. */ }
                }
                remember(state);
                const summary = summarize(state);
                // Avoid echoing OCR text to the chat model in the initial recovery.
                if (mode !== 'vision') {
                    const { headers, review, groups, ...counts } = summary;
                    return { ...counts, formulaGroups: groups.length, reviewAddresses: review.map(c => c.address), timing };
                }
                return { ...summary, timing };
            },
        })), 'tool:excel_resheet');
        ctx.effect(() => ctx.tools.register(defineTool({
            name: 'excel_review_recovery',
            description: 'Inspect recognized values, formulas, evidence and ranked candidates by address. Only after user confirmation, keep original, accept a candidate or apply its column excluding conflicts and previous edits.',
            parameters: {
                recoveryId, address: { type: 'string', description: 'A1 address. Omit for summary.' },
                action: { type: 'string', enum: ['keep', 'accept', 'column', 'review', 'enhanced', 'verify', 'correct'], description: 'Only after explicit confirmation. Re-check formulas using review (vision), enhanced (local), verify (original OCR) or correct (user-supplied literal). Keep pins the original value. Re-read candidates after corrections.' },
                value: { type: 'string', description: 'Exact transcription for correct. Never evaluated as code.' },
                candidate: { type: 'number', description: 'Candidate index from this cell review.' },
            },
            output,
            async execute(args, exec) {
                const state = lookup(String(args.recoveryId), exec.agent);
                if (!args.address && !args.action) {
                    const { inputs, outputs, rows, excluded } = buildCalculator(state.sheet);
                    return { ...summarize(state), calculator: { inputs, outputs, detailCount: rows.length, excluded } };
                }
                const address = String(args.address).toUpperCase();
                if (args.action)
                    commit(state, changeSheet(state.sheet, [{ address, action: args.action, value: args.value, candidate: args.candidate }]));
                const cell = state.sheet.cells.find(c => c.address === address);
                if (!cell)
                    throw new Error('单元格不存在');
                const values = new Map(state.sheet.cells.map(c => [c.address, c.value]));
                function expected(formula) {
                    try {
                        return evaluate(formula, id => values.get(id) ?? null);
                    }
                    catch {
                        return null;
                    }
                }
                const candidates = state.sheet.formulas.flatMap((g, index) => g.expressions[address] ? [{
                        index, label: g.label, formula: g.expressions[address], expected: expected(g.expressions[address]), score: g.score, matched: g.matched, tested: g.tested, conflicts: g.conflicts,
                    }] : []);
                const { row, col } = position(address);
                const sources = state.sheet.source.pages?.flatMap(({ rowMap, repeatedBoxes }, i) => {
                    const r = rowMap.indexOf(row);
                    return r < 0 ? [] : [{ page: i + 1, address: numberToColumn(col) + (r + 1),
                            bbox: repeatedBoxes[r * state.sheet.columns + col - 1] ?? cell.bbox }];
                });
                return { ...summarize(state), cell: { ...cell }, ...(sources && { sources }), candidates };
            },
        })), 'tool:excel_review_recovery');
        ctx.effect(() => ctx.tools.register(defineTool({
            name: 'excel_recalculate',
            description: 'What-if preview for ReSheet. Use adjustments for simultaneous calculator inputs. Check excel_review_recovery for controls and excluded rows. Alternatively edit cells or multiply one input column by factor. Set commit only on explicit user request.',
            parameters: {
                recoveryId,
                row: { type: 'number', description: 'Optional one-based detail row with adjustments. Omit for all eligible details.' },
                adjustments: { type: 'array', description: 'Calculator inputs only. One factor (0.9 for a 10% cut) OR absolute numeric value per column. Percentages use fractions. Cannot mix with changes or column/factor.',
                    items: { type: 'object', additionalProperties: false, properties: {
                            column: { type: 'string', required: true }, factor: { type: 'number' }, value: { type: 'number' },
                        } } },
                changes: { type: 'array', items: { type: 'object', additionalProperties: false, properties: {
                            address: { type: 'string', required: true }, value: { type: 'string', required: true },
                        } } },
                column: { type: 'string', description: 'Input column letter, e.g. E.' },
                factor: { type: 'number' }, commit: { type: 'boolean' },
            },
            output,
            async execute(args, exec) {
                const state = lookup(String(args.recoveryId), exec.agent);
                const { sheet } = state;
                if (args.adjustments !== undefined) {
                    if (args.changes !== undefined || args.factor !== undefined || args.column !== undefined)
                        throw new Error('请单独使用 adjustments 试算');
                    const plan = buildCalculator(sheet);
                    const { next, metrics, changedInputs } = simulate(sheet, { row: args.row, adjustments: args.adjustments }, plan);
                    if (args.commit && changedInputs)
                        commit(state, next);
                    return { ...summarize(state), previewOnly: !args.commit, changedInputs, metrics,
                        detailCount: args.row === undefined ? plan.rows.length : 1, excluded: plan.excluded };
                }
                if (args.row !== undefined)
                    throw new Error('指定行时请使用 adjustments');
                const changes = (args.changes ?? []).map(({ address, value }) => ({ address, value }));
                const detail = (i) => {
                    const row = Math.floor(i / sheet.columns);
                    return row >= sheet.headerRow && !isSummary(transcription(sheet.cells[row * sheet.columns]));
                };
                if (args.column || args.factor !== undefined) {
                    if (!args.column || !Number.isFinite(args.factor))
                        throw new Error('请同时提供输入列和调整倍数');
                    const col = String(args.column).toUpperCase();
                    sheet.cells.forEach((c, i) => {
                        if (numberToColumn(i % sheet.columns + 1) !== col || !detail(i) || typeof c.value !== 'number')
                            return;
                        if (c.formula || c.inferredFormula)
                            throw new Error('请调整原始输入列');
                        changes.push({ address: c.address, value: adjustedText(c, c.value * Number(args.factor)) });
                    });
                }
                if (!changes.length)
                    throw new Error('没有可调整的输入');
                const next = changeSheet(sheet, changes);
                const totals = {};
                const changed = [];
                next.cells.forEach((cell, i) => {
                    const before = sheet.cells[i].value;
                    if (before !== cell.value)
                        changed.push({ address: cell.address, before, after: cell.value });
                    if (!detail(i) || typeof before !== 'number' || typeof cell.value !== 'number' || cell.dataType === 'percentage')
                        return;
                    const total = totals[numberToColumn(i % sheet.columns + 1)] ??= { before: 0, after: 0, delta: 0 };
                    total.before += before;
                    total.after += cell.value;
                    total.delta = total.after - total.before;
                });
                if (args.commit)
                    commit(state, next);
                return { ...summarize(state), previewOnly: !args.commit, changedCount: changed.length, changed: changed.slice(0, 50), totals };
            },
        })), 'tool:excel_recalculate');
        ctx.effect(() => ctx.tools.register(defineTool({
            name: 'excel_resheet_export',
            description: 'Export the current committed ReSheet to a new Excel file with live formulas and original OCR evidence. Use outputPath with other ExcelChat tools.',
            parameters: { recoveryId, outPath: { type: 'string', description: 'New absolute .xlsx path. Default creates a unique file in the home directory.' } },
            output,
            async execute(args, exec) {
                const state = lookup(String(args.recoveryId), exec.agent);
                return { ...summarize(state), outputPath: await exportSheet(state.sheet, args.outPath) };
            },
        })), 'tool:excel_resheet_export');
    }
    // Send the image and full IR only to the workbench, never as LLM tool output.
    async function command({ rawInput, agent, signal }) {
        try {
            const request = JSON.parse(rawInput);
            const state = lookup(request.id, agent);
            const history = () => ({ revision: state.revision, savedAt: state.savedAt, canUndo: !!state.previous, canRedo: !!state.redo });
            if (request.action === 'open' || request.action === 'image') {
                const page = request.action === 'open' ? 1 : request.page;
                const ref = page === 1 ? state.ref : page && Number.isInteger(page) && state.additionalRefs?.[page - 2];
                if (!ref)
                    throw new Error('原图页码无效');
                const store = ctx.get('attachments');
                let image;
                try {
                    const { data } = await store.readImage(ref, signal);
                    image = `data:${ref.mediaType};base64,${Buffer.from(data).toString('base64')}`;
                }
                catch {
                    signal?.throwIfAborted();
                    // A removed attachment must not prevent editing or exporting the saved sheet.
                }
                if (request.action === 'image')
                    return { kind: 'success', text: JSON.stringify({ image }) };
                return { kind: 'success', text: JSON.stringify({ sheet: state.sheet, ...history(), image }) };
            }
            if (request.revision !== state.revision)
                throw new Error(stale);
            if (request.action === 'export') {
                return { kind: 'success', text: JSON.stringify({ path: await exportSheet(state.sheet) }) };
            }
            if (request.action === 'scenario') {
                const { next, changedInputs } = simulate(state.sheet, request.scenario);
                if (!changedInputs)
                    throw new Error('试算没有改变任何输入');
                commit(state, next);
            }
            else if (request.action === 'reset')
                commit(state, state.original);
            else if (request.action === 'undo' && state.previous) {
                commit(state, state.previous, true);
            }
            else if (request.action === 'redo' && state.redo) {
                commit(state, state.redo);
            }
            else if (request.action === 'correct') {
                if (!Array.isArray(request.corrections) || !request.corrections.length ||
                    request.corrections.some(c => !['correct', 'verify', 'review', 'enhanced'].includes(c.action)))
                    throw new Error('无效校对操作');
                commit(state, changeSheet(state.sheet, request.corrections));
            }
            else if (request.action === 'edit') {
                commit(state, changeSheet(state.sheet, [request.change]));
                return { kind: 'success', text: JSON.stringify(history()) };
            }
            else
                throw new Error('无效操作');
            return { kind: 'success', text: JSON.stringify({ sheet: state.sheet, ...history() }) };
        }
        catch (error) {
            return { kind: 'error', text: error instanceof Error ? error.message : String(error) };
        }
    }
    return { registerTools, command };
}
