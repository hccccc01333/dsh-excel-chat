import type { Context } from '@deepseek-ai/cordis';
import type { ImageAttachmentRef } from '@deepseek-ai/dsh-attachment';
import { type SheetIR } from './sheet.ts';
import { type RegionReview } from './hybrid.ts';
export type RecognitionMode = 'vision' | 'local' | 'hybrid';
type OcrProvider = {
    mode: 'local';
} | {
    mode: 'hybrid';
    review: RegionReview;
};
export declare function ocrProvider(ctx: Context, mode: 'local' | 'hybrid', route?: Route, sessionId?: string): OcrProvider;
export interface RecognitionProvider {
    recognize(image: ImageAttachmentRef, signal?: AbortSignal, hint?: {
        rows: number;
        columns: number;
        section?: 'first' | 'body';
    }): Promise<unknown>;
}
export interface Route {
    provider: string;
    model: string;
}
export interface HostAgent {
    id: string;
    model?: {
        current(): Route | undefined;
    };
    session?: {
        deriveMessages(): {
            role: string;
            source?: {
                kind: string;
            };
            content: readonly {
                type: string;
                attachment?: ImageAttachmentRef;
            }[];
        }[];
    };
}
export declare function visionProvider(ctx: Context, route: Route, sessionId?: string): RecognitionProvider;
export declare function recover(ctx: Context, agent: HostAgent | undefined, provider: RecognitionProvider | OcrProvider, paths?: string[], infer?: boolean, signal?: AbortSignal, reuse?: (ref: ImageAttachmentRef) => SheetIR | undefined, segment?: boolean, overlapRows?: number[]): Promise<{
    ref: ImageAttachmentRef;
    additionalRefs: ImageAttachmentRef[];
    sheet: SheetIR;
    timing: {
        mode: string;
        parts: number;
        calls: number;
        visionMs: number;
        localMs: number;
    };
} | {
    ref: ImageAttachmentRef;
    sheet: {
        name: string;
        recognition?: {
            mode: 'local' | 'hybrid';
            reviewed: number;
            failed: number;
            enhancedPages?: number;
            deferred?: number;
        };
        rows: number;
        columns: number;
        headerRow: number;
        fields: import("./sheet.ts").Field[];
        cells: import("./sheet.ts").CellIR[];
        mergedRanges: string[];
        formulas: import("./sheet.ts").Candidate[];
        inferenceDisabled?: boolean;
        warnings: {
            address: string;
            message: string;
        }[];
        id: `${string}-${string}-${string}-${string}-${string}`;
        source: {
            type: 'screenshot';
            path: string;
            width: number;
            height: number;
        };
    };
    timing: {
        mode: string;
        calls: number;
        visionMs: number;
        localMs: number;
    };
} | {
    ref: ImageAttachmentRef;
    sheet: SheetIR;
    timing: {
        mode: "hybrid" | "local";
        calls: number;
        visionMs: number;
        localMs: number;
    };
} | {
    ref: ImageAttachmentRef;
    sheet: SheetIR;
    timing: {
        mode: string;
        parts: number;
        calls: number;
        retries: number;
        visionMs: number;
        localMs: number;
    };
}>;
export {};
//# sourceMappingURL=recognition.d.ts.map