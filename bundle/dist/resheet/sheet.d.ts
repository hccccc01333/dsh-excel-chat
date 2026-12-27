export type Field = 'price' | 'qty' | 'sales' | 'unitCost' | 'cost' | 'profit' | 'margin' | 'basePay' | 'bonus' | 'grossPay' | 'discount' | 'discounted' | 'target' | 'actual' | 'completion' | 'prior' | 'current' | 'growth' | 'input' | 'unknown';
export type Value = string | number | boolean | null;
export type OcrEvidence = {
    reason: string;
    native?: string;
    alternative?: string;
    supplement?: string;
    enhanced?: string;
    review?: string;
};
export interface CellIR {
    address: string;
    rawText: string;
    /** Confirmed source transcription, independent of later scenario edits. */
    correction?: {
        text: string;
        via: 'review' | 'enhanced' | 'correct' | 'verify';
    };
    value: Value;
    dataType: 'text' | 'empty' | 'currency' | 'number' | 'percentage' | 'date';
    decimals: number;
    confidence: number | null;
    ocr?: OcrEvidence;
    bbox: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    status: 'recognized' | 'verified' | 'pending' | 'conflict' | 'user_confirmed';
    inferredFormula?: string;
    formula?: string;
    edited?: string;
    coveredBy?: string;
}
export interface Candidate {
    target: string;
    label: string;
    score: number;
    matched: number;
    tested: number;
    conflicts: string[];
    expressions: Record<string, string>;
}
export interface SourcePage {
    width: number;
    height: number;
    headerRows: number;
    overlapRows: number;
    /** Physical row index -> one-based workbook row, including repeated headers. */
    rowMap: number[];
    /** Only duplicated cells need a second bounding box. */
    repeatedBoxes: CellIR['bbox'][];
}
export interface SheetIR {
    id: string;
    name: string;
    recognition?: {
        mode: 'local' | 'hybrid';
        reviewed: number;
        failed: number;
        enhancedPages?: number;
        deferred?: number;
    };
    source: {
        type: 'screenshot';
        path: string;
        width: number;
        height: number;
        pages?: SourcePage[];
    };
    rows: number;
    columns: number;
    headerRow: number;
    fields: Field[];
    cells: CellIR[];
    mergedRanges: string[];
    formulas: Candidate[];
    inferenceDisabled?: boolean;
    warnings: {
        address: string;
        message: string;
    }[];
}
export declare function transcription(cell: CellIR): string;
export declare function isIdentifier(title: string): boolean;
export declare function headerText(sheet: Pick<SheetIR, 'cells' | 'columns' | 'headerRow'>, index: number): string;
export declare function normalize(raw: string): Pick<CellIR, 'value' | 'dataType' | 'decimals'>;
export declare function matches(cell: CellIR, result: number): boolean;
export declare function field(text: string, hint?: unknown): Field;
export declare function position(address: string): {
    col: number;
    row: number;
};
/** A compact grid avoids repeating four coordinates for every token in the model output. */
export declare function parseGrid(input: unknown, source: SheetIR['source'], id: string): SheetIR;
//# sourceMappingURL=sheet.d.ts.map