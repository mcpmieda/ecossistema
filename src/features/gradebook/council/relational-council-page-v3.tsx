import './council-v3.css';
import { useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { UNSAFE_PortalProvider as PortalProviderV3 } from 'react-aria/PortalProvider';
import { Alert, AlertDialog, Button, Chip, Spinner } from '@heroui/react';
import {
  Check,
  CheckCircle2,
  Circle,
  CircleAlert,
  Clock3,
  Eraser,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Scale,
  Users,
  X,
} from 'lucide-react';
import {
  relationalCouncilInformedV3,
  relationalCouncilVotableV3,
  type RelationalCouncilFailureV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilTallyV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import {
  FAILED_RESULTS_V3,
  finalGradeV3,
  reportMarkV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from './council-marks-v3';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import {
  CouncilLiveBallotV1,
  CouncilLiveCodeV1,
  CouncilLivePanelV1,
  CouncilLiveStartV1,
  useLiveCouncilBridgeV1,
} from './live/council-live-v1';
import { useCouncilLiveV1 } from './live/use-council-live-v1';
import {
  useRelationalCouncilV3,
  type CouncilClassViewV3,
  type CouncilReasonV3,
} from './use-relational-council-v3';

const FAILURE: Record<RelationalCouncilFailureV3, string> = {
  'invalid-request': 'A operação não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para operar o Conselho.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'O Conselho está temporariamente indisponível. Tente de novo em instantes.',
  'scope-too-large': 'Há turmas ou alunos demais para ler de uma vez.',
};
/** What the Conselho decided, in the words of the card and of the queue. */
const SITUATION_V3 = {
  1: ['Aprovado pelo Conselho', 'success'],
  2: ['Reprovado pelo Conselho', 'danger'],
  3: ['Reprovado por falta', 'danger'],
} as const;
/** What the card and the queue say of a student out of the ordinary: the one shown only for
 * information (N/C or R/R in the sheet) and the one voted on with a recovery still to be
 * recorded. `reason`, when there is one, goes in small words under the seal of the year's end. */
const NOTICE_V3 = {
  'failed-no-show': {
    situation: 'Reprovado',
    tone: 'danger',
    reason: 'Não compareceu',
    queue: 'Não compareceu à recuperação',
  },
  'failed-repeat': {
    situation: 'Reprovado',
    tone: 'danger',
    reason: 'Pelo regimento',
    queue: 'Reprovado pelo regimento',
  },
  'recovery-pending': {
    situation: 'Recuperação pendente',
    tone: 'warning',
    reason: null,
    queue: 'Recuperação ainda não lançada',
  },
} as const;
const noticeV3 = (student: RelationalCouncilStudentV3) =>
  student.eligibility.code in NOTICE_V3
    ? NOTICE_V3[student.eligibility.code as keyof typeof NOTICE_V3]
    : null;
const TERM_LABELS_V3 = ['1º tri.', '2º tri.', '3º tri.'] as const;

/** One or many, in words: the counts are read aloud and label the summary. */
const countedV3 = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const TALLY_KINDS = [
  ['approved', 'aprovado', 'aprovados'],
  ['rejected', 'reprovado', 'reprovados'],
  ['pending', 'pendente', 'pendentes'],
] as const;

/** Where the class stands, inside its button, with no words: how many are still to decide, or a
 * check once none is. Read aloud, every count. The mark differs in shape, so the colour is never
 * the only difference. */
function ClassTallyV3({ tally }: Readonly<{ tally: RelationalCouncilTallyV3 | null }>) {
  if (tally === null)
    return (
      <span
        className="council-tally"
        data-unavailable
        role="img"
        aria-label="Contagem indisponível"
      >
        <CircleAlert size={12} />
      </span>
    );
  const shown = TALLY_KINDS.filter(([kind]) => tally[kind] > 0);
  // A class here only for the students it takes notice of has nothing to count.
  if (!shown.length) return null;
  return (
    <span
      className="council-tally"
      data-done={tally.pending === 0 || undefined}
      role="img"
      aria-label={shown.map(([kind, one, many]) => countedV3(tally[kind], one, many)).join(', ')}
    >
      {tally.pending ? (
        <>
          <Circle size={6} fill="currentColor" aria-hidden="true" />
          {tally.pending}
        </>
      ) : (
        <Check size={12} strokeWidth={3.5} aria-hidden="true" />
      )}
    </span>
  );
}

/** shortcut: the length of a class's code stands for its width (up to two characters fit one
 * place); measure the text if codes of very different widths come. */
const LONG_CLASS_V3 = 2;

/** A class whose Conselho was begun and left with students still to decide. */
const unfinishedV3 = (tally: RelationalCouncilTallyV3 | null) =>
  tally !== null && tally.pending > 0 && tally.approved + tally.rejected > 0;

/** The classes of the Conselho, each one its own button; pressing the open one closes it and
 * the page asks for a class again. A long code takes two places and, past them, ends in an
 * ellipsis, whole on hovering it and read aloud. */
function CouncilClassesV3({
  classes,
  selectedId,
  disabled,
  onSelect,
}: Readonly<{
  classes: readonly CouncilClassViewV3[];
  selectedId: number | null;
  disabled: boolean;
  onSelect: (id: number | null) => void;
}>) {
  return (
    <fieldset className="council-classes" aria-label="Turmas do Conselho">
      {classes.map((item) => (
        <button
          key={item.id}
          type="button"
          className="council-class"
          data-selected={item.id === selectedId || undefined}
          aria-pressed={item.id === selectedId}
          data-long={item.label.length > LONG_CLASS_V3 || undefined}
          data-unfinished={(item.id !== selectedId && unfinishedV3(item.tally)) || undefined}
          title={item.label.length > LONG_CLASS_V3 ? item.label : undefined}
          disabled={disabled}
          onClick={() => onSelect(item.id === selectedId ? null : item.id)}
        >
          <span className="council-class__label">{item.label}</span>
          <ClassTallyV3 tally={item.tally} />
        </button>
      ))}
    </fieldset>
  );
}

function Metric({
  icon,
  label,
  value,
  tone = 'accent',
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: number;
  readonly tone?: 'accent' | 'success' | 'warning';
}) {
  return (
    <div className={`council-kpi council-kpi--${tone}`}>
      <span className="council-kpi__icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function QueueCard({
  student,
  year,
  selected,
  onSelect,
}: {
  readonly student: RelationalCouncilStudentV3;
  readonly year: number;
  readonly selected: boolean;
  readonly onSelect: () => void;
}) {
  const kind = queueKindV3(student);
  let mark = <Clock3 size={17} className="text-warning" aria-label="A deliberar" />;
  if (kind === 'informed')
    mark = <CircleAlert size={17} className="text-muted" aria-hidden="true" />;
  else if (kind === 'decided')
    mark = <CheckCircle2 size={17} className="text-success" aria-label="Decidido" />;
  const { situation, queue } = situationV3(student);
  return (
    <button
      type="button"
      className="council-queue-card"
      data-selected={selected || undefined}
      data-outcome={outcomeV3(student)}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <LinkedStudentPhotoAvatarV1
        decorative
        size="sm"
        loading="lazy"
        className="pa-student-avatar council-queue-card__photo"
        fallbackTone={student.id % 6}
        subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
      />
      <span className="min-w-0">
        <strong className="line-clamp-2 break-words text-sm">{student.name}</strong>
        <span className="council-queue-card__detail block truncate text-xs text-muted">
          {queue ??
            (kind === 'decided'
              ? situation
              : `${countedV3(student.eligibility.failedComponentCount, 'componente', 'componentes')} abaixo`)}
        </span>
      </span>
      {mark}
    </button>
  );
}

/** One mark of the report card, on its own background: at or above the minimum, or below it. */
function ReportCellV3({
  grade,
  failed,
}: {
  readonly grade: CouncilGradeV3;
  readonly failed: true | undefined;
}) {
  // A recovery the student owes and the sheet has not brought yet: a mark of its own, no number.
  if (grade.state === 'recovery-pending')
    return (
      <td data-failed={failed}>
        <span data-level="pending" role="img" aria-label="Recuperação ainda não lançada">
          <Clock3 size={12} strokeWidth={2.6} />
        </span>
      </td>
    );
  const mark = reportMarkV3(grade);
  return (
    <td data-failed={failed}>
      {mark ? (
        <span data-level={grade.level}>
          {mark}
          {/* N/C and R/R say it themselves; only a number needs the words. */}
          {grade.level === 'below' &&
          grade.state !== 'no-show' &&
          grade.state !== 'repeat-failure' ? (
            <span className="sr-only"> (abaixo do mínimo)</span>
          ) : null}
        </span>
      ) : null}
    </td>
  );
}

/** The student's year as the school's report card lays it out: a column for each component, a
 * row for each term's mark and REC, and the year's total. The column of a component the student
 * did not pass, or whose recovery is still to come, is tinted. */
function StudentReportV3({ student }: { readonly student: RelationalCouncilStudentV3 }) {
  const failed = (component: CouncilComponentV3) =>
    FAILED_RESULTS_V3.has(component.result) || undefined;
  return (
    <div className="council-report__scroll">
      <table className="council-report" aria-label={`Notas do ano de ${student.name}`}>
        {/* The two label columns have their own widths: the second one stays beside the first
            when a narrow screen slides the components. */}
        <colgroup>
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <td colSpan={2} />
            {student.components.map((component) => (
              <th key={component.offerId} scope="col" data-failed={failed(component)}>
                <span>{component.subject}</span>
                {failed(component) ? (
                  <span className="sr-only">
                    {component.result === 'recovery-pending'
                      ? ' (recuperação pendente)'
                      : ' (não aprovado)'}
                  </span>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>
        {TERM_LABELS_V3.map((label, term) => (
          <tbody key={label}>
            <tr>
              <th scope="rowgroup" rowSpan={2}>
                {label}
              </th>
              <th scope="row">Nota</th>
              {student.components.map((component) => (
                <ReportCellV3
                  key={component.offerId}
                  grade={component.terms[term]!}
                  failed={failed(component)}
                />
              ))}
            </tr>
            <tr data-rec>
              <th scope="row">REC</th>
              {student.components.map((component) => (
                <ReportCellV3
                  key={component.offerId}
                  grade={component.termRecoveries[term]!}
                  failed={failed(component)}
                />
              ))}
            </tr>
          </tbody>
        ))}
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              Nota final
            </th>
            {student.components.map((component) => (
              <ReportCellV3
                key={component.offerId}
                grade={finalGradeV3(component)}
                failed={failed(component)}
              />
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** Where a student stands in the queue. A student the sheet already fails is there only for
 * information, whatever was once decided about it. */
function queueKindV3(student: RelationalCouncilStudentV3) {
  if (relationalCouncilInformedV3(student)) return 'informed';
  return student.decision ? 'decided' : 'pending';
}

/** The year's end of a student, its tone, why (under the seal) and what the queue says of it:
 * not approved until the Conselho says otherwise. */
function situationV3(student: RelationalCouncilStudentV3): {
  readonly situation: string;
  readonly tone: 'success' | 'danger' | 'warning';
  readonly reason: string | null;
  readonly queue: string | null;
} {
  const code = student.decision?.code;
  if ((code === 1 || code === 2 || code === 3) && queueKindV3(student) === 'decided') {
    const [situation, tone] = SITUATION_V3[code];
    return { situation, tone, reason: null, queue: null };
  }
  return noticeV3(student) ?? { situation: 'Reprovado', tone: 'danger', reason: null, queue: null };
}

/** What the Conselho recorded, for the colour of the card and of its line in the queue: green when
 * approved, red when rejected; none while nothing is recorded. */
function outcomeV3(student: RelationalCouncilStudentV3): 'approved' | 'rejected' | undefined {
  const code = student.decision?.code;
  if (code === undefined) return undefined;
  return code === 1 ? 'approved' : 'rejected';
}

/** The reasons the Conselho records in place of votes: absence for a student it deliberates on,
 * and, for a recovery the sheet left blank, missed (N/C) or failed by the school's rules (R/R). */
const REASONS_V3 = [
  ['absence', 'Reprovado por falta', 3],
  ['no-show', 'Reprovado por não comparecimento', 4],
  ['repeat', 'Reprovado pelo regimento', 5],
] as const;
/** The decisions a reason makes, not votes. */
const REASON_CODES_V3: ReadonlySet<number> = new Set(REASONS_V3.map(([, , code]) => code));
/** Whether the phones vote on the student now: the meeting open, a student the Conselho decides
 * on, and no reason chosen (a reason replaces the votes). */
function liveVotableV3(
  workspace: RelationalCouncilWorkspaceV3 | null,
  student: RelationalCouncilStudentV3 | null,
) {
  return (
    workspace?.session.state === 'open' &&
    student !== null &&
    relationalCouncilVotableV3(student) &&
    !REASON_CODES_V3.has(student.decision?.code ?? 0)
  );
}

/** One count of votes, with its buttons to take one away or add one. */
function VoteCounterV3({
  kind,
  label,
  value,
  onChange,
}: Readonly<{
  kind: 'approve' | 'reject';
  label: string;
  value: number;
  onChange: (value: number) => void;
}>) {
  const verb = label.toLowerCase();
  return (
    <fieldset className="council-vote__counter" data-kind={kind} aria-label={label}>
      <span className="council-vote__label" aria-hidden="true">
        {kind === 'approve' ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
        {label}
      </span>
      <button
        type="button"
        aria-label={`Um voto a menos para ${verb}`}
        disabled={value === 0}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label={`Um voto a mais para ${verb}`}
        disabled={value === 99}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} />
      </button>
    </fieldset>
  );
}

/** What the Conselho records for the student on top, with the meeting open: the votes for and
 * against, which decide by majority, and the reasons that take their place. A tie decides
 * nothing. A reason pressed again, or clearing, takes away what was recorded. */
function CouncilVoteV3({
  student,
  votes,
  busy,
  onVote,
  onReason,
}: Readonly<{
  student: RelationalCouncilStudentV3;
  votes: { readonly approve: number; readonly reject: number };
  busy: boolean;
  onVote: (approve: number, reject: number) => void;
  onReason: (reason: CouncilReasonV3) => void;
}>) {
  const deliberated = relationalCouncilVotableV3(student);
  const code = student.decision?.code ?? null;
  const blankRecovery = student.eligibility.code === 'recovery-pending' || code === 4 || code === 5;
  const reasons = REASONS_V3.filter(([reason]) =>
    reason === 'absence' ? deliberated : blankRecovery,
  );
  if (!reasons.length) return null;
  const recorded = code !== null || votes.approve + votes.reject > 0;
  return (
    <fieldset className="council-vote" aria-label="Voto do Conselho">
      {deliberated ? (
        <div className="council-vote__counts">
          <VoteCounterV3
            kind="approve"
            label="Aprovar"
            value={votes.approve}
            onChange={(value) => onVote(value, votes.reject)}
          />
          <VoteCounterV3
            kind="reject"
            label="Reprovar"
            value={votes.reject}
            onChange={(value) => onVote(votes.approve, value)}
          />
        </div>
      ) : null}
      {votes.approve > 0 && votes.approve === votes.reject ? (
        <p className="council-vote__tie">Empate</p>
      ) : null}
      <div className="council-vote__reasons">
        {reasons.map(([reason, label, value]) => (
          <button
            key={reason}
            type="button"
            aria-pressed={code === value}
            disabled={busy}
            onClick={() => onReason(code === value ? null : reason)}
          >
            {label}
          </button>
        ))}
        {recorded ? (
          <button
            type="button"
            className="council-vote__clear"
            disabled={busy}
            onClick={() => onReason(null)}
          >
            <Eraser size={14} aria-hidden="true" />
            Limpar votação
          </button>
        ) : null}
      </div>
    </fieldset>
  );
}

/** The mark beside the year's end, so that the colour is never the only difference. */
const SEAL_MARK_V3 = { success: Check, danger: X, warning: Clock3 } as const;

/** What a student's card shows: the photo, the year's end and the report card. */
function StudentCardV3({
  student,
  year,
  className,
}: Readonly<{ student: RelationalCouncilStudentV3; year: number; className: string }>) {
  const { situation, tone, reason } = situationV3(student);
  const Mark = SEAL_MARK_V3[tone];
  return (
    <>
      <header className="council-card__header">
        <LinkedStudentPhotoAvatarV1
          decorative
          size="lg"
          loading="eager"
          className="pa-student-avatar council-card__photo"
          fallbackTone={student.id % 6}
          subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
        />
        <div className="council-card__name">
          <h3 className="break-words text-base font-bold tracking-tight sm:text-lg">
            {student.name}
          </h3>
          <p className="text-sm text-muted">{className}</p>
        </div>
        {/* The year's end as a seal and, under it, why. */}
        <p className="council-card__status">
          <strong>
            <Mark size={15} strokeWidth={2.5} aria-hidden="true" />
            {situation}
          </strong>
          {reason ? <span>{reason}</span> : null}
        </p>
      </header>
      <StudentReportV3 student={student} />
    </>
  );
}

/** The outcome a vote just gave the card on screen, so that its colour comes in with a motion,
 * and the one it had, so that a colour that goes fades out; none for a card shown already
 * decided. */
function useOutcomeChangeV3(outcome: string | undefined) {
  const [shown, setShown] = useState(outcome);
  const [change, setChange] = useState<{ to: string; from: string | undefined }>();
  if (shown !== outcome) {
    setShown(outcome);
    setChange({ to: outcome ?? 'none', from: shown });
  }
  return change;
}

/** The card of the student under discussion, in the colour of what the Conselho decided. */
function TopCardV3({
  student,
  year,
  className,
}: Readonly<{ student: RelationalCouncilStudentV3; year: number; className: string }>) {
  const outcome = outcomeV3(student);
  const change = useOutcomeChangeV3(outcome);
  return (
    <article
      className="council-card"
      data-tone={situationV3(student).tone}
      data-outcome={outcome}
      data-outcome-change={change?.to}
      data-outcome-was={change?.to === 'none' ? change.from : undefined}
      data-student-id={student.id}
      aria-label={student.name}
    >
      <StudentCardV3 student={student} year={year} className={className} />
    </article>
  );
}

/** The student under discussion as a card on a stage, with the student before it behind at the
 * left and the one after it at the right. Under it, a dot for each student of the queue shows
 * where the Conselho is. */
function StudentDeckV3({
  queue,
  position,
  year,
  className,
  onSelect,
  children,
}: Readonly<{
  queue: readonly RelationalCouncilStudentV3[];
  position: number;
  year: number;
  className: string;
  onSelect: (studentId: number) => void;
  /** What the Conselho records for the student, under the card. */
  children?: ReactNode;
}>) {
  const student = queue[position];
  if (!student) return null;
  const before = queue[position - 1];
  const after = queue[position + 1];
  return (
    <div className="council-stage">
      <div className="council-deck">
        {before ? (
          <div className="council-deck__behind" data-side="before" aria-hidden="true" />
        ) : null}
        {after ? (
          <div className="council-deck__behind" data-side="after" aria-hidden="true" />
        ) : null}
        <TopCardV3 key={student.id} student={student} year={year} className={className} />
      </div>
      {children}
      {queue.length > 1 ? (
        // A shortcut for the mouse; by keyboard and by voice the queue does it.
        <div className="council-pager" aria-hidden="true">
          {queue.map((student, index) => (
            <button
              key={student.id}
              type="button"
              tabIndex={-1}
              data-kind={queueKindV3(student)}
              data-current={index === position || undefined}
              onClick={() => onSelect(student.id)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The reads in progress, the last failure and a stale live read. */
function CouncilStatusV3({
  busy,
  failure,
  stale,
}: Readonly<{
  busy: { classes: boolean; workspace: boolean };
  failure: RelationalCouncilFailureV3 | null;
  stale: boolean;
}>) {
  return (
    // Empty, it stays in the page for the announcements but out of the flow: no row and no gap.
    <div className="empty:absolute" aria-live="polite">
      {busy.classes || busy.workspace ? (
        <p className="flex items-center gap-2 text-sm text-muted">
          <Spinner size="sm" />
          Carregando…
        </p>
      ) : null}
      {failure ? (
        <Alert status="warning">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Operação não concluída</Alert.Title>
            <Alert.Description>{FAILURE[failure]}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}
      <LiveReadNoticeV1 failed={stale} />
    </div>
  );
}

/** The meeting of the class: not started, open (concluded once every student it deliberates on
 * has a decision) or closed. Closed, it can open again at any time to go on voting or change a
 * vote. The button at the left, the state of the meeting at the right. */
function CouncilSessionV3({
  workspace,
  busy,
  onOpen,
  onClose,
  onReset,
}: Readonly<{
  workspace: RelationalCouncilWorkspaceV3;
  busy: boolean;
  onOpen: () => void;
  onClose: () => void;
  onReset: () => void;
}>) {
  const [asking, setAsking] = useState(false);
  const session = workspace.session.state;
  // Something to clear: a meeting started, or anything recorded for a student.
  const started =
    session !== 'not-opened' ||
    workspace.students.some((student) => student.decision !== null || student.votes !== null);
  const concluded = session === 'open' && workspace.summary.pending === 0;
  let state = 'Ainda não iniciada';
  let color: 'default' | 'accent' | 'success' = 'default';
  if (session === 'closed') state = 'Encerrada';
  else if (concluded) {
    state = 'Concluída';
    color = 'success';
  } else if (session === 'open') {
    state = 'Aberta';
    color = 'accent';
  }
  return (
    <fieldset className="council-session" aria-label="Reunião da turma">
      {session === 'open' ? (
        <Button variant="secondary" isDisabled={busy} onPress={onClose}>
          Fechar reunião
        </Button>
      ) : (
        <Button variant="primary" isDisabled={busy} onPress={onOpen}>
          {session === 'closed' ? 'Reabrir reunião' : 'Abrir reunião'}
        </Button>
      )}
      <span className="council-session__end">
        <AlertDialog.Backdrop isOpen={asking} onOpenChange={setAsking}>
          <AlertDialog.Container size="sm" placement="center">
            <AlertDialog.Dialog>
              <AlertDialog.Header>
                <AlertDialog.Heading>
                  Zerar o Conselho do {workspace.classGroup.label}?
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body>
                Os votos, as decisões e os motivos de todos os alunos da turma serão apagados, e a
                reunião volta a não iniciada. Não dá para desfazer.
              </AlertDialog.Body>
              <AlertDialog.Footer>
                <Button variant="secondary" onPress={() => setAsking(false)}>
                  Cancelar
                </Button>
                <Button
                  variant="danger"
                  onPress={() => {
                    setAsking(false);
                    onReset();
                  }}
                >
                  Zerar
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
        <Chip
          color={color}
          variant="soft"
          className="council-session__state"
          // Open and still deciding: a pulse goes out of it, as in a live broadcast.
          data-live={(session === 'open' && !concluded) || undefined}
        >
          <Chip.Label>{state}</Chip.Label>
        </Chip>
      </span>
      {/* On a line of its own, as wide as the one above: its name does not fit beside the
          meeting's button and state. */}
      {started ? (
        <Button
          variant="ghost"
          size="sm"
          className="council-session__reset"
          isDisabled={busy}
          onPress={() => setAsking(true)}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Zerar turma
        </Button>
      ) : null}
    </fieldset>
  );
}

/** The counts of the class and its meeting, over the queue. */
function CouncilSummaryV3({
  workspace,
  votable,
  busy,
  onOpen,
  onClose,
  onReset,
}: Readonly<{
  workspace: RelationalCouncilWorkspaceV3;
  votable: number;
  busy: boolean;
  onOpen: () => void;
  onClose: () => void;
  onReset: () => void;
}>) {
  const { total, pending, decided } = workspace.summary;
  return (
    <div className="council-summary">
      <fieldset className="council-kpi-group" aria-label="Resumo do Conselho">
        <Metric icon={<Users size={15} />} label={total === 1 ? 'aluno' : 'alunos'} value={total} />
        <Metric
          icon={<Scale size={15} />}
          // Who is deliberated on, so that it is always the sum of the two counts beside it.
          label={votable === 1 ? 'elegível' : 'elegíveis'}
          value={votable}
        />
        <Metric icon={<Clock3 size={15} />} label="a deliberar" value={pending} tone="warning" />
        <Metric
          icon={<CheckCircle2 size={15} />}
          label={decided === 1 ? 'decidido' : 'decididos'}
          value={decided}
          tone="success"
        />
      </fieldset>
      {votable ? (
        <CouncilSessionV3
          workspace={workspace}
          busy={busy}
          onOpen={onOpen}
          onClose={onClose}
          onReset={onReset}
        />
      ) : null}
    </div>
  );
}

/** One group of the queue: its title, how many it has and a card for each student. */
function QueueColumnV3({
  kind,
  title,
  dot,
  students,
  year,
  selectedId,
  onSelect,
  children,
}: Readonly<{
  kind: ReturnType<typeof queueKindV3>;
  title: string;
  dot: string;
  students: readonly RelationalCouncilStudentV3[];
  year: number;
  selectedId: number | undefined;
  onSelect: (studentId: number) => void;
  children?: ReactNode;
}>) {
  return (
    <section className="council-board__column">
      <header>
        <span className={`size-2 rounded-full ${dot}`} />
        <strong>{title}</strong>
        {/* A student just decided stays in its place until the class is read again: the count is
            of the ones that still are what the group says. */}
        <span>{students.filter((student) => queueKindV3(student) === kind).length}</span>
      </header>
      <div className="council-board__cards">
        {students.map((student) => (
          <QueueCard
            key={student.id}
            student={student}
            year={year}
            selected={selectedId === student.id}
            onSelect={() => onSelect(student.id)}
          />
        ))}
        {children}
      </div>
    </section>
  );
}

/** The queue, one group under the other: who is still to be discussed, who already has a
 * decision and who is there only for the Conselho to take notice of. */
function CouncilBoardV3({
  pending,
  decided,
  informed,
  ...column
}: Readonly<{
  pending: readonly RelationalCouncilStudentV3[];
  decided: readonly RelationalCouncilStudentV3[];
  informed: readonly RelationalCouncilStudentV3[];
  year: number;
  selectedId: number | undefined;
  onSelect: (studentId: number) => void;
}>) {
  return (
    <fieldset className="council-board" aria-label="Fila do Conselho">
      {pending.length + decided.length ? (
        <QueueColumnV3
          kind="pending"
          title="A deliberar"
          dot="bg-warning"
          students={pending}
          {...column}
        >
          {pending.some((student) => queueKindV3(student) === 'pending') ? null : (
            <p className="council-board__empty">
              <Check size={16} />
              Fila concluída
            </p>
          )}
        </QueueColumnV3>
      ) : null}
      {decided.length ? (
        <QueueColumnV3
          kind="decided"
          title="Decididos"
          dot="bg-success"
          students={decided}
          {...column}
        />
      ) : null}
      {informed.length ? (
        <QueueColumnV3
          kind="informed"
          title="Para conhecimento"
          dot="bg-muted"
          students={informed}
          {...column}
        />
      ) : null}
    </fieldset>
  );
}

/** Another student: the card on top slides out to one side and the new one comes in from the
 * other, the way the queue goes (the browser's view transition; at once without it). */
function slideV3(forward: boolean, apply: () => void) {
  document.documentElement.dataset.councilStep = forward ? 'next' : 'previous';
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
    apply();
  else document.startViewTransition(() => flushSync(apply));
}

/** The queue of a class: who is still to be discussed, who already has a decision, and who is
 * there only for the Conselho to take notice of. It keeps, for the class on screen, the groups it
 * had when the class was read: a student just decided stays where it is, in its colour, and goes
 * to its group when the class is read again (a reload, or another class chosen). */
function useCouncilQueueV3(workspace: RelationalCouncilWorkspaceV3 | null) {
  const students = workspace?.students ?? [];
  const classId = workspace?.classGroup.id ?? null;
  const [order, setOrder] = useState<{
    classId: number;
    kinds: ReadonlyMap<number, ReturnType<typeof queueKindV3>>;
  } | null>(null);
  if (classId !== null && order?.classId !== classId)
    setOrder({
      classId,
      kinds: new Map(students.map((student) => [student.id, queueKindV3(student)])),
    });
  const kinds = order?.classId === classId ? order?.kinds : undefined;
  const kindOf = (student: RelationalCouncilStudentV3) =>
    kinds?.get(student.id) ?? queueKindV3(student);
  const pending = students.filter((student) => kindOf(student) === 'pending');
  const decided = students.filter((student) => kindOf(student) === 'decided');
  const informed = students.filter((student) => kindOf(student) === 'informed');
  return { pending, decided, informed, queue: [...pending, ...decided, ...informed] };
}

/** The width of the queue's scrollbar, for the CSS to keep the students at the card's edge. */
function trackScrollbarV3(node: HTMLDivElement | null) {
  if (!node) return;
  const measure = () =>
    node.style.setProperty('--council-queue-scrollbar', `${node.offsetWidth - node.clientWidth}px`);
  const observer = new ResizeObserver(measure);
  observer.observe(node);
  return () => observer.disconnect();
}

/** Where the page's windows open: inside the page while it is in full screen. */
const fullscreenContainerV3 = () =>
  (document.fullscreenElement as HTMLElement | null) ?? document.body;

type CouncilStateV3 = ReturnType<typeof useRelationalCouncilV3>;
type CouncilLiveStateV1 = ReturnType<typeof useCouncilLiveV1>;

/** The classes, the meeting's summary, the room of the phones and the queue. */
function CouncilSideV3({
  state,
  live,
  board,
  selectedId,
  votable,
  onChoose,
  ballot,
}: Readonly<{
  state: CouncilStateV3;
  live: CouncilLiveStateV1;
  board: ReturnType<typeof useCouncilQueueV3>;
  selectedId: number | undefined;
  votable: number;
  onChoose: (studentId: number) => void;
  ballot: ReturnType<typeof useLiveCouncilBridgeV1>;
}>) {
  const workspace = state.workspace;
  const room = live.room;
  return (
    <aside className="council-side min-w-0">
      {state.classes.length ? (
        <CouncilClassesV3
          classes={state.classes}
          selectedId={state.classId}
          disabled={state.busy.command}
          onSelect={(id) => void state.selectClass(id)}
        />
      ) : null}
      {workspace ? (
        <>
          <CouncilSummaryV3
            workspace={workspace}
            votable={votable}
            busy={state.busy.command}
            onOpen={() => void state.openSession()}
            onClose={() => void state.closeSession()}
            onReset={() => {
              const at = { year: workspace.context.year, classId: workspace.classGroup.id };
              // The room first: a vote arriving meanwhile cannot bring the class's votes back.
              void ballot.clear(at).then((go) => go && state.resetSession());
            }}
          />
          {room?.phase === 'running' ? <CouncilLivePanelV1 room={room} live={live} /> : null}
          {!room && votable ? <CouncilLiveStartV1 live={live} /> : null}
          <div className="council-queue" ref={trackScrollbarV3}>
            <CouncilBoardV3
              pending={board.pending}
              decided={board.decided}
              informed={board.informed}
              year={workspace.context.year}
              selectedId={selectedId}
              onSelect={onChoose}
            />
          </div>
        </>
      ) : null}
    </aside>
  );
}

/** Nothing to show yet: no class chosen, or none with students. */
function CouncilEmptyV3({ hasClasses }: Readonly<{ hasClasses: boolean }>) {
  return (
    <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-separator bg-surface-secondary/40 p-8 text-center">
      <div>
        <Scale
          size={72}
          strokeWidth={1.3}
          className="council-empty__scale mx-auto mb-4 text-muted"
        />
        <strong className="text-lg">
          {hasClasses
            ? 'Escolha uma turma para abrir a pauta'
            : 'Nenhuma turma com alunos para o Conselho'}
        </strong>
      </div>
    </div>
  );
}

const NO_VOTES_V3 = { approve: 0, reject: 0 };

/** The student on screen: the deck, the vote on the phones and the counts. */
function CouncilStudentV3({
  state,
  live,
  workspace,
  selected,
  queue,
  position,
  votes,
  ballot,
  onChoose,
}: Readonly<{
  state: CouncilStateV3;
  live: CouncilLiveStateV1;
  workspace: NonNullable<CouncilStateV3['workspace']>;
  selected: RelationalCouncilStudentV3;
  queue: readonly RelationalCouncilStudentV3[];
  position: number;
  votes: { readonly approve: number; readonly reject: number };
  ballot: ReturnType<typeof useLiveCouncilBridgeV1>;
  onChoose: (studentId: number) => void;
}>) {
  const room = live.room;
  const councilOpen = workspace.session.state === 'open';
  return (
    <div className="council-layout__student min-w-0">
      <StudentDeckV3
        queue={queue}
        position={position}
        year={workspace.context.year}
        className={workspace.classGroup.name}
        onSelect={onChoose}
      >
        {room?.phase === 'running' && room.card?.studentId === selected.id ? (
          <CouncilLiveBallotV1 room={room} busy={live.busy} onReveal={ballot.reveal} />
        ) : null}
        {councilOpen ? (
          <CouncilVoteV3
            key={selected.id}
            student={selected}
            votes={votes}
            busy={state.busy.command}
            onVote={(approve, reject) => ballot.hand(selected.id, approve, reject)}
            onReason={(reason) => {
              const at = { year: workspace.context.year, classId: workspace.classGroup.id };
              // A reason replaces the votes: the room stops recording them before it is written.
              // Clearing goes to the room first, so a vote arriving meanwhile brings nothing back.
              if (reason !== null) {
                ballot.hold(at, selected.id, true);
                void state.setReason(selected.id, reason);
              } else
                void ballot
                  .clear(at, selected.id)
                  .then((go) => go && state.setReason(selected.id, null));
            }}
          />
        ) : null}
      </StudentDeckV3>
    </div>
  );
}

export function RelationalCouncilPageV3() {
  const state = useRelationalCouncilV3();
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const workspace = state.workspace;
  // Who the Conselho deliberates on: the eligible students and the ones with a recovery still to
  // be recorded.
  const votable = (workspace?.students ?? []).filter(relationalCouncilVotableV3);
  // The pile follows the queue.
  const board = useCouncilQueueV3(workspace);
  const queue = board.queue;
  const live = useCouncilLiveV1();
  const room = live.room;
  // Before a student is chosen, the one the phones follow (a reload in the middle of the meeting
  // keeps them where they were), or the first of the queue.
  const onPhones =
    room?.card?.classId === workspace?.classGroup.id ? room?.card?.studentId : undefined;
  const selected =
    queue.find((student) => student.id === selectedStudentId) ??
    queue.find((student) => student.id === onPhones) ??
    queue[0] ??
    null;
  const position = Math.max(
    queue.findIndex((student) => student.id === selected?.id),
    0,
  );
  const votes = (selected && (state.voteDrafts.get(selected.id) ?? selected.votes)) || NO_VOTES_V3;
  const ballot = useLiveCouncilBridgeV1({
    live,
    workspace,
    student: selected,
    situation: selected ? situationV3(selected).situation : '',
    votable: liveVotableV3(workspace, selected),
    votes,
    onVote: state.vote,
  });
  // The votes are recorded as they come: another student or class asks nothing, and a class left
  // unfinished blinks among the others.
  const choose = (studentId: number) => {
    const to = queue.findIndex((student) => student.id === studentId);
    if (to >= 0 && to !== position) slideV3(to > position, () => setSelectedStudentId(studentId));
  };
  // The room's code on the screen: before the meeting starts, or again for someone arriving late.
  const codeOnScreen = room !== null && (room.phase === 'lobby' || live.showingCode);
  // Starting with the people in the room opens the class's meeting too, a closed one included.
  const startRoom = () =>
    void live.send({ operation: 'start' }).then((started) => {
      if (started?.phase === 'running' && workspace?.session.state === 'closed')
        void state.openSession();
    });
  // While the phones follow the meeting, a class not started yet starts once it is on screen (or
  // once the meeting starts), so the vote opens on its students without a click. Only then: a
  // class cleared with Zerar stays as it is.
  const classKey = workspace ? `${workspace.context.year}:${workspace.classGroup.id}` : null;
  const notStarted = workspace?.session.state === 'not-opened' && votable.length > 0;
  useEffect(() => {
    if (room?.phase === 'running' && notStarted) void state.openSession();
    // Only another class or the meeting starting: not the class's own state changing.
  }, [room?.phase, classKey]);
  const idle = !state.busy.workspace && !state.busy.classes && !state.failure;
  useEffect(() => {
    if (!workspace) {
      setSelectedStudentId(null);
      return;
    }
    // Not chosen yet: the student the phones follow, or the first (see `selected`).
    setSelectedStudentId((current) =>
      queue.some((student) => student.id === current) ? current : null,
    );
  }, [workspace?.classGroup.id]);

  return (
    // In full screen only the page is shown: its windows open inside it, or they would wait
    // behind until the full screen ends.
    <PortalProviderV3 getContainer={fullscreenContainerV3}>
      <section aria-labelledby="council-heading" className="council-page min-w-0">
        <h2 id="council-heading" className="sr-only">
          Conselho de Classe
        </h2>
        <div className="council-layout">
          {state.classes.length || workspace ? (
            <CouncilSideV3
              state={state}
              live={live}
              board={board}
              selectedId={selected?.id}
              votable={votable.length}
              onChoose={choose}
              ballot={ballot}
            />
          ) : null}
          <div className="council-main">
            {state.failure ? (
              <Button
                variant="secondary"
                className="justify-self-start"
                isDisabled={state.busy.classes || state.busy.workspace || state.busy.command}
                onPress={() => void state.retry()}
              >
                <RefreshCw size={16} />
                Tentar novamente
              </Button>
            ) : null}
            <CouncilStatusV3 busy={state.busy} failure={state.failure} stale={state.stale} />
            {!workspace && idle ? <CouncilEmptyV3 hasClasses={state.classes.length > 0} /> : null}
            {room && codeOnScreen ? (
              <CouncilLiveCodeV1 room={room} live={live} onStart={startRoom} />
            ) : null}
            {workspace && selected && !codeOnScreen ? (
              <CouncilStudentV3
                state={state}
                live={live}
                workspace={workspace}
                selected={selected}
                queue={queue}
                position={position}
                votes={votes}
                ballot={ballot}
                onChoose={choose}
              />
            ) : null}
          </div>
        </div>
      </section>
    </PortalProviderV3>
  );
}
