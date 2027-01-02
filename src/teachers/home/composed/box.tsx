import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { BoxV1 } from '../../../../shared/teachers/shown-v1';
import { useNearScreenV1 } from '../../../shared/ui/near-screen-v1';
import { canDraw, Drawing, widthsOf } from './draws';
import { setsOf, useStage, type Stage } from './stage';
import { isRow, plainOf, whoseIn, type Of } from './truth';
import { Words } from './words';

/* A box of a page of Claude's, and whatever is inside it. */

type Held = Pick<Stage, 'data' | 'says' | 'counts'> & {
  /** What is not on the page, for Claude to know why. */
  loses: (text: string, why: string) => void;
};
/** Who a line of a table is of, when it says. */
const lineOf = (row: readonly string[], { says }: Pick<Stage, 'says'>): Of => {
  const named = row.flatMap((cell) => says(cell)).filter(({ unit }) => !unit);
  return { who: named.find(({ who }) => who)?.who, group: named.find(({ group }) => group)?.group };
};
/** What is left of a box once what may not be shown is out; null when that is nothing. */
export function heldIn(box: BoxV1, stage: Held): BoxV1 | null {
  const { says, loses } = stage;
  const said = (text: string, of?: Of) => (text && says(text, of).length ? text : '');
  const rows = setsOf(box.of, stage).flatMap(({ set }) => set.rows.map((row) => ({ row, set })));
  const notes = box.notes.filter(({ at, text }) => {
    const own = rows.find(({ row }, index) => isRow(row, at, index + 1));
    if (!own) loses(text, `a linha ${at} não existe`);
    return own && said(text, whoseIn(own.row, own.set));
  });
  const isDrawn = canDraw(box, stage);
  if (box.draw && !isDrawn)
    loses(`${box.draw} de ${box.of.join(', ')}`, 'não dá para desenhar isso assim');
  const held: BoxV1 = {
    ...box,
    title: said(box.title),
    text: said(box.text),
    items: box.items.filter((one) => said(one)),
    rows: box.rows.map((row) => {
      const of = lineOf(row, stage);
      return row.map((cell) => said(cell, of));
    }),
    notes,
    draw: isDrawn ? box.draw : null,
    has: box.has.flatMap((one) => heldIn(one, stage) ?? []),
  };
  const ways = box.ways.filter((one) => said(one));
  const isLeft =
    held.text ||
    held.items.length ||
    held.draw ||
    held.rows.length ||
    held.has.length ||
    ways.length;
  // A title alone is of something that did not come.
  return isLeft || (held.title && !box.draw && !box.has.length) ? { ...held, ways } : null;
}

/** One at a time. What turns them is over them: whatever the size of each, it stays under the finger. */
function Steps({ boxes }: Readonly<{ boxes: readonly BoxV1[] }>) {
  const [step, setStep] = useState(0);
  const last = boxes.length - 1;
  const now = Math.min(step, last);
  return (
    <div className="cp-steps">
      <div className="cp-turn">
        <button
          type="button"
          aria-label="Anterior"
          disabled={now === 0}
          onClick={() => setStep(now - 1)}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <p aria-live="polite">
          <span>
            <b>{now + 1}</b> de {boxes.length}
          </span>
          {boxes.map(({ id }, index) => (
            <i key={id} data-past={index <= now} />
          ))}
        </p>
        <button type="button" disabled={now === last} onClick={() => setStep(now + 1)}>
          Próxima
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      <div key={now} className="cp-chosen">
        <Box box={boxes[now]!} at={0} />
      </div>
    </div>
  );
}
/** What is chosen is what is seen, with nothing asked of anybody. */
function Choose({ boxes }: Readonly<{ boxes: readonly BoxV1[] }>) {
  const { says } = useStage();
  const [chosen, setChosen] = useState(0);
  const now = Math.min(chosen, boxes.length - 1);
  return (
    <div className="cp-choose">
      <fieldset aria-label="Escolha o que ver">
        {boxes.map(({ id, title, icon }, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={index === now}
            onClick={() => setChosen(index)}
          >
            {icon ? <span aria-hidden="true">{icon}</span> : null}
            {plainOf(says(title)) || index + 1}
          </button>
        ))}
      </fieldset>
      <div key={now} className="cp-chosen">
        <Box box={{ ...boxes[now]!, title: '', icon: '' }} at={0} />
      </div>
    </div>
  );
}
function Inside({ box }: Readonly<{ box: BoxV1 }>) {
  const { isGrowing } = useStage();
  if (!box.has.length) return null;
  if (box.flow === 'steps' && box.has.length > 1) return <Steps boxes={box.has} />;
  if (box.flow === 'choose' && box.has.length > 1) return <Choose boxes={box.has} />;
  const isBeside = box.flow === 'side';
  const widths = isBeside ? widthsOf(box.has, isGrowing) : [];
  return (
    <div className="cp-has" data-flow={box.flow} data-many={box.has.length}>
      {box.has.map((one, index) => (
        <Box key={one.id} box={isBeside ? { ...one, wide: widths[index]! } : one} at={index} />
      ))}
    </div>
  );
}
/** Nothing of a table of words moves: where each one is, is which one it is. */
const placed = <One,>(all: readonly One[]) => all.map((one, at) => ({ one, id: String(at) }));
/** A table of words, as Claude wrote it. */
function Rows({ rows }: Readonly<{ rows: BoxV1['rows'] }>) {
  const stage = useStage();
  const { says } = stage;
  const [head, ...body] = rows;
  if (!head) return null;
  return (
    <div className="cp-slide">
      <table className="cp-table" data-words="true">
        <thead>
          <tr>
            {placed(head).map(({ one: cell, id }) => (
              <th key={id} scope="col">
                <Words said={says(cell)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {placed(body).map(({ one: row, id: line }) => (
            <tr key={line}>
              {placed(row).map(({ one: cell, id }) => (
                <td key={id}>
                  <Words said={says(cell, lineOf(row, stage))} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/** What a box asks, as it is read; nothing when what may be touched is only what may come next. */
export const questionOf = ({ title, text }: BoxV1, { says }: Pick<Stage, 'says'>) =>
  plainOf(says(text || title));
/** What the robot needs to know: the answer goes to it as if it had been said. */
function Ask({ box }: Readonly<{ box: BoxV1 }>) {
  const stage = useStage();
  const { says, answers, sent, isGrowing, onChoose } = stage;
  const question = questionOf(box, stage);
  const own = answers.get(box.id) ?? [];
  return (
    <fieldset className="cp-ask" aria-label={question || 'O que fazer agora'} data-open={!question}>
      {box.ways.map((written) => {
        const way = plainOf(says(written));
        return (
          <button
            key={written}
            type="button"
            aria-pressed={own.includes(way)}
            // What is still being written may have more to ask.
            disabled={isGrowing || sent.has(question || way)}
            onClick={() => onChoose(box, way)}
          >
            <i data-many={box.many}>
              <Check size={14} aria-hidden="true" />
            </i>
            {way}
          </button>
        );
      })}
    </fieldset>
  );
}
const Title = ({ box, children }: Readonly<{ box: BoxV1; children: ReactNode }>) => (
  <h3 className="cp-title" data-size={box.size}>
    {children}
  </h3>
);
/** How it looks when that was not said: what has a drawing is on glass, and words are on the page itself. */
const lookOf = ({ look, draw, ways, rows, title, text }: BoxV1) => {
  if (look) return look;
  const isOnGlass =
    rows.length > 0 ||
    (ways.length > 0 && Boolean(title || text)) ||
    (draw !== null && !['number', 'podium', 'school', 'wall'].includes(draw));
  return isOnGlass ? 'glass' : 'plain';
};
export function Box({
  box,
  at,
  children,
}: Readonly<{
  box: BoxV1;
  at: number;
  /** Where what it shows came from, under it. */
  children?: ReactNode;
}>) {
  const { says } = useStage();
  return (
    <section
      className="cp-box"
      data-look={lookOf(box)}
      data-tone={box.tone ?? undefined}
      data-size={box.size}
      data-draws={box.draw ?? undefined}
      style={{ '--wide': box.wide, '--at': at } as CSSProperties}
    >
      {box.icon ? (
        <span className="cp-icon" aria-hidden="true">
          {box.icon}
        </span>
      ) : null}
      {box.title ? (
        <Title box={box}>
          <Words said={says(box.title)} />
        </Title>
      ) : null}
      <Drawing box={box} />
      {box.text ? (
        <p className="cp-text" data-size={box.size}>
          <Words said={says(box.text)} />
        </p>
      ) : null}
      {box.items.length ? (
        <ul className="cp-items">
          {box.items.map((one) => (
            <li key={one}>
              <Words said={says(one)} />
            </li>
          ))}
        </ul>
      ) : null}
      <Rows rows={box.rows} />
      {box.ways.length ? <Ask box={box} /> : null}
      <Inside box={box} />
      {children}
    </section>
  );
}
/** One of the first boxes of the page: it comes as it is seen, and not before. */
export function Comes({ box, at, children }: Parameters<typeof Box>[0]) {
  const [isSeen, ref] = useNearScreenV1(at === 0, '-40px');
  return (
    <div
      ref={ref}
      className="cp-comes"
      data-seen={isSeen}
      style={{ '--wide': box.wide } as CSSProperties}
    >
      <Box box={box} at={at}>
        {children}
      </Box>
    </div>
  );
}
