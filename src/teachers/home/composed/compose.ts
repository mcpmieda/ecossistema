import type { BoxV1, CountedV1, ShownV1 } from '../../../../shared/teachers/shown-v1';
import type { Known } from '../answers';
import { heldIn } from './box';
import { seriesOf, type Series } from './series';
import { countedIn, truthOf, type Lost, type Said, type Truth } from './truth';

/** What a page is made with: what the teacher asked, and what the tools said for it. */
export type From = { asked: string; told: readonly string[] };
/** A page as it may be shown: everything in it counted now, and what nobody has left out. */
export type Composed = {
  title: readonly Said[];
  data: ReadonlyMap<string, Series>;
  says: Truth['says'];
  page: readonly BoxV1[];
  /** The place each of them has in what Claude wrote, from 1. */
  places: readonly number[];
  lost: readonly Lost[];
};
/** How many things there are in each part of a page. */
const partsIn = (boxes: readonly BoxV1[]): readonly number[] => [
  boxes.length,
  ...boxes.flatMap(({ has, items, rows }) => [items.length, rows.length, ...partsIn(has)]),
];
export const countsIn = (data: Composed['data']) => (token: string) => countedIn(token, data);

/** What was counted of the grades as they are now: while the page is written, each thing is counted once. */
let kept: { of: readonly unknown[]; series: Map<string, Series | null> } = {
  of: [],
  series: new Map(),
};
function countOnce(asked: CountedV1, known: Known): Series | null {
  const { grades, finals, isYear, inSight, group, now } = known;
  const of = [grades, finals, isYear, inSight, group, known.termOf(group.id).id, now];
  if (of.some((one, at) => one !== kept.of[at])) kept = { of, series: new Map() };
  const key = JSON.stringify(asked);
  const found = kept.series.get(key);
  if (found !== undefined) return found;
  const series = seriesOf(asked, known);
  kept.series.set(key, series);
  return series;
}
export function compose(shown: ShownV1, { asked, told }: From, known: Known): Composed {
  const data = new Map<string, Series>();
  const lost: Lost[] = [];
  for (const [name, counted] of Object.entries(shown.data)) {
    const series = countOnce(counted, known);
    if (series?.sets.some(({ rows }) => rows.length)) data.set(name, series);
    else lost.push({ text: name, why: 'não há nada para mostrar nisso' });
  }
  const truth = truthOf(data, { known, told, asked, parts: partsIn(shown.page) });
  const stage = { data, says: truth.says, counts: countsIn(data) };
  const held = shown.page.flatMap((box, index) => {
    const own = heldIn(box, stage);
    return own ? [{ box: own, place: index + 1 }] : [];
  });
  return {
    title: truth.says(shown.title),
    data,
    says: truth.says,
    page: held.map(({ box }) => box),
    places: held.map(({ place }) => place),
    lost: [...lost, ...truth.lost],
  };
}
/** Whether there is a page in it: with nothing to see, the answer is the one the portal draws by itself. */
export const isPage = ({ page }: Composed) =>
  page.some(({ draw, has, rows, text, items, ways }) =>
    Boolean(draw ?? (has.length || rows.length || text || items.length || ways.length)),
  );
