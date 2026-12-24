// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReadingsContext, useLoad } from '../../src/features/library/api';

/** Each address answers when the test says so. */
let pending: Map<string, (value: unknown) => void>;
beforeEach(() => {
  pending = new Map();
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (url: string) =>
        new Promise((resolve) => {
          pending.set(String(url).replace('/api/library/', ''), (value) =>
            resolve(new Response(JSON.stringify(value), { status: 200 })),
          );
        }),
    ),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const answer = async (path: string, value: unknown) => {
  await waitFor(() => expect(pending.has(path)).toBe(true));
  await act(async () => pending.get(path)!(value));
};

it('keeps the list before on screen, held, while another filter is read', async () => {
  const view = renderHook(({ path, version }) => useLoad<string[]>(path, version, true), {
    initialProps: { path: 'titles?q=a', version: 0 },
  });
  await answer('titles?q=a', ['A']);
  await waitFor(() => expect(view.result.current.data).toEqual(['A']));
  expect(view.result.current.held).toBe(false);

  view.rerender({ path: 'titles?q=b', version: 0 });
  // The new filter is on its way: the list before stays, held.
  expect(view.result.current.data).toEqual(['A']);
  expect(view.result.current.held).toBe(true);
  await answer('titles?q=b', ['B']);
  await waitFor(() => expect(view.result.current.data).toEqual(['B']));
  expect(view.result.current.held).toBe(false);

  // A silent refresh of the same address shows nothing: not held.
  pending.clear();
  view.rerender({ path: 'titles?q=b', version: 1 });
  expect(view.result.current.held).toBe(false);
  expect(view.result.current.data).toEqual(['B']);
  await answer('titles?q=b', ['B2']);
  await waitFor(() => expect(view.result.current.data).toEqual(['B2']));
});

it('never shows another address without keep', async () => {
  const view = renderHook(({ path }) => useLoad<string[]>(path), {
    initialProps: { path: 'copies/1' },
  });
  await answer('copies/1', ['one']);
  await waitFor(() => expect(view.result.current.data).toEqual(['one']));
  view.rerender({ path: 'copies/2' });
  expect(view.result.current.data).toBeUndefined();
  expect(view.result.current.held).toBe(false);
});

it('asks again when an action changed the list while its answer was on the way', async () => {
  const view = renderHook(({ version }) => useLoad<string[]>('classes/1', version, true), {
    initialProps: { version: 0 },
  });
  await answer('classes/1', ['falta']);
  await waitFor(() => expect(view.result.current.data).toEqual(['falta']));
  pending.clear();
  view.rerender({ version: 1 });
  await waitFor(() => expect(pending.has('classes/1')).toBe(true));
  act(() => view.result.current.change(() => ['entregue']));
  const late = pending.get('classes/1')!;
  pending.clear();
  // Asked before the delivery, this answer would take it off the screen.
  await act(async () => late(['falta']));
  expect(view.result.current.data).toEqual(['entregue']);
  await answer('classes/1', ['entregue', 'e lido de novo']);
  await waitFor(() => expect(view.result.current.data).toEqual(['entregue', 'e lido de novo']));
});

it('says there was no connection when the answer was cut on its way', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[{"id":1},{"i', { status: 200 })));
  const view = renderHook(() => useLoad<string[]>('classes', 0, true));
  await waitFor(() => expect(view.result.current.error).toMatch(/^Sem conexão/u));
  expect(view.result.current.data).toBeUndefined();
});

it('changes the list shown from memory when its new reading failed', async () => {
  const readings = new Map<string, unknown>([['classes/1', ['A']]]);
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  const view = renderHook(() => useLoad<string[]>('classes/1', 0, true), {
    wrapper: ({ children }) => (
      <ReadingsContext.Provider value={readings}>{children}</ReadingsContext.Provider>
    ),
  });
  await waitFor(() => expect(view.result.current.error).toMatch(/^Sem conexão/u));
  expect(view.result.current.data).toEqual(['A']);
  act(() => view.result.current.change((data) => [...data, 'B']));
  expect(view.result.current.data).toEqual(['A', 'B']);
});

it('changes the list shown from memory while it is being read again', async () => {
  const readings = new Map<string, unknown>([['classes/1', ['A']]]);
  const view = renderHook(() => useLoad<string[]>('classes/1', 0, true), {
    wrapper: ({ children }) => (
      <ReadingsContext.Provider value={readings}>{children}</ReadingsContext.Provider>
    ),
  });
  act(() => view.result.current.change((data) => [...data, 'B']));
  expect(view.result.current.data).toEqual(['A', 'B']);
});

it('with nothing chosen in between, the next one has no list before it', async () => {
  const view = renderHook(({ path }) => useLoad<string[]>(path, 0, true), {
    initialProps: { path: 'classes/1' as string | null },
  });
  await answer('classes/1', ['A']);
  await waitFor(() => expect(view.result.current.data).toEqual(['A']));
  view.rerender({ path: null });
  view.rerender({ path: 'classes/2' });
  expect(view.result.current).toMatchObject({ data: undefined, held: false, loading: true });
});
