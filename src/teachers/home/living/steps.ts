import { useSyncExternalStore } from 'react';
import { goToHashV1 } from '../../../platform/back-closes-overlay-v1';
import type { Draws } from './drawn';

/*
 * Each answer that is drawn is a page of its own in the browser's history (`#resposta-3`): "volta", the phone's own
 * back and the browser's go from one to the one before it, and from the first to where the teacher was.
 */
type Asked = {
  action: Draws['action'];
  /** The trimester the pages were on. */
  term: number;
};
/** What was asked in this visit. Read again, the portal begins anew. */
const asked: Asked[] = [];
const AT = /^#resposta-(\d+)$/u;
const stepNow = () => Number(AT.exec(location.hash)?.[1] ?? 0);

/** Whether an answer of this visit is in the address. */
export const isOnAnswer = () => asked.length >= stepNow() && stepNow() > 0;
/** One that was there for less than this was not read: the next takes its place, and nobody goes back to it. In a
 * conversation they come one after the other. */
const READ_MS = 4000;
let openedAt = -Infinity;
/** Which one it is. */
export function openAnswer(action: Draws['action'], term: number): number {
  const now = isOnAnswer() ? asked[stepNow() - 1]!.action : null;
  const isBrief = now !== null && performance.now() - openedAt < READ_MS;
  openedAt = performance.now();
  // Asked again, it is there already.
  if (JSON.stringify(now) === JSON.stringify(action)) return stepNow();
  asked.push({ action, term });
  const hash = `#resposta-${asked.length}`;
  if (isBrief) location.replace(hash);
  else goToHashV1(hash);
  return asked.length;
}
const onHash = (tell: () => void) => {
  addEventListener('hashchange', tell);
  return () => removeEventListener('hashchange', tell);
};
/** The answer in the address, and which one it is. */
export function useAnswer(): { step: number; asked: Asked | undefined } {
  const step = useSyncExternalStore(onHash, stepNow);
  return { step, asked: asked[step - 1] };
}
