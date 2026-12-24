import { useCallback } from 'react';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { useAccountsReadV1 } from './accounts-read-v1';

/** The record's birth year, the PIN of the first access: beside the class, under the name. */
export function RecordBirthV1({
  client,
  scope,
}: Readonly<{
  client: PortalAdminClientV1;
  scope: Extract<ScopeV1, { kind: 'account' }>;
}>) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const result = await client.query(
        { contractVersion: 1, operation: 'birth-year', scope, page: {} },
        signal,
      );
      if (result.state !== 'birth-year') throw new PortalClientErrorV1('invalid-response');
      return result.year ? `Nascimento ${result.year}` : 'Nascimento: aguardando Relatório';
    },
    [client, scope],
  );
  const { state } = useAccountsReadV1(load);
  let birth = 'Nascimento …';
  if (state.state === 'ready') birth = state.data;
  else if (state.state === 'error') birth = 'Nascimento indisponível';
  return <span>{birth}</span>;
}
