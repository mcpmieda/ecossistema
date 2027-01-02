import type { LeversV1 } from '../../../../../shared/teachers/board-v1';
import type { Drawn, FromHand, Setting, ToHand } from './hand';

/** No draw takes this long. */
const WAIT = 1500;

export type Program = {
  /** What it has: its levers, and what a finger takes. */
  setting: Promise<Setting>;
  draw: (levers: LeversV1) => Promise<Drawn>;
  stop: () => void;
};
/** What Claude wrote, after the motor itself (`motor`) and in a line of work of its own. */
export function runProgram(motor: string, written: string, fail: (why: string) => void): Program {
  let late = 0;
  let heard: ((said: FromHand) => void) | null = null;
  const url = URL.createObjectURL(new Blob([motor, '\n', written], { type: 'text/javascript' }));
  const worker = new Worker(url);
  const stop = () => {
    clearTimeout(late);
    worker.terminate();
    URL.revokeObjectURL(url);
  };
  const gaveUp = () => {
    stop();
    fail('O programa da tela não termina: há um laço sem fim?');
  };
  const hears = <Said extends FromHand>() =>
    new Promise<Said>((done) => {
      // A phone that slept wakes with the time already over: the second wait is for what was on its way.
      late = window.setTimeout(() => (late = window.setTimeout(gaveUp, WAIT / 2)), WAIT);
      heard = (said) => {
        clearTimeout(late);
        heard = null;
        done(said as Said);
      };
    });
  worker.onmessage = ({ data }: MessageEvent<FromHand>) => heard?.(data);
  worker.onerror = ({ message, lineno }) => {
    stop();
    const line = lineno - motor.split('\n').length;
    fail(`O programa da tela tem um erro na linha ${line}: ${message}`);
  };
  return {
    setting: hears<Setting>(),
    draw(levers) {
      const answer = hears<Drawn>();
      const where: ToHand = { levers };
      worker.postMessage(where);
      return answer;
    },
    stop,
  };
}
