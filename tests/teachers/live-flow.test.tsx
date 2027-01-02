// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { LiveEars } from '../../src/teachers/home/live/ears';
import { LiveCorner } from '../../src/teachers/home/live/live-field';
import { useLive } from '../../src/teachers/home/live/use-live';

const chime = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('../../src/teachers/home/live/chime', () => ({ chime }));

/** How long is waited for after each thing that is said. */
const WAITS: Record<string, number> = { 'o 3 tirou': 3000 };
/** What is done before it is over. */
const EARLY: Record<string, number> = { 'as notas': 400, 'as notas dele': 400 };
vi.mock('../../src/teachers/home/live/turn', () => ({
  waitsFor: ({ text }: { text: string }) => {
    const ends = WAITS[text] ?? 1000;
    return { ends, acts: EARLY[text] ?? ends };
  },
  ownPace: () => ({ paused: () => undefined, factor: () => 1 }),
}));
let told: Parameters<LiveEars['on']>[0];
const ears = {
  ears: 'browser' as const,
  rings: false,
  start: vi.fn(async () => undefined),
  next: vi.fn(),
  stop: vi.fn(),
  on: (handlers: typeof told) => void (told = handlers),
};
const take = vi.fn(
  async (_text: string, _spoken: object, _now: { before: string | null; instead: string | null }) =>
    true,
);
const lost = vi.fn();
const read = () => ({ hearing: null, isClear: true, isFree: false, what: '' });
const begin = () => {
  const { result } = renderHook(() => useLive(ears, { words: () => '', read, take, lost }));
  act(() => result.current.start());
  act(() => told.open());
  return result;
};
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
/** All of the request until now, as the ears give it. */
const say = (text: string, isWhole = true) =>
  act(() => {
    told.voice();
    told.heard({ text, others: [], isWhole, isOver: false, cost: 0 });
  });
