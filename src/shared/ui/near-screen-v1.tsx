import { startTransition, useCallback, useEffect, useState } from 'react';

/** Whether the row is on, or about to enter, the screen: its photo downloads before the others
 * (and the Boletim's list draws a report card only then). What comes near is drawn without holding
 * the screen: a click or a key goes first. `ahead`: how far from the screen counts as near. */
export function useNearScreenV1(eager: boolean, ahead = '600px') {
  const [near, setNear] = useState(eager || typeof IntersectionObserver === 'undefined');
  const watch = useCallback(
    (node: HTMLElement | null) => {
      if (near || !node) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          startTransition(() => setNear(true));
        },
        // The page's edges, and those of the parts of it that scroll by themselves: the browser
        // counts both, so nothing is measured here (a list puts hundreds on screen at once).
        { rootMargin: ahead, scrollMargin: ahead },
      );
      observer.observe(node);
      return () => observer.disconnect();
    },
    [near, ahead],
  );
  return [near, watch] as const;
}

/** A list's rows are drawn as it is scrolled: the whole collection at once would hold the page. */
const ROWS_V1 = 60;

function MoreRowsV1({ onNear }: Readonly<{ onNear: () => void }>) {
  const [near, watch] = useNearScreenV1(false);
  useEffect(() => {
    if (near) onNear();
  }, [near]);
  return <span ref={watch} className="block h-px" aria-hidden="true" />;
}

/** The first rows of a list and, after them, what draws the next ones when it comes near. */
export function useRowsV1<T>(rows: readonly T[]) {
  const [limit, setLimit] = useState(ROWS_V1);
  return {
    drawn: rows.length > limit ? rows.slice(0, limit) : rows,
    more:
      rows.length > limit ? (
        <MoreRowsV1 key={limit} onNear={() => setLimit((shown) => shown + ROWS_V1)} />
      ) : null,
  };
}
