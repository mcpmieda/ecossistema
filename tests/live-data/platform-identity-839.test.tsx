// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { usePlatformIdentityV1 } from '../../src/platform/platform-identity-v1';

const now = Date.parse('2026-09-17T18:00:00.000Z');
const identity = (key = 'synthetic-session', expiry = now + 60_000) => ({
  authenticated: true,
  identityKey: key,
  expiresAt: new Date(expiry).toISOString(),
  capabilities: ['platform.snapshot.read', 'platform.settings.read'],
});
let fetcher: ReturnType<typeof vi.fn<typeof fetch>>;
/** The browser's storage. jsdom's queues a timer for its storage event on every write, which the
 * fake clock counts: here it is a plain map, so a timer left over is the hook's own. */
const stored = new Map<string, string>();
const KEPT = 'platform-identity-v1';
const flush = () =>
  act(async () => {
    for (let i = 0; i < 30; i++) await Promise.resolve();
  });
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  fetcher = vi.fn<typeof fetch>(async () => Response.json(identity()));
  vi.stubGlobal('fetch', fetcher);
  stored.clear();
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => stored.get(key) ?? null);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
    stored.set(key, String(value));
  });
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((key) => {
    stored.delete(key);
  });
});
afterEach(async () => {
  cleanup();
  await flush();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it('opens with the identity last confirmed here and asks the server behind it', async () => {
  stored.set(KEPT, JSON.stringify(identity('synthetic-kept')));
  let answer!: (response: Response) => void;
  fetcher.mockReturnValueOnce(new Promise<Response>((done) => (answer = done)));
  const { result } = renderHook(usePlatformIdentityV1);
  expect(result.current.identity?.identityKey).toBe('synthetic-kept');
  expect(fetcher).toHaveBeenCalledTimes(1);
  await act(async () => answer(Response.json(identity('synthetic-session'))));
  await flush();
  expect(result.current.identity?.identityKey).toBe('synthetic-session');
  expect(JSON.parse(stored.get(KEPT)!).identityKey).toBe('synthetic-session');
});
it.each([401, 403])('forgets the kept identity when the server refuses it (%i)', async (status) => {
  stored.set(KEPT, JSON.stringify(identity('synthetic-kept')));
  fetcher.mockResolvedValueOnce(new Response(null, { status }));
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  expect(result.current.identity?.authenticated ?? false).toBe(false);
  expect(stored.has(KEPT)).toBe(false);
});
it('does not open with a kept identity whose session already ended, or a malformed one', () => {
  stored.set(KEPT, JSON.stringify(identity('synthetic-kept', now - 1)));
  expect(renderHook(usePlatformIdentityV1).result.current.identity).toBeNull();
  stored.set(KEPT, '{"authenticated":true}');
  expect(renderHook(usePlatformIdentityV1).result.current.identity).toBeNull();
});
it('#1744 leaves the screen by itself when the account is taken away, and asks nothing while hidden', async () => {
  fetcher.mockImplementation(async () =>
    Response.json(identity('synthetic-session', now + 3_600_000)),
  );
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  const shown = result.current.identity;
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
  await advance(300_000);
  expect(fetcher).toHaveBeenCalledTimes(1);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  await advance(30_000);
  expect(fetcher).toHaveBeenCalledTimes(2);
  // The server away for a moment takes nobody out; its refusal does.
  fetcher.mockResolvedValueOnce(new Response(null, { status: 503 }));
  await advance(30_000);
  expect(result.current.identity).toBe(shown);
  fetcher.mockResolvedValueOnce(new Response(null, { status: 401 }));
  await advance(30_000);
  expect(result.current.identity).toEqual({ authenticated: false });
  expect(stored.has(KEPT)).toBe(false);
});
it('rechecks on return without repeated focus reads', async () => {
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  expect(result.current.identity?.identityKey).toBe('synthetic-session');
  await advance(10_000);
  await act(async () => {
    for (let i = 0; i < 10; i++) window.dispatchEvent(new Event('focus'));
  });
  await flush();
  expect(fetcher).toHaveBeenCalledTimes(2);
  await advance(10_000);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(fetcher.mock.calls[0]![1]).toMatchObject({
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
  });
});
it.each([401, 403])('clears an existing identity on authoritative %i', async (status) => {
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  fetcher.mockResolvedValueOnce(new Response(null, { status }));
  act(() => result.current.recheck());
  await flush();
  expect(result.current.identity?.authenticated ?? false).toBe(false);
  expect(result.current.accessError).toBe(status === 403);
});
it('preserves a still-valid identity on transient failure, but not after its known expiry', async () => {
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  const before = result.current.identity;
  fetcher.mockImplementation(async () => new Response(null, { status: 503 }));
  act(() => result.current.recheck());
  await flush();
  expect(result.current.identity).toBe(before);
  expect(result.current.accessError).toBe(false);
  await advance(60_000);
  await flush();
  expect(result.current.identity).toBeNull();
  expect(result.current.accessError).toBe(true);
});
it('removes expired content before awaiting the renewal response', async () => {
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  fetcher.mockImplementation(() => new Promise<Response>(() => undefined));
  await advance(60_000);
  expect(result.current.identity).toBeNull();
  expect(result.current.accessError).toBe(false);
  await advance(15_000);
  expect(result.current.accessError).toBe(true);
});
it('bounds the full body read and ignores a late response after the deadline', async () => {
  let resolve!: (input: unknown) => void;
  const body = new Promise((done) => {
    resolve = done;
  });
  fetcher.mockResolvedValueOnce({ ok: true, status: 200, json: () => body } as Response);
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  await advance(15_000);
  expect(result.current.accessError).toBe(true);
  await act(async () => resolve(identity()));
  await flush();
  expect(result.current.identity).toBeNull();
  // The read left none behind: this is the one that asks again while on screen.
  expect(vi.getTimerCount()).toBe(1);
});
it('clears pagehide content and rechecks before showing a restored page', async () => {
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  await act(async () => window.dispatchEvent(new Event('pagehide')));
  expect(result.current.identity).toBeNull();
  fetcher.mockResolvedValueOnce(Response.json(identity('synthetic-other-session')));
  await act(async () => window.dispatchEvent(new Event('pageshow')));
  await flush();
  expect(result.current.identity?.identityKey).toBe('synthetic-other-session');
});
it('the first pageshow does not ask again and cancel the first request', async () => {
  renderHook(usePlatformIdentityV1);
  await act(async () => window.dispatchEvent(new Event('pageshow')));
  await flush();
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0]![1]?.signal?.aborted).toBe(false);
});
it('ignores an obsolete initial response during StrictMode replay', async () => {
  let resolve!: (response: Response) => void;
  fetcher.mockReturnValueOnce(
    new Promise<Response>((done) => {
      resolve = done;
    }),
  );
  const { result, unmount } = renderHook(usePlatformIdentityV1, { wrapper: StrictMode });
  await flush();
  expect(result.current.identity?.authenticated).toBe(true);
  expect(fetcher.mock.calls[0]![1]?.signal?.aborted).toBe(true);
  await act(async () => resolve(Response.json({ authenticated: false })));
  await flush();
  expect(result.current.identity?.authenticated).toBe(true);
  unmount();
  await flush();
  expect(vi.getTimerCount()).toBe(0);
});
it('keeps the Centro on screen past the old end once the session was made longer', async () => {
  let end = now + 8 * 3_600_000;
  // The server takes a moment to answer, as over the network.
  fetcher.mockImplementation(async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return Response.json(identity('synthetic-session', end));
  });
  const seen: (string | null)[] = [];
  renderHook(() => {
    const value = usePlatformIdentityV1();
    seen.push(value.identity?.expiresAt ?? null);
    return value;
  });
  await advance(500);
  // "Aplicar duração" with 30 dias, and the screen left in front for hours (no focus to recheck).
  end = now + 720 * 3_600_000;
  seen.length = 0;
  // Just past the old end, then the time the server takes to answer.
  await advance(8 * 3_600_000 - 500 + 50);
  await flush();
  await advance(1_000);
  await flush();
  expect(seen).not.toContain(null);
  expect(seen.at(-1)).toBe(new Date(end).toISOString());
});
it('asks again a little before the end, and ends the Centro when the server says it is over', async () => {
  fetcher.mockImplementation(async () =>
    Response.json(identity('synthetic-session', now + 120_000)),
  );
  const { result } = renderHook(usePlatformIdentityV1);
  await flush();
  fetcher.mockImplementation(async () => Response.json({ authenticated: false }));
  await advance(100_000);
  await flush();
  // Asked a little before the end: the server said the session is over.
  expect(result.current.identity).toEqual({ authenticated: false });
});
