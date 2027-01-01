import { Button } from '@heroui/react';
import { Armchair, Table2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { pointsText, type Mark } from '../../school';
import { subjectName } from '../../subjects';
import { movedLine } from '../changes';
import { endTold } from '../measures';
import { outlook } from '../panels';
import { MANY_ABSENCES } from '../standing';
import { Portraits, type Act } from './living';
import type { OfSubject } from './one';

const markText = (mark: Mark) => {
  if (mark === null) return '–';
  return mark === 'NF' ? 'não fez' : pointsText(mark);
};
const points = (mark: Mark) => (typeof mark === 'number' ? mark : 0);
const yearText = ({ total, end }: OfSubject) => {
  if (end) return endTold(end);
  if (!total) return 'Ainda sem nota';
  const { sum, missing } = total;
  return `${pointsText(sum)} no ano, ${missing ? `faltam ${pointsText(missing)}` : 'já passou'}`;
};
const placeText = (behind: number, others: number) => {
  if (!others) return 'Só há nota desse aluno';
  if (behind === others) return 'O maior aproveitamento da turma';
  return behind ? `À frente de ${behind} dos ${others} colegas` : 'O menor aproveitamento da turma';
};
const absencesText = (absences: number | null) => {
  if (absences === null) return 'Ainda não chegaram';
  return absences >= MANY_ABSENCES ? 'no mês: vale uma conversa' : 'no mês';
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
    <>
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
      <p>{yearText(of)}</p>
    </>
  );
}
/** Everybody in the class from the least to the most, and this one among them. */
function Line({ of: { line } }: Readonly<{ of: OfSubject }>) {
  if (!line) return <p>Ainda sem nota.</p>;
  const { shares, at } = line;
  return (
    <>
      <div className="la-line" aria-hidden="true">
        {shares.map(({ share, level }, index) => (
          <i
            key={index}
            data-level={level}
            data-own={index === at}
            style={{ '--share': share / 100 } as CSSProperties}
          />
        ))}
      </div>
      <p>{placeText(at, shares.length - 1)}</p>
    </>
  );
}

/** One student on the stage and, under it, a card of each thing there is to know of them. */
export function actOfOne(
  subjects: readonly OfSubject[],
  { onSheet, onRoom }: Readonly<{ onSheet: () => void; onRoom: () => void }>,
): Act {
  const [first] = subjects as [OfSubject];
  const { student, group, term, standing } = first;
  const { absences } = student;
  const several = subjects.length > 1;
  const named = (of: OfSubject) =>
    several ? <small>{subjectName(of.group.subject)}</small> : null;
  const look = { below: 'ajuda', passing: 'aula', none: 'escola' } as const;
  const moved = student.move ? movedLine(student, term) : '';
  return {
    id: `${group.label} ${student.number}`,
    look: look[standing.level],
    big: standing.sum === null ? group.label : pointsText(standing.sum),
    picture: <Portraits students={[student]} />,
    title: student.name,
    line: `${group.label}, número ${student.number}. ${outlook(standing, term)}`,
    under: (
      <div className="la-tiles">
        {subjects.map((of, at) => (
          <section
            key={of.group.id}
            className="la-tile"
            data-tile="marks"
            style={{ '--at': at } as CSSProperties}
          >
            <h3>
              {several ? subjectName(of.group.subject) : 'Notas'}
              <small>
                {of.standing.sum === null
                  ? term.name
                  : `${pointsText(of.standing.sum)} de ${pointsText(of.term.max)} no ${term.name}`}
              </small>
            </h3>
            <Marks of={of} />
          </section>
        ))}
        {subjects.map((of, at) => (
          <section
            key={of.group.id}
            className="la-tile"
            data-tile="year"
            style={{ '--at': at + 2 } as CSSProperties}
          >
            <h3>No ano {named(of)}</h3>
            <Year of={of} />
          </section>
        ))}
        <section
          className="la-tile"
          data-tile="absences"
          data-level={(absences ?? 0) >= MANY_ABSENCES ? 'below' : undefined}
          style={{ '--at': 4 } as CSSProperties}
        >
          <h3>Faltas</h3>
          <strong>{absences ?? '–'}</strong>
          <p>{absencesText(absences)}</p>
        </section>
        {subjects.map((of, at) => (
          <section
            key={of.group.id}
            className="la-tile"
            data-tile="line"
            style={{ '--at': at + 5 } as CSSProperties}
          >
            <h3>Na turma {named(of)}</h3>
            <Line of={of} />
          </section>
        ))}
        {moved ? (
          <section className="la-tile" data-tile="moved" style={{ '--at': 7 } as CSSProperties}>
            <h3>Troca de turma</h3>
            <p>{moved}</p>
          </section>
        ) : null}
        <div className="la-ways">
          <Button variant="secondary" size="sm" onPress={onSheet}>
            <Table2 size={15} aria-hidden="true" />
            Abrir nas Notas
          </Button>
          <Button variant="secondary" size="sm" onPress={onRoom}>
            <Armchair size={15} aria-hidden="true" />
            Ver na Sala
          </Button>
        </div>
      </div>
    ),
  };
}
