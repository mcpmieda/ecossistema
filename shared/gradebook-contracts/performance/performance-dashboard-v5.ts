import { z } from 'zod';
import {
  PERFORMANCE_LENSES_V3,
  performanceAnalysisReadySchemaV3 as analysisReady,
  performanceAnalysisRequestSchemaV3,
  performanceMembersSchemaV3 as members,
  type PerformanceAnalysisV3,
} from './performance-analysis-v3';
import {
  performanceTermComparisonReadySchemaV4 as comparisonReady,
  type PerformanceTermComparisonV4,
} from './performance-term-comparison-v4';
import {
  performanceCountSchemaV2 as count,
  performanceFailureSchemaV2,
  performanceIdSchemaV2 as id,
  performanceMatrixRequestSchemaV2 as matrixRequest,
  performanceMilliSchemaV2 as milli,
} from './relational-performance-v2';

/** The class ranking shows the first ten places. */
export const PERFORMANCE_RANKING_PLACES_V5 = 10;
/**
 * The place of each total in a ranking sorted from the highest: equal totals share a place and
 * the next one skips as many (1º, 2º, 2º, 4º).
 */
export function rankingPlacesV5(totals: readonly (number | bigint)[]): number[] {
  const places: number[] = [];
  totals.forEach((total, index) => {
    places.push(index > 0 && totals[index - 1] === total ? places[index - 1]! : index + 1);
  });
  return places;
}
/** Every entry up to the tenth place, so a tie at the tenth place keeps all of the tied. */
export function rankingCutV5<T>(sorted: readonly T[], total: (entry: T) => number | bigint): T[] {
  const places = rankingPlacesV5(sorted.map(total));
  return sorted.filter((_, index) => places[index]! <= PERFORMANCE_RANKING_PLACES_V5);
}
/**
 * The class ranking: eligible students with every cell read, by total (then number and id), cut
 * at the tenth place. Null when a total does not fit a safe integer.
 */
export function dashboardRankingV5(rows: PerformanceAnalysisV3['matrix']['rows']) {
  const sorted = rows
    .filter(
      (row) =>
        row.student.indicatorEligible &&
        row.cells.length > 0 &&
        row.cells.every((cell) => cell.valueMilli !== null),
    )
    .map((row) => ({
      studentId: row.student.id,
      total: row.cells.reduce((total, cell) => total + BigInt(cell.valueMilli!), 0n),
      partial: row.cells.some((cell) => cell.state === 'partial'),
      number: row.student.number,
    }))
    .sort((left, right) => {
      if (left.total !== right.total) return left.total > right.total ? -1 : 1;
      return left.number - right.number || left.studentId - right.studentId;
    });
  if (sorted.some((entry) => entry.total > BigInt(Number.MAX_SAFE_INTEGER))) return null;
  return rankingCutV5(sorted, (entry) => entry.total).map(({ studentId, total, partial }) => ({
    studentId,
    totalMilli: Number(total),
    partial,
  }));
}
const lens = z.enum(PERFORMANCE_LENSES_V3);

export const performanceDashboardRequestSchemaV5 = matrixRequest
  .extend({
    transportVersion: z.literal(5),
    operation: z.literal('dashboard'),
    lens,
    offerId: id.nullable(),
    referencePeriod: z.union([z.literal(1), z.literal(2)]).nullable(),
    /** The previous trimester's panel in the same read, for the arrows. */
    includePrevious: z.boolean().optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.includePrevious === true &&
      (value.lens === 'assessments' ||
        value.referencePeriod !== null ||
        (value.period !== 2 && value.period !== 3))
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'previous trimester only for T2 or T3 without a comparison',
      });
    }
    if ((value.lens === 'assessments') !== (value.offerId !== null)) {
      ctx.addIssue({ code: 'custom', message: 'assessment lens requires one offer' });
    }
    if (
      value.referencePeriod !== null &&
      (value.lens === 'assessments' ||
        value.period === 'annual' ||
        value.period === 1 ||
        value.referencePeriod >= value.period)
    ) {
      ctx.addIssue({ code: 'custom', message: 'invalid trimester comparison' });
    }
  });

export type PerformanceDashboardRequestV5 = z.infer<typeof performanceDashboardRequestSchemaV5>;

const column = z
  .object({
    key: z.string().regex(/^\d+(?::[123]:\d+)?$/u),
    offerId: id,
    label: z.string().trim().min(1).max(600),
    considered: count.max(150),
    atOrAbove: count.max(150),
    below: count.max(150),
    incomplete: count.max(150),
    noShow: count.max(150),
    unscaled: count.max(150),
  })
  .strict();

const overview = z
  .object({
    denominator: z.literal('eligible-students-in-current-scope'),
    students: z
      .object({
        eligible: count.max(150),
        classified: count.max(150),
        allAtOrAbove: count.max(150),
        withBelow: count.max(150),
        pending: count.max(150),
      })
      .strict(),
    groups: z
      .object({
        allAtOrAbove: members,
        withBelow: members,
        pending: members,
      })
      .strict(),
    ranking: z
      .array(
        z
          .object({
            studentId: id,
            totalMilli: milli,
            partial: z.boolean(),
          })
          .strict(),
      )
      .max(150),
    columns: z.array(column).max(40),
  })
  .strict();

const dashboardShape = {
  transportVersion: z.literal(5),
  operation: z.literal('dashboard'),
  state: z.literal('ready'),
  view: z.union([analysisReady, comparisonReady]),
  overview,
};
const dashboardCore = z.object(dashboardShape).strict();

function checkDashboardV5(value: z.infer<typeof dashboardCore>, ctx: z.RefinementCtx) {
  const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
  const analysis = value.view.operation === 'analysis' ? value.view : value.view.analysis;
  const ids = analysis.matrix.rows
    .filter((row) => row.student.indicatorEligible)
    .map((row) => row.student.id);
  const groups = value.overview.groups;
  const grouped = [...groups.allAtOrAbove, ...groups.withBelow, ...groups.pending];
  if (
    new Set(grouped).size !== grouped.length ||
    grouped.length !== ids.length ||
    grouped.some((studentId) => !ids.includes(studentId))
  )
    fail('inconsistent overview population');
  const stats = value.overview.students;
  if (
    stats.eligible !== ids.length ||
    stats.allAtOrAbove !== groups.allAtOrAbove.length ||
    stats.withBelow !== groups.withBelow.length ||
    stats.pending !== groups.pending.length ||
    stats.classified !== stats.allAtOrAbove + stats.withBelow ||
    stats.eligible !== stats.classified + stats.pending
  )
    fail('inconsistent overview totals');
  const expectedRanking = dashboardRankingV5(analysis.matrix.rows);
  if (
    expectedRanking === null ||
    expectedRanking.length !== value.overview.ranking.length ||
    expectedRanking.some((entry, index) => {
      const actual = value.overview.ranking[index];
      return (
        actual === undefined ||
        actual.studentId !== entry.studentId ||
        actual.totalMilli !== entry.totalMilli ||
        actual.partial !== entry.partial
      );
    })
  )
    fail('inconsistent overview ranking');
  if (
    value.overview.columns.length !== analysis.columns.length ||
    value.overview.columns.some((item, index) => {
      const source = analysis.columns[index];
      return (
        source === undefined ||
        item.key !== source.key ||
        item.offerId !== source.offerId ||
        item.label !== source.label ||
        item.considered !== source.summary.considered ||
        item.atOrAbove !== source.summary.groups.above.length ||
        item.below !== source.summary.groups.below.length ||
        item.incomplete !== source.summary.groups.incomplete.length ||
        item.noShow !== source.summary.groups['no-show'].length ||
        item.unscaled !== source.summary.groups.unscaled.length
      );
    })
  )
    fail('inconsistent overview columns');
}

/** The previous trimester's panel: the same checks, never a comparison and never nested. */
const previousDashboard = dashboardCore.superRefine((value, ctx) => {
  checkDashboardV5(value, ctx);
  if (value.view.operation !== 'analysis')
    ctx.addIssue({ code: 'custom', message: 'previous panel is an analysis' });
});

const ready = z
  .object({ ...dashboardShape, previous: previousDashboard.nullable().optional() })
  .strict()
  .superRefine(checkDashboardV5);

const failure = z
  .object({
    transportVersion: z.literal(5),
    state: performanceFailureSchemaV2.shape.state,
  })
  .strict();

export const performanceDashboardResponseSchemaV5 = z.union([ready, failure]);
export type PerformanceDashboardV5 = z.infer<typeof ready>;
export type PerformanceDashboardResponseV5 = z.infer<typeof performanceDashboardResponseSchemaV5>;

export function dashboardAnalysisV5(value: PerformanceDashboardV5): PerformanceAnalysisV3 {
  return value.view.operation === 'analysis' ? value.view : value.view.analysis;
}

export function dashboardComparisonV5(
  value: PerformanceDashboardV5,
): PerformanceTermComparisonV4 | null {
  return value.view.operation === 'term-comparison' ? value.view : null;
}

export function dashboardAnalysisRequestV3(request: PerformanceDashboardRequestV5) {
  return performanceAnalysisRequestSchemaV3.parse({
    transportVersion: 3,
    operation: 'analysis',
    year: request.year,
    classId: request.classId,
    period: request.period,
    mode: request.mode,
    statuses: request.statuses,
    lens: request.lens,
    offerId: request.offerId,
  });
}

export function performanceDashboardMatchesV5(
  request: PerformanceDashboardRequestV5,
  response: PerformanceDashboardResponseV5,
): boolean {
  if (response.state !== 'ready') return true;
  const parsed = performanceDashboardRequestSchemaV5.safeParse(request);
  if (!parsed.success) return false;
  const analysis = dashboardAnalysisV5(response);
  const comparison = dashboardComparisonV5(response);
  const previous = response.previous ?? null;
  if (previous !== null) {
    const before = dashboardAnalysisV5(previous);
    if (
      parsed.data.includePrevious !== true ||
      typeof parsed.data.period !== 'number' ||
      before.matrix.period !== parsed.data.period - 1 ||
      before.lens !== parsed.data.lens ||
      before.offerId !== null ||
      before.matrix.context.year !== parsed.data.year ||
      before.matrix.classGroup.id !== parsed.data.classId ||
      before.matrix.mode !== parsed.data.mode
    )
      return false;
  }
  return (
    analysis.lens === parsed.data.lens &&
    analysis.offerId === parsed.data.offerId &&
    analysis.matrix.context.year === parsed.data.year &&
    analysis.matrix.classGroup.id === parsed.data.classId &&
    analysis.matrix.period === parsed.data.period &&
    analysis.matrix.mode === parsed.data.mode &&
    (parsed.data.referencePeriod === null
      ? comparison === null
      : comparison?.referencePeriod === parsed.data.referencePeriod)
  );
}
