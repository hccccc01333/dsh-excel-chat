import type { AttachmentStore, ImageAttachmentRef } from '@deepseek-ai/dsh-attachment';
import { type Transcript } from './local-ocr.ts';
import { type CellIR, type SheetIR } from './sheet.ts';
import { type Quality } from './enhance.ts';
import type { Geometry } from './grid-lines.ts';
export type RegionReview = (image: ImageAttachmentRef, count: number, signal?: AbortSignal) => Promise<unknown>;
export declare function reviewStrip(data: Uint8Array, cells: CellIR[], signal?: AbortSignal, quality?: Quality): Promise<Buffer<ArrayBufferLike>>;
export declare function readReview(output: unknown, count: number): (string | null)[];
export declare function verifyLocal(grid: Transcript, source: SheetIR['source'], id: string, infer: boolean, review?: (cells: CellIR[]) => Promise<unknown>, signal?: AbortSignal): Promise<{
    sheet: SheetIR;
    visionMs: number;
}>;
export declare function recognizeOcr(data: Uint8Array, source: SheetIR['source'], id: string, lines: Geometry | undefined, store: AttachmentStore, infer: boolean, review?: RegionReview, signal?: AbortSignal): Promise<{
    sheet: SheetIR;
    visionMs: number;
    calls: number;
}>;
//# sourceMappingURL=hybrid.d.ts.map