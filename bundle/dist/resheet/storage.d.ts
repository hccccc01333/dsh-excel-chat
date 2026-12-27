import type { ImageAttachmentRef } from '@deepseek-ai/dsh-attachment';
import type { SheetIR } from './sheet.ts';
export interface Recovery {
    owner?: string;
    recognitionKey: string;
    previous?: SheetIR;
    redo?: SheetIR;
    ref: ImageAttachmentRef;
    additionalRefs?: ImageAttachmentRef[];
    original: SheetIR;
    sheet: SheetIR;
    revision: number;
    savedAt?: number;
}
export declare const stale = "\u8868\u683C\u5DF2\u6709\u65B0\u4FEE\u6539\uFF0C\u8BF7\u91CD\u65B0\u8F7D\u5165";
/** Lazy, local and scoped to the DSH session. No SQL connection for unowned calls. */
export declare class RecoveryStore {
    private db?;
    private readonly file;
    constructor(file?: string);
    private open;
    close(): void;
    insert(state: Recovery): number;
    update(state: Recovery): number;
    read(owner: string, id: string, cached?: Recovery): Recovery | undefined;
}
//# sourceMappingURL=storage.d.ts.map