// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSharedReadCacheV1, joinFlightV1 } from '../server/http/shared-flight-v1';
import { createSystemHealthCacheV1 } from '../server/platform/system-health-source-v1';

afterEach(() => {
  vi.useRealTimers();
});

describe('reads shared between requests never wait forever (issue #1450, finding 2)', () => {
  it('a read in flight is joined while it answers in time', async () => {
    const own = vi.fn(async () => 'own');
    await expect(joinFlightV1(Promise.resolve('shared'), 1000, own)).resolves.toBe('shared');
    expect(own).not.toHaveBeenCalled();
  });

  it('past the wait, the caller reads on its own', async () => {
    vi.useFakeTimers();
    const own = vi.fn(async () => 'own');
    const joined = joinFlightV1(new Promise<string>(() => undefined), 500, own);
    await vi.advanceTimersByTimeAsync(501);
    await expect(joined).resolves.toBe('own');
    expect(own).toHaveBeenCalledTimes(1);
  });

  it('a read cancelled with the request that started it is read again, not answered with its error', async () => {
    // The browser cancels the first /api/me; the runtime fails the read for the request that joined it.
    const own = vi.fn(async () => 'own');
    const cancelled = Promise.reject(new Error('A hanging Promise was canceled.'));
    await expect(joinFlightV1(cancelled, 4000, own)).resolves.toBe('own');
    expect(own).toHaveBeenCalledTimes(1);
    const cache = createSharedReadCacheV1<string>(4000);
    let fail: (error: Error) => void = () => undefined;
    const settle = (outcome: { value: string } | { error: unknown }) => {
      if ('error' in outcome) throw outcome.error;
      return { value: outcome.value, until: 10_000 };
    };
    const first = cache.read(
      'k',
      0,
      () => new Promise<string>((_, reject) => (fail = reject)),
      settle,
    );
    const second = cache.read('k', 10, async () => 'again', settle);
    fail(new Error('A hanging Promise was canceled.'));
    await expect(first).rejects.toThrow('hanging');
    await expect(second).resolves.toBe('again');
  });

  it('a shared read is asked once, kept until its time, and never overwrites a local change', async () => {
    const cache = createSharedReadCacheV1<string>(4000);
    const settle = (outcome: { value: string } | { error: unknown }) => ({
      value: 'value' in outcome ? outcome.value : 'failed',
      until: 'value' in outcome ? 10_000 : 0,
    });
    let release: (value: string) => void = () => undefined;
    const load = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          release = resolve;
        }),
    );
    const first = cache.read('key', 0, load, settle);
    const second = cache.read('key', 10, load, settle);
    release('read');
    await expect(Promise.all([first, second])).resolves.toEqual(['read', 'read']);
    expect(load).toHaveBeenCalledOnce();
    await expect(cache.kept('key', 9_999)).resolves.toBe('read');
    expect(cache.kept('key', 10_000)).toBeUndefined();
    // A value stored while a read runs stays.
    const running = cache.read('key', 10_000, load, settle);
    cache.set('key', 'local', 50_000);
    release('stale');
    await expect(running).resolves.toBe('stale');
    await expect(cache.kept('key', 20_000)).resolves.toBe('local');
    // A failure is answered and kept as `settle` says.
    cache.forget('key');
    await expect(
      cache.read('key', 20_000, () => Promise.reject(new Error('down')), settle),
    ).resolves.toBe('failed');
  });

  it('the system health cache does not stay stuck on a read that never answers', async () => {
    vi.useFakeTimers();
    let clock = 0;
    const cache = createSystemHealthCacheV1(() => clock);
    const snapshot = { schemaVersion: 1 } as never;
    void cache(() => new Promise(() => undefined));
    clock = 16_000;
    await expect(cache(async () => snapshot)).resolves.toBe(snapshot);
  });
});
