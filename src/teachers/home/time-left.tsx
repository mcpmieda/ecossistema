/** The time the choice in sight still has, drawn round its button. When it ends, the next one comes. */
export const TimeLeft = ({ onEnd }: Readonly<{ onEnd: () => void }>) => (
  <svg className="th-time" aria-hidden="true">
    <rect width="100%" height="100%" pathLength="100" onAnimationEnd={onEnd} />
  </svg>
);
