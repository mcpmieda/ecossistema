import { growsV1 } from '../../../../shared/teachers/grows-v1';
import {
  isChangeV1,
  readShowV1,
  withShowV1,
  type BoxV1,
  type ShownV1,
  type ShowV1,
} from '../../../../shared/teachers/shown-v1';
import { Unread, type Known } from '../answers';
import { stepNow } from '../living/steps';
import { compose, isPage, type Composed } from './compose';
import { refOf } from '../measures';
import { boxTold, pageNow, putPage, type From } from './pages';
import type { Who } from './series';

/*
 * What Claude draws, as it comes and once it is done, and what it is told of it: what there is on the page by now, by its
 * place, and what was left out and why.
 */
/** As many rows of something that was counted as Claude is told. */
const ROWS = 12;
const named = ({ group, student }: Who) => refOf(group, student);
/** What there is on it, in the numbers of the page. */
function toldOf({ data, page, lost }: Composed, shown: ShownV1): string {
  const placeOf = ({ id }: BoxV1) => shown.page.findIndex((box) => box.id === id) + 1;
  const counted = [...data].map(([name, series]) => {
    const each = series.sets.map((set) => {
      const rows = set.rows
        .slice(0, ROWS)
        .map(({ who, name: row, text }) => [who ? named(who) : row, text].join(' '));
      const more = set.rows.length > ROWS ? '…' : '';
      const whose = set.who ? named(set.who) : set.name;
      return [whose, rows.join('; ') + more].filter(Boolean).join(': ');
    });
    return `${name} (${series.source}), ${series.many} de ${series.all}: ${each.join(' / ')}`;
  });
  const left = lost.map(({ text, why }) => `“${text}”: ${why}`);
  return [
    'Na tela:',
    ...page.map((box) => `${placeOf(box)}) ${boxTold(box)}`),
    ...counted,
    ...(left.length ? [`Ficou de fora: ${left.join('; ')}.`] : []),
  ].join('\n');
}
/** Opens what Claude drew or changes the page in sight, and says what came of it, with what the page is called. Nothing
 * opens when nothing is left of it: the answer is then the one that the portal draws. Whoever asks reads how the year
 * ended, when it takes that, and asks again (`Unread`). */
export function showPage(
  action: ShowV1,
  from: From,
  known: Known,
): { isDone: boolean; told: string; title: string } {
  const now = pageNow();
  const isGrowing = now?.isGrowing === true;
  const isChange = now !== undefined && !isGrowing && isChangeV1(action);
  const { drop: _, ...own } = action;
  const shown = isChange ? withShowV1(now.shown, action) : own;
  const of = isChange ? { ...from, told: [...now.from.told, ...from.told] } : from;
  const composed = compose(shown, of, known);
  const told = toldOf(composed, shown);
  if (!isPage(composed))
    return { isDone: false, told: `Nada disso dá para mostrar.\n${told}`, title: '' };
  putPage({ shown, from: of, finals: known.finals ?? null }, isChange || isGrowing);
  const title = composed.title
    .map(({ who, text, is }) => (who && is === 'name' ? named(who) : text))
    .join('');
  return { isDone: true, told, title };
}
/** The step of the page that is being written; the teacher may have gone to another. */
let growing: number | null = null;
/** As far as Claude wrote a page (`json`): each box as soon as it is whole. What changes the page in sight is seen once it
 * is done. */
export function growPage(json: string, from: From, known: Known): void {
  const written = growsV1(json);
  const shown = written && readShowV1(written);
  const isHere = growing !== null;
  if (!shown || isChangeV1(shown) || (isHere && growing !== stepNow())) return;
  try {
    if (!isHere && !isPage(compose(shown, from, known))) return;
  } catch (cause) {
    // How the year ended is read for the whole page.
    if (cause instanceof Unread) return;
    throw cause;
  }
  putPage({ shown, from, isGrowing: true }, isHere);
  growing = stepNow();
}
/** Nothing more is written: what came is what there is. */
export function stopsGrowing(): void {
  const page = pageNow();
  if (page?.isGrowing && growing === stepNow()) putPage({ ...page, isGrowing: false }, true);
  growing = null;
}
