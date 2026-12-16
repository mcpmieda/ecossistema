import './council-v3.css';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { UNSAFE_PortalProvider as PortalProviderV3 } from 'react-aria/PortalProvider';
import { Alert, Button, Modal, Skeleton, Spinner } from '@heroui/react';
import {
  Check,
  CheckCircle2,
  Circle,
  CircleAlert,
  Clock3,
  Eraser,
  Gavel,
  Plus,
  RefreshCw,
  Scale,
  Users,
  X,
} from 'lucide-react';
import type { CouncilLiveRoomV1 } from '../../../../shared/gradebook-contracts/council/council-live-v1';
import { ClassButtonsV1 } from '../shared/class-buttons-v1';
import {
  relationalCouncilBlankRecoveryV3,
  relationalCouncilVotableV3,
  type RelationalCouncilFailureV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilTallyV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import {
  noticeSentenceV3,
  outcomeV3,
  queueKindV3,
  situationV3,
  StudentDeckV3,
} from './council-deck-v3';
import { CouncilLiveBallotV1, CouncilMeetingV1 } from './live/council-live-v1';
import { liveOutcomeV1, useLiveCouncilBridgeV1 } from './live/council-live-bridge-v1';
import { useCouncilLiveV1 } from './live/use-council-live-v1';
import { useRelationalCouncilV3, type CouncilReasonV3 } from './use-relational-council-v3';
import { YearSummaryV1 } from '../shared/year-summary-v1';

const FAILURE: Record<RelationalCouncilFailureV3, string> = {
  'invalid-request': 'A operação não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para operar o Conselho.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'O Conselho está temporariamente indisponível. Tente de novo em instantes.',
  'scope-too-large': 'Há turmas ou alunos demais para ler de uma vez.',
};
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

/** A class whose Conselho was begun and left with students still to decide. */
const unfinishedV3 = (tally: RelationalCouncilTallyV3 | null) =>
  tally !== null && tally.pending > 0 && tally.approved + tally.rejected > 0;

/** One count of the class; while another class is read, a placeholder of its size. */
function Metric({
  icon,
  label,
  value,
  loading,
  tone = 'accent',
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: number;
  readonly loading: boolean;
  readonly tone?: 'accent' | 'success' | 'warning';
}) {
  return (
    <div className={`council-kpi council-kpi--${tone}`}>
      <span className="council-kpi__icon">{icon}</span>
      <div>
        {loading ? <Skeleton className="council-kpi__skeleton" /> : <strong>{value}</strong>}
        <span>{label}</span>
      </div>
    </div>
  );
}

/** A line of the queue while another class is read: as tall as a student's, with nothing in it. */
function QueueSkeletonV3() {
  return (
    <div className="council-queue-card" aria-hidden="true">
      <Skeleton className="council-queue-card__photo rounded-full" />
      <span className="min-w-0">
        <Skeleton className="council-queue-card__skeleton" />
        <Skeleton className="council-queue-card__detail council-queue-card__skeleton" />
      </span>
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
      // The phones' card takes the photo from here (see screenPhotoV1).
      data-student-id={student.id}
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

/** The reasons the Conselho records in place of votes: absence for a student it deliberates on,
 * and, for a recovery the sheet left blank, missed (N/C). */
const REASONS_V3 = [
  ['absence', 'Reprovado por falta', 3],
  ['no-show', 'Reprovado por não comparecimento', 4],
] as const;
/** The decisions a reason makes, not votes. */
const REASON_CODES_V3: ReadonlySet<number> = new Set(REASONS_V3.map(([, , code]) => code));
/** Whether the phones vote on the student now: the meeting going on, a student the Conselho
 * decides on, and no reason chosen (a reason replaces the votes). The class's own meeting opens by
 * itself, so the phones never wait for it. */
function liveVotableV3(room: CouncilLiveRoomV1 | null, student: RelationalCouncilStudentV3 | null) {
  return (
    room?.phase === 'running' &&
    student !== null &&
    relationalCouncilVotableV3(student) &&
    !REASON_CODES_V3.has(student.decision?.code ?? 0)
  );
}

type RoomTallyV3 = CouncilLiveRoomV1['tally'];
const NO_VOTES_V3 = { approve: 0, reject: 0 };

/** The room while it has not taken the student on screen (yet, or one it does not vote on): the
 * same vote, with nobody having voted, so the block under the card keeps its place. */
const waitingRoomV3 = (room: CouncilLiveRoomV1): CouncilLiveRoomV1 => ({
  ...room,
  ballot: 'open',
  participants: room.participants.map((person) => ({ ...person, voted: false })),
  tally: {
    ...room.tally,
    approve: 0,
    reject: 0,
    voted: 0,
    unknown: [],
    tiebreak: null,
    revealed: false,
  },
});

/** One count of votes, with its button to add a vote of the Centro. */
function VoteCounterV3({
  kind,
  label,
  value,
  disabled,
  onAdd,
}: Readonly<{
  kind: 'approve' | 'reject';
  label: string;
  value: number;
  disabled: boolean;
  onAdd: () => void;
}>) {
  return (
    <fieldset className="council-vote__counter" data-kind={kind} aria-label={label}>
      <span className="council-vote__label" aria-hidden="true">
        {kind === 'approve' ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
        {label}
      </span>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label={`Um voto a mais para ${label.toLowerCase()}`}
        disabled={disabled || value === 99}
        onClick={onAdd}
      >
        <Plus size={16} />
      </button>
    </fieldset>
  );
}

/** What the Conselho records for the student on top while the meeting goes on: the Centro's votes
 * (someone without a phone), before and after the result is shown, the result once shown; and the
 * reasons that take the place of votes. A tie decides nothing. A reason pressed again, or
 * clearing, takes away what was recorded. `tally` is the room's, while it has the student. */
function CouncilVoteV3({
  student,
  tally,
  busy,
  onVote,
  onReason,
}: Readonly<{
  student: RelationalCouncilStudentV3;
  tally: RoomTallyV3 | null;
  busy: boolean;
  onVote: (choice: 'approve' | 'reject') => void;
  onReason: (reason: CouncilReasonV3) => void;
}>) {
  const deliberated = relationalCouncilVotableV3(student);
  const code = student.decision?.code ?? null;
  const blankRecovery = relationalCouncilBlankRecoveryV3(student);
  const reasons = REASONS_V3.filter(([reason]) =>
    reason === 'absence' ? deliberated : blankRecovery,
  );
  // Nothing to record: only the place.
  if (!reasons.length) return <div className="council-vote" />;
  const revealed = tally?.revealed === true;
  // Before the result only the Centro's own votes; nobody sees the totals until it is shown.
  const own = (choice: 'approve' | 'reject') =>
    tally?.unknown.filter((vote) => vote.choice === choice).length ?? 0;
  const counts = revealed ? tally : { approve: own('approve'), reject: own('reject') };
  const recorded =
    code !== null ||
    (student.votes?.approve ?? 0) + (student.votes?.reject ?? 0) > 0 ||
    (tally !== null && tally.approve + tally.reject > 0);
  return (
    <fieldset className="council-vote" aria-label="Voto do Conselho">
      {deliberated ? (
        <div className="council-vote__counts">
          <VoteCounterV3
            kind="approve"
            label="Aprovar"
            value={counts.approve}
            disabled={tally === null}
            onAdd={() => onVote('approve')}
          />
          <VoteCounterV3
            kind="reject"
            label="Reprovar"
            value={counts.reject}
            disabled={tally === null}
            onAdd={() => onVote('reject')}
          />
        </div>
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

/** The reads in progress, the last failure and a stale live read. `loading` only while nothing is
 * on screen: a class read in place of another shows placeholders instead, so nothing moves. */
function CouncilStatusV3({
  loading,
  failure,
  stale,
}: Readonly<{
  loading: boolean;
  failure: RelationalCouncilFailureV3 | null;
  stale: boolean;
}>) {
  return (
    // Empty, it stays in the page for the announcements but out of the flow: no row and no gap.
    <div className="empty:absolute" aria-live="polite">
      {loading ? (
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

/** The counts of the class, over the meeting and the queue. */
function CouncilSummaryV3({
  workspace,
  votable,
  loading,
}: Readonly<{
  workspace: RelationalCouncilWorkspaceV3;
  votable: number;
  loading: boolean;
}>) {
  const { total, pending, decided } = workspace.summary;
  return (
    <div className="council-summary">
      <fieldset className="council-kpi-group" aria-label="Resumo do Conselho" aria-busy={loading}>
        <Metric
          icon={<Users size={15} />}
          label={total === 1 ? 'aluno' : 'alunos'}
          value={total}
          loading={loading}
        />
        <Metric
          icon={<Scale size={15} />}
          // Who is deliberated on, so that it is always the sum of the two counts beside it.
          label={votable === 1 ? 'elegível' : 'elegíveis'}
          value={votable}
          loading={loading}
        />
        <Metric
          icon={<Clock3 size={15} />}
          label="a deliberar"
          value={pending}
          loading={loading}
          tone="warning"
        />
        <Metric
          icon={<CheckCircle2 size={15} />}
          label={decided === 1 ? 'decidido' : 'decididos'}
          value={decided}
          loading={loading}
          tone="success"
        />
      </fieldset>
    </div>
  );
}

/** One group of the queue: its title, how many it has and a card for each student; while another
 * class is read, a placeholder in place of each. */
function QueueColumnV3({
  kind,
  title,
  dot,
  students,
  year,
  selectedId,
  loading,
  onSelect,
  children,
}: Readonly<{
  kind: ReturnType<typeof queueKindV3>;
  title: string;
  dot: string;
  students: readonly RelationalCouncilStudentV3[];
  year: number;
  selectedId: number | undefined;
  loading: boolean;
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
        <span>
          {loading ? (
            <Skeleton className="council-board__skeleton" />
          ) : (
            students.filter((student) => queueKindV3(student) === kind).length
          )}
        </span>
      </header>
      <div className="council-board__cards" data-loading={loading || undefined}>
        {students.map((student) =>
          loading ? (
            <QueueSkeletonV3 key={student.id} />
          ) : (
            <QueueCard
              key={student.id}
              student={student}
              year={year}
              selected={selectedId === student.id}
              onSelect={() => onSelect(student.id)}
            />
          ),
        )}
        {/* What is said under the cards keeps its place while another class is read. */}
        {children}
      </div>
    </section>
  );
}

/** The queue, one group under the other: first who is there only for the Conselho to take notice
 * of, then who is still to be discussed and who already has a decision. */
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
  loading: boolean;
  onSelect: (studentId: number) => void;
}>) {
  return (
    <fieldset className="council-board" aria-label="Fila do Conselho" aria-busy={column.loading}>
      {informed.length ? (
        <QueueColumnV3
          kind="informed"
          title="Para conhecimento"
          dot="bg-muted"
          students={informed}
          {...column}
        />
      ) : null}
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
    </fieldset>
  );
}

/** The queue of a class: who is there only for the Conselho to take notice of, who is still to be
 * discussed and who already has a decision. It keeps, for the class on screen, the groups it
 * had when the class was read: a student just decided stays where it is, in its colour, and goes
 * to its group when the class is read again (a reload, or another class chosen). A class shown at
 * once from what was kept takes its groups from its reading of now, when it arrives (`opened`). */
function useCouncilQueueV3(workspace: RelationalCouncilWorkspaceV3 | null, opened: number) {
  const students = workspace?.students ?? [];
  const classId = workspace?.classGroup.id ?? null;
  const [order, setOrder] = useState<{
    classId: number;
    opened: number;
    kinds: ReadonlyMap<number, ReturnType<typeof queueKindV3>>;
  } | null>(null);
  if (classId !== null && (order?.classId !== classId || order.opened !== opened))
    setOrder({
      classId,
      opened,
      kinds: new Map(students.map((student) => [student.id, queueKindV3(student)])),
    });
  const kinds = order?.classId === classId ? order?.kinds : undefined;
  const kindOf = (student: RelationalCouncilStudentV3) =>
    kinds?.get(student.id) ?? queueKindV3(student);
  const pending = students.filter((student) => kindOf(student) === 'pending');
  const decided = students.filter((student) => kindOf(student) === 'decided');
  const informed = students.filter((student) => kindOf(student) === 'informed');
  return { pending, decided, informed, queue: [...informed, ...pending, ...decided] };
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
type CouncilBridgeV3 = ReturnType<typeof useLiveCouncilBridgeV1>;

/** What clearing the class on screen needs, when it has something to clear: a decision, votes or
 * a reason recorded for a student, or votes the room has for one of its students (cast, by the
 * Centro or shown). The class's meeting opens by itself, so an open meeting alone is nothing to
 * clear. The room forgets first, so a vote arriving meanwhile cannot bring the class's votes
 * back. */
function resetOfV3(state: CouncilStateV3, ballot: CouncilBridgeV3, room: CouncilLiveRoomV1 | null) {
  const workspace = state.workspace;
  if (!workspace) return null;
  const at = { year: workspace.context.year, classId: workspace.classGroup.id };
  const inRoom =
    (room?.card?.year === at.year && room.card.classId === at.classId && room.tally.voted > 0) ||
    [...ballot.outcomes.keys(), ...ballot.touched].some((key) =>
      key.startsWith(`${at.year}:${at.classId}:`),
    );
  const recorded = workspace.students.some(
    (student) => student.decision !== null || student.votes !== null,
  );
  if (!recorded && !inRoom) return null;
  return {
    classLabel: workspace.classGroup.label,
    busy: state.busy.command || state.loading,
    onReset: () =>
      void ballot
        .clear(at)
        .then((go) => go && state.resetSession(at))
        .finally(() => ballot.settle(at)),
  };
}

/** The classes, their counts, the meeting and the queue. */
function CouncilSideV3({
  state,
  live,
  board,
  selectedId,
  votable,
  onChoose,
  ballot,
  onEnded,
}: Readonly<{
  state: CouncilStateV3;
  live: CouncilLiveStateV1;
  board: ReturnType<typeof useCouncilQueueV3>;
  selectedId: number | undefined;
  votable: number;
  onChoose: (studentId: number) => void;
  ballot: CouncilBridgeV3;
  onEnded: () => void;
}>) {
  const workspace = state.workspace;
  const reset = resetOfV3(state, ballot, live.room);
  // Every student of the class on screen voted: someone decided and no one left to decide.
  const kinds = state.loading
    ? []
    : (workspace?.students ?? []).map((student) => queueKindV3(student));
  const concluded = kinds.includes('decided') && !kinds.includes('pending');
  // Nothing before the page has read the classes (or failed to): a vote is never offered while it
  // is still loading. A room already open stays, with the way out of the full screen.
  if (!state.classes.length && !state.failure && !live.room) return null;
  return (
    <aside className="council-side min-w-0">
      {state.classes.length ? (
        <ClassButtonsV1
          label="Turmas do Conselho"
          classes={state.classes.map((item) => ({
            id: item.id,
            label: item.label,
            state: item.id !== state.classId && unfinishedV3(item.tally) ? 'unfinished' : undefined,
            extra: <ClassTallyV3 tally={item.tally} />,
          }))}
          selectedId={state.classId}
          disabled={state.busy.command}
          onSelect={(id) => {
            live.lead();
            void state.selectClass(id);
          }}
        />
      ) : null}
      {workspace ? (
        <CouncilSummaryV3 workspace={workspace} votable={votable} loading={state.loading} />
      ) : null}
      {/* The meeting covers every class, and the way out of the full screen is in it: always
          there, whatever the class. */}
      <CouncilMeetingV1
        live={live}
        year={state.year}
        reset={reset}
        concluded={concluded}
        onEnded={onEnded}
      />
      {workspace ? (
        <div className="council-queue" ref={trackScrollbarV3}>
          <CouncilBoardV3
            pending={board.pending}
            decided={board.decided}
            informed={board.informed}
            year={workspace.context.year}
            selectedId={selectedId}
            loading={state.loading}
            onSelect={onChoose}
          />
        </div>
      ) : null}
    </aside>
  );
}

type CouncilEndedV3 = {
  readonly year: number;
  readonly classes: readonly { readonly id: number; readonly label: string }[];
};

/** The Conselho over: how the year ended for the classes the vote went through, read now (the
 * decisions just recorded included). */
function CouncilEndV3({
  ended,
  onClose,
}: Readonly<{ ended: CouncilEndedV3; onClose: () => void }>) {
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="lg" placement="center" scroll="inside">
        <Modal.Dialog className="council-end" aria-label="Conselho encerrado">
          <Modal.Body className="council-end__body">
            <YearSummaryV1
              heading="Conselho encerrado"
              scope={ended.classes.map((item) => item.label).join(', ')}
              year={ended.year}
              classIds={ended.classes.map((item) => item.id)}
              fresh
              icon={Gavel}
            />
          </Modal.Body>
          <Modal.Footer className="council-end__foot">
            <Button variant="primary" onPress={onClose}>
              Fechar
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** The classes the vote went through, in the order of the classes: the class of each student the
 * phones were shown, kept from the room's start to its end. */
function useVotedClassesV3(room: CouncilLiveRoomV1 | null) {
  const voted = useRef(new Set<number>());
  const code = room?.code ?? null;
  const cardClass = room?.card?.classId ?? null;
  useEffect(() => {
    if (code !== null) voted.current = new Set();
  }, [code]);
  useEffect(() => {
    if (cardClass !== null) voted.current.add(cardClass);
  }, [cardClass]);
  return voted;
}

/** Nothing to show yet: no class chosen, or none with students. */
function CouncilEmptyV3({ hasClasses }: Readonly<{ hasClasses: boolean }>) {
  return (
    <div className="grid min-h-64 place-items-center p-8 text-center">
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

/** The student on screen: the deck and, while the meeting goes on, the vote on the phones and
 * the counts. */
function CouncilStudentV3({
  state,
  live,
  workspace,
  selected,
  queue,
  position,
  ballot,
  onChoose,
}: Readonly<{
  state: CouncilStateV3;
  live: CouncilLiveStateV1;
  workspace: NonNullable<CouncilStateV3['workspace']>;
  selected: RelationalCouncilStudentV3;
  queue: readonly RelationalCouncilStudentV3[];
  position: number;
  ballot: CouncilBridgeV3;
  onChoose: (studentId: number) => void;
}>) {
  const room = live.room;
  const running = room?.phase === 'running';
  const at = { year: workspace.context.year, classId: workspace.classGroup.id };
  // The room's vote on this student, once the room has it on its card.
  const tally =
    running &&
    room.ballot === 'open' &&
    room.card?.year === at.year &&
    room.card.classId === at.classId &&
    room.card.studentId === selected.id
      ? room.tally
      : null;
  // The results the room showed of this class's students: the pile keeps their colours before
  // the Conselho has them.
  const prefix = `${at.year}:${at.classId}:`;
  const liveOutcomes = new Map(
    [...ballot.outcomes]
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, outcome]) => [Number(key.slice(prefix.length)), outcome]),
  );
  return (
    <div className="council-layout__student min-w-0">
      <StudentDeckV3
        queue={queue}
        position={position}
        year={at.year}
        className={workspace.classGroup.name}
        classKey={`${at.year}:${at.classId}`}
        loading={state.loading}
        // While the room votes, the card's colour is the room's result (none before it is shown);
        // otherwise what the Conselho recorded.
        liveOutcome={tally ? liveOutcomeV1(tally) : undefined}
        liveOutcomes={liveOutcomes}
        onSelect={onChoose}
      >
        {/* While the room takes the student, the same block with nobody having voted yet. */}
        {running ? (
          <CouncilLiveBallotV1
            room={tally ? room : waitingRoomV3(room)}
            idle={!liveVotableV3(room, selected)}
            busy={live.busy || !tally}
            onReveal={tally ? ballot.reveal : () => undefined}
            onDrop={(n) => ballot.dropUnknown(selected.id, n)}
          />
        ) : null}
        {running ? (
          <CouncilVoteV3
            key={selected.id}
            student={selected}
            tally={tally}
            busy={state.busy.command || state.loading}
            onVote={(choice) => ballot.unknown(selected.id, choice)}
            onReason={(reason) => {
              // A reason replaces the votes: the room stops recording them before it is written.
              // Clearing goes to the room first, so a vote arriving meanwhile brings nothing back.
              // A reason that did not land lets the votes be recorded again.
              if (reason !== null) {
                ballot.hold(at, selected.id);
                void state
                  .setReason(selected.id, reason, at)
                  .then((done) => done || ballot.release(at, selected.id));
              } else
                void ballot
                  .clear(at, selected.id)
                  .then((go) => go && state.setReason(selected.id, null, at))
                  .finally(() => ballot.settle(at, selected.id));
            }}
          />
        ) : null}
      </StudentDeckV3>
    </div>
  );
}

/** While the meeting runs, the class on screen has its own meeting open: one that was never
 * opened, one closed, or one just cleared. Once per reading of the class, so a refused opening is
 * not tried in a loop; the next reading tries again. Not in the lobby: a meeting cancelled there
 * opens nothing. */
function useMeetingOpensClassV3(state: CouncilStateV3, live: CouncilLiveStateV1, votable: number) {
  const workspace = state.workspace;
  // A screen that only follows the room shows no class to the phones, so it opens none.
  const meeting = live.room?.phase === 'running' && live.leads;
  const tried = useRef<RelationalCouncilWorkspaceV3 | null>(null);
  useEffect(() => {
    if (
      !meeting ||
      !workspace ||
      state.loading ||
      !votable ||
      workspace.session.state === 'open' ||
      tried.current === workspace
    )
      return;
    tried.current = workspace;
    void state.openSession({ year: workspace.context.year, classId: workspace.classGroup.id });
  }, [meeting, workspace, state.loading]);
}

/** A screen that does not lead (see `leads` in use-council-live-v1.ts) shows the class the phones
 * are on, and in it their student. */
function useFollowRoomClassV3(state: CouncilStateV3, live: CouncilLiveStateV1) {
  const card = live.room?.phase === 'running' ? live.room.card : null;
  const to =
    !live.leads &&
    card &&
    card.year === state.year &&
    state.classes.some((item) => item.id === card.classId)
      ? card.classId
      : null;
  useEffect(() => {
    if (to !== null && to !== state.classId) void state.selectClass(to);
  }, [to, state.classId]);
}

export function RelationalCouncilPageV3() {
  const state = useRelationalCouncilV3();
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const workspace = state.workspace;
  // Who the Conselho deliberates on: the eligible students and the ones with a recovery still to
  // be recorded.
  const votable = (workspace?.students ?? []).filter(relationalCouncilVotableV3);
  // The pile follows the queue.
  const board = useCouncilQueueV3(workspace, state.opened);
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
  const ballot = useLiveCouncilBridgeV1({
    live,
    workspace,
    student: selected,
    queue,
    situation: selected ? situationV3(selected).situation : '',
    notice: selected ? noticeSentenceV3(selected) : undefined,
    votable: liveVotableV3(room, selected),
    votes: selected?.votes ?? NO_VOTES_V3,
    onVote: state.vote,
    onOpen: (at) => state.openSession(at),
  });
  useMeetingOpensClassV3(state, live, votable.length);
  useFollowRoomClassV3(state, live);
  // The vote ended after going on: its summary, of the classes it went through (or the one open).
  const voted = useVotedClassesV3(room);
  const [ended, setEnded] = useState<CouncilEndedV3 | null>(null);
  // The wait for the full screen to go, dropped if the page goes first.
  const waiting = useRef<(() => void) | null>(null);
  useEffect(() => () => waiting.current?.(), []);
  const endMeeting = () => {
    const ids = new Set(voted.current);
    if (!ids.size && workspace) ids.add(workspace.classGroup.id);
    if (!ids.size || state.year === null) return;
    const classes = state.classes
      .filter((item) => ids.has(item.id))
      .map((item) => ({ id: item.id, label: item.label }));
    if (!classes.length) return;
    const summary = { year: state.year, classes };
    // Opened once the full screen has gone (the page holds its windows while it is the screen, and
    // they would stay inside it); if the browser keeps it, inside it, where it is seen.
    if (!document.fullscreenElement) {
      setEnded(summary);
      return;
    }
    const stop = () => {
      window.clearTimeout(timer);
      document.removeEventListener('fullscreenchange', open);
      waiting.current = null;
    };
    const open = () => {
      stop();
      setEnded(summary);
    };
    const timer = window.setTimeout(open, 1000);
    document.addEventListener('fullscreenchange', open);
    waiting.current?.();
    waiting.current = stop;
  };
  // The results are recorded as they are shown: another student or class asks nothing, and a class
  // left unfinished blinks among the others.
  const choose = (studentId: number) => {
    const to = queue.findIndex((student) => student.id === studentId);
    if (to < 0) return;
    // The student on screen chosen again goes back to the phones (another screen showed its own).
    if (to === position && live.leads) ballot.take();
    live.lead();
    if (to !== position) setSelectedStudentId(studentId);
  };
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
          {/* Once read: the meeting and the way out of the full screen are in it, also when the
              classes could not be read. */}
          <CouncilSideV3
            state={state}
            live={live}
            board={board}
            selectedId={selected?.id}
            votable={votable.length}
            onChoose={choose}
            ballot={ballot}
            onEnded={endMeeting}
          />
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
            <CouncilStatusV3
              loading={!workspace && (state.busy.classes || state.busy.workspace)}
              failure={state.failure}
              stale={state.stale}
            />
            {!workspace && idle ? <CouncilEmptyV3 hasClasses={state.classes.length > 0} /> : null}
            {workspace && selected ? (
              <CouncilStudentV3
                state={state}
                live={live}
                workspace={workspace}
                selected={selected}
                queue={queue}
                position={position}
                ballot={ballot}
                onChoose={choose}
              />
            ) : null}
          </div>
        </div>
      </section>
      {ended ? <CouncilEndV3 ended={ended} onClose={() => setEnded(null)} /> : null}
    </PortalProviderV3>
  );
}
