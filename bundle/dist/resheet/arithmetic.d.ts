import { type SheetIR, type Value } from './sheet.ts';
/** Only the local arithmetic subset can reach Excel as executable formulas. */
export declare function evaluate(formula: string, read: (address: string) => Value): number;
export declare function calculate(sheet: SheetIR): void;
//# sourceMappingURL=arithmetic.d.ts.map