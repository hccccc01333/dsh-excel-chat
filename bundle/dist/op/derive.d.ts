/**
 * Derive a whole column from existing cells in one operation.
 *
 * The planner used to emit `set` + `fill` for every derived column, and regularly
 * forgot the `fill` or wrote a formula with the wrong relative reference. These
 * helpers take the higher-level intent and write one live formula per row.
 */
import type ExcelJS from 'exceljs';
import type { ExcelOperation } from '../operation-types.ts';
type DeriveOperation = Extract<ExcelOperation, {
    op: 'deriveColumn';
}>;
export declare function deriveColumn(workbook: ExcelJS.Workbook, operation: DeriveOperation): number;
export {};
//# sourceMappingURL=derive.d.ts.map