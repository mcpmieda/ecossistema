import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import morning from './assets/escola-manha.webp';
import night from './assets/escola-noite.webp';
import afternoon from './assets/escola-tarde.webp';
import './school-picture.css';

export type Light = 'manha' | 'tarde' | 'noite';

/** Each hour's photo already has the shadow of its sun, on a sheet larger than the school. */
const PHOTOS = { manha: morning, tarde: afternoon, noite: night } as const;
/** The school from all round, one photo every ten degrees, in the light of the morning. They are only
 * fetched when somebody turns it. */
const ROUND = Object.values(
  import.meta.glob<string>('./assets/giro/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
);
const SHEET = { width: 928, height: 719 };
/** How many degrees the width of the school turns it. */
const TURN = 230;
/** A push goes on by itself a little, losing this much at each frame. */
const SLOWS = 0.94;
const LEAST = 0.05;
const MOST = 4;

const wrapped = (value: number, whole: number) => ((value % whole) + whole) % whole;

/** The school as a photo taken from above. In the morning it turns with the finger, the mouse or the
 * arrows; at rest, seen from the front, it is the photo with its shadow again. */
export function SchoolPicture({ light, className }: Readonly<{ light: Light; className: string }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const photos = useRef<HTMLImageElement[]>([]);
  const held = useRef<{ x: number; angle: number } | null>(null);
  const motion = useRef({ angle: 0, push: 0, frame: 0 });
  /** The frame in sight; none is the still photo. */
  const [seen, setSeen] = useState(0);
  const turns = light === 'manha' && ROUND.length > 0;
  useEffect(() => () => cancelAnimationFrame(motion.current.frame), []);

  const draw = () => {
    const wanted = wrapped(Math.round((motion.current.angle / 360) * ROUND.length), ROUND.length);
    // While the right one has not come, the nearest that has.
    const near = photos.current
      .map((photo, at) => ({ photo, away: Math.abs(at - wanted) }))
      .map(({ photo, away }) => ({ photo, away: Math.min(away, ROUND.length - away) }))
      .filter(({ photo }) => photo.complete && photo.naturalWidth)
      .sort((a, b) => a.away - b.away)[0];
    const pen = canvas.current?.getContext('2d');
    if (!near || !pen) return;
    pen.clearRect(0, 0, SHEET.width, SHEET.height);
    pen.drawImage(near.photo, 0, 0);
    setSeen(wanted);
  };
  const fetchRound = () => {
    if (!turns || photos.current.length) return;
    photos.current = ROUND.map((address) => {
      const photo = new Image();
      photo.onload = draw;
      photo.src = address;
      return photo;
    });
  };
  const turnTo = (angle: number) => {
    motion.current.angle = angle;
    draw();
  };
  const goOn = () => {
    const now = motion.current;
    if (held.current || Math.abs(now.push) < LEAST) return;
    now.push *= SLOWS;
    turnTo(now.angle + now.push);
    now.frame = requestAnimationFrame(goOn);
  };

  const down = (event: PointerEvent<HTMLElement>) => {
    fetchRound();
    cancelAnimationFrame(motion.current.frame);
    motion.current.push = 0;
    held.current = { x: event.clientX, angle: motion.current.angle };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!held.current) return;
    const { x, angle } = held.current;
    const next = angle - ((event.clientX - x) * TURN) / event.currentTarget.clientWidth;
    motion.current.push = Math.max(-MOST, Math.min(MOST, (next - motion.current.angle) * 0.6));
    turnTo(next);
  };
  const up = () => {
    held.current = null;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) motion.current.push = 0;
    goOn();
  };
  const key = (event: KeyboardEvent) => {
    const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    fetchRound();
    motion.current.push = 0;
    turnTo(motion.current.angle + (step * 360) / ROUND.length);
  };

  const photo = <img src={PHOTOS[light]} alt="" draggable={false} decoding="async" />;
  if (!turns)
    return (
      <span className={`ts-school ${className}`} data-light={light}>
        {photo}
      </span>
    );
  return (
    <span
      className={`ts-school ${className}`}
      data-light={light}
      data-turned={seen !== 0}
      role="slider"
      tabIndex={0}
      aria-label="Girar a escola"
      aria-valuemin={0}
      aria-valuemax={350}
      aria-valuenow={seen * (360 / ROUND.length)}
      title="Arraste para girar a escola"
      onPointerEnter={(event) => event.pointerType === 'mouse' && fetchRound()}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
    >
      {photo}
      <canvas ref={canvas} width={SHEET.width} height={SHEET.height} />
    </span>
  );
}
