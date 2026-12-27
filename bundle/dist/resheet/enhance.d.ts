import type { Transcript } from './local-ocr.ts';
import { type Sample } from './ocr-glyphs.ts';
export type Quality = 'blur' | 'small' | 'faint';
export declare function imageQuality(data: Uint8Array, width: number, xs: number[], ys: number[]): Quality | undefined;
export declare function enhance(data: Buffer, width: number, quality: Quality): Buffer<ArrayBuffer>;
type Source = {
    pixels: Uint8Array;
    width: number;
    crops: Map<number, Sample>;
};
export declare function reconcile(base: Transcript, other: Transcript, quality: Quality, source: Source): Transcript;
export {};
//# sourceMappingURL=enhance.d.ts.map