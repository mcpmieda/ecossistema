import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import type { Mark } from '../../school';

type Given = Exclude<Mark, null>;
/** What is in the place of a grade: nothing, a grade, or what only the teacher knows how to read, with the grades it
 * may be, as in "1,0 ou 7,0". */
export type Cell =
  | { is: 'blank' }
  | { is: 'mark'; value: Given }
  | { is: 'odd'; text: string; marks: readonly Given[] };

/** A dash, or dots to be written over, are no grade. */
const NOTHING = /^[\s.…\-–—_*]*$/u;
/** Whoever did not do it, as teachers write it in a list. */
const MISSED = /^(?:n ?\/? ?f|f|falt(?:a|ou)|ausente|n(?:ao)? (?:fez|veio|compareceu))$/u;
const POINTS = /^\d{1,3}(?:[.,]\d+)?$/u;
/** A grade as it is written; more than two decimals, of an average, are rounded to what a grade takes. */
function markIn(said: string): Given | null {
  if (MISSED.test(said.replaceAll('.', ''))) return 'NF';
  return POINTS.test(said) ? Math.round(Number(said.replace(',', '.')) * 100) / 100 : null;
}
/** The grades in what is not only one: "1,0 ou 7,0", "8/10", "5,5 (rec)". */
const choicesIn = (said: string): Given[] => [
  ...new Set(said.split(/[^\da-z.,]+|\bou\b/u).flatMap((one) => markIn(one) ?? [])),
];
/** A cell of a list as a grade. */
export function cellOf(written: string): Cell {
  const text = written.replace(/\s+/gu, ' ').trim();
  if (NOTHING.test(text)) return { is: 'blank' };
  const said = plain(text)
    .replace(/ ?½/gu, ',5')
    .replace(/(?<=\d) ?([.,]) ?(?=\d)/gu, '$1')
    .replace(/ ?(?:pts?|pontos?)\.?$/u, '')
    .replace(/(?<=\d)\.$/u, '');
  const value = markIn(said);
  return value === null ? { is: 'odd', text, marks: choicesIn(said) } : { is: 'mark', value };
}
