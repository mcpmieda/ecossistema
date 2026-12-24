import type { AdminResponseV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1, portalFailureV1 } from '../../student-portal/shared/transport-v1';
import type { AccountCommandV1 } from './accounts-values-v1';

export type AccountMutationStateV1 =
  | { state: 'idle' | 'pending' }
  | { state: 'committed'; version: number; operation: AccountCommandV1['operation'] }
  | { state: 'error'; error: PortalClientErrorV1; retryable: boolean; retryAt: number };

/** A committed write or, for a new QR, exactly the one of this account. */
function expectedResultV1(
  result: AdminResponseV1,
  operation: AccountCommandV1['operation'],
  accountId: string,
): result is Extract<AdminResponseV1, { state: 'committed' | 'qr' }> {
  if (operation !== 'qr-regenerate') return result.state === 'committed';
  return (
    result.state === 'qr' && result.cards.length === 1 && result.cards[0]!.accountId === accountId
  );
}

/** One access action at a time. The QR a change brings is never kept here: the QR code tab reads
 * the one the student has now. */
export function createAccountMutationV1(
  client: PortalAdminClientV1,
  accountId: string,
  publish: (state: AccountMutationStateV1) => void,
  now = Date.now,
) {
  let generation = 0,
    pending = false,
    retryAt = 0;
  let active: AbortController | undefined;
  let prepared:
    | (ReturnType<PortalAdminClientV1['prepareCommand']> & {
        operation: AccountCommandV1['operation'];
      })
    | undefined;
  async function run() {
    if (pending || !prepared || now() < retryAt) return;
    const { execute, operation } = prepared,
      current = ++generation,
      controller = new AbortController();
    active = controller;
    pending = true;
    publish({ state: 'pending' });
    try {
      const result = await execute(controller.signal);
      if (current !== generation || controller.signal.aborted) return;
      if (!expectedResultV1(result, operation, accountId))
        throw new PortalClientErrorV1('invalid-response');
      prepared = undefined;
      publish({ state: 'committed', version: result.version, operation });
    } catch (error) {
      if (current !== generation || controller.signal.aborted) return;
      const failed = portalFailureV1(error, now());
      const { failure, retryable } = failed;
      retryAt = failed.retryAt;
      if (!retryable) prepared = undefined;
      publish({ state: 'error', error: failure, retryable, retryAt });
    } finally {
      if (current === generation) {
        pending = false;
        active = undefined;
      }
    }
  }
  return {
    async submit(command: AccountCommandV1) {
      if (pending || prepared) return;
      if (
        command.accountId !== accountId ||
        !['block', 'password-reset', 'account-reset', 'qr-regenerate'].includes(command.operation)
      )
        throw new PortalClientErrorV1('invalid-request');
      prepared = { ...client.prepareCommand(command), operation: command.operation };
      retryAt = 0;
      await run();
    },
    retry: run,
    clear() {
      generation++;
      active?.abort();
      active = prepared = undefined;
      pending = false;
      retryAt = 0;
      publish({ state: 'idle' });
    },
  };
}
