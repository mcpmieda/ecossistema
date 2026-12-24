import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '@heroui/react';
import { RefreshCw } from 'lucide-react';
import { schoolWallClockV1 } from '../../../../shared/locale-format-v1';
import type { AdminResponseV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import {
  createLatestPortalRequestV1,
  type PortalLoadStateV1,
} from '../../student-portal/shared/latest-request-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { authorizationLostV1, type OperationsPropsV1 } from '../overview/operations-values-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import { useReadAgainV1 } from '../shared/continuous-read-v1';

type Props = Pick<
  OperationsPropsV1,
  'client' | 'scope' | 'identityKey' | 'refreshKey' | 'onAuthorizationLost'
> & {
  /** The same touch asks again for what is listed with this number. */
  onRefresh?: () => void;
};
type Presence = Extract<AdminResponseV1, { state: 'presence' }>;
/** Who is on the Portal now: read when it opens and when asked, never by itself. */
export function StudentPresenceV1(props: Readonly<Props>) {
  return <PresenceBodyV1 key={props.identityKey + settingsScopeKeyV1(props.scope)} {...props} />;
}
function PresenceBodyV1({
  client,
  scope,
  refreshKey,
  onAuthorizationLost,
  onRefresh,
}: Readonly<Props>) {
  const [state, setState] = useState<PortalLoadStateV1<Presence>>({ state: 'idle' });
  const denied = useRef(false);
  const callback = useRef(onAuthorizationLost);
  callback.current = onAuthorizationLost;
  const reader = useMemo(() => createLatestPortalRequestV1<Presence>(setState), []);
  const read = () => {
    if (denied.current) return;
    return reader.run(
      async (signal) => {
        try {
          const response = await client.query(
            { contractVersion: 1, operation: 'presence', scope, page: { limit: 1 } },
            signal,
          );
          signal.throwIfAborted();
          if (response.state !== 'presence') throw new PortalClientErrorV1('invalid-response');
          return response;
        } catch (error) {
          if (
            !signal.aborted &&
            error instanceof PortalClientErrorV1 &&
            authorizationLostV1(error)
          ) {
            denied.current = true;
            callback.current?.(error);
          }
          throw error;
        }
      },
      { background: true },
    );
  };
  useEffect(() => {
    void read();
    const hide = () => reader.clear();
    window.addEventListener('pagehide', hide);
    return () => {
      reader.clear();
      window.removeEventListener('pagehide', hide);
    };
  }, [client, reader]);
  useReadAgainV1(refreshKey, () => void read());
  const ready = state.state === 'ready' ? state : null;
  const reading = state.state === 'loading' || Boolean(ready?.refreshing);
  const connected = ready?.data.connectedStudents ?? 0;
  const student = connected > 0 ? 'Conectado agora' : 'Desconectado';
  let note: ReactNode = null;
  if (state.state === 'error' || ready?.refreshError)
    note = <output className="contents">Não foi possível consultar as conexões.</output>;
  else if (ready) {
    const at = schoolWallClockV1(Date.parse(ready.data.observedAt)).slice(11, 16);
    note = (
      <time dateTime={ready.data.observedAt}>
        {scope.kind === 'account' ? 'conferido às' : 'às'} {at}
      </time>
    );
  }
  return (
    <section
      aria-label="Conectados agora"
      className="pa-presence"
      data-tone={connected > 0 ? 'success' : 'neutral'}
    >
      <span className="pa-presence__dot" aria-hidden="true" />
      {scope.kind === 'account' ? (
        <output>{ready ? student : '—'}</output>
      ) : (
        <>
          <output className="pa-presence__count" aria-label="Quantidade de alunos conectados">
            {ready ? connected : '—'}
          </output>
          <span>{connected === 1 ? 'aluno conectado' : 'alunos conectados'}</span>
        </>
      )}
      <small>{note}</small>
      <Button
        isIconOnly
        size="sm"
        variant="tertiary"
        aria-label="Atualizar conexões"
        isDisabled={reading || denied.current}
        onPress={() => {
          void read();
          onRefresh?.();
        }}
      >
        <RefreshCw data-reading={reading || undefined} aria-hidden="true" />
      </Button>
    </section>
  );
}
