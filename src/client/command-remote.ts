export interface CommandsRemote {
  execute(...args: unknown[]): Promise<unknown>
  has?: unknown
}

export interface CommandOutcome {
  kind: string
  text?: string
}

/**
 * DSH 0.3 passes the session and attachment array explicitly. The 0.2.2
 * gateway injected the session. Older hosts returned the result directly.
 * Select the signature before dispatch so a write is never retried.
 */
export async function executeCommand(remote: CommandsRemote, line: string, sessionId: string, phasedView: boolean) {
  const args = phasedView ? [sessionId, line, []]
    : typeof remote.has === 'function' ? [line, []] : [sessionId, line]
  const outcome = await remote.execute(...args) as {
    ok?: boolean
    error?: { message?: string }
    value?: { result?: CommandOutcome }
    result?: CommandOutcome
  }
  if (outcome.ok === false && outcome.error?.message) throw new Error(outcome.error.message)
  return outcome.value?.result ?? outcome.result
}

export interface WorkbenchConnection {
  rpc?: {
    call(route: string, endpoint: string, payload: unknown, signal: AbortSignal): Promise<{
      ok: boolean
      value?: CommandOutcome
      error?: { message?: string }
    }>
  }
}

/** Workbench requests contain the complete table. Never replay a failed RPC as a chat command. */
export async function runWorkbench(connection: WorkbenchConnection, sessionId: string, payload: unknown) {
  const result = await connection.rpc!.call('/api', 'excelReSheet/interact',
    { args: { agentId: sessionId, rawInput: JSON.stringify(payload) } }, AbortSignal.timeout(60000))
  if (!result.ok || !result.value?.kind) throw new Error(result.error?.message || 'ReSheet RPC unavailable')
  return result.value
}
