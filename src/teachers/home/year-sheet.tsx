import { CircleAlert, ListChecks } from 'lucide-react';
import { useState } from 'react';
import type { FinalV1, RecoveryMarkV1 } from '../../../shared/teachers/portal-v1';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import {
  pointsText,
  shortDay,
  type ClassTerm,
  type ClassYear,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { subjectName } from '../subjects';
import { Face } from '../ui';
import type { Shown } from './assistant';
import { ENDED_AS, isEnding, recoveryTold } from './measures';
import { ENDS } from './recoveries';
import { passingShare, round, standingOf, type Standing } from './standing';
import './year-sheet.css';

const isFailed = ({ result }: FinalV1) => ENDED_AS.failed.some((one) => one === result);
/** Under the name of a trimester: whether it goes on. */
export function stateOf({ state, from }: Term): string {
  if (state === 'ahead') return from ? `começa ${shortDay(from)}` : 'não começou';
  return state === 'open' ? 'em andamento' : 'fechado';
}
/** How a student is in the year, in a word or two, and the colour of it; null while it is read. Nobody passed nor
 * failed before it ended: whoever has no end by then has it by their status, or it could not be read. */
function situationOf(
  { level, missing }: Standing,
  min: number,
  { ends }: ClassYear,
  end: FinalV1 | undefined,
): readonly [text: string, tone?: string] | null {
  if (end?.result === 'to-come') return ['Em recuperação', 'waiting'];
  if (end) return ENDS[end.result];
  if (isEnding()) return ends === undefined ? null : ['–'];
  if (level === 'none') return ['Sem nota'];
  if (level === 'below') return ['Abaixo', level];
  return [missing ? 'Na média' : `Já tem ${pointsText(min)}`, level];
}

/** What a student has in a trimester, which opens there and, under it, the final recovery they took of it. */
function InTerm({
  student,
  term,
  recovery,
  onOpen,
}: Readonly<{
  student: Student;
  term: ClassTerm;
  recovery: RecoveryMarkV1 | undefined;
  onOpen: () => void;
}>) {
  const label = `${term.id}º tri`;
  if (term.state === 'ahead')
    return (
      <span data-label={label} aria-label={`${term.name}: ${stateOf(term)}`}>
        –
      </span>
    );
  const { sum, level } = standingOf(student, term);
  const text = sum === null ? 'sem nota' : pointsText(sum);
  const isTaken = recovery !== undefined;
  return (
    <button
      type="button"
      data-label={label}
      aria-label={`${term.name}: ${text}${isTaken ? `, recuperação: ${recoveryTold(recovery)}` : ''}`}
      onClick={onOpen}
    >
      <b data-level={level}>{sum === null ? '–' : text}</b>
      {isTaken ? <small>rec. {recovery === null ? '–' : recoveryTold(recovery)}</small> : null}
    </button>
  );
}

function Line({
  student,
  term,
  year,
  isFound,
  onStudent,
  onTerm,
}: Readonly<{
  student: Student;
  term: ClassTerm;
  year: ClassYear;
  /** Whether it answers what was asked to the robot; nothing while nothing was. */
  isFound: boolean | undefined;
  onStudent: () => void;
  onTerm: (term: Term) => void;
}>) {
  const standing = standingOf(student, term);
  const { sum, left } = standing;
  const end = year.ends?.[student.id];
  const situation = situationOf(standing, term.min, year, end);
  const [text, tone] = situation ?? [];
  // With the final recovery, which is not in the sum.
  const after = end && end.total !== sum ? end.total : null;
  const missing = after === null ? standing.missing : Math.max(0, round(term.min - after));
  const absences = year.absences?.[student.id] ?? '–';
  return (
    <tr data-student={student.id} data-tone={tone} data-found={isFound}>
      <td>
        {/* The name, right after it, is the button that is said. */}
        <button type="button" tabIndex={-1} aria-hidden="true" onClick={onStudent}>
          <small>{student.number}</small>
          <Face student={student} size="sm" />
        </button>
      </td>
      <th scope="row">
        <button type="button" onClick={onStudent}>
          <span>{student.name}</span>
        </button>
      </th>
      {year.terms.map((one) => (
        <td key={one.id}>
          <InTerm
            student={student}
            term={one}
            recovery={end?.taken?.find(({ term: of }) => of === one.id)?.mark}
            onOpen={() => onTerm(one)}
          />
        </td>
      ))}
      <td data-mark-column="total" data-label="Ano">
        <b data-level={standing.level}>{sum === null ? '–' : pointsText(sum)}</b>
        {after === null ? null : <small>depois {pointsText(after)}</small>}
      </td>
      <td data-label="Falta" data-quiet="true" data-far={missing > left}>
        {missing ? pointsText(missing) : '✓'}
      </td>
      <td data-label="Faltas" data-quiet="true">
        {year.absences === undefined ? <i aria-label="Lendo" /> : absences}
      </td>
      <td>{situation ? <em data-tone={tone}>{text}</em> : <i aria-label="Lendo" />}</td>
    </tr>
  );
}

/** The class in the whole year, which is only seen: each trimester, all of them together, what is missing to
 * pass, the absences and how each one is. A grade is typed in its trimester, a touch away. */
export function YearSheet({
  group,
  students,
  term,
  year,
  phone,
  shown,
  onStudent,
  onTerm,
}: Readonly<{
  group: SchoolClass;
  students: readonly Student[];
  /** The year, in the place of a trimester, and what only it has. */
  term: ClassTerm;
  year: ClassYear;
  phone: boolean;
  shown: Shown | null;
  onStudent: (id: string) => void;
  /** Opens a trimester on a student. */
  onTerm: (term: Term, student: string) => void;
}>) {
  const [isFew, setFew] = useState(false);
  const found = shown?.found.size ? shown.found : null;
  const { ends } = year;
  /** Whoever did not pass or, before the year ends, is below. */
  const few = students.filter((student) => {
    const end = ends?.[student.id];
    return ends ? end && isFailed(end) : standingOf(student, term).level === 'below';
  });
  const least = `${Math.round(passingShare(term))}%`;
  const about = phone ? 'Abaixo' : `Abaixo de ${least}`;
  const lines = isFew && !found ? few : students;
  const heads = [
    ...year.terms.map((one) => ({ name: `${one.id}º tri`, about: stateOf(one) })),
    { name: 'Ano', about: `de ${pointsText(term.max)}` },
    { name: 'Falta', about: `para ${pointsText(term.min)}` },
    { name: 'Faltas', about: 'no ano' },
  ];
  return (
    <section className="ts-sheet ts-year" aria-label={`Notas do ${group.label} no ano`}>
      <header>
        <h1>
          {group.label}
          <small>{subjectName(group.subject)}</small>
        </h1>
        <FilterTagsV1
          inline
          single
          label="Mostrar"
          selected={new Set([isFew ? 'poucos' : 'todos'])}
          onChange={(keys) => setFew([...keys][0] === 'poucos')}
          options={[
            {
              id: 'todos',
              label: 'Todos',
              icon: <ListChecks size={13} aria-hidden />,
              count: students.length,
            },
            {
              id: 'poucos',
              label: ends ? 'Não passaram' : about,
              icon: <CircleAlert size={13} aria-hidden />,
              count: few.length,
            },
          ]}
        />
      </header>
      {ends === null ? (
        <p role="status">Sem conexão: não deu para ler como o ano terminou.</p>
      ) : null}
      {lines.length ? (
        <table className="ts-grades">
          <thead>
            <tr>
              <th scope="col">Nº</th>
              <th scope="col">Aluno</th>
              {heads.map(({ name, about }) => (
                <th key={name} scope="col">
                  {name}
                  <small>{about}</small>
                </th>
              ))}
              <th scope="col">Situação</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((student) => (
              <Line
                key={student.id}
                student={student}
                term={term}
                year={year}
                isFound={found?.has(student.id)}
                onStudent={() => onStudent(student.id)}
                onTerm={(one) => onTerm(one, student.id)}
              />
            ))}
          </tbody>
        </table>
      ) : (
        <p className="ts-none">Ninguém aqui. Tudo em dia.</p>
      )}
    </section>
  );
}
