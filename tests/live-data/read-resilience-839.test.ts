// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mockSecureJitterV1 } from './secure-jitter-fixture';
import {
  LIVE_HEAVY_READ_INTERVAL_V1,
  notifyLiveChangeV1,
  subscribeLiveRefreshV1,
} from '../../src/shared/live-data/live-refresh-v1';
import { routeLoadFailureV1 } from '../../src/shared/live-data/route-load-failure-v1';

const disposers: Array<() => void> = [];
const windowReturns = () => window.dispatchEvent(new Event('focus'));
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-09-17T15:54:00Z'));
  mockSecureJitterV1(0);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('does not enqueue another read for focus/pageshow while a read is pending', async () => {
  let resolve!: () => void;
  const refresh = vi.fn(
    () =>
      new Promise<void>((done) => {
        resolve = done;
      }),
  );
  disposers.push(subscribeLiveRefreshV1({ refresh }));
  windowReturns();
  await vi.advanceTimersByTimeAsync(250);
  expect(refresh).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new Event('focus'));
  window.dispatchEvent(new Event('pageshow'));
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.advanceTimersByTimeAsync(5_000);
  resolve();
  await vi.advanceTimersByTimeAsync(10_000);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it('backs off typed failures, honors cooldown during events and resets after success', async () => {
  const refresh = vi
    .fn()
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(false)
    .mockResolvedValue(true);
  disposers.push(subscribeLiveRefreshV1({ refresh }));
  windowReturns();
  await vi.advanceTimersByTimeAsync(250);
  expect(refresh).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 8; i += 1) {
    notifyLiveChangeV1('gradebook');
    windowReturns();
  }
  await vi.advanceTimersByTimeAsync(29_999);
  expect(refresh).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(refresh).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(59_999);
  expect(refresh).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1);
  expect(refresh).toHaveBeenCalledTimes(3);
  // After a success there is no wait left and no clock: only the next return reads again.
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(refresh).toHaveBeenCalledTimes(3);
  windowReturns();
  await vi.advanceTimersByTimeAsync(250);
  expect(refresh).toHaveBeenCalledTimes(4);
});

it('caps consecutive failure delay at five minutes for heavy analytics', async () => {
  const refresh = vi.fn(async () => false);
  disposers.push(subscribeLiveRefreshV1({ refresh, intervalMs: LIVE_HEAVY_READ_INTERVAL_V1 }));
  windowReturns();
  await vi.advanceTimersByTimeAsync(250);
  await vi.advanceTimersByTimeAsync(120_000);
  expect(refresh).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(240_000);
  expect(refresh).toHaveBeenCalledTimes(3);
  await vi.advanceTimersByTimeAsync(300_000);
  expect(refresh).toHaveBeenCalledTimes(4);
});

it('a rejected read respects cooldown on the next window return instead of looping', async () => {
  let reject!: (error: Error) => void;
  const refresh = vi.fn(
    () =>
      new Promise<void>((_resolve, fail) => {
        reject = fail;
      }),
  );
  disposers.push(subscribeLiveRefreshV1({ refresh }));
  windowReturns();
  await vi.advanceTimersByTimeAsync(250);
  reject(new Error('synthetic network failure'));
  // Past the gap between two returns, still inside the wait after the failure.
  await vi.advanceTimersByTimeAsync(15_000);
  windowReturns();
  await vi.advanceTimersByTimeAsync(14_999);
  expect(refresh).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(refresh).toHaveBeenCalledTimes(2);
});

it('distinguishes module loading from a render failure without returning raw error data', () => {
  expect(
    routeLoadFailureV1(
      new TypeError('Failed to fetch dynamically imported module: /assets/synthetic.js'),
    ),
  ).toBe('module-load');
  expect(routeLoadFailureV1(new TypeError('Importing a module script failed.'))).toBe(
    'module-load',
  );
  expect(routeLoadFailureV1(new Error('Unable to preload CSS for /assets/synthetic.css'))).toBe(
    'module-load',
  );
  expect(routeLoadFailureV1(new Error('synthetic render failure'))).toBe('render');
  expect(routeLoadFailureV1(null)).toBe('render');
});
