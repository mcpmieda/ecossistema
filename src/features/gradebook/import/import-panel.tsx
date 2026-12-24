import './import-panel-v1.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, ProgressBar, Table } from '@heroui/react';
import {
  CalendarCheck,
  CalendarX,
  Check,
  FileSpreadsheet,
  FileUser,
  FileX2,
  RotateCw,
  ShieldAlert,
  Upload,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { MAX_NOTES_IMPORT_FILES } from './import-batch';
import {
  useImportBatch,
  type ImportFlowProgressV9,
  isMasterRelationResult,
  type ImportPersistenceStateV9,
} from './use-import-batch';
import { actionableGradebookImportDiagnosticsV1 } from './import-diagnostics-v1';
import { ImportNoticeV1 } from './import-notice-v1';
import { StudentReportImportV1 } from './student-report-import-v1';
import { RelationMovementReviewV9 } from './relation-movement-review-v9';
import { FrequencyPanelV2 } from './frequency-panel-v2';
import type { FrequencyAdminClientV2 } from './frequency-client-v2';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskSplitV1,
  DeskV1,
  DeskValueV1,
  type DeskChoiceItemV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import { usePlatformCapabilitiesV1 } from '../../../platform/capabilities-context-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { FIRST_PORTAL_YEAR_V1 } from '../../../../shared/student-portal-contracts/core-v1';
import { auditHrefV1 } from '../../../platform/notes-module';
import type {
  GradebookImportPersistenceResponseV9,
  GradebookRelationWarningV9,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';

type ImportAreaV1 = 'workbooks' | 'frequency';
const IMPORT_AREAS_V1 = [
  { id: 'workbooks', label: 'Planilhas', icon: <FileSpreadsheet aria-hidden /> },
  { id: 'frequency', label: 'Frequência', icon: <CalendarCheck aria-hidden /> },
] as const satisfies readonly DeskChoiceItemV1<ImportAreaV1>[];

type ImportKindV1 = 'relation' | 'marks' | 'report';
interface ImportFileKindV1 {
  readonly id: ImportKindV1;
  readonly icon: LucideIcon;
  readonly name: string;
  /** What its button says after the name, once sent in this tab. */
  readonly sent: string;
  readonly file: string;
  readonly brings: readonly string[];
}
/** What the school sends by hand, in the order the import uses it. */
const IMPORT_KINDS_V1: readonly ImportFileKindV1[] = [
  {
    id: 'relation',
    icon: Users,
    name: 'Relação',
    sent: ' enviada',
    file: 'A Relação do ano letivo',
    brings: ['Turmas', 'Alunos', 'Situações'],
  },
  {
    id: 'marks',
    icon: FileSpreadsheet,
    name: 'Planilhas',
    sent: ' enviadas',
    file: 'As planilhas dos professores',
    brings: ['Notas', 'Recuperações', 'Resultados'],
  },
  {
    id: 'report',
    icon: FileUser,
    name: 'Relatório',
    sent: '',
    file: 'O relatório de alunos do Smecel',
    brings: ['Nascimento', 'Filiação', 'INEP'],
  },
];

type ImportBatchV1 = ReturnType<typeof useImportBatch>;
type ImportResultV1 = ImportBatchV1['results'][number];

/**
 * Label and the bar's start and end for each stage. Preparing covers hashing and recognition of
 * each file in turn, so the bar never moves back between files; saving covers audit and writes.
 */
const PROGRESS_STAGE = {
  preparing: ['Preparando', 0, 50],
  saving: ['Salvando no Banco', 50, 100],
  completed: ['Concluído', 100, 100],
} as const;

function progressValue(progress: ImportFlowProgressV9): number {
  const [, start, end] = PROGRESS_STAGE[progress.stage];
  const fraction = progress.total > 0 ? Math.min(1, progress.current / progress.total) : 0;
  return Math.round(start + (end - start) * fraction);
}

type MovementSpellingV1 = Extract<GradebookRelationWarningV9, { code: 'movement-spelling' }>;

/** Only the movement spelling is shown here; the other warnings are students the Relação checks
 * held, and they go to the Auditoria with the other problems. */
const isMovementSpellingV1 = (warning: GradebookRelationWarningV9): warning is MovementSpellingV1 =>
  warning.code === 'movement-spelling';

function relationWarningsV1(
  response: { readonly warnings?: readonly GradebookRelationWarningV9[] } | object,
): readonly GradebookRelationWarningV9[] {
  return 'warnings' in response ? (response.warnings ?? []) : [];
}

/** The server refusals a Relação resolves: year, class or student missing from the Relação. */
const waitsForRelationV1 = (state: ImportPersistenceStateV9 | undefined) =>
  state?.state === 'completed' &&
  state.response.state === 'blocked' &&
  state.response.waitsFor === 'relation';

const savedV1 = (state: ImportPersistenceStateV9 | undefined) =>
  state?.state === 'completed' &&
  (state.response.state === 'applied' || state.response.state === 'no-changes');

/** What each step's button shows: resting, sent in this tab, or the next thing the import needs. */
type ImportStepToneV1 = 'idle' | 'done' | 'call';

/** The Relação is asked for while workbooks wait on it; the workbooks once it is in and nothing
 * is left to resume. */
function importStepTonesV1(
  sent: { relation: boolean; marks: boolean },
  waiting: number,
  pending: number,
): Record<ImportKindV1, ImportStepToneV1> {
  let relation: ImportStepToneV1 = 'idle';
  if (sent.relation) relation = 'done';
  else if (waiting > 0) relation = 'call';
  let marks: ImportStepToneV1 = 'idle';
  if (sent.marks) marks = 'done';
  else if (sent.relation && waiting === 0 && pending === 0) marks = 'call';
  return { relation, marks, report: 'idle' };
}

/**
 * Grade workbooks the server refused for want of the Relação stay in this tab; the next
 * selection carries them along, and a batch always sends its Relação first.
 */
function useRelationWaitV1(batch: ImportBatchV1) {
  const { loading, results, persistence, handleFiles } = batch;
  // Sent in this tab. A batch decides only for the kind of file it carried.
  const [sent, setSent] = useState({ relation: false, marks: false });
  const batchFiles = useRef<readonly File[]>([]);
  const [waiting, setWaiting] = useState<readonly File[]>([]);
  // The waiting workbooks did not fit beside the selection: they follow once its Relação is in.
  const deferred = useRef(false);
  useEffect(() => {
    if (loading) return;
    const decided = new Map(
      results.map((result) => [result.manifest.fileName, persistence[result.id]]),
    );
    // A workbook leaves the wait only with an answer of its own: one held because the
    // Relação of its batch was refused, or left out of the batch, keeps waiting.
    setWaiting((current) =>
      batchFiles.current.filter((file) => {
        const state = decided.get(file.name);
        const stillHeld =
          current.some((item) => item.name === file.name) && state?.state !== 'completed';
        return waitsForRelationV1(state) || stillHeld;
      }),
    );
    if (results.length === 0) return;
    const relations = results.filter(isMasterRelationResult);
    const marks = results.filter((result) => !isMasterRelationResult(result));
    const allSaved = (group: typeof results) =>
      group.every((result) => savedV1(persistence[result.id]));
    setSent((current) => ({
      relation: relations.length ? allSaved(relations) : current.relation,
      marks: marks.length ? allSaved(marks) : current.marks,
    }));
    if (!deferred.current || relations.length === 0 || !allSaved(relations)) return;
    deferred.current = false;
    const held = batchFiles.current.filter((file) => !decided.has(file.name));
    if (held.length === 0) return;
    batchFiles.current = held;
    void handleFiles(held);
  }, [loading, results, persistence]);
  const importSelected = (selected: readonly File[]) => {
    const chosen = new Set(selected.map((file) => file.name));
    const held = waiting.filter((file) => !chosen.has(file.name));
    batchFiles.current = [...selected, ...held];
    // Over the batch limit, the selection goes alone and the waiting workbooks follow it.
    deferred.current = held.length > 0 && batchFiles.current.length > MAX_NOTES_IMPORT_FILES;
    return handleFiles(deferred.current ? selected : batchFiles.current);
  };
  const discard = () => {
    batchFiles.current = [];
    setWaiting([]);
  };
  return { sent, waiting, importSelected, discard };
}

/** Where a file of the batch stands: each one is in a single part of the summary's bar. */
type ImportOutcomeV1 = 'saved' | 'warned' | 'failed' | 'queued';
const IMPORT_OUTCOMES_V1 = [
  { id: 'saved', label: 'Lançadas', one: 'Lançada', tone: 'success' },
  { id: 'warned', label: 'Com aviso', one: 'Com aviso', tone: 'warning' },
  { id: 'failed', label: 'Falharam', one: 'Não lançada', tone: 'danger' },
  { id: 'queued', label: 'Na fila', one: 'Na fila', tone: 'neutral' },
] as const satisfies readonly {
  id: ImportOutcomeV1;
  label: string;
  one: string;
  tone: DeskToneV1;
}[];

function outcomeOfV1(
  state: ImportPersistenceStateV9 | undefined,
  warned: boolean,
  waiting: boolean,
): ImportOutcomeV1 {
  if (waiting) return 'queued';
  if (state?.state === 'failed') return 'failed';
  if (state?.state !== 'completed') return 'queued';
  if (!savedV1(state)) return 'failed';
  return warned ? 'warned' : 'saved';
}

const REFUSALS_V1 = {
  'review-required': 'Revisão necessária',
  blocked: 'Bloqueado',
  conflict: 'Conflito',
  'invalid-request': 'Pedido inválido',
  'not-authorized': 'Não autorizado',
  unavailable: 'Indisponível',
} as const;

function answerLabelV1(response: GradebookImportPersistenceResponseV9): string {
  if (response.state === 'no-changes') return 'Sem mudança';
  if (response.state !== 'applied') return REFUSALS_V1[response.state];
  const grades = response.summary.committedWrites.academicRecordVersions;
  return grades > 0 ? `Notas novas (${grades})` : 'Dados atualizados';
}

/** One word for each file: whether new grades went in, nothing changed, or what is missing. */
function resultLabelV1(state: ImportPersistenceStateV9 | undefined): string {
  switch (state?.state) {
    case 'processing':
    case 'persisting':
      return 'Salvando';
    case 'auth-required':
      return 'Sessão expirada';
    case 'confirmation-required':
      return 'Confirmação pendente';
    case 'movement-review':
      return state.review ? 'Conferir pares' : 'Aguardando';
    case 'failed':
      return state.kind === 'validation' ? 'Bloqueado' : 'Erro';
    case 'completed':
      return answerLabelV1(state.response);
    default:
      return 'Aguardando';
  }
}

/** Why a file did not go in, or what to confer in one that did; most have nothing to say. */
function notesOfV1(state: ImportPersistenceStateV9 | undefined): readonly string[] {
  switch (state?.state) {
    case 'auth-required':
      return ['Ainda não enviada'];
    case 'confirmation-required':
      return ['Pode já ter sido gravada. Retome os pendentes para conferir.'];
    case 'movement-review':
      return [state.message];
    case 'failed':
      return state.kind === 'validation'
        ? [`${state.message} Nenhum dado deste arquivo foi enviado.`]
        : [state.message];
    case 'completed':
      if ('reason' in state.response) return [state.response.reason];
      // Once for each pair of classes, however many students moved between them.
      return [
        ...new Set(
          relationWarningsV1(state.response)
            .filter(isMovementSpellingV1)
            .map(
              ({ classCode, relatedClassCode }) =>
                `Movimentação ligada entre ${classCode} e ${relatedClassCode}. Confira a grafia.`,
            ),
        ),
      ];
    default:
      return [];
  }
}

/** The problems of a file that the Auditoria keeps: the actionable findings and the held students. */
function auditedProblemsV1(result: ImportResultV1, batch: ImportBatchV1): number {
  const state = batch.persistence[result.id];
  // One problem per student, even if a warning came repeated.
  const held =
    state?.state === 'completed'
      ? new Set(
          relationWarningsV1(state.response)
            .filter((warning) => !isMovementSpellingV1(warning))
            .map((warning) => `${warning.code}:${warning.classCode}:${warning.number}`),
        ).size
      : 0;
  return (
    actionableGradebookImportDiagnosticsV1(batch.sourceDiagnostics[result.id] ?? []).length + held
  );
}

/** A file of the batch as its line shows it. */
interface ImportRowV1 {
  readonly id: string;
  readonly kind: 'relation' | 'marks' | null;
  readonly fileName: string;
  readonly outcome: ImportOutcomeV1;
  readonly tone: DeskToneV1;
  readonly notes: readonly string[];
  readonly classes: string;
  readonly teacher: string;
  readonly disciplines: string;
  readonly result: string;
  /** The answer's own colour, where it is not the line's. */
  readonly resultTone: DeskToneV1;
  readonly problems: number;
  readonly auditFailed: boolean;
  /** A movement review was cancelled or overtaken: the Relação can be asked again. */
  readonly again: boolean;
}

const distinctV1 = (values: readonly string[]) =>
  [...new Set(values.filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
    .join(' · ');

/** What the recognised file brings: the Relação every class, a workbook its teacher's. */
function contentsOfV1({ masterRelationV9, gradeSheets, teacherName }: ImportResultV1['summary']) {
  if (masterRelationV9) {
    const classes = masterRelationV9.turmas.length;
    return {
      classes: `${classes} turma${classes === 1 ? '' : 's'}`,
      teacher: '',
      disciplines: '',
    };
  }
  return {
    classes: distinctV1(gradeSheets.map((sheet) => sheet.className)),
    teacher: teacherName ?? '',
    disciplines: distinctV1(gradeSheets.map((sheet) => sheet.discipline)),
  };
}

function resultRowV1(
  result: ImportResultV1,
  batch: ImportBatchV1,
  waiting: ReadonlySet<string>,
): ImportRowV1 {
  const state = batch.persistence[result.id];
  const problems = auditedProblemsV1(result, batch);
  const notes = notesOfV1(state);
  const auditFailed = Boolean(batch.diagnosticAuditFailures[result.id]);
  const held = waiting.has(result.manifest.fileName);
  const outcome = outcomeOfV1(state, problems > 0 || notes.length > 0 || auditFailed, held);
  const sending = state?.state === 'processing' || state?.state === 'persisting';
  const { one, tone: standing } = IMPORT_OUTCOMES_V1.find((item) => item.id === outcome)!;
  const tone = sending ? 'accent' : standing;
  const unchanged = state?.state === 'completed' && state.response.state === 'no-changes';
  const resting = sending ? 'Em andamento' : one;
  return {
    id: result.id,
    kind: isMasterRelationResult(result) ? 'relation' : 'marks',
    fileName: result.manifest.fileName,
    outcome,
    tone,
    notes: notes.length > 0 ? notes : [resting],
    ...contentsOfV1(result.summary),
    result: held ? 'Aguardando Relação' : resultLabelV1(state),
    resultTone: unchanged ? 'neutral' : tone,
    problems,
    auditFailed,
    again: state?.state === 'movement-review' && state.review === null,
  };
}

/** Every file of the batch, the ones that could not even be read at the end. */
function importRowsV1(batch: ImportBatchV1, waiting: readonly File[]): readonly ImportRowV1[] {
  const names = new Set(waiting.map((file) => file.name));
  return [
    ...batch.results.map((result) => resultRowV1(result, batch, names)),
    ...batch.failures.map((failure): ImportRowV1 => ({
      id: failure.id,
      kind: null,
      fileName: failure.fileName,
      outcome: 'failed',
      tone: 'danger',
      notes: [failure.message],
      classes: '',
      teacher: '',
      disciplines: '',
      result: 'Erro',
      resultTone: 'danger',
      problems: 0,
      auditFailed: false,
      again: false,
    })),
  ];
}

/** The import of the school's files, above its two views: the choices of the panel and the files
 * at the left. */
function useWorkbookImportV1() {
  const filesInput = useRef<HTMLInputElement>(null);
  const reportInput = useRef<HTMLInputElement>(null);
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [asked, setAsked] = useState<ImportKindV1>('marks');
  const batch = useImportBatch();
  const wait = useRelationWaitV1(batch);
  const rows = useMemo(
    () => importRowsV1(batch, wait.waiting),
    [
      batch.results,
      batch.failures,
      batch.persistence,
      batch.sourceDiagnostics,
      batch.diagnosticAuditFailures,
      wait.waiting,
    ],
  );
  /** The Relação and the workbooks run the same import; the Relação usually lives in another
   * folder. */
  const pick = (kind: ImportKindV1) => {
    if (kind === 'report') {
      reportInput.current?.click();
      return;
    }
    setAsked(kind);
    filesInput.current?.click();
  };
  return {
    batch,
    wait,
    rows,
    asked,
    pick,
    filesInput,
    reportInput,
    reportFile,
    setReportFile,
    /** Nothing sent and nothing on its way: the page is a place to start. */
    starting: rows.length === 0 && !batch.loading && reportFile === null,
  };
}
type WorkbookFlowV1 = ReturnType<typeof useWorkbookImportV1>;

function ImportStepV1({
  kind: { icon: Icon, name, sent },
  tone,
  pending,
  disabled,
  onPress,
}: Readonly<{
  kind: ImportFileKindV1;
  tone: ImportStepToneV1;
  pending: boolean;
  disabled: boolean;
  onPress: () => void;
}>) {
  const done = tone === 'done';
  const call = tone === 'call';
  return (
    <Button
      size="sm"
      variant={call ? 'primary' : 'secondary'}
      className="import-step"
      data-done={done || undefined}
      data-call={call || undefined}
      aria-label={done ? name + sent : `Selecionar ${name}`}
      isPending={pending}
      isDisabled={disabled}
      onPress={onPress}
    >
      {done ? <Check aria-hidden /> : <Icon aria-hidden />}
      <span>
        {name}
        {done ? <span className="import-step__sent">{sent}</span> : null}
      </span>
    </Button>
  );
}

/** The batch in one bar: how far it goes while it runs, how it ended once it stops. */
function BatchSummaryV1({
  progress,
  rows,
  stopped,
}: Readonly<{
  progress: ImportFlowProgressV9 | null;
  rows: readonly ImportRowV1[];
  /** What holds the files that are left; null: nothing does. */
  stopped: string | null;
}>) {
  const running = stopped === null && progress !== null && progress.stage !== 'completed';
  const total = rows.length || (progress?.total ?? 0);
  const files = total === 1 ? '1 arquivo' : `${total} arquivos`;
  const parts = IMPORT_OUTCOMES_V1.map(({ id, label, tone }) => ({
    id,
    label,
    tone,
    // While the files are still being read, all of them are ahead.
    value:
      rows.length === 0 && id === 'queued'
        ? total
        : rows.filter((row) => row.outcome === id).length,
  }));
  return (
    <DeskGroupV1>
      <div className="import-batch">
        <p className="import-batch__stage">
          <strong>
            {stopped ?? (progress ? PROGRESS_STAGE[progress.stage][0] : 'Lote encerrado')}
          </strong>
          {progress && stopped === null ? <span>{progressValue(progress)}%</span> : null}
        </p>
        {running ? (
          <ProgressBar
            size="sm"
            className="import-batch__bar"
            value={progressValue(progress)}
            aria-label="Progresso da importação"
          >
            <ProgressBar.Track>
              <ProgressBar.Fill />
            </ProgressBar.Track>
          </ProgressBar>
        ) : (
          <DeskSplitV1 parts={parts.filter((part) => part.value > 0)} />
        )}
        <p className="import-batch__file">{running ? progress.fileName : files}</p>
        <ul className="import-batch__parts">
          {parts.map((part) => (
            <li key={part.id} data-tone={part.tone} data-none={part.value === 0 || undefined}>
              <span>{part.label}</span>
              <strong>{part.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </DeskGroupV1>
  );
}

/** The import's choices, in the panel: the files in the order they are used and the batch. */
function ImportControlsV1({ flow }: Readonly<{ flow: WorkbookFlowV1 }>) {
  const { batch, wait, rows, asked, pick, starting } = flow;
  const { loading, progress, pendingPersistenceCount } = batch;
  const tones = importStepTonesV1(wait.sent, wait.waiting.length, pendingPersistenceCount);
  let stopped: string | null = null;
  if (!loading && wait.waiting.length > 0) stopped = 'Aguardando a Relação';
  else if (!loading && pendingPersistenceCount > 0) stopped = 'Lote pausado';
  return (
    <>
      <div className={starting ? 'import-steps-start' : 'contents'}>
        <DeskGroupV1 label="Selecionar arquivos">
          <div className="import-steps">
            {IMPORT_KINDS_V1.map((kind) => (
              <ImportStepV1
                key={kind.id}
                kind={kind}
                tone={tones[kind.id]}
                pending={loading && asked === kind.id}
                disabled={loading}
                onPress={() => pick(kind.id)}
              />
            ))}
          </div>
        </DeskGroupV1>
      </div>
      {progress !== null || rows.length > 0 ? (
        <BatchSummaryV1 progress={progress} rows={rows} stopped={stopped} />
      ) : null}
    </>
  );
}

function WaitingRelationV1({
  waiting,
  onPick,
  onDiscard,
}: Readonly<{ waiting: readonly File[]; onPick: () => void; onDiscard: () => void }>) {
  return (
    <ImportNoticeV1
      tone="warning"
      title={
        waiting.length === 1
          ? '1 planilha aguardando a Relação'
          : `${waiting.length} planilhas aguardando a Relação`
      }
      actions={
        <>
          <Button size="sm" variant="secondary" onPress={onDiscard}>
            Descartar
          </Button>
          <Button size="sm" variant="primary" onPress={onPick}>
            <Users aria-hidden />
            Selecionar Relação
          </Button>
        </>
      }
    >
      {waiting.map((file) => file.name).join(' · ')}
    </ImportNoticeV1>
  );
}

function ImportPausedV1({
  pending,
  authorizationRequired,
  loading,
  onResume,
}: Readonly<{
  pending: number;
  authorizationRequired: boolean;
  loading: boolean;
  onResume: () => void;
}>) {
  const files = pending === 1 ? '1 arquivo pendente' : `${pending} arquivos pendentes`;
  return (
    <ImportNoticeV1
      tone="warning"
      title={
        authorizationRequired
          ? 'Sessão expirada — lote pausado'
          : 'Importação pausada — pendentes preservados'
      }
      actions={
        <>
          {authorizationRequired ? (
            <Button
              size="sm"
              variant="secondary"
              onPress={() => {
                globalThis.open('/auth/login', '_blank', 'noopener,noreferrer');
              }}
            >
              Renovar sessão
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="primary"
            isPending={loading}
            isDisabled={loading || pending === 0}
            onPress={onResume}
          >
            <RotateCw aria-hidden />
            Retomar pendentes
          </Button>
        </>
      }
    >
      {authorizationRequired ? 'Renove a sessão em outra aba e volte aqui. ' : ''}
      {files}, só na memória desta aba: não a feche. O que já foi lançado não é reenviado.
    </ImportNoticeV1>
  );
}

function AuditLinkV1({ problems, failed }: Readonly<{ problems: number; failed: boolean }>) {
  const label = `${problems} problema${problems === 1 ? '' : 's'}`;
  if (failed) {
    return (
      <DeskValueV1 tone="danger">
        {problems > 0 ? `${label} · ` : ''}Auditoria indisponível
      </DeskValueV1>
    );
  }
  if (problems === 0) return null;
  return (
    <a href={auditHrefV1} className="import-audit">
      <ShieldAlert size={13} aria-hidden="true" />
      {label} · ver na Auditoria
    </a>
  );
}

const ROW_KINDS_V1 = {
  relation: { icon: Users, label: 'Relação' },
  marks: { icon: FileSpreadsheet, label: 'Notas' },
} as const;
/** A file that could not even be read. */
const UNREAD_KIND_V1 = { icon: FileX2, label: '—' };

/** The files of the batch, each line in the colour of where it stands. */
function ImportFilesV1({
  rows,
  busy,
  onAgain,
}: Readonly<{ rows: readonly ImportRowV1[]; busy: boolean; onAgain: () => void }>) {
  return (
    <Table className="import-files">
      <Table.ScrollContainer
        className="desk-scroll"
        tabIndex={0}
        role="region"
        aria-label="Tabela de arquivos"
      >
        <Table.Content aria-label="Planilhas importadas">
          <Table.Header>
            <Table.Column isRowHeader>Arquivo</Table.Column>
            <Table.Column className="import-files__wide">Tipo</Table.Column>
            <Table.Column className="desk-extra">Turmas</Table.Column>
            <Table.Column className="import-files__wide">Professor</Table.Column>
            <Table.Column>Resultado</Table.Column>
          </Table.Header>
          <Table.Body items={rows} dependencies={[busy]}>
            {(row) => {
              const { icon: Icon, label } = row.kind ? ROW_KINDS_V1[row.kind] : UNREAD_KIND_V1;
              return (
                <Table.Row key={row.id} id={row.id} className="desk-line" data-tone={row.tone}>
                  <Table.Cell className="desk-line__lead">
                    <DeskPersonV1
                      photo={
                        <span className="desk-icon" data-tone={row.tone} aria-hidden="true">
                          <Icon size={15} />
                        </span>
                      }
                      name={row.fileName}
                      note={row.notes.map((note) => (
                        <span key={note}>{note}</span>
                      ))}
                    />
                  </Table.Cell>
                  <Table.Cell className="import-files__wide">{label}</Table.Cell>
                  <Table.Cell className="desk-extra">{row.classes || '—'}</Table.Cell>
                  <Table.Cell className="import-files__wide">
                    {row.teacher ? <DeskPersonV1 name={row.teacher} note={row.disciplines} /> : '—'}
                  </Table.Cell>
                  <Table.Cell>
                    <div className="import-files__result">
                      <DeskValueV1 tone={row.resultTone}>{row.result}</DeskValueV1>
                      <AuditLinkV1 problems={row.problems} failed={row.auditFailed} />
                      {row.again ? (
                        <Button size="sm" variant="secondary" isDisabled={busy} onPress={onAgain}>
                          Conferir novamente
                        </Button>
                      ) : null}
                    </div>
                  </Table.Cell>
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

type DrawnShapeV1 = readonly [look: string, x: number, y: number, width: number, height: number];
/** What each file has inside, in the look of the Centro's own tables. */
const IMPORT_ART_V1: Readonly<Record<ImportKindV1, readonly DrawnShapeV1[]>> = {
  relation: [52, 40, 47, 36].flatMap((width, row): DrawnShapeV1[] => [
    ['face', 30, 31 + row * 15, 10, 10],
    ['text', 45, 33 + row * 15, width, 5],
    [row === 2 ? 'warning' : 'success', 112, 32 + row * 15, 20, 8],
  ]),
  marks: [30, 24, 28, 20].flatMap((width, row): DrawnShapeV1[] => [
    ['text', 30, 33 + row * 15, width, 5],
    ...[0, 1, 2, 3].map((column): DrawnShapeV1 => [
      row === 1 && column === 2 ? 'danger' : 'mark',
      66 + column * 17,
      32 + row * 15,
      14,
      8,
    ]),
  ]),
  report: [
    ['photo', 30, 32, 26, 32],
    ['text', 63, 33, 62, 5],
    ['quiet', 63, 44, 46, 5],
    ['quiet', 63, 55, 54, 5],
    ['quiet', 30, 72, 95, 5],
  ],
};

/** Nothing sent yet: one tile for each file of the school, with a drawing of what it has. */
function ImportStartV1({ onPick }: Readonly<{ onPick: (kind: ImportKindV1) => void }>) {
  return (
    <ul className="import-start" aria-label="Arquivos para importar">
      {IMPORT_KINDS_V1.map(({ id, icon: Icon, name, file, brings }) => (
        <li key={id}>
          <button type="button" className="import-tile" onClick={() => onPick(id)}>
            <svg className="import-tile__art" viewBox="0 0 160 84" aria-hidden="true">
              <g>
                <rect data-look="sheet" x="18" y="14" width="124" height="96" rx="10" />
                <rect data-look="title" x="30" y="21" width="34" height="4" rx="2" />
                {IMPORT_ART_V1[id].map(([look, x, y, width, height]) => (
                  <rect
                    key={`${x}:${y}`}
                    data-look={look}
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    rx={look === 'photo' ? 5 : height / 2}
                  />
                ))}
              </g>
            </svg>
            <span className="import-tile__name">
              <Icon size={17} aria-hidden="true" />
              <strong>
                <span className="sr-only">Selecionar </span>
                {name}
              </strong>
              <span className="desk-icon" aria-hidden="true">
                <Upload size={15} />
              </span>
            </span>
            <span className="import-tile__file">{file}</span>
            <span className="import-tile__brings">
              {brings.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The files themselves: where to start, what is on its way and how each one ended. */
function WorkbookFilesV1({ flow }: Readonly<{ flow: WorkbookFlowV1 }>) {
  const { batch, wait, rows, pick, reportFile, setReportFile, starting } = flow;
  const { loading, progress, error, pendingPersistenceCount, authorizationRequired } = batch;
  const reviewing = Object.values(batch.persistence).some(
    (state) => state.state === 'movement-review' && state.review !== null,
  );
  // The review of the movements resumes the whole batch: it is the only thing to do meanwhile.
  const paused = pendingPersistenceCount > 0 && (authorizationRequired || !(loading || reviewing));
  return (
    <>
      <input
        ref={flow.reportInput}
        type="file"
        className="hidden"
        accept=".xlsx,.xls,.xlsb"
        aria-label="Arquivo do Relatório"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) setReportFile(file);
          event.currentTarget.value = '';
        }}
      />
      <input
        ref={flow.filesInput}
        type="file"
        multiple
        className="hidden"
        accept=".xlsx,.xlsb,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/vnd.ms-excel.sheet.binary.macroEnabled.12"
        aria-label="Arquivos da Relação e das planilhas"
        onChange={(event) => {
          const input = event.currentTarget;
          if (!input.files?.length) return;
          void wait.importSelected(Array.from(input.files)).finally(() => {
            input.value = '';
          });
        }}
      />
      {error ? (
        <ImportNoticeV1 tone="danger" title="Não foi possível concluir a importação">
          {error}
        </ImportNoticeV1>
      ) : null}
      {wait.waiting.length > 0 && !loading ? (
        <WaitingRelationV1
          waiting={wait.waiting}
          onPick={() => pick('relation')}
          onDiscard={wait.discard}
        />
      ) : null}
      {paused ? (
        <ImportPausedV1
          pending={pendingPersistenceCount}
          authorizationRequired={authorizationRequired}
          loading={loading}
          onResume={() => void batch.resumePendingPersistence()}
        />
      ) : null}
      {batch.results.map((result) => {
        const state = batch.persistence[result.id];
        return state?.state === 'movement-review' && state.review ? (
          <RelationMovementReviewV9
            key={`${result.id}:${state.review.digest}`}
            review={state.review}
            busy={loading}
            onConfirm={(confirmation) => void batch.confirmMovementReview(result.id, confirmation)}
            onCancel={() => batch.cancelMovementReview(result.id)}
          />
        ) : null;
      })}
      {reportFile ? (
        <StudentReportImportV1
          key={`${reportFile.name}:${reportFile.lastModified}`}
          file={reportFile}
          onClose={() => setReportFile(null)}
        />
      ) : null}
      {starting ? <ImportStartV1 onPick={pick} /> : null}
      {loading || rows.length > 0 ? (
        <DeskCardV1
          icon={FileSpreadsheet}
          title="Arquivos do lote"
          count={rows.length || progress?.total}
          reading={loading}
        >
          {rows.length > 0 ? (
            <ImportFilesV1
              rows={rows}
              busy={loading}
              onAgain={() => void batch.resumePendingPersistence()}
            />
          ) : (
            <DeskLinesSkeletonV1 lines={Math.min(progress?.total ?? 1, 12)} />
          )}
        </DeskCardV1>
      ) : null}
    </>
  );
}

export function NotesImportPanel({
  frequencyClient,
}: { frequencyClient?: FrequencyAdminClientV2 } = {}) {
  // The Coletor's frequency stays with the Secretaria; the Importação area alone does not open it.
  const capabilities = usePlatformCapabilitiesV1();
  const year = useGradebookYear()?.year ?? null;
  const frequency = capabilities === null || capabilities.includes('gradebook.persistence.admin');
  const [chosen, setChosen] = useState<ImportAreaV1>('workbooks');
  const area = frequency ? chosen : 'workbooks';
  // The phone's back button returns to the import area seen before.
  useHistoryStepV1<{ area: ImportAreaV1 }>(
    'import-area',
    { area },
    (restored) => setChosen(restored.area),
    (value) => {
      const restored = (value as { area?: unknown } | null)?.area;
      return restored === 'workbooks' || restored === 'frequency' ? { area: restored } : null;
    },
  );
  const flow = useWorkbookImportV1();
  const [frequencyControls, setFrequencyControls] = useState<HTMLDivElement | null>(null);
  const collecting = area === 'frequency';
  // Both areas stay mounted: a running import and an open draft survive the change of area.
  return (
    <DeskV1
      panel={
        <DeskPanelV1
          icon={Upload}
          title="Importação manual"
          note={
            collecting
              ? ['Coletor', year].filter(Boolean).join(' · ')
              : `Excel · até ${MAX_NOTES_IMPORT_FILES} por vez`
          }
        >
          {frequency ? (
            <DeskChoiceV1
              label="Áreas da importação"
              items={IMPORT_AREAS_V1}
              value={area}
              onChange={setChosen}
              strong
            />
          ) : null}
          <div className="contents" hidden={collecting}>
            <ImportControlsV1 flow={flow} />
          </div>
          <div className="contents" hidden={!collecting} ref={setFrequencyControls} />
        </DeskPanelV1>
      }
    >
      <div className="contents" hidden={collecting}>
        <WorkbookFilesV1 flow={flow} />
      </div>
      {frequency ? (
        <div className="contents" hidden={!collecting}>
          {year !== null && year < FIRST_PORTAL_YEAR_V1 ? (
            <DeskCardV1 icon={CalendarCheck} title="Frequência">
              <DeskEmptyV1 icon={CalendarX}>
                {`Sem leitura da frequência em ${year}. Escolha ${FIRST_PORTAL_YEAR_V1} no topo.`}
              </DeskEmptyV1>
            </DeskCardV1>
          ) : null}
          {year !== null && year >= FIRST_PORTAL_YEAR_V1 ? (
            <FrequencyPanelV2
              key={year}
              year={year}
              active={collecting}
              client={frequencyClient}
              controls={frequencyControls}
              onOpenReport={() => setChosen('workbooks')}
            />
          ) : null}
        </div>
      ) : null}
    </DeskV1>
  );
}
