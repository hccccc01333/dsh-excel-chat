import type { Context } from '@deepseek-ai/cordis';
import type { ExcelChatConfig } from '../index.ts';
import { type HostAgent } from './recognition.ts';
import { RecoveryStore } from './storage.ts';
export declare function createReSheet(ctx: Context, config?: ExcelChatConfig, storage?: RecoveryStore): {
    registerTools: () => void;
    command: ({ rawInput, agent, signal }: {
        rawInput: string;
        agent?: HostAgent;
        signal?: AbortSignal;
    }) => Promise<{
        kind: 'success';
        text: string;
    } | {
        kind: 'error';
        text: string;
    }>;
};
//# sourceMappingURL=index.d.ts.map