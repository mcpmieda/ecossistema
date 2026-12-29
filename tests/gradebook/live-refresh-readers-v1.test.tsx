// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useRelationalCouncilV3 } from '../../src/features/gradebook/council/use-relational-council-v3';
import { requestRelationalCouncilV3 } from '../../src/features/gradebook/council/relational-council-client-v3';
import { useRelationalPerformanceV2 } from '../../src/features/gradebook/performance/use-relational-performance-v2';
import { requestRelationalPerformanceV2 } from '../../src/features/gradebook/performance/relational-performance-client-v2';
import { requestPerformanceDashboardV5 } from '../../src/features/gradebook/performance/performance-dashboard-client-v5';
import { usePerformanceAnalyticsV6 } from '../../src/features/gradebook/performance/use-performance-analytics-v6';
import { requestPerformanceAnalyticsV6 } from '../../src/features/gradebook/performance/performance-analytics-client-v6';
import { performanceAnalyticsFixtureV6 } from './performance/performance-analytics-fixture-v6';
import { LiveRefreshScopeV1 } from '../../src/shared/live-data/live-refresh-scope-v1';
import { mockSecureJitterV1 } from '../live-data/secure-jitter-fixture';
import { POINTS_V1 } from '../support/year-points-v1';

// The Council hook keeps the classes of each year while its module lives: its tests change the year.
const shared = vi.hoisted(() => ({ year: 2026 }));
vi.mock('../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: shared.year }),
}));
vi.mock('../../src/features/gradebook/council/relational-council-client-v3');
vi.mock('../../src/features/gradebook/performance/relational-performance-client-v2');
vi.mock('../../src/features/gradebook/performance/performance-dashboard-client-v5');
vi.mock('../../src/features/gradebook/performance/performance-analytics-client-v6');

const context = { ...POINTS_V1, year: 2026, maxCouncilComponents: 2 };
const councilCatalog = {
  contractVersion: 3,
  state: 'ready',
  operation: 'classes',
  year: 2026,
  classes: [
    { id: 10, label: '6A', tally: { approved: 0, rejected: 0, pending: 1, forInformation: 0 } },
  ],
} satisfies Awaited<ReturnType<typeof requestRelationalCouncilV3>>;
const councilWorkspace = {
  contractVersion: 3,
  state: 'ready',
  operation: 'workspace',
  workspace: {
    context: { year: 2026 },
    classGroup: { id: 10, label: '6A', name: '6º ANO A' },
    session: { state: 'not-opened' },
    // The hook reads only the summary: one student to deliberate on, still pending.
    summary: {
      total: 1,
      decided: 0,
      pending: 1,
      approved: 0,
      rejected: 0,
      absence: 0,
      forInformation: 0,
    },
    students: [],
  },
} satisfies Awaited<ReturnType<typeof requestRelationalCouncilV3>>;
let active = true;
const wrapper = ({ children }: { children: ReactNode }) => (
  <LiveRefreshScopeV1 active={active}>{children}</LiveRefreshScopeV1>
);
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
const windowReturns = async () => {
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
  });
  await advance(250);
};
beforeEach(() => {
  active = true;
  shared.year = 2026;
  vi.useFakeTimers();
  vi.resetAllMocks();
  mockSecureJitterV1(0);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('rereads only the open Council class, backs off its failures and keeps it while hidden', async () => {
  const send = vi.mocked(requestRelationalCouncilV3);
  send.mockImplementation(async (request) =>
    request.operation === 'classes' ? councilCatalog : councilWorkspace,
  );
  const hook = renderHook(() => useRelationalCouncilV3(), { wrapper });
  await act(async () => {});
  await act(async () => {
    await hook.result.current.selectClass(10);
  });
  expect(hook.result.current.workspace).toEqual(councilWorkspace.workspace);
  send.mockClear();
  send.mockResolvedValue({ contractVersion: 3, state: 'unavailable' });
  await windowReturns();
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0]).toMatchObject({ operation: 'workspace', classId: 10 });
  expect(hook.result.current.stale).toBe(true);
  await windowReturns();
  expect(send).toHaveBeenCalledTimes(1);
  await advance(29_750);
  expect(send).toHaveBeenCalledTimes(2);
  await advance(30_000);
  expect(send).toHaveBeenCalledTimes(2);
  active = false;
  hook.rerender();
  await advance(120_000);
  expect(send).toHaveBeenCalledTimes(2);
  expect(hook.result.current.workspace).toEqual(councilWorkspace.workspace);
  send.mockImplementation(async (request) =>
    request.operation === 'classes' ? councilCatalog : councilWorkspace,
  );
  active = true;
  hook.rerender();
  await advance(3_000);
  // The background never asked for the classes; coming back to the tab, long after their last
  // reading, asks for them once, and the open class follows.
  expect(send.mock.calls.map(([request]) => request.operation)).toEqual([
    'workspace',
    'workspace',
    'classes',
    'workspace',
  ]);
  expect(hook.result.current.stale).toBe(false);
  expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
});

