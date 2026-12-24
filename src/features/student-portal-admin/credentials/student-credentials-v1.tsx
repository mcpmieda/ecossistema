import './student-credentials-v1.css';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Skeleton } from '@heroui/react';
import {
  Check,
  Copy,
  Download,
  ImageOff,
  LockKeyhole,
  Printer,
  QrCode,
  RefreshCw,
  UserX,
} from 'lucide-react';
import type { AdminAccountReadV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import { photoSubjectKeyV1 } from '../../../../shared/student-photos/catalog-v1';
import { useLiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import { DeskEmptyV1 } from '../../../shared/ui/desk-v1';
import {
  PHOTO_CHANGED_EVENT_V1,
  type PhotoChangedDetailV1,
} from '../../student-photos/catalog-client-v1';
import type { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import type { AccountSlotContextV1 } from '../accounts/account-detail-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import { renderQrAccessCardV1 } from './qr-access-card-render-v1';
import { readQrCardPhotoV1 } from './qr-card-photo-v1';
import { qrCardFilenameV1 } from './qr-filename-v1';
import { createQrOperationV1, type QrDrawingV1, type QrOperationStateV1 } from './qr-operation-v1';
import { createQrPrintV1 } from './qr-print-v1';

/** The card before its QR arrives, and why it has no portrait. */
type CardArtV1 = { imageUrl?: string; missing?: keyof typeof PHOTO_NOTES_V1 };
const PHOTO_NOTES_V1 = { none: 'Sem foto cadastrada', unavailable: 'A foto não carregou' } as const;

/** One student's card: the portrait and the name are drawn while the QR is on its way. */
function cardDrawingV1(
  { accountId, link: { academicYear } }: AdminAccountReadV2,
  name: string,
  show: (art: CardArtV1) => void,
): QrDrawingV1 {
  return (signal) => {
    const photo = readQrCardPhotoV1(accountId, academicYear, signal);
    const portrait = photo.then((read) => (read instanceof Blob ? read : undefined));
    const card = renderQrAccessCardV1({ name, photo: portrait }, signal);
    Promise.all([card, photo]).then(
      ([{ imageUrl }, read]) => {
        if (signal.aborted) return;
        show({ imageUrl: imageUrl(), missing: read instanceof Blob ? undefined : read });
      },
      () => undefined, // Said when the card's own turn comes.
    );
    return async ([answer]) => (await card).withQr(answer!.qr);
  };
}

/** A failed QR read or drawing: try the same QR again, or read the current one again. */
function QrErrorV1({
  state,
  onRetry,
  onReload,
  regenerate,
}: Readonly<{
  state: QrOperationStateV1;
  onRetry: () => void;
  onReload: () => void;
  regenerate: ReactNode;
}>) {
  const failed = state.state === 'error';
  const retryReady = useRetryReadyV1(failed ? state.retryAt : 0);
  return (
    <div role="alert" className="pa-account-notice">
      <p>
        {failed && state.stage === 'render'
          ? 'O QR foi consultado, mas o cartão não ficou pronto. Tentar de novo não troca o QR.'
          : 'Não foi possível consultar o QR atual.'}
      </p>
      {failed && state.retryable ? (
        <Button variant="secondary" isDisabled={!retryReady} onPress={onRetry}>
          Tentar novamente
        </Button>
      ) : (
        <Button variant="secondary" isDisabled={!retryReady} onPress={onReload}>
          Recarregar QR atual
        </Button>
      )}
      {regenerate}
    </div>
  );
}

interface StudentCredentialsPropsV1 {
  client: PortalAdminClientV1;
  /** The student as the record shows them: their version is the one whose QR is asked for. */
  account: AdminAccountReadV2;
  /** The account may be acted on now: not while the record saves, nor for who left the school. */
  canWrite: boolean;
  /** This operator never sees a QR. */
  readOnly: boolean;
  /** The record's "Mudar QR", beside the other buttons of the card. */
  regenerateQr: AccountSlotContextV1['regenerateQr'];
  /** Reads the record again; the account it brings asks for its QR. */
  onReload: () => void;
  onAuthorizationLost?: (error: PortalClientErrorV1) => void;
}

/** The QR code tab of the student record: the student's card, with the QR they have now. */
export function StudentCredentialsV1({
  client,
  account,
  canWrite,
  readOnly,
  regenerateQr,
  onReload,
  onAuthorizationLost,
}: Readonly<StudentCredentialsPropsV1>) {
  const { accountId, version, firstAccess, link } = account;
  const name = account.name || 'Nome indisponível';
  const offered = canWrite && firstAccess.qrIssued;
  const visible = useLiveRefreshScopeV1();
  const [state, setState] = useState<QrOperationStateV1>({ state: 'idle' });
  const [art, setArt] = useState<CardArtV1>({});
  const [visit, setVisit] = useState(0);
  const notify = useRef(onAuthorizationLost);
  notify.current = onAuthorizationLost;
  const operation = useMemo(
    () =>
      createQrOperationV1({
        client,
        publish: setState,
        onAuthorizationLost: (error) => notify.current?.(error),
      }),
    [client],
  );
  const printer = useMemo(createQrPrintV1, []);
  const asked = useRef<string | null>(null);
  useEffect(() => {
    // Leaving the page takes the card away; coming back to it asks for the card again.
    const leave = () => {
      asked.current = null;
      operation.clear();
      printer.clear();
      setArt({});
    };
    const back = (event: PageTransitionEvent) => {
      if (event.persisted) setVisit((value) => value + 1);
    };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', back);
    return () => {
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', back);
      leave();
    };
  }, [operation, printer]);
  useEffect(() => {
    if (!offered) {
      // An action being saved may change the QR: the one on screen may no longer be the current.
      asked.current = null;
      operation.clear();
      printer.clear();
      return;
    }
    const wanted = `${version}:${name}`;
    // Each look at the QR is a recorded reprint: a hidden tab never asks for one.
    if (!visible || asked.current === wanted) return;
    asked.current = wanted;
    operation.clear();
    void operation.submit(
      {
        contractVersion: 1,
        operation: 'qr-reprint',
        academicYear: link.academicYear,
        accountId,
        expectedVersion: version,
        idempotencyKey: crypto.randomUUID(),
      },
      cardDrawingV1(account, name, setArt),
    );
  }, [offered, visible, account, name, visit, operation, printer]);
  useEffect(() => {
    const subjectKey = photoSubjectKeyV1({
      source: 'portal',
      academicYear: link.academicYear,
      accountIds: [accountId],
    });
    const changed = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      const detail = event.detail as Partial<PhotoChangedDetailV1> | undefined;
      if (detail?.subjectKey === subjectKey) void operation.redraw();
    };
    window.addEventListener(PHOTO_CHANGED_EVENT_V1, changed);
    return () => window.removeEventListener(PHOTO_CHANGED_EVENT_V1, changed);
  }, [accountId, link.academicYear, operation]);

  const regenerate = (
    <Button variant="outline" isDisabled={regenerateQr.disabled} onPress={regenerateQr.open}>
      <RefreshCw aria-hidden="true" />
      Mudar QR
    </Button>
  );
  if (!firstAccess.qrIssued)
    return (
      <div className="pa-qr__none">
        <DeskEmptyV1 icon={QrCode}>
          <output>Nenhum QR emitido. Use a emissão pela turma.</output>
        </DeskEmptyV1>
        {regenerate}
      </div>
    );
  if (readOnly)
    return (
      <DeskEmptyV1 icon={LockKeyhole}>
        <output>Somente operadores autorizados podem consultar o QR.</output>
      </DeskEmptyV1>
    );
  if (!canWrite && !regenerateQr.waiting)
    return (
      <DeskEmptyV1 icon={UserX}>
        <output>O cartão é só para alunos com turma.</output>
      </DeskEmptyV1>
    );
  if (state.state === 'error' || state.state === 'expired')
    return (
      <QrErrorV1
        state={state}
        onRetry={() => void operation.retry()}
        onReload={() => {
          asked.current = null;
          operation.clear();
          onReload();
        }}
        regenerate={regenerate}
      />
    );
  return (
    <StudentCardV1
      ready={state.state === 'ready' ? state : null}
      art={art}
      operation={operation}
      printer={printer}
      filename={qrCardFilenameV1(account.name)}
      regenerate={regenerate}
    />
  );
}

/** The card on screen: as it was drawn before its QR, until the whole one is ready. */
function CardPictureV1({ cardUrl, artUrl }: Readonly<{ cardUrl: string | null; artUrl?: string }>) {
  if (cardUrl)
    return <img src={cardUrl} alt="Cartão completo de acesso" width={856} height={540} />;
  return (
    <>
      {artUrl ? <img src={artUrl} alt="" width={856} height={540} /> : null}
      <Skeleton data-over={artUrl ? '' : undefined} />
    </>
  );
}

/** The card with what can be done with it once it is ready. */
function StudentCardV1({
  ready,
  art,
  operation,
  printer,
  filename,
  regenerate,
}: Readonly<{
  ready: Extract<QrOperationStateV1, { state: 'ready' }> | null;
  art: CardArtV1;
  operation: ReturnType<typeof createQrOperationV1>;
  printer: ReturnType<typeof createQrPrintV1>;
  filename: string;
  regenerate: ReactNode;
}>) {
  const [printFailed, setPrintFailed] = useState(false);
  const cardUrl = operation.imageUrl();
  const copied = ready?.copy === 'copied';
  function print() {
    if (!cardUrl) return;
    setPrintFailed(false);
    void printer.print(cardUrl).then((ok) => {
      if (!ok) setPrintFailed(true);
    });
  }
  const failures = [
    ready?.copy === 'download-required' && 'Cópia indisponível neste navegador. Use Baixar cartão.',
    ready?.downloadFailed && 'O download do cartão não começou. Tente novamente.',
    printFailed && 'Não foi possível imprimir o cartão. Baixe a imagem para imprimir.',
  ].filter((failure) => typeof failure === 'string');
  return (
    <div className="pa-qr">
      <div className="pa-qr__card">
        <CardPictureV1 cardUrl={cardUrl} artUrl={art.imageUrl} />
      </div>
      <div className="pa-qr__side">
        <div className="pa-qr__actions">
          <Button isDisabled={!ready} onPress={() => operation.download(filename)}>
            <Download aria-hidden="true" />
            Baixar cartão
          </Button>
          <Button
            variant="secondary"
            isDisabled={!ready || ready.copy === 'pending'}
            onPress={() => void operation.copy()}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? 'Copiado' : 'Copiar cartão'}
          </Button>
          <Button variant="secondary" isDisabled={!ready} onPress={print}>
            <Printer aria-hidden="true" />
            Imprimir cartão
          </Button>
          {regenerate}
        </div>
        {art.missing ? (
          <p className="pa-qr__note">
            <ImageOff size={14} aria-hidden="true" />
            <output className="contents">{PHOTO_NOTES_V1[art.missing]}</output>
            {art.missing === 'unavailable' ? (
              <Button
                size="sm"
                variant="ghost"
                isDisabled={!ready}
                onPress={() => void operation.redraw()}
              >
                Tentar novamente
              </Button>
            ) : null}
          </p>
        ) : null}
        {failures.map((failure) => (
          <p key={failure} role="alert" className="pa-qr__failure">
            {failure}
          </p>
        ))}
      </div>
      <output className="sr-only">
        {ready ? null : 'Preparando cartão…'}
        {copied ? 'Cartão copiado.' : null}
      </output>
    </div>
  );
}
