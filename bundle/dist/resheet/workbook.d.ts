import { type SheetIR } from './sheet.ts';
export declare function workbookBytes(sheet: SheetIR): Promise<import("exceljs").Buffer>;
export declare function exportSheet(sheet: SheetIR, outPath?: string): Promise<string>;
//# sourceMappingURL=workbook.d.ts.map