import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { MeasureV1 } from '../../../../shared/teachers/assistant-v1';
import type { BoxV1, DrawV1 } from '../../../../shared/teachers/shown-v1';
import { Face } from '../../ui';
import { LitSchool } from '../living/lit-school';
import type { Row, Series, SetOf } from './series';
import { whoseIn } from './truth';
import { isLit, setsOf, useStage, type Drawn, type Stage } from './stage';
import { Words } from './words';

/*
 * What a box of a page draws (BN-DEC-228): each one takes anything that was counted, of whatever it is, and has no words
 * of its own. All of it is light on what the box is made of (`--on`), and the two colours of the grades.
 */
type Of = Readonly<{ box: BoxV1; sets: readonly Drawn[]; stage: Stage }>;
const at = (share: number, more: Record<string, number | string> = {}) =>
  ({ '--share': Math.max(0, Math.min(1, share)), ...more }) as CSSProperties;

/** A number going up to what it is, once it is seen. */
function Count({ text }: Readonly<{ text: string }>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const [found] = /\d+(?:,\d+)?/u.exec(text) ?? [];
    const node = ref.current;
    if (!found || !node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const [end, digits] = [Number(found.replace(',', '.')), found.split(',')[1]?.length ?? 0];
    const began = performance.now();
    let frame = 0;
    const goes = (now: number) => {
      const way = Math.min(1, (now - began) / 700);
      const value = end * (1 - (1 - way) ** 3);
      node.textContent = text.replace(
        found,
        way < 1 ? value.toFixed(digits).replace('.', ',') : found,
      );
      if (way < 1) frame = requestAnimationFrame(goes);
    };
    frame = requestAnimationFrame(goes);
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = text;
    };
  }, [text]);
  return <b ref={ref}>{text}</b>;
}

/** Opens who or what a row is of. */
function RowButton({
  row,
  children,
  className,
}: Readonly<{ row: Row; children: ReactNode; className?: string }>) {
  const { onOpen } = useStage();
  const open = row.who ?? (row.group && { group: row.group });
  if (!open) return <span className={className}>{children}</span>;
  return (
    <button type="button" className={className} onClick={() => onOpen(open)}>
      {children}
    </button>
  );
}
/** What the dashed line of a drawing is. */
const Least = ({ series }: Readonly<{ series: Series }>) =>
  series.least && <p className="cp-least">mínimo {series.least.text}</p>;
/** What the robot writes beside a row, which is of who the row is of. */
function Note({
  box,
  row,
  place,
  set,
}: Readonly<{ box: BoxV1; row: Row; place: number; set?: SetOf }>) {
  const { says } = useStage();
  const note = box.notes.find((one) => isLit([one.at], row, place));
  const said = note ? says(note.text, whoseIn(row, set)) : [];
  return said.length ? (
    <em className="cp-note">
      <Words said={said} />
    </em>
  ) : null;
}
const FEW = 12;
/** The first of many, and the others with a touch. */
function useFew<One>(all: readonly One[], few = FEW) {
  const [isWhole, setWhole] = useState(false);
  const left = all.length - few;
  // One more takes the room that the button would.
  const isShort = left <= 1 || isWhole;
  return {
    shown: isShort ? all : all.slice(0, few),
    more: isShort ? null : (
      <button type="button" className="cp-more" onClick={() => setWhole(true)}>
        Mais {left}
      </button>
    ),
  };
}

function Bars({ box, sets }: Of) {
  const isOfMany = sets.length > 1;
  const rows = sets
    .flatMap(({ set, series }) => set.rows.map((row) => ({ row, series, set })))
    .map((one, index) => ({ ...one, place: index + 1 }));
  const heads = headsOf(sets);
  const asDrawn = stretched(sets);
  // Whoever it is about is not left to be looked for.
  const last = Math.max(
    ...rows.map(({ row, place }, index) => (isLit(box.lit, row, place) ? index : -1)),
  );
  const { shown, more } = useFew(rows, Math.max(8, Math.min(last + 1, FEW)));
  return (
    <>
      <Least series={sets[0]!.series} />
      <ol className="cp-bars">
        {shown.map(({ row, set, series, place }, index) => (
          <li
            key={`${set.id} ${row.id}`}
            data-level={row.level}
            data-lit={isLit(box.lit, row, place)}
            data-dim={box.lit.length > 0 && !isLit(box.lit, row, place)}
            style={at(asDrawn(row.share), { '--at': index })}
          >
            <RowButton row={row} className="cp-bar">
              <i />
              {series.least ? <s style={at(series.least.share)} /> : null}
              {row.who ? <Face student={row.who.student} /> : null}
              <span>
                {isOfMany ? `${heads[sets.findIndex((one) => one.set === set)]}, ` : ''}
                {row.name}
                {row.beside ? <small> {row.beside}</small> : null}
              </span>
              <b>{row.text}</b>
            </RowButton>
            <Note box={box} row={row} place={place} set={set} />
          </li>
        ))}
      </ol>
      {more}
    </>
  );
}
/** Of so many in each class, which are always a few, the most of them is the whole of the drawing: how many they are is
 * written. */
function stretched(sets: readonly Drawn[]): (share: number) => number {
  const isOfSome = sets.every(({ series }) => series.by === 'classes' && series.unit === 'aluno');
  const most = Math.max(...sets.flatMap(({ set }) => set.rows.map(({ share }) => share)));
  return (share) => (isOfSome && most > 0 ? share / most : share);
}
/** What each of them is called beside the others: who it is of or what, and both when that is not enough, and when. */
function headsOf(sets: readonly Drawn[]): readonly string[] {
  const ways = [
    ({ set, series }: Drawn) => set.name || series.noun,
    ({ set, series }: Drawn) => [set.name, series.noun].filter(Boolean).join(', '),
    ({ set, series }: Drawn) => [set.name || series.noun, series.during].filter(Boolean).join(', '),
  ];
  const named = ways.map((way) => sets.map((one) => way(one)));
  const own = named.find((names) => new Set(names).size === sets.length);
  return own ?? sets.map(({ series }) => series.source);
}
const Legend = ({ sets }: Readonly<{ sets: readonly Drawn[] }>) =>
  sets.length > 1 ? (
    <ul className="cp-legend">
      {sets.map(({ set, series }, index) => (
        <li key={`${set.id} ${series.source}`} data-set={index % 5}>
          {headsOf(sets)[index]}
        </li>
      ))}
    </ul>
  ) : null;
function Columns({ box, sets }: Of) {
  const [first] = sets;
  const places = first!.set.rows;
  const isOfMany = sets.length > 1;
  const least = first!.series.least;
  const asDrawn = stretched(sets);
  const isCrowd = places.length * sets.length > 10 && places.some(({ text }) => text.length > 2);
  const lit = places.filter((row, index) => isLit(box.lit, row, index + 1));
  // With no room for the numbers of all of them, only of the ones at the ends and of who it is about.
  const isTold = (row: Row, index: number) =>
    !isCrowd || index === 0 || index === places.length - 1 || (lit.length < 4 && lit.includes(row));
  return (
    <>
      <Legend sets={sets} />
      <Least series={first!.series} />
      <ol className="cp-columns" data-many={places.length * sets.length > 7} data-crowd={isCrowd}>
        {places.map((row, index) => (
          <li
            key={row.id}
            data-level={isOfMany ? undefined : row.level}
            data-lit={isLit(box.lit, row, index + 1)}
            data-dim={box.lit.length > 0 && !isLit(box.lit, row, index + 1)}
            style={{ '--at': index } as CSSProperties}
          >
            <span className="cp-stand">
              {sets.map(({ set, series }, order) => {
                const own = set.rows.find(({ id }) => id === row.id);
                return own ? (
                  <i
                    key={`${set.id} ${series.source}`}
                    data-set={isOfMany ? order % 5 : undefined}
                    data-none={own.value === null}
                    style={at(asDrawn(own.share))}
                  >
                    {isTold(row, index) ? <b>{own.text}</b> : null}
                  </i>
                ) : null;
              })}
              {least ? <s style={at(least.share)} /> : null}
            </span>
            <span>{row.name}</span>
          </li>
        ))}
      </ol>
      {places.map((row, index) => (
        <Note key={row.id} box={box} row={row} place={index + 1} set={first!.set} />
      ))}
    </>
  );
}
/** The last one that there is a grade in. */
const lastOf = ({ rows }: SetOf) => [...rows].reverse().find(({ value }) => value !== null);
const WIDE = 300;
const TALL = 120;
/** From one to the next, a line of each set. */
function Lines({ sets }: Of) {
  const names = sets[0]!.set.rows;
  const every = sets.flatMap(({ set }) =>
    set.rows.flatMap(({ value, share }) => (value === null ? [] : share)),
  );
  const low = Math.min(...every);
  const room = Math.max(0.15, Math.max(...every) - low);
  const xOf = (place: number) => (names.length > 1 ? place / (names.length - 1) : 0.5);
  const yOf = (share: number) => 1 - (share - low) / room;
  const isFew = sets.length < 3;
  /** Of two, the number of the one that is under goes under it. */
  const isUnder = (order: number, place: number) => {
    const [own = 0, other = -1] = [order, 1 - order].map(
      (one) => sets[one]?.set.rows[place]?.share,
    );
    return isFew && sets.length > 1 && (own < other || (own === other && order > 0));
  };
  return (
    <div className="cp-lines" data-few={isFew}>
      <div>
        <svg viewBox={`0 0 ${WIDE} ${TALL}`} preserveAspectRatio="none" aria-hidden="true">
          {sets.map(({ set }, order) => (
            <polyline
              key={set.id}
              data-set={order % 5}
              pathLength={1}
              points={set.rows
                .flatMap(({ value, share }, place) =>
                  value === null ? [] : `${xOf(place) * WIDE},${yOf(share) * TALL}`,
                )
                .join(' ')}
            />
          ))}
        </svg>
        {sets.flatMap(({ set }, order) =>
          set.rows.map(({ id, value, share, text }, place) =>
            value === null ? null : (
              <i
                key={`${set.id} ${id}`}
                data-set={order % 5}
                data-under={isUnder(order, place)}
                style={{ left: `${xOf(place) * 100}%`, top: `${yOf(share) * 100}%` }}
              >
                {isFew ? <b>{text}</b> : null}
              </i>
            ),
          ),
        )}
      </div>
      <p>
        {names.map(({ id, name }) => (
          <span key={id}>{name}</span>
        ))}
      </p>
      {sets.length > 1 ? (
        <ul className="cp-legend">
          {sets.map(({ set }, order) => (
            <li key={set.id} data-set={order % 5}>
              {set.who ? <Face student={set.who.student} /> : null}
              {headsOf(sets)[order]}
              <b>{lastOf(set)?.text}</b>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
const PLACES = 26;
/** Everybody on one line, by what they have: who has nearly the same is over the other. */
function Dots({ box, sets }: Of) {
  const { series, set } = sets[0]!;
  const rows = set.rows
    .map((row, index) => ({ row, place: index + 1 }))
    .filter(({ row }) => row.value !== null);
  const piles = new Map<number, number>();
  const dots = rows.map(({ row, place }) => {
    const x = Math.round(row.share * (PLACES - 1));
    const y = piles.get(x) ?? 0;
    piles.set(x, y + 1);
    return { row, x, y, isLit: isLit(box.lit, row, place) };
  });
  const tall = Math.max(4, ...piles.values());
  const size = Math.min(10, 110 / tall);
  const lit = dots.filter((one) => one.isLit);
  const { least, full } = series;
  return (
    <div className="cp-dots">
      <svg viewBox={`0 0 ${PLACES * 10} ${tall * size + 4}`} aria-hidden="true">
        {dots.map(({ row, x, y, isLit: isOne }) => (
          <circle
            key={row.id}
            data-level={row.level}
            data-lit={isOne}
            data-dim={lit.length > 0 && !isOne}
            cx={x * 10 + 5}
            cy={tall * size - y * size - size / 2 + 2}
            r={size * 0.43}
          />
        ))}
      </svg>
      <p>
        <span>0</span>
        {least ? <span style={{ left: `${least.share * 100}%` }}>mínimo {least.text}</span> : null}
        <span>{full}</span>
      </p>
      {lit.length ? (
        <ul className="cp-tags">
          {lit.map(({ row }) => (
            <li key={row.id}>
              <RowButton row={row}>
                {row.who ? <Face student={row.who.student} /> : null}
                {row.name} <b>{row.text}</b>
              </RowButton>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
/** Of what there is a whole: as much as there is to get, or as many as a class has. */
const WHOLE = new Set<MeasureV1['of']>(['share', 'sum', 'mark', 'final']);
const isPart = ({ series: { by, unit, measure, isSome }, set }: Drawn) =>
  (by === 'students' && isSome) ||
  (set.rows.length === 1 &&
    (WHOLE.has(measure.of) || (by === 'classes' && unit === 'aluno' && measure.of !== 'size')));
/** Of whoever meets something, how many of all they are; of a single row, as far as it goes. */
const partOf = ({ series, set }: Drawn) => {
  const [only] = set.rows;
  return only?.value != null && set.rows.length === 1 && !series.isSome
    ? { share: only.share, text: only.text, of: only.beside }
    : {
        share: series.all ? series.many / series.all : 0,
        text: String(series.many),
        of: `de ${series.all}`,
      };
};
const ROUND = 2 * Math.PI * 42;
function Ring({ sets }: Of) {
  return (
    <div className="cp-rings">
      {sets.map((one) => {
        const { share, text, of } = partOf(one);
        return (
          <span key={`${one.set.id} ${one.series.source}`} className="cp-ring">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="42" />
              <circle cx="50" cy="50" r="42" strokeDasharray={`${share * ROUND} ${ROUND}`} />
            </svg>
            <span>
              <Count text={text} />
              <small>{of}</small>
            </span>
          </span>
        );
      })}
    </div>
  );
}
const columnsFor = (many: number) => {
  if (many <= 12) return 6;
  if (many <= 50) return 11;
  return many <= 140 ? 18 : 28;
};
/** Each one of all, as a person, and the ones that are counted lit. */
function People({ sets }: Of) {
  const [{ series }] = sets as [Drawn];
  const some = series.many;
  return (
    <div className="cp-people" style={{ '--columns': columnsFor(series.all) } as CSSProperties}>
      <span className="sr-only">
        {some} de {series.all}
      </span>
      {Array.from({ length: series.all }, (_, place) => (
        <i key={place} data-lit={place < some} />
      ))}
    </div>
  );
}
/** How far along the way to the least each one is. */
function Way({ box, sets }: Of) {
  const { series, set } = sets[0]!;
  const { shown, more } = useFew(
    set.rows.map((row, index) => ({ row, place: index + 1 })),
    6,
  );
  return (
    <>
      <Least series={series} />
      <ol className="cp-way">
        {shown.map(({ row, place }, index) => (
          <li key={row.id} data-level={row.level} style={at(row.share, { '--at': index })}>
            <span>
              {row.name}
              {row.beside ? <small> {row.beside}</small> : null}
            </span>
            <RowButton row={row} className="cp-track">
              <i />
              {series.least ? <s style={at(series.least.share)} /> : null}
              <span>
                {row.who ? <Face student={row.who.student} /> : null}
                <b>{row.text}</b>
              </span>
            </RowButton>
            <Note box={box} row={row} place={place} set={set} />
          </li>
        ))}
      </ol>
      {more}
    </>
  );
}
/** Two things of the same rows, one across and the other up. */
function Cross({ box, sets }: Of) {
  const [across, up] = sets;
  const dots = across!.set.rows.flatMap((row, index) => {
    const other = up!.set.rows.find(({ id }) => id === row.id);
    const isKnown = row.value !== null && typeof other?.value === 'number';
    return isKnown ? [{ row, other, isLit: isLit(box.lit, row, index + 1) }] : [];
  });
  const isOfSome = dots.some((one) => one.isLit);
  return (
    <div className="cp-cross">
      <small>{headsOf(sets)[1]} ↑</small>
      <div>
        {up!.series.least ? <s style={at(up!.series.least.share)} /> : null}
        {dots.map(({ row, other, isLit: isOne }) => (
          <span
            key={row.id}
            data-level={other.level === 'none' ? row.level : other.level}
            data-lit={isOne}
            data-dim={isOfSome && !isOne}
            data-end={row.share > 0.7}
            style={{ left: `${row.share * 100}%`, bottom: `${other.share * 100}%` }}
          >
            {isOne ? (
              <b>
                {row.name}
                <small>
                  {row.text} · {other.text}
                </small>
              </b>
            ) : null}
          </span>
        ))}
      </div>
      <small>{headsOf(sets)[0]} →</small>
    </div>
  );
}
/** Each set by each row, as light as it is high. */
function Heat({ sets }: Of) {
  const columns = [
    ...new Map(sets.flatMap(({ set }) => set.rows.map((row) => [row.id, row.name]))),
  ];
  const { shown, more } = useFew(sets);
  return (
    <>
      <div className="cp-slide">
        <table className="cp-heat">
          <thead>
            <tr>
              <td />
              {columns.map(([id, name]) => (
                <th key={id} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(({ set }) => (
              <tr key={set.id}>
                <th scope="row">{set.name}</th>
                {columns.map(([id]) => {
                  const row = set.rows.find((one) => one.id === id);
                  return (
                    <td key={id} data-level={row?.level} style={at(row?.share ?? 0)}>
                      {row?.text ?? '–'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {more}
    </>
  );
}
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** The same rows, with a column of each thing that was counted. */
function Table({ box, sets }: Of) {
  const { onOpen } = useStage();
  const rows = sets[0]!.set.rows.map((row, index) => ({ row, place: index + 1 }));
  const { shown, more } = useFew(rows, 10);
  return (
    <>
      <div className="cp-slide">
        <table className="cp-table">
          <thead>
            <tr>
              <td />
              {sets.map(({ set, series }, index) => (
                <th key={`${set.id} ${series.source}`} scope="col">
                  {capital(headsOf(sets)[index]!)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(({ row, place }) => (
              <tr key={row.id} data-lit={isLit(box.lit, row, place)}>
                <th scope="row">
                  {row.who ? (
                    <button type="button" onClick={() => onOpen(row.who!)}>
                      <Face student={row.who.student} />
                      {row.name}
                      {row.beside ? <small> {row.beside}</small> : null}
                    </button>
                  ) : (
                    row.name
                  )}
                </th>
                {sets.map(({ set, series }) => {
                  const own = set.rows.find(({ id }) => id === row.id);
                  return (
                    <td key={`${set.id} ${series.source}`} data-level={own?.level}>
                      {own?.text ?? '–'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {more}
    </>
  );
}
/** Each student of them; of what somebody has one by one, the last there is, and which it is. */
const peopleOf = (sets: readonly Drawn[]) =>
  sets
    .flatMap(({ set }): readonly Row[] => {
      const { who } = set;
      if (!who) return set.rows;
      const last = lastOf(set);
      return last ? [{ ...last, id: set.id, name: set.name, beside: last.name, who }] : [];
    })
    .filter((row) => row.who !== undefined);
/** Who they are, each photo with what they have. */
function Faces({ box, sets }: Of) {
  const people = peopleOf(sets).map((row, index) => ({ row, place: index + 1 }));
  const { shown, more } = useFew(people, box.size > 2 ? 6 : 9);
  return (
    <>
      <ol className="cp-faces" data-many={Math.min(shown.length, 5)} data-size={box.size}>
        {shown.map(({ row, place }, index) => (
          <li
            key={row.id}
            data-level={row.level}
            data-lit={isLit(box.lit, row, place)}
            style={{ '--at': index } as CSSProperties}
          >
            <RowButton row={row}>
              <Face
                student={row.who!.student}
                size="lg"
                isTall={box.size > 2 || shown.length < 3}
              />
              <span>
                <span>
                  {row.name}
                  {row.beside ? <small>{row.beside}</small> : null}
                </span>
                <b>{row.text}</b>
              </span>
            </RowButton>
            <Note box={box} row={row} place={place} />
          </li>
        ))}
      </ol>
      {more}
    </>
  );
}
const ON_PODIUM = 3;
function Podium({ sets }: Of) {
  const people = peopleOf(sets).slice(0, ON_PODIUM);
  return (
    <ol className="cp-podium" data-many={people.length}>
      {people.map((row, index) => (
        <li key={row.id} style={{ '--at': index } as CSSProperties}>
          <RowButton row={row}>
            <Face student={row.who!.student} size="lg" isEager isTall={index === 0} />
            <span>{row.name}</span>
            <small>{row.beside}</small>
          </RowButton>
          <i>
            <b>{index + 1}</b>
            <span>{row.text}</span>
          </i>
        </li>
      ))}
    </ol>
  );
}
/** With the large one and how many are left, whole rows of five. */
const ON_WALL = 21;
/** All of them together, the first one larger. */
function Wall({ sets }: Of) {
  const people = peopleOf(sets);
  const left = people.length - ON_WALL;
  const shown = left > 1 ? people.slice(0, ON_WALL) : people;
  // The first takes the room of four, and the last row is as full as it can be.
  const cells = shown.length + (left > 1 ? 4 : 3);
  const emptyIn = (columns: number) => (columns - (cells % columns)) % columns;
  const [columns] = (people.length > 9 ? [5, 4, 6] : [4, 3]).sort(
    (a, b) => emptyIn(a) - emptyIn(b),
  );
  return (
    <ol className="cp-wall" style={{ '--columns': columns } as CSSProperties}>
      {shown.map((row, index) => (
        <li key={row.id} style={{ '--at': Math.min(index, FEW) } as CSSProperties}>
          <RowButton row={row}>
            <Face student={row.who!.student} size="lg" />
            <span className={index ? 'sr-only' : ''}>{row.name}</span>
          </RowButton>
        </li>
      ))}
      {left > 1 ? <li className="cp-left">+{left}</li> : null}
    </ol>
  );
}
function School({ box, sets, stage }: Of) {
  const rows = sets.flatMap(({ set }) => set.rows);
  const row = rows.find((one, index) => isLit(box.lit, one, index + 1)) ?? rows[0];
  const group = row?.who?.group ?? row?.group;
  return (
    <div className="cp-school">
      <LitSchool light={stage.light} room={group?.room} />
      {group ? <strong>{group.label}</strong> : null}
    </div>
  );
}
/** Before the lesson, in it or after it. */
const whenIn = (share: number) => {
  if (!share) return 'ahead';
  return share < 1 ? 'now' : 'past';
};
/** The lessons one after the other, and where the hour is. */
function Day({ box, sets }: Of) {
  return (
    <ol className="cp-day">
      {sets.flatMap(({ set }) =>
        set.rows.map((row, index) => (
          <li
            key={row.id}
            data-when={whenIn(row.share)}
            data-lit={isLit(box.lit, row, index + 1)}
            style={at(row.share, { '--at': index })}
          >
            <time>{row.text}</time>
            <RowButton row={row}>
              <b>{row.name}</b>
              <small>{row.beside}</small>
            </RowButton>
            <Note box={box} row={row} place={index + 1} set={set} />
          </li>
        )),
      )}
    </ol>
  );
}
/** One number, as large as the box lets it be: as it was asked for or, of a list, how many they are. */
function NumberOf({ box, sets, stage }: Of) {
  const [name = ''] = box.of;
  const said = name.includes('.') ? stage.counts(name) : null;
  const { text, of } = said ? { text: said.text, of: '' } : partOf(sets[0]!);
  return (
    <p className="cp-number" style={{ '--letters': Math.max(2, text.length) } as CSSProperties}>
      <Count text={text} />
      {of ? <small> {of}</small> : null}
    </p>
  );
}

const DRAWN: Record<DrawV1, (of: Of) => ReactNode> = {
  number: NumberOf,
  bars: Bars,
  columns: Columns,
  lines: Lines,
  dots: Dots,
  ring: Ring,
  people: People,
  way: Way,
  cross: Cross,
  heat: Heat,
  table: Table,
  faces: Faces,
  podium: Podium,
  wall: Wall,
  school: School,
  day: Day,
};
const OF_PEOPLE: ReadonlySet<DrawV1> = new Set(['faces', 'podium', 'wall']);
/** Whether there is anything of it to draw: a drawing of people takes people, and a line more than one point. */
export function canDraw({ draw, of }: BoxV1, stage: Pick<Stage, 'data' | 'counts'>): boolean {
  if (!draw) return false;
  const sets = setsOf(of, stage).filter(({ set }) => set.rows.some(({ value }) => value !== null));
  if (!sets.length) return false;
  const [{ series }] = sets as [Drawn];
  if (OF_PEOPLE.has(draw)) return peopleOf(sets).length > 0;
  if (draw === 'people') return series.by === 'students';
  if (draw === 'dots') return series.by === 'students' && series.full !== null;
  if (draw === 'way') return series.least !== null;
  if (draw === 'ring') return sets.every(isPart);
  if (draw === 'cross') return sets.length === 2;
  if (draw === 'lines') return sets[0]!.set.rows.length > 1;
  if (draw === 'day') return series.by === 'lessons' && series.unit === 'hora';
  if (draw === 'number' && of[0]!.includes('.')) return stage.counts(of[0]!) !== null;
  return true;
}
/** The least of the four parts of a phone that each needs to be read. */
const NEEDS: Partial<Record<DrawV1, number>> = {
  number: 1,
  ring: 1,
  faces: 1,
  columns: 2,
  lines: 2,
  people: 2,
  wall: 2,
  school: 2,
  bars: 3,
};
/** How many of the four parts of the page each of some boxes takes: what was asked for, as long as what it draws may be
 * read there, and the last of each line what is left of it. While the page is written, that is for the next one. */
export function widthsOf(boxes: readonly BoxV1[], isGrowing: boolean): readonly number[] {
  const lines: number[][] = [[]];
  for (const { draw, wide, has, ways, rows } of boxes) {
    const isWhole = has.length > 0 || ways.length > 0 || rows.length > 0;
    const least = draw ? (NEEDS[draw] ?? 4) : 1;
    const own = isWhole ? 4 : Math.max(wide, least);
    const line = lines.at(-1)!;
    const taken = line.reduce((sum, one) => sum + one, 0);
    if (taken + own > 4) lines.push([own]);
    else line.push(own);
  }
  return lines.flatMap((line, index) => {
    if (isGrowing && index === lines.length - 1) return line;
    const left = 4 - line.reduce((sum, one) => sum + one, 0);
    return line.map((own, at) => (at === line.length - 1 ? own + left : own));
  });
}
export function Drawing({ box }: Readonly<{ box: BoxV1 }>) {
  const stage = useStage();
  if (!box.draw || !canDraw(box, stage)) return null;
  const Draw = DRAWN[box.draw];
  return (
    <div className="cp-draw" data-draw={box.draw}>
      <Draw box={box} sets={setsOf(box.of, stage)} stage={stage} />
    </div>
  );
}
