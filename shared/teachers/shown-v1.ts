import { MEASURES_V1, type ActionV1, type MeasureV1, type WhenV1 } from './assistant-v1';

/*
 * A page that Claude draws for an answer (BN-DEC-228): boxes, one inside the other, each with words, a drawing of
 * something the page counts, a question to the teacher or other boxes. Claude says which, in what order and how they
 * look; every number, name and photo is of the page. It is read here, by the school and by the page, the same way: what
 * is out of its form is left out, and the rest stays.
 */
/** The colour of the moment. */
export const TONES_V1 = ['blue', 'sky', 'green', 'gold', 'red', 'violet', 'night'] as const;
export type ToneV1 = (typeof TONES_V1)[number];
/** How the page begins: with its title in large letters, with the first box over it, or with that box alone. */
export const BEGINS_V1 = ['title', 'box', 'none'] as const;
/** What a box is made of: nothing, glass, the colour of its tone, the blackboard, a sheet of paper, or a band from side to
 * side of the screen. */
export const LOOKS_V1 = ['plain', 'glass', 'solid', 'board', 'paper', 'band'] as const;
export type LookV1 = (typeof LOOKS_V1)[number];
/** How what is inside a box goes: one under the other, beside, on a rail that slides, one step at a time, one of them
 * chosen, on a line of time or face to face. */
export const FLOWS_V1 = ['down', 'side', 'rail', 'steps', 'choose', 'line', 'versus'] as const;
export type FlowV1 = (typeof FLOWS_V1)[number];
export const DRAWS_V1 = [
  'number',
  'bars',
  'columns',
  'lines',
  'dots',
  'ring',
  'people',
  'way',
  'cross',
  'heat',
  'table',
  'faces',
  'podium',
  'wall',
  'school',
  'day',
] as const;
export type DrawV1 = (typeof DRAWS_V1)[number];
/** What a row of something counted is: a student, a class, a trimester, an assessment, a tenth of the points or a lesson. */
export const ROWS_V1 = ['students', 'classes', 'terms', 'parts', 'bands', 'lessons'] as const;
export type RowsV1 = (typeof ROWS_V1)[number];
/** Something for the page to count, as it does for an answer: with no class it is of the one in sight or of all of them. */
export type CountedV1 = MeasureV1 & {
  by: RowsV1;
  when: WhenV1;
  classes: readonly string[];
  /** "8A:4". */
  who: readonly string[];
  where: ActionV1<'students'>['where'];
  first: 'most' | 'least';
  /** The order was said: what goes by the hour or by the calendar is by what it has. */
  isSorted: boolean;
  top: number;
  /** Of the lessons, from 1, a Monday, to 7; 0 is today. */
  day: number;
};
export type BoxV1 = {
  /** The same while it is on the page, whatever comes before it. */
  id: string;
  /** In a change, the place of the one it takes, from 1, or the one it goes after. */
  n: number;
  after: number;
  title: string;
  text: string;
  items: readonly string[];
  /** One picture of the keyboard. */
  icon: string;
  draw: DrawV1 | null;
  /** What it draws, by the letter it has in `data`. */
  of: readonly string[];
  /** The rows it is about, by their place from 1, "8A" or "8A:4". */
  lit: readonly string[];
  /** What the robot writes beside a row. */
  notes: readonly { at: string; text: string }[];
  /** A table of words, the first line with what each column is. */
  rows: readonly (readonly string[])[];
  /** What the teacher may answer, which goes back to Claude; with `many`, more than one. */
  ways: readonly string[];
  many: boolean;
  flow: FlowV1;
  look: LookV1 | null;
  tone: ToneV1 | null;
  /** From 1 to 4. */
  size: number;
  /** In fourths of the page. */
  wide: number;
  has: readonly BoxV1[];
};
export type ShownV1 = {
  title: string;
  tone: ToneV1;
  begins: (typeof BEGINS_V1)[number];
  data: Readonly<Record<string, CountedV1>>;
  page: readonly BoxV1[];
};
/** As Claude asks for it. With `n`, `after` or `drop` it changes the page in sight, and is a new one without them. */
export type ShowV1 = ShownV1 & { drop: readonly number[] };

const TITLE = 120;
const TEXT = 700;
/** What one page holds: more than that nobody reads on a phone. */
const MOST = { boxes: 60, deep: 4, data: 16, items: 14, rows: 24, cells: 6, ways: 8, notes: 6 };

type Loose = Readonly<Record<string, unknown>>;
const isLoose = (value: unknown): value is Loose =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const listOf = (value: unknown): readonly unknown[] => {
  if (Array.isArray(value)) return value as unknown[];
  return value === undefined || value === null ? [] : [value];
};
/** One line of words: nothing of a page is written in it, and what looks like it is only letters. */
const words = (value: unknown, most = TEXT): string => {
  if (typeof value === 'number') return String(value);
  return typeof value === 'string' && value.length <= most ? value.trim() : '';
};
const allOf = (value: unknown, most: number, long = TITLE) =>
  listOf(value)
    .map((one) => words(one, long))
    .filter(Boolean)
    .slice(0, most);
const oneOf = <One extends string, Empty>(
  all: readonly One[],
  value: unknown,
  empty: Empty,
): One | Empty => all.find((one) => one === value) ?? empty;
const whole = (value: unknown, least: number, most: number, empty: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= least && number <= most ? number : empty;
};
const WHENS = ['', '1', '2', '3', 'year'] as const;
const SIGNS = ['>', '>=', '<', '<=', '='] as const;
const measureIn = (value: Loose): MeasureV1 | null => {
  const of = oneOf(MEASURES_V1, value.of, null);
  return of && { of, part: words(value.part, TITLE) };
};
const conditionsIn = (value: unknown): CountedV1['where'] | null => {
  const all = listOf(value).map((one) => {
    if (!isLoose(one)) return null;
    const [measure, is] = [measureIn(one), oneOf(SIGNS, one.is, null)];
    return measure && is && typeof one.value === 'number'
      ? { ...measure, is, value: one.value }
      : null;
  });
  // Without one of them it would be of somebody else.
  return all.includes(null) ? null : all.filter((one) => one !== null);
};
function countedIn(value: unknown): CountedV1 | null {
  if (!isLoose(value)) return null;
  const by = oneOf(ROWS_V1, value.by ?? 'students', null);
  // A lesson by itself is only when and where it is.
  const measure = measureIn({ of: by === 'lessons' ? 'size' : 'sum', ...value });
  const where = conditionsIn(value.where);
  if (!by || !measure || !where) return null;
  return {
    ...measure,
    by,
    when: oneOf(WHENS, words(value.when), ''),
    classes: allOf(value.classes, 40),
    who: allOf(value.who, 60),
    where,
    first: oneOf(['most', 'least'] as const, value.first, 'most'),
    isSorted: value.first !== undefined,
    top: whole(value.top, 0, 500, 0),
    day: whole(value.day, 0, 7, 0),
  };
}
const NAME = /^[a-z]\w{0,15}$/iu;
const MARKED = /\p{Extended_Pictographic}/u;
const notesIn = (value: unknown) =>
  listOf(value)
    .map((one) => (isLoose(one) ? { at: words(one.at, 40), text: words(one.text) } : null))
    .filter((one) => one !== null && one.at !== '' && one.text !== '')
    .slice(0, MOST.notes) as BoxV1['notes'];
const isEmpty = ({ title, text, items, draw, rows, ways, has }: BoxV1) =>
  !title && !text && !draw && !items.length && !rows.length && !ways.length && !has.length;
/** The boxes that are in their form. `left` is how many more a page holds. */
function boxesIn(value: unknown, left: { boxes: number }, within = ''): BoxV1[] {
  const deep = within.split('.').length;
  return listOf(value).flatMap((one, at) => {
    if (!isLoose(one) || left.boxes < 1) return [];
    left.boxes -= 1;
    const draw = oneOf(DRAWS_V1, one.draw, null);
    const rows = listOf(one.rows)
      .map((row) =>
        listOf(row)
          .slice(0, MOST.cells)
          .map((cell) => words(cell, 200)),
      )
      .slice(0, MOST.rows);
    const id = `${within}${at + 1}`;
    const box: BoxV1 = {
      id,
      n: whole(one.n, 1, MOST.boxes, 0),
      after: whole(one.after, 0, MOST.boxes, -1),
      title: words(one.title, TITLE),
      text: words(one.text),
      items: allOf(one.items, MOST.items, 300),
      icon: MARKED.test(words(one.icon, 16)) ? words(one.icon, 16) : '',
      // Words alone need no drawing to be a table.
      draw: draw === 'table' && rows.length ? null : draw,
      of: allOf(one.of, 4, 16),
      lit: allOf(one.lit, 12, 16),
      notes: notesIn(one.notes),
      rows: rows.length > 1 ? rows : [],
      ways: allOf(one.ways, MOST.ways, 160),
      many: one.many === true,
      flow: oneOf(FLOWS_V1, one.flow, 'down'),
      look: oneOf(LOOKS_V1, one.look, null),
      tone: oneOf(TONES_V1, one.tone, null),
      size: whole(one.size, 1, 4, 2),
      wide: whole(one.wide, 1, 4, 4),
      has: deep < MOST.deep ? boxesIn(one.has, left, `${id}.`) : [],
    };
    return isEmpty(box) ? [] : [box];
  });
}
/** What Claude wrote, in its form; whatever was not is not there. */
export function readShowV1(value: unknown): ShowV1 {
  const given = isLoose(value) ? value : {};
  const data = Object.entries(isLoose(given.data) ? given.data : {})
    .slice(0, MOST.data)
    .flatMap(([name, one]) => {
      const counted = NAME.test(name) ? countedIn(one) : null;
      return counted ? [[name, counted] as const] : [];
    });
  return {
    title: words(given.title, TITLE),
    tone: oneOf(TONES_V1, given.tone, 'blue'),
    begins: oneOf(BEGINS_V1, given.begins, 'title'),
    data: Object.fromEntries(data),
    page: boxesIn(given.page, { boxes: MOST.boxes }),
    drop: listOf(given.drop).flatMap((one) => whole(one, 1, MOST.boxes, 0) || []),
  };
}
const isSame = (one: CountedV1, other: CountedV1) => JSON.stringify(one) === JSON.stringify(other);
/** A name that nothing has yet. */
function freeIn(data: ShownV1['data'], name: string): string {
  let at = 2;
  while (data[`${name}${at}`]) at += 1;
  return `${name}${at}`;
}
/** Whether it changes the page in sight, and is not a new one. */
export const isChangeV1 = ({ page, drop }: ShowV1) =>
  drop.length > 0 || page.some(({ n, after }) => n > 0 || after >= 0);
/** What is written, of what was counted by other letters. */
const inLetters = (text: string, letters: ReadonlyMap<string, string>) =>
  text.replace(/\{([a-z]\w*)\./giu, (_, name: string) => `{${letters.get(name) ?? name}.`);
function withLetters(box: BoxV1, letters: ReadonlyMap<string, string>): BoxV1 {
  const said = (text: string) => inLetters(text, letters);
  return {
    ...box,
    title: said(box.title),
    text: said(box.text),
    items: box.items.map(said),
    notes: box.notes.map(({ at, text }) => ({ at, text: said(text) })),
    rows: box.rows.map((row) => row.map(said)),
    ways: box.ways.map(said),
    of: box.of.map((name) => name.replace(/^\w+/u, (letter) => letters.get(letter) ?? letter)),
    has: box.has.map((one) => withLetters(one, letters)),
  };
}
/** The same box, and all that is in it, by another id. */
const asOther = (box: BoxV1, id: string): BoxV1 => ({
  ...box,
  id,
  has: box.has.map((one, at) => asOther(one, `${id}.${at + 1}`)),
});
/** The page with a change in it. The places are the ones it had before, and what it does not name stays. */
export function withShowV1(shown: ShownV1, change: ShowV1): ShownV1 {
  // A letter that comes again for something else would change what is said already.
  const letters = new Map(
    Object.entries(change.data)
      .filter(([name, one]) => shown.data[name] && !isSame(shown.data[name], one))
      .map(([name]) => [name, freeIn(shown.data, name)]),
  );
  const last = Math.max(0, ...shown.page.map(({ id }) => Number(id)));
  const all = change.page.map((box, at) =>
    asOther(
      withLetters(box, letters),
      box.n ? (shown.page[box.n - 1]?.id ?? '') : String(last + at + 1),
    ),
  );
  const page = shown.page.flatMap((box, index) => {
    const at = index + 1;
    const own = all.find(({ n }) => n === at) ?? box;
    const next = all.filter((one) => !one.n && one.after === at);
    return [...(change.drop.includes(at) ? [] : [own]), ...next];
  });
  const isLast = ({ n, after }: BoxV1) => !n && (after < 0 || after > shown.page.length);
  return {
    ...shown,
    title: inLetters(change.title, letters) || shown.title,
    data: {
      ...shown.data,
      ...Object.fromEntries(
        Object.entries(change.data).map(([name, one]) => [letters.get(name) ?? name, one]),
      ),
    },
    page: [
      ...all.filter(({ n, after }) => !n && after === 0),
      ...page,
      ...all.filter(isLast),
    ].slice(0, MOST.boxes),
  };
}
