// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSideColumnReaderV1 } from '../src/platform/sidebar-health-v1';

const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('reads 3 s after opening, then only every five minutes, also on returning to the window', async () => {
  const read = vi.fn(async () => 4);
  const publish = vi.fn();
  renderHook(() => useSideColumnReaderV1(read, publish, { enabled: true }));
  await advance(2_999);
  expect(read).not.toHaveBeenCalled();
  await advance(1);
  expect(read).toHaveBeenCalledTimes(1);
  expect(publish).toHaveBeenLastCalledWith(4);
  await act(async () => document.dispatchEvent(new Event('visibilitychange')));
  expect(read).toHaveBeenCalledTimes(1);
  // The clock turns every five minutes; its first turn comes before five minutes since the read.
  await advance(5 * 60_000);
  expect(read).toHaveBeenCalledTimes(1);
  await advance(5 * 60_000);
  expect(read).toHaveBeenCalledTimes(2);
});

it('a move between areas reads again after the visit gap, and a read cut short counts as not done (BUG-104)', async () => {
  let answer!: (value: number) => void;
  const read = vi.fn(
    (signal: AbortSignal) =>
      new Promise<number>((resolve, reject) => {
        answer = resolve;
        signal.addEventListener('abort', () => reject(new Error('cut')));
      }),
  );
  const publish = vi.fn();
  const view = renderHook(
    ({ visit }) =>
      useSideColumnReaderV1(read, publish, { enabled: true, visit, visitGapMs: 30_000 }),
    { initialProps: { visit: 'a' } },
  );
  await advance(3_000);
  expect(read).toHaveBeenCalledTimes(1);
  await act(async () => answer(2));
  expect(publish).toHaveBeenLastCalledWith(2);
  // Within the gap: the count just read stays.
  view.rerender({ visit: 'b' });
  await advance(0);
  expect(read).toHaveBeenCalledTimes(1);
  // After the gap, a move reads at once; leaving again while it is pending discards it...
  await advance(30_000);
  view.rerender({ visit: 'c' });
  await advance(0);
  expect(read).toHaveBeenCalledTimes(2);
  view.rerender({ visit: 'd' });
  await advance(0);
  // ...and the next area reads at once instead of waiting for the gap or the clock.
  expect(read).toHaveBeenCalledTimes(3);
  await act(async () => answer(5));
  expect(publish).toHaveBeenLastCalledWith(5);
});

it('another read (the Conciliação of another year) drops the count shown and reads it again', async () => {
  const first = vi.fn(async () => 4);
  const second = vi.fn(async () => 9);
  const publish = vi.fn();
  const view = renderHook(({ read }) => useSideColumnReaderV1(read, publish, { enabled: true }), {
    initialProps: { read: first },
  });
  await advance(3_000);
  expect(publish.mock.calls).toEqual([[4]]);
  view.rerender({ read: second });
  expect(publish).toHaveBeenLastCalledWith(null);
  await advance(3_000);
  expect(publish).toHaveBeenLastCalledWith(9);
  expect(first).toHaveBeenCalledTimes(1);
});

it('publishes nothing while disabled and keeps no reading', async () => {
  const read = vi.fn(async () => 1);
  const publish = vi.fn();
  renderHook(() => useSideColumnReaderV1(read, publish, { enabled: false }));
  await advance(10 * 60_000);
  expect(read).not.toHaveBeenCalled();
  expect(publish).toHaveBeenCalledWith(null);
});
