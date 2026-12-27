export interface Geometry {
    x: number[];
    y: number[];
    cuts?: number[];
    dividers?: Uint8Array[];
}
export declare function detectLines(png: Uint8Array, width: number, height: number): Geometry | undefined;
export declare function detectJpegLines(bytes: Uint8Array, width: number, height: number): Promise<Geometry | undefined>;
export declare function gridHint(lines?: Geometry): {
    rows: number;
    columns: number;
};
export declare function completeGeometry(lines: Geometry, hint: {
    rows: number;
    columns: number;
}): {
    x: number[];
    y: number[];
};
/** A local hint never overrides the number of cells transcribed by the provider. */
export declare function applyLines(grid: unknown, lines?: Geometry): unknown;
export declare function alignGrid(grid: unknown, png: Uint8Array, width: number, height: number): unknown;
//# sourceMappingURL=grid-lines.d.ts.map