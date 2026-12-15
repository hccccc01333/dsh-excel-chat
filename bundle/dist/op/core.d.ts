/**
 * Cells, ranges and the small helpers every operation needs.
 *
 * The bottom of the stack: `operations.ts` used to hold all of this alongside the
 * dispatcher and 58 handlers. Nothing here calls anything above it, which is what
 * lets the rest be split without cycles.
 */
import ExcelJS from 'exceljs';
/**
 * A sheet-qualified range body: `A1:B2`, or a bare `A1` meaning that one cell.
 *
 * The colon used to be required, so `订单!A1` was rejected as an invalid range while
 * `excel_read` — which has its own, tolerant parser — accepted the same string. The
 * same input was valid when reading and invalid when writing, and a real benchmark run
 * hit it: `invalid range: 区域汇总!A3（第 3 轮计划：fillSeries(target="区域汇总!A3")）`.
 * A single cell is a 1×1 range; callers read the end and fall back to the start.
 */
export declare const RANGE_LINE: RegExp;
export declare function findSheet(workbook: ExcelJS.Workbook, name: string): ExcelJS.Worksheet | undefined;
/**
 * A bad argument, declared as such instead of being recognised by its wording.
 *
 * The benchmark taxonomy used to decide this by matching `/sheet not found/i` against the
 * message. That made the classification depend on the language the message happened to be
 * written in, so translating it would have silently moved every such failure into
 * `execution` — the same "text as a decision rule" trap the planner errors were already
 * pulled out of. `kind` is the signal; the message is for the reader.
 */
export declare class SheetNotFoundError extends Error {
    readonly kind = "argument";
    constructor(message: string);
}
/**
 * The sheet, or an error that names the sheets that do exist.
 *
 * `findSheet` returning undefined tells the caller only that their guess was wrong, while
 * the list they need is already in the workbook. For a person that turns a typo into a dead
 * end. For the planner it is worse: a message it cannot act on is a round spent guessing
 * again, which is the shape of the replan failures this project keeps chasing.
 */
export declare function requireSheet(workbook: ExcelJS.Workbook, name: string): ExcelJS.Worksheet;
export declare function resolveCell(workbook: ExcelJS.Workbook, id: string): ExcelJS.Cell;
/** Quote arbitrary user text for use as a string literal inside an Excel formula. */
export declare function formulaString(text: string): string;
export declare function writeContent(cell: ExcelJS.Cell, content: unknown): void;
/**
 * Convert user-provided text into an Excel value: formulas stay formulas,
 * plain numbers/dates/booleans keep their type, everything else is text.
 * Workplace spreadsheets break when "100" is written as text, so numeric
 * strings are typed before they reach ExcelJS. The conversion itself lives next
 * to `cellContent` in workbook.ts so every writer shares it.
 */
interface ParsedRange {
    sheet: ExcelJS.Worksheet;
    startCol: number;
    startRow: number;
    endCol: number;
    endRow: number;
}
export declare function parseRange(workbook: ExcelJS.Workbook, range: string): ParsedRange;
/**
 * Shift selected reference points of a formula. rowDelta/colDelta apply to
 * relative rows/columns; rowThreshold/colThreshold gate the shift so row edits
 * only move references at or below the insertion/deletion point. When
 * editedSheet is set, only references pointing into that sheet are shifted.
 */
export declare function shiftFormulaReferences(formula: string, baseSheet: string, editedSheet: string | null, options?: {
    rowDelta?: number;
    colDelta?: number;
    rowThreshold?: number;
    colThreshold?: number;
    rowDeletedStart?: number;
    rowDeletedEnd?: number;
    colDeletedStart?: number;
    colDeletedEnd?: number;
}): string;
export declare function cellContentOf(cell: ExcelJS.Cell): string;
/**
 * Qualify a sheet name for embedding inside an Excel formula string. Names
 * that are not a plain identifier (spaces, punctuation, leading digits, CJK
 * beyond letters) must be single-quoted with internal quotes doubled, or the
 * generated reference breaks and Excel repairs/drops it.
 */
export declare function qualifySheetName(name: string): string;
/** Build an absolute A1 column range for embedding in a formula: Sheet!$C$2:$C$9. */
export declare function absoluteColumnRef(sheetName: string, colLetter: string, fromRow: number, toRow: number): string;
/** Delete rows with the same reference-shift semantics as the deleteRows op. */
export declare function properCase(text: string): string;
/** Fullwidth ASCII/space/punctuation to halfwidth, then trim and collapse spaces. */
export declare function normalizeTextValue(text: string): string;
/**
 * Parse the numeric-looking text Excel users paste from websites and other
 * systems: fullwidth digits, currency marks, thousands separators, accounting
 * negatives and percentages. Returns null when the text is not a number, so a
 * genuine label like "订单 123" is never silently turned into a value.
 */
export declare function parseNumericText(text: string): number | null;
/**
 * Normalized similarity in [0, 1] for fuzzy matching: exact match is 1,
 * otherwise 1 minus the Levenshtein distance ratio over the longer string.
 * Callers normalize (trim/lowercase) before calling.
 */
export declare function similarity(a: string, b: string): number;
export declare function parseTargetCell(workbook: ExcelJS.Workbook, target: string, defaultSheet: string): {
    sheet: ExcelJS.Worksheet;
    col: number;
    row: number;
};
export declare function splitByWidth(text: string, widths: number[]): string[];
export {};
/** Turn "Sheet2!A1" / "#明细!B2" into the HYPERLINK target "#'Sheet 2'!A1". */
/** Clone font/fill/border/alignment/number format from one cell onto every cell in the target range. */
/** Replace formulas with their cached results ("paste values" in place). */
/** Write the distinct values of a source column into a target column, first-seen order. */
/**
 * Dedup key that does not collapse distinct types: number 1, text "1" and
 * boolean TRUE get separate keys; a formula with no cached result keys on its
 * formula text instead of collapsing every such cell to "".
 */
/** Patch every existing sheet view without dropping frozen panes or other flags. */
/** Reorder sheets by rewriting orderNo (worksheets getter sorts by it). */
/** Append a live RANK column next to a metric column. */
//# sourceMappingURL=core.d.ts.map