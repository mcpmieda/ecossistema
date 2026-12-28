import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { reducedMotion } from './standing';

/** How long a tile that rests stays away from its first face. */
const AWAY_MS = 4000;

/** A tile that fades to its next face by itself, and stays still under the pointer or the
 * keyboard. One that `rests` goes back to its first face after each of the others. A press opens
 * what the face in sight is about. */
export function LiveTile({
  faces,
  label,
  onOpen,
  every = 6000,
  delay = 0,
  rests = false,
  className = '',
  style,
}: Readonly<{
  faces: { id: string; node: ReactNode }[];
  label: string;
  onOpen: (face: string) => void;
  every?: number;
  delay?: number;
  rests?: boolean;
  className?: string;
  style?: CSSProperties;
}>) {
  /** Of a tile that rests, the even turns are its first face. */
  const [turn, setTurn] = useState(0);
  const held = useRef(false);
  const count = faces.length;
  useEffect(() => {
    if (count < 2 || reducedMotion()) return;
    let timer = 0;
    let back = 0;
    const change = () => {
      if (held.current || document.hidden) return;
      setTurn((now) => now + (rests && now % 2 ? 2 : 1));
      if (rests)
        back = window.setTimeout(() => {
          if (!held.current) setTurn((now) => now + (now % 2));
        }, AWAY_MS);
    };
    const start = window.setTimeout(() => {
      if (rests) change();
      timer = window.setInterval(change, every);
    }, delay);
    return () => {
      clearTimeout(start);
      clearTimeout(back);
      clearInterval(timer);
    };
  }, [count, every, delay, rests]);
  let shown = turn % count;
  if (rests) shown = turn % 2 ? 1 + (((turn - 1) / 2) % (count - 1)) : 0;
  return (
    <button
      type="button"
      className={`th-live ${className}`}
      style={style}
      aria-label={label}
      onClick={() => onOpen(faces[shown]!.id)}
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
        <span key={id} className="th-face" data-shown={index === shown} aria-hidden="true">
          {node}
        </span>
      ))}
      <ArrowUpRight className="th-arrow" aria-hidden="true" />
    </button>
  );
}

/** A number on flip cards, as on a scoreboard. */
export function Scoreboard({ value }: Readonly<{ value: number }>) {
  const digits = String(value).padStart(2, '0');
  return (
    <span className="th-score">
      {Array.from(digits, (digit, index) => (
        <i key={`${index}-${digit}`}>{digit}</i>
      ))}
    </span>
  );
}

export function Tile({
  title,
  note,
  action,
  className = '',
  children,
}: Readonly<{
  title: string;
  note?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}>) {
  return (
    <section className={`th-tile ${className}`}>
      <header>
        <h2>{title}</h2>
        {note ? <span>{note}</span> : null}
        {action}
      </header>
      {children}
    </section>
  );
}
