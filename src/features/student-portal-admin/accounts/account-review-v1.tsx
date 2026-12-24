import './account-detail-v1.css';
import { useState } from 'react';
import { AlertDialog, Button } from '@heroui/react';
import type { AccountMutationStateV1 } from './account-mutation-v1';
import {
  ACCOUNT_ACTIONS_V1,
  failureText,
  type AccountActionV1,
  type AccountCommandV1,
} from './accounts-values-v1';

/** One access action under review: what it does to whom, before it is sent. */
export type AccountReviewV1 = { action: AccountActionV1; command: AccountCommandV1; name: string };

/** The confirmation of an account action. */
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
  // What it asked stays written until the dialog has left the screen.
  const [last, setLast] = useState(review);
  if (review && review !== last) setLast(review);
  if (!last) return null;
  const { label, description } = ACCOUNT_ACTIONS_V1[last.action];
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
            <AlertDialog.Heading>{label}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <strong>{last.name}</strong>
            <p>{description}</p>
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
}: Readonly<{
  mutation: Extract<AccountMutationStateV1, { state: 'error' }>;
  protectedFailure: boolean;
  retryReady: boolean;
  onRetry: () => void;
  onReload: () => void;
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
        Recarregar ficha
      </Button>
    </div>
  );
}
