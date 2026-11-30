import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { useCallback, useEffect, useRef } from 'react';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { useAccountsReadV1 } from '../accounts/accounts-read-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { usePanelScopeV1 } from '../shared/panel-scope-v1';
import { settingsScopeLabelV1 } from '../settings/settings-values-v1';

export interface OperationsPropsV1 {
  client: PortalAdminClientV1;
  reader: PortalAdminReadClientV2;
  scope: ScopeV1;
  identityKey: string;
  canWrite: boolean;
  scopeLabel?: string;
  onAuthorizationLost?: (error: PortalClientErrorV1) => void;
}
const operationDateFormatterV1 = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  dateStyle: 'short',
  timeStyle: 'medium',
});
export const operationDateV1 = (value: string | null) =>
  value === null ? 'Não disponível' : operationDateFormatterV1.format(new Date(value));
export const authorizationLostV1 = (error: PortalClientErrorV1) =>
  error.state === 'unauthenticated' || error.state === 'forbidden';
/** The Painel do Aluno chooses the class (tabs on top); a view names the scope it is given. */
export function useOperationsLabelV1(props: Pick<OperationsPropsV1, 'scope' | 'scopeLabel'>) {
  const managed = usePanelScopeV1();
  return props.scopeLabel ?? managed?.label ?? settingsScopeLabelV1(props.scope);
}
export function useOperationalReadV1<T>(
  load: (signal: AbortSignal) => Promise<T>,
  onAuthorizationLost?: OperationsPropsV1['onAuthorizationLost'],
  active = true,
) {
  const callback = useRef(onAuthorizationLost);
  useEffect(() => {
    callback.current = onAuthorizationLost;
  }, [onAuthorizationLost]);
  const guarded = useCallback(
    async (signal: AbortSignal) => {
      try {
        return await load(signal);
      } catch (error) {
        if (!signal.aborted && error instanceof PortalClientErrorV1 && authorizationLostV1(error))
          callback.current?.(error);
        throw error;
      }
    },
    [load],
  );
  const read = useAccountsReadV1(guarded, active);
  useEffect(() => {
    const clear = () => read.clear();
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, [read.clear]);
  return read;
}
