// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useLoad } from '../../src/features/library/api';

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
