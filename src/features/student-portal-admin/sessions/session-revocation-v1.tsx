import { useEffect, useMemo, useState } from 'react';
import { AlertDialog, Button, Spinner } from '@heroui/react';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { authorizationLostV1, type OperationsPropsV1 } from '../overview/operations-values-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import {
  createSessionMutationV1,
  type RevokeCommandV1,
  type SessionMutationStateV1,
} from './session-mutation-v1';

export type SessionsPageV2 = Extract<AdminReadResponseV2, { state: 'sessions-read' }>;
export type SessionRowV2 = SessionsPageV2['items'][number];

/** What was asked to end: one session, or every open one of the student. */
export interface RevocationTargetV1 {
  readonly scope: Extract<ScopeV1, { kind: 'account' }>;
  readonly name: string;
  readonly session?: SessionRowV2;
}

/** The fresh read before ending: this same student, and the session still open. */
function assertFreshSessionsV1(
  fresh: AdminReadResponseV2,
  { scope, session }: RevocationTargetV1,
): asserts fresh is SessionsPageV2 {
  if (
    fresh.state !== 'sessions-read' ||
    settingsScopeKeyV1(fresh.scope) !== settingsScopeKeyV1(scope)
  )
    throw new PortalClientErrorV1('invalid-response');
  const now = fresh.items.find((item) => item.sessionId === session?.sessionId);
  if (
    fresh.revocableCount === 0 ||
    fresh.items.some((item) => item.accountId !== scope.accountId) ||
    now?.validity === 'revoked' ||
    now?.validity === 'expired'
  )
    throw new PortalClientErrorV1('conflict');
}

const openSessionsV1 = (count: number) =>
  count === 1 ? '1 sessão aberta' : `${count} sessões abertas`;
function failureTextV1(error: PortalClientErrorV1, retryable: boolean) {
  if (error.state === 'conflict') return 'O estado mudou. Consulte novamente antes de confirmar.';
  return retryable
    ? 'Não foi possível confirmar a resposta. Retomar repete somente a mesma solicitação.'
    : 'A solicitação não pôde ser concluída.';
}

type CheckV1 =
  | { state: 'reading' }
  | { state: 'ready'; command: RevokeCommandV1; count: number }
  | { state: 'failed'; error: PortalClientErrorV1 };

/** What stopped it, in words; null while nothing did. */
function revocationFailureV1(
  check: CheckV1,
  mutation: SessionMutationStateV1,
  retryable: boolean,
): string | null {
  if (check.state === 'failed') return failureTextV1(check.error, false);
  if (mutation.state === 'error') return failureTextV1(mutation.error, retryable);
  if (mutation.state === 'expired')
    return 'O prazo de retomada terminou. Consulte o estado antes de uma nova decisão.';
  return null;
}

/** What is being done or, once checked, what will be ended. */
function revocationStatusV1(check: CheckV1, writing: boolean, target: RevocationTargetV1): string {
  if (writing) return 'Encerrando sessões…';
  if (check.state !== 'ready') return 'Conferindo acessos…';
  if (target.session) return `Iniciada em ${schoolShortDateTimeTextV1(target.session.createdAt)}`;
  return openSessionsV1(check.count);
}

/** Ending sessions, from the click to the server's answer: what is open is read again before it
 * can be confirmed, and an answer that did not come repeats the same request. */
