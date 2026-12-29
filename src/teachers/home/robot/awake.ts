import { reducedMotion } from '../device';
import type { RobotScene } from './scene';

/** What goes to where the robot lives: its canvas, and then what the page asks of it. */
export type ToRobot =
  | { canvas: OffscreenCanvas; still: boolean }
  | { call: keyof RobotScene; said: readonly unknown[] };
/** The robot and the canvas it is drawn on, which goes with it from page to page. */
export type LiveRobot = RobotScene & { readonly canvas: HTMLCanvasElement };

/** Draws it apart from the page, that never waits for the page nor makes it wait. */
function apart(still: boolean): Promise<LiveRobot> {
  const canvas = document.createElement('canvas');
  const drawing = canvas.transferControlToOffscreen();
  const worker = new Worker(new URL('./robot.worker.ts', import.meta.url), { type: 'module' });
  const say =
    <Call extends keyof RobotScene>(call: Call) =>
    (...said: Parameters<RobotScene[Call]>) =>
      worker.postMessage({ call, said } satisfies ToRobot);
  return new Promise((resolve, reject) => {
    const fail = () => {
      worker.terminate();
      reject(new Error('robot'));
    };
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (data !== 'awake') return fail();
      resolve({
        canvas,
        feel: say('feel'),
        touch: say('touch'),
        tick: say('tick'),
        look: say('look'),
        fit: say('fit'),
        live: say('live'),
      });
    };
    worker.postMessage({ canvas: drawing, still } satisfies ToRobot, [drawing]);
  });
}
async function wake(): Promise<LiveRobot> {
  const still = reducedMotion();
  try {
    return await apart(still);
  } catch {
    // An older browser (an iPhone before iOS 17) draws it along with the page.
    const canvas = document.createElement('canvas');
    const { mountRobot } = await import('./scene');
    return { canvas, ...mountRobot(canvas, still) };
  }
}

let robot: LiveRobot | null = null;
let waking: Promise<LiveRobot> | undefined;
/** The robot, if it is awake already. */
export const robotAwake = () => robot;
/** One robot for the whole visit: from the door on it is the same one, wherever the page has it. It
 * fails where there is no 3D. */
export const wakeRobot = () => (waking ??= wake().then((made) => (robot = made)));
