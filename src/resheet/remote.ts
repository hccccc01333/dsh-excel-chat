import type { Context } from '@deepseek-ai/cordis'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import type { HostAgent } from './recognition.ts'
import type { createReSheet } from './index.ts'

/**
 * DSH 0.3 persists slash-command results in the conversation. Keep sheet
 * contents and image bytes off that channel. The gateway resolves the agent
 * parameter from the session and applies its usual session access check.
 */
export function mountWorkbench(ctx: Context, handle: ReturnType<typeof createReSheet>['command']) {
  class ExcelWorkbench extends TypertRemoteService {
    constructor() { super(ctx, 'excelReSheet') }

    @Remote
    async interact(agent: HostAgent, rawInput: string, signal: AbortSignal) {
      if (!agent?.id || typeof rawInput !== 'string') throw new Error('Invalid ReSheet session')
      return handle({ agent, rawInput, signal })
    }
  }
  new ExcelWorkbench()
}
