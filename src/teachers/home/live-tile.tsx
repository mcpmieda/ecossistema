import { useEffect, useRef, useState, type ReactNode } from 'react';
import { reducedMotion } from './standing';

/** How long a tile stays away from its first face. */
const AWAY_MS = 4000;
/** What a face is doing: in sight, turning away or waiting for its turn. */
const stateOf = (index: number, shown: number, left: number) => {
  if (index === shown) return 'in';
  return index === left ? 'out' : undefined;
};

/** A tile that turns like a cube to another of its faces, one after the other, and back to the
 * first. It stays still under the pointer or the keyboard. A press opens what the face in sight is
 * about. */
export function LiveTile({
  faces,
  label,
  onOpen,
  every,
  delay,
}: Readonly<{
  faces: { id: string; node: ReactNode }[];
  label: string;
  onOpen: (face: string) => void;
  /** Between two turns of this tile, and before the first. */
  every: number;
  delay: number;
}>) {
  const [{ shown, left }, setTurn] = useState({ shown: 0, left: -1, next: 1 });
  const held = useRef(false);
  const count = faces.length;
  useEffect(() => {
    if (count < 2 || reducedMotion()) return;
    let timer = 0;
    let back = 0;
    const turn = () => {
      if (held.current || document.hidden) return;
      setTurn((now) => ({
        shown: now.next,
        left: now.shown,
        next: (now.next % (count - 1)) + 1,
      }));
      back = window.setTimeout(() => {
        if (!held.current) setTurn((now) => ({ ...now, shown: 0, left: now.shown }));
      }, AWAY_MS);
    };
    const start = window.setTimeout(() => {
      turn();
      timer = window.setInterval(turn, every);
    }, delay);
    return () => {
      clearTimeout(start);
      clearTimeout(back);
      clearInterval(timer);
    };
  }, [count, every, delay]);
  // A face that is gone, such as the marks once all are typed, leaves the first one in sight.
  const at = shown < count ? shown : 0;
  return (
    <button
      type="button"
      className="th-live"
      aria-label={label}
      onClick={() => onOpen(faces[at]!.id)}
      onPointerEnter={(event) => {
        held.current = event.pointerType === 'mouse';
      }}
      onPointerLeave={() => {
        held.current = false;
      }}
      onFocus={(event) => {
        held.current = event.currentTarget.matches(':focus-visible');
      }}
      onBlur={() => {
        held.current = false;
      }}
    >
      {faces.map(({ id, node }, index) => (
        <span key={id} className="th-face" data-state={stateOf(index, at, left)} aria-hidden="true">
          {node}
        </span>
      ))}
    </button>
  );
}