it('reads nothing in the background while no Council class is open', async () => {
  shared.year = 2027;
  const send = vi.mocked(requestRelationalCouncilV3);
  send.mockResolvedValue({ ...councilCatalog, year: 2027 });
  const hook = renderHook(() => useRelationalCouncilV3(), { wrapper });
  await act(async () => {});
  expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
  send.mockClear();
  await windowReturns();
  await advance(120_000);
  expect(send).not.toHaveBeenCalled();
});

it('closes the open Council class when its background reading comes back with nobody for the Conselho', async () => {
  shared.year = 2028;
  const send = vi.mocked(requestRelationalCouncilV3);
  send.mockImplementation(async (request) =>
    request.operation === 'classes' ? { ...councilCatalog, year: 2028 } : councilWorkspace,
  );
  const hook = renderHook(() => useRelationalCouncilV3(), { wrapper });
  await act(async () => {});
  await act(async () => {
    await hook.result.current.selectClass(10);
  });
  expect(hook.result.current.workspace).toEqual(councilWorkspace.workspace);
  send.mockClear();
  send.mockResolvedValue({
    ...councilWorkspace,
    workspace: {
      ...councilWorkspace.workspace,
      summary: { ...councilWorkspace.workspace.summary, pending: 0 },
    },
  });
  await windowReturns();
  expect(send.mock.calls.map(([request]) => request.operation)).toEqual(['workspace']);
  expect(hook.result.current.classes).toEqual([]);
  expect(hook.result.current.classId).toBeNull();
  expect(hook.result.current.workspace).toBeNull();
  expect(hook.result.current.stale).toBe(false);
  // With no class open, the next return to the window reads nothing.
  await advance(10_000);
  await windowReturns();
  expect(send).toHaveBeenCalledTimes(1);
});

it('keeps the open Council class, with its new count, while it has students only for information', async () => {
  shared.year = 2029;
  const send = vi.mocked(requestRelationalCouncilV3);
  send.mockImplementation(async (request) =>
    request.operation === 'classes' ? { ...councilCatalog, year: 2029 } : councilWorkspace,
  );
  const hook = renderHook(() => useRelationalCouncilV3(), { wrapper });
  await act(async () => {});
  await act(async () => {
    await hook.result.current.selectClass(10);
  });
  send.mockClear();
  // The sheet now fails the student: nobody is left to deliberate on.
  const informed = {
    ...councilWorkspace.workspace,
    summary: { ...councilWorkspace.workspace.summary, pending: 0, forInformation: 1 },
  };
  send.mockResolvedValue({ ...councilWorkspace, workspace: informed });
  await windowReturns();
  expect(send.mock.calls.map(([request]) => request.operation)).toEqual(['workspace']);
  expect(hook.result.current.classes).toEqual([
    {
      id: 10,
      label: '6A',
      tally: { approved: 0, rejected: 0, pending: 0, forInformation: 1 },
      recorded: false,
    },
  ]);
  expect(hook.result.current.classId).toBe(10);
  expect(hook.result.current.workspace).toEqual(informed);
});

