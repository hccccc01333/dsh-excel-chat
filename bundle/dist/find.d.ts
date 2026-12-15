export type FindMode = 'contains' | 'whole' | 'regex';
export interface FindOptions {
    query: string;
    sheet?: string;
    mode?: FindMode;
    caseSensitive?: boolean;
    /** Search cached cell values (the default). */
    inValues?: boolean;
    /** Search formula text as well (the default). */
    inFormulas?: boolean;
    maxResults?: number;
}
export interface FindMatch {
    sheet: string;
    /** Address without the sheet prefix, e.g. "C12". */
    cell: string;
    /** Canonical `Sheet!C12` id accepted by excel_read / excel_operate. */
    id: string;
    type: string;
    value: string | number | boolean | null;
    formula?: string;
    /** The substring that actually matched, for regex and partial searches. */
    match: string;
}
export interface FindResult {
    query: string;
    mode: FindMode;
    sheetsSearched: number;
    cellsSearched: number;
    matches: FindMatch[];
    totalMatches: number;
    truncated: boolean;
}
/** Search a workbook without modifying it. */
export declare function findInWorkbook(path: string, options: FindOptions): Promise<FindResult>;
//# sourceMappingURL=find.d.ts.map