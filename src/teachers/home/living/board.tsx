import type { CSSProperties, ReactNode } from 'react';
import { Face } from '../../ui';
import { many } from '../measures';
import type { Bar, Chart, Choice, Piece, PieceId } from './pieces';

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
/** Who may be seen alone in a piece, which of them are, and to see them, or everybody again. */
type Choosing = {
  choices: readonly Choice[];
  chosen: string | null;
  onChoose: (id: string, part: HTMLElement) => void;
};
/** A part of a piece: to be touched when it is of some of the students, and only to be seen when it is not. */
function Part({ id, of, children }: Readonly<{ id: string; of?: Choosing; children: ReactNode }>) {
  const choice = of?.choices.find((one) => one.id === id);
  if (!of || !choice) return <div>{children}</div>;
  return (
    <button
      type="button"
      className="la-choice"
      aria-label={`Ver só ${choice.say}, ${many(choice.who.length, 'aluno')}`}
      aria-pressed={of.chosen === id}
      onClick={({ currentTarget }) => of.onChoose(id, currentTarget)}
    >
      {children}
    </button>
  );
}
type OfBars = { bars: readonly Bar[]; of?: Choosing };
/** Side by side, each as tall as it is. */
export const Columns = ({ bars, mark, of }: Readonly<OfBars & { mark?: number }>) => (
  <ol
    className="la-columns"
    data-many={bars.length > 6}
    data-touch={!!of?.choices.some(({ id }) => bars.some((bar) => bar.id === id))}
  >
    {bars.map((bar) => (
      <li key={bar.id} data-lit={bar.isLit} data-level={bar.level} style={look({ ...bar, mark })}>
        <Part id={bar.id} of={of}>
          <b>{bar.text}</b>
          <i data-mark={mark !== undefined} />
          <span>{bar.name}</span>
        </Part>
      </li>
    ))}
  </ol>
);
/** One under the other, for names that need the room. */
export const Bars = ({ bars, of }: Readonly<OfBars>) => (
  <ul className="la-bars">
    {bars.map((bar) => (
      <li key={bar.id} data-lit={bar.isLit} data-level={bar.level} style={look(bar)}>
        <Part id={bar.id} of={of}>
          <span>{bar.name}</span>
          <b>{bar.text}</b>
          <i data-mark={bar.mark !== undefined} />
        </Part>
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
function Some({
  some,
  all,
  people,
  of,
}: Readonly<Extract<Chart, { kind: 'some' }> & { of: Choosing }>) {
  return (
    <div className="la-some">
      <Part id={of.choices[0]?.id ?? ''} of={of}>
        <strong>
          {some}
          <small> de {all}</small>
        </strong>
        <i style={look({ share: some / all })} aria-hidden="true" />
      </Part>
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
function Drawing({ chart, of }: Readonly<{ chart: Chart; of: Choosing }>) {
  switch (chart.kind) {
    case 'bars':
      return <Bars bars={chart.bars} of={of} />;
    case 'columns':
      return <Columns {...chart} of={of} />;
    case 'lines':
      return <Lines {...chart} />;
    case 'some':
      return <Some {...chart} of={of} />;
  }
}
/** Those that the drawing has no part of, each with how many they are. */
function Choices({ chart, of }: Readonly<{ chart: Chart; of: Choosing }>) {
  const isDrawn = ({ id }: Choice) =>
    chart.kind === 'some' || ('bars' in chart && chart.bars.some((bar) => bar.id === id));
  const others = of.choices.filter((one) => !isDrawn(one));
  return others.length ? (
    <div className="la-choices">
      {others.map(({ id, name, who }) => (
        <Part key={id} id={id} of={of}>
          {name} <b>{who.length}</b>
        </Part>
      ))}
    </div>
  ) : null;
}
/** One thing on the board: what it is of, what the robot says of it, and it. */
export const Tile = ({
  id,
  name,
  say,
  span,
  at,
  isTold,
  isAfter,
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
  /** On a phone, whoever is seen alone comes before it. */
  isAfter?: boolean;
  children?: ReactNode;
}>) => (
  <section
    className="la-tile"
    data-tile={id}
    data-told={isTold}
    data-after={isAfter}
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
/** What a choice is called in all of the answer. */
export const keyOf = (piece: PieceId, id: string) => `${piece} ${id}`;
/** `more` is what the robot said besides of each of them, and `only` who is seen alone. */
export function Pieces({
  pieces,
  isBeside,
  more,
  only,
  onChoose,
}: Readonly<{
  pieces: readonly Piece[];
  isBeside: boolean;
  more: Readonly<Partial<Record<PieceId, string>>>;
  only: string;
  onChoose: (key: string, part: HTMLElement) => void;
}>) {
  const spans = spansOf(pieces.length, isBeside);
  const chosen = pieces.map(
    ({ id, choices = [] }) => choices.find((one) => keyOf(id, one.id) === only)?.id ?? null,
  );
  const touched = chosen.findIndex((one) => one !== null);
  return pieces.map(({ id, say, chart, choices = [] }, at) => {
    const of: Choosing = {
      choices,
      chosen: chosen[at]!,
      onChoose: (one, part) => onChoose(chosen[at] === one ? '' : keyOf(id, one), part),
    };
    return (
      <Tile
        key={id}
        id={id}
        name={NAMES[id]}
        say={more[id] ? `${more[id]} ${say}` : say}
        span={spans[at]!}
        at={at + 1}
        isTold={!!more[id]}
        isAfter={touched >= 0 && at > touched}
      >
        <Drawing chart={chart} of={of} />
        <Choices chart={chart} of={of} />
      </Tile>
    );
  });
}
