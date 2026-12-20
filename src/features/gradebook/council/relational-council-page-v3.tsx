import './council-v3.css';
import { useEffect, useRef, useState, type ReactNode, type SVGProps } from 'react';
import { UNSAFE_PortalProvider as PortalProviderV3 } from 'react-aria/PortalProvider';
import { Alert, Button, Modal, Skeleton } from '@heroui/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  CircleAlert,
  Clock3,
  Eraser,
  Eye,
  Gavel,
  RefreshCw,
  Scale,
  Users,
  Vote,
  X,
} from 'lucide-react';
import type {
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../../../shared/gradebook-contracts/council/council-live-v1';
import { ClassButtonsV1 } from '../shared/class-buttons-v1';
import {
  relationalCouncilBlankRecoveryV3,
  relationalCouncilRecordedV3,
  relationalCouncilVotableV3,
  type RelationalCouncilFailureV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilTallyV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { SchoolCoinV1 } from '../../../shared/brand/school-coin-v1';
import { useLiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import { RoomSceneV1 } from '../../../council-live/phone/phone-room-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import {
  noticeSentenceV3,
  outcomeV3,
  queueKindV3,
  queueNamesV3,
  situationV3,
  StudentDeckV3,
} from './council-deck-v3';
import {
  beginVoteV1,
  CouncilLiveBallotV1,
  CouncilMeetingV1,
  RoomStateV1,
  roomPeopleV1,
  type BallotNoticeV1,
  type CouncilResetsV1,
} from './live/council-live-v1';
import { liveOutcomeV1, useLiveCouncilBridgeV1 } from './live/council-live-bridge-v1';
import { CouncilRecordV1 } from './live/council-record-v1';
import { FAILED_RESULTS_V3 } from './council-marks-v3';
import { useCouncilLiveV1 } from './live/use-council-live-v1';
import { useRelationalCouncilV3, type CouncilReasonV3 } from './use-relational-council-v3';
import { YearSummaryV1 } from '../shared/year-summary-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';

const FAILURE: Record<RelationalCouncilFailureV3, string> = {
  'invalid-request': 'A operação não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para operar o Conselho.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'O Conselho está temporariamente indisponível. Tente de novo em instantes.',
  'scope-too-large': 'Há turmas ou alunos demais para ler de uma vez.',
  // Never shown: a result of the live room that no longer stands is let go in silence.
  superseded: 'A operação não pôde ser concluída. Atualize a tela e tente de novo.',
};
/** One or many, in words: the counts of a class are read aloud. */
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

/** One count of the school; a dash while it is not known. */
function Metric({
  icon,
  label,
  value,
  tone = 'accent',
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: number | null;
  readonly tone?: 'accent' | 'success' | 'warning';
}) {
  return (
    <div className={`council-kpi council-kpi--${tone}`}>
      <span className="council-kpi__icon">{icon}</span>
      <div>
        <strong>{value ?? '—'}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

/** A student's place in the queue while another class is read: a circle and a bar for the name. */
function QueueSkeletonV3() {
  return (
    <div className="council-queue__student" aria-hidden="true">
      <Skeleton className="council-queue__photo" />
      <Skeleton className="council-queue__skeleton" />
    </div>
  );
}

/** An "i" alone: the circle is the mark's. */
function InformedV3(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" {...props}>
      <path d="M12 11v9M12 4v.01" />
    </svg>
  );
}

/** What the corner of a student's photo says: the Conselho's decision, or that the student is there
 * only for it to take notice of. */
const QUEUE_MARKS_V3 = { approved: Check, rejected: X, informed: InformedV3 } as const;

/** A student of the queue: the photo, grey until the Conselho decides, and the name under it. */
function QueueStudentV3({
  student,
  name,
  year,
  selected,
  onSelect,
}: {
  readonly student: RelationalCouncilStudentV3;
  /** What it is called here (see queueNamesV3). */
  readonly name: string | undefined;
  readonly year: number;
  readonly selected: boolean;
  readonly onSelect: () => void;
}) {
  const kind = queueKindV3(student);
  const mark = kind === 'informed' ? kind : outcomeV3(student);
  const Mark = mark && QUEUE_MARKS_V3[mark];
  return (
    <button
      type="button"
      className="council-queue__student"
      // The phones' card takes the photo from here (see screenPhotoV1).
      data-student-id={student.id}
      data-mark={mark}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${student.name}: ${kind === 'pending' ? 'A deliberar' : situationV3(student).situation}`}
    >
      <span className="council-queue__photo">
        <LinkedStudentPhotoAvatarV1
          decorative
          size="md"
          loading="lazy"
          className="pa-student-avatar"
          fallbackTone={student.id % 6}
          subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
        />
        {Mark ? <Mark strokeWidth={4} aria-hidden="true" /> : null}
      </span>
      <span className="council-queue__name">{name}</span>
    </button>
  );
}

/** The reasons the Conselho records in place of votes: absence for a student it deliberates on,
 * and, for a recovery the sheet left blank, missed (N/C). */
const REASONS_V3 = [
  ['absence', 'Reprovar por falta', 3],
  ['no-show', 'Reprovar por não comparecimento à prova', 4],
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

/** The room while it has not taken the student on screen yet: the same vote, with nobody having
 * voted, so the card under the student's keeps its place until the room answers. */
const waitingRoomV3 = (room: CouncilLiveRoomV1): CouncilLiveRoomV1 => ({
  ...room,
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

/** What stands in place of the vote for a student nobody votes on: why it is only for information,
 * or the reason recorded. */
function ballotNoticeV3(
  room: CouncilLiveRoomV1 | null,
  student: RelationalCouncilStudentV3,
): BallotNoticeV1 | null {
  if (liveVotableV3(room, student)) return null;
  const detail = noticeSentenceV3(student);
  return detail
    ? { title: 'Para conhecimento', detail }
    : { title: situationV3(student).situation };
}

/** The reasons the Conselho records in place of votes, and clearing, under the vote. A reason
 * pressed again, or clearing, takes away what was recorded. `tally` is the room's, while it has the
 * student. With none to record, only the place. */
function CouncilReasonsV3({
  student,
  tally,
  busy,
  onReason,
}: Readonly<{
  student: RelationalCouncilStudentV3;
  tally: RoomTallyV3 | null;
  busy: boolean;
  onReason: (reason: CouncilReasonV3) => void;
}>) {
  const deliberated = relationalCouncilVotableV3(student);
  const code = student.decision?.code ?? null;
  const blankRecovery = relationalCouncilBlankRecoveryV3(student);
  const reasons = REASONS_V3.filter(([reason]) =>
    reason === 'absence' ? deliberated : blankRecovery,
  );
  if (!reasons.length) return <div className="council-reasons" />;
  const recorded =
    code !== null ||
    (student.votes?.approve ?? 0) + (student.votes?.reject ?? 0) > 0 ||
    (tally !== null && tally.approve + tally.reject > 0);
  return (
    <fieldset className="council-reasons" aria-label="Decisão sem votos">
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
        <button type="button" disabled={busy} onClick={() => onReason(null)}>
          <Eraser size={14} aria-hidden="true" />
          Limpar votação
        </button>
      ) : null}
    </fieldset>
  );
}

/** The reads in progress and the last failure. `loading` only while nothing is
 * on screen: a class read in place of another shows placeholders instead, so nothing moves. */
function CouncilStatusV3({
  loading,
  failure,
}: Readonly<{
  loading: boolean;
  failure: RelationalCouncilFailureV3 | null;
}>) {
  return (
    // Empty, it stays in the page for the announcements but out of the flow: no row and no gap.
    <div className="empty:absolute" aria-live="polite">
      {loading ? (
        <p className="grid min-h-64 place-content-center justify-items-center gap-3 text-sm text-muted">
          <SchoolCoinV1 className="w-16" />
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
    </div>
  );
}

/** The counts of the whole school, under its classes: everyone before the Conselho, the ones it only
 * takes notice of included; who it decides on; and, of these, who is still to be decided and who
 * already is. Not known while a class could not be read: the sum would come short. */
function CouncilSummaryV3({
  tallies,
}: Readonly<{ tallies: readonly (RelationalCouncilTallyV3 | null)[] }>) {
  const read = tallies.filter((tally) => tally !== null);
  const sum = (count: (tally: RelationalCouncilTallyV3) => number) =>
    read.length === tallies.length ? read.reduce((all, tally) => all + count(tally), 0) : null;
  const decided = (tally: RelationalCouncilTallyV3) => tally.approved + tally.rejected;
  const votable = (tally: RelationalCouncilTallyV3) => tally.pending + decided(tally);
  const counts = {
    everyone: sum((tally) => votable(tally) + tally.forInformation),
    votable: sum(votable),
    pending: sum((tally) => tally.pending),
    decided: sum(decided),
  };
  return (
    <div className="council-summary">
      <fieldset className="council-kpi-group" aria-label="Totais da escola no Conselho">
        <Metric
          icon={<Users size={15} />}
          label={counts.everyone === 1 ? 'aluno' : 'alunos'}
          value={counts.everyone}
        />
        <Metric
          icon={<Scale size={15} />}
          label={counts.votable === 1 ? 'elegível' : 'elegíveis'}
          value={counts.votable}
        />
        <Metric
          icon={<Clock3 size={15} />}
          label="a deliberar"
          value={counts.pending}
          tone="warning"
        />
        <Metric
          icon={<CheckCircle2 size={15} />}
          label={counts.decided === 1 ? 'decidido' : 'decididos'}
          value={counts.decided}
          tone="success"
        />
      </fieldset>
    </div>
  );
}

/** The groups of the queue, each with its title and the mark of it. */
const QUEUE_GROUPS_V3 = {
  informed: { title: 'Para conhecimento', Mark: InformedV3 },
  pending: { title: 'A deliberar', Mark: Clock3 },
  decided: { title: 'Decididos', Mark: Check },
} as const;

/** One group of the queue: its title, how many it has and each student's photo; while another
 * class is read, a placeholder in place of each. */
function QueueColumnV3({
  kind,
  students,
  names,
  year,
  selectedId,
  loading,
  onSelect,
  children,
}: Readonly<{
  kind: ReturnType<typeof queueKindV3>;
  students: readonly RelationalCouncilStudentV3[];
  names: ReadonlyMap<number, string>;
  year: number;
  selectedId: number | undefined;
  loading: boolean;
  onSelect: (studentId: number) => void;
  children?: ReactNode;
}>) {
  const { title, Mark } = QUEUE_GROUPS_V3[kind];
  return (
    <section className="council-board__column" data-kind={kind}>
      <header>
        <Mark strokeWidth={3} aria-hidden="true" />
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
      <div className="council-board__students" data-loading={loading || undefined}>
        {students.map((student) =>
          loading ? (
            <QueueSkeletonV3 key={student.id} />
          ) : (
            <QueueStudentV3
              key={student.id}
              student={student}
              name={names.get(student.id)}
              year={year}
              selected={selectedId === student.id}
              onSelect={() => onSelect(student.id)}
            />
          ),
        )}
        {/* What is said under the students keeps its place while another class is read. */}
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
  ...rest
}: Readonly<{
  pending: readonly RelationalCouncilStudentV3[];
  decided: readonly RelationalCouncilStudentV3[];
  informed: readonly RelationalCouncilStudentV3[];
  year: number;
  selectedId: number | undefined;
  loading: boolean;
  onSelect: (studentId: number) => void;
}>) {
  // The same name in another group is the same name in the class.
  const column = { ...rest, names: queueNamesV3([...informed, ...pending, ...decided]) };
  return (
    <fieldset className="council-board" aria-label="Fila do Conselho" aria-busy={column.loading}>
      {informed.length ? <QueueColumnV3 kind="informed" students={informed} {...column} /> : null}
      {pending.length + decided.length ? (
        <QueueColumnV3 kind="pending" students={pending} {...column}>
          {pending.some((student) => queueKindV3(student) === 'pending') ? null : (
            <p className="council-board__empty">
              <Check size={16} />
              Fila concluída
            </p>
          )}
        </QueueColumnV3>
      ) : null}
      {decided.length ? <QueueColumnV3 kind="decided" students={decided} {...column} /> : null}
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

/** The queue goes along with the student on screen, who may come from the buttons beside the vote:
 * only the queue moves (or, in one column, the group's row), never the page. */
function useQueueFollowsV3(studentId: number | undefined, loading: boolean) {
  useEffect(() => {
    const student = document.querySelector(`.council-queue [data-student-id="${studentId}"]`);
    if (!student || loading) return;
    for (const box of ['.council-board__students', '.council-queue']) {
      const within = student.closest(box);
      if (!within) continue;
      const [at, seen] = [student.getBoundingClientRect(), within.getBoundingClientRect()];
      // The group's title stays over the top of the queue; the ring of the photo needs its room.
      const title = student.closest('section')?.firstElementChild?.clientHeight ?? 0;
      const room = 12;
      within.scrollLeft += Math.min(0, at.left - seen.left) + Math.max(0, at.right - seen.right);
      within.scrollTop +=
        Math.min(0, at.top - room - title - seen.top) + Math.max(0, at.bottom + room - seen.bottom);
    }
  }, [studentId, loading]);
}

/** Where the page's windows open: inside the page while it is in full screen. */
const fullscreenContainerV3 = () =>
  (document.fullscreenElement as HTMLElement | null) ?? document.body;

type CouncilStateV3 = ReturnType<typeof useRelationalCouncilV3>;
type CouncilLiveStateV1 = ReturnType<typeof useCouncilLiveV1>;
type CouncilBridgeV3 = ReturnType<typeof useLiveCouncilBridgeV1>;

/** Clearing the class on screen and the whole school, each only when it has something to clear: a
 * decision, votes or a reason recorded for a student, or votes the room has for one of its students
 * (cast, by the Centro or shown). A class's meeting opens by itself, so an open meeting alone is
 * nothing to clear. The room forgets first, so a vote arriving meanwhile cannot bring the votes
 * back. */
function resetsOfV3(
  state: CouncilStateV3,
  ballot: CouncilBridgeV3,
  room: CouncilLiveRoomV1 | null,
): CouncilResetsV1 | null {
  const { year, workspace } = state;
  if (year === null || !state.classes.length) return null;
  const classAt = workspace && { year, classId: workspace.classGroup.id };
  const inRoom = (classId?: number) =>
    (room?.card?.year === year &&
      (classId === undefined || room.card.classId === classId) &&
      room.tally.voted > 0) ||
    [...ballot.outcomes.keys(), ...ballot.touched].some((key) =>
      key.startsWith(classId === undefined ? `${year}:` : `${year}:${classId}:`),
    );
  const clearing = (at: Parameters<CouncilBridgeV3['clear']>[0], reset: () => Promise<boolean>) =>
    void ballot
      .clear(at)
      .then((go) => go && reset())
      .finally(() => ballot.settle(at));
  return {
    year,
    classLabel: workspace?.classGroup.label ?? '',
    busy: state.busy.command || state.loading,
    onClass:
      classAt && (relationalCouncilRecordedV3(workspace) || inRoom(classAt.classId))
        ? () => clearing(classAt, () => state.resetSession(classAt))
        : null,
    onSchool:
      state.classes.some((item) => item.recorded) || inRoom()
        ? () =>
            clearing({ year, classIds: state.classes.map((item) => item.id) }, state.resetSchool)
        : null,
  };
}

/** The classes, the school's counts, the meeting and the queue. */
function CouncilSideV3({
  state,
  live,
  board,
  selectedId,
  onChoose,
  ballot,
  onEnded,
  onCancelled,
  onShow,
  focusEye,
}: Readonly<{
  state: CouncilStateV3;
  live: CouncilLiveStateV1;
  board: ReturnType<typeof useCouncilQueueV3>;
  selectedId: number | undefined;
  onChoose: (studentId: number) => void;
  ballot: CouncilBridgeV3;
  onEnded: () => void;
  onCancelled: () => void;
  onShow: (shown: boolean, byEye: boolean) => void;
  focusEye: boolean;
}>) {
  const workspace = state.workspace;
  const resets = resetsOfV3(state, ballot, live.room);
  useQueueFollowsV3(selectedId, state.loading);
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
      {state.classes.length ? (
        <CouncilSummaryV3 tallies={state.classes.map((item) => item.tally)} />
      ) : null}
      {/* The meeting covers every class, and the way out of the full screen is in it: always
          there, whatever the class. */}
      <CouncilMeetingV1
        live={live}
        year={state.year}
        resets={resets}
        concluded={concluded}
        onEnded={onEnded}
        onCancelled={onCancelled}
        onShow={onShow}
        focusEye={focusEye}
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

/** A student decided before everyone in the meeting, as the closing screen lists it. */
type MeetingDecidedV3 = {
  readonly key: string;
  readonly year: number;
  readonly studentId: number;
  readonly classId: number;
  readonly classLabel: string;
  readonly name: string;
  readonly outcome: 'approved' | 'rejected';
};
type CouncilEndedV3 = {
  readonly year: number;
  /** Every class of the year: the whole school's result. */
  readonly classIds: readonly number[];
  readonly decided: readonly MeetingDecidedV3[];
  /** Everyone who came into the room during the meeting. */
  readonly people: number;
  readonly at: Date;
};
const END_AT_V3 = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: SCHOOL_TIME_ZONE_V1,
});

/** The Conselho over, as the phones end it: the seal, what this meeting decided (by class, each
 * student with the result shown), and how the year ended for the whole school, read now (the
 * decisions just recorded included). */
function CouncilEndV3({
  ended,
  onClose,
}: Readonly<{ ended: CouncilEndedV3; onClose: () => void }>) {
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="lg" placement="center" scroll="inside">
        <Modal.Dialog className="council-end" aria-labelledby="council-end-title">
          <Modal.Body className="council-end__body">
            <header className="council-end__head">
              <span className="council-end__seal" aria-hidden="true">
                <Check size={30} strokeWidth={2.6} />
              </span>
              <div className="min-w-0">
                <h2 id="council-end-title">Conselho encerrado</h2>
                <p>
                  {END_AT_V3.format(ended.at)} · {ended.people}{' '}
                  {ended.people === 1 ? 'participante' : 'participantes'}
                </p>
              </div>
              <Button variant="primary" className="ml-auto self-start" onPress={onClose}>
                Fechar
              </Button>
            </header>
            <div className="council-end__grid">
              {ended.decided.length ? (
                <section className="council-end__meeting" aria-labelledby="council-end-meeting">
                  <h3 id="council-end-meeting">
                    Nesta reunião{' '}
                    <span>
                      {ended.decided.length} {ended.decided.length === 1 ? 'aluno' : 'alunos'}
                    </span>
                  </h3>
                  <div className="council-end__groups">
                    {(['approved', 'rejected'] as const).map((outcome) => {
                      const rows = ended.decided.filter((item) => item.outcome === outcome);
                      const Mark = QUEUE_MARKS_V3[outcome];
                      const title = outcome === 'approved' ? 'Aprovados' : 'Reprovados';
                      return (
                        <section
                          key={outcome}
                          className="council-end__group"
                          data-mark={outcome}
                          aria-label={title}
                        >
                          <h4>
                            <Mark size={14} strokeWidth={3} aria-hidden="true" />
                            {title}
                            <span>{rows.length}</span>
                          </h4>
                          <ul>
                            {rows.map((item) => (
                              <li key={item.key}>
                                <span className="council-end__photo">
                                  <LinkedStudentPhotoAvatarV1
                                    decorative
                                    size="sm"
                                    loading="lazy"
                                    className="pa-student-avatar"
                                    fallbackTone={item.studentId % 6}
                                    subject={{
                                      source: 'gradebook',
                                      academicYear: item.year,
                                      studentIds: [item.studentId],
                                    }}
                                  />
                                  <Mark strokeWidth={4} aria-hidden="true" />
                                </span>
                                <span className="council-end__first" aria-hidden="true">
                                  {item.name.split(' ')[0]}
                                </span>
                                <span className="sr-only">{`${item.name}, ${item.classLabel}`}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      );
                    })}
                  </div>
                </section>
              ) : null}
              <YearSummaryV1
                heading="Resultado do ano"
                scope="Toda a escola"
                year={ended.year}
                classIds={ended.classIds}
                fresh
                icon={Gavel}
              />
            </div>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** What the closing screen tells of this meeting, kept from the room's start to its end: the
 * students decided before everyone, in the order decided, as the phones list them (a result shown
 * counts, shown again it keeps its place, one taken back or cleared goes), and everyone who came
 * into the room. */
function useMeetingRecordV3(room: CouncilLiveRoomV1 | null) {
  const record = useRef({
    decided: new Map<string, MeetingDecidedV3>(),
    people: new Set<string>(),
  });
  const cleared = useRef(0);
  const code = room?.code ?? null;
  useEffect(() => {
    if (code === null) return;
    record.current = { decided: new Map(), people: new Set() };
    cleared.current = 0;
  }, [code]);
  const participants = room?.participants;
  useEffect(() => {
    for (const person of participants ?? []) record.current.people.add(person.id);
  }, [participants]);
  // The clearings first, as the phones take them: a clearing seen with the student shown after it
  // does not take that student away.
  const clearing = room?.cleared ?? null;
  useEffect(() => {
    if (!clearing || clearing.n <= cleared.current) return;
    cleared.current = clearing.n;
    // A Map may lose the entry it is on while going through it.
    for (const item of record.current.decided.values())
      if (
        clearing.classId === null ||
        (item.classId === clearing.classId &&
          (clearing.studentId === null || item.studentId === clearing.studentId))
      )
        record.current.decided.delete(item.key);
  }, [clearing]);
  const card = room?.card ?? null;
  const outcome = room?.tally.revealed ? liveOutcomeV1(room.tally) : 'none';
  useEffect(() => {
    if (!card) return;
    const key = `${card.year}:${card.classId}:${card.studentId}`;
    if (outcome === 'none') {
      record.current.decided.delete(key);
      return;
    }
    const { year, studentId, classId, classLabel, name } = card;
    record.current.decided.set(key, { key, year, studentId, classId, classLabel, name, outcome });
  }, [card, outcome]);
  return record;
}

/** The room of the vote while no class is open: the teachers seated, with no names, on fixed chairs
 * of its three rows. */
const EMPTY_ROOM_PEOPLE_V3: CouncilLiveSeatV1['people'] = [
  0, 1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 18, 19, 21,
].map((chair, look) => ({ name: '', role: 'teacher', look, chair, me: false }));

/** Starting the vote and, beside it, the eye that shows the classes: two signs of the room drawn,
 * hung from the ceiling over the clock. `focusEye`: the eye just moved here, and the focus with
 * it. */
function RoomStartV3({
  live,
  year,
  onShow,
  focusEye,
}: Readonly<{
  live: CouncilLiveStateV1;
  year: number | null;
  onShow: (shown: boolean, byEye: boolean) => void;
  focusEye: boolean;
}>) {
  return (
    <div className="council-room-start">
      <button
        type="button"
        className="council-sign council-sign--marquee council-room-start__vote"
        disabled={live.busy}
        onClick={() => beginVoteV1(live, year, onShow)}
      >
        <span className="council-sign__lights" aria-hidden="true" />
        <Vote aria-hidden="true" />
        Abrir votação
      </button>
      <button
        type="button"
        className="council-sign council-sign--cream council-room-start__eye"
        // The column of the classes, with the focus in it, has just gone: the focus comes here.
        autoFocus={focusEye} // NOSONAR
        onClick={() => onShow(true, true)}
      >
        <Eye aria-hidden="true" />
        Ver alunos
      </button>
    </div>
  );
}

/** The classes beside the room and none chosen: what to do next, on a board hung where the signs
 * were (a board, not a button), its arrow pointing to the classes. */
function ChooseClassV3() {
  return (
    <div className="council-room-start">
      <p className="council-chalkboard">
        Escolha uma turma para abrir a pauta
        <ArrowRight aria-hidden="true" />
      </p>
    </div>
  );
}

/** No class on screen: the room drawn down to the foot of the page, with who is in the vote's room
 * (`room`; the teachers with no names while there is none), and in it the way to start the vote
 * (`start`, while the classes are hidden) or what to do next. `year`: the Conselho's,
 * shown while no room says its own. */
function CouncilEmptyV3({
  hasClasses,
  room,
  year,
  start,
}: Readonly<{
  hasClasses: boolean;
  room: CouncilLiveRoomV1 | null;
  year: number | null;
  start: ReactNode;
}>) {
  return (
    <div className="council-empty">
      <RoomSceneV1
        people={room ? roomPeopleV1(room.participants) : EMPTY_ROOM_PEOPLE_V3}
        year={room?.year ?? year}
        className="council-empty__room"
      >
        {hasClasses ? (start ?? <ChooseClassV3 />) : null}
      </RoomSceneV1>
      {hasClasses ? null : (
        <strong className="text-lg">Nenhuma turma com alunos para o Conselho</strong>
      )}
    </div>
  );
}

/** The student on screen: the deck and, while the meeting goes on, the vote and the reasons that take
 * its place. */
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
  /** Goes to the student at this place of the queue; none past its ends, nor while another class
   * is read. */
  const goTo = (place: number) => {
    const student = state.loading ? undefined : queue[place];
    return student ? () => onChoose(student.id) : null;
  };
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
        {/* While the room takes the student, the same card with nobody having voted yet. */}
        {running ? (
          <CouncilLiveBallotV1
            room={tally ? room : waitingRoomV3(room)}
            phones={live.phones}
            manual={live.manual}
            notice={ballotNoticeV3(room, selected)}
            steps={
              queue.length > 1 ? { previous: goTo(position - 1), next: goTo(position + 1) } : null
            }
            waiting={!tally}
            busy={live.busy}
            onReveal={ballot.reveal}
            onVote={(choice) => ballot.unknown(selected.id, choice)}
            onDrop={(choice) => ballot.dropUnknown(selected.id, choice)}
          >
            <CouncilRecordV1
              key={selected.id}
              name={selected.name}
              below={
                selected.components.filter((item) => FAILED_RESULTS_V3.has(item.result)).length
              }
              record={ballot.record}
            />
          </CouncilLiveBallotV1>
        ) : null}
        {running ? (
          <CouncilReasonsV3
            key={selected.id}
            student={selected}
            tally={tally}
            busy={state.busy.command || state.loading}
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
function useMeetingOpensClassV3(state: CouncilStateV3, live: CouncilLiveStateV1) {
  const workspace = state.workspace;
  // A screen that only follows the room shows no class to the phones, so it opens none.
  const meeting = live.room?.phase === 'running' && live.leads;
  const tried = useRef<RelationalCouncilWorkspaceV3 | null>(null);
  useEffect(() => {
    if (
      !meeting ||
      !workspace ||
      state.loading ||
      !workspace.students.some(relationalCouncilVotableV3) ||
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

/** The vote ended after going on: its summary (what the meeting decided and the whole school's
 * year), opened once the full screen has gone; the way to end it and to close the summary. */
function useCouncilEndV3(
  state: ReturnType<typeof useRelationalCouncilV3>,
  room: CouncilLiveRoomV1 | null,
) {
  const meeting = useMeetingRecordV3(room);
  const [ended, setEnded] = useState<CouncilEndedV3 | null>(null);
  // The wait for the full screen to go, dropped if the page goes first.
  const waiting = useRef<(() => void) | null>(null);
  useEffect(() => () => waiting.current?.(), []);
  const endMeeting = () => {
    if (state.year === null) return;
    const classIds = state.schoolClassIds.length
      ? state.schoolClassIds
      : state.classes.map((item) => item.id);
    if (!classIds.length) return;
    const summary = {
      year: state.year,
      classIds,
      decided: [...meeting.current.decided.values()],
      people: meeting.current.people.size,
      at: new Date(),
    };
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
  return [ended, endMeeting, () => setEnded(null)] as const;
}

export function RelationalCouncilPageV3() {
  const state = useRelationalCouncilV3();
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const workspace = state.workspace;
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
    schoolYear: state.year,
    classIds: state.classes.map((item) => item.id),
    workspace,
    student: selected,
    queue,
    situation: selected ? situationV3(selected).situation : '',
    notice: selected ? noticeSentenceV3(selected) : undefined,
    votable: liveVotableV3(room, selected),
    votes: selected?.votes ?? NO_VOTES_V3,
    onVote: state.vote,
    onOpen: (at) => state.openSession(at),
    onCleared: state.readCleared,
  });
  useMeetingOpensClassV3(state, live);
  useFollowRoomClassV3(state, live);
  // The vote ended after going on: what it decided and the whole school's year.
  const [ended, endMeeting, closeEnd] = useCouncilEndV3(state, room);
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
  // The classes read before show at once while they are read again (the room and the eye with
  // them); only with none known yet does the page say it is loading.
  const known = state.classes.length > 0;
  const idle = !state.busy.workspace && (!state.busy.classes || known) && !state.failure;
  // The classes, their counts and the meeting stay hidden until the vote starts or the eye shows
  // them; a class on screen (back from the history, or reopened after a reload) shows them too.
  // Once a room is open they stay after it, with its summary, until the eye hides them again.
  const [shown, setShown] = useState(false);
  const [focusEye, setFocusEye] = useState(false);
  const roomOpen = room !== null;
  useEffect(() => {
    if (roomOpen) setShown(true);
  }, [roomOpen]);
  // The eye's focus follows it once, to where it just went.
  useEffect(() => {
    if (focusEye) setFocusEye(false);
  }, [focusEye]);
  const show = (next: boolean, byEye: boolean) => {
    setFocusEye(byEye);
    setShown(next);
    if (!next && state.classId !== null) void state.selectClass(null);
  };
  const sideShown = shown || roomOpen || state.classId !== null;
  // Looked at without a vote (the eye) and left, for another tab of the Banco or by closing the
  // page: coming back starts at the first screen. With a room open everything stays as it is.
  const active = useLiveRefreshScopeV1();
  const leaves = useRef<() => void>(() => undefined);
  leaves.current = () => {
    if (!roomOpen && sideShown) show(false, false);
  };
  useEffect(() => {
    if (!active) leaves.current();
  }, [active]);
  useEffect(() => {
    const gone = () => leaves.current();
    window.addEventListener('pagehide', gone);
    return () => window.removeEventListener('pagehide', gone);
  }, []);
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
          {/* Once read and shown (see `sideShown`): the meeting and the way out of the full screen
              are in it, also when the classes could not be read. */}
          {sideShown ? (
            <CouncilSideV3
              state={state}
              live={live}
              board={board}
              selectedId={selected?.id}
              onChoose={choose}
              ballot={ballot}
              onEnded={endMeeting}
              onCancelled={() => show(false, true)}
              onShow={show}
              focusEye={focusEye}
            />
          ) : null}
          <div className="council-main">
            <RoomStateV1 room={room} live={live} />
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
              loading={!workspace && ((state.busy.classes && !known) || state.busy.workspace)}
              failure={state.failure}
            />
            {!workspace && idle ? (
              <CouncilEmptyV3
                hasClasses={state.classes.length > 0}
                room={room}
                year={state.year}
                start={
                  sideShown ? null : (
                    <RoomStartV3 live={live} year={state.year} onShow={show} focusEye={focusEye} />
                  )
                }
              />
            ) : null}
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
        <div className="council-stale" aria-live="polite">
          <LiveReadNoticeV1 failed={state.stale} />
        </div>
      </section>
      {ended ? <CouncilEndV3 ended={ended} onClose={closeEnd} /> : null}
    </PortalProviderV3>
  );
}
