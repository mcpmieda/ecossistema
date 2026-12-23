// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { publishBancoYearV1 } from '../../src/platform/banco-year-v1';
import {
  useLaterPendingV1,
  useReconciliationPendingCountV1,
  useReconciliationPendingReaderV1,
} from '../../src/platform/reconciliation-pending-v1';
import { accountJsonV1 } from '../student-portal/ui/accounts/fixtures-v1';

const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  publishBancoYearV1(null);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('counts the pending rows of the year open in the Banco, never of one before the first', async () => {
  const years: number[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_path: string, init: RequestInit) => {
      const { academicYear } = JSON.parse(String(init.body));
      years.push(academicYear);
      return accountJsonV1({
        contractVersion: 1,
        state: 'ready',
        operation: 'pending-count',
        pending: academicYear - 2020,
      });
    }),
  );
  const count = renderHook(() => useReconciliationPendingCountV1());
  renderHook(() => useReconciliationPendingReaderV1(true, 'banco-de-notas:performance'));
  // Nothing to count while the year is not known.
  await advance(3_000);
  expect([years, count.result.current]).toEqual([[], null]);
  await act(async () => publishBancoYearV1(2026));
  await advance(3_000);
  expect([years, count.result.current]).toEqual([[2026], 6]);
  await act(async () => publishBancoYearV1(2027));
  expect(count.result.current).toBeNull();
  await advance(3_000);
  expect([years, count.result.current]).toEqual([[2026, 2027], 7]);
  await act(async () => publishBancoYearV1(2025));
  await advance(3_000);
  expect([years, count.result.current]).toEqual([[2026, 2027, 2026], 6]);
});

it('counts too who waits in a later year, and says in which', async () => {
  const later = [{ academicYear: 2027, pending: 3 }];
  let answer: Record<string, unknown> = { pending: 1, later };
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      accountJsonV1({
        contractVersion: 1,
        state: 'ready',
        operation: 'pending-count',
        ...answer,
      }),
    ),
  );
  const count = renderHook(() => useReconciliationPendingCountV1());
  const years = renderHook(() => useLaterPendingV1());
  const reader = renderHook(({ visit }) => useReconciliationPendingReaderV1(true, visit), {
    initialProps: { visit: 'banco-de-notas:performance' },
  });
  await act(async () => publishBancoYearV1(2026));
  await advance(3_000);
  expect([count.result.current, years.result.current]).toEqual([4, later]);
  // Settled there: nothing else to say.
  answer = { pending: 1 };
  await advance(31_000);
  reader.rerender({ visit: 'banco-de-notas:registrations' });
  await advance(3_000);
  expect([count.result.current, years.result.current]).toEqual([1, []]);
});
