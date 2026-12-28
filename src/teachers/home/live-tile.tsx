import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { reducedMotion } from './standing';

/** A tile that turns to its next face by itself, and stays still under the pointer or the
 * keyboard. A press opens what the face in sight is about. */
export function LiveTile({
  faces,
  label,
  onOpen,
  every = 6000,
  delay = 0,
  className = '',
  style,
}: Readonly<{
  faces: { id: string; node: ReactNode }[];
  label: string;
  onOpen: (face: string) => void;
  every?: number;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}>) {
  const [turn, setTurn] = useState(0);
  const held = useRef(false);
  const count = faces.length;
  useEffect(() => {
    if (count < 2 || reducedMotion()) return;
    let timer = 0;
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        if (!held.current && !document.hidden) setTurn((now) => now + 1);
      }, every);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [count, every, delay]);
  const shown = turn % count;
  const before = (shown + count - 1) % count;
  const placeOf = (index: number) => {
    if (index === shown) return 'here';
    return index === before ? 'gone' : 'next';
  };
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
        <span key={id} className="th-face" data-place={placeOf(index)} aria-hidden="true">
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
