import type { Context } from '@deepseek-ai/cordis'
import type { AttachmentStore, ImageAttachmentRef } from '@deepseek-ai/dsh-attachment'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { readFile } from 'node:fs/promises'
import type { VisionText } from './chart-visual.ts'

/**
 * Wrap the dsh `ctx.llm` streaming service plus `ctx.attachments` into the
 * visual critic's VisionText shape: upload the chart PNG as an image
 * attachment, send it with the checklist prompt, and collect text deltas.
 */
export function visionTextFromContext(ctx: Context, provider: string, model: string): VisionText {
  return async (imagePath, prompt, signal) => {
    if (!ctx.get('llm')) throw new Error('llm service is not mounted')
    const attachments = ctx.get('attachments') as AttachmentStore | undefined
    if (!attachments) throw new Error('attachments service is not mounted')
    const data = await readFile(imagePath)
    const ref = await attachments.saveImage({
      data,
      mediaType: 'image/png',
      name: imagePath.split(/[\\/]/).pop(),
    })
    return describeImage(ctx, ref, prompt, provider, model, 2000, signal)
  }
}

export async function describeImage(ctx: Context, ref: ImageAttachmentRef, prompt: string, provider: string, model: string, maxTokens: number, signal?: AbortSignal, sessionId?: string) {
  const llm = ctx.get('llm') as { stream(options: unknown): AsyncIterable<unknown> } | undefined
  if (!llm) throw new Error('llm service is not mounted')
  const message = createUserMessage({
    content: [
      { type: 'text', text: prompt },
      { type: 'image', attachment: ref },
    ],
    source: { kind: 'user' },
  })
  let text = ''
  for await (const rawChunk of llm.stream({
    provider,
    model,
    messages: [message],
    temperature: 0,
    maxTokens,
    signal,
    ...(sessionId ? { sessionId } : {}),
  })) {
    const chunk = rawChunk as { type: string; text?: string; reason?: { kind: string; failure?: { message?: string } } }
    if (chunk.type === 'text-delta' && typeof chunk.text === 'string') {
      text += chunk.text
    } else if (chunk.type === 'finish') {
      if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
        throw new Error(`LLM call failed: ${chunk.reason.failure?.message ?? chunk.reason.kind}`)
      }
    }
  }
  return text
}
