import { useSyncExternalStore } from 'react';
import type { BoxV1, ShownV1 } from '../../../../shared/teachers/shown-v1';
import type { Known } from '../answers';
import { onAsked, openAnswer, stepNow, tellAll } from '../living/steps';

/*
 * The pages that Claude drew in this visit (BN-DEC-228), each one a step of the browser as any other answer.
 */
/** What a page is made with: what the teacher asked, and what the tools said for it. */
export type From = { asked: string; told: readonly string[] };
export type Page = {
  shown: ShownV1;
  from: From;
  isGrowing?: boolean;
  /** How the year ended, as it was read for it. */
  finals?: NonNullable<Known['finals']> | null;
};
const pages = new Map<number, Page>();
export const pageNow = () => pages.get(stepNow());
/** The one in the address; nothing when the answer there is drawn by the portal. */
export const useShown = (): Page | undefined => useSyncExternalStore(onAsked, pageNow);
/** Another page or, `isHere`, the one in sight as it is now. */
export function putPage(page: Page, isHere: boolean): void {
  if (!isHere) openAnswer(null);
  pages.set(stepNow(), page);
  tellAll();
}

const inFew = (text: string) => (text.length > 90 ? `${text.slice(0, 88)}…` : text);
/** What a box is, in a line. */
export function boxTold({ title, text, draw, of, flow, has, ways, items }: BoxV1): string {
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
    `A página que você desenhou com show: ${page.shown.title}`,
    ...page.shown.page.map((box, index) => `${index + 1}) ${boxTold(box)}`),
  ];
}
