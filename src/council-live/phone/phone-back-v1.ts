import { useEffect, useRef } from 'react';

/*
 * The phone's back button inside the meeting (BN-DEC-129): it closes what is open over the page and,
 * with nothing open, does nothing; the way out is "Sair". The page keeps one history entry of its own
 * over the one it was opened at: back lands on the one under it, and the page goes forward again.
 */

const INSIDE_V1 = 'councilLiveInside';
const insideV1 = () => (history.state as Record<string, unknown> | null)?.[INSIDE_V1] === true;

/** Adds the page's entry, once. Only inside a tap: browsers skip, on back, an entry added without
 * one. */
export function holdBackV1() {
  if (!insideV1()) history.pushState({ [INSIDE_V1]: true }, '');
}

/** What is open over the page, the last opened last. */
const layersV1: (() => void)[] = [];

/** While `open`, back does this (closes the sheet, or steps back in it). */
export function useBackClosesV1(open: boolean, close: () => void) {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (!open) return;
    const layer = () => latest.current();
    layersV1.push(layer);
    return () => {
      layersV1.splice(layersV1.indexOf(layer), 1);
    };
  }, [open]);
}

/** While in the room `code` (null out of it), back never leaves the page, whose address keeps the
 * code: opened again from the history, or sent to another browser, it leads back here. */
export function useBackStaysV1(code: string | null) {
  useEffect(() => {
    if (code === null) return;
    const address = () => history.replaceState(history.state, '', `#${code}`);
    address();
    const back = () => {
      if (insideV1()) return;
      address();
      layersV1.at(-1)?.();
      history.forward();
    };
    // The page closed any other way (the X of a browser window over another app): asked first.
    const closing = (event: BeforeUnloadEvent) => event.preventDefault();
    // Back in the room without a tap (loaded again): the first one arms it.
    window.addEventListener('click', holdBackV1, true);
    window.addEventListener('popstate', back);
    window.addEventListener('beforeunload', closing);
    return () => {
      window.removeEventListener('click', holdBackV1, true);
      window.removeEventListener('popstate', back);
      window.removeEventListener('beforeunload', closing);
    };
  }, [code]);
}
