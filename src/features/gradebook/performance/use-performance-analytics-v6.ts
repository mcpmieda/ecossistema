import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  PerformanceAnalyticsV6,
  PerformanceAnalyticsRequestV6,
} from '../../../../shared/gradebook-contracts/performance/performance-analytics-v6';
import type {
  PerformanceFailureV2,
  PerformancePeriodV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { LIVE_HEAVY_READ_INTERVAL_V1 } from '../../../shared/live-data/live-refresh-v1';
import { createOperationalWorkspaceRequestGate } from '../operational-workspace/operational-workspace-request-gate';
import { requestPerformanceAnalyticsV6 } from './performance-analytics-client-v6';
import { ANALYTICS_V1, forgetPerformanceV1, readThroughV1 } from './performance-memory-v1';

export function usePerformanceAnalyticsV6(
  classId: number | null,
  period: PerformancePeriodV2,
  enabled: boolean,
) {
  const shared = useGradebookYear(),
    year = shared?.year ?? null,
    epoch = shared?.epoch ?? 0;
  const clearAuthorization = shared?.clearAuthorization;
  const [gate] = useState(createOperationalWorkspaceRequestGate);
  const request = useMemo<PerformanceAnalyticsRequestV6 | null>(
    () =>
      year === null || classId === null
        ? null
        : {
            transportVersion: 6,
            operation: 'analytics',
            year,
            classId,
            period,
            includeLearning: true,
            includeStudentDimensions: true,
          },
    [year, classId, period],
  );
  const key = JSON.stringify([epoch, request]);
  // The reading of this class and term in the page's memory, when it was read before.
  const memoryKey = JSON.stringify(request);
  const previousScope = useRef<{ key: string; enabled: boolean; hasRequest: boolean } | null>(null);
  const [snapshot, setSnapshot] = useState<{ key: string; data: PerformanceAnalyticsV6 } | null>(
    null,
  );
  const [status, setStatus] = useState<{
    key: string;
    busy: boolean;
    failure: PerformanceFailureV2 | null;
  }>({ key: '', busy: false, failure: null });
  /** A reading in the page's memory is on screen at once, and read again only if the data changed
   * since it was kept, with nothing on screen saying so. */
  const refresh = useCallback(async () => {
    if (!request || !enabled) return;
    const ticket = gate.begin(key);
    if (!ticket) return;
    const kept = ANALYTICS_V1.get(memoryKey);
    if (kept) setSnapshot({ key, data: kept });
    setStatus({ key, busy: !kept, failure: null });
    try {
      const result = await readThroughV1(
        ANALYTICS_V1,
        { year: request.year, key: memoryKey, remembered: kept !== undefined },
        () => ticket.isCurrent(),
        () => requestPerformanceAnalyticsV6(request, ticket.signal),
      );
      if (result === 'dropped') return;
      if (result === 'current') return true;
      if (result.state === 'ready') {
        setSnapshot({ key, data: result });
        return true;
      }
      if (result.state === 'not-authorized') {
        forgetPerformanceV1();
        clearAuthorization?.();
      }
      // What the memory showed goes with a reading the server no longer gives; a server only
      // unavailable leaves it on screen.
      if (result.state === 'not-authorized' || (kept && result.state !== 'unavailable'))
        setSnapshot(null);
      setStatus({ key, busy: false, failure: result.state });
      return false;
    } catch {
      if (ticket.isCurrent()) {
        setStatus({ key, busy: false, failure: 'unavailable' });
        return false;
      }
    } finally {
      if (ticket.isCurrent()) setStatus((previous) => ({ ...previous, busy: false }));
      ticket.complete();
    }
  }, [request, enabled, gate, key, memoryKey, clearAuthorization]);
  // A reading cancelled is a reading still to make: the scope is forgotten with it, so a mount
  // again (the development mode mounts twice) reads again instead of waiting for the clock.
  useEffect(
    () => () => {
      gate.invalidate();
      previousScope.current = null;
    },
    [gate, key],
  );
  useEffect(() => {
    const previous = previousScope.current;
    previousScope.current = { key, enabled, hasRequest: request !== null };
    if (!enabled || !request || previous?.key === key) return;
    // A retained reader resumes through the shared clock, preserving its failure cooldown.
    // Fresh mounts and context changes while visible still load immediately.
    if (previous && !previous.enabled && previous.hasRequest) return;
    void refresh();
  }, [refresh, enabled, key, request]);
  useLiveRefreshV1(refresh, {
    intervalMs: LIVE_HEAVY_READ_INTERVAL_V1,
    enabled: request !== null,
    active: enabled,
    canRefresh: () => (status.key !== key || !status.busy) && status.failure !== 'not-authorized',
  });
  // What the memory has of this class and term is on screen from the first drawing, before its
  // check starts: no placeholder for a frame.
  const remembered = request ? ANALYTICS_V1.get(memoryKey) : undefined;
  const reading = status.key === key ? status.busy : !remembered;
  const busy = enabled && request !== null && reading;
  const current = request && snapshot?.key === key ? snapshot.data : (remembered ?? null);
  // Another class or trimester of the year: the last reading stays on screen while its own is read,
  // and goes if that read fails.
  const held =
    !current && busy && snapshot?.data.context.year === year ? (snapshot?.data ?? null) : null;
  return {
    data: current ?? held,
    held: held !== null,
    busy,
    failure: status.key === key ? status.failure : null,
  };
}
