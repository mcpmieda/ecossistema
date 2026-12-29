import { useEffect, useRef } from 'react';
import { FINGER } from './device';

/*
 * The way back, by the browser's button or by a phone's own: what is open over the page closes, the last
 * one first; then each page that was seen before comes again; and only then, on a phone, is the portal
 * left, and not before saying so. Each of these is a step of the browser's history, with its number.
 */
type Step = {
  step: number;
  /** Of something open over the page. */
  isOver?: boolean;
};
/** The page the portal opened with. Before it, on a phone, there is one more step: the edge. */
const FIRST = 1;
let now: Step = { step: FIRST };
let page = '';
/** What is open over the page, each at its step. */
const over: { step: number; close: () => void }[] = [];
/** What this step was of closed another way: the next thing takes its place, and who goes back does not
 * stop at it. */
const isLeft = () => now.isOver === true && !over.some(({ step }) => step === now.step);

function push(isOver: boolean, address?: string) {
  now = { step: now.step + 1, isOver };
  history.pushState(now, '', address);
}

/** Going back closes what is open in place of leaving the page. */
export function useBack(isOpen: boolean, close: () => void) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!isOpen) return;
    if (!isLeft()) push(true);
    const own = { step: now.step, close: () => latest.current() };
    over.push(own);
    return () => void over.splice(over.indexOf(own), 1);
  }, [isOpen]);
}

/** Another page of the portal, by its name in the address. */
export function goTo(name: string) {
  if (isLeft()) history.replaceState((now = { step: now.step }), '', `#${name}`);
  else push(false, `#${name}`);
  page = location.hash;
  dispatchEvent(new HashChangeEvent('hashchange'));
}
/** The page before or, with none in the portal, this one. */
export const goBackOr = (name: string) => (now.step > FIRST ? history.back() : goTo(name));

/** `onEdge`: the teacher went back from the first page. Going back again leaves the portal, unless they
 * touch it before. */
export function useWayBack(onEdge: () => void) {
  const latest = useRef(onEdge);
  useEffect(() => {
    latest.current = onEdge;
  });
  useEffect(() => {
    // Every page opens at its top, and what closes over one leaves it where it was.
    history.scrollRestoration = 'manual';
    page = location.hash;
    if (history.state?.step === undefined) {
      now = { step: FINGER.matches ? 0 : FIRST };
      history.replaceState(now, '');
      if (FINGER.matches) push(false);
    } else now = history.state as Step;
    const stay = () => push(false);
    const pop = ({ state }: PopStateEvent) => {
      const [before, wasLeft, isSamePage] = [now, isLeft(), location.hash === page];
      page = location.hash;
      if (!state) {
        // Written in the address by hand.
        history.replaceState((now = { step: before.step + 1 }), '');
        return;
      }
      now = state as Step;
      const closing = over.filter(({ step }) => step > now.step).reverse();
      for (const one of closing) one.close();
      if (closing.length || !isSamePage || now.step > before.step) return;
      if (now.step >= FIRST) {
        if (wasLeft) history.back();
        return;
      }
      latest.current();
      if (now.step < FIRST) addEventListener('pointerdown', stay, { once: true });
    };
    addEventListener('popstate', pop);
    return () => {
      removeEventListener('popstate', pop);
      removeEventListener('pointerdown', stay);
    };
  }, []);
}
