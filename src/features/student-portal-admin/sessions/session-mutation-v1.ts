import {
  adminCommandV1,
  type AdminCommandV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import {
  createCommandMutationV1,
  type CommandMutationStateV1,
} from '../settings/settings-mutation-v1';
export type RevokeCommandV1 = Extract<AdminCommandV1, { operation: 'sessions-revoke' }>;
export type SessionMutationStateV1 = CommandMutationStateV1;
/** Only this explicit revocation intent is retained for uncertain receipt replay (under 24h). */
export function createSessionMutationV1(
  client: PortalAdminClientV1,
  canWrite: boolean,
  publish: (state: SessionMutationStateV1) => void,
  now = Date.now,
) {
  const core = createCommandMutationV1(
    client,
    publish,
    { canWrite, maxAgeMs: 23 * 3_600_000, keepPending: true },
    now,
  );
  return {
    async submit(input: RevokeCommandV1) {
      if (!canWrite || core.busy()) return;
      const command = adminCommandV1.parse(input);
      if (command.operation !== 'sessions-revoke' || command.scope.kind === 'school')
        throw new PortalClientErrorV1('invalid-request');
      await core.submit(command, command.expectedVersion);
    },
    retry: core.retry,
    clear: core.clear,
  };
}
