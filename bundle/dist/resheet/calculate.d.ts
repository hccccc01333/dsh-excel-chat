import { type SheetIR } from './sheet.ts';
export { calculate, evaluate } from './arithmetic.ts';
/** Reconstruct from the confirmed screenshot, never from formula caches or
 * scenario values. Explicit overrides are replayed after numeric verification. */
export declare function rebuild(sheet: SheetIR): SheetIR;
export interface Change {
    address: string;
    value?: string;
    action?: 'keep' | 'accept' | 'column' | 'review' | 'enhanced' | 'verify' | 'correct';
    candidate?: number;
}
/** Work on a copy. Failed verification, including downstream division by zero, aborts the entire batch. */
export declare function changeSheet(sheet: SheetIR, changes: Change[]): SheetIR;
//# sourceMappingURL=calculate.d.ts.map