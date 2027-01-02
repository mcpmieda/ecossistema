import { useSyncExternalStore } from 'react';
import { goToHashV1 } from '../../../platform/back-closes-overlay-v1';
import type { Draws } from './drawn';

/*
 * Each answer that is drawn is a page of its own in the browser's history (`#resposta-3`): "volta", the phone's own
 * back and the browser's go from one to the one before it, and from the first to where the teacher was.
 */
type Asked = Draws['action'];
/** What was asked in this visit, and nothing where Claude drew the page (`composed/`). Read again, the portal begins
 * anew. */
const asked: (Asked | null)[] = [];
/** What there is besides of one of them: what Claude wrote of it, and who is seen alone, by the piece and the choice in it
 * (`pieces.ts`). */
export type Besides = { line: string; only: string };
const PLAIN: Besides = { line: '', only: '' };
const besides = new Map<number, Besides>();
const AT = /^#resposta-(\d+)$/u;
export const stepNow = () => Number(AT.exec(location.hash)?.[1] ?? 0);

/** Whether an answer of this visit is in the address. */
export const isOnAnswer = () => asked.length >= stepNow() && stepNow() > 0;
/** Who is drawn in the one in sight, in its order: "{6D:30}". */
let drawn: readonly string[] = [];
export const shownNow = () => (isOnAnswer() ? drawn : []);
export const showsThem = (people: readonly string[]) => {
  drawn = people;
};
/** One that was there for less than this was not read: the next takes its place, and nobody goes back to it. In a
 * conversation they come one after the other. */
const READ_MS = 4000;
let openedAt = -Infinity;
/** Which one it is. */
export function openAnswer(action: Asked | null): number {
  const now = isOnAnswer() ? asked[stepNow() - 1] : undefined;
  const isBrief = now !== undefined && performance.now() - openedAt < READ_MS;
  openedAt = performance.now();
  // Asked again, it is there already.
  if (action && JSON.stringify(now) === JSON.stringify(action)) return stepNow();
  asked.push(action);
  const hash = `#resposta-${asked.length}`;
  if (isBrief) location.replace(hash);
  else goToHashV1(hash);
  return asked.length;
}
const watching = new Set<() => void>();
export const tellAll = () => {
  for (const tell of watching) tell();
};
/** The one in sight is asked in another way, and is the same page. What was written of it was of the other. */
export function askAnew(action: Asked): void {
  asked[stepNow() - 1] = action;
  besides.set(stepNow(), { ...besidesNow(), line: '' });
  tellAll();
}
const besidesNow = () => besides.get(stepNow()) ?? PLAIN;
/** More of the one in sight, on the same page. */
export function tellBesides(more: Partial<Besides>): void {
  besides.set(stepNow(), { ...besidesNow(), ...more });
  openedAt = -Infinity;
  tellAll();
}
export const onAsked = (tell: () => void) => {
  addEventListener('hashchange', tell);
  watching.add(tell);
  return () => {
    removeEventListener('hashchange', tell);
    watching.delete(tell);
  };
};
export const actionNow = () => asked[stepNow() - 1] ?? undefined;
/** The answer in the address, and which one it is. */
export function useAnswer(): { step: number; action: Asked | undefined; more: Besides } {
  const step = useSyncExternalStore(onAsked, stepNow);
  return {
    step,
    action: useSyncExternalStore(onAsked, actionNow),
    more: useSyncExternalStore(onAsked, besidesNow),
  };
}
