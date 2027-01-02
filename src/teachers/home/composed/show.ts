import { useSyncExternalStore } from 'react';
import {
  isChangeV1,
  withShowV1,
  type BoxV1,
  type ShownV1,
  type ShowV1,
} from '../../../../shared/teachers/shown-v1';
import { Unread, type Known } from '../answers';
import type { DoneOne } from '../agent';
import { onAsked, openAnswer, stepNow, tellAll } from '../living/steps';
import { compose, isPage, type Composed, type From } from './compose';
import { rowsIn } from './series';

/*
 * The pages that Claude drew in this visit, each one a step of the browser as any other answer, and what Claude is told of
 * them: what there is now, by its place, and what was left out and why.
 */
type Page = { shown: ShownV1; from: From; isGrowing?: boolean };
const pages = new Map<number, Page>();
const pageNow = () => pages.get(stepNow());
/** The one in the address; nothing when the answer there is drawn by the portal. */
export const useShown = (): Page | undefined => useSyncExternalStore(onAsked, pageNow);

/** As many rows of something that was counted as Claude is told. */
const ROWS = 12;
const inFew = (text: string) => (text.length > 90 ? `${text.slice(0, 88)}…` : text);
/** What a box is, in a line. */
function boxTold({ title, text, draw, of, flow, has, ways, items }: BoxV1): string {
  const inside = has.map((one) => one.title || one.draw || inFew(one.text)).filter(Boolean);
  return [
    title,
    draw && `${draw} de ${of.join(', ')}`,
    text && `“${inFew(text)}”`,
    items.length > 0 && `${items.length} itens`,
    ways.length > 0 && `pergunta: ${ways.join(' / ')}`,
    inside.length > 0 && `${flow}: ${inside.join('; ')}`,
  ]
    .filter(Boolean)
    .join(' | ');
}
/** The page in sight, for Claude to speak of it and to change it; nothing when it drew none. */
export function outlineNow(): readonly string[] {
  const page = pageNow();
  if (!page) return [];
  return [
    `A página que você desenhou: ${page.shown.title}`,
    ...page.shown.page.map((box, index) => `${index + 1}) ${boxTold(box)}`),
  ];
}
/** What there is on it, in the numbers of the page. */
function toldOf({ data, page, places, lost }: Composed): string {
  const counted = [...data].map(([name, series]) => {
    const rows = rowsIn(series);
    const each = rows.slice(0, ROWS).map(({ who, name: called, text }) => {
      const ref = who ? `{${who.group.label}:${who.student.number}}` : called;
      return `${ref} ${text}`;
    });
    return `${name} (${series.source}): ${rows.length} de ${series.all}: ${each.join('; ')}${rows.length > ROWS ? '…' : ''}`;
  });
  return [
    `Na tela: ${page.map((box, index) => `${places[index]}) ${boxTold(box)}`).join('\n')}`,
    ...counted,
    ...(lost.length
      ? [`Ficou de fora: ${lost.map(({ text, why }) => `“${inFew(text)}”: ${why}`).join('; ')}.`]
      : []),
  ].join('\n');
}
/** Opens what Claude drew or changes the page in sight, and says what came of it. Nothing opens when nothing is left of
 * it: the answer is then the one that the portal draws. */
export function showPage(action: ShowV1, from: From, known: Known): DoneOne {
  const now = pageNow();
  const isChange = now !== undefined && isChangeV1(action);
  const { drop: _, ...own } = action;
  const shown = isChange ? withShowV1(now.shown, action) : own;
  const of = isChange ? { ...from, told: [...now.from.told, ...from.told] } : from;
  let composed: Composed;
  try {
    composed = compose(shown, of, known);
  } catch (cause) {
    if (!(cause instanceof Unread)) throw cause;
    return { isDone: false, told: 'Como o ano terminou ainda não foi lido. Use study antes.' };
  }
  if (!isPage(composed))
    return { isDone: false, told: `Nada disso dá para mostrar.\n${toldOf(composed)}` };
  if (!isChange) openAnswer(null);
  pages.set(stepNow(), { shown, from: of });
  tellAll();
  return { isDone: true, told: toldOf(composed) };
}
/** The one Claude is still writing, as far as it goes. It is the same page until it is done. */
export function growsPage(shown: ShownV1, from: From, isNew: boolean): void {
  if (isNew) openAnswer(null);
  pages.set(stepNow(), { shown, from, isGrowing: true });
  tellAll();
}
