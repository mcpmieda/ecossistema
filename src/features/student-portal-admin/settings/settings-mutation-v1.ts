import type { AdminCommandV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1, portalFailureV1 } from '../../student-portal/shared/transport-v1';

export type SettingsCommandV1 = Extract<
  AdminCommandV1,
  { operation: 'settings-set' | 'settings-inherit' | 'links-close' }
>;
export type CommandMutationStateV1 =
  | { state: 'idle' | 'pending' | 'expired' }
  | { state: 'committed'; version: number }
  | { state: 'error'; error: PortalClientErrorV1; retryable: boolean; retryAt: number };
/** Without a maximum age, a settings command is never 'expired'. */
export type SettingsMutationStateV1 = CommandMutationStateV1;

/**
 * One intended command. An unconfirmed answer repeats the same bytes, CAS and idempotency key
 * once Retry-After allows; a definitive failure drops the command. `keepPending` refuses a new
 * command while one waits to be repeated; `maxAgeMs` stops repeating before the server's receipt
 * window ends; `expectedVersion` refuses an answer older than the reviewed state.
 */
export function createCommandMutationV1(
  client: PortalAdminClientV1,
  publish: (state: CommandMutationStateV1) => void,
  { canWrite = true, maxAgeMs = Infinity, keepPending = false } = {},
  now: () => number = Date.now,
) {
  let generation = 0,
    disposed = false,
    retryAt = 0,
    started = 0,
    expected = 0;
  let active: AbortController | undefined;
  let prepared: ReturnType<PortalAdminClientV1['prepareCommand']> | undefined;
  function clear() {
    generation++;
    active?.abort();
    active = undefined;
    prepared = undefined;
    retryAt = 0;
    if (!disposed) publish({ state: 'idle' });
  }
  async function run() {
    if (disposed || !canWrite || active || !prepared || now() < retryAt) return;
    if (now() - started >= maxAgeMs) {
      clear();
      publish({ state: 'expired' });
      return;
    }
    const command = prepared,
      current = ++generation,
      controller = new AbortController();
    active = controller;
    publish({ state: 'pending' });
    try {
      const result = await command.execute(controller.signal);
      if (disposed || current !== generation || controller.signal.aborted) return;
      if (result.state !== 'committed' || result.version < expected)
        throw new PortalClientErrorV1('invalid-response');
      prepared = undefined;
      publish({ state: 'committed', version: result.version });
    } catch (error) {
      if (disposed || current !== generation || controller.signal.aborted) return;
      const failed = portalFailureV1(error, now());
      retryAt = failed.retryAt;
      if (!failed.retryable) prepared = undefined;
      publish({ state: 'error', error: failed.failure, retryable: failed.retryable, retryAt });
    } finally {
      if (current === generation) active = undefined;
    }
  }
  return {
    busy: () => Boolean(active) || (keepPending && Boolean(prepared)),
    async submit(command: AdminCommandV1, expectedVersion = 0) {
      if (disposed || !canWrite || active || (keepPending && prepared)) return;
      prepared = client.prepareCommand(command);
      started = now();
      expected = expectedVersion;
      retryAt = 0;
      await run();
    },
    retry: run,
    clear,
    dispose() {
      disposed = true;
      clear();
    },
  };
}

/** Same intended command keeps the original bytes, CAS and idempotency key on an uncertain retry. */
export function createSettingsMutationV1(
  client: PortalAdminClientV1,
  publish: (state: SettingsMutationStateV1) => void,
  now: () => number = Date.now,
) {
  const core = createCommandMutationV1(client, publish, {}, now);
  return {
    async submit(command: SettingsCommandV1) {
      if (core.busy()) return;
      if (!['settings-set', 'settings-inherit', 'links-close'].includes(command.operation))
        throw new PortalClientErrorV1('invalid-request');
      await core.submit(command);
    },
    retry: core.retry,
    clear: core.clear,
    dispose: core.dispose,
  };
}
