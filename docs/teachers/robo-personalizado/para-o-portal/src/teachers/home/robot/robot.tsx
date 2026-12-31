import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import poster from '../assets/robo.webp';
import { robotAwake, wakeRobot } from './awake';
import type { Mood } from './moods';
import { keepPoster, posterOf } from './poster';
import { torchTo } from './sizes';
import './robot.css';

/** With nobody touching the page for this long, it falls asleep. */
const SLEEPS_AFTER = 75_000;
/** The mouse is worth a look for this long after it stops. */
const LOOKS_FOR = 2600;
/** Only its head is in sight. */
const SMALL: ReadonlySet<Mood> = new Set(['rest', 'nap', 'listen']);

/** Where the field somebody is typing in is, or the middle of who has the light in the room. */
function worthLooking(): { x: number; y: number } | null {
  const typing = document.activeElement;
  const marked =
    typing instanceof HTMLInputElement || typing instanceof HTMLTextAreaElement
      ? [typing]
      : [...document.querySelectorAll('.tr-students [data-lit="true"]')].slice(0, 12);
  if (!marked.length) return null;
  const boxes = marked.map((item) => item.getBoundingClientRect());
  const middle = (value: (box: DOMRect) => number) =>
    boxes.reduce((sum, box) => sum + value(box), 0) / boxes.length;
  return { x: middle((box) => box.left + box.width / 2), y: middle((box) => box.top) };
}

/** The class's robot, the face of whom the teacher asks. Until it wakes, and where there is no 3D, its
 * picture is there. */
export function Robot({
  mood,
  word,
  label,
  onTouch,
}: Readonly<{ mood: Mood; word?: string; label: string; onTouch: () => void }>) {
  const place = useRef<HTMLButtonElement>(null);
  const [robot, setRobot] = useState(robotAwake);
  const [asleep, setAsleep] = useState(false);
  useEffect(() => {
    let gone = false;
    void wakeRobot().then(
      (awake) => gone || setRobot(awake),
      () => undefined,
    );
    return () => {
      gone = true;
    };
  }, []);
  useLayoutEffect(() => {
    if (!robot) return;
    place.current!.appendChild(robot.canvas);
    // Of its place, and not of its canvas: another may take the place of that one (alive.ts).
    const size = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = robot.canvas;
      robot.fit(clientWidth, clientHeight, Math.min(2, devicePixelRatio));
    });
    size.observe(place.current!);
    const seen = () => robot.live(!document.hidden);
    seen();
    document.addEventListener('visibilitychange', seen);
    return () => {
      size.disconnect();
      document.removeEventListener('visibilitychange', seen);
      robot.live(false);
    };
  }, [robot]);

  const now: Mood = asleep && mood === 'rest' ? 'nap' : mood;
  // Its picture, for the next visit to begin with it as it is dressed.
  useEffect(() => {
    if (!robot || now !== 'rest') return;
    const later = window.setTimeout(() => keepPoster(robot.canvas), 2500);
    return () => clearTimeout(later);
  }, [robot, now]);
  useEffect(() => robot?.feel(now, word), [robot, now, word]);
  useEffect(() => {
    if (!robot) return;
    let pointer = { x: 0, y: 0, at: -Infinity };
    let sleeps = 0;
    const awake = () => {
      setAsleep(false);
      clearTimeout(sleeps);
      sleeps = window.setTimeout(() => setAsleep(true), SLEEPS_AFTER);
    };
    const moved = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY, at: performance.now() };
      awake();
    };
    const typed = () => {
      robot.tick();
      awake();
    };
    const looks = window.setInterval(() => {
      const box = robot.canvas.getBoundingClientRect();
      // What it holds its torch to comes first.
      const lit = document.querySelector<SVGSVGElement>('.tl-beam[data-x]')?.dataset;
      if (lit) {
        const [x, y] = [Number(lit.x), Number(lit.y)];
        const { hand } = torchTo({ x, y }, box);
        return robot.look({ x: x - hand.x, y: y - hand.y });
      }
      const recent = performance.now() - pointer.at < LOOKS_FOR;
      const to = recent ? pointer : worthLooking();
      robot.look(
        to && {
          x: to.x - (box.left + box.width / 2),
          y: to.y - (box.top + box.height * 0.4),
        },
      );
    }, 180);
    awake();
    addEventListener('pointermove', moved, { passive: true });
    addEventListener('pointerdown', moved, { passive: true });
    addEventListener('input', typed);
    return () => {
      clearInterval(looks);
      clearTimeout(sleeps);
      removeEventListener('pointermove', moved);
      removeEventListener('pointerdown', moved);
      removeEventListener('input', typed);
    };
  }, [robot]);

  return (
    <button
      ref={place}
      type="button"
      className="tb-robot"
      data-small={SMALL.has(now)}
      data-alive={robot !== null}
      aria-label={label}
      title={label}
      onClick={() => {
        robot?.touch();
        onTouch();
      }}
    >
      <img src={posterOf() ?? poster} alt="" />
      {now === 'nap' ? <i aria-hidden="true">z</i> : null}
    </button>
  );
}
