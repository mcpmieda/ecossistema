import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { nameWords } from '../../school';
import type { Light } from '../../school-picture';
import { Face } from '../../ui';
import type { Period } from '../measures';
import { Bars, Columns, Pieces, Said } from './board';
import { onlyText } from './called';
import type { Block, Drawn, Figure, Person } from './drawn';
import type { Guide } from './guide';
import { LitSchool } from './lit-school';
import { Portraits, type Act } from './living';
import { detailsOf, FEW, type Choice, type Piece } from './pieces';
import { tellBesides } from './steps';

/** More than these in the answer and each one is a photo with what they have under it, a few of each class. */
const IN_CARDS = 24;
/** How the cards are: a line of each, with all that there is of them, a card, or only the photo and the number. */
type Size = 'line' | 'card' | 'photo';
/** What all of them are shown with. */
type Of = { period: Period; guide: Guide; isWhole: boolean };
/** Who is seen alone: what they are called, which they are and how the answer has them. */
export type Only = { key: string; choice: Choice; blocks: readonly Block[] };
const OF_EACH = 8;
/** Of whoever needs help, of what goes well and of anything else. */
const LOOKS = { low: 'ajuda', high: 'aula', plain: 'escola' } as const;
const shortName = (name: string) => {
  const [first, ...next] = nameWords(name);
  return [first, next[0]].filter(Boolean).join(' ');
};

function Drawing({ figure }: Readonly<{ figure: Figure }>) {
  if (figure.kind === 'way')
    return (
      <span
        className="la-way"
        style={{ '--share': figure.share, '--least': figure.least } as CSSProperties}
      >
        <i />
      </span>
    );
  if (figure.kind === 'step') {
    const [from, to] = [figure.from, figure.to].map((share) => 27 - (share / 100) * 24);
    return (
      <svg className="la-step" viewBox="0 0 120 30" aria-hidden="true">
        <path d={`M4 ${from}C50 ${from} 66 ${to} 112 ${to}`} />
        <circle cx="114" cy={to} r="4" />
      </svg>
    );
  }
  return null;
}
/** Whether a card is open before it is touched: what the robot wrote of somebody is not left closed. */
const opensWith = ({ isWhole, guide }: Of, { id }: Person, size: Size) =>
  isWhole || (size !== 'line' && id in guide.people);
/** A student with what was asked and, of a few or once touched, the rest. */
function Card({
  one,
  at,
  isMixed,
  size,
  of,
}: Readonly<{ one: Person; at: number; isMixed: boolean; size: Size; of: Of }>) {
  const { period, guide } = of;
  /** As the teacher left it; otherwise as all of them are. */
  const [own, setOwn] = useState<boolean | null>(null);
  const said = guide.people[one.id];
  const isLine = size === 'line';
  const isOpen = own ?? opensWith(of, one, size);
  const details = isLine || isOpen ? detailsOf(one, period) : null;
  return (
    <li
      className="la-card"
      data-who={one.id}
      data-level={one.level}
      data-open={isOpen}
      data-told={said !== undefined}
      style={{ '--at': Math.min(at, 12) } as CSSProperties}
    >
      <button type="button" aria-expanded={isOpen} onClick={() => setOwn(!isOpen)}>
        <Face student={one.student} isEager />
        <span className="la-said">
          <span className="la-name">
            {one.place ? `${one.place}º ` : ''}
            {shortName(one.student.name)}
          </span>
          {/* To be asked for by it, when a name is not understood. */}
          <small className="la-call">
            {isMixed ? `${one.label} · ` : ''}nº {one.student.number}
          </small>
          {one.lines.map(({ subject, before, value, after }) => (
            <span key={subject} className="la-value">
              {one.lines.length > 1 ? <small>{subject}</small> : null}
              {before ? <small>{before}</small> : null}
              <b>{value}</b>
              {after ? <small>{after}</small> : null}
            </span>
          ))}
        </span>
      </button>
      {details ? (
        <div className="la-more">
          {isLine ? null : <p>{one.student.name}</p>}
          {details.terms.length ? <Columns bars={details.terms} /> : <Bars bars={details.marks} />}
          <p className="la-facts">
            {details.facts.map(({ text, level }) => (
              <span key={text} data-level={level}>
                {text}
              </span>
            ))}
          </p>
          {isOpen && details.terms.length ? <Bars bars={details.marks} /> : null}
          {[said, isOpen && details.say].map((text) =>
            text ? (
              <p key={text}>
                <Said text={text} />
              </p>
            ) : null,
          )}
        </div>
      ) : null}
    </li>
  );
}
function Part({
  block: { label, title, people, text, figure },
  from,
  size,
  of,
  children,
}: Readonly<{ block: Block; from: number; size: Size; of: Of; children?: ReactNode }>) {
  const [isAll, setAll] = useState(false);
  const shown =
    size === 'photo' && !isAll
      ? people.filter(({ id }, at) => at < OF_EACH || of.guide.people[id])
      : people;
  return (
    <section
      className="la-block"
      data-class={label || undefined}
      data-size={size}
      data-alone={people.length === 1}
      data-whole={of.isWhole}
    >
      {children}
      {label && size !== 'line' ? (
        <h3>
          {label}
          {text ? (
            <b>{text}</b>
          ) : (
            <small>{people.length === 1 ? '1 aluno' : `${people.length} alunos`}</small>
          )}
          {figure ? <Drawing figure={figure} /> : null}
        </h3>
      ) : null}
      {title && people.length ? (
        <h3>
          <b>{title}</b>
        </h3>
      ) : null}
      <ul>
        {shown.map((one, at) => (
          <Card
            key={one.id}
            one={one}
            at={from + at}
            // Of any class, each says which.
            isMixed={!label && title === undefined}
            size={size}
            of={of}
          />
        ))}
      </ul>
      {shown.length < people.length ? (
        <button type="button" className="la-all" onClick={() => setAll(true)}>
          Mais {people.length - shown.length}
        </button>
      ) : null}
    </section>
  );
}
/** Each in a line of their own, when they are a few. */
const sizeOf = (fits: number): Size => {
  if (fits > IN_CARDS) return 'photo';
  return fits && fits <= FEW ? 'line' : 'card';
};

/** The pieces and each of the students or, once some of them are chosen in a piece, only these. */
function Under({
  answer: { blocks: all, fits },
  only,
  pieces,
  ways,
  of,
}: Readonly<{
  answer: Drawn;
  only: Only | null;
  pieces: readonly Piece[];
  ways?: ReactNode;
  of: Of;
}>) {
  const isLine = sizeOf(fits) === 'line';
  const blocks = only?.blocks ?? all;
  let size = sizeOf(only ? only.choice.who.length : fits);
  if (isLine) size = 'line';
  else if (size === 'line') size = 'card';
  /** What was touched, and where it was: it stays under the finger, whatever comes or goes over it. */
  const held = useRef<{ part: Element; top: number } | null>(null);
  const choose = (key: string, part: Element | null) => {
    held.current = part && { part, top: part.getBoundingClientRect().top };
    tellBesides({ only: key });
  };
  useLayoutEffect(() => {
    if (!held.current) return;
    const { part, top } = held.current;
    held.current = null;
    const moved = part.getBoundingClientRect().top - top;
    if (moved) scrollBy({ top: moved, behavior: 'instant' });
  }, [only?.key]);
  const line = only ? (
    <p className="la-only" role="status">
      <span>
        <Said text={onlyText(only.choice)} />
      </span>
      <button
        type="button"
        onClick={({ currentTarget }) => {
          const part = currentTarget
            .closest('.la-blocks')!
            .querySelector<HTMLElement>('[aria-pressed="true"]');
          // This one goes away: who uses the keys goes on from the piece.
          part?.focus({ preventScroll: true });
          choose('', part);
        }}
      >
        Ver todos
      </button>
    </p>
  ) : null;
  // A few are one list, whatever their classes.
  const lists = isLine ? [{ label: '', people: blocks.flatMap(({ people }) => people) }] : blocks;
  let from = 0;
  const firsts = lists.map(({ people }) => {
    const first = from;
    from += Math.min(people.length, OF_EACH);
    return first;
  });
  const parts = lists.map((block, at) => (
    <Part
      // The same class stays the same list, with all of them or only some.
      key={lists.findIndex(({ label }) => label === block.label) === at ? block.label : at}
      block={block}
      from={firsts[at]!}
      size={size}
      of={of}
    >
      {isLine ? line : null}
    </Part>
  ));
  return (
    <>
      {isLine ? parts : null}
      <Pieces
        pieces={pieces}
        isBeside={isLine && !of.isWhole}
        more={of.guide.pieces}
        only={only?.key ?? ''}
        onChoose={choose}
      />
      {isLine ? null : (
        <div className="la-parts">
          {line}
          {parts}
        </div>
      )}
      {ways}
    </>
  );
}
/** Many students, or the classes side by side: who they are on the stage and, under it, what there is to say of them, and
 * each one. */
export function actOfMany(
  answer: Drawn,
  id: string,
  light: Light,
  {
    pieces,
    only,
    ways,
    ...of
  }: Of & { pieces: readonly Piece[]; only: Only | null; ways?: ReactNode },
): Act {
  const { title, line, big, blocks, front, tone } = answer;
  return {
    id,
    look: LOOKS[tone],
    big,
    picture: front ? (
      <LitSchool light={light} room={front.room} />
    ) : (
      <Portraits students={blocks.flatMap(({ people }) => people.map(({ student }) => student))} />
    ),
    title,
    line: of.guide.lead || line,
    isTold: !!of.guide.lead,
    under: <Under answer={answer} only={only} pieces={pieces} ways={ways} of={of} />,
  };
}
