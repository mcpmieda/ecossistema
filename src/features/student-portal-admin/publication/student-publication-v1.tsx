import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, Modal, Skeleton } from '@heroui/react';
import { CalendarRange, EyeOff } from 'lucide-react';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import {
  periodLabelV1,
  settingsScopeKeyV1,
  settingsScopeLabelV1,
} from '../settings/settings-values-v1';
import {
  DockLineV1,
  PolicyFailureV1,
  PolicyReadingV1,
  PolicyStateV1,
  SettingsDockV1,
} from '../settings/policy-parts-v1';
import { TrimestersHelpV1, type GradeSeenV1 } from '../settings/grades-tab-v1';
import { useScheduleClockV1 } from '../settings/schedule-editor-v1';
import { DeskCardV1, DeskValueV1 } from '../../../shared/ui/desk-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import type { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import {
  createPublicationControllerV1,
  initialPublicationViewV1,
  type PublicationMutationV1,
} from './publication-controller-v1';
import {
  PUBLICATION_LABELS_V1,
  publicationCommandV1,
  publicationPartialV1,
  type PublicationCommandV1,
  type PublicationItemV1,
} from './publication-values-v1';

export interface StudentPublicationPropsV1 {
  readonly client: PortalAdminClientV1;
  readonly scope: ScopeV1;
  readonly canWrite: boolean;
  readonly scopeLabel?: string;
  /** "Publicar notas novas sozinho". */
  readonly autoUpdate: boolean;
  /** What students see of a trimester at that moment. */
  readonly periodStatus: (item: PublicationItemV1, now: number) => GradeSeenV1;
  /** "Mostrar para os alunos" of a trimester: its switch and its agenda. */
  readonly periodExtra: (item: PublicationItemV1) => ReactNode;
  readonly own?: OwnPublicationV1;
}
/** Where a class or a student leaves the default, told over its trimesters. */
export interface OwnPublicationV1 {
  /** Still being read: the card shows everything at once. */
  readonly waiting: boolean;
  readonly lines: ReactNode;
  /** Another number after a return to the default: the trimesters are read again. */
  readonly undone: number;
  /** The server shows a decision taken on the trimesters. */
  readonly onDecided: () => void;
}
type ReviewV1 = (item: PublicationItemV1, operation: PublicationCommandV1['operation']) => void;

function operationLabel(command: PublicationCommandV1) {
  if (command.operation === 'unpublish') return 'Retirar publicação';
  return 'Publicar as notas novas';
}
function confirmationLabel(command: PublicationCommandV1) {
  if (command.operation === 'unpublish') return 'Confirmar retirada';
  if (command.operation === 'publish-update') return 'Publicar as notas novas';
  return 'Confirmar publicação';
}

/** How the publication stands and what goes with it. A7: never "Publicada" when only some
 * students have it. */
function publicationWordsV1(item: PublicationItemV1, autoUpdate: boolean) {
  const partial = publicationPartialV1(item);
  if (partial)
    return {
      state: 'Publicada em parte',
      note: `para ${partial.published} de ${partial.total} alunos`,
    };
  let note: string | null = null;
  if (item.state === 'published') note = 'igual ao Banco';
  if (item.state === 'update-pending')
    note = autoUpdate ? 'serão publicadas sozinhas' : 'ainda não foram publicadas';
  return { state: PUBLICATION_LABELS_V1[item.state], note };
}

function PublicationActionsV1({
  item,
  autoUpdate,
  disabled,
  review,
}: Readonly<{
  item: PublicationItemV1;
  autoUpdate: boolean;
  disabled: boolean;
  review: ReviewV1;
}>) {
  const hasData = item.state !== 'no-data' && item.availableRevision !== null;
  const published = item.publishedRevision !== null;
  const partial = publicationPartialV1(item) !== null;
  // First publication is always explicit. After that, auto-update owns newer revisions.
  // A7: a partial publication is published again for everyone; an update needs all published.
  const canPublishFirst = hasData && (!published || partial);
  const canPublishManualUpdate =
    hasData && published && !partial && !autoUpdate && item.state === 'update-pending';
  const publishLabel = partial ? 'Publicar para todos' : 'Publicar as notas novas';
  return (
    <>
      {canPublishFirst || canPublishManualUpdate ? (
        <Button
          size="sm"
          isDisabled={disabled}
          aria-label={`${publishLabel} de ${periodLabelV1(item.period)}`}
          onPress={() => review(item, canPublishFirst ? 'publish' : 'publish-update')}
        >
          {publishLabel}
        </Button>
      ) : null}
      {published ? (
        <Button
          size="sm"
          variant="danger-soft"
          isDisabled={disabled}
          aria-label={`Retirar publicação de ${periodLabelV1(item.period)}`}
          onPress={() => review(item, 'unpublish')}
        >
          Retirar
        </Button>
      ) : null}
    </>
  );
}