const taken = () => take.mock.calls.map(([text]) => text);

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'],
  });
  for (const mock of [ears.start, ears.next, ears.stop, take, lost, chime]) mock.mockClear();
  take.mockImplementation(async () => true);
  ears.rings = false;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('takes one request after another, each at its silence, and goes on listening', async () => {
  const live = begin();
  expect(live.current.step).toBe('listening');
  const seen = () => [live.current.look.step, live.current.look.text];
  say('quem está abaixo');
  await wait(300);
  expect(seen()).toEqual(['hearing', 'quem está abaixo']);
  await wait(500);
  expect(taken()).toEqual([]);
  // The field fills up in what is left of the silence.
  expect([...seen(), live.current.look.fillsIn]).toEqual(['writing', 'quem está abaixo', 500]);
  await wait(300);
  expect(taken()).toEqual(['quem está abaixo']);
  // It is still there to be checked, and fades.
  expect(seen()).toEqual(['answered', 'quem está abaixo']);
  await wait(1200);
  expect(seen()).toEqual(['gone', 'quem está abaixo']);
  await wait(300);
  expect([live.current.step, ...seen()]).toEqual(['listening', 'ready', '']);
  expect(ears.next).toHaveBeenCalledTimes(1);
  await wait(4000);
  say('abre o 7A');
  await wait(1200);
  expect(taken()).toEqual(['quem está abaixo', 'abre o 7A']);
});
it('waits longer for what is not over, and for whoever goes on', async () => {
  begin();
  say('o 3 tirou');
  await wait(2500);
  expect(taken()).toEqual([]);
  say('o 3 tirou 8');
  await wait(1200);
  expect(taken()).toEqual(['o 3 tirou 8']);
});
it('waits for what is still being written down', async () => {
  begin();
  say('quem falt', false);
  await wait(3000);
  expect(taken()).toEqual([]);
  act(() => told.heard({ text: 'quem faltou', others: [], isWhole: true, isOver: false, cost: 5 }));
  await wait(200);
  expect(taken()).toEqual(['quem faltou']);
});
it('does one at a time, in the order they were said', async () => {
  const done: (() => void)[] = [];
  take.mockImplementation(() => new Promise((end) => done.push(() => end(true))));
  begin();
  say('as notas');
  await wait(450);
  say('as notas dele');
  await wait(450);
  expect(taken()).toEqual(['as notas']);
  await act(async () => done[0]!());
  await wait(50);
  expect(taken()).toEqual(['as notas', 'as notas dele']);
});
it('does at once what changes nothing, and again when more of it is said', async () => {
  const live = begin();
  say('as notas');
  await wait(550);
  expect(taken()).toEqual(['as notas']);
  // It may go on: nothing is over yet.
  expect([live.current.look.step, ears.next.mock.calls.length]).toEqual(['writing', 0]);
  say('as notas dele');
  await wait(300);
  expect([live.current.look.step, live.current.look.text]).toEqual(['hearing', 'as notas dele']);
  await wait(200);
  expect(taken()).toEqual(['as notas', 'as notas dele']);
  expect(take.mock.calls.map(([, , { instead }]) => instead)).toEqual([null, 'as notas']);
  await wait(1000);
  expect(taken()).toHaveLength(2);
  expect(ears.next).toHaveBeenCalledTimes(1);
});
it('does not make whoever speaks wait for what Claude reads', async () => {
  take.mockImplementationOnce(() => new Promise(() => undefined));
  begin();
  say('me explica uma coisa');
  await wait(1200);
  say('abre o 7A');
  await wait(1700);
  expect(taken()).toEqual(['me explica uma coisa', 'abre o 7A']);
});
it('tells what was said a moment before, to whoever goes on from it', async () => {
  begin();
  say('quem está abaixo');
  await wait(1200);
  say('no 7B');
  await wait(1200);
  expect(take.mock.calls[1]![2].before).toBe('quem está abaixo');
  await wait(5000);
  say('abre o 8A');
  await wait(1200);
  expect(take.mock.calls[2]![2].before).toBeNull();
});
it('forgets a noise with no word in it', async () => {
  const live = begin();
  act(() => {
    told.voice();
    told.heard({ text: '', others: [], isWhole: true, isOver: false, cost: 0 });
  });
  expect(live.current.step).toBe('hearing');
  await wait(1300);
  expect(live.current.step).toBe('listening');
  expect(ears.next).toHaveBeenCalledTimes(1);
  expect(taken()).toEqual([]);
});
it('stops by itself after two minutes with no request, whatever is heard, and says so before', async () => {
  const live = begin();
  await wait(91_000);
  expect(live.current.isEnding).toBe(true);
  act(() => told.voice());
  await wait(31_000);
  expect(live.current.step).toBe('off');
  expect(lost).toHaveBeenCalledWith('silence');
  expect(ears.stop).toHaveBeenCalled();
});
it('stops too when it is always written down and never whole, for that is paid for', async () => {
  const live = begin();
  for (let s = 0; s < 121; s += 1) {
    say('blá blá', false);
    await wait(1000);
  }
  expect(live.current.step).toBe('off');
  expect(lost).toHaveBeenCalledWith('silence');
});
it('goes on with the next one when one of them breaks', async () => {
  const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  take.mockRejectedValueOnce(new Error('quebrou'));
  begin();
  say('abre o 6A');
  await wait(1700);
  say('abre o 7A');
  await wait(1700);
  expect(taken()).toEqual(['abre o 6A', 'abre o 7A']);
  expect(told).toHaveBeenCalledTimes(1);
});
it('is kept open by what was asked, and not by what is nothing', async () => {
  const live = begin();
  take.mockImplementation(async () => false);
  await wait(100_000);
  say('gente, silêncio');
  await wait(1200);
  expect(live.current.isEnding).toBe(true);
  take.mockImplementation(async () => true);
  say('abre o 7A');
  await wait(1200);
  await wait(200);
  expect(live.current.isEnding).toBe(false);
});
it('is deaf while it is paused, and goes on when told to', async () => {
  const live = begin();
  act(() => live.current.pause());
  expect(live.current.step).toBe('paused');
  await wait(200_000);
  expect(lost).not.toHaveBeenCalled();
  act(() => live.current.start());
  act(() => told.open());
  expect(live.current.step).toBe('listening');
});
it('sounds once, as it is turned on, and opens the microphone only after it', async () => {
  let end = () => {};
  chime.mockImplementationOnce(() => new Promise((done) => (end = () => done(undefined))));
  const live = begin();
  await wait(100);
  expect(ears.start).not.toHaveBeenCalled();
  await act(async () => end());
  expect(ears.start).toHaveBeenCalledTimes(1);
  act(() => live.current.pause());
  act(() => live.current.start());
  expect(ears.start).toHaveBeenCalledTimes(2);
  expect(chime).toHaveBeenCalledTimes(1);
});
it('opens no microphone when it is turned off while it sounds', async () => {
  const live = begin();
  act(() => live.current.stop());
  await wait(100);
  expect(ears.start).not.toHaveBeenCalled();
});
it('is seen not to listen while the microphone is closed for longer than a moment', async () => {
  const live = begin();
  act(() => told.closed!());
  await wait(500);
  expect(live.current.step).toBe('listening');
  await wait(200);
  expect(live.current.step).toBe('opening');
  act(() => told.open());
  expect(live.current.step).toBe('listening');
  await wait(2000);
  expect(live.current.step).toBe('listening');
});
it('forgets what is taken back', async () => {
  const live = begin();
  say('sete');
  act(() => told.heard({ text: '', others: [], isWhole: true, isOver: false, cost: 0 }));
  await wait(3000);
  expect([taken(), live.current.look.text, live.current.look.step]).toEqual([[], '', 'ready']);
});
it('is silent where the phone makes a sound of its own', () => {
  ears.rings = true;
  begin();
  expect(chime).not.toHaveBeenCalled();
  expect(ears.start).toHaveBeenCalledTimes(1);
});
it('says why it cannot go on', () => {
  const live = begin();
  act(() => told.lost('offline'));
  expect(live.current.step).toBe('off');
  expect(lost).toHaveBeenCalledWith('offline');
});
it('is not turned off in the corner by the end of the touch that turned it on', () => {
  const live = begin();
  const stop = vi.fn();
  render(<LiveCorner live={{ ...live.current, stop }} />);
  const button = screen.getByLabelText('Desligar o ao vivo');
  fireEvent.click(button, { detail: 1 });
  expect(stop).not.toHaveBeenCalled();
  fireEvent.pointerDown(button);
  fireEvent.click(button, { detail: 1 });
  expect(stop).toHaveBeenCalledTimes(1);
});
