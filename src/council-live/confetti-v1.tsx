import './confetti-v1.css';
import type { CSSProperties } from 'react';

const COLORS_V1 = ['#22c55e', '#fbbf24', '#3b82f6', '#ef4444', '#a855f7', '#f97316', '#fde047'];

/** A number from 0 to 1 for the bit `i` and its property `n`, the same on every screen. */
const noiseV1 = (i: number, n: number) => {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Forty bits of paper, each with its own throw: up and out, a turn, a size and a colour. */
const BITS_V1 = Array.from({ length: 40 }, (_, i) => {
  const angle = ((-160 + noiseV1(i, 1) * 140) * Math.PI) / 180;
  const speed = 150 + noiseV1(i, 2) * 170;
  return {
    id: i,
    style: {
      '--x': `${Math.round(Math.cos(angle) * speed)}px`,
      '--up': `${Math.round(Math.sin(angle) * speed * 0.9)}px`,
      '--fall': `${Math.round(220 + noiseV1(i, 3) * 200)}px`,
      '--turn': `${Math.round((noiseV1(i, 4) - 0.5) * 1080)}deg`,
      '--delay': `${Math.round(noiseV1(i, 5) * 140)}ms`,
      width: `${Math.round(6 + noiseV1(i, 6) * 6)}px`,
      height: `${Math.round(8 + noiseV1(i, 7) * 8)}px`,
      borderRadius: noiseV1(i, 8) > 0.75 ? '50%' : '1px',
      background: COLORS_V1[i % COLORS_V1.length],
    } as CSSProperties,
  };
});

/** Confetti bursting from the card the moment the Conselho approves the student, over it and out
 * of it, in the place it is put in (positioned); gone in under two seconds. A new `key` throws it
 * again. */
export function ConfettiV1() {
  return (
    <div className="confetti" aria-hidden="true">
      {BITS_V1.map(({ id, style }) => (
        <span key={id} style={style} />
      ))}
    </div>
  );
}