/** A trimester in the colour of what students see now: its publication and, under it, when it
 * shows. Without any data it is one line. */
function PublicationPeriodV1({
  item,
  autoUpdate,
  canWrite,
  disabled,
  review,
  status,
  extra,
}: Readonly<{
  item: PublicationItemV1;
  autoUpdate: boolean;
  canWrite: boolean;
  disabled: boolean;
  review: ReviewV1;
  status: StudentPublicationPropsV1['periodStatus'];
  extra: StudentPublicationPropsV1['periodExtra'];
}>) {
  const seen = status(item, useScheduleClockV1());
  const title = periodLabelV1(item.period);
  if (item.state === 'no-data' && item.publishedRevision === null)
    return (
      <PolicyStateV1 inside icon={seen.icon} tone={seen.tone} title={title} state={seen.text} />
    );
  // Newer grades nobody will publish by themselves ask for somebody's decision.
  const waiting = item.state === 'update-pending' && !autoUpdate;
  return (
    <PolicyStateV1
      inside
      icon={seen.icon}
      tone={waiting ? 'warning' : seen.tone}
      title={title}
      origin={<DeskValueV1 tone={seen.tone}>{seen.text}</DeskValueV1>}
      {...publicationWordsV1(item, autoUpdate)}
      actions={
        canWrite ? (
          <PublicationActionsV1
            item={item}
            autoUpdate={autoUpdate}
            disabled={disabled}
            review={review}
          />
        ) : null
      }
    >
      {extra(item)}
    </PolicyStateV1>
  );
}
type ErrorPublicationMutationV1 = Extract<PublicationMutationV1, { state: 'error' }>;
type AcceptedPublicationMutationV1 = Extract<PublicationMutationV1, { state: 'accepted' }>;
const shownByServerV1 = (mutation: PublicationMutationV1) =>
  mutation.state === 'accepted' && ['confirmed', 'reported'].includes(mutation.observation);

function publicationErrorMessageV1(mutation: ErrorPublicationMutationV1) {
  if (mutation.error.state === 'conflict')
    return 'A fonte, o escopo ou a configuração mudou. Recarregue e revise uma nova decisão; a revisão não será substituída automaticamente.';
  if (mutation.error.state === 'unauthenticated') return 'Sessão expirada. Entre novamente no ADM.';
  if (mutation.error.state === 'forbidden')
    return 'A operação não foi autorizada neste escopo. Recarregue para conferir o estado atual.';
  if (mutation.retryable)
    return 'O resultado da decisão não foi confirmado. Repetir mantém a mesma revisão e a mesma operação.';
  return 'Não foi possível validar a decisão. Recarregue o estado e revise antes de tentar novamente.';
}

function acceptedMessageV1({ command, observation }: AcceptedPublicationMutationV1) {
  if (observation === 'stopped')
    return 'Acompanhamento parado. Isso não cancela a decisão aceita nem o processamento no servidor.';
  if (observation === 'unconfirmed')
    return 'Não foi possível confirmar o estado atual. A decisão aceita foi preservada; consulte novamente sem criar outra publicação.';
  return command.operation === 'unpublish'
    ? 'Conferindo a retirada na leitura atual.'
    : 'Conferindo a edição liberada na consulta do servidor.';
}

