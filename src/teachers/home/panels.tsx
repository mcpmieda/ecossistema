import { Button } from '@heroui/react';
import type { CSSProperties, PointerEvent } from 'react';
import { ChevronRight, Table2 } from 'lucide-react';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import {
  isMissing,
  pointsText,
  takesGrades,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { Face } from '../ui';
import {
  averageShare,
  byShare,
  markItems,
  passingShare,
  standingOf,
  type Lens,
  type Level,
  type Standing,
} from './standing';
import { steady } from './steady';

export type SetMark = (student: string, part: string, value: Mark) => void;

type Listed = { student: Student; standing: Standing };
/** Pointing at a student, wherever the name is, has the light on them in the room. */
type Point = (id: string | null) => void;
const pointing = (onPoint: Point, id: string) => ({
  onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && onPoint(id),
  onPointerLeave: () => onPoint(null),
});

/** The whole class in one line: each student as high as what they got of what was graded, from the
 * furthest behind to the best, over the least to pass. */
function Skyline({
  all,
  least,
  onPoint,
  onStudent,
}: Readonly<{
  all: Listed[];
  /** The least to pass, in %. */
  least: number;
  onPoint: Point;
  onStudent: (id: string) => void;
}>) {
  return (
    <div
      className="tr-skyline"
      aria-hidden="true"
      style={{ '--least': `${least}%` } as CSSProperties}
    >
      {[...all]
        .sort((a, b) => (a.standing.share ?? -1) - (b.standing.share ?? -1))
        .map(({ student, standing: { level, share } }) => (
          <button
            key={student.id}
            type="button"
            tabIndex={-1}
            title={[student.name, share === null ? 'sem nota' : `${Math.round(share)}%`].join(': ')}
            data-level={level}
            style={{ '--share': `${share ?? 0}%` } as CSSProperties}
            onClick={() => onStudent(student.id)}
            {...pointing(onPoint, student.id)}
          />
        ))}
    </div>
  );
}

/** The same one for every line, which is not drawn again with them. */
const GO = <ChevronRight size={14} aria-hidden="true" />;
const ToSheet = steady(function ToSheet({
  takes,
  onPress,
}: Readonly<{ takes: boolean; onPress: () => void }>) {
  return (
    <Button fullWidth size="sm" onPress={onPress}>
      <Table2 size={15} aria-hidden="true" />
      {takes ? 'Digitar na tabela' : 'Ver a tabela'}
    </Button>
  );
});

/** Beside the room: how the class is, and who to look at first. */
export const ClassPanel = steady(function ClassPanel({
  group,
  students,
  term,
  part,
  onMark,
  lens,
  onLens,
  onPoint,
  onStudent,
  onSheet,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: ClassTerm;
  part: Part | undefined;
  onMark: (part: string) => void;
  lens: Lens;
  onLens: (lens: Lens) => void;
  onPoint: Point;
  onStudent: (id: string) => void;
  onSheet: () => void;
}>) {
  const all = students.map((student) => ({ student, standing: standingOf(student, term) }));
  const count = (level: Level) => all.filter(({ standing }) => standing.level === level).length;
  const average = averageShare(all.map(({ standing }) => standing));
  const typing = lens === 'falta';
  const listed = typing
    ? all.filter(({ student }) => part && isMissing(student, part))
    : all
        .filter(({ standing }) => standing.needsHelp)
        .sort((a, b) => byShare(a.standing, b.standing));
  const marks = markItems(students, term);
  const tally = [
    { level: 'passing', text: `com ${Math.round(passingShare(term))}% ou mais` },
    { level: 'below', text: 'abaixo' },
    { level: 'none', text: 'sem nota' },
  ] as const;
  return (
    <aside className="desk-panel" aria-label={`Como está o ${group.label}`}>
      <header className="tr-score">
        <p>
          <strong>{average === null ? '–' : `${Math.round(average)}%`}</strong> aproveitamento
        </p>
        <Skyline all={all} least={passingShare(term)} onPoint={onPoint} onStudent={onStudent} />
        <ul>
          {tally.map(({ level, text }) =>
            count(level) ? (
              <li key={level} data-level={level}>
                <b>{count(level)}</b> {text}
              </li>
            ) : null,
          )}
        </ul>
      </header>
      {typing && part ? (
        <div className="tr-lenses">
          <DeskChoiceV1
            label="Avaliação"
            strong
            vertical
            items={marks.map(({ id, label }) => ({ id, label }))}
            value={part.id}
            onChange={onMark}
          />
        </div>
      ) : null}
      <section className="tr-need">
        <h2>
          {typing ? 'Sem nota' : 'Precisam de ajuda'}
          <b>{listed.length}</b>
          {typing || !listed.length ? null : <small>falta para {pointsText(term.min)}</small>}
        </h2>
        {listed.length ? (
          <ul className="tr-list">
            {listed.map(({ student, standing }) => (
              <li key={student.id} data-student={student.id}>
                <button
                  type="button"
                  aria-label={[student.name, standing.reason].filter(Boolean).join(', ')}
                  onClick={() => onStudent(student.id)}
                  onFocus={(event) =>
                    event.currentTarget.matches(':focus-visible') && onPoint(student.id)
                  }
                  onBlur={() => onPoint(null)}
                  {...pointing(onPoint, student.id)}
                >
                  <Face student={student} size="sm" />
                  <span>{student.name}</span>
                  {typing ? null : (
                    <b data-level={standing.level}>
                      {standing.level === 'below'
                        ? `−${pointsText(standing.missing)}`
                        : `${student.absences} faltas`}
                    </b>
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{typing ? 'Tudo lançado.' : 'Ninguém por enquanto.'}</p>
        )}
      </section>
      {typing
        ? null
        : marks
            .filter(({ count: waiting }) => waiting)
            .map(({ id, label, count: waiting }) => (
              <button
                key={id}
                type="button"
                className="tr-waiting"
                onClick={() => {
                  onMark(id);
                  onLens('falta');
                }}
              >
                {label}
                <b>{waiting} sem nota</b>
                {GO}
              </button>
            ))}
      <ToSheet takes={takesGrades(term, group)} onPress={onSheet} />
    </aside>
  );
});
