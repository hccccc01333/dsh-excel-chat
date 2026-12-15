import type ExcelJS from 'exceljs';
type ExcelJSModule = {
    Workbook: new () => ExcelJS.Workbook;
};
/**
 * Pick the real exports object out of whatever shape an ESM loader hands a
 * CommonJS package: the exports themselves, a module namespace, or a default
 * wrapping either of those. DSH 0.3 loads profile plugins through its own
 * resolution layer, and there `import ExcelJS from 'exceljs'` arrived as an
 * object whose `Workbook` was undefined even though the installed package was
 * fine; requiring the CommonJS entry (and unwrapping it if needed) avoids
 * depending on that interop. Whichever candidate carries `Workbook` first wins.
 */
export declare function unwrapExcelJS(value: unknown): ExcelJSModule | undefined;
export declare function newWorkbook(): ExcelJS.Workbook;
export {};
//# sourceMappingURL=exceljs.d.ts.map