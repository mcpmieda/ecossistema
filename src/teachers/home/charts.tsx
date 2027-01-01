import type { CSSProperties } from 'react';
import { markOf, pointsText, type ClassTerm, type Student } from '../school';
import {
  forAll,
  hasStarted,
  levelIn,
  meanOf,
  passingShare,
  round,
  standingOf,
  total,
  type Level,
} from './standing';

type Bar = { id: string; name: string; mean: number; levels: readonly Level[] };
/** How many students are at the least to pass or more, how many below and how many still have no grade, in each
 * thing they are graded in: a line for each, that a class with many of them, and long names, still fits. */
function Bars({ bars, onPick }: Readonly<{ bars: readonly Bar[]; onPick: (id: string) => void }>) {
  if (!bars.length) return null;
  return (
    <div className="tc-bars">
      {bars.map(({ id, name, mean, levels }) => {
        const many = (['passing', 'below', 'none'] as const).map((level) => ({
          level,
          value: levels.filter((one) => one === level).length,
        }));
        const [passing, below, none] = many;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            title={name}
            aria-label={`${name}: ${passing!.value} na média, ${below!.value} abaixo, ${none!.value} sem nota`}
          >
            <b>{name}</b>
            <small>média {pointsText(mean)}</small>
            <span aria-hidden="true">
              {many.map(({ level, value }) =>
                value ? (
                  <i key={level} data-level={level} style={{ flexGrow: value }}>
                    {value}
                  </i>
                ) : null,
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** In each assessment of a trimester. */
export function MarkBars({
  students,
  term,
  onMark,
}: Readonly<{ students: Student[]; term: ClassTerm; onMark: (part: string) => void }>) {
  const bars = forAll(term)
    .filter(({ id }) => hasStarted(students, id))
    .map((part) => ({
      id: part.id,
      name: part.name,
      mean: meanOf(students, part)!,
      levels: students.map((student) => levelIn(markOf(student, part.id), part, term)),
    }));
  return <Bars bars={bars} onPick={onMark} />;
}
/** In each trimester of the year that has a grade. */
export function TermBars({
  students,
  terms,
  onTerm,
}: Readonly<{
  students: Student[];
  terms: readonly ClassTerm[];
  onTerm: (term: ClassTerm) => void;
}>) {
  const bars = terms.flatMap((term) => {
    const standings = students.map((student) => standingOf(student, term));
    const sums = standings.flatMap(({ sum }) => sum ?? []);
    if (!sums.length) return [];
    const levels = standings.map(({ level }) => level);
    const mean = round(total(sums) / sums.length);
    return [{ id: String(term.id), name: term.name, mean, levels }];
  });
  return (
    <Bars bars={bars} onPick={(id) => onTerm(terms.find((term) => String(term.id) === id)!)} />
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
