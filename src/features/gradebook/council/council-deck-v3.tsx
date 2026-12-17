import './council-v3.css';
import '../shared/card-pile-v1.css';
import './council-deck-v3.css';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Meter, Modal, Skeleton } from '@heroui/react';
import { Check, Clock3, X } from 'lucide-react';
import {
  relationalCouncilInformedV3,
  type RelationalCouncilStudentV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import {
  photoAdminSubjectV1,
  type PhotoAdminSubjectV1,
} from '../../../../shared/student-photos/admin-http-v1';
import { photoImageUrlV1 } from '../../../../shared/student-photos/catalog-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import { usePhotoMemoryV1 } from '../../student-photos/photo-memory-v1';
import { CARD_PILE_SETTLE_MS_V1, cardPileStillV1 } from '../shared/card-pile-v1';
import { readStudentDetailV1 } from './live/council-live-client-v1';
import {
  FAILED_RESULTS_V3,
  finalGradeV3,
  reportMarkV3,
  reportNumberV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from './council-marks-v3';

/*
 * The student under discussion as a card on a pile, with the year as the school's report card
 * lays it out, and where each student stands (its situation and outcome) for the queue as well.
 */

/** What the Conselho decided, in the words of the card. */
const SITUATION_V3 = {
  1: ['Aprovado pelo Conselho', 'success'],
  2: ['Reprovado pelo Conselho', 'danger'],
  3: ['Reprovado por falta', 'danger'],
} as const;
/** What the card says of a student out of the ordinary: the one shown only for
 * information (N/C in the sheet, the regimento, the year's limit or the previous Council) and the
 * one voted on with a recovery still to be recorded. `reason`, when there is one, goes in small
 * words under the seal of the year's end. */
const NOTICE_V3 = {
  'failed-no-show': {
    situation: 'Reprovado por não comparecimento',
    tone: 'danger',
    reason: null,
  },
  'failed-repeat': {
    situation: 'Reprovado',
    tone: 'danger',
    reason: 'Pelo regimento',
  },
  'recovery-pending': {
    situation: 'Recuperação pendente',
    tone: 'warning',
    reason: null,
  },
  // Its reason is always the count against the limit (situationV3).
  'above-limit': {
    situation: 'Reprovado',
    tone: 'danger',
    reason: null,
  },
  'previous-council': {
    situation: 'Reprovado',
    tone: 'danger',
    reason: 'Por causa do conselho anterior',
  },
} as const;
const noticeV3 = (student: RelationalCouncilStudentV3) =>
  student.eligibility.code in NOTICE_V3
    ? NOTICE_V3[student.eligibility.code as keyof typeof NOTICE_V3]
    : null;
const TERM_LABELS_V3 = ['1º tri.', '2º tri.', '3º tri.'] as const;
const TERM_NAMES_V3 = ['1º trimestre', '2º trimestre', '3º trimestre'] as const;

/** A mark's cell opens its trimester, or the component's year from the final mark: a shortcut for
 * the mouse; the keyboard opens the year from the component's name. */
function OpenCellV3({ onOpen }: { readonly onOpen: (() => void) | undefined }) {
  return onOpen ? (
    <button
      type="button"
      className="council-report__open"
      tabIndex={-1}
      aria-hidden="true"
      onClick={onOpen}
    />
  ) : null;
}

/** One mark of the report card, on its own background: at or above the minimum, or below it; a dot
 * on its corner, as in the Desempenho, when some assessment was not done. */
function ReportCellV3({
  grade,
  failed,
  onOpen,
}: {
  readonly grade: CouncilGradeV3;
  readonly failed: true | undefined;
  readonly onOpen: (() => void) | undefined;
}) {
  // A recovery the student owes and the sheet has not brought yet: a mark of its own, no number.
  if (grade.state === 'recovery-pending')
    return (
      <td data-failed={failed}>
        <span data-level="pending" role="img" aria-label="Recuperação ainda não lançada">
          <Clock3 size={12} strokeWidth={2.6} />
        </span>
        <OpenCellV3 onOpen={onOpen} />
      </td>
    );
  const mark = reportMarkV3(grade);
  return (
    <td data-failed={failed}>
      {mark ? (
        <span data-level={grade.level} data-partial={grade.state === 'partial' || undefined}>
          {mark}
          {grade.state === 'partial' ? <span className="sr-only"> (parcial)</span> : null}
          {/* N/C and R/R say it themselves; only a number needs the words. */}
          {grade.level === 'below' &&
          grade.state !== 'no-show' &&
          grade.state !== 'repeat-failure' ? (
            <span className="sr-only"> (abaixo do mínimo)</span>
          ) : null}
        </span>
      ) : null}
      <OpenCellV3 onOpen={onOpen} />
    </td>
  );
}

/** What a press on the report card opens: a component's year, or one of its trimesters (0 to 2). */
type OpenedV3 = { readonly offerId: number; readonly term: number | undefined };

/** The student's year as the school's report card lays it out: a column for each component, a
 * row for each term's mark and REC, and the year's total. The column of a component the student
 * did not pass, or whose recovery is still to come, is tinted. A component's name or its final
 * mark opens its year; a mark or REC of a trimester, that trimester alone. */
function StudentReportV3({
  student,
  onOpen,
}: {
  readonly student: RelationalCouncilStudentV3;
  readonly onOpen?: (opened: OpenedV3) => void;
}) {
  const failed = (component: CouncilComponentV3) =>
    FAILED_RESULTS_V3.has(component.result) || undefined;
  const open = (component: CouncilComponentV3, term?: number) =>
    onOpen ? () => onOpen({ offerId: component.offerId, term }) : undefined;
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
                {onOpen ? (
                  <button
                    type="button"
                    className="council-report__open"
                    aria-label={`Avaliações de ${component.subject}`}
                    onClick={open(component)}
                  />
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
                  onOpen={open(component, term)}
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
                  onOpen={open(component, term)}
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
                onOpen={open(component)}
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
export function queueKindV3(student: RelationalCouncilStudentV3) {
  if (relationalCouncilInformedV3(student)) return 'informed';
  return student.decision ? 'decided' : 'pending';
}

const PARTICLES_V3 = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);

/** What each student of the class is called under its photo: the first name; for two of the same,
 * with the initial of the next one ("Ana C."), or all of it when the initials are the same too. */
export function queueNamesV3(students: readonly { readonly id: number; readonly name: string }[]) {
  const called = students.map((student) => {
    const [first = '', next] = student.name
      .trim()
      .toLocaleLowerCase('pt-BR')
      .split(/\s+/u)
      .filter((word) => !PARTICLES_V3.has(word))
      .map((word) => word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1));
    const ways = next ? [first, `${first} ${next.charAt(0)}.`, `${first} ${next}`] : [first];
    return { id: student.id, ways };
  });
  return new Map(
    called.map(({ id, ways }) => {
      const alone = ways.findIndex(
        (way, n) => !called.some((other) => other.id !== id && other.ways[n] === way),
      );
      return [id, ways.at(alone) ?? ''];
    }),
  );
}

/** The year's end of a student, its tone and why (under the seal): not approved until the Conselho
 * says otherwise. */
export function situationV3(student: RelationalCouncilStudentV3): {
  readonly situation: string;
  readonly tone: 'success' | 'danger' | 'warning';
  readonly reason: string | null;
} {
  const code = student.decision?.code;
  if ((code === 1 || code === 2 || code === 3) && queueKindV3(student) === 'decided') {
    const [situation, tone] = SITUATION_V3[code];
    return { situation, tone, reason: null };
  }
  const notice = noticeV3(student);
  const { regiment, aboveLimit, previousCouncil } = student.eligibility;
  // The regimento says how far the year went: its recoveries against the year's limit.
  if (notice && regiment)
    return { ...notice, reason: `${regiment.count} recuperações (limite ${regiment.limit})` };
  // The limit, likewise: the components below the minimum against the year's limit.
  if (notice && aboveLimit) {
    const reason = `${aboveLimit.count} disciplinas abaixo do mínimo (limite ${aboveLimit.limit})`;
    return { ...notice, reason };
  }
  // The vote knows who the previous Council approved: the first component lost fails the year.
  if (notice && previousCouncil)
    return {
      ...notice,
      reason: 'Aprovado no conselho anterior',
    };
  return notice ?? { situation: 'Reprovado', tone: 'danger', reason: null };
}

/** Why a student is shown only for information, in a sentence for the phones; none for one the
 * Conselho votes on. */
export function noticeSentenceV3(student: RelationalCouncilStudentV3): string | undefined {
  const { code, regiment, aboveLimit, failedComponentCount: lost } = student.eligibility;
  if (code === 'failed-no-show') return 'O aluno não compareceu à recuperação e foi reprovado.';
  // Reaching the regimento's limit already fails; the limit of components is failed past it.
  if (regiment)
    return `Aluno com ${regiment.count} recuperações, sendo que ${regiment.limit} já reprovam pelo regimento.`;
  if (aboveLimit)
    return `Aluno com ${aboveLimit.count} disciplinas abaixo do mínimo, sendo que o limite é ${aboveLimit.limit}.`;
  if (code === 'previous-council')
    return `Aprovado no conselho anterior, o aluno perdeu ${lost} ${lost === 1 ? 'disciplina' : 'disciplinas'} e foi reprovado.`;
  return undefined;
}

type OutcomeV3 = 'approved' | 'rejected';
/** What the room shows of the student on top: its result once shown, `none` while it is not. */
export type LiveOutcomeV3 = OutcomeV3 | 'none';

/** What the Conselho recorded, for the colour of the card and the mark of the photo in the queue: green when
 * approved, red when rejected; none while nothing is recorded. */
export function outcomeV3(student: RelationalCouncilStudentV3): OutcomeV3 | undefined {
  const code = student.decision?.code;
  if (code === undefined) return undefined;
  return code === 1 ? 'approved' : 'rejected';
}

/** The student as its card shows it: while the room votes on it nothing is decided yet, and the
 * result the room has just shown counts before the Conselho has it recorded. */
function shownStudentV3(
  student: RelationalCouncilStudentV3,
  live: LiveOutcomeV3 | undefined,
): RelationalCouncilStudentV3 {
  if (live === undefined || live === outcomeV3(student)) return student;
  if (live === 'none') return { ...student, decision: null };
  return { ...student, decision: { code: live === 'approved' ? 1 : 2 } };
}

/** The mark beside the year's end, so that the colour is never the only difference. */
const SEAL_MARK_V3 = { success: Check, danger: X, warning: Clock3 } as const;

type StudentDetailV3 = Awaited<ReturnType<typeof readStudentDetailV1>>;
type TermReadV3 =
  StudentDetailV3 extends ReadonlyMap<number, infer T>
    ? T extends readonly (infer U)[]
      ? U
      : never
    : never;
type DetailStateV3 = 'loading' | 'failed' | 'ready';

/** A trimester's recovery as the report card writes it; none where it does not apply. */
function recoveryTextV3(grade: CouncilGradeV3) {
  if (grade.state === 'not-applicable') return null;
  if (grade.state === 'recovery-pending') return 'Pendente';
  return reportMarkV3(grade) || null;
}

/** One assessment of a trimester: its bar and its mark of how much. */
function AssessmentV3({
  item,
  low,
}: {
  readonly item: TermReadV3['instruments'][number];
  readonly low: boolean;
}) {
  let value = '—';
  if (item.notDone) value = 'Não fez';
  else if (item.valueMilli !== null) value = reportNumberV3(item.valueMilli);
  return (
    <li className="council-term__item text-sm">
      <span className="min-w-0 break-words">{item.label}</span>
      {item.maximumMilli ? (
        <Meter
          aria-label={item.label}
          size="sm"
          value={item.valueMilli ?? 0}
          maxValue={item.maximumMilli}
          color={(item.low ?? low) ? 'danger' : 'success'}
        >
          <Meter.Track>
            <Meter.Fill />
          </Meter.Track>
        </Meter>
      ) : (
        <span />
      )}
      <span className="text-right tabular-nums">
        {value}
        {item.maximumMilli && !item.notDone ? (
          <span className="text-muted"> / {reportNumberV3(item.maximumMilli)}</span>
        ) : null}
      </span>
    </li>
  );
}

/** One trimester of a component: its mark of how much, its assessments and its recovery. */
function TermDetailV3({
  name,
  grade,
  recovery,
  term,
  state,
}: {
  readonly name: string;
  readonly grade: CouncilGradeV3;
  readonly recovery: CouncilGradeV3;
  readonly term: TermReadV3 | undefined;
  readonly state: DetailStateV3;
}) {
  const low = grade.level === 'below';
  const rec = recoveryTextV3(recovery);
  // As the Desempenho and the phones show them: the parallel test only where it applies.
  const items = term?.instruments.filter((item) => item.slot !== 3 || term.showParallel === true);
  return (
    <section className="council-term" aria-label={name}>
      <header className="council-term__head">
        <h4 className="m-0 text-sm font-semibold">{name}</h4>
        <span className="text-sm tabular-nums">
          <b className={low ? 'text-danger' : undefined}>{reportMarkV3(grade) || '—'}</b>
          {term ? (
            <span className="text-muted"> / {reportNumberV3(term.regular.maximumMilli)}</span>
          ) : null}
        </span>
      </header>
      {state === 'loading' ? (
        <div className="council-term__body grid gap-2" aria-hidden="true">
          <Skeleton className="h-4 rounded-lg" />
          <Skeleton className="h-4 w-4/5 rounded-lg" />
          <Skeleton className="h-4 w-3/5 rounded-lg" />
        </div>
      ) : null}
      {items?.length ? (
        <ul className="council-term__body m-0 grid list-none gap-2">
          {items.map((item, index) => (
            <AssessmentV3 key={`${item.slot}:${index}`} item={item} low={low} />
          ))}
        </ul>
      ) : null}
      {state === 'ready' && !items?.length ? (
        <p className="council-term__body m-0 text-sm text-muted">Sem avaliações lançadas.</p>
      ) : null}
      {rec ? (
        <p className="council-term__recovery m-0 flex justify-between gap-3 text-sm">
          <span>Recuperação</span>
          <span className="tabular-nums">{rec}</span>
        </p>
      ) : null}
    </section>
  );
}

/** A component of the student's year in full, each trimester with its assessments, or only the
 * trimester asked for (`only`). The marks are the card's; the assessments come with the same
 * reading the phones get. */
function ComponentDetailV3({
  student,
  component,
  only,
  detail,
  onClose,
}: {
  readonly student: RelationalCouncilStudentV3;
  readonly component: CouncilComponentV3;
  readonly only: number | undefined;
  readonly detail: StudentDetailV3 | null | undefined;
  readonly onClose: () => void;
}) {
  const total = finalGradeV3(component);
  const terms = detail?.get(component.offerId);
  let state: DetailStateV3 = 'ready';
  if (detail === undefined) state = 'loading';
  else if (detail === null) state = 'failed';
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="lg" placement="center" scroll="inside">
        <Modal.Dialog>
          <Modal.CloseTrigger aria-label="Fechar" className="council-modal__close" />
          <Modal.Header className="pr-12">
            <Modal.Heading>{component.subject}</Modal.Heading>
            <p className="m-0 text-sm text-muted">
              {student.name}
              {only === undefined ? (
                <>
                  {' '}
                  · Nota final{' '}
                  <b
                    className={`tabular-nums ${total.level === 'below' ? 'text-danger' : 'text-foreground'}`}
                  >
                    {reportMarkV3(total) || '—'}
                  </b>
                </>
              ) : null}
            </p>
          </Modal.Header>
          <Modal.Body className="grid gap-3">
            {state === 'failed' ? (
              <p className="m-0 text-sm text-danger">Não foi possível carregar as avaliações.</p>
            ) : null}
            {TERM_NAMES_V3.map((name, index) =>
              only === undefined || only === index ? (
                <TermDetailV3
                  key={name}
                  name={name}
                  grade={component.terms[index]!}
                  recovery={component.termRecoveries[index]!}
                  term={terms?.find((term) => term.term === index + 1)}
                  state={state}
                />
              ) : null,
            )}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** The student's photo, big: the 3×4 portrait when there is one, the avatar until it arrives. */
function PhotoZoomV3({
  subject,
  avatar,
  name,
  onClose,
}: {
  readonly subject: PhotoAdminSubjectV1;
  readonly avatar: string;
  readonly name: string;
  readonly onClose: () => void;
}) {
  const portrait = usePhotoMemoryV1(photoImageUrlV1(subject, 'portrait'), true);
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="lg" placement="center">
        <Modal.Dialog aria-label={`Foto de ${name}`} className="council-photo">
          <Modal.CloseTrigger aria-label="Fechar" className="council-modal__close" />
          <img className="council-photo__image" src={portrait ?? avatar} alt={name} />
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** The trimesters of the student, read each time the Conselho opens a component of its card and
 * again when its marks change while open (a grade changed during the meeting). A reading of the
 * same marks shows at once while the new one comes; a failure is tried again at the next opening.
 * Undefined while reading; null when it could not be read. */
function useStudentDetailV3(
  year: number,
  classId: number,
  student: RelationalCouncilStudentV3,
  wanted: boolean,
) {
  const key = `${year}:${classId}:${student.id}:${JSON.stringify(student.components)}`;
  const [read, setRead] = useState<{ key: string; detail: StudentDetailV3 | null }>();
  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    void readStudentDetailV1(year, classId, student.id).then((detail) => {
      if (!gone) setRead({ key, detail: detail.size ? detail : null });
    });
    return () => {
      gone = true;
      // A failure is not kept for the next opening.
      setRead((current) => (current?.detail === null ? undefined : current));
    };
  }, [wanted, key]);
  return read?.key === key ? read.detail : undefined;
}

/** What a student's card shows: the photo, the year's end and the report card. The photo and the
 * marks open bigger, in windows of their own. */
function StudentCardV3({
  student,
  year,
  classId,
  className,
}: Readonly<{
  student: RelationalCouncilStudentV3;
  year: number;
  classId: number;
  className: string;
}>) {
  const { situation, tone, reason } = situationV3(student);
  const Mark = SEAL_MARK_V3[tone];
  const subject: PhotoAdminSubjectV1 = {
    source: 'gradebook',
    academicYear: year,
    studentIds: [student.id],
  };
  const photoSubject = photoAdminSubjectV1.safeParse(subject);
  // The avatar the card shows, from the same memory: with one, the photo opens bigger.
  const avatar = usePhotoMemoryV1(
    photoSubject.success ? photoImageUrlV1(photoSubject.data, 'avatar') : undefined,
    true,
    photoSubject.success ? photoSubject.data : undefined,
  );
  const [zoom, setZoom] = useState(false);
  const [opened, setOpened] = useState<OpenedV3 | null>(null);
  const detail = useStudentDetailV3(year, classId, student, opened !== null);
  const component = student.components.find((each) => each.offerId === opened?.offerId);
  return (
    <>
      <header className="council-card__header">
        <span className="council-card__photo-frame">
          <LinkedStudentPhotoAvatarV1
            decorative
            size="lg"
            loading="eager"
            className="pa-student-avatar council-card__photo"
            fallbackTone={student.id % 6}
            subject={subject}
          />
          {avatar ? (
            <button
              type="button"
              className="council-card__photo-open"
              aria-label={`Ampliar a foto de ${student.name}`}
              onClick={() => setZoom(true)}
            />
          ) : null}
        </span>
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
      <StudentReportV3 student={student} onOpen={setOpened} />
      {zoom && avatar && photoSubject.success ? (
        <PhotoZoomV3
          subject={photoSubject.data}
          avatar={avatar}
          name={student.name}
          onClose={() => setZoom(false)}
        />
      ) : null}
      {component ? (
        <ComponentDetailV3
          student={student}
          component={component}
          only={opened?.term}
          detail={detail}
          onClose={() => setOpened(null)}
        />
      ) : null}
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

/** How a card comes to the top or leaves it: the way the queue goes. */
type StepV3 = 'next' | 'previous';
type CardStyleV3 = CSSProperties & { '--i'?: number; '--n'?: number };

/** The card of the student under discussion, in the colour of what the Conselho decided (or of
 * what the room has just shown). The card leaving the top keeps its place among the pile's
 * cards, so it goes without being drawn again. */
function TopCardV3({
  student,
  live,
  year,
  classId,
  className,
  step,
  leave,
  onLanded,
}: Readonly<{
  student: RelationalCouncilStudentV3;
  live: LiveOutcomeV3 | undefined;
  year: number;
  classId: number;
  className: string;
  /** How it came to the top. */
  step?: StepV3 | null;
  /** How it leaves the top. */
  leave?: StepV3;
  /** Its motion ended: it is on the pile at the side, out of sight. */
  onLanded?: () => void;
}>) {
  const shown = shownStudentV3(student, live);
  const outcome = outcomeV3(shown);
  const change = useOutcomeChangeV3(outcome);
  return (
    <div
      className="council-deck__slot"
      data-step={leave ? undefined : (step ?? undefined)}
      data-leave={leave}
      style={{ '--i': 0 } as CardStyleV3}
      inert={leave ? true : undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && leave) onLanded?.();
      }}
    >
      <article
        className="council-card"
        data-tone={situationV3(shown).tone}
        data-outcome={outcome}
        data-outcome-change={change?.to}
        data-outcome-was={change?.to === 'none' ? change.from : undefined}
        data-student-id={student.id}
        aria-label={student.name}
      >
        <StudentCardV3 student={shown} year={year} classId={classId} className={className} />
      </article>
    </div>
  );
}

type PileDataV3 = {
  readonly queue: readonly RelationalCouncilStudentV3[];
  readonly position: number;
  readonly year: number;
  readonly classId: number;
  readonly className: string;
  readonly liveOutcome: LiveOutcomeV3 | undefined;
  readonly liveOutcomes: ReadonlyMap<number, LiveOutcomeV3> | undefined;
};
/** What the room shows of a student: the card on top's own state first, then what the room has
 * revealed of it in this meeting, which counts before the Conselho has it recorded. */
function liveOfV3(data: PileDataV3, student: RelationalCouncilStudentV3) {
  // A grade that arrived after the result was shown may have failed the student: no longer voted on.
  if (relationalCouncilInformedV3(student)) return undefined;
  const own = student.id === data.queue[data.position]?.id ? data.liveOutcome : undefined;
  if (own !== undefined) return own;
  // Only until the record has it: a record that says otherwise (a write refused or given up, a
  // reason) wins.
  const revealed = data.liveOutcomes?.get(student.id);
  const recorded = outcomeV3(student);
  return recorded === undefined || recorded === revealed ? revealed : undefined;
}
/** The colour of a student's card behind the one on top. */
const pileOutcomeV3 = (data: PileDataV3, student: RelationalCouncilStudentV3) =>
  outcomeV3(shownStudentV3(student, liveOfV3(data, student)));
type LeavingCardV3 = {
  readonly student: RelationalCouncilStudentV3;
  readonly live: LiveOutcomeV3 | undefined;
  readonly step: StepV3;
};
type MotionV3 = 'enter' | 'leave' | undefined;

/** A class's pile: the card on top and, behind it, fanned out, the student before it at the left
 * and the one after it at the right, white or in the colour of what was decided. */
function PileV3({
  data,
  motion,
  step = null,
  cards = [],
  held = false,
  onLanded,
}: Readonly<{
  data: PileDataV3;
  motion: MotionV3;
  step?: StepV3 | null;
  /** Kept on screen, still, while another class is read. */
  held?: boolean;
  cards?: readonly LeavingCardV3[];
  onLanded?: (studentId: number) => void;
}>) {
  const top = data.queue[data.position];
  if (!top) return null;
  const behind = (
    [
      ['before', data.queue[data.position - 1]],
      ['after', data.queue[data.position + 1]],
    ] as const
  ).flatMap(([side, student]) => (student ? [{ side, student }] : []));
  const leaving = motion === 'leave';
  return (
    <div
      className="card-pile council-pile"
      data-motion={motion}
      aria-hidden={leaving || undefined}
      inert={leaving || held || undefined}
      style={{ '--n': behind.length } as CardStyleV3}
    >
      {behind.map(({ side, student }, index) => (
        // A new student behind is a new card: it comes in with the step.
        <div
          key={`${side}${student.id}`}
          className="council-deck__behind"
          data-side={side}
          data-step={step ?? undefined}
          data-outcome={pileOutcomeV3(data, student)}
          style={{ '--i': index + 1 } as CardStyleV3}
          aria-hidden="true"
        />
      ))}
      <TopCardV3
        key={`s${top.id}`}
        student={top}
        live={liveOfV3(data, top)}
        year={data.year}
        classId={data.classId}
        className={data.className}
        step={step}
      />
      {cards.map((card) => (
        <TopCardV3
          key={`s${card.student.id}`}
          student={card.student}
          live={card.live}
          year={data.year}
          classId={data.classId}
          className={data.className}
          leave={card.step}
          onLanded={() => onLanded?.(card.student.id)}
        />
      ))}
    </div>
  );
}

/** A white card in the shape of the student's, while another class is read. */
function SkeletonPileV3({ motion }: Readonly<{ motion: MotionV3 }>) {
  const columns = Array.from({ length: 10 }, (_, index) => index);
  const row = (key: string) =>
    columns.map((column) => (
      <td key={`${key}${column}`}>
        <Skeleton className="council-report__bone" />
      </td>
    ));
  return (
    <div
      className="card-pile council-pile"
      data-motion={motion}
      data-skeleton
      aria-hidden="true"
      inert
    >
      <div className="council-deck__slot" style={{ '--i': 0 } as CardStyleV3}>
        <div className="council-card">
          <header className="council-card__header">
            <Skeleton className="council-card__photo rounded-full" />
            <div className="council-card__name grid">
              <span className="flex h-6 items-center sm:h-7">
                <Skeleton className="h-4 w-48 max-w-full rounded-lg" />
              </span>
              <span className="flex h-5 items-center">
                <Skeleton className="h-3 w-20 rounded-lg" />
              </span>
            </div>
            <span className="council-card__status">
              <Skeleton className="h-7 w-44 rounded-full" />
            </span>
          </header>
          <div className="council-report__scroll">
            <table className="council-report">
              <colgroup>
                <col />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <td colSpan={2} />
                  {columns.map((column) => (
                    <th key={column}>
                      <Skeleton className="council-report__bone" data-tall />
                    </th>
                  ))}
                </tr>
              </thead>
              {TERM_LABELS_V3.map((label) => (
                <tbody key={label}>
                  <tr>
                    <th rowSpan={2}>
                      <Skeleton className="council-report__bone" />
                    </th>
                    <th>
                      <Skeleton className="council-report__bone" />
                    </th>
                    {row(`${label}n`)}
                  </tr>
                  <tr data-rec>
                    <th>
                      <Skeleton className="council-report__bone" />
                    </th>
                    {row(`${label}r`)}
                  </tr>
                </tbody>
              ))}
              <tfoot>
                <tr>
                  <th colSpan={2}>
                    <Skeleton className="council-report__bone" />
                  </th>
                  {row('f')}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

type ViewV3 = {
  /** The class on screen, or `loading` while the first one is read. */
  readonly identity: string;
  readonly id: number;
  readonly topId: number | undefined;
  readonly step: StepV3 | null;
  readonly enter: boolean;
  /** Piles still leaving (null: the white card shown while the first class was read). */
  readonly layers: readonly { readonly id: number; readonly data: PileDataV3 | null }[];
  readonly cards: readonly LeavingCardV3[];
};

/** Another student of the same class on top: the card that was there goes to the pile at the
 * left going down the queue, at the right going up, while the new one rises from the other. */
function stepOfV3(before: PileDataV3, now: PileDataV3, cards: readonly LeavingCardV3[]) {
  const top = now.queue[now.position]!;
  const left = before.queue[before.position];
  if (!left || cardPileStillV1()) return { step: null, cards: [] };
  const at = now.queue.findIndex((student) => student.id === left.id);
  const step: StepV3 = at < now.position ? 'next' : 'previous';
  return {
    step,
    cards: [
      ...cards.filter((card) => card.student.id !== top.id && card.student.id !== left.id),
      { student: left, live: liveOfV3(before, left), step },
    ],
  };
}

/** The student under discussion as a card on top of its class's pile; under it, a dot for each
 * student of the queue shows where the Conselho is. Another student of the class: the card on
 * top goes to the pile at one side and the next rises from the other. Another class: the cards
 * fall to the left one after the other and the new class's come in from the right the same way,
 * both at once: while it is read, the pile on screen stays still (a white card only when there is
 * none yet). */
export function StudentDeckV3({
  queue,
  position,
  year,
  className,
  onSelect,
  children,
  classKey,
  loading,
  liveOutcome,
  liveOutcomes,
}: Readonly<{
  queue: readonly RelationalCouncilStudentV3[];
  position: number;
  year: number;
  className: string;
  onSelect: (studentId: number) => void;
  /** What the Conselho records for the student, under the card. */
  children?: ReactNode;
  /** `${year}:${classId}` of the class the queue is of. */
  classKey: string;
  /** Another class is being read (the queue may still be the old one's). */
  loading: boolean;
  /** What the room shows of the student on top; undefined when the room does not have it. */
  liveOutcome?: LiveOutcomeV3;
  /** What the room has revealed in this meeting of the class's students, by student: their
   * colour in the pile while the Conselho's record catches up. */
  liveOutcomes?: ReadonlyMap<number, LiveOutcomeV3>;
}>) {
  const data: PileDataV3 = {
    queue,
    position,
    year,
    classId: Number(classKey.split(':')[1]),
    className,
    liveOutcome,
    liveOutcomes,
  };
  // The last class read: while another is read it stays on screen as it was, so that it leaves
  // only when the new one can come in with it.
  const ready = useRef<{ readonly key: string; readonly data: PileDataV3 } | null>(null);
  const held = loading ? ready.current : null;
  const onScreen = held?.data ?? (loading ? null : data);
  const identity = held?.key ?? (loading ? 'loading' : classKey);
  const top = onScreen?.queue[onScreen.position];
  // What is on screen, for the pile or the card that leaves it.
  const shown = useRef(data);
  useLayoutEffect(() => {
    if (onScreen) shown.current = onScreen;
    if (!loading) ready.current = { key: classKey, data };
  });
  const [view, setView] = useState<ViewV3>(() => ({
    identity,
    id: 0,
    topId: top?.id,
    step: null,
    enter: false,
    layers: [],
    cards: [],
  }));
  if (view.identity !== identity) {
    const motion = !cardPileStillV1();
    setView({
      identity,
      id: view.id + 1,
      topId: top?.id,
      step: null,
      enter: motion,
      cards: [],
      layers: motion
        ? [
            ...view.layers,
            { id: view.id, data: view.identity === 'loading' ? null : shown.current },
          ]
        : [],
    });
  } else if (top && view.topId !== top.id)
    setView({ ...view, topId: top.id, ...stepOfV3(shown.current, data, view.cards) });
  // Once everything has landed, only the pile on screen stays.
  useEffect(() => {
    if (!view.enter && !view.layers.length && !view.cards.length) return;
    const timer = setTimeout(
      () => setView((current) => ({ ...current, enter: false, layers: [], cards: [] })),
      CARD_PILE_SETTLE_MS_V1,
    );
    return () => clearTimeout(timer);
  }, [view]);
  const landed = (studentId: number) =>
    setView((current) => ({
      ...current,
      cards: current.cards.filter((card) => card.student.id !== studentId),
    }));
  // The piles leaving first, oldest first, and the pile on screen last, each with the key it
  // had: no pile ever changes place among the others, since a pile moved in the page would start
  // its motion again. The one on screen is drawn over them.
  const piles: { id: number; data: PileDataV3 | null; motion: MotionV3 }[] = [
    ...view.layers.map((layer) => ({ ...layer, motion: 'leave' as const })),
    { id: view.id, data: onScreen, motion: view.enter ? 'enter' : undefined },
  ];
  return (
    <div className="council-stage">
      <div className="council-deck">
        {piles.map((pile) =>
          pile.data ? (
            <PileV3
              key={`p${pile.id}`}
              data={pile.data}
              motion={pile.motion}
              step={pile.id === view.id ? view.step : null}
              cards={pile.id === view.id ? view.cards : undefined}
              held={pile.id === view.id && held !== null}
              onLanded={landed}
            />
          ) : (
            <SkeletonPileV3 key={`k${pile.id}`} motion={pile.motion} />
          ),
        )}
      </div>
      {children}
      {queue.length > 1 ? (
        // A shortcut for the mouse; by keyboard and by voice the queue does it.
        // While another class is read, its dots stay in place but take no click: the class
        // leaving must not send one of its students to the room.
        <div
          className="council-pager"
          aria-hidden="true"
          data-loading={loading || undefined}
          inert={loading || undefined}
        >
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
