import type { ReactNode } from 'react';
import { SCHOOL_LOGO_SRC_V1 } from '../../../shared/brand/school-mark-v1';
import { SCHOOL_CARD_NAME_LINES_V1 } from '../../../shared/brand/school-name-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import {
  finalGradeV3,
  reportMarkV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from '../council/council-marks-v3';
import type { StudentSheetV1 } from './use-student-records-v1';

const SCHOOL_PLACE_V1 = 'Medeiros Neto - BA';
const SCHOOL_ADDRESS_V1 = `Rua Clidenor de Oliveira, S/N, Centro. ${SCHOOL_PLACE_V1}`;
const TODAY_V1 = new Intl.DateTimeFormat('pt-BR');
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

const percentV1 = (year: { lessons: number; absences: number } | null | undefined) =>
  year?.lessons ? PERCENT_V1.format(1 - year.absences / year.lessons) : null;

/** A table of the sheet with a column for each component: its title in the corner, the
 * components' names standing, and the rows given. */
function Matrix({
  title,
  components,
  last,
  children,
}: Readonly<{
  title: string;
  components: readonly CouncilComponentV3[];
  /** The heading of one more column, after the components. */
  last?: string;
  children: ReactNode;
}>) {
  return (
    <table className="record-matrix">
      <thead>
        <tr>
          <th scope="col" className="record-matrix__title">
            {title}
          </th>
          {components.map((component) => (
            <th key={component.offerId} scope="col" className="record-matrix__subject">
              <span>{component.subject}</span>
            </th>
          ))}
          {last === undefined ? null : (
            <th scope="col" className="record-matrix__subject">
              <span>{last}</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}
/** A row of marks, one for each component. */
function Marks({
  label,
  components,
  grade,
  strong,
}: Readonly<{
  label: string;
  components: readonly CouncilComponentV3[];
  grade: (component: CouncilComponentV3) => CouncilGradeV3;
  strong?: boolean;
}>) {
  return (
    <tr data-strong={strong || undefined}>
      <th scope="row">{label}</th>
      {components.map((component) => {
        const mark = grade(component);
        return (
          <td key={component.offerId} data-level={mark.level}>
            {reportMarkV3(mark)}
          </td>
        );
      })}
    </tr>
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

/** One student's year on an A4 sheet: the same on screen and on paper. Every measure follows the
 * sheet's width, so the preview is the page itself, smaller. */
export function StudentRecordSheetV1({ sheet }: Readonly<{ sheet: StudentSheetV1 }>) {
  const { student, classGroup, year, regime, schoolDays } = sheet;
  const { profile, frequency, components } = student;
  const birth = profile?.birthDate?.split('-').reverse().join('/');
  const subjects = new Map(frequency?.subjects.map((item) => [item.subject, item]));
  const sport = frequency?.subjects.find((item) => /F[IÍ]SICA/iu.test(item.subject))?.year;
  const points = (milli: number) => POINTS_V1.format(milli / 1000);
  return (
    <div className="record-page">
      <article className="record-sheet" aria-label={`Ficha de ${student.name}`}>
        <header className="record-sheet__head">
          <div className="record-sheet__band">
            <img src={SCHOOL_LOGO_SRC_V1} alt="" />
            <p>
              <span>{SCHOOL_CARD_NAME_LINES_V1[0]}</span>
              <strong>{SCHOOL_CARD_NAME_LINES_V1[1]}</strong>
            </p>
          </div>
          <p className="record-sheet__address">{SCHOOL_ADDRESS_V1}</p>
          <div className="record-sheet__title">
            <h3>Ficha individual do aluno</h3>
            <p>Ensino Fundamental Anos Finais</p>
            <p className="record-sheet__year">{year}</p>
          </div>
        </header>

        <section className="record-sheet__student">
          <h4>
            <span>Aluno</span>
            <strong>{student.name}</strong>
            <span>
              {classGroup.name} · Nº {student.number}
            </span>
          </h4>
          <div>
            <LinkedStudentPhotoAvatarV1
              decorative
              size="lg"
              loading="eager"
              className="record-sheet__photo"
              fallbackTone={0}
              subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
            />
            <dl>
              <div>
                <dt>Nascimento</dt>
                <dd>{birth}</dd>
              </div>
              <div>
                <dt>Naturalidade</dt>
                <dd>{profile?.birthPlace}</dd>
              </div>
              <div>
                <dt>Filiação</dt>
                <dd>
                  {profile?.filiation.map((name) => (
                    <span key={name}>{name}</span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Residência</dt>
                <dd>{profile?.address}</dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="record-sheet__grid">
          <Matrix title="Aproveitamento anual" components={components}>
            {TERMS_V1.map((label, term) => (
              <Marks
                key={label}
                label={label}
                components={components}
                grade={(component) => component.terms[term]!}
              />
            ))}
            <Marks
              label="Total"
              components={components}
              grade={(component) => component.annual}
              strong
            />
          </Matrix>
          <p className="record-sheet__seal" data-tone={situationToneV1(student.situation)}>
            <span>Situação</span>
            <strong>{student.situation}</strong>
          </p>

          <Matrix title="Recuperação" components={components}>
            {TERMS_V1.map((label, term) => (
              <Marks
                key={label}
                label={label}
                components={components}
                grade={(component) => component.termRecoveries[term]!}
              />
            ))}
          </Matrix>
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

          <table className="record-matrix record-matrix--final">
            <tbody>
              <Marks label="Nota final" components={components} grade={finalGradeV3} />
            </tbody>
          </table>
          <span />

          <Matrix title="Frequência" components={components} last="Faltas">
            {MONTHS_V1.map((month, index) => (
              <tr key={month}>
                <th scope="row">{month}</th>
                {components.map((component) => (
                  <td key={component.offerId}>{subjects.get(component.subject)?.months[index]}</td>
                ))}
                <td>{frequency?.months[index]}</td>
              </tr>
            ))}
            <tr data-strong>
              <th scope="row">Total</th>
              {components.map((component) => (
                <td key={component.offerId}>{subjects.get(component.subject)?.year?.absences}</td>
              ))}
              <td>{frequency?.absences}</td>
            </tr>
          </Matrix>
          <dl className="record-sheet__figures">
            <Figure label="Total de dias letivos" value={schoolDays} />
            <Figure label="Total anual de aulas dadas" value={frequency?.lessons} />
            <Figure label="Total anual de faltas" value={frequency?.absences} />
            <Figure label="Percentual de presença" value={percentV1(frequency)} />
            <Figure label="Total anual de aulas de Educação Física" value={sport?.lessons} />
            <Figure label="Percentual de presença em Educação Física" value={percentV1(sport)} />
          </dl>
        </div>

        <footer className="record-sheet__foot">
          <p>
            {SCHOOL_PLACE_V1}, {TODAY_V1.format(new Date())}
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
