import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import type { Mark } from '../../school';

type Given = Exclude<Mark, null>;
/** What is in the place of a grade: nothing, a grade, or what only the teacher knows how to read, with the grades it
 * may be, as in "1,0 ou 7,0". */
export type Cell =
  | { is: 'blank' }
  | { is: 'mark'; value: Given }
  | { is: 'odd'; text: string; marks: readonly Given[] };
const BLANK: Cell = { is: 'blank' };

/** A dash, or dots to be written over, are no grade. */
const NOTHING = /^[\s.…\-–—_*]*$/u;
/** Whoever did not do it, as teachers write it in a list. */
const MISSED = /^(?:n ?\/? ?f|f|falt(?:a|ou)|ausente|n(?:ao)? (?:fez|compareceu))$/u;
const POINTS = /^\d{1,3}(?:[.,]\d+)?$/u;

const EITHER = ' ou ';
const choicesIn = (text: string): Given[] =>
  text.includes(EITHER)
    ? text.split(EITHER).flatMap((one) => {
        const cell = cellOf(one);
        return cell.is === 'mark' ? cell.value : [];
      })
    : [];
/** A cell of a list as a grade. More than two decimals, of an average, are rounded to what a grade takes. */
export function cellOf(written: string): Cell {
  const text = written.replace(/\s+/gu, ' ').trim();
  if (NOTHING.test(text)) return BLANK;
  const said = plain(text)
    .replace(/ ?½/gu, ',5')
    .replace(/(?<=\d) ?([.,]) ?(?=\d)/gu, '$1')
    .replace(/ ?(?:pts?|pontos?)\.?$/u, '');
  if (MISSED.test(said.replaceAll('.', ''))) return { is: 'mark', value: 'NF' };
  if (!POINTS.test(said)) return { is: 'odd', text, marks: choicesIn(text) };
  return { is: 'mark', value: Math.round(Number(said.replace(',', '.')) * 100) / 100 };
}
