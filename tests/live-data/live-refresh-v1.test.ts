// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mockSecureJitterV1 } from './secure-jitter-fixture';
import {
  notifyLiveChangeV1,
  subscribeLiveRefreshV1,
} from '../../src/shared/live-data/live-refresh-v1';

const disposers: Array<() => void> = [];
const windowReturns = () => window.dispatchEvent(new Event('focus'));
beforeEach(() => {
  vi.useFakeTimers();
  mockSecureJitterV1(0);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it('pauses hidden/offline and honors eligibility after the window returns', async () => {
  let allowed = false;
  const refresh = vi.fn(async () => undefined);
  disposers.push(
    subscribeLiveRefreshV1({
      refresh,
      canRefresh: () => allowed,
    }),
  );
  windowReturns();
  await vi.advanceTimersByTimeAsync(1_000);
  expect(refresh).not.toHaveBeenCalled();
  allowed = true;
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.advanceTimersByTimeAsync(60_000);
  expect(refresh).not.toHaveBeenCalled();
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
  document.dispatchEvent(new Event('visibilitychange'));
  await vi.advanceTimersByTimeAsync(1_000);
  expect(refresh).not.toHaveBeenCalled();
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  window.dispatchEvent(new Event('online'));
  await vi.advanceTimersByTimeAsync(250);
  expect(refresh).toHaveBeenCalledTimes(1);
});
it('reads on the window return, spread by the jitter, never on a change notice, and stops after disposal', async () => {
  mockSecureJitterV1(800);
  const refresh = vi.fn(async () => undefined);
  const dispose = subscribeLiveRefreshV1({ refresh });
  disposers.push(dispose);
  notifyLiveChangeV1('portal');
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(refresh).not.toHaveBeenCalled();
  windowReturns();
  await vi.advanceTimersByTimeAsync(1_000);
  expect(refresh).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(50);
  expect(refresh).toHaveBeenCalledTimes(1);
  dispose();
  windowReturns();
  await vi.advanceTimersByTimeAsync(60_000);
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});
