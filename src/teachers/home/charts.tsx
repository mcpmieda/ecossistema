import type { CSSProperties } from 'react';
import { markOf, type ClassTerm, type Student } from '../school';
import {
  hasStarted,
  levelIn,
  meanOf,
  passingShare,
  short,
  standingOf,
  type Level,
} from './standing';

/** Of each assessment, how many students are at the least to pass or more, how many below and how
 * many still have no grade: the bars of the Desempenho. */
export function MarkBars({
  students,
  term,
  onMark,
}: Readonly<{ students: Student[]; term: ClassTerm; onMark: (part: string) => void }>) {
  const bars = term.parts
    .filter(({ id }) => hasStarted(students, id))
    .map((part) => ({
      id: part.id,
      name: part.name,
      mean: meanOf(students, part)!,
      many: (['passing', 'below', 'none'] as const).map((level) => ({
        level,
        value: students.filter((student) => levelIn(markOf(student, part.id), part, term) === level)
          .length,
      })),
    }));
  const top = Math.max(1, ...bars.flatMap(({ many }) => many.map(({ value }) => value)));
  if (!bars.length) return null;
  return (
    <div className="tc-bars">
      {bars.map(({ id, name, mean, many }) => {
        const [passing, below, none] = many;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onMark(id)}
            title={name}
            aria-label={`${name}: ${passing!.value} na média, ${below!.value} abaixo, ${none!.value} sem nota`}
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
            <b>{name}</b>
            <small>média {short(mean)}</small>
          </button>
        );
      })}
    </div>
  );
}

/** How much of the class is at the least to pass or more, in a ring with the rest. */
export function ClassRing({ students, term }: Readonly<{ students: Student[]; term: ClassTerm }>) {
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
        <strong>{Math.round(share(good))}%</strong> com {Math.round(passingShare(term))}%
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
