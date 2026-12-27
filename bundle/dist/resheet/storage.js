import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { calculate, rebuild } from './calculate.js';
const limit = 64 * 1024 * 1024;
const format = 1;
export const stale = '表格已有新修改，请重新载入';
function pack(data) {
    const bytes = Buffer.from(JSON.stringify(data));
    if (bytes.length > limit)
        throw new Error('表格超过本地存储限制');
    return deflateRawSync(bytes, { level: 1 });
}
function unpack(data) {
    if (!(data instanceof Uint8Array))
        throw new Error('Invalid ReSheet record');
    return JSON.parse(inflateRawSync(data, { maxOutputLength: limit }).toString('utf8'));
}
// Store confirmed readings separately from overrides, even if they share a cell.
// Old drafts have only override records and need no migration.
function edits(sheet) {
    return sheet?.cells.filter(c => c.correction || c.status === 'user_confirmed').map(({ address, correction, status, edited, value, formula, dataType, decimals }) => status === 'user_confirmed' ? { address, correction, edited, value, formula, dataType, decimals } : { address, correction });
}
function restore(original, patch) {
    if (!Array.isArray(patch) || patch.length > original.cells.length)
        throw new Error('Invalid changes');
    if (!patch.length)
        return original;
    const sheet = structuredClone(original);
    const cells = new Map(sheet.cells.map(c => [c.address, c]));
    let corrected = false;
    for (const { address, correction, edited, value, formula, dataType, decimals } of patch) {
        const cell = cells.get(address);
        if (!cell || cell.coveredBy)
            throw new Error('Invalid address');
        if (correction) {
            if (typeof correction.text !== 'string' || correction.text.length > 4096 ||
                !['correct', 'verify', 'review', 'enhanced'].includes(correction.via))
                throw new Error('Invalid correction');
            corrected = true;
            cell.correction = correction;
            if (edited === undefined)
                continue;
        }
        if (typeof edited !== 'string' || !Number.isInteger(decimals) ||
            decimals < 0 || decimals > 100 || (formula !== undefined && typeof formula !== 'string')) {
            throw new Error('Invalid edit');
        }
        Object.assign(cell, { edited, value, formula, dataType, decimals, status: 'user_confirmed' });
    }
    if (corrected)
        return rebuild(sheet);
    calculate(sheet);
    return sheet;
}
/** Lazy, local and scoped to the DSH session. No SQL connection for unowned calls. */
export class RecoveryStore {
    db;
    file;
    constructor(file) {
        const root = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh');
        this.file = file ?? join(root, 'storages', 'excel-chat', 'resheet.sqlite');
    }
    open() {
        if (this.db)
            return this.db;
        const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
        mkdirSync(dirname(this.file), { recursive: true, mode: 0o700 });
        const db = new DatabaseSync(this.file, { timeout: 500 });
        try {
            db.exec(`PRAGMA journal_mode=PERSIST;
        CREATE TABLE IF NOT EXISTS recoveries(
          owner TEXT NOT NULL, id TEXT NOT NULL, format INTEGER NOT NULL,
          revision INTEGER NOT NULL, saved INTEGER NOT NULL,
          source BLOB NOT NULL, changes BLOB NOT NULL,
          PRIMARY KEY(owner, id)
        )`);
            this.db = db;
            return db;
        }
        catch (error) {
            db.close();
            throw error;
        }
    }
    close() {
        this.db?.close();
        this.db = undefined;
    }
    insert(state) {
        const { owner, sheet, recognitionKey, ref, additionalRefs, original } = state;
        if (!owner)
            return;
        const saved = Date.now();
        this.open().prepare('INSERT INTO recoveries(owner,id,format,revision,saved,source,changes) VALUES(?,?,?,?,?,?,?)')
            .run(owner, sheet.id, format, 0, saved, pack({ recognitionKey, ref, additionalRefs, original }), pack({ current: [] }));
        return saved;
    }
    update(state) {
        const saved = Date.now();
        const changes = pack({ current: edits(state.sheet), previous: edits(state.previous), redo: edits(state.redo) });
        const result = this.open().prepare(`UPDATE recoveries SET revision=?,saved=?,changes=?
      WHERE owner=? AND id=? AND format=? AND revision=?`)
            .run(state.revision, saved, changes, state.owner, state.sheet.id, format, state.revision - 1);
        if (!result.changes)
            throw new Error(stale);
        return saved;
    }
    read(owner, id, cached) {
        const db = this.open();
        if (cached?.savedAt) {
            const head = db.prepare('SELECT revision FROM recoveries WHERE owner=? AND id=? AND format=?').get(owner, id, format);
            if (head?.revision === cached.revision)
                return cached;
        }
        const row = db.prepare('SELECT * FROM recoveries WHERE owner=? AND id=?').get(owner, id);
        if (!row)
            return;
        if (row.format !== format)
            throw new Error('本地草稿版本不兼容，请更新 ExcelChat');
        try {
            const { original, recognitionKey, ref, additionalRefs } = unpack(row.source);
            if (typeof recognitionKey === 'string' && recognitionKey.endsWith(',false]'))
                original.inferenceDisabled = true;
            const { current, previous, redo } = unpack(row.changes);
            if (original.id !== id || (original.source.pages?.length ?? 1) !== 1 + (additionalRefs?.length ?? 0) ||
                [ref, ...additionalRefs ?? []].some(r => !r.attachmentId || !/^image\/(png|jpeg|webp|gif)$/.test(r.mediaType)) ||
                original.cells.length !== original.rows * original.columns || original.cells.length > 12000 ||
                !Number.isSafeInteger(row.revision))
                throw new Error('Invalid draft');
            calculate(original);
            return {
                owner, original, ref, additionalRefs, recognitionKey, revision: Number(row.revision), savedAt: Number(row.saved),
                sheet: restore(original, current),
                previous: previous && restore(original, previous),
                redo: redo && restore(original, redo),
            };
        }
        catch {
            throw new Error('本地草稿无法读取，原记录已保留。请重新上传截图');
        }
    }
}
