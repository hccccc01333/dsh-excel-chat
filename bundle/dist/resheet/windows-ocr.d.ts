export type Word = {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
};
export declare function windowsOcr(images: Uint8Array[], signal?: AbortSignal): Promise<Word[][]>;
//# sourceMappingURL=windows-ocr.d.ts.map