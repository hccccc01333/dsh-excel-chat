import type { AttachmentStore, ImageAttachmentRef } from '@deepseek-ai/dsh-attachment';
import type { Geometry } from './grid-lines.ts';
import type { RecognitionProvider } from './recognition.ts';
export type Band = {
    start: number;
    end: number;
};
export declare function planBands(grid: Geometry): Band[] | undefined;
export declare class IncompleteGrid extends Error {
}
export declare function readBands(bands: Band[], columns: number, crop: (band: Band) => Promise<ImageAttachmentRef>, provider: RecognitionProvider, signal?: AbortSignal): Promise<{
    grid: {
        rows: string[][];
        headerRow: number;
        fields: unknown[];
        mergedRanges: string[];
        uncertain: string[];
        confidence: any;
    };
    parts: number;
    calls: number;
    retries: number;
}>;
export declare function recognizeLongTable(grid: Geometry, data: Uint8Array, image: ImageAttachmentRef, store: AttachmentStore, provider: RecognitionProvider, signal?: AbortSignal): Promise<{
    grid: {
        rows: string[][];
        headerRow: number;
        fields: unknown[];
        mergedRanges: string[];
        uncertain: string[];
        confidence: any;
    };
    parts: number;
    calls: number;
    retries: number;
}>;
//# sourceMappingURL=long-table.d.ts.map