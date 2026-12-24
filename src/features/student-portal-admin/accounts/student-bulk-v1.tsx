import { useEffect, useRef, useState } from 'react';
import { Button, Chip, Input, Label, Modal, ProgressBar, TextField } from '@heroui/react';
import { KeyRound, LockKeyhole, QrCode, RotateCcw } from 'lucide-react';
import { DeskGroupV1 } from '../../../shared/ui/desk-v1';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import type { BulkPreviewQueryV1 } from '../../../../shared/student-portal-contracts/bulk-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import type { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { selectedCountLabelV1 } from './accounts-values-v1';
import {
  createStudentBulkControllerV1,
  type BulkInterruptedV1,
  type BulkStateV1,
} from './student-bulk-controller-v1';

const actions = {
  'qr-regenerate': 'Mudar QR',
  'password-reset': 'Redefinir senhas',
  'account-reset': 'Resetar contas',
  block: 'Bloquear acesso',
} as const;
const actionIcons = {
  'qr-regenerate': QrCode,
  'password-reset': KeyRound,
  'account-reset': RotateCcw,
  block: LockKeyhole,
} as const;
const consequences = {
  'account-reset':
    'As contas voltarão ao primeiro acesso; senha, QR e sessões atuais serão invalidados.',
  'password-reset': 'As senhas serão redefinidas e as sessões atuais encerradas.',
  'qr-regenerate': 'Os QR anteriores deixarão de funcionar e as sessões atuais serão encerradas.',
  block: 'O acesso será bloqueado e as sessões atuais encerradas.',
} as const;
const results = {
  pending: 'Pendente',
  committed: 'Concluído',
  failed: 'Não realizado',
  unknown: 'Resultado não confirmado',
  skipped: 'Não elegível',
} as const;
const errors: Record<string, string> = {
  conflict: 'Conflito; conta preservada.',
  forbidden: 'Sem autorização.',
  'invalid-request': 'Solicitação recusada.',
  unavailable: 'Serviço indisponível.',
  'network-error': 'Resposta não recebida.',
  'invalid-response': 'Resposta não reconhecida.',
  'rate-limited': 'Aguarde para tentar novamente.',
  expired: 'A prévia expirou; prepare de novo.',
};

type BulkActionV1 = BulkPreviewQueryV1['action'];
type BulkControllerV1 = ReturnType<typeof createStudentBulkControllerV1>;

/** The review: how many students, what happens to them, and the typed confirmation. */
function BulkReviewV1({
  action,
  targets,
  skipped,
  required,
  confirmation,
  onConfirmationChange,
}: Readonly<{
  action: BulkActionV1;
  targets: number;
  skipped: number;
  required: string;
  confirmation: string;
  onConfirmationChange: (value: string) => void;
}>) {
  const setConfirmation = onConfirmationChange;
  return (
    <>
      <p className="pa-bulk-dialog__count">
        <output className="contents">
          <strong>{targets}</strong>{' '}
          {targets === 1 ? 'aluno será afetado' : 'alunos serão afetados'}
          {skipped ? ` · ${skipped} não elegíveis ficam de fora` : ''}
        </output>
      </p>
      <p className="pa-bulk-dialog__consequence">{consequences[action]}</p>
      {targets > 0 ? (
        <TextField value={confirmation} onChange={setConfirmation} autoFocus>
          <Label>Digite {required} para confirmar</Label>
          <Input autoComplete="off" className="pa-bulk-dialog__confirm" />
        </TextField>
      ) : (
        <p>Nenhuma conta elegível para esta operação.</p>
      )}
    </>
  );
}

/** The run: progress, the counts, a pause or an unconfirmed result, and the accounts not done. */
function BulkProgressV1({
  state,
  targets,
  counts,
}: Readonly<{
  state: BulkStateV1;
  targets: number;
  counts: {
    completed: number;
    failed: number;
    unclear: number;
    skipped: number;
    processed: number;
    percent: number;
  };
}>) {
  const { completed, failed, unclear, skipped, processed, percent } = counts;
  const problems = state.items.filter(
    (item) => item.result === 'failed' || item.result === 'unknown',
  );
  return (
    <>
      <ProgressBar
        value={percent}
        color={state.phase === 'done' && !failed ? 'success' : 'accent'}
        aria-label="Progresso da operação"
      >
        <div className="flex items-center justify-between gap-3">
          <Label>
            {processed} de {targets} contas
          </Label>
          <ProgressBar.Output />
        </div>
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>
      <p>
        <output className="contents">
          {completed} concluídos · {failed} não realizados
          {unclear ? ` · ${unclear} sem confirmação` : ''}
          {skipped ? ` · ${skipped} não elegíveis` : ''}
        </output>
      </p>
      {state.phase === 'paused' ? (
        <p>
          <output className="contents">
            Execução pausada. Os itens concluídos foram mantidos.
          </output>
        </p>
      ) : null}
      {state.phase === 'unknown' ? (
        <p>
          <output className="contents">
            Resultado não confirmado. Confirme a mesma tentativa antes de continuar.
          </output>
        </p>
      ) : null}
      {state.phase === 'done' && state.error === 'expired' ? (
        <p role="alert">{errors.expired} Os itens pendentes não foram enviados.</p>
      ) : null}
      {problems.length ? (
        <ul aria-label="Contas não concluídas" className="pa-bulk-dialog__problems">
          {problems.map((item) => (
            <li key={item.accountId}>
              {item.name} · {item.classLabel} — {results[item.result]}
              {item.error ? ` · ${errors[item.error] ?? 'Solicitação recusada.'}` : ''}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

/** The dialog's buttons for each phase: cancel, confirm, stop, continue, retry or close. */
function BulkActionsV1({
  state,
  action,
  ready,
  targets,
  controller,
}: Readonly<{
  state: BulkStateV1;
  action: BulkActionV1;
  ready: boolean;
  targets: number;
  controller: BulkControllerV1 | null;
}>) {
  const retryReady = useRetryReadyV1(state.retryAt ?? 0);
  return (
    <>
      {state.phase === 'loading' || state.phase === 'review' ? (
        <Button variant="secondary" onPress={() => controller?.cancel()}>
          Cancelar
        </Button>
      ) : null}
      {state.phase === 'review' && targets > 0 ? (
        <Button variant="danger" isDisabled={!ready} onPress={() => void controller?.run()}>
          Confirmar {actions[action].charAt(0).toLowerCase() + actions[action].slice(1)}
        </Button>
      ) : null}
      {state.phase === 'running' ? (
        <Button variant="secondary" onPress={() => controller?.cancel()}>
          Parar próximos itens
        </Button>
      ) : null}
      {state.phase === 'paused' || state.phase === 'unknown' ? (
        <Button variant="secondary" onPress={() => controller?.finish()}>
          Encerrar lote sem executar pendentes
        </Button>
      ) : null}
      {state.phase === 'paused' ? (
        <Button onPress={() => void controller?.run()}>Continuar itens pendentes</Button>
      ) : null}
      {state.phase === 'unknown' ? (
        <Button isDisabled={!retryReady} onPress={() => void controller?.run()}>
          Retentar mesma operação
        </Button>
      ) : null}
      {state.phase === 'done' || state.phase === 'error' ? (
        <Button onPress={() => controller?.close()}>Fechar</Button>
      ) : null}
    </>
  );
}

/** How many accounts each result has, and the share of the targets already processed. */
function bulkCountsV1(state: BulkStateV1, targets: number) {
  const count = (result: keyof typeof results) =>
    state.items.filter((item) => item.result === result).length;
  const skipped = count('skipped');
  const completed = count('committed');
  const failed = count('failed');
  const unclear = count('unknown');
  const processed = completed + failed;
  const percent = targets ? Math.round((processed / targets) * 100) : 0;
  return { skipped, completed, failed, unclear, processed, percent };
}

function BulkLoadingV1({ total }: Readonly<{ total: number }>) {
  return (
    <ProgressBar isIndeterminate aria-label="Preparando a operação">
      <Label>Preparando a operação{total ? ` · ${total} contas` : ''}…</Label>
      <ProgressBar.Track>
        <ProgressBar.Fill />
      </ProgressBar.Track>
    </ProgressBar>
  );
}

function BulkErrorV1({ error }: Readonly<{ error: BulkStateV1['error'] }>) {
  return (
    <p role="alert">
      {error === 'expired'
        ? errors.expired
        : `Não foi possível carregar a operação. ${errors[error ?? ''] ?? 'Solicitação recusada.'}`}
    </p>
  );
}

/** Bulk writes open in a full-screen dialog: counts instead of a name list, a typed confirmation
 * and a progress bar. Only the rows selected in the table are written; with none selected, what
 * the search and the filters left in the list, else the whole class.
 */
export function StudentBulkV1({
  client,
  scope,
  scopeLabel,
  canWrite,
  selected,
  listed = false,
  selectionLapsed = false,
  onAuthorizationLost,
  onCommitted,
}: Readonly<{
  client: PortalAdminClientV1;
  scope: BulkPreviewQueryV1['scope'];
  scopeLabel: string;
  canWrite: boolean;
  selected?: ReadonlySet<string>;
  /** Nothing is ticked: `selected` is what the search or the filters left in the list. */
  listed?: boolean;
  /** Nothing left to act on, by the ticks that all lost eligibility or by the filters: never the
   * whole class. */
  selectionLapsed?: boolean;
  /** With how many accounts a run had already written, when access ended in the middle of it. */
  onAuthorizationLost: (error: PortalClientErrorV1, interrupted?: BulkInterruptedV1) => void;
  /** Once per stop of a run that wrote at least one account, never per item. */
  onCommitted?: () => void;
}>) {
  const [action, setAction] = useState<BulkPreviewQueryV1['action']>('qr-regenerate');
  const [state, setState] = useState<BulkStateV1>({ phase: 'idle', items: [], total: 0 });
  const [confirmation, setConfirmation] = useState('');
  // The dialog names the target fixed by the preview, not a selection a re-read may clear.
  const [target, setTarget] = useState('');
  const callback = useRef(onAuthorizationLost);
  callback.current = onAuthorizationLost;
  const controller = useRef<ReturnType<typeof createStudentBulkControllerV1> | null>(null);
  const committedRef = useRef(onCommitted);
  committedRef.current = onCommitted;
  const announced = useRef(0);
  useEffect(() => {
    const current = createStudentBulkControllerV1(client, setState, (error, interrupted) =>
      callback.current(error, interrupted),
    );
    controller.current = current;
    setState({ phase: 'idle', items: [], total: 0 });
    return () => {
      current.dispose();
      controller.current = null;
    };
  }, [client]);
  // A run that stops with new writes asks the list to read again: no change is read by itself.
  const stopped = ['paused', 'unknown', 'done'].includes(state.phase);
  const written = state.items.filter((item) => item.result === 'committed').length;
  useEffect(() => {
    if (state.phase === 'loading') announced.current = 0;
    if (!stopped || written <= announced.current) return;
    announced.current = written;
    committedRef.current?.();
  }, [state.phase, stopped, written]);
  const locked = ['loading', 'review', 'running', 'paused', 'unknown'].includes(state.phase);
  useDraftNavigationGuardV1(locked);
  const selection = selected?.size ?? 0;
  const unselected = selection === 0 && selectionLapsed;
  let summary = 'Turma inteira';
  if (listed) summary = `Lista filtrada · ${selection}`;
  else if (selection || unselected) summary = selectedCountLabelV1(selection);
  const targets = state.targets ?? 0;
  const { skipped, completed, failed, unclear, processed, percent } = bulkCountsV1(state, targets);
  const required = actions[action].toUpperCase();
  const executing = ['running', 'paused', 'unknown', 'done'].includes(state.phase);
  const start = (next: BulkPreviewQueryV1['action']) => {
    if (!canWrite || locked || unselected) return;
    setAction(next);
    setConfirmation('');
    if (listed) setTarget('Somente a lista filtrada');
    else setTarget(selection ? 'Somente selecionados' : 'Turma inteira');
    void controller.current?.preview(
      { contractVersion: 1, operation: 'bulk-preview', scope, action: next },
      selected,
    );
  };
  const leave = () => {
    if (state.phase === 'loading' || state.phase === 'review') controller.current?.cancel();
    else controller.current?.close();
  };
  return (
    <section data-phase={state.phase} aria-label="Operações em massa">
      <DeskGroupV1 label="Operações em massa">
        <p className="text-xs text-muted">
          {scopeLabel} · {summary}
        </p>
        <div className="desk-buttons">
          {(Object.keys(actions) as BulkActionV1[]).map((key) => {
            const Icon = actionIcons[key];
            return (
              <Button
                key={key}
                size="sm"
                variant="secondary"
                isDisabled={!canWrite || locked || unselected}
                onPress={() => start(key)}
              >
                <Icon size={15} aria-hidden />
                {actions[key]}
              </Button>
            );
          })}
        </div>
      </DeskGroupV1>
      {state.phase === 'idle' ? null : (
        <Modal.Backdrop
          isOpen
          isDismissable={false}
          onOpenChange={(next) => {
            if (!next) leave();
          }}
        >
          <Modal.Container size="full">
            <Modal.Dialog aria-label={actions[action]} className="pa-bulk-dialog">
              <Modal.Header className="pa-bulk-dialog__edge">
                <Modal.Heading>{actions[action]}</Modal.Heading>
              </Modal.Header>
              <Modal.Body className="pa-bulk-dialog__body">
                <div className="flex flex-wrap gap-2">
                  <Chip variant="soft" color="accent">
                    {scopeLabel}
                  </Chip>
                  <Chip variant="soft">{target}</Chip>
                </div>
                {state.phase === 'loading' ? <BulkLoadingV1 total={state.total} /> : null}
                {state.phase === 'review' ? (
                  <BulkReviewV1
                    action={action}
                    targets={targets}
                    skipped={skipped + (state.absent ?? 0)}
                    required={required}
                    confirmation={confirmation}
                    onConfirmationChange={setConfirmation}
                  />
                ) : null}
                {executing ? (
                  <BulkProgressV1
                    state={state}
                    targets={targets}
                    counts={{ completed, failed, unclear, skipped, processed, percent }}
                  />
                ) : null}
                {state.phase === 'error' ? <BulkErrorV1 error={state.error} /> : null}
              </Modal.Body>
              <Modal.Footer className="pa-bulk-dialog__edge">
                <BulkActionsV1
                  state={state}
                  action={action}
                  ready={confirmation.trim().toLocaleUpperCase('pt-BR') === required}
                  targets={targets}
                  controller={controller.current}
                />
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      )}
    </section>
  );
}
