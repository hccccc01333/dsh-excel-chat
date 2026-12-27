import { type CellIR, type Field, type SheetIR } from './sheet.ts';
export interface Adjustment {
    column: string;
    factor?: number;
    value?: number;
}
export interface Scenario {
    row?: number;
    adjustments: Adjustment[];
}
type Variable = {
    index: number;
    column: string;
    label: string;
    field: Field;
    percentage: boolean;
};
export interface Calculator {
    rows: number[];
    excluded: number[];
    inputs: Variable[];
    outputs: Variable[];
}
export type Metric = {
    column: string;
    label: string;
    percentage: boolean;
    method: 'value' | 'sum' | 'average' | 'weighted';
    before: number;
    after: number;
    delta: number;
};
export declare function at(sheet: SheetIR, row: number, index: number): CellIR;
export declare function buildCalculator(sheet: SheetIR): Calculator;
export declare function adjustedText(cell: CellIR, value: number): string;
/** Always calculate from the supplied revision. The workbench only sends
 * the parameters to the host, which rediscovers and validates all inputs. */
export declare function simulate(sheet: SheetIR, scenario: Scenario, plan?: Calculator): {
    next: SheetIR;
    changedInputs: number;
    metrics: Metric[];
};
export {};
//# sourceMappingURL=simulation.d.ts.map