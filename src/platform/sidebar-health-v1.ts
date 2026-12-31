import { useEffect, useRef, useState } from 'react';
import { healthDeadlineV1 } from '../../shared/health-io-v1';
import {
  isSystemHealthSnapshotV1,
  systemHealthStateV1,
  type HealthStateV1,
} from '../../shared/system-health-v1';
import { postHealthV1 } from './system-health-controller-v1';

const SIDE_READ_EVERY_MS_V1 = 5 * 60_000;
const SIDE_FIRST_READ_MS_V1 = 3_000;

/**
 * A read of the side column: after the page has its own data (3 s on opening), every five minutes
 * while the window is visible and, with a `visit`, again on moving between areas once `visitGapMs`
 * has passed. Only a read that ended counts: one cut short by a move is read again at once. Both
 * callbacks must be stable (another `read` is another count: it starts over); `publish(null)` when
 * disabled, on failure or with no answer.
 */
export function useSideColumnReaderV1<T>(
  read: (signal: AbortSignal) => Promise<T | null>,
  publish: (value: T | null) => void,
  {
    enabled,
    visit = '',
    visitGapMs = SIDE_READ_EVERY_MS_V1,
  }: { enabled: boolean; visit?: string; visitGapMs?: number },
): void {
  const last = useRef({ read, at: -Infinity });
  useEffect(() => {
    if (last.current.read !== read) {
      last.current = { read, at: -Infinity };
      publish(null);
    }
    if (!enabled) {
      publish(null);
      return;
    }
    let stopped = false;
    let active: AbortController | undefined;
    const run = async (gap: number) => {
      if (
        stopped ||
        active ||
        document.visibilityState === 'hidden' ||
        Date.now() - last.current.at < gap
      )
        return;
      const controller = new AbortController();
      active = controller;
      try {
        const value = await read(controller.signal);
        if (stopped) return;
        last.current.at = Date.now();
        publish(value);
      } catch {
        if (stopped) return;
        last.current.at = Date.now();
        publish(null);
      } finally {
        if (active === controller) active = undefined;
      }
    };
    const timer = setInterval(() => {
      void run(SIDE_READ_EVERY_MS_V1);
    }, SIDE_READ_EVERY_MS_V1);
    const visible = () => {
      void run(SIDE_READ_EVERY_MS_V1);
    };
    document.addEventListener('visibilitychange', visible);
    // After the page itself has its data: the side column never competes with the first open.
    const first = setTimeout(
      () => {
        void run(visitGapMs);
      },
      last.current.at === -Infinity ? SIDE_FIRST_READ_MS_V1 : 0,
    );
    return () => {
      stopped = true;
      active?.abort();
      clearInterval(timer);
      clearTimeout(first);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [enabled, visit, visitGapMs, read, publish]);
}

const readHealthStateV1 = async (signal: AbortSignal) =>
  systemHealthStateV1(
    await healthDeadlineV1(
      (deadline) =>
        postHealthV1(
          '/api/platform/system-health',
          { keys: true },
          isSystemHealthSnapshotV1,
          deadline,
        ),
      12_000,
      signal,
    ),
    Date.now(),
  );

/** The overall state of Saúde do Sistema for its dot in the side column: the same read and rule as
 * the page, only while the window is visible and at most every five minutes. Nothing is kept. */
export function useSidebarHealthV1(enabled: boolean): HealthStateV1 | null {
  const [state, setState] = useState<HealthStateV1 | null>(null);
  useSideColumnReaderV1(readHealthStateV1, setState, { enabled });
  return state;
}
