export type Sample = {
    index: number;
    width: number;
    height: number;
    left: number;
    top: number;
    background: number;
};
export declare function bitmapNumber(data: Uint8Array, stride: number, crop: Sample, text: string): string;
export declare function softMinus(data: Uint8Array, stride: number, crop: Sample, text: string): string;
export declare function isolated(data: Uint8Array, stride: number, crop: Sample): Sample;
export declare function numericReading(data: Uint8Array, stride: number, crop: Sample, first: string, second: string, repeat?: string): string;
export declare function digitReadings(data: Uint8Array, stride: number, crops: Sample[], first: string[], second: string[]): Map<number, string>;
//# sourceMappingURL=ocr-glyphs.d.ts.map