import type { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'

/**
 * Bring up the minimal DSH 0.3 host the plugin expects: the system prompt, the
 * tool service, and the native tool root.
 *
 * Since 0.3, `systemPrompt` injects `sessionProjections`, and `tools` injects
 * `systemPrompt`, so a test that only mounts the latter two stays parked and
 * every registration silently disappears. The plugin registers prompt sections
 * but never assembles a session prompt, so a projection registry that accepts
 * a registration and reports an empty state is enough here.
 */
export async function mountTools(ctx: Context): Promise<void> {
  ctx.provide('sessionProjections' as never, {
    register: () => ({
      stateOf: () => undefined,
      readerFor: () => () => undefined,
      dispose: async () => {},
    }),
  } as never)
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin(NativeToolRegistry)
}
