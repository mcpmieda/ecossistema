import type {
  PerformanceAnalysisV3,
  PerformanceLensV3,
} from '../../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import {
  dashboardAnalysisV5,
  type PerformanceDashboardV5,
} from '../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import { requestPerformanceDashboardV5 } from './performance-dashboard-client-v5';
import { startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { PERFORMANCE_LENSES_V3 } from '../../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import { readSessionViewV1, writeSessionViewV1 } from '../../../shared/ui/session-view-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import type {
  PerformanceRequestV2,
  PerformanceReadyV2,
  PerformanceMatrixV2,
  PerformanceFailureV2,
  PerformancePeriodV2,
  PerformanceModeV2,
  PerformanceStatusV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { LIVE_HEAVY_READ_INTERVAL_V1 } from '../../../shared/live-data/live-refresh-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { createOperationalWorkspaceRequestGate } from '../operational-workspace/operational-workspace-request-gate';
import { requestRelationalPerformanceV2 } from './relational-performance-client-v2';
import { readGradesStampV1 } from '../records/student-records-read-v1';
import {
  DASHBOARDS_V1,
  DETAILS_V1,
  askStampAgainV1,
  forgetPerformanceV1,
  readThroughV1,
} from './performance-memory-v1';

type Filters = {
  classId: number | null;
  period: PerformancePeriodV2;
  mode: PerformanceModeV2;
  statuses: PerformanceStatusV2[];
  lens: PerformanceLensV3;
  offerId: number | null;
};
type Detail = Extract<PerformanceReadyV2, { operation: 'student-detail' | 'cell-detail' }>;
/** Filters kept for the tab so a reload returns to the same reading; ids and choices only. */
const storedFiltersV2 = z.object({
  classId: z.number().int().positive().nullable(),
  period: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal('annual')]),
  mode: z.enum(['regular', 'recovery']),
  statuses: z.array(z.number().int().min(1).max(7).nullable()).min(1).max(8),
  lens: z.enum(PERFORMANCE_LENSES_V3),
  offerId: z.number().int().positive().nullable(),
});
/** The reading always brings every situation; which ones are listed is chosen on screen. */
const EVERY_STATUS_V2: PerformanceStatusV2[] = [null, 1, 2, 3, 4, 5, 7];
const filtersKeyV2 = (year: number) => `gradebook-performance-filters:${year}`;
const parseFiltersV2 = (value: unknown) => {
  const parsed = storedFiltersV2.safeParse(value);
  return parsed.success ? (parsed.data as Filters) : null;
};
const readStoredFiltersV2 = (year: number) => readSessionViewV1(filtersKeyV2(year), parseFiltersV2);
/** Whether the detail read is the step asked for: the same student, and the same component or
 * the whole year. */
function showsStepV2(detail: Detail, step: { studentId: number; offerId?: number }) {
  if (detail.operation === 'student-detail')
    return step.offerId === undefined && detail.row.student.id === step.studentId;
  return detail.student.id === step.studentId && detail.offer.id === step.offerId;
}
type DetailTargetV2 = { studentId: number; offerId?: number; mode: PerformanceModeV2 };
/** Whether the reading that arrives is still the one wanted. A second tap on the same mark asks
 * for the same reading again: the one already on its way answers it. */
function sameTargetV2(wanted: DetailTargetV2 | null, read: DetailTargetV2) {
  return (
    wanted?.studentId === read.studentId &&
    wanted.offerId === read.offerId &&
    wanted.mode === read.mode
  );
}
/** The reading of the class, term, mode and lens chosen (`scope` names it; `request` is what is
 * sent); null while there is none to make. */
function dashboardRequestV5(year: number | null, selected: Filters) {
  if (year === null || selected.classId === null) return null;
  if (selected.lens === 'assessments' && selected.offerId === null) return null;
  const scope = {
    transportVersion: 5,
    operation: 'dashboard',
    year,
    classId: selected.classId,
    period: selected.period,
    mode: selected.mode,
    statuses: EVERY_STATUS_V2,
    lens: selected.lens,
    offerId: selected.offerId,
    provisional: true,
    noShowPending: true,
    previousCouncil: true,
    councilTotal: true,
    recovered: true,
  } as const;
  // The arrows need the previous trimester (of the 2nd or the 3rd); the server sends it in the
  // same read.
  const includePrevious =
    (scope.period === 2 || scope.period === 3) && scope.lens !== 'assessments';
  return { scope, request: includePrevious ? { ...scope, includePrevious } : scope };
}

/** The analysis of a reading, made once for each: the same reading shown again changes nothing. */
const ANALYSES_V5 = new WeakMap<PerformanceDashboardV5, ReturnType<typeof dashboardAnalysisV5>>();
function analysisOfV5(response: PerformanceDashboardV5) {
  let analysis = ANALYSES_V5.get(response);
  if (!analysis) {
    analysis = dashboardAnalysisV5(response);
    ANALYSES_V5.set(response, analysis);
  }
  return analysis;
}

