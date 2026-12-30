import { useEffect, useState, type ComponentProps } from 'react';
import { Button, Card, Spinner } from '@heroui/react';
import { UserRoundCheck } from 'lucide-react';
import type { AccountsResponseV1 } from '../../shared/platform-accounts-v1';
import type { GroupsResponseV1 } from '../../shared/platform-groups-v1';
import {
  LOCK_FRESH_DAYS_V1,
  lockActV1,
  lockRequestTextV1,
  type LockRequestViewV1,
} from '../../shared/platform-lock-v1';
import { ProvisionalPasswordV1 } from './account-form-v1';
import { ACCOUNTS_FAILURE_TEXT_V1, undoneV1 } from './accounts-client-v1';
import { GROUPS_FAILURE_TEXT_V1 } from './groups-client-v1';
import { NoticeV1, type Notice } from './groups-setting-v1';
import { lockFailureV1, requestLockV1 } from './lock-client-v1';
import { readLockRequestsV1, tellLockApprovedV1, useLockRequestsV1 } from './lock-requests-v1';
import { usePasswordV1 } from './password-window-v1';
import { formatDate } from './presentation';

/** An approved change is refused as it would be on its own screen. */
const FAILURE_TEXT_V1 = { ...GROUPS_FAILURE_TEXT_V1, ...ACCOUNTS_FAILURE_TEXT_V1 };

/** Configurações › Pedidos para aprovar (#1744): what waits for a second person of the Secretaria. */
export function LockRequestsSettingV1() {
  const requests = useLockRequestsV1();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [given, setGiven] = useState<Omit<
    ComponentProps<typeof ProvisionalPasswordV1>,
    'onClose'
  > | null>(null);
  const password = usePasswordV1();

  useEffect(() => {
    const controller = new AbortController();
    readLockRequestsV1(controller.signal)
      .then(() => setFailed(false))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  /** The answer of a request, whatever it is; the list is read again after it. */
  async function answer(request: LockRequestViewV1, run: () => Promise<Notice>) {
    setBusy(request.id);
    setNotice(null);
    try {
      setNotice(await run());
    } catch (error) {
      setNotice({ tone: 'danger', text: lockFailureV1(error, FAILURE_TEXT_V1) });
    } finally {
      await readLockRequestsV1().catch(() => undefined);
      setBusy(null);
    }
  }

  const approve = (request: LockRequestViewV1) =>
    answer(request, async () => {
      const notConfirmed = await password.ask(lockActV1('approve', request.id));
      if (notConfirmed !== null) return { tone: 'danger', text: notConfirmed };
      const done = (await requestLockV1({ operation: 'approve', requestId: request.id })).answer as
        AccountsResponseV1 | GroupsResponseV1;
      tellLockApprovedV1();
      const undone = undoneV1(done);
      const isGiven = done.operation === 'create' || done.operation === 'reset-password';
      if (isGiven) setGiven({ account: done.account, password: done.password, undone });
      return undone && !isGiven
        ? { tone: 'warning', text: `Pedido aprovado. ${undone}` }
        : { tone: 'success', text: 'Pedido aprovado.' };
    });
  const refuse = (request: LockRequestViewV1) =>
    answer(request, async () => {
      await requestLockV1({ operation: 'refuse', requestId: request.id });
      return { tone: 'success', text: request.mine ? 'Pedido retirado.' : 'Pedido recusado.' };
    });

  return (
    <Card variant="default" className="mt-5 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full items-center gap-3">
          <UserRoundCheck className="size-5 text-accent" aria-hidden="true" />
          <Card.Title>Pedidos para aprovar</Card.Title>
        </div>
      </Card.Header>
      <Card.Content className="grid gap-5 p-5 sm:p-6">
        <NoticeV1 notice={notice} />
        {requests === null && !failed ? (
          <Spinner size="sm" aria-label="Carregando pedidos" />
        ) : null}
        {requests === null && failed ? (
          <p className="text-sm text-danger">Pedidos indisponíveis.</p>
        ) : null}
        {requests?.length === 0 ? <p className="text-sm text-muted">Nenhum pedido.</p> : null}
        {requests && requests.length > 0 ? (
          <ul
            className="grid divide-y divide-border/60 rounded-xl border border-border"
            aria-label="Pedidos"
          >
            {requests.map((request) => (
              <li key={request.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="text-sm font-medium break-words">{lockRequestTextV1(request)}</p>
                  <p className="mt-1 text-xs text-muted">
                    {request.mine ? 'Seu pedido' : request.askedBy} · {formatDate(request.askedAt)}
                  </p>
                  {request.isFresh && !request.mine ? (
                    <p className="mt-1 text-sm text-warning-soft-foreground">
                      Conta nova, ou com a senha ou o MFA trocados nos últimos {LOCK_FRESH_DAYS_V1}{' '}
                      dias. Confirme com a pessoa antes de aprovar.
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    isDisabled={busy !== null}
                    onPress={() => void refuse(request)}
                  >
                    {request.mine ? 'Desistir' : 'Recusar'}
                  </Button>
                  {request.mine ? null : (
                    <Button
                      size="sm"
                      variant="primary"
                      isPending={busy === request.id}
                      isDisabled={busy !== null}
                      onPress={() => void approve(request)}
                    >
                      Aprovar
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </Card.Content>
      {given ? <ProvisionalPasswordV1 {...given} onClose={() => setGiven(null)} /> : null}
      {password.dialog}
    </Card>
  );
}
