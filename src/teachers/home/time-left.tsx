import { useEffect } from 'react';
import { reducedMotion } from './device';

/** As long as its line takes to go round (`th-timer`). */
const ROUND_MS = 9000;
/** The time what is in sight still has, drawn round it; at its end something comes in its place. Whoever
 * asked for less movement has nothing going round, and only what goes away by itself (`leaves`) ends. */
export function TimeLeft({ leaves, onEnd }: Readonly<{ leaves?: boolean; onEnd: () => void }>) {
  useEffect(() => {
    if (!leaves || !reducedMotion()) return;
    const timer = setTimeout(onEnd, ROUND_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <svg className="th-time" aria-hidden="true">
      <rect width="100%" height="100%" pathLength="100" onAnimationEnd={onEnd} />
    </svg>
  );
}
