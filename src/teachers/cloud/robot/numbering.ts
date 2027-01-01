/*
 * The numbers Word puts by itself before the paragraphs of a list: "3.", "b)". They are drawn and are not written in the
 * document, and the teacher calls a question by them.
 */
import { all, inside, made, own, putAfter, putFirst, putIn, setValue, valueOf } from './nodes';

// shortcut: a list that comes from the style of the paragraph has none here, until somebody has one.
type Level = { readonly start: number; readonly format: string; readonly looks: string };
type List = { readonly of: string; readonly levels: ReadonlyMap<number, Level> };

const ROMAN: readonly (readonly [number, string])[] = [
  [50, 'l'],
  [40, 'xl'],
  [10, 'x'],
  [9, 'ix'],
  [5, 'v'],
  [4, 'iv'],
  [1, 'i'],
];
function roman(number: number): string {
  const [most, sign] = ROMAN.find(([one]) => one <= number) ?? [0, ''];
  return most ? sign + roman(number - most) : '';
}
const letter = (number: number) =>
  String.fromCodePoint(97 + ((number - 1) % 26)).repeat(Math.ceil(number / 26));
/** A number as a list shows it; a bullet has none. */
const SHOWN: Readonly<Record<string, (number: number) => string>> = {
  decimal: String,
  decimalZero: (number) => String(number).padStart(2, '0'),
  ordinal: (number) => `${number}º`,
  lowerLetter: letter,
  upperLetter: (number) => letter(number).toUpperCase(),
  lowerRoman: roman,
  upperRoman: (number) => roman(number).toUpperCase(),
};

/** Of each list of the document, how its levels are numbered. */
function listsIn(numbering: Document): ReadonlyMap<string, List> {
  const shapes = new Map(
    all(numbering, 'abstractNum').map((shape) => [
      own(shape, 'abstractNumId') ?? '',
      new Map(
        all(shape, 'lvl').map((level): [number, Level] => [
          Number(own(level, 'ilvl')),
          {
            start: Number(valueOf(inside(level, 'start')) ?? 1),
            format: valueOf(inside(level, 'numFmt')) ?? 'decimal',
            looks: valueOf(inside(level, 'lvlText')) ?? '',
          },
        ]),
      ),
    ]),
  );
  return new Map(
    all(numbering, 'num').map((list) => {
      const of = valueOf(inside(list, 'abstractNumId')) ?? '';
      const levels = new Map(shapes.get(of));
      const again = [...list.children].filter(({ localName }) => localName === 'lvlOverride');
      for (const one of again) {
        const at = Number(own(one, 'ilvl'));
        const [level, start] = [levels.get(at), valueOf(inside(one, 'startOverride'))];
        if (level && start !== undefined) levels.set(at, { ...level, start: Number(start) });
      }
      // One that begins again is counted by itself.
      return [
        own(list, 'numId') ?? '',
        { of: again.length ? `${of} ${own(list, 'numId')}` : of, levels },
      ];
    }),
  );
}
/** Of which list a paragraph is, and how deep in it. */
const numberedIn = (paragraph: Element) => inside(inside(paragraph, 'pPr'), 'numPr');
/** What is drawn before each of these paragraphs, in their order; '' where there is nothing. */
export function marksOf(paragraphs: readonly Element[], numbering: Document): string[] {
  const lists = listsIn(numbering);
  const counts = new Map<string, number[]>();
  return paragraphs.map((paragraph) => {
    const numbered = numberedIn(paragraph);
    const list = lists.get(valueOf(inside(numbered, 'numId')) ?? '');
    if (!list) return '';
    const at = Number(valueOf(inside(numbered, 'ilvl')) ?? 0);
    const before = counts.get(list.of) ?? [];
    const startOf = (level: number) => list.levels.get(level)?.start ?? 1;
    const now = Array.from({ length: at + 1 }, (_, level) =>
      level === at ? (before[level] ?? startOf(level) - 1) + 1 : (before[level] ?? startOf(level)),
    );
    counts.set(list.of, now);
    const level = list.levels.get(at);
    if (!level || !SHOWN[level.format]) return '';
    return level.looks.replace(/%(\d)/gu, (_, nth: string) => {
      const { format = 'decimal' } = list.levels.get(Number(nth) - 1) ?? {};
      return SHOWN[format]?.(now[Number(nth) - 1] ?? 1) ?? '';
    });
  });
}
/** Has a list go on from another number at one of its paragraphs: from there on it is another list, that looks the same. */
export function countFrom(
  paragraphs: readonly Element[],
  number: number,
  numbering: Document,
): void {
  const numbered = numberedIn(paragraphs[0]!)!;
  const was = valueOf(inside(numbered, 'numId'));
  const level = valueOf(inside(numbered, 'ilvl')) ?? '0';
  const lists = all(numbering, 'num');
  const list = lists.find((one) => own(one, 'numId') === was)!;
  const next = String(Math.max(...lists.map((one) => Number(own(one, 'numId')))) + 1);
  const again = made(list, 'num', { numId: next }, [...(list.cloneNode(true) as Element).children]);
  const start = made(list, 'startOverride', { val: String(number) });
  const set = all(again, 'lvlOverride').find((one) => own(one, 'ilvl') === level);
  inside(set, 'startOverride')?.remove();
  if (set) putFirst(set, start);
  else putIn(again, [made(list, 'lvlOverride', { ilvl: level }, [start])]);
  putAfter(lists.at(-1)!, [again]);
  for (const paragraph of paragraphs) {
    const of = inside(numberedIn(paragraph), 'numId');
    if (of && valueOf(of) === was) setValue(of, next);
  }
}