export function useRelationalPerformanceV2(dashboardEnabled = true, isActive = true) {
  const shared = useGradebookYear();
  const year = shared?.year ?? null;
  const clearAuthorization = shared?.clearAuthorization;
  const [gates] = useState(() => ({
    classes: createOperationalWorkspaceRequestGate(),
    matrix: createOperationalWorkspaceRequestGate(),
    detail: createOperationalWorkspaceRequestGate(),
  }));
  const [classes, setClasses] = useState<Extract<
    PerformanceReadyV2,
    { operation: 'classes' }
  > | null>(null);
  const [filters, setFilters] = useState<Filters>(
    () =>
      (year === null ? null : readStoredFiltersV2(year)) ?? {
        classId: null,
        period: 1,
        mode: 'regular',
        statuses: [null, 7],
        lens: 'result',
        offerId: null,
      },
  );
  // A restored class still has to exist in what the server lists, and its reading is asked
  // for once the classes are in.
  const restoring = useRef(filters.classId !== null);
  const [matrix, setMatrix] = useState<PerformanceMatrixV2 | null>(null);
  const [analysis, setAnalysis] = useState<PerformanceAnalysisV3 | null>(null);
  const [dashboard, setDashboard] = useState<PerformanceDashboardV5 | null>(null);
  // The same reading of the trimester before, for the arrows of the component chart.
  const [previousDashboard, setPreviousDashboard] = useState<PerformanceDashboardV5 | null>(null);
  const [offers, setOffers] = useState<PerformanceMatrixV2['offers']>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  // The step asked for in the open panel: until it arrives, the one before stays as placeholders.
  const [detailFor, setDetailFor] = useState<{ studentId: number; offerId?: number } | null>(null);
  const detailTarget = useRef<DetailTargetV2 | null>(null);
  const [failure, setFailure] = useState<PerformanceFailureV2 | null>(null);
  const [detailFailure, setDetailFailure] = useState<PerformanceFailureV2 | null>(null);
  const [busy, setBusy] = useState({ classes: year !== null, matrix: false, detail: false });
  // The reading on screen is still the class or trimester chosen before, until its own arrives.
  const [held, setHeld] = useState(false);
  useEffect(() => () => Object.values(gates).forEach((gate) => gate.invalidate()), [gates]);
  useEffect(() => {
    if (year === null) return;
    void loadClasses();
    // The stamp the readings are kept with, known before the first of them is asked for.
    void readGradesStampV1(year);
    return () => gates.classes.invalidate();
    // Once per mounted year: the page is remounted when the year changes.
  }, [year, gates]);
  function closeDetail() {
    detailTarget.current = null;
    gates.detail.invalidate();
    setDetail(null);
    setDetailFor(null);
    setDetailOpen(false);
    setDetailFailure(null);
    setBusy((value) => ({ ...value, detail: false }));
  }
  function clearReading() {
    setMatrix(null);
    setAnalysis(null);
    setDashboard(null);
    setPreviousDashboard(null);
    setHeld(false);
  }
  function loseAccess() {
    forgetPerformanceV1();
    clearAuthorization?.();
    Object.values(gates).forEach((gate) => gate.invalidate());
    setClasses(null);
    clearReading();
    setOffers([]);
    closeDetail();
    setBusy({ classes: false, matrix: false, detail: false });
  }
  async function readClassesPage(
    request: PerformanceRequestV2,
    apply: (value: PerformanceReadyV2) => void,
  ) {
    const ticket = gates.classes.begin(JSON.stringify(request));
    if (!ticket) return;
    setFailure(null);
    setBusy((value) => ({ ...value, classes: true }));
    try {
      const response = await requestRelationalPerformanceV2(request, ticket.signal);
      if (!ticket.isCurrent()) return;
      if (response.state === 'not-authorized') loseAccess();
      if (response.state !== 'ready') {
        setFailure(response.state);
        return false;
      }
      apply(response);
      return true;
    } catch {
      if (ticket.isCurrent()) {
        setFailure('unavailable');
        return false;
      }
    } finally {
      if (ticket.isCurrent()) setBusy((value) => ({ ...value, classes: false }));
      ticket.complete();
    }
  }
  async function loadClasses(offset = 0) {
    if (year === null) return;
    await readClassesPage(
      { transportVersion: 2, operation: 'classes', year, offset, limit: 100 },
      (value) => {
        if (value.operation !== 'classes') return;
        setClasses((old) =>
          offset === 0 || !old
            ? value
            : {
                ...value,
                classes: [
                  ...new Map(
                    [...old.classes, ...value.classes].map((item) => [item.id, item]),
                  ).values(),
                ],
              },
        );
      },
    );
  }
  /** A reading on screen, as a transition: what the person does meanwhile is answered first. */
  function show(response: PerformanceDashboardV5) {
    const current = analysisOfV5(response);
    startTransition(() => {
      setDashboard(response);
      setPreviousDashboard(response.previous ?? null);
      setMatrix(current.matrix);
      setAnalysis(current);
      setOffers(current.matrix.offers);
      setHeld(false);
    });
  }
  /**
   * `replacing`: what is on screen belongs to another class or trimester and goes if this fails.
   * A reading in the page's memory is on screen at once, and read again only if the data changed
   * since it was kept, with nothing on screen saying so.
   */
  async function loadDashboard(selected: Filters, replacing = false): Promise<boolean | undefined> {
    const asked = dashboardRequestV5(year, selected);
    if (!asked) return;
    const ticket = gates.matrix.begin(JSON.stringify(asked.scope));
    if (!ticket) return;
    const { request } = asked;
    const key = JSON.stringify(request);
    const kept = DASHBOARDS_V1.get(key);
    setFailure(null);
    if (kept) show(kept);
    else setBusy((value) => ({ ...value, matrix: true }));
    const fail = (state: PerformanceFailureV2) => {
      // What the memory showed goes too, unless the server was only unavailable.
      if (replacing && (!kept || state !== 'unavailable')) clearReading();
      setFailure(state);
      return false;
    };
    try {
      const response = await readThroughV1(
        DASHBOARDS_V1,
        { year: request.year, key, remembered: kept !== undefined },
        () => ticket.isCurrent(),
        () => requestPerformanceDashboardV5(request, ticket.signal),
      );
      if (response === 'dropped') return;
      if (response === 'current') return true;
      if (response.state === 'not-authorized') loseAccess();
      if (response.state !== 'ready') return fail(response.state);
      show(response);
      return true;
    } catch {
      if (ticket.isCurrent()) return fail('unavailable');
    } finally {
      if (ticket.isCurrent()) setBusy((value) => ({ ...value, matrix: false }));
      ticket.complete();
    }
  }
  /** The detail asked for goes on screen when it is the one still wanted, and the panel opens
   * whole: with its reading, or with why it could not be read. */
  function showDetail(target: DetailTargetV2, value: PerformanceReadyV2 | null) {
    if (!sameTargetV2(detailTarget.current, target)) return;
    if (value?.operation === 'student-detail' || value?.operation === 'cell-detail')
      setDetail(value);
    setDetailOpen(true);
  }
  /**
   * A detail seen before is on screen at once, from the page's memory, and read again only if the
   * data changed since it was kept, with nothing on screen saying so.
   */
  async function readDetail(target: DetailTargetV2): Promise<boolean | undefined> {
    if (year === null || filters.classId === null) return;
    const scope = {
      transportVersion: 2,
      year,
      classId: filters.classId,
      period: filters.period,
      mode: target.mode,
      studentId: target.studentId,
    } as const;
    const request: PerformanceRequestV2 =
      target.offerId === undefined
        ? // The whole year of the student: its row brings each component's total of the year,
          // and each component its recovery.
          {
            ...scope,
            period: 'annual',
            mode: 'regular',
            operation: 'student-detail',
            recovery: true,
            provisional: true,
            noShowPending: true,
            previousCouncil: true,
            councilTotal: true,
          }
        : {
            ...scope,
            operation: 'cell-detail',
            offerId: target.offerId,
            wholeYear: true,
            yearTotals: true,
            noShowPending: true,
          };
    const key = JSON.stringify(request);
    const kept = DETAILS_V1.get(key);
    if (kept) showDetail(target, kept);
    const ticket = gates.detail.begin(key);
    if (!ticket) return;
    setDetailFailure(null);
    if (!kept) setBusy((value) => ({ ...value, detail: true }));
    const failed = (state: PerformanceFailureV2) => {
      setDetailFailure(state);
      showDetail(target, null);
      return false;
    };
    try {
      const response = await readThroughV1(
        DETAILS_V1,
        { year, key, remembered: kept !== undefined },
        () => ticket.isCurrent(),
        () => requestRelationalPerformanceV2(request, ticket.signal),
      );
      if (response === 'dropped') return;
      if (response === 'current') return true;
      if (response.state === 'not-authorized') loseAccess();
      if (response.state !== 'ready') return failed(response.state);
      showDetail(target, response);
      return true;
    } catch {
      if (ticket.isCurrent()) return failed('unavailable');
    } finally {
      if (ticket.isCurrent()) setBusy((value) => ({ ...value, detail: false }));
      ticket.complete();
    }
  }
  async function refresh(forceDashboard = false) {
    if (year !== null) askStampAgainV1(year);
    if (busy.matrix || failure === 'not-authorized') return;
    const target = detailTarget.current;
    if (!dashboardEnabled && !forceDashboard) {
      if (target) return readDetail(target);
      return;
    }
    const refreshed = await loadDashboard(filters);
    if (refreshed !== true) return refreshed;
    if (target && detailTarget.current === target) return readDetail(target);
    return true;
  }
  useLiveRefreshV1(refresh, {
    // The whole class is read at once: the long wait after a failure, as in the other perspectives.
    intervalMs: LIVE_HEAVY_READ_INTERVAL_V1,
    enabled: year !== null && (dashboardEnabled || detailOpen),
    active: isActive,
    canRefresh: () =>
      filters.classId !== null && !busy.matrix && !busy.detail && failure !== 'not-authorized',
  });
  useEffect(() => {
    if (year !== null) writeSessionViewV1(filtersKeyV2(year), filters);
  }, [year, filters]);
  // The phone's back button returns to the class, period and filters chosen before.
  const correctsView = useHistoryStepV1(
    `gradebook-performance-filters:${year ?? 0}`,
    filters,
    (restored) => void select(restored),
    parseFiltersV2,
  );
  useEffect(() => {
    if (!restoring.current || year === null || !classes || classes.nextOffset != null) return;
    restoring.current = false;
    if (!classes.classes.some((item) => item.id === filters.classId)) {
      correctsView();
      setFilters((current) => ({
        ...current,
        classId: null,
        lens: 'result',
        offerId: null,
      }));
      return;
    }
    if (dashboardEnabled) void loadDashboard(filters);
    // Runs once, when the classes of the restored year arrive.
  }, [classes, year]);
  async function select(next: Partial<Filters>, forceDashboard = false) {
    const selected = { ...filters, ...next };
    if ('classId' in next && next.classId !== filters.classId) {
      // The lens stays; the assessments are of one component of the class.
      if (selected.lens === 'assessments') selected.lens = 'result';
      selected.offerId = null;
      setOffers([]);
    }
    if (selected.lens !== 'assessments') selected.offerId = null;
    if (selected.statuses.length === 0) return;
    if (JSON.stringify(selected) === JSON.stringify(filters)) {
      await refresh(forceDashboard);
      return;
    }
    // The situations listed only filter the reading already on screen: nothing is read again.
    if (
      JSON.stringify({ ...selected, statuses: null }) ===
      JSON.stringify({ ...filters, statuses: null })
    ) {
      setFilters(selected);
      return;
    }
    // Only a real context/filter change closes the detail. Another class, trimester, mode, lens or
    // component keeps the reading on screen, as placeholders, until its own arrives: nothing on
    // the page goes away meanwhile. Only the assessments with no component chosen read nothing.
    const loading = dashboardEnabled || forceDashboard;
    const keep =
      loading &&
      matrix !== null &&
      selected.classId !== null &&
      (selected.lens !== 'assessments' || selected.offerId !== null);
    setFilters(selected);
    closeDetail();
    gates.matrix.invalidate();
    if (keep) setHeld(true);
    else clearReading();
    setFailure(null);
    setBusy((value) => ({ ...value, matrix: false }));
    if (loading) await loadDashboard(selected, keep);
  }
  async function open(studentId: number, offerId?: number) {
    if (year === null || filters.classId === null) return;
    const target = {
      studentId,
      offerId,
      mode: dashboardEnabled ? filters.mode : ('regular' as const),
    };
    detailTarget.current = target;
    // A new panel starts empty and opens when its reading arrives; another step of the open one
    // keeps the step before on screen.
    if (!detailOpen) setDetail(null);
    setDetailFor({ studentId, offerId });
    await readDetail(target);
  }
  // The actions keep one identity for the life of the page and run this render's version, so
  // the memoized matrix and panels that receive them do not render again when the detail opens.
  const latest = useRef({ select, refresh, open, closeDetail, loadClasses });
  useLayoutEffect(() => {
    latest.current = { select, refresh, open, closeDetail, loadClasses };
  });
  const [actions] = useState(() => ({
    // Another class, trimester, mode or lens as a transition too: the click itself is answered at
    // once, before the page is drawn again with the new choice.
    select: (next: Partial<Filters>, forceDashboard?: boolean) => {
      let done: Promise<void> = Promise.resolve();
      startTransition(() => {
        done = latest.current.select(next, forceDashboard);
      });
      return done;
    },
    refresh: (forceDashboard?: boolean) => latest.current.refresh(forceDashboard),
    open: (studentId: number, offerId?: number) => latest.current.open(studentId, offerId),
    closeDetail: () => latest.current.closeDetail(),
    loadClasses: (offset?: number) => latest.current.loadClasses(offset),
  }));
  return {
    year,
    classes,
    filters,
    matrix,
    analysis,
    dashboard,
    previousDashboard,
    offers,
    detail,
    detailOpen,
    /** The detail on screen is the step before the one asked for, still on its way. */
    detailHeld: detail !== null && detailFor !== null && !showsStepV2(detail, detailFor),
    busy,
    held,
    failure,
    detailFailure,
    ...actions,
  };
}
