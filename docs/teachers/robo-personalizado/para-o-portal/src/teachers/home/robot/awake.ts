import { FINGER, reducedMotion } from '../device';
import { steady, type Body, type FromRobot, type LiveRobot } from './alive';
import type { RobotScene } from './scene';

export type { FromRobot, LiveRobot, Trouble } from './alive';
/** What goes to where the robot lives: its canvas, and then what the page asks of it. */
export type ToRobot =
  | { canvas: OffscreenCanvas; still: boolean; light: boolean }
  | { ask: number }
  | { call: keyof RobotScene; said: readonly unknown[] };

/** A phone, or a computer with little to spare: it is made with less detail, which nobody sees at its size. */
const isLight = () => FINGER.matches || (navigator.hardwareConcurrency || 8) <= 4;
/** How long it may take to say that it is awake. */
const WAKES = 20_000;

/** Draws it apart from the page, that never waits for the page nor makes it wait. */
function apart(still: boolean, hear: (news: FromRobot) => void): Promise<Body> {
  const canvas = document.createElement('canvas');
  const drawing = canvas.transferControlToOffscreen();
  const worker = new Worker(new URL('./robot.worker.ts', import.meta.url), { type: 'module' });
  const say =
    <Call extends keyof RobotScene>(call: Call) =>
    (...said: Parameters<RobotScene[Call]>) =>
      worker.postMessage({ call, said } satisfies ToRobot);
  return new Promise((resolve, reject) => {
    let isAwake = false;
    const fail = (what: string) => {
      if (isAwake) return hear({ is: 'broken', what });
      worker.terminate();
      reject(new Error(what));
    };
    const late = setTimeout(() => isAwake || fail('late'), WAKES);
    worker.onerror = (event) => {
      event.preventDefault();
      fail(event.message || 'worker');
    };
    worker.onmessage = ({ data }: MessageEvent<FromRobot>) => {
      if (isAwake) return hear(data);
      if (data.is === 'broken') return fail(data.what);
      if (data.is !== 'awake') return;
      clearTimeout(late);
      isAwake = true;
      resolve({
        canvas,
        feel: say('feel'),
        touch: say('touch'),
        tick: say('tick'),
        look: say('look'),
        fit: say('fit'),
        live: say('live'),
        wear: say('wear'),
        hello: say('hello'),
        show: say('show'),
        ask: (ask) => worker.postMessage({ ask } satisfies ToRobot),
        end: () => worker.terminate(),
      });
    };
    worker.postMessage({ canvas: drawing, still, light: isLight() } satisfies ToRobot, [drawing]);
  });
}
/** Draws it along with the page: an older browser (an iPhone before iOS 17), or a device that does not
 * let it live apart. */
async function here(still: boolean, hear: (news: FromRobot) => void): Promise<Body> {
  const canvas = document.createElement('canvas');
  const { mountRobot } = await import('./scene');
  const one = mountRobot(canvas, still, isLight(), hear);
  return { canvas, ...one, ask: (ask) => hear({ is: 'here', ask, drawn: one.drawn() }) };
}
/** Another robot, of its own: the one of the dressing room. */
export function openRobot(): Promise<LiveRobot> {
  const still = reducedMotion();
  return steady((where, hear) => (where === 'apart' ? apart : here)(still, hear), still);
}

/** As it is dressed today: the teacher's look, and the date that is on. */
let dressed: Parameters<RobotScene['wear']> = [null];
/** Dresses the robot of the visit, awake or not. */
export function dressRobot(...look: Parameters<RobotScene['wear']>) {
  dressed = look;
  robot?.wear(...look);
}

let robot: LiveRobot | null = null;
let waking: Promise<LiveRobot> | undefined;
/** The robot, if it is awake already. */
export const robotAwake = () => robot;
/** One robot for the whole visit: from the door on it is the same one, wherever the page has it. It
 * fails where there is no 3D. */
export const wakeRobot = () =>
  (waking ??= openRobot().then((made) => {
    robot = made;
    if (dressed.some(Boolean)) made.wear(...dressed);
    return made;
  }));
