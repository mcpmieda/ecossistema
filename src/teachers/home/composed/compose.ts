import type { BoxV1, CountedV1, ShownV1 } from '../../../../shared/teachers/shown-v1';
import { Unanswered, type Known } from '../answers';
import { heldIn } from './box';
import type { From } from './pages';
import { seriesOf, type Series } from './series';
import { countedIn, truthOf, type Lost, type Said, type Truth } from './truth';

/** A page as it may be shown: everything in it counted now, and what nobody has left out. */
export type Composed = {
  title: readonly Said[];
  data: ReadonlyMap<string, Series>;
  says: Truth['says'];
  page: readonly BoxV1[];
  lost: readonly Lost[];
};
/** How many things there are in each part of a page. */
const partsIn = (boxes: readonly BoxV1[]): readonly number[] => [
  boxes.length,
  ...boxes.flatMap(({ has, items, rows }) => [items.length, rows.length, ...partsIn(has)]),
];
export const countsIn = (data: Composed['data']) => (token: string) => countedIn(token, data);

/** What was counted of the grades as they are now: while the page is written, each thing is counted once. */
let kept: { of: readonly unknown[]; series: Map<string, Series | string> } = {
  of: [],
  series: new Map(),
};
/** A word when it cannot be counted: why. */
function countOnce(asked: CountedV1, known: Known): Series | string {
  const { grades, finals, isYear, inSight, group, now } = known;
  const of = [grades, finals, isYear, inSight, group, known.termOf(group.id).id, now];
  if (of.some((one, at) => one !== kept.of[at])) kept = { of, series: new Map() };
  const key = JSON.stringify(asked);
  let found = kept.series.get(key);
  if (found === undefined) {
    try {
      found = seriesOf(asked, known);
    } catch (cause) {
      if (!(cause instanceof Unanswered)) throw cause;
      found = cause.message;
    }
    kept.series.set(key, found);
  }
  return found;
}
/** What Claude called it or, when that may not be said, what is counted there. */
function titleOf(said: readonly Said[], data: Composed['data']): readonly Said[] {
  const [series] = data.values();
  return said.length || !series ? said : [{ text: series.source, is: 'words' }];
}
export function compose(shown: ShownV1, { asked, told }: From, known: Known): Composed {
  const data = new Map<string, Series>();
  const lost: Lost[] = [];
  for (const [name, counted] of Object.entries(shown.data)) {
    const series = countOnce(counted, known);
    if (typeof series === 'string') lost.push({ text: name, why: series });
    else data.set(name, series);
  }
  const truth = truthOf(data, { known, told, asked, parts: partsIn(shown.page) });
  const loses = (text: string, why: string) => lost.push({ text, why });
  const stage = { data, says: truth.says, counts: countsIn(data), loses };
  return {
    title: titleOf(truth.says(shown.title), data),
    data,
    says: truth.says,
    page: shown.page.flatMap((box) => heldIn(box, stage) ?? []),
    lost: [...lost, ...truth.lost],
  };
}
/** Whether there is a page in it: with nothing to see, the answer is the one the portal draws by itself. */
export const isPage = ({ page }: Composed) =>
  page.some(({ draw, has, rows, text, items, ways }) =>
    Boolean(draw ?? (has.length || rows.length || text || items.length || ways.length)),
  );
