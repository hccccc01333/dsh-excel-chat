import type { LlmText } from './advisor.ts';
import type { AgentPlanner } from './agent.ts';
/**
 * Concrete argument corrections for the shapes that consumed all three rounds
 * in the published benchmark. Kept as data so the prompt cannot drift from the
 * operation schema unnoticed (see tests/llm-planner.test.ts).
 */
export declare const REPLAN_HINTS: string[];
/**
 * LLM-backed planner/verifier for the goal-driven agent loop. The planner
 * proposes excel_operate steps from the goal + file profile; the verifier
 * judges whether the executed result achieved the goal.
 */
export declare function createLlmPlanner(llm: LlmText): AgentPlanner;
//# sourceMappingURL=llm-planner.d.ts.map