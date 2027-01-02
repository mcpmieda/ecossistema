import type { CSSProperties, ReactNode } from 'react';
import { Face } from '../../ui';
import type { Bar, Chart, Piece, PieceId } from './pieces';

/** What each piece is of, over what the robot says of it. */
const NAMES: Readonly<Record<PieceId, string>> = {
  places: 'Turmas',
  terms: 'Trimestres',
  against: 'Ao lado da turma',
  spread: 'Todos os alunos',
  absences: 'Faltas',
  parts: 'Avaliações',
  below: 'Notas',
  blank: 'Por lançar',
  classes: 'Turmas',
  who: 'Alunos',
};

/** What the robot says, with its numbers in strong. */
export const Said = ({ text }: Readonly<{ text: string }>) =>
  text.split(/((?<![\p{L}\d])[+−]?\d+(?:,\d+)?%?(?![\p{L}\d]))/u).map((piece, at, all) =>
    // Nothing of it moves: where each one begins is which one it is.
    at % 2 ? <b key={all.slice(0, at).join('').length}>{piece}</b> : piece,
  );

const look = ({ share, mark }: Pick<Bar, 'share' | 'mark'>) =>
  ({ '--share': share, ...(mark !== undefined && { '--least': mark }) }) as CSSProperties;
/** Side by side, each as tall as it is. */
export const Columns = ({ bars, mark }: Readonly<{ bars: readonly Bar[]; mark?: number }>) => (
  <ol className="la-columns" data-many={bars.length > 6}>
    {bars.map((bar) => (
      <li key={bar.id} data-lit={bar.isLit} data-level={bar.level} style={look({ ...bar, mark })}>
        <b>{bar.text}</b>
        <i data-mark={mark !== undefined} />
        <span>{bar.name}</span>
      </li>
    ))}
  </ol>
);
/** One under the other, for names that need the room. */
export const Bars = ({ bars }: Readonly<{ bars: readonly Bar[] }>) => (
  <ul className="la-bars">
    {bars.map((bar) => (
      <li key={bar.id} data-lit={bar.isLit} data-level={bar.level} style={look(bar)}>
        <span>{bar.name}</span>
        <b>{bar.text}</b>
        <i data-mark={bar.mark !== undefined} />
      </li>
    ))}
  </ul>
);
const WIDE = 300;
const TALL = 96;
/** From one trimester to the next, a line of each. */
function Lines({ names, lines }: Readonly<Extract<Chart, { kind: 'lines' }>>) {
  const xOf = (at: number) => 6 + (at / (names.length - 1)) * (WIDE - 12);
  const yOf = (share: number) => 6 + (1 - share) * (TALL - 12);
  return (
    <div className="la-lines">
      <svg viewBox={`0 0 ${WIDE} ${TALL}`} preserveAspectRatio="none" aria-hidden="true">
        {lines.map(({ id, points }, order) => (
          <polyline
            key={id}
            data-at={order}
            points={points
              .flatMap((share, at) => (share === null ? [] : `${xOf(at)},${yOf(share)}`))
              .join(' ')}
          />
        ))}
      </svg>
      <p aria-hidden="true">
        {names.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </p>
      <ul>
        {lines.map(({ id, name, text }, order) => (
          <li key={id} data-at={order}>
            {name} <b>{text}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Some({ some, all, people }: Readonly<Extract<Chart, { kind: 'some' }>>) {
  return (
    <div className="la-some">
      <strong>
        {some}
        <small> de {all}</small>
      </strong>
      <i style={look({ share: some / all })} aria-hidden="true" />
      {people.length ? (
        <span>
          {people.map(({ group, student }) => (
            <span
              key={`${group.label} ${student.number}`}
              title={`${student.name}, ${group.label}`}
            >
              <Face student={student} />
              <span className="sr-only">
                {student.name}, {group.label}
              </span>
            </span>
          ))}
        </span>
      ) : null}
    </div>
  );
}
function Drawing({ chart }: Readonly<{ chart: Chart }>) {
  switch (chart.kind) {
    case 'bars':
      return <Bars bars={chart.bars} />;
    case 'columns':
      return <Columns {...chart} />;
    case 'lines':
      return <Lines {...chart} />;
    case 'some':
      return <Some {...chart} />;
  }
}
/** One thing on the board: what it is of, what the robot says of it, and it. */
export const Tile = ({
  id,
  name,
  say,
  span,
  at,
  isTold,
  children,
}: Readonly<{
  id: string;
  name: string;
  say: string;
  /** Of the twelve parts of a wide screen. */
  span: number;
  at: number;
  /** Claude wrote of it. */
  isTold?: boolean;
  children?: ReactNode;
}>) => (
  <section
    className="la-tile"
    data-tile={id}
    data-told={isTold || undefined}
    style={{ '--span': span, '--at': at } as CSSProperties}
  >
    <small className="la-of">{name}</small>
    <h3>
      <Said text={say} />
    </h3>
    {children}
  </section>
);

/** How the pieces share the width: the first ones are beside who they are of, when these are told one by one. */
function spansOf(many: number, isBeside: boolean): number[] {
  const besides = isBeside ? Math.min(2, many) : 0;
  const left = many - besides;
  const each = { 1: [12], 2: [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7], 5: [7, 5, 4, 4, 4] }[left];
  return [
    ...Array.from({ length: besides }, () => 5),
    ...(each ?? Array.from({ length: left }, () => 4)),
  ];
}
/** `more` is what the robot said besides of each of them. */
export function Pieces({
  pieces,
  isBeside,
  more,
}: Readonly<{
  pieces: readonly Piece[];
  isBeside: boolean;
  more: Readonly<Partial<Record<PieceId, string>>>;
}>) {
  const spans = spansOf(pieces.length, isBeside);
  return pieces.map(({ id, say, chart }, at) => (
    <Tile
      key={id}
      id={id}
      name={NAMES[id]}
      say={more[id] ? `${more[id]} ${say}` : say}
      span={spans[at]!}
      at={at + 1}
      isTold={!!more[id]}
    >
      <Drawing chart={chart} />
    </Tile>
  ));
}
