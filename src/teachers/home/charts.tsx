import type { CSSProperties } from 'react';
import { MARKS, type MarkId, type Student, type Term } from '../sample-data';
import { hasStarted, levelIn, MARK_NAMES, short, meanOf, standingOf, type Level } from './standing';

const NAMES: Record<MarkId, string> = {
  atividades: 'Ativ.',
  avaliacao: 'Aval.',
  simulado: 'Sim.',
};
const count = (students: readonly Student[], id: MarkId, max: number, level: Level) =>
  students.filter(({ marks }) => levelIn(marks[id], max) === level).length;

/** Of each assessment, how many students are at 60% or more, how many below and how many still have
 * no grade: the bars of the Desempenho. */
export function MarkBars({
  students,
  onMark,
}: Readonly<{ students: Student[]; onMark: (mark: MarkId) => void }>) {
  const bars = MARKS.filter(({ id }) => hasStarted(students, id)).map(({ id, max }) => ({
    id,
    mean: meanOf(students, id)!,
    many: (['passing', 'below', 'none'] as const).map((level) => ({
      level,
      value: count(students, id, max, level),
    })),
  }));
  const top = Math.max(1, ...bars.flatMap(({ many }) => many.map(({ value }) => value)));
  if (!bars.length) return null;
  return (
    <div className="tc-bars">
      {bars.map(({ id, mean, many }) => {
        const [passing, below, none] = many;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onMark(id)}
            aria-label={`${MARK_NAMES[id]}: ${passing!.value} com 60% ou mais, ${below!.value} abaixo, ${none!.value} sem nota`}
          >
            <span aria-hidden="true">
              {many.map(({ level, value }) =>
                value ? (
                  <i
                    key={level}
                    data-level={level}
                    style={{ '--tall': value / top } as CSSProperties}
                  >
                    <em>{value}</em>
                  </i>
                ) : null,
              )}
            </span>
            <b>{NAMES[id]}</b>
            <small>média {short(mean)}</small>
          </button>
        );
      })}
    </div>
  );
}

/** How much of the class is at 60% or more, in a ring with the rest. */
export function ClassRing({ students, term }: Readonly<{ students: Student[]; term: Term }>) {
  const levels = students.map((student) => standingOf(student, term).level);
  const many = (level: Level) => levels.filter((item) => item === level).length;
  const [good, below] = [many('passing'), many('below')];
  const share = (value: number) => (value / Math.max(1, students.length)) * 100;
  return (
    <figure
      className="tc-ring"
      style={{ '--good': `${share(good)}%`, '--below': `${share(good + below)}%` } as CSSProperties}
    >
      <div>
        <strong>{Math.round(share(good))}%</strong>
        com 60%
      </div>
      <figcaption>
        <span data-level="passing">
          <b>{good}</b> bem
        </span>
        <span data-level="below">
          <b>{below}</b> abaixo
        </span>
        {many('none') ? (
          <span data-level="none">
            <b>{many('none')}</b> sem nota
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
