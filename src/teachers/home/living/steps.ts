import { useSyncExternalStore } from 'react';
import { goToHashV1 } from '../../../platform/back-closes-overlay-v1';
import type { Draws } from './drawn';

/*
 * Each answer that is drawn is a page of its own in the browser's history (`#resposta-3`): "volta", the phone's own
 * back and the browser's go from one to the one before it, and from the first to where the teacher was.
 */
type Asked = Draws['action'];
/** What was asked in this visit. Read again, the portal begins anew. */
const asked: Asked[] = [];
const AT = /^#resposta-(\d+)$/u;
const stepNow = () => Number(AT.exec(location.hash)?.[1] ?? 0);

/** Whether an answer of this visit is in the address. */
export const isOnAnswer = () => asked.length >= stepNow() && stepNow() > 0;
export function openAnswer(action: Asked): void {
  asked.push(action);
  goToHashV1(`#resposta-${asked.length}`);
}
const onHash = (tell: () => void) => {
  addEventListener('hashchange', tell);
  return () => removeEventListener('hashchange', tell);
};
/** The answer in the address, and which one it is. */
export function useAnswer(): { step: number; action: Asked | undefined } {
  const step = useSyncExternalStore(onHash, stepNow);
  return { step, action: asked[step - 1] };
}
