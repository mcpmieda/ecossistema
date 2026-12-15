/*
 * Readings kept in the page's memory while it stays open: asked for again, one is there at once,
 * and whoever asks for it meanwhile waits for the same reading. Memory only, never the browser's
 * storage: what is kept goes with the page, or when its owner forgets it (access lost).
 */
/** Every reading of every memory in the order it was asked for, so a reading kept inside a fuller
 * one (another memory's) is weighed against the readings of its own memory. */
let readingsV1 = 0;
const TURNS_V1 = new WeakMap<object, number>();
/** When the reading that brought this response was asked for. */
export const readingTurnV1 = (response: object): number | undefined => TURNS_V1.get(response);

export function createKeptReadsV1<Response, Kept>(keep: (response: Response) => Kept | null) {
  const kept = new Map<string, Kept>();
  const asked = new Map<string, Promise<Response>>();
  /** The reading each key's kept value came from: one asked for before it never replaces it. */
  const order = new Map<string, number>();
  let forgotten = 0;
  const listeners = new Set<() => void>();
  let version = 0;
  const changed = () => {
    version += 1;
    for (const listener of listeners) listener();
  };
  return {
    get: (key: string): Kept | undefined => kept.get(key),
    /** Keeps a reading that came another way (inside a fuller one, asked for at `turn`): one of
     * this memory asked for after it is not replaced, and one asked for before it never replaces
     * it. */
    set(key: string, value: Kept, turn?: number): void {
      if (turn !== undefined) {
        if (turn <= (order.get(key) ?? 0)) return;
        order.set(key, turn);
      }
      kept.set(key, value);
      changed();
    },
    /** The reading of the key on its way, or a new one; `again` asks for one of its own, from now.
     * What it brings is kept, unless a reading asked for after it already was, or the memory was
     * forgotten meanwhile. */
    read(key: string, load: () => Promise<Response>, again = false): Promise<Response> {
      const pending = again ? undefined : asked.get(key);
      if (pending) return pending;
      const turn = ++readingsV1;
      const since = forgotten;
      const reading = load()
        .then((response) => {
          if (typeof response === 'object' && response !== null) TURNS_V1.set(response, turn);
          const value = keep(response);
          if (value !== null && since === forgotten && turn > (order.get(key) ?? 0)) {
            kept.set(key, value);
            order.set(key, turn);
            changed();
          }
          return response;
        })
        .finally(() => {
          if (asked.get(key) === reading) asked.delete(key);
        });
      asked.set(key, reading);
      return reading;
    },
    /** Nothing kept any more; a reading on its way is not kept when it arrives. */
    forget(): void {
      forgotten += 1;
      kept.clear();
      asked.clear();
      order.clear();
      changed();
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** Grows at each change of what is kept. */
    version: (): number => version,
  };
}

/** Runs `read` for each item, `together` at a time, until all are done or `stopped` says so. */
export async function readTogetherV1<T>(
  items: readonly T[],
  together: number,
  read: (item: T) => Promise<unknown>,
  stopped: () => boolean = () => false,
): Promise<void> {
  const queue = [...items];
  const next = async (): Promise<void> => {
    const item = queue.shift();
    if (item === undefined || stopped()) return;
    await read(item);
    return next();
  };
  await Promise.all(Array.from({ length: Math.min(together, queue.length) }, next));
}
