import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertDialog, Button } from '@heroui/react';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import type { PortalAdminReadClientV2 } from './accounts-client-v2';
import { useAccountsReadV1 } from './accounts-read-v1';
import { createAccountMutationV1, type AccountMutationStateV1 } from './account-mutation-v1';
import { AccountsErrorV1 } from './accounts-presentation-v1';
import {
  ACCOUNT_ACTIONS_V1,
  accountCommandV1,
  accountPageMatchesV1,
  failureText,
  type AccountActionV1,
  type AccountCommandV1,
} from './accounts-values-v1';
import { RecordOriginV1 } from './record-origin-v1';

/**
 * "Encerrar conta" outside the record (the Conciliação): the same reason, confirmation and command
 * as the record, for an account without a class.
 */
export function AccountCloseV1({
  client,
  reader,
  accountId,
  canWrite,
  onClosed,
}: Readonly<{
  client: PortalAdminClientV1;
  reader: PortalAdminReadClientV2;
  accountId: string;
  canWrite: boolean;
  onClosed: () => void;
}>) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const scope = { kind: 'account' as const, academicYear: 2026 as const, accountId };
      const result = await reader.query(
        { contractVersion: 2, operation: 'accounts-read', scope, page: { limit: 100 } },
        signal,
      );
      if (result.state !== 'accounts-read') throw new PortalClientErrorV1('invalid-response');
      accountPageMatchesV1(result, scope);
      return result.items[0] ?? null;
    },
    [reader, accountId],
  );
  const read = useAccountsReadV1(load);
  const account = read.state.state === 'ready' ? read.state.data : null;
  const [mutation, setMutation] = useState<AccountMutationStateV1>({ state: 'idle' });
  const writer = useMemo(
    () => createAccountMutationV1(client, accountId, setMutation),
    [client, accountId],
  );
  useEffect(() => () => writer.clear(), [writer]);
  const [review, setReview] = useState<AccountReviewV1 | null>(null);
  const pending = mutation.state === 'pending';
  const failed = mutation.state === 'error';
  const retryReady = useRetryReadyV1(failed ? mutation.retryAt : 0);
  const protectedFailure =
    failed && ['unauthenticated', 'forbidden'].includes(mutation.error.state);
  // A refused or changed account: read it again, and "Encerrar conta" is offered anew.
  const reload = () => {
    writer.clear();
    setReview(null);
    read.reload();
  };
  useEffect(() => {
    if (mutation.state === 'committed') onClosed();
  }, [mutation.state, onClosed]);
  if (mutation.state === 'committed') return null;
  return (
    <>
      {!protectedFailure && read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload && !pending}
          onReload={read.reload}
        />
      ) : null}
      <RecordOriginV1
        reader={reader}
        account={protectedFailure ? null : account}
        canWrite={canWrite && !pending && !failed}
        onClose={(target) =>
          setReview({
            action: 'account-close',
            command: accountCommandV1(target, 'account-close'),
            name: target.name || 'Nome indisponível',
          })
        }
      />
      {pending && (
        <p>
          <output className="contents">Salvando…</output>
        </p>
      )}
      {failed && (
        <AccountFailureNoticeV1
          mutation={mutation}
          protectedFailure={protectedFailure}
          retryReady={retryReady}
          onRetry={() => void writer.retry()}
          onReload={reload}
          reloadLabel="Recarregar"
        />
      )}
      <AccountReviewDialogV1
        review={review}
        confirmable={canWrite && !pending}
        pending={pending}
        onCancel={() => setReview(null)}
        onConfirm={(command) => {
          setReview(null);
          void writer.submit(command);
        }}
      />
    </>
  );
}

/** One access action under review: what it does to whom, before it is sent. */
export type AccountReviewV1 = { action: AccountActionV1; command: AccountCommandV1; name: string };

/** The confirmation of an account action, in the record and in the Conciliação. */
export function AccountReviewDialogV1({
  review,
  confirmable,
  pending,
  onCancel,
  onConfirm,
}: Readonly<{
  review: AccountReviewV1 | null;
  confirmable: boolean;
  pending: boolean;
  onCancel: () => void;
  onConfirm: (command: AccountCommandV1) => void;
}>) {
  return (
    <AlertDialog.Backdrop
      isOpen={review !== null}
      isDismissable={false}
      isKeyboardDismissDisabled={pending}
      onOpenChange={(open) => {
        if (!open && !pending) onCancel();
      }}
    >
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog className="pa-account-dialog">
          <AlertDialog.Header>
            <AlertDialog.Heading>
              {review ? ACCOUNT_ACTIONS_V1[review.action].label : 'Revisar ação'}
            </AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>{review?.name}</p>
            <p>{review && ACCOUNT_ACTIONS_V1[review.action].description}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" isDisabled={pending} onPress={onCancel}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              isDisabled={!review || !confirmable}
              onPress={() => {
                if (review && confirmable) onConfirm(review.command);
              }}
            >
              Confirmar ação
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** Why the last account action failed: the same request again once the server's wait is over,
 * or a fresh read before deciding again. */
export function AccountFailureNoticeV1({
  mutation,
  protectedFailure,
  retryReady,
  onRetry,
  onReload,
  reloadLabel,
}: Readonly<{
  mutation: Extract<AccountMutationStateV1, { state: 'error' }>;
  protectedFailure: boolean;
  retryReady: boolean;
  onRetry: () => void;
  onReload: () => void;
  reloadLabel: string;
}>) {
  return (
    <div role="alert" className="pa-account-notice">
      <p>
        {failureText(mutation.error.state === 'conflict', protectedFailure, mutation.retryable)}
      </p>
      {mutation.retryable && (
        <Button variant="secondary" isDisabled={!retryReady} onPress={onRetry}>
          Repetir mesma solicitação
        </Button>
      )}
      <Button variant="secondary" isDisabled={!retryReady} onPress={onReload}>
        {reloadLabel}
      </Button>
    </div>
  );
}
