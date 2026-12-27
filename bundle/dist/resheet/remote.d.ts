import type { Context } from '@deepseek-ai/cordis';
import type { createReSheet } from './index.ts';
/**
 * DSH 0.3 persists slash-command results in the conversation. Keep sheet
 * contents and image bytes off that channel. The gateway resolves the agent
 * parameter from the session and applies its usual session access check.
 */
export declare function mountWorkbench(ctx: Context, handle: ReturnType<typeof createReSheet>['command']): void;
//# sourceMappingURL=remote.d.ts.map