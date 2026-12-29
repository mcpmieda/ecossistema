import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../standing';
import poster from '../assets/robo.webp';
import type { Mood } from './moods';
import type { RobotScene } from './scene';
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

/** The class's robot, the face of whom the teacher asks. The 3D only comes after the page is ready;
 * until then, and where there is none, its picture is there. */
export function Robot({
  mood,
  word,
  label,
  onTouch,
}: Readonly<{ mood: Mood; word?: string; label: string; onTouch: () => void }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [robot, setRobot] = useState<RobotScene | null>(null);
  const [asleep, setAsleep] = useState(false);
  useEffect(() => {
    let gone = false;
    let made: RobotScene | undefined;
    const start = () =>
      void import('./scene').then(({ mountRobot }) => {
        if (gone || !canvas.current) return;
        try {
          made = mountRobot(canvas.current, reducedMotion());
          setRobot(made);
        } catch {
          // Without 3D its picture stays.
        }
      });
    const timer = setTimeout(start, 500);
    return () => {
      gone = true;
      clearTimeout(timer);
      made?.dispose();
    };
  }, []);

  const now: Mood = asleep && mood === 'rest' ? 'nap' : mood;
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
      const recent = performance.now() - pointer.at < LOOKS_FOR;
      robot.look(recent ? pointer : worthLooking());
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
      <canvas ref={canvas} aria-hidden="true" />
      <img src={poster} alt="" />
      {now === 'nap' ? <i aria-hidden="true">z</i> : null}
    </button>
  );
}
