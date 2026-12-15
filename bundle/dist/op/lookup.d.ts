/**
 * Interval ("approximate VLOOKUP") lookups against a rule table.
 *
 * `joinSheets` handles exact matches; this handles "which band does this value
 * fall into" — commissions, discounts, grades, freight tiers and the like.
 */
import type ExcelJS from 'exceljs';
import type { ExcelOperation } from '../operation-types.ts';
type LookupOperation = Extract<ExcelOperation, {
    op: 'lookupApprox';
}>;
export declare function lookupApprox(workbook: ExcelJS.Workbook, operation: LookupOperation): number;
export {};
//# sourceMappingURL=lookup.d.ts.map