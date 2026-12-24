import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { Download } from 'lucide-react';
import { DeskGroupV1 } from '../../../shared/ui/desk-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import type { AdminAccountReadV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import {
  accountCredentialPreparableV1,
  selectedCountLabelV1,
} from '../accounts/accounts-values-v1';
import { createQrOperationV1, type QrDrawingV1, type QrOperationStateV1 } from './qr-operation-v1';
import { qrSheetFilenameV1 } from './qr-filename-v1';
import type { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import type { QrCardIdentityV1 } from './qr-access-card-pdf-v1';

const cardPdfV1 = () => import('./qr-access-card-pdf-v1');
/** The class's cards in a PDF: the art (portrait and name) is painted from the click onwards, while
 * the server is still issuing the QR. */
function cardsDrawingV1(cards: readonly QrCardIdentityV1[], academicYear: number): QrDrawingV1 {
  return (signal) => {
    const prepared = cardPdfV1().then(({ prepareQrCardArtV1, renderQrAccessCardsPdfV1 }) => ({
      art: prepareQrCardArtV1(cards, academicYear, signal),
      renderQrAccessCardsPdfV1,
    }));
    prepared.catch(() => {}); // Said when the cards' own turn comes.
    return async (answer, progress) => {
      const { art, renderQrAccessCardsPdfV1 } = await prepared;
      // Each progress update draws the student list again; a few per second are enough.
      let shownAt = 0;
      return renderQrAccessCardsPdfV1(answer, art, signal, (completed, total) => {
        const now = performance.now();
        if (completed !== 0 && completed !== total && now - shownAt < 250) return;
        shownAt = now;
        progress(completed, total);
      });
    };
  };
}

/** A failed request before the file: the class changed, or the result is not confirmed. */
const batchFailureText = (state: string) =>
  state === 'conflict'
    ? 'A turma mudou. Recarregue a lista e revise os alunos antes de gerar.'
    : 'Não foi possível confirmar o resultado. Não gere outra solicitação sem revisar.';

const selectionCountLabelV1 = (wholeList: boolean, count: number) =>
  wholeList ? `Lista inteira · ${count}` : selectedCountLabelV1(count);

/** Progress while the QR and the PDF are prepared, a download that did not start, or the failure
 * with its retry. */
function QrBatchStatusV1({
  state,
  onRetry,
  onReload,
}: Readonly<{
  state: QrOperationStateV1;
  onRetry: () => void;
  onReload: () => void;
}>) {
  const retryReady = useRetryReadyV1(state.state === 'error' ? state.retryAt : 0);
  return (
    <>
      {state.state === 'requesting' || state.state === 'rendering' ? (
        <p>
          <output className="contents">
            {state.state === 'rendering'
              ? `Gerando PDF: ${state.completed} de ${state.total}`
              : `Preparando ${state.count} ${state.count === 1 ? 'cartão' : 'cartões'}`}
          </output>
        </p>
      ) : null}
      {state.state === 'ready' && state.downloadFailed ? (
        <p role="alert">O PDF está pronto, mas o download não começou.</p>
      ) : null}
      {state.state === 'error' ? (
        <div role="alert">
          <p>
            {state.stage === 'render'
              ? 'O servidor confirmou os QR. Tentar novamente gera somente o arquivo.'
              : batchFailureText(state.error.state)}
          </p>
          {state.retryable ? (
            <Button size="sm" variant="secondary" isDisabled={!retryReady} onPress={onRetry}>
              Repetir mesma solicitação
            </Button>
          ) : (
            <Button size="sm" variant="secondary" isDisabled={!retryReady} onPress={onReload}>
              Recarregar disponibilidade
            </Button>
          )}
        </div>
      ) : null}
    </>
  );
}

export function QrBatchToolsV1({
  client,
  accounts,
  selected,
  academicYear,
  classId,
  scopeVersion,
  label,
  canWrite,
  pendingBirth,
  hasMore,
  onCommitted,
  onAuthorizationLost,
}: Readonly<{
  client: PortalAdminClientV1;
  accounts: AdminAccountReadV2[];
  selected: Set<string>;
  academicYear: number;
  classId: number;
  scopeVersion: number;
  label: string;
  canWrite: boolean;
  pendingBirth: boolean;
  hasMore: boolean;
  onCommitted: () => void;
  onAuthorizationLost?: (error: PortalClientErrorV1) => void;
}>) {
  const [state, setState] = useState<QrOperationStateV1>({ state: 'idle' });
  const capture = useRef({ filename: '', run: '', selectionKey: '' });
  const callbacks = useRef({ onAuthorizationLost, onCommitted });
  callbacks.current = { onAuthorizationLost, onCommitted };
  const operation = useMemo(
    () =>
      createQrOperationV1({
        client,
        publish: setState,
        onAuthorizationLost: (error) => callbacks.current.onAuthorizationLost?.(error),
      }),
    [client],
  );
  const autoDownloaded = useRef('');
  useEffect(() => {
    // Code only (no data): the first click must not wait for the PDF chunk to download.
    if (canWrite) void cardPdfV1().catch(() => {});
  }, [canWrite]);
  useEffect(() => {
    const clear = () => operation.clear();
    window.addEventListener('pagehide', clear);
    return () => {
      window.removeEventListener('pagehide', clear);
      operation.clear();
    };
  }, [operation]);
  useEffect(() => {
    if (
      state.state !== 'ready' ||
      !capture.current.run ||
      autoDownloaded.current === capture.current.run
    )
      return;
    autoDownloaded.current = capture.current.run;
    operation.download(capture.current.filename);
    callbacks.current.onCommitted();
  }, [state, operation]);
  const working = state.state === 'requesting' || state.state === 'rendering';
  const unresolved = state.state === 'error';
  // Nothing ticked means the whole list, as in the bulk operations. A list still loading more
  // rows is not whole, so it keeps asking for an explicit selection.
  const wholeList = selected.size === 0 && !hasMore;
  const chosen = accounts.filter(
    (account) =>
      (wholeList || selected.has(account.accountId)) && accountCredentialPreparableV1(account),
  );
  const selectionKey = chosen
    .map((account) => account.accountId)
    .sort((left, right) => left.localeCompare(right))
    .join();
  // A list read after any later change (a replaced QR) no longer matches the ready file.
  const readyForSelection =
    state.state === 'ready' &&
    capture.current.selectionKey === selectionKey &&
    scopeVersion <= state.version;
  function generate() {
    if (!canWrite || working || unresolved || pendingBirth || !chosen.length) return;
    const idempotencyKey = crypto.randomUUID();
    capture.current = { filename: qrSheetFilenameV1(label), run: idempotencyKey, selectionKey };
    operation.clear();
    void operation.submit(
      {
        contractVersion: 1,
        operation: 'qr-batch',
        academicYear,
        classId,
        expectedVersion: scopeVersion,
        accountIds: chosen.map((account) => account.accountId),
        mode: 'qr-name',
        confirmed: true,
        idempotencyKey,
      },
      cardsDrawingV1(
        chosen.map(({ accountId, name }) => ({ accountId, name })),
        academicYear,
      ),
    );
  }
  return (
    <section aria-label="QR code">
      <DeskGroupV1 label="Cartões com QR code">
        <div className="desk-actions">
          <Button
            size="sm"
            isDisabled={
              !canWrite ||
              (!readyForSelection && (working || unresolved || pendingBirth || !chosen.length))
            }
            onPress={
              readyForSelection ? () => operation.download(capture.current.filename) : generate
            }
          >
            <Download size={15} aria-hidden />
            {readyForSelection ? 'Baixar PDF pronto' : 'Baixar PDF'}
          </Button>
          <output className="text-xs text-muted">
            {selectionCountLabelV1(wholeList, chosen.length)}
          </output>
          {state.state === 'ready' ? (
            <Button size="sm" variant="secondary" onPress={() => operation.clear()}>
              Preparar outro PDF
            </Button>
          ) : null}
        </div>
        <QrBatchStatusV1
          state={state}
          onRetry={() => void operation.retry()}
          onReload={() => {
            operation.clear();
            callbacks.current.onCommitted();
          }}
        />
      </DeskGroupV1>
    </section>
  );
}
