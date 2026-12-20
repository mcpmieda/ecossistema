import { memo, type CSSProperties, type ReactNode } from 'react';
import { SCHOOL_LOGO_SRC_V1 } from '../../../shared/brand/school-mark-v1';
import { SCHOOL_CARD_NAME_LINES_V1, SCHOOL_NAME_V1 } from '../../../shared/brand/school-name-v1';
import { useSchoolLetterheadV1 } from '../../../platform/school-letterhead-v1';
import { officialSubjectV1 } from '../../../../shared/student-portal-contracts/official-subjects-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import {
  finalGradeV3,
  reportMarkV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from '../council/council-marks-v3';
import type { StudentSheetV1 } from './student-records-read-v1';
import { referenceDayV1 } from './reference-date-v1';

const SCHOOL_PLACE_V1 = 'Medeiros Neto – BA';
const TODAY_V1 = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' });
const PERCENT_V1 = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const POINTS_V1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const COUNT_V1 = new Intl.NumberFormat('pt-BR');
const MONTHS_V1 = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;
const TERMS_V1 = ['I trimestre', 'II trimestre', 'III trimestre'] as const;

/** How the year ended, for the colour of its seal. */
export function situationToneV1(situation: string): 'success' | 'danger' | 'neutral' {
  if (situation.startsWith('APROVADO')) return 'success';
  return situation.startsWith('REPROVADO') ? 'danger' : 'neutral';
}
/** "APROVADO DIRETO" as "Aprovado direto". */
export const situationLabelV1 = (situation: string) =>
  situation.charAt(0) + situation.slice(1).toLocaleLowerCase('pt-BR');
/** "ED. FÍSICA" as "Ed. Física": a component's name over its column. */
const subjectLabelV1 = (subject: string) =>
  subject
    .toLocaleLowerCase('pt-BR')
    .replace(
      /(^|[\s.])(\p{L})/gu,
      (_, before: string, letter: string) => before + letter.toLocaleUpperCase('pt-BR'),
    );
/** A part of a whole, between nothing and all of it. */
const shareV1 = (part: number, whole: number) =>
  whole > 0 ? Math.min(1, Math.max(0, part / whole)) : 0;

/** The heading of a table with a column for each component: its title in the corner and the
 * components' names standing over their columns. */
function Subjects({
  title,
  components,
  last,
}: Readonly<{
  title: string;
  components: readonly CouncilComponentV3[];
  /** The heading of one more column, after the components. */
  last?: string;
}>) {
  return (
    <thead>
      <tr>
        <th scope="col" className="record-table__title">
          {title}
        </th>
        {components.map((component) => (
          <th
            key={component.offerId}
            scope="col"
            className="record-table__subject"
            title={subjectLabelV1(component.subject)}
          >
            <span>{subjectLabelV1(component.subject)}</span>
          </th>
        ))}
        {last === undefined ? null : (
          <th scope="col" className="record-table__subject" data-sum>
            <span>{last}</span>
          </th>
        )}
      </tr>
    </thead>
  );
}
/** A row of marks, one for each component. */
function Marks({
  label,
  components,
  grade,
  kind,
  absences,
}: Readonly<{
  label: string;
  components: readonly CouncilComponentV3[];
  grade: (component: CouncilComponentV3) => CouncilGradeV3;
  kind?: 'sum' | 'final';
  /** The absences of the row's term or year, in the column after the components. */
  absences?: number | null;
}>) {
  return (
    <tr data-kind={kind}>
      <th scope="row">{label}</th>
      {components.map((component) => {
        const mark = grade(component);
        return (
          <td key={component.offerId} data-level={mark.level}>
            {reportMarkV3(mark)}
          </td>
        );
      })}
      <Count value={absences} sum />
    </tr>
  );
}
/** A count of absences; a zero is there, quieter than a number that asks to be read. */
function Count({
  value,
  sum,
  dash,
}: Readonly<{
  value: number | null | undefined;
  sum?: boolean;
  /** A dash where there is no absence or no count of them (the attendance table). */
  dash?: boolean;
}>) {
  const none = !value;
  return (
    <td data-zero={(dash ? none : value === 0) || undefined} data-sum={sum || undefined}>
      {dash && none ? '–' : value}
    </td>
  );
}
/** The final marks again, as lollipops under their columns: the line is the year's minimum, and a
 * mark under it is hollow on a dashed stem, so the paper shows it without colour. It repeats the
 * table above, so it is hidden from screen readers. */
