import './council-v3.css';
import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Alert, Button, Chip, Spinner } from '@heroui/react';
import {
  Check,
  CheckCircle2,
  Circle,
  CircleAlert,
  Clock3,
  RefreshCw,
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
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { useRelationalCouncilV3, type CouncilClassViewV3 } from './use-relational-council-v3';

const FAILURE: Record<RelationalCouncilFailureV3, string> = {
  'invalid-request': 'A operação não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para operar o Conselho.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'O Conselho está temporariamente indisponível. Tente de novo em instantes.',
  'scope-too-large': 'Há turmas ou alunos demais para ler de uma vez.',
};
type CouncilComponentV3 = RelationalCouncilStudentV3['components'][number];
type CouncilGradeV3 = CouncilComponentV3['annual'];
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
/** The components whose column is tinted: not passed, or with the recovery still to come. */
const FAILED_RESULTS_V3: readonly CouncilComponentV3['result'][] = [
  'not-approved',
  'failed-no-show',
  'failed-repeat',
  'recovery-pending',
];
/** The report card always shows the decimal, as the school's does: 18,0. */
const REPORT_MARK_V3 = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 3,
});
const TERM_LABELS_V3 = ['1º tri.', '2º tri.', '3º tri.'] as const;

/** One or many, in words: the counts are read aloud and label the summary. */
const countedV3 = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const TALLY_KINDS = [
  ['approved', 'aprovado', 'aprovados', <Check key="approved" size={11} strokeWidth={3.5} />],
  ['rejected', 'reprovado', 'reprovados', <X key="rejected" size={11} strokeWidth={3.5} />],
  ['pending', 'pendente', 'pendentes', <Circle key="pending" size={7} fill="currentColor" />],
] as const;

/** Where the class stands, inside its button: a mark and a count for each outcome, no words.
 * Each outcome has its own shape, so the colour is never the only difference. */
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
      role="img"
      aria-label={shown.map(([kind, one, many]) => countedV3(tally[kind], one, many)).join(', ')}
    >
      {shown.map(([kind, , , mark]) => (
        <span key={kind} data-kind={kind} aria-hidden="true">
          {mark}
          {tally[kind]}
        </span>
      ))}
    </span>
  );
}

/** The classes of the Conselho, each one its own button. */
function CouncilClassesV3({
  classes,
  selectedId,
  disabled,
  onSelect,
}: Readonly<{
  classes: readonly CouncilClassViewV3[];
  selectedId: number | null;
  disabled: boolean;
  onSelect: (id: number) => void;
}>) {
  return (
    <div className="council-classes" role="group" aria-label="Turmas do Conselho">
      {classes.map((item) => (
        <button
          key={item.id}
          type="button"
          className="council-class"
          data-selected={item.id === selectedId || undefined}
          aria-pressed={item.id === selectedId}
          disabled={disabled}
          onClick={() => {
            if (item.id !== selectedId) onSelect(item.id);
          }}
        >
          {item.label}
          <ClassTallyV3 tally={item.tally} />
        </button>
      ))}
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  tone = 'accent',
}: {
  readonly icon: React.ReactNode;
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

/** A mark of the report card: its value, N/C or R/R, and nothing where there is no mark to show. */
function reportMarkV3(grade: CouncilGradeV3): string {
  if (grade.state === 'no-show') return 'N/C';
  if (grade.state === 'repeat-failure') return 'R/R';
  return grade.valueMilli === null ? '' : REPORT_MARK_V3.format(grade.valueMilli / 1000);
}
/** The year's total of a component: with the recovery once it is complete; until then, and
 * when the student did not take it, the total of the marks as they are. */
const finalGradeV3 = (component: CouncilComponentV3): CouncilGradeV3 =>
  component.recovery.state === 'complete' ? component.recovery : component.annual;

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
    FAILED_RESULTS_V3.includes(component.result) || undefined;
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
  if (student.decision && queueKindV3(student) === 'decided') {
    const [situation, tone] = SITUATION_V3[student.decision.code];
    return { situation, tone, reason: null, queue: null };
  }
  return noticeV3(student) ?? { situation: 'Reprovado', tone: 'danger', reason: null, queue: null };
}

/** What a student's card shows: the photo, the year's end and the report card. */
function StudentCardV3({
  student,
  year,
  className,
}: Readonly<{ student: RelationalCouncilStudentV3; year: number; className: string }>) {
  const { situation, reason } = situationV3(student);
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
          <strong>{situation}</strong>
          {reason ? <span>{reason}</span> : null}
        </p>
      </header>
      <StudentReportV3 student={student} />
    </>
  );
}

/** The student under discussion as a card on a stage, with the cards of the students before it
 * drawn behind at the left and of those after it at the right. Under it, a dot for each student
 * of the queue shows where the Conselho is. */
function StudentDeckV3({
  queue,
  position,
  year,
  className,
  onSelect,
}: Readonly<{
  queue: readonly RelationalCouncilStudentV3[];
  position: number;
  year: number;
  className: string;
  onSelect: (studentId: number) => void;
}>) {
  const student = queue[position];
  if (!student) return null;
  return (
    <div className="council-stage">
      <div
        className="council-deck"
        data-before={position > 0 || undefined}
        data-after={position < queue.length - 1 || undefined}
      >
        <article
          key={student.id}
          className="council-card"
          data-tone={situationV3(student).tone}
          aria-label={student.name}
        >
          <StudentCardV3 student={student} year={year} className={className} />
        </article>
      </div>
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

/** The meeting of the class: not started, open, or concluded once every student it deliberates
 * on has a decision. It opens once and is never closed. */
function CouncilSessionV3({
  workspace,
  busy,
  onOpen,
}: Readonly<{
  workspace: RelationalCouncilWorkspaceV3;
  busy: boolean;
  onOpen: () => void;
}>) {
  const opened = workspace.session.state === 'open';
  const concluded = opened && workspace.summary.pending === 0;
  let state = 'Ainda não iniciada';
  if (concluded) state = 'Concluída';
  else if (opened) state = 'Aberta';
  return (
    <div className="council-session" role="group" aria-label="Reunião da turma">
      <Chip color={concluded ? 'success' : opened ? 'accent' : 'default'} variant="soft">
        <Chip.Label>{state}</Chip.Label>
      </Chip>
      {opened ? null : (
        <Button variant="primary" className="ml-auto" isDisabled={busy} onPress={onOpen}>
          Abrir reunião
        </Button>
      )}
    </div>
  );
}

export function RelationalCouncilPageV3() {
  const state = useRelationalCouncilV3();
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const workspace = state.workspace;
  // Who the Conselho deliberates on: the eligible students and the ones with a recovery still to
  // be recorded.
  const votable = useMemo(
    () => workspace?.students.filter(relationalCouncilVotableV3) ?? [],
    [workspace],
  );
  const pending = votable.filter((student) => !student.decision);
  const decided = votable.filter((student) => student.decision);
  const informed = workspace?.students.filter(relationalCouncilInformedV3) ?? [];
  // The pile follows the queue: who is still to be discussed, who already has a decision, and
  // who is there only for the Conselho to take notice of.
  const queue = [...pending, ...decided, ...informed];
  const selected = queue.find((student) => student.id === selectedStudentId) ?? queue[0] ?? null;
  const position = Math.max(
    queue.findIndex((student) => student.id === selected?.id),
    0,
  );
  // Another student: the card on top slides out to one side and the new one comes in from the
  // other, the way the queue goes (the browser's view transition; at once without it).
  const choose = (studentId: number) => {
    const to = queue.findIndex((student) => student.id === studentId);
    if (to < 0 || to === position) return;
    const apply = () => setSelectedStudentId(studentId);
    document.documentElement.dataset.councilStep = to > position ? 'next' : 'previous';
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
      apply();
    else document.startViewTransition(() => flushSync(apply));
  };
  useEffect(() => {
    if (!workspace) {
      setSelectedStudentId(null);
      return;
    }
    setSelectedStudentId((current) =>
      queue.some((student) => student.id === current) ? current : (queue[0]?.id ?? null),
    );
  }, [workspace?.classGroup.id]);

  return (
    <section aria-labelledby="council-heading" className="grid min-w-0 gap-4">
      <h2 id="council-heading" className="sr-only">
        Conselho de Classe
      </h2>
      {state.classes.length ? (
        <CouncilClassesV3
          classes={state.classes}
          selectedId={state.classId}
          disabled={state.busy.command}
          onSelect={(id) => void state.selectClass(id)}
        />
      ) : null}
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
      {!workspace && !state.busy.workspace && !state.busy.classes && !state.failure ? (
        <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-separator bg-surface-secondary/40 p-8 text-center">
          <div>
            <Scale className="mx-auto mb-3 text-muted" />
            <strong className="text-sm">
              {state.classes.length
                ? 'Escolha uma turma para abrir a pauta'
                : 'Nenhuma turma com alunos para o Conselho'}
            </strong>
          </div>
        </div>
      ) : null}
      {workspace ? (
        <>
          <div className="council-layout">
            <aside className="council-side min-w-0">
              {/* The counts and the meeting, over the queue. */}
              <div className="council-summary">
                <div className="council-kpi-group" role="group" aria-label="Resumo do Conselho">
                  <Metric
                    icon={<Users size={15} />}
                    label={workspace.summary.total === 1 ? 'aluno' : 'alunos'}
                    value={workspace.summary.total}
                  />
                  <Metric
                    icon={<Scale size={15} />}
                    // Who is deliberated on, so that it is always the sum of the two counts beside it.
                    label={votable.length === 1 ? 'elegível' : 'elegíveis'}
                    value={votable.length}
                  />
                  <Metric
                    icon={<Clock3 size={15} />}
                    label="a deliberar"
                    value={workspace.summary.pending}
                    tone="warning"
                  />
                  <Metric
                    icon={<CheckCircle2 size={15} />}
                    label={workspace.summary.decided === 1 ? 'decidido' : 'decididos'}
                    value={workspace.summary.decided}
                    tone="success"
                  />
                </div>
                {votable.length ? (
                  <CouncilSessionV3
                    workspace={workspace}
                    busy={state.busy.command}
                    onOpen={() => void state.openSession()}
                  />
                ) : null}
              </div>
              <div className="council-board" role="group" aria-label="Fila do Conselho">
                {votable.length ? (
                  <section className="council-board__column">
                    <header>
                      <span className="size-2 rounded-full bg-warning" />
                      <strong>A deliberar</strong>
                      <span>{pending.length}</span>
                    </header>
                    <div className="council-board__cards">
                      {pending.map((student) => (
                        <QueueCard
                          key={student.id}
                          student={student}
                          year={workspace.context.year}
                          selected={selected?.id === student.id}
                          onSelect={() => choose(student.id)}
                        />
                      ))}
                      {!pending.length ? (
                        <p className="council-board__empty">
                          <Check size={16} />
                          Fila concluída
                        </p>
                      ) : null}
                    </div>
                  </section>
                ) : null}
                {decided.length ? (
                  <section className="council-board__column">
                    <header>
                      <span className="size-2 rounded-full bg-success" />
                      <strong>Decididos</strong>
                      <span>{decided.length}</span>
                    </header>
                    <div className="council-board__cards">
                      {decided.map((student) => (
                        <QueueCard
                          key={student.id}
                          student={student}
                          year={workspace.context.year}
                          selected={selected?.id === student.id}
                          onSelect={() => choose(student.id)}
                        />
                      ))}
                    </div>
                  </section>
                ) : null}
                {informed.length ? (
                  <section className="council-board__column">
                    <header>
                      <span className="size-2 rounded-full bg-muted" />
                      <strong>Para conhecimento</strong>
                      <span>{informed.length}</span>
                    </header>
                    <div className="council-board__cards">
                      {informed.map((student) => (
                        <QueueCard
                          key={student.id}
                          student={student}
                          year={workspace.context.year}
                          selected={selected?.id === student.id}
                          onSelect={() => choose(student.id)}
                        />
                      ))}
                    </div>
                  </section>
                ) : null}
              </div>
            </aside>
            <div className="council-layout__student min-w-0">
              {selected ? (
                <StudentDeckV3
                  queue={queue}
                  position={position}
                  year={workspace.context.year}
                  className={workspace.classGroup.name}
                  onSelect={choose}
                />
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