/** What became of the decision, as lines of the bar at the foot of the settings. */
function PublicationFeedbackV1({
  mutation,
  onCancel,
  onRetry,
  reload,
  reloadDisabled,
}: Readonly<{
  mutation: PublicationMutationV1;
  onCancel: () => void;
  onRetry: () => void;
  reload: () => void;
  reloadDisabled: boolean;
}>) {
  const retryReady = useRetryReadyV1(mutation.state === 'error' ? mutation.retryAt : 0);
  if (mutation.state === 'idle') return null;
  const period = periodLabelV1(mutation.command.period);
  if (mutation.state === 'sending')
    return <DockLineV1>Salvando publicação de {period}…</DockLineV1>;
  if (mutation.state === 'error')
    return (
      <DockLineV1
        failed
        actions={
          <>
            {mutation.retryable ? (
              <Button size="sm" variant="secondary" isDisabled={!retryReady} onPress={onRetry}>
                Tentar novamente
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" isDisabled={reloadDisabled} onPress={reload}>
              Recarregar
            </Button>
          </>
        }
      >
        {publicationErrorMessageV1(mutation)}
      </DockLineV1>
    );
  const { observation } = mutation;
  if (shownByServerV1(mutation))
    return (
      <output className="pa-dock__done">
        <strong>{period}:</strong> publicação{' '}
        {mutation.command.operation === 'unpublish' ? 'retirada' : 'confirmada'}
        {observation === 'reported' ? ' para este grupo' : ''}.
      </output>
    );
  return (
    <DockLineV1
      actions={
        observation === 'observing' ? (
          <Button size="sm" variant="ghost" onPress={onCancel}>
            Parar acompanhamento
          </Button>
        ) : (
          <Button size="sm" variant="secondary" isDisabled={reloadDisabled} onPress={reload}>
            Consultar estado atual
          </Button>
        )
      }
    >
      <strong>{period}: solicitação aceita.</strong> {acceptedMessageV1(mutation)}
    </DockLineV1>
  );
}
function PublicationReviewV1({
  command,
  label,
  busy,
  onClose,
  onConfirm,
}: Readonly<{
  command: PublicationCommandV1;
  label: string;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}>) {
  return (
    <Modal.Backdrop
      isOpen
      isDismissable={!busy}
      isKeyboardDismissDisabled={busy}
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog>
          <Modal.Header>
            <Modal.Heading>{operationLabel(command)}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="pa-settings-review">
            <p>
              <strong>{periodLabelV1(command.period)}</strong> em {label}.
            </p>
            {command.operation === 'unpublish' ? (
              <p>
                A retirada bloqueia a consulta deste período e pode ocultar também o resultado
                final. O histórico acadêmico e os demais períodos são preservados.
              </p>
            ) : (
              <>
                <p>
                  {command.operation === 'publish-update'
                    ? 'A versão mais recente das notas substituirá a versão atualmente exibida aos alunos.'
                    : 'Será publicada a versão atual das notas.'}
                </p>
                {command.operation === 'publish' && command.scope.kind !== 'account' ? (
                  <p>
                    Esta publicação vale para os alunos elegíveis deste grupo e substitui as
                    publicações anteriores abrangidas.
                  </p>
                ) : null}
                <p>A exibição para os alunos segue “Mostrar para os alunos” deste período.</p>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" isDisabled={busy} onPress={onClose}>
              Voltar
            </Button>
            <Button
              variant={command.operation === 'unpublish' ? 'danger' : 'primary'}
              isPending={busy}
              isDisabled={busy}
              onPress={onConfirm}
            >
              {confirmationLabel(command)}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** A trimester on its way, in the height it usually has. */
function ReadingPeriodV1({ canWrite }: Readonly<{ canWrite: boolean }>) {
  return (
    <PolicyReadingV1 inside icon={EyeOff}>
      <div className="pa-row">
        <Skeleton className="h-3.5 w-1/3 rounded-lg" />
        <Skeleton className="h-5 w-10 rounded-full" />
      </div>
      {canWrite ? <Skeleton className="h-[1.95rem] w-40 rounded-full" /> : null}
    </PolicyReadingV1>
  );
}

function publicationLoadErrorMessageV1(error: PortalClientErrorV1) {
  if (error.state === 'unauthenticated') return 'Sessão expirada. Entre novamente no ADM.';
  if (error.state === 'forbidden') return 'Sem permissão para consultar este escopo.';
  return 'Consulta indisponível. Tente novamente.';
}

function PublicationScopeV1({
  autoUpdate,
  periodStatus,
  periodExtra,
  client,
  scope,
  canWrite,
  scopeLabel,
  own,
}: StudentPublicationPropsV1) {
  const [fixedScope] = useState(() => structuredClone(scope));
  const [view, setView] = useState(initialPublicationViewV1);
  const [review, setReview] = useState<PublicationCommandV1 | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { bar } = useContext(SettingsDockV1);
  const controller = useMemo(
    () => createPublicationControllerV1(client, fixedScope, setView),
    [client, fixedScope],
  );
  const label = scopeLabel ?? settingsScopeLabelV1(fixedScope);
  // A failed follow-up read keeps old content without an error state; its wait still counts.
  const retryReady = useRetryReadyV1(
    Math.max(view.readRetryAt, view.mutation.state === 'error' ? view.mutation.retryAt : 0),
  );
  const { load, mutation } = view;
  const busy =
    mutation.state === 'sending' ||
    (mutation.state === 'accepted' && mutation.observation === 'observing');
  useEffect(() => {
    void controller.load();
    return () => controller.reset();
  }, [controller]);
  useLiveRefreshV1(controller.refresh, {
    canRefresh: () => review === null && mutation.state !== 'error' && !busy,
  });
  useEffect(() => {
    if (mutation.state === 'error' || mutation.state === 'accepted') setReview(null);
  }, [mutation.state]);
  const undone = own?.undone;
  useEffect(() => {
    if (undone) void controller.refresh();
  }, [controller, undone]);
  const onDecided = useRef(own?.onDecided);
  useEffect(() => {
    onDecided.current = own?.onDecided;
  });
  useEffect(() => {
    if (shownByServerV1(mutation)) onDecided.current?.();
  }, [mutation]);
  const reload = () => {
    setReview(null);
    setNotice(null);
    void controller.load();
  };
  function prepare(item: PublicationItemV1, operation: PublicationCommandV1['operation']) {
    if (!canWrite || busy || view.refreshing) return;
    try {
      setNotice(null);
      setReview(publicationCommandV1(fixedScope, item, operation, crypto.randomUUID()));
    } catch {
      setNotice('Não foi possível preparar a decisão com os dados atuais. Recarregue o estado.');
    }
  }
  async function confirm() {
    if (!canWrite || !review || busy) return;
    try {
      await controller.submit(review);
    } catch {
      setReview(null);
      setNotice('Não foi possível preparar a decisão. Recarregue o estado e revise novamente.');
    }
  }
  const reading =
    load.state === 'loading' ||
    (load.state === 'idle' && mutation.state === 'idle') ||
    (load.state === 'ready' && own?.waiting === true);
  const feedback = (
    <>
      {notice ? <DockLineV1 failed>{notice}</DockLineV1> : null}
      <PublicationFeedbackV1
        mutation={mutation}
        onCancel={() => controller.cancelObservation()}
        onRetry={() => void controller.retry()}
        reload={reload}
        reloadDisabled={!retryReady}
      />
    </>
  );
  return (
    <>
      <DeskCardV1
        icon={CalendarRange}
        title="Trimestres"
        note={<TrimestersHelpV1 />}
        actions={<LiveReadNoticeV1 failed={load.state === 'ready' && Boolean(load.refreshError)} />}
        reading={reading || view.refreshing}
      >
        {reading ? (
          <>
            <output className="sr-only">Carregando publicações…</output>
            {['T1', 'T2', 'T3'].map((period) => (
              <ReadingPeriodV1 key={period} canWrite={canWrite} />
            ))}
          </>
        ) : (
          own?.lines
        )}
        {load.state === 'error' ? (
          <PolicyFailureV1 disabled={busy || !retryReady} onRetry={reload}>
            {publicationLoadErrorMessageV1(load.error)}
          </PolicyFailureV1>
        ) : null}
        {load.state === 'ready' && !reading
          ? load.data
              // A recovery is not published: it shows with the Resultado anual (BN-DEC-088).
              .filter((item) => !item.period.startsWith('REC'))
              .map((item) => (
                <PublicationPeriodV1
                  key={item.period}
                  item={item}
                  autoUpdate={autoUpdate}
                  canWrite={canWrite}
                  disabled={
                    busy || view.refreshing || review !== null || mutation.state === 'error'
                  }
                  review={prepare}
                  status={periodStatus}
                  extra={periodExtra}
                />
              ))
          : null}
      </DeskCardV1>
      {bar ? createPortal(feedback, bar) : feedback}
      {review && canWrite ? (
        <PublicationReviewV1
          command={review}
          label={label}
          busy={mutation.state === 'sending'}
          onClose={() => setReview(null)}
          onConfirm={() => void confirm()}
        />
      ) : null}
    </>
  );
}
/** Scope or authorization changes discard the preceding identity's drafts before paint. */
export function StudentPublicationV1(props: StudentPublicationPropsV1) {
  return (
    <PublicationScopeV1
      key={settingsScopeKeyV1(props.scope) + ':' + String(props.canWrite)}
      {...props}
    />
  );
}
