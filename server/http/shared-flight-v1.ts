/**
 * Joins a read already started by another request of this isolate, but never waits on it for longer
 * than `maxWaitMs`. In Workers and Pages Functions the I/O belongs to the request that started it:
 * when that request is cancelled (the browser gave up on it), the read either never settles in the
 * others or fails there with "A hanging Promise was canceled". In both cases the caller makes its
 * own read instead: the Centro asks /api/me twice on opening, and the second answer used to be that
 * error (503, "Não foi possível verificar seu acesso") on a cold instance.
 */
export async function joinFlightV1<T>(
  flight: Promise<T>,
  maxWaitMs: number,
  ownRead: () => Promise<T>,
): Promise<T> {
  const stale = Symbol('stale-flight');
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      flight.catch(() => stale),
      new Promise<typeof stale>((resolve) => {
        timer = setTimeout(() => resolve(stale), Math.max(0, maxWaitMs));
      }),
    ]);
    return result === stale ? ownRead() : (result as T);
  } finally {
    clearTimeout(timer);
  }
}

/** What a finished read leaves for the next requests: the answer, and until when it holds. */
export type SettledReadV1<T> = { readonly value: T; readonly until: number };
type SharedEntryV1<T> = {
  readonly value: Promise<T>;
  readonly until: number;
  readonly startedAt?: number;
};

/**
 * One read per key for the requests of this isolate: an answer is kept until its `until`, and a read
 * in flight is joined for at most `pendingMs` (joinFlightV1). A value `set` or a key forgotten while
 * a read runs is never overwritten by that read.
 */
export function createSharedReadCacheV1<T>(pendingMs: number, limit = 1000) {
  const entries = new Map<string, SharedEntryV1<T>>();
  const remember = (key: string, entry: SharedEntryV1<T>) => {
    if (entries.size >= limit && !entries.has(key)) entries.clear();
    entries.set(key, entry);
  };
  /** The kept answer, while it holds. */
  const kept = (key: string, now: number): Promise<T> | undefined => {
    const entry = entries.get(key);
    return entry && entry.startedAt === undefined && entry.until > now ? entry.value : undefined;
  };
  /** `settle` turns the read's value, or its failure, into the answer and how long it is kept. */
  const read = (
    key: string,
    now: number,
    load: () => Promise<T>,
    settle: (outcome: { value: T } | { error: unknown }) => SettledReadV1<T>,
  ): Promise<T> => {
    const answer = kept(key, now);
    if (answer) return answer;
    const pending = entries.get(key)?.startedAt;
    if (pending !== undefined && now - pending < pendingMs)
      return joinFlightV1(entries.get(key)!.value, pendingMs - (now - pending), () =>
        load().catch((error: unknown) => settle({ error }).value),
      );
    const keep = (settled: SettledReadV1<T>) => {
      if (entries.get(key)?.value === flight)
        remember(key, { value: Promise.resolve(settled.value), until: settled.until });
      return settled.value;
    };
    const flight: Promise<T> = load().then(
      (value) => keep(settle({ value })),
      (error: unknown) => keep(settle({ error })),
    );
    remember(key, { value: flight, until: now + pendingMs, startedAt: now });
    return flight;
  };
  return {
    kept,
    read,
    clear: () => entries.clear(),
    forget: (key: string) => {
      entries.delete(key);
    },
    set: (key: string, value: T, until: number) =>
      remember(key, { value: Promise.resolve(value), until }),
  };
}
