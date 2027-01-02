import type { CSSProperties, ReactNode } from 'react';
import { pointsText, type Mark } from '../../school';
import { subjectName } from '../../subjects';
import { movedLine } from '../changes';
import { endTold, many } from '../measures';
import { MANY_ABSENCES, outlook } from '../standing';
import { Tile } from './board';
import type { Guide } from './guide';
import { Portraits, type Act } from './living';
import type { OfSubject } from './one';
import { sayingOf } from './pieces';

const markText = (mark: Mark) => {
  if (mark === null) return '–';
  return mark === 'NF' ? 'não fez' : pointsText(mark);
};
const points = (mark: Mark) => (typeof mark === 'number' ? mark : 0);
const yearText = ({ total, end }: OfSubject) => {
  if (end) return endTold(end);
  if (!total) return 'Ainda sem nota';
  const { sum, missing } = total;
  const left = missing ? `faltam ${pointsText(missing)}` : 'já passou';
  return `${pointsText(sum)} no ano, ${left}`;
};
const placeText = (behind: number, others: number) => {
  if (!others) return 'Só há nota desse aluno';
  if (behind === others) return 'O maior aproveitamento da turma';
  return behind ? `À frente de ${behind} dos ${others} colegas` : 'O menor aproveitamento da turma';
};
const absencesText = (absences: number | null) => {
  if (absences === null) return 'As faltas do mês ainda não chegaram.';
  if (!absences) return 'Nenhuma falta no mês.';
  return `${many(absences, 'falta')} no mês${absences >= MANY_ABSENCES ? ': vale uma conversa' : ''}.`;
};

/** The grades of the trimester, one under the other, each for what it is worth. */
function Marks({ of }: Readonly<{ of: OfSubject }>) {
  return (
    <ul className="la-marks">
      {of.marks.map(({ part, mark, level, isSpared }) => (
        <li key={part.id} data-level={level}>
          <span>{part.name}</span>
          <b data-blank={mark === null || isSpared}>{isSpared ? 'não precisou' : markText(mark)}</b>
          <small>{part.max === null ? '' : `de ${pointsText(part.max)}`}</small>
          <i style={{ '--share': part.max ? points(mark) / part.max : 0 } as CSSProperties} />
        </li>
      ))}
    </ul>
  );
}
/** The three trimesters side by side, each as full as it is, with the least to pass marked. */
function Year({ of }: Readonly<{ of: OfSubject }>) {
  return (
    <ol className="la-year">
      {of.year.map(({ id, sum, level, max, min, isAhead }) => (
        <li
          key={id}
          data-ahead={isAhead}
          data-level={level}
          style={{ '--share': (sum ?? 0) / max, '--least': min / max } as CSSProperties}
        >
          <b>{sum === null ? '–' : pointsText(sum)}</b>
          <i />
          <span>{id}º tri</span>
        </li>
      ))}
    </ol>
  );
}
const lineText = ({ line }: Pick<OfSubject, 'line'>) =>
  !line || line.at < 0 ? 'Ainda sem nota' : placeText(line.at, line.shares.length - 1);
/** Everybody in the class from the least to the most, and this one among them. */
const Shares = ({ line }: Readonly<Pick<OfSubject, 'line'>>) =>
  line ? (
    <div className="la-line" aria-hidden="true">
      {line.shares.map(({ id, share, level }, index) => (
        <i
          key={id}
          data-level={level}
          data-own={index === line.at}
          style={{ '--share': share / 100 } as CSSProperties}
        />
      ))}
    </div>
  ) : null;
/** The same with what it says, in the card of a student. */
export const Line = ({ line }: Readonly<Pick<OfSubject, 'line'>>) => (
  <>
    <Shares line={line} />
    <p>{lineText({ line })}</p>
  </>
);

/** Where each thing that was written of them goes. */
export const OF_ONE = ['absences', 'parts', 'terms', 'against'] as const;
/** One student on the stage and, under it, a piece of each thing there is to know of them. */
export function actOfOne(
  subjects: readonly OfSubject[],
  id: string,
  ways: ReactNode,
  { lead, pieces }: Guide,
): Act {
  const [first] = subjects as [OfSubject];
  const { student, group, term, standing } = first;
  const { absences } = student;
  const several = subjects.length > 1;
  const nameOf = (name: string, of: OfSubject) =>
    several ? `${name}, ${subjectName(of.group.subject)}` : name;
  const look = { below: 'ajuda', passing: 'aula', none: 'escola' } as const;
  const moved = student.move ? movedLine(student, term) : '';
  const say = (...some: (string | undefined)[]) => some.filter(Boolean).join(' ');
  return {
    id,
    look: look[standing.level],
    big: standing.sum === null ? group.label : pointsText(standing.sum),
    picture: <Portraits students={[student]} />,
    title: student.name,
    line: `${group.label}, número ${student.number}. ${lead || outlook(standing, term)}`,
    isTold: !!lead || undefined,
    under: (
      <>
        {/* The grades are of a trimester. */}
        {(term.year ? [] : subjects).map((of, at) => (
          <Tile
            key={`marks ${of.group.id}`}
            id="marks"
            name={nameOf(`Notas do ${term.name}`, of)}
            say={say(pieces.parts, sayingOf(of.marks, []) || 'Ainda sem nota.')}
            isTold={!!pieces.parts}
            span={5}
            at={at}
          >
            <Marks of={of} />
          </Tile>
        ))}
        {subjects.map((of, at) => (
          <Tile
            key={`year ${of.group.id}`}
            id="year"
            name={nameOf('No ano', of)}
            say={say(pieces.terms, `${yearText(of)}.`)}
            isTold={!!pieces.terms}
            span={several || term.year ? 5 : 4}
            at={at + 2}
          >
            <Year of={of} />
          </Tile>
        ))}
        <Tile
          id="absences"
          name="Faltas"
          say={say(pieces.absences, absencesText(absences))}
          isTold={!!pieces.absences}
          span={3}
          at={4}
        >
          <strong data-level={(absences ?? 0) >= MANY_ABSENCES ? 'below' : undefined}>
            {absences ?? '–'}
          </strong>
        </Tile>
        {subjects.map((of, at) => (
          <Tile
            key={`line ${of.group.id}`}
            id="line"
            name={nameOf('Na turma', of)}
            say={say(pieces.against, `${lineText(of)}.`)}
            isTold={!!pieces.against}
            span={moved ? 7 : 12}
            at={at + 5}
          >
            <Shares line={of.line} />
          </Tile>
        ))}
        {moved ? <Tile id="moved" name="Troca de turma" say={moved} span={5} at={7} /> : null}
        {ways}
      </>
    ),
  };
}
