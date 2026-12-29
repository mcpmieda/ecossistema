import { useEffect, useRef } from 'react';
import { FINGER, keepIn, tabStore } from './device';

/** The step of the browser's history before the first page: whoever gets to it is about to leave. */
const EDGE = 'teachers-portal-edge';
const isEdge = () => (history.state as Record<string, unknown> | null)?.[EDGE] === true;

/**
 * On a phone, going back from the first page only leaves the portal the second time, and not before
 * saying so (`onEdge`). To touch the page is to stay (`onStay`). What is open over a page closes by
 * `useBackClosesOverlayV1`, and the pages come back by their address.
 */
export function useWayOut(onEdge: () => void, onStay: () => void) {
  const latest = useRef({ onEdge, onStay });
  useEffect(() => {
    latest.current = { onEdge, onStay };
  });
  useEffect(() => {
    if (!FINGER.matches) return;
    // Every page opens at its top, and what closes over one leaves it where it was.
    history.scrollRestoration = 'manual';
    // With a touch of the teacher's: Chrome goes past what a page adds to its history by itself.
    const stay = () => {
      history.replaceState({ [EDGE]: true }, '');
      history.pushState(null, '');
      keepIn(tabStore(), EDGE, '1');
      latest.current.onStay();
    };
    const wait = () => addEventListener('pointerup', stay, { once: true, capture: true });
    const pop = () => {
      if (!isEdge()) return;
      latest.current.onEdge();
      wait();
    };
    // A page read again has its steps behind it already, once it was touched.
    const [opened] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (opened?.type === 'navigate' || isEdge() || !tabStore()?.getItem(EDGE)) wait();
    addEventListener('popstate', pop);
    return () => {
      removeEventListener('popstate', pop);
      removeEventListener('pointerup', stay, { capture: true });
    };
  }, []);
}
