import { healthDeadlineV1, readHealthJsonV1 } from '../../shared/health-io-v1';
import {
  isSystemHealthSnapshotV1,
  type SystemHealthSnapshotV1,
} from '../../shared/system-health-v1';

type HealthMonitorStateV1 = {
  snapshot: SystemHealthSnapshotV1 | null;
  loading: boolean;
  paused: boolean;
  error: 'unavailable' | 'denied' | null;
};
type OptionsV1 = { fetcher?: typeof fetch; now?: () => number; onDenied?: () => void };

/** A 401/403 of a monitoring route. */
export class HealthAccessErrorV1 extends Error {}

/**
 * The one read of a monitoring route: JSON POST, same origin, no cache and no redirect; the body is
 * cancelled on failure, 401/403 is a denial, and the answer is size-limited and validated.
 */
export async function postHealthV1<T>(
  route: string,
  body: unknown,
  validate: (value: unknown) => value is T,
  signal: AbortSignal,
  bytes?: number,
  fetcher: typeof fetch = fetch,
): Promise<T> {
  const response = await fetcher(route, {
    method: 'POST',
    body: JSON.stringify(body),
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    signal,
  });
  if (!response.ok) {
    void response.body?.cancel().catch(() => undefined);
    if (response.status === 401 || response.status === 403) throw new HealthAccessErrorV1();
    throw new Error('health-unavailable');
  }
  const value = await readHealthJsonV1(response, signal, bytes);
  if (!validate(value)) throw new Error('health-contract');
  return value;
}

/**
 * One reader per monitoring workspace: it reads when Saúde opens, on Atualizar and on F5, never on a
 * clock. No storage or data survives stop().
 */
export function createHealthMonitorV1(options: OptionsV1 = {}) {
  const fetcher = options.fetcher ?? fetch;
  const now = options.now ?? Date.now;
  let state: HealthMonitorStateV1 = { snapshot: null, loading: false, paused: false, error: null };
  const listeners = new Set<() => void>();
  let running = false;
  let available = true;
  let generation = 0;
  let active: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastStarted = -Infinity;
  const publish = (change: Partial<HealthMonitorStateV1>) => {
    state = { ...state, ...change };
    listeners.forEach((listener) => listener());
  };
  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  const cancel = () => {
    generation++;
    active?.abort();
    active = undefined;
    clearTimer();
  };
  const schedule = (delay: number) => {
    clearTimer();
    if (running && available && state.error !== 'denied')
      timer = setTimeout(() => {
        void refresh();
      }, delay);
  };
  async function refresh(): Promise<void> {
    if (!running || !available || active || state.error === 'denied') return;
    const since = now() - lastStarted;
    if (since >= 0 && since < 5_000) {
      schedule(5_000 - since);
      return;
    }
    clearTimer();
    lastStarted = now();
    const token = ++generation;
    const controller = new AbortController();
    active = controller;
    publish({ loading: true });
    try {
      const snapshot = await healthDeadlineV1(
        (signal) =>
          postHealthV1(
            '/api/platform/system-health',
            { keys: true },
            isSystemHealthSnapshotV1,
            signal,
            undefined,
            fetcher,
          ),
        12_000,
        controller.signal,
      );
      if (!running || token !== generation) return;
      publish({ snapshot, error: null });
    } catch (error) {
      if (!running || token !== generation || controller.signal.aborted) return;
      if (error instanceof HealthAccessErrorV1) {
        publish({ snapshot: null, error: 'denied' });
        options.onDenied?.();
      } else publish({ error: 'unavailable' });
    } finally {
      if (running && token === generation) {
        active = undefined;
        publish({ loading: false });
      }
    }
  }
  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    refresh,
    start: () => {
      if (!running) {
        running = true;
        void refresh();
      }
    },
    stop: () => {
      running = false;
      cancel();
      lastStarted = -Infinity;
      publish({ snapshot: null, loading: false, error: null });
    },
    setAvailable: (value: boolean) => {
      if (value === available) return;
      available = value;
      if (!value) {
        cancel();
        publish({ paused: true, loading: false });
      } else {
        publish({ paused: false });
        if (running && state.snapshot === null) void refresh();
      }
    },
  };
}
