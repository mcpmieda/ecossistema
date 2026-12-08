import './council-v3.css';
import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Check, Clock3, X } from 'lucide-react';
import {
  relationalCouncilInformedV3,
  type RelationalCouncilStudentV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import {
  FAILED_RESULTS_V3,
  finalGradeV3,
  reportMarkV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from './council-marks-v3';

/*
 * The student under discussion as a card on a pile, with the year as the school's report card
 * lays it out, and where each student stands (its situation and outcome) for the queue as well.
 */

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
export function queueKindV3(student: RelationalCouncilStudentV3) {
  if (relationalCouncilInformedV3(student)) return 'informed';
  return student.decision ? 'decided' : 'pending';
}

/** The year's end of a student, its tone, why (under the seal) and what the queue says of it:
 * not approved until the Conselho says otherwise. */
export function situationV3(student: RelationalCouncilStudentV3): {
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
export function outcomeV3(student: RelationalCouncilStudentV3): 'approved' | 'rejected' | undefined {
  const code = student.decision?.code;
  if (code === undefined) return undefined;
  return code === 1 ? 'approved' : 'rejected';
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
export function StudentDeckV3({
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


/** Another student: the card on top slides out to one side and the new one comes in from the
 * other, the way the queue goes (the browser's view transition; at once without it). */
export function slideV3(forward: boolean, apply: () => void) {
  document.documentElement.dataset.councilStep = forward ? 'next' : 'previous';
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
    apply();
  else document.startViewTransition(() => flushSync(apply));
}

