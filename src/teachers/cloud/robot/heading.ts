import { mergedIn, unlink } from './merging';
import { around, inside } from './nodes';
import { bothOf, piecesOf, replace, rewrite, textOf } from './pages';
import { any } from './ways';

/*
 * What is over an exam: of whom, of which class, how much it is worth and of which day. Each of them has its name before
 * it, in a line, in a cell of a table or in a box of text.
 */
const NAMES = {
  student: 'nome(?: d[oa] alun[oa])?|alun[oa]|discente|estudante',
  class: 'turma',
  worth: 'valor',
  date: 'data',
  teacher: 'prof(?:essora?|a)?|docente',
  subject: 'disciplina|componente(?: curricular)?|mat[ée]ria',
  year: 's[ée]rie|ano',
} as const;
export type HeadName = keyof typeof NAMES;
export const HEAD_NAMES = Object.keys(NAMES) as readonly HeadName[];
/** "DATA:", "Valor da prova »", "Professor(a):", "Turma ____". */
const labelOf = (names: string) =>
  String.raw`(?:${names})(?:\s*\([^)]*\)|\.ª?|ª)?(?:\s+d[aeo]\s+\p{L}+)?(?:\s*[:»›=]+|(?=\s*_{2}))`;
const LABELS = Object.fromEntries(
  HEAD_NAMES.map((name) => [
    name,
    new RegExp(String.raw`(^|[^\p{L}])(${labelOf(NAMES[name])}\s*)`, 'iu'),
  ]),
) as Record<HeadName, RegExp>;
/** Up to where what is said after a name goes: a wide space, or the next name. */
const ENDS = new RegExp(
  String.raw`\s{3,}|\t|\s*\|\s*|\s+(?=${labelOf(any(...Object.values(NAMES)))})`,
  'iu',
);
/** A day, or the blank for one, which has wide spaces in it. */
const DAY = /^[\d_]*\s{0,9}\/\s{0,9}[\d_]*(?:\s{0,9}\/\s{0,9}[\d_]*)?/u;

export type HeadField = {
  readonly name: HeadName;
  /** What is said there: nothing, when it is only the blank for it. */
  readonly value: string;
  /** Filled by Word, with the list of the students. */
  readonly isMerged: boolean;
};
type Found = { readonly paragraph: Element; readonly start: number; readonly stop: number };
function foundIn(paragraph: Element, name: HeadName): Found | null {
  const text = textOf(paragraph);
  const label = LABELS[name].exec(text);
  if (!label) return null;
  const start = label.index + label[0].length;
  const rest = text.slice(start);
  const day = name === 'date' ? DAY.exec(rest)?.[0].trimEnd().length : undefined;
  const end = day || (ENDS.exec(rest)?.index ?? rest.trimEnd().length);
  if (rest.slice(0, end).trim()) return { paragraph, start, stop: start + end };
  // In a table, it may be in the cell beside it.
  const beside = around(paragraph, 'tc')?.nextElementSibling;
  const other = text.slice(start).trim() ? undefined : inside(beside, 'p');
  const isName = other && HEAD_NAMES.some((one) => LABELS[one].test(textOf(other)));
  return other && !isName
    ? { paragraph: other, start: 0, stop: textOf(other).length }
    : { paragraph, start, stop: start };
}
/** The fields of the list that are where something is said, or beside it without a word. */
const mergedAt = ({ paragraph, start, stop }: Found) =>
  mergedIn(paragraph).filter(({ letters }) => {
    let at = 0;
    for (const { node, text } of piecesOf(paragraph)) {
      if (node === letters[0]) return at >= start && at < Math.max(stop, start + 1);
      at += text.length;
    }
    return letters.every((one) => !one.textContent);
  });
const isBlank = (value: string) => !/[\p{L}\d]/u.test(value);

export const headIn = (paragraphs: readonly Element[]): HeadField[] =>
  paragraphs.flatMap((paragraph) =>
    HEAD_NAMES.flatMap((name): HeadField[] => {
      const found = foundIn(paragraph, name);
      if (!found) return [];
      const value = textOf(found.paragraph).slice(found.start, found.stop).trim();
      return [{ name, value: isBlank(value) ? '' : value, isMerged: mergedAt(found).length > 0 }];
    }),
  );
/** Writes it in every place that has that name; in how many. */
export function setHead(paragraphs: readonly Element[], name: HeadName, value: string): number {
  const places = paragraphs.flatMap((paragraph) => foundIn(paragraph, name) ?? []);
  for (const { paragraph } of places)
    for (const one of bothOf(paragraph)) writeIn(one, name, value);
  return places.length;
}
function writeIn(like: Element, name: HeadName, value: string): void {
  const found = foundIn(like, name) ?? { paragraph: like, start: 0, stop: textOf(like).length };
  const { paragraph, start, stop } = found;
  // With nothing else in it, a field of the list is only words by now.
  for (const field of mergedAt(found))
    unlink(field, field.letters.map((one) => one.textContent).join(''));
  const text = textOf(paragraph);
  const isBeside = start > 0 && start === stop && !/\s$/u.test(text.slice(0, start));
  const put = (isBeside ? ' ' : '') + value;
  if (text) replace(paragraph, { start, stop, put });
  else rewrite(paragraph, put);
}