function FinalChart({
  components,
  finalGrade,
  minimumMilli,
  maximumMilli,
}: Readonly<{
  components: readonly CouncilComponentV3[];
  finalGrade: (component: CouncilComponentV3) => CouncilGradeV3;
  minimumMilli: number;
  maximumMilli: number;
}>) {
  return (
    <div
      className="record-chart"
      aria-hidden="true"
      style={{ '--minimum': minimumMilli / maximumMilli } as CSSProperties}
    >
      <div className="record-chart__key">
        <p>Nota final</p>
        <span data-mark="minimum">Mínimo {POINTS_V1.format(minimumMilli / 1000)}</span>
        <span data-mark="above">{POINTS_V1.format(minimumMilli / 1000)} ou mais</span>
        <span data-mark="below">Abaixo do mínimo</span>
      </div>
      <div
        className="record-chart__plot"
        style={{ '--columns': components.length + 1 } as CSSProperties}
      >
        {components.map((component) => {
          const grade = finalGrade(component);
          return (
            <span key={component.offerId}>
              {grade.valueMilli === null ? null : (
                <i
                  data-below={grade.level === 'below' || undefined}
                  style={{ '--value': shareV1(grade.valueMilli, maximumMilli) } as CSSProperties}
                />
              )}
            </span>
          );
        })}
        <b>{POINTS_V1.format(minimumMilli / 1000)}</b>
      </div>
    </div>
  );
}
/** A number of the year beside the attendance, with a small picture of it: a ring around its
 * share, or what the children draw. */