it('reports failed performance reads to the clock instead of retrying every window return', async () => {
  const read = vi.mocked(requestRelationalPerformanceV2);
  read.mockResolvedValue({
    transportVersion: 2,
    state: 'ready',
    operation: 'classes',
    context,
    readAt: '2026-09-26T12:00:00.000Z',
    authority: 'calculated-preview',
    statusOptions: [],
    classes: [{ id: 10, label: '6A' }],
    nextOffset: null,
  });
  const dashboard = vi.mocked(requestPerformanceDashboardV5);
  dashboard.mockResolvedValue({ transportVersion: 5, state: 'unavailable' });
  const hook = renderHook(() => useRelationalPerformanceV2(), { wrapper });
  await act(async () => {});
  await act(async () => {
    await hook.result.current.select({ classId: 10 });
  });
  dashboard.mockClear();
  await windowReturns();
  expect(dashboard).toHaveBeenCalledTimes(1);
  expect(hook.result.current.failure).toBe('unavailable');
  await windowReturns();
  await advance(1_000);
  expect(dashboard).toHaveBeenCalledTimes(1);
  // Desempenho waits longer after a failure: 120 s the first time.
  await advance(118_750);
  expect(dashboard).toHaveBeenCalledTimes(2);
  await advance(120_000);
  expect(dashboard).toHaveBeenCalledTimes(2);
});

it('retains analytics cooldown across fast perspective switches and reads only a newly selected context', async () => {
  const send = vi.mocked(requestPerformanceAnalyticsV6);
  const snapshot = performanceAnalyticsFixtureV6();
  send.mockResolvedValue(snapshot);
  const hook = renderHook(
    ({ enabled, classId }) => usePerformanceAnalyticsV6(classId, 1, enabled),
    {
      initialProps: { enabled: true, classId: 10 },
      wrapper,
    },
  );
  await act(async () => {});
  expect(send).toHaveBeenCalledTimes(1);
  expect(hook.result.current.data).toEqual(snapshot);
  send.mockResolvedValue({ transportVersion: 6, state: 'unavailable' });
  await windowReturns();
  expect(send).toHaveBeenCalledTimes(2);
  hook.rerender({ enabled: false, classId: 10 });
  await windowReturns();
  hook.rerender({ enabled: true, classId: 10 });
  await advance(2_000);
  expect(send).toHaveBeenCalledTimes(2);
  expect(hook.result.current.data).toEqual(snapshot);
  await advance(118_000);
  expect(send).toHaveBeenCalledTimes(3);
  send.mockResolvedValue(performanceAnalyticsFixtureV6({ classId: 11 }));
  hook.rerender({ enabled: true, classId: 11 });
  await act(async () => {});
  expect(send).toHaveBeenCalledTimes(4);
  expect(send.mock.calls.at(-1)?.[0].classId).toBe(11);
});

it('reads the analytics again after a mount undone at once, as the development mode does', async () => {
  const send = vi.mocked(requestPerformanceAnalyticsV6);
  const snapshot = performanceAnalyticsFixtureV6();
  send.mockResolvedValue(snapshot);
  const hook = renderHook(() => usePerformanceAnalyticsV6(10, 1, true), {
    wrapper,
    reactStrictMode: true,
  });
  await act(async () => {});
  // The first reading was cancelled with the first mount; the second mount reads again.
  expect(hook.result.current.data).toEqual(snapshot);
  expect(hook.result.current.busy).toBe(false);
});

it('loads an unvisited analytics perspective once and keeps pending reads bounded through hiding and key changes', async () => {
  const send = vi.mocked(requestPerformanceAnalyticsV6);
  let resolve!: (value: ReturnType<typeof performanceAnalyticsFixtureV6>) => void;
  send.mockImplementationOnce(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const hook = renderHook(
    ({ enabled, classId }) => usePerformanceAnalyticsV6(classId, 1, enabled),
    {
      initialProps: { enabled: false, classId: 10 },
      wrapper,
    },
  );
  await advance(1_000);
  expect(send).not.toHaveBeenCalled();
  hook.rerender({ enabled: true, classId: 10 });
  await advance(250);
  expect(send).toHaveBeenCalledTimes(1);
  hook.rerender({ enabled: false, classId: 10 });
  await windowReturns();
  await act(async () => {
    resolve(performanceAnalyticsFixtureV6());
  });
  expect(send).toHaveBeenCalledTimes(1);
  hook.rerender({ enabled: false, classId: 11 });
  send.mockResolvedValue(performanceAnalyticsFixtureV6({ classId: 11 }));
  hook.rerender({ enabled: true, classId: 11 });
  await advance(10_000);
  expect(send).toHaveBeenCalledTimes(2);
  expect(hook.result.current.data?.classGroup.id).toBe(11);
});
