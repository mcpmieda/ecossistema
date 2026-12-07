import type { ReactNode } from 'react';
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
import type { StudentSheetV1 } from './use-student-records-v1';

const SCHOOL_PLACE_V1 = 'Medeiros Neto – BA';
const TODAY_V1 = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' });
const PERCENT_V1 = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const POINTS_V1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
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
const percentV1 = (year: { lessons: number | null; absences: number | null } | null | undefined) =>
  year?.lessons && year.absences !== null
    ? PERCENT_V1.format(1 - year.absences / year.lessons)
    : null;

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
          <th key={component.offerId} scope="col" className="record-table__subject">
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
function Count({ value, sum }: Readonly<{ value: number | null | undefined; sum?: boolean }>) {
  return (
    <td data-zero={value === 0 || undefined} data-sum={sum || undefined}>
      {value}
    </td>
  );
}
function Figure({ label, value }: Readonly<{ label: string; value: ReactNode }>) {
  return (
    <div className="record-figure">
      <dt>{label}</dt>
      <dd>{value ?? '–'}</dd>
    </div>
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
export function StudentRecordSheetV1({ sheet }: Readonly<{ sheet: StudentSheetV1 }>) {
  const { student, classGroup, year, regime, schoolDays } = sheet;
  const { profile, frequency, components } = student;
  // The attendance names a subject by its official name; a component may be written another way.
  const bySubject = new Map(frequency?.subjects.map((item) => [item.subject, item]));
  const absencesOf = (component: CouncilComponentV3) =>
    bySubject.get(officialSubjectV1(component.subject));
  const sport = frequency?.subjects.find((item) => /F[IÍ]SICA/iu.test(item.subject));
  const points = (milli: number) => POINTS_V1.format(milli / 1000);
  const letterhead = useSchoolLetterheadV1();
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
            </tbody>
            <tbody>
              <Marks label="Nota final" components={components} grade={finalGradeV3} kind="final" />
            </tbody>
          </table>
          <div className="record-sheet__side">
            <p className="record-seal" data-tone={situationToneV1(student.situation)}>
              <span>Situação</span>
              <strong>{situationLabelV1(student.situation)}</strong>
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
                  <td>{points(regime.reduce((sum, term) => sum + term.minimumMilli, 0))}</td>
                  <td>{points(regime.reduce((sum, term) => sum + term.maximumMilli, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <table className="record-table">
            <Subjects title="Frequência" components={components} last="Faltas" />
            <tbody>
              {MONTHS_V1.map((month, index) => (
                <tr key={month}>
                  <th scope="row">{month}</th>
                  {components.map((component) => (
                    <Count key={component.offerId} value={absencesOf(component)?.months[index]} />
                  ))}
                  <Count value={frequency?.months[index]} sum />
                </tr>
              ))}
              <tr data-kind="sum">
                <th scope="row">Total</th>
                {components.map((component) => (
                  <Count key={component.offerId} value={absencesOf(component)?.absences} />
                ))}
                <Count value={frequency?.absences} sum />
              </tr>
            </tbody>
          </table>
          <dl className="record-sheet__side">
            <Figure label="Dias letivos" value={schoolDays} />
            <Figure label="Aulas dadas no ano" value={frequency?.lessons} />
            <Figure label="Faltas no ano" value={frequency?.absences} />
            <Figure label="Presença" value={percentV1(frequency)} />
            <Figure label="Aulas de Educação Física" value={sport?.lessons} />
            <Figure label="Presença em Educação Física" value={percentV1(sport)} />
          </dl>
        </div>

        <footer className="record-sheet__foot">
          <p>
            {SCHOOL_PLACE_V1}, {TODAY_V1.format(new Date())}.
          </p>
          <div>
            <span>Secretaria escolar</span>
            <span>Direção</span>
          </div>
        </footer>
      </article>
    </div>
  );
}