function Figure({
  label,
  value,
  detail,
  ring,
  children,
}: Readonly<{
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  /** The share the ring is filled to; null draws it empty. */
  ring?: number | null;
  children?: ReactNode;
}>) {
  return (
    <div
      className="record-figure"
      data-ring={ring === undefined ? undefined : true}
      style={ring === undefined ? undefined : ({ '--share': ring ?? 0 } as CSSProperties)}
    >
      <dt>{label}</dt>
      <dd>
        <span>{value ?? '–'}</span>
        {detail ? <small>{detail}</small> : null}
        {children}
      </dd>
    </div>
  );
}
/** The lessons the student was in, as a part of the lessons given. */
function Meter({ share }: Readonly<{ share: number }>) {
  return (
    <span className="record-meter" aria-hidden="true">
      <i style={{ '--share': share } as CSSProperties} />
    </span>
  );
}
/** The absences of each month, January to December, as small columns. */
function Months({ months }: Readonly<{ months: readonly (number | null)[] }>) {
  const most = Math.max(1, ...months.map((month) => month ?? 0));
  return (
    <span className="record-months" aria-hidden="true">
      {months.map((month, index) => (
        <i
          key={MONTHS_V1[index]}
          data-none={month === null || undefined}
          style={{ '--value': shareV1(month ?? 0, most) } as CSSProperties}
        />
      ))}
    </span>
  );
}
function Field({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="record-field">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** One student's year on an A4 sheet: the same on screen and on paper. Every measure follows the
 * sheet's width, so the preview is the page itself, smaller. */
export const StudentRecordSheetV1 = memo(function StudentRecordSheetV1({
  sheet,
  referenceDate = '',
}: Readonly<{ sheet: StudentSheetV1; referenceDate?: string }>) {
  const { student, classGroup, year, regime, schoolDays } = sheet;
  const { profile, frequency, components } = student;
  // The totals the Conselho raised by approving the student: the final grade of their components.
  const raised = new Map(student.councilTotals?.map((item) => [item.offerId, item.valueMilli]));
  const finalGrade = (component: CouncilComponentV3): CouncilGradeV3 => {
    const valueMilli = raised.get(component.offerId);
    return valueMilli === undefined
      ? finalGradeV3(component)
      : { valueMilli, state: 'complete', level: 'at-or-above' };
  };
  // The attendance names a subject by its official name; a component may be written another way.
  const bySubject = new Map(frequency?.subjects.map((item) => [item.subject, item]));
  const absencesOf = (component: CouncilComponentV3) =>
    bySubject.get(officialSubjectV1(component.subject));
  const points = (milli: number) => POINTS_V1.format(milli / 1000);
  const letterhead = useSchoolLetterheadV1();
  const minimumMilli = regime.reduce((sum, term) => sum + term.minimumMilli, 0);
  const maximumMilli = regime.reduce((sum, term) => sum + term.maximumMilli, 0);
  const presence = frequency?.lessons
    ? shareV1(frequency.lessons - frequency.absences, frequency.lessons)
    : null;
  return (
    <div className="record-page">
      <article className="record-sheet" aria-label={`Ficha de ${student.name}`}>
        <header className="record-sheet__head">
          {/* The letterhead chosen in Configurações; with none, the school's crest and name. */}
          <div className="record-sheet__letterhead" data-none={letterhead === null || undefined}>
            {letterhead ? <img src={letterhead} alt={SCHOOL_NAME_V1} /> : null}
            {letterhead === null ? (
              <>
                <img src={SCHOOL_LOGO_SRC_V1} alt="" />
                <p>
                  <span>{SCHOOL_CARD_NAME_LINES_V1[0]}</span>
                  <strong>{SCHOOL_CARD_NAME_LINES_V1[1]}</strong>
                </p>
              </>
            ) : null}
          </div>
          <div className="record-sheet__title">
            <div>
              <p>Ensino Fundamental · Anos Finais</p>
              <h3>Ficha individual do aluno</h3>
            </div>
            <p className="record-sheet__year">
              <span>Ano letivo</span>
              {year}
            </p>
          </div>
        </header>

        <section className="record-sheet__student">
          <div>
            <p className="record-sheet__name">{student.name}</p>
            <p className="record-sheet__class">
              <span>{classGroup.name}</span>
              <span>Nº {student.number}</span>
            </p>
            <dl>
              <Field label="Nascimento">{profile?.birthDate?.split('-').reverse().join('/')}</Field>
              <Field label="Naturalidade">{profile?.birthPlace}</Field>
              <Field label="Filiação">
                <span>{profile?.filiation[0]}</span>
                <span>{profile?.filiation[1]}</span>
              </Field>
              <Field label="Residência">{profile?.address}</Field>
            </dl>
          </div>
          <LinkedStudentPhotoAvatarV1
            decorative
            size="lg"
            loading="eager"
            className="record-sheet__photo"
            fallbackTone={0}
            subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
          />
        </section>

        <div className="record-sheet__grid">
          <table className="record-table">
            <Subjects title="Aproveitamento anual" components={components} last="Faltas" />
            <tbody>
              {TERMS_V1.map((label, term) => (
                <Marks
                  key={label}
                  label={label}
                  components={components}
                  grade={(component) => component.terms[term]!}
                  absences={frequency?.terms[term]}
                />
              ))}
              <Marks
                label="Total"
                components={components}
                grade={(component) => component.annual}
                kind="sum"
                absences={frequency?.absences}
              />
            </tbody>
            <tbody>
              <tr className="record-table__group">
                <th colSpan={components.length + 2} scope="rowgroup">
                  Recuperação
                </th>
              </tr>
              {TERMS_V1.map((label, term) => (
                <Marks
                  key={label}
                  label={label}
                  components={components}
                  grade={(component) => component.termRecoveries[term]!}
                />
              ))}
              {/* What the Conselho raised stands apart from the total the recoveries left. */}
              {raised.size ? (
                <Marks
                  label="Total"
                  components={components}
                  grade={(component) => component.recovery}
                  kind="sum"
                />
              ) : null}
            </tbody>
            <tbody>
              <Marks label="Nota final" components={components} grade={finalGrade} kind="final" />
            </tbody>
          </table>
          <div className="record-sheet__side">
            <p className="record-seal" data-tone={situationToneV1(student.situation)}>
              <span>Situação</span>
              <strong>{situationLabelV1(student.situation)}</strong>
              {student.enrollment ? <small>{student.enrollment}</small> : null}
            </p>
            <table className="record-regime">
              <caption>Regime de avaliação</caption>
              <thead>
                <tr>
                  <th scope="col">Etapa</th>
                  <th scope="col">Mín</th>
                  <th scope="col">Máx</th>
                </tr>
              </thead>
              <tbody>
                {regime.map((term, index) => (
                  <tr key={TERMS_V1[index]}>
                    <th scope="row">{TERMS_V1[index]}</th>
                    <td>{points(term.minimumMilli)}</td>
                    <td>{points(term.maximumMilli)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  <td>{points(minimumMilli)}</td>
                  <td>{points(maximumMilli)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          {maximumMilli > 0 ? (
            <FinalChart
              components={components}
              finalGrade={finalGrade}
              minimumMilli={minimumMilli}
              maximumMilli={maximumMilli}
            />
          ) : null}

          <table className="record-table" data-compact>
            <Subjects title="Frequência" components={components} last="Faltas" />
            <tbody>
              {MONTHS_V1.map((month, index) => (
                <tr key={month}>
                  <th scope="row">{month}</th>
                  {components.map((component) => (
                    <Count
                      key={component.offerId}
                      value={absencesOf(component)?.months[index]}
                      dash
                    />
                  ))}
                  <Count value={frequency?.months[index]} sum dash />
                </tr>
              ))}
              <tr data-kind="sum">
                <th scope="row">Total</th>
                {components.map((component) => (
                  <Count key={component.offerId} value={absencesOf(component)?.absences} dash />
                ))}
                <Count value={frequency?.absences} sum dash />
              </tr>
            </tbody>
          </table>
          <dl className="record-sheet__side">
            <Figure
              label="Dias letivos"
              value={schoolDays === null ? null : COUNT_V1.format(schoolDays)}
            />
            <Figure
              label="Aulas recebidas no ano"
              value={frequency ? COUNT_V1.format(frequency.lessons - frequency.absences) : null}
              detail={frequency ? `de ${COUNT_V1.format(frequency.lessons)} dadas` : null}
            >
              <Meter share={presence ?? 0} />
            </Figure>
            <Figure
              label="Faltas no ano"
              value={frequency ? COUNT_V1.format(frequency.absences) : null}
            >
              <Months months={frequency?.months ?? Array.from({ length: 12 }, () => null)} />
            </Figure>
            <Figure
              label="Presença"
              value={presence === null ? null : PERCENT_V1.format(presence)}
              ring={presence}
            />
          </dl>
        </div>

        <footer className="record-sheet__foot">
          <p>
            {SCHOOL_PLACE_V1}, {TODAY_V1.format(referenceDayV1(referenceDate))}.
          </p>
          <div>
            <span>Secretaria escolar</span>
            <span>Direção</span>
          </div>
        </footer>
      </article>
    </div>
  );
});
