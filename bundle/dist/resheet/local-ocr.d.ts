import { type Geometry } from './grid-lines.ts';
import { type OcrEvidence } from './sheet.ts';
type LocalIssue = OcrEvidence;
export declare function singleLetterColumn(values: string[]): boolean;
export interface Transcript {
    quality?: import('./enhance.ts').Quality;
    rows: string[][];
    headerRow: number;
    x: number[];
    y: number[];
    issues: Map<string, LocalIssue>;
    evidence?: Map<string, LocalIssue>;
    mergedRanges?: string[];
}
export declare function sharpHost(): any;
export declare function readLocal(data: Uint8Array, width: number, height: number, lines?: Geometry, signal?: AbortSignal): Promise<Transcript>;
export {};
//# sourceMappingURL=local-ocr.d.ts.map