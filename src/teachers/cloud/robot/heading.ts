import type { WordHeadV1 } from '../../../../shared/teachers/cloud-v1';
import { mergedIn, unlink } from './merging';
import { around, inside } from './nodes';
import { bothOf, piecesOf, replace, rewrite, textOf } from './pages';
import { any } from './ways';

/*
 * What is over an exam: of whom, of which class, how much it is worth and of which day. Each of them has its name before
 * it, in a line, in a cell of a table or in a box of text.
 */
const NAMES = {
  student: String.raw`nome(?: completo)?(?: d[oae] (?:alun[oa]|estudante|discente)(?:\(a\))?)?|alun[oa]|discente|estudante`,
  class: 'turma',
  worth: 'valor',
  date: 'data',
  teacher: 'nome d[oa] (?:prof(?:essora?)?|docente)|prof(?:essora?|a)?|docente',
  subject: 'disciplina|componente(?: curricular)?|mat[ée]ria',
  year: 's[ée]rie|ano',
} as const satisfies Record<WordHeadV1, string>;
export const HEAD_NAMES = Object.keys(NAMES) as readonly WordHeadV1[];
/** "DATA:", "Valor da prova »", "Professor(a):", "Turma ____"; "Nome da escola:" is not of a student. */
const labelOf = (names: string, more = '') =>
  String.raw`(?:${names})(?:\s?\([^)]{1,9}\)|\.ª?|ª)?${more}(?:\s{0,9}[:»›=]{1,3}|(?=\s{0,9}_{2}))`;
const MORE = String.raw`(?:\s{1,3}d[aeo]\s{1,3}\p{L}{1,20})?`;
const LABELS = Object.fromEntries(
  HEAD_NAMES.map((name) => [
    name,
    new RegExp(
      String.raw`(^|[^\p{L}])(${labelOf(NAMES[name], name === 'student' ? '' : MORE)}\s*)`,
      'giu',
    ),
  ]),
) as Record<WordHeadV1, RegExp>;
/** In a cell of its own, the name needs nothing after it. */
const ALONE = Object.fromEntries(
  HEAD_NAMES.map((name) => [name, new RegExp(String.raw`^\s*(?:${NAMES[name]})\s*$`, 'iu')]),
) as Record<WordHeadV1, RegExp>;
/** "Caro(a) aluno(a):" is said to them, and is of none. */
const GREETING = /(?:car|querid|prezad|estimad)[oa]s?(?:\([ao]\))?\s*$/iu;
/** What has a name of its own, whatever it is: "Nº:", "1º Bimestre:". Of more than one word only the ones that are known:
 * in "Fulana de Tal Nº:", it does not begin in the middle of whose it is. */
const KNOWN =
  'nota|data|valor|per[íi]odo|carga|total|turno|hora|assinatura|visto|conte[úu]do|unidade|bimestre|trimestre|etapa';
const OTHER = String.raw`(?:\d{1,2}[ºª°]\s)?(?:(?:${KNOWN})(?: \p{L}{1,12}){1,2}|\p{L}[\p{L}º°ª.]{1,20})\s{0,3}:`;
/** Up to where what is said after a name goes: a wide space, or the next name. */
const ENDS = new RegExp(
  String.raw`\s{3,}|\t|\s*\|\s*|\s+(?=${OTHER}|${labelOf(any(...Object.values(NAMES)), MORE)})`,
  'iu',
);
/** A day, or the blank for one, which has wide spaces in it. */
const DAY = /^[\d_]*\s{0,9}\/\s{0,9}[\d_]*(?:\s{0,9}\/\s{0,9}[\d_]*)?/u;

export type HeadField = {
  readonly name: WordHeadV1;
  /** What is said there: nothing, when it is only the blank for it. */
  readonly value: string;
  /** Filled by Word, with the list of the students. */
  readonly isMerged: boolean;
};
type Found = { readonly paragraph: Element; readonly start: number; readonly stop: number };
/** Where what is said after one of these names is: after it in its line or, in a table, in the cell beside it. */
function placeIn(paragraph: Element, name: WordHeadV1, start: number): Found {
  const text = textOf(paragraph);
  const rest = text.slice(start);
  const day = name === 'date' ? DAY.exec(rest)?.[0].trimEnd().length : undefined;
  const end = day || (ENDS.exec(rest)?.index ?? rest.trimEnd().length);
  if (rest.slice(0, end).trim()) return { paragraph, start, stop: start + end };
  const other = rest.trim() ? undefined : inside(around(paragraph, 'tc')?.nextElementSibling, 'p');
  const isNamed = other && new RegExp(OTHER, 'iu').test(textOf(other));
  return other && !isNamed && !HEAD_NAMES.some((one) => ALONE[one].test(textOf(other)))
    ? { paragraph: other, start: 0, stop: textOf(other).length }
    : { paragraph, start, stop: start };
}
/** All the places of a line that have this name, the last first: one that is written over moves the ones after it. */
function foundIn(paragraph: Element, name: WordHeadV1): Found[] {
  const text = textOf(paragraph);
  if (ALONE[name].test(text))
    return around(paragraph, 'tc') ? [placeIn(paragraph, name, text.length)] : [];
  return [...text.matchAll(LABELS[name])]
    .filter(({ index, 1: before }) => !GREETING.test(text.slice(0, index + before!.length)))
    .map(({ index, 0: label }) => placeIn(paragraph, name, index + label.length))
    .reverse();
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

const saidAt = ({ paragraph, start, stop }: Found) => {
  const value = textOf(paragraph).slice(start, stop).trim();
  return isBlank(value) ? '' : value;
};
export const headIn = (paragraphs: readonly Element[]): HeadField[] =>
  paragraphs.flatMap((paragraph) =>
    HEAD_NAMES.flatMap((name) =>
      foundIn(paragraph, name)
        .reverse()
        .map((found) => ({ name, value: saidAt(found), isMerged: mergedAt(found).length > 0 })),
    ),
  );
/** Writes it in every place that has that name; in how many. With `isSaid`, only where something is said. */
export function setHead(
  paragraphs: readonly Element[],
  name: WordHeadV1,
  value: string,
  isSaid = false,
): number {
  let many = 0;
  for (const paragraph of paragraphs)
    for (const [nth, one] of bothOf(paragraph).entries())
      for (const found of foundIn(one, name)) {
        if (isSaid && !saidAt(found)) continue;
        writeIn(found, value);
        if (!nth) many += 1;
      }
  return many;
}
function writeIn(found: Found, value: string): void {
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
