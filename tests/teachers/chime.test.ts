import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { chime } from '../../src/teachers/home/live/chime';

/** The browser that plays it: what it did, in order, and whether its sound ever begins. */
const done: string[] = [];
let plays: boolean;
class Context {
  readonly currentTime = 0;
  readonly destination = 'speaker';
  readonly resume = () => (plays ? Promise.resolve() : new Promise(() => undefined));
  readonly createGain = () => ({
    gain: {
      setValueAtTime: () => undefined,
      linearRampToValueAtTime: () => undefined,
      exponentialRampToValueAtTime: () => undefined,
    },
    connect: () => undefined,
  });
  readonly createOscillator = () => {
    const tone = {
      frequency: { value: 0 },
      onended: null as (() => void) | null,
      connect: (to: unknown) => to,
      start: () => void done.push('sounds'),
      stop: (at: number) => void setTimeout(() => tone.onended?.(), at * 1000),
    };
    return tone;
  };
  readonly close = async () => void done.push('closed');
}
beforeEach(() => {
  vi.useFakeTimers();
  done.length = 0;
  plays = true;
  vi.stubGlobal('AudioContext', Context);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('is over before the microphone opens, and too short to be a voice', async () => {
  const over = vi.fn();
  void chime().then(over);
  await vi.advanceTimersByTimeAsync(100);
  expect([done, over.mock.calls.length]).toEqual([['sounds'], 0]);
  await vi.advanceTimersByTimeAsync(199);
  expect([done, over.mock.calls.length]).toEqual([['sounds', 'closed'], 1]);
});
it('is given up on where the browser does not play it, or has none', async () => {
  plays = false;
  const over = vi.fn();
  void chime().then(over);
  await vi.advanceTimersByTimeAsync(600);
  expect([done, over.mock.calls.length]).toEqual([['closed'], 1]);
  vi.stubGlobal('AudioContext', undefined);
  await expect(chime()).resolves.toBeUndefined();
});