export function SessionRevocationV1({
  client,
  reader,
  canWrite,
  target,
  onAuthorizationLost,
  onWait,
  onClose,
  onEnded,
}: Readonly<
  Pick<OperationsPropsV1, 'client' | 'reader' | 'canWrite' | 'onAuthorizationLost'> & {
    target: RevocationTargetV1;
    /** The server asked to wait: until when (epoch ms) nothing else can be ended. */
    onWait: (until: number) => void;
    /** `failed`: what is on screen may be old. */
    onClose: (failed: boolean) => void;
    onEnded: () => void;
  }
>) {
  const [check, setCheck] = useState<CheckV1>({ state: 'reading' });
  const [mutation, setMutation] = useState<SessionMutationStateV1>({ state: 'idle' });
  const operation = useMemo(
    () => createSessionMutationV1(client, canWrite, setMutation),
    [client, canWrite],
  );
  useEffect(() => () => operation.clear(), [operation]);
  useEffect(() => {
    const controller = new AbortController();
    async function read() {
      try {
        const fresh = await reader.query(
          {
            contractVersion: 2,
            operation: 'sessions-read',
            scope: target.scope,
            page: { limit: 100 },
          },
          controller.signal,
        );
        controller.signal.throwIfAborted();
        assertFreshSessionsV1(fresh, target);
        setCheck({
          state: 'ready',
          count: fresh.revocableCount,
          command: {
            contractVersion: 1,
            operation: 'sessions-revoke',
            scope: target.scope,
            ...(target.session ? { sessionId: target.session.sessionId } : {}),
            expectedVersion: fresh.version,
            idempotencyKey: crypto.randomUUID(),
            confirmed: true,
          },
        });
      } catch (failure) {
        if (controller.signal.aborted) return;
        const error =
          failure instanceof PortalClientErrorV1
            ? failure
            : new PortalClientErrorV1('network-error');
        setCheck({ state: 'failed', error });
        if (authorizationLostV1(error)) onAuthorizationLost?.(error);
        else if (error.retryAfterSeconds) onWait(Date.now() + error.retryAfterSeconds * 1000);
      }
    }
    void read();
    return () => controller.abort();
  }, [reader, target]);
  useEffect(() => {
    if (mutation.state === 'committed') onEnded();
    if (mutation.state === 'error' && authorizationLostV1(mutation.error))
      onAuthorizationLost?.(mutation.error);
  }, [mutation]);
  const retryReady = useRetryReadyV1(mutation.state === 'error' ? mutation.retryAt : 0);

  const retryable = mutation.state === 'error' && mutation.retryable;
  const failure = revocationFailureV1(check, mutation, retryable);
  const writing = mutation.state === 'pending' || mutation.state === 'committed';
  return (
    <AlertDialog.Backdrop
      isOpen
      isDismissable={false}
      isKeyboardDismissDisabled={writing || failure !== null}
      onOpenChange={(open) => {
        if (!open) onClose(false);
      }}
    >
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog className="pa-operations-dialog">
          <AlertDialog.Header>
            <AlertDialog.Heading>
              {target.session ? 'Encerrar sessão' : 'Encerrar todas as sessões'}
            </AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="pa-sessions-review">
            <strong>{target.name}</strong>
            {failure ? (
              <p role="alert">{failure}</p>
            ) : (
              <output>
                {writing || check.state === 'reading' ? (
                  <Spinner size="sm" aria-hidden="true" />
                ) : null}
                {revocationStatusV1(check, writing, target)}
              </output>
            )}
            <p>Senha e QR permanecem. Um novo login permitido pode criar outra sessão depois.</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            {failure ? (
              <Button variant="secondary" onPress={() => onClose(true)}>
                Consultar novamente
              </Button>
            ) : (
              <Button
                autoFocus
                variant="secondary"
                isDisabled={writing}
                onPress={() => onClose(false)}
              >
                Cancelar
              </Button>
            )}
            {retryable ? (
              <Button isDisabled={!retryReady} onPress={() => void operation.retry()}>
                Retomar encerramento
              </Button>
            ) : null}
            {failure ? null : (
              <Button
                variant="danger"
                isPending={writing}
                isDisabled={check.state !== 'ready'}
                onPress={() => {
                  if (check.state === 'ready') void operation.submit(check.command);
                }}
              >
                {target.session ? 'Encerrar sessão' : 'Encerrar sessões'}
              </Button>
            )}
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
