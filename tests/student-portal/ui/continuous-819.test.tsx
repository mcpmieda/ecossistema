// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import {
  collectCursorPagesV1,
  useContinuousReadV1,
  ContinuousEndV1,
} from '../../../src/features/student-portal-admin/shared/continuous-read-v1';
import { PortalClientErrorV1 } from '../../../src/features/student-portal/shared/transport-v1';
const signal = () => new AbortController().signal;
const row = (id: number) => ({ id, name: `SYNTHETIC ${id}` });
const budget = (maxPages: number, cursors = new Set<string | undefined>()) => ({
  maxPages,
  cursors,
});
function pages(total = 1005) {
  return vi.fn(async (cursor?: string) => {
    const offset = Number(cursor ?? 0);
    return {
      items: Array.from({ length: Math.min(100, total - offset) }, (_, index) =>
        row(offset + index + 1),
      ),
      nextCursor: offset + 100 >= total ? null : String(offset + 100),
    };
  });
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it('returns the first100 rows after one bounded request and keeps the continuation', async () => {
  const page = vi.fn(async (cursor?: string) =>
    cursor
      ? { items: Array.from({ length: 5 }, (_, i) => row(101 + i)), nextCursor: null }
      : { items: Array.from({ length: 100 }, (_, i) => row(1 + i)), nextCursor: 'page2' },
  );
  const result = await collectCursorPagesV1(page, signal(), 'id', null, 100, budget(1));
  expect(result.items).toHaveLength(100);
  expect(result.items[99]).toEqual(row(100));
  expect(result.nextCursor).toBe('page2');
  expect(page).toHaveBeenCalledTimes(1);
});
it('deduplicates overlapping rows by ID while rejecting repeated cursor loops and invalid records', async () => {
  const overlap = await collectCursorPagesV1(
    async (c) =>
      c
        ? { items: [{ ...row(1), name: 'CHANGED' }, row(2)], nextCursor: null }
        : { items: [row(1)], nextCursor: 'p2' },
    signal(),
    'id',
    null,
    100,
    budget(2),
  );
  expect(overlap.items).toEqual([{ ...row(1), name: 'CHANGED' }, row(2)]);
  await expect(
    collectCursorPagesV1(
      async () => ({ items: [], nextCursor: 'loop' }),
      signal(),
      'id',
      null,
      100,
      budget(2),
    ),
  ).rejects.toMatchObject({ state: 'invalid-response' });
  await expect(
    collectCursorPagesV1(
      async () => ({ items: [{ missing: 1 }], nextCursor: null }),
      signal(),
      'id',
      null,
      100,
      budget(2),
    ),
  ).rejects.toMatchObject({ state: 'invalid-response' });
});
it('does not accept a late page after cancellation', async () => {
  let finish!: (p: { items: ReturnType<typeof row>[]; nextCursor: null }) => void;
  const controller = new AbortController();
  const result = collectCursorPagesV1(
    () =>
      new Promise<{ items: ReturnType<typeof row>[]; nextCursor: null }>((r) => {
        finish = r;
      }),
    controller.signal,
    'id',
    null,
    100,
    budget(1),
  );
  const check = expect(result).rejects.toMatchObject({ name: 'AbortError' });
  controller.abort();
  finish({ items: [row(1)], nextCursor: null });
  await check;
});
it('retains the last result during refresh but clears it on authorization loss and context changes', async () => {
  const first = { items: [row(1)], nextCursor: null };
  const lost = vi.fn();
  const page = vi.fn().mockResolvedValue(first);
  const view = renderHook(({ load }) => useContinuousReadV1(load, 'id', lost), {
    initialProps: { load: page },
  });
  await waitFor(() => expect(view.result.current.state.state).toBe('ready'));
  let finish!: (p: typeof first) => void;
  page.mockImplementationOnce(
    () =>
      new Promise<{ items: ReturnType<typeof row>[]; nextCursor: null }>((r) => {
        finish = r;
      }),
  );
  act(() => view.result.current.reload());
  expect(view.result.current.state).toMatchObject({ state: 'ready', data: first });
  await act(async () => finish({ items: [row(2)], nextCursor: null }));
  await waitFor(() =>
    expect(view.result.current.state).toMatchObject({ state: 'ready', data: { items: [row(2)] } }),
  );
  page.mockRejectedValueOnce(new PortalClientErrorV1('forbidden', 403));
  act(() => view.result.current.reload());
  await waitFor(() => expect(view.result.current.state.state).toBe('error'));
  expect(lost).toHaveBeenCalledOnce();
  const next = vi.fn().mockResolvedValue({ items: [row(3)], nextCursor: null });
  view.rerender({ load: next });
  await waitFor(() =>
    expect(view.result.current.state).toMatchObject({ state: 'ready', data: { items: [row(3)] } }),
  );
});
it('loads the next chunk only when the sentinel approaches the viewport, without pagination buttons', async () => {
  let notify!: (entries: { isIntersecting: boolean }[]) => void;
  const disconnect = vi.fn();
  const load = vi.fn();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: typeof notify) {
        notify = cb;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  const view = render(<ContinuousEndV1 more busy={false} loadMore={load} />);
  expect(load).not.toHaveBeenCalled();
  expect(screen.queryByRole('button')).toBeNull();
  act(() => notify([{ isIntersecting: false }]));
  expect(load).not.toHaveBeenCalled();
  act(() => notify([{ isIntersecting: true }]));
  expect(load).toHaveBeenCalledOnce();
  view.unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});
it('makes the first 100 usable without waiting for the delayed continuation', async () => {
  let finish!: (value: { items: ReturnType<typeof row>[]; nextCursor: string | null }) => void;
  const page = vi.fn((cursor?: string) =>
    cursor
      ? new Promise<{ items: ReturnType<typeof row>[]; nextCursor: string | null }>((resolve) => {
          finish = resolve;
        })
      : Promise.resolve({
          items: Array.from({ length: 100 }, (_, i) => row(i + 1)),
          nextCursor: 'next',
        }),
  );
  const view = renderHook(() => useContinuousReadV1(page, 'id'));
  await waitFor(() => expect(view.result.current.state).toMatchObject({ state: 'ready' }));
  expect(page).toHaveBeenCalledTimes(1);
  expect(finish).toBeUndefined();
  const first = view.result.current.state;
  act(() => view.result.current.loadMore());
  expect(view.result.current.state).toMatchObject({ state: 'ready' });
  if (first.state !== 'ready' || view.result.current.state.state !== 'ready')
    throw new Error('Missing first page');
  expect(view.result.current.state.data).toBe(first.data);
  expect(view.result.current.refreshing).toBe(true);
  await act(async () =>
    finish({ items: Array.from({ length: 5 }, (_, i) => row(i + 101)), nextCursor: null }),
  );
  expect(
    view.result.current.state.state === 'ready' && view.result.current.state.data.items.length,
  ).toBe(105);
  expect(page).toHaveBeenCalledTimes(2);
});
it('reaches all 1005 rows through ten explicit continuations and revalidates without a 100-row flash', async () => {
  const page = pages();
  const view = renderHook(() => useContinuousReadV1(page, 'id'));
  await waitFor(() => expect(view.result.current.state.state).toBe('ready'));
  expect(page).toHaveBeenCalledTimes(1);
  for (let request = 2; request <= 11; request++) {
    act(() => view.result.current.loadMore());
    await waitFor(() => {
      const state = view.result.current.state;
      expect(state.state === 'ready' && state.data.items.length).toBe(
        Math.min(request * 100, 1005),
      );
      expect(view.result.current.refreshing).toBe(false);
    });
    expect(page).toHaveBeenCalledTimes(request);
  }
  const state = view.result.current.state;
  if (state.state !== 'ready') throw new Error('Missing complete result');
  expect(state.data.items.map((item) => item.id)).toEqual(
    Array.from({ length: 1005 }, (_, i) => i + 1),
  );
  expect(view.result.current.more).toBe(false);
  act(() => view.result.current.reload());
  expect(
    view.result.current.state.state === 'ready' && view.result.current.state.data.items.length,
  ).toBe(1005);
  await waitFor(() => expect(view.result.current.refreshing).toBe(false));
  expect(page).toHaveBeenCalledTimes(22);
  expect(
    view.result.current.state.state === 'ready' && view.result.current.state.data.items.length,
  ).toBe(1005);
});
it('yields after an empty filtered page and fails closed on a cursor cycle across later appends', async () => {
  const page = vi.fn(async (cursor?: string) =>
    !cursor
      ? { items: [] as ReturnType<typeof row>[], nextCursor: 'a' }
      : cursor === 'a'
        ? { items: [row(1)], nextCursor: 'b' }
        : { items: [row(2)], nextCursor: 'a' },
  );
  const view = renderHook(() => useContinuousReadV1(page, 'id'));
  await waitFor(() =>
    expect(view.result.current.state).toMatchObject({
      state: 'ready',
      data: { items: [], nextCursor: 'a' },
    }),
  );
  expect(page).toHaveBeenCalledTimes(1);
  expect(view.result.current.more).toBe(true);
  await act(async () => view.result.current.loadMore());
  expect(page).toHaveBeenCalledTimes(2);
  expect(view.result.current.state).toMatchObject({ state: 'ready', data: { items: [row(1)] } });
  await act(async () => view.result.current.loadMore());
  // Malformed data is not a transient network failure: the existing reader removes it.
  await waitFor(() =>
    expect(view.result.current.state).toMatchObject({
      state: 'error',
      error: { state: 'invalid-response' },
    }),
  );
  expect(page).toHaveBeenCalledTimes(3);
  expect('data' in view.result.current.state).toBe(false);
});
it('rebuilds an expired cursor from the start, preserving the loaded window and adding only one page', async () => {
  let now = 1_000_000;
  vi.spyOn(Date, 'now').mockImplementation(() => now);
  const page = pages();
  const view = renderHook(() => useContinuousReadV1(page, 'id'));
  await waitFor(() => expect(view.result.current.state.state).toBe('ready'));
  await act(async () => view.result.current.loadMore());
  expect(page).toHaveBeenCalledTimes(2);
  now += 240_001;
  act(() => view.result.current.loadMore());
  expect(
    view.result.current.state.state === 'ready' && view.result.current.state.data.items.length,
  ).toBe(200);
  await waitFor(() => expect(view.result.current.refreshing).toBe(false));
  expect(page.mock.calls.slice(2).map(([cursor]) => cursor)).toEqual([undefined, '100', '200']);
  expect(
    view.result.current.state.state === 'ready' && view.result.current.state.data.items.length,
  ).toBe(300);
});
