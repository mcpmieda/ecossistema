import { SCHOOL_LOGO_SRC_V1, SCHOOL_NAME_V1 } from '../../../shared/brand/school-mark-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import { finalGradeV3, reportMarkV3, type CouncilGradeV3 } from '../council/council-marks-v3';
import type { StudentSheetV1 } from './use-student-records-v1';

const SCHOOL_PLACE_V1 = 'Medeiros Neto – BA';
const TODAY_V1 = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' });
const PERCENT_V1 = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const MONTHS_V1 = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;
const TERMS_V1 = ['1º tri', '2º tri', '3º tri'] as const;

/** How the year ended, for the colour of its seal. */
export function situationToneV1(situation: string): 'success' | 'danger' | 'neutral' {
  if (situation.startsWith('APROVADO')) return 'success';
  return situation.startsWith('REPROVADO') ? 'danger' : 'neutral';
}
/** "APROVADO DIRETO" as "Aprovado direto". */
export const situationLabelV1 = (situation: string) =>
  situation.charAt(0) + situation.slice(1).toLocaleLowerCase('pt-BR');

function Mark({ grade, strong }: Readonly<{ grade: CouncilGradeV3; strong?: boolean }>) {
  return (
    <td data-level={grade.level} data-strong={strong || undefined}>
      {reportMarkV3(grade)}
    </td>
  );
}
/** A line of the enrolment data, or two; blank when the school's records brought nothing. */
function Field({
  label,
  value,
  second,
  wide,
}: Readonly<{
  label: string;
  value: string | null | undefined;
  /** Given, even when empty, for a field of two lines. */
  second?: string | null;
  wide?: boolean;
}>) {
  return (
    <div className="record-field" data-wide={wide || undefined}>
      <dt>{label}</dt>
      <dd>{value}</dd>
      {second === undefined ? null : <dd>{second}</dd>}
    </div>
  );
}

/** One student's year on an A4 sheet: the same on screen and on paper. Every measure follows the
 * sheet's width, so the preview is the page itself, smaller. */
export function StudentRecordSheetV1({ sheet }: Readonly<{ sheet: StudentSheetV1 }>) {
  const { student, classGroup, year } = sheet;
  const { profile, frequency } = student;
  const birth = profile?.birthDate?.split('-').reverse().join('/');
  return (
    <div className="record-page">
      <article className="record-sheet" aria-label={`Ficha de ${student.name}`}>
        <header className="record-sheet__band">
          <img src={SCHOOL_LOGO_SRC_V1} alt="" />
          <div>
            <p className="record-sheet__school">{SCHOOL_NAME_V1}</p>
            <h3>Ficha individual do aluno</h3>
          </div>
          <p className="record-sheet__year">
            <span>Ano letivo</span>
            {year}
          </p>
        </header>
        <div className="record-sheet__body">
          <section className="record-sheet__student">
            <LinkedStudentPhotoAvatarV1
              decorative
              size="lg"
              loading="eager"
              className="record-sheet__photo"
              fallbackTone={0}
              subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
            />
            <div className="record-sheet__identity">
              <p className="record-sheet__name">{student.name}</p>
              <p className="record-sheet__class">
                <span>{classGroup.name}</span>
                <span>Nº {student.number}</span>
              </p>
            </div>
            <p className="record-sheet__seal" data-tone={situationToneV1(student.situation)}>
              <span>Situação</span>
              {situationLabelV1(student.situation)}
            </p>
          </section>

          <section className="record-sheet__block">
            <h4>Dados do aluno</h4>
            <dl className="record-sheet__fields">
              <Field label="Nascimento" value={birth} />
              <Field label="Naturalidade" value={profile?.birthPlace} />
              <Field
                label="Filiação"
                value={profile?.filiation[0]}
                second={profile?.filiation[1] ?? null}
                wide
              />
              <Field label="Endereço" value={profile?.address} wide />
            </dl>
          </section>

          <section className="record-sheet__block">
            <h4>Rendimento escolar</h4>
            <table className="record-sheet__marks">
              <thead>
                <tr>
                  <th scope="col">Componente curricular</th>
                  {TERMS_V1.map((term) => [
                    <th key={term} scope="col">
                      {term}
                    </th>,
                    <th key={term + 'rec'} scope="col" data-rec>
                      REC
                    </th>,
                  ])}
                  <th scope="col">Nota final</th>
                </tr>
              </thead>
              <tbody>
                {student.components.map((component) => (
                  <tr key={component.offerId}>
                    <th scope="row">{component.subject}</th>
                    {TERMS_V1.map((label, term) => [
                      <Mark key={label} grade={component.terms[term]!} />,
                      <Mark key={label + 'rec'} grade={component.termRecoveries[term]!} />,
                    ])}
                    <Mark grade={finalGradeV3(component)} strong />
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {frequency ? (
            <section className="record-sheet__block">
              <h4>Frequência anual</h4>
              <div className="record-sheet__frequency">
                <ol>
                  {MONTHS_V1.map((month, index) => (
                    <li key={month}>
                      <span>{month}</span>
                      {frequency.months[index] ?? '–'}
                    </li>
                  ))}
                </ol>
                <dl>
                  <div>
                    <dt>Aulas</dt>
                    <dd>{frequency.lessons}</dd>
                  </div>
                  <div>
                    <dt>Faltas</dt>
                    <dd>{frequency.absences}</dd>
                  </div>
                  <div data-strong>
                    <dt>Frequência</dt>
                    <dd>
                      {frequency.lessons
                        ? PERCENT_V1.format(1 - frequency.absences / frequency.lessons)
                        : '–'}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          ) : null}

          <footer className="record-sheet__foot">
            <p>
              {SCHOOL_PLACE_V1}, {TODAY_V1.format(new Date())}.
            </p>
            <div>
              <span>Secretaria escolar</span>
              <span>Direção</span>
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
}
