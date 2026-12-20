import {
  dashboardAnalysisRequestV3,
  dashboardRankingV5,
  performanceDashboardMatchesV5,
  performanceDashboardRequestSchemaV5,
  performanceDashboardResponseSchemaV5,
  type PerformanceDashboardResponseV5,
  type PerformanceDashboardV5,
} from '../../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import type { PerformanceAnalysisV3 } from '../../../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import type { PerformanceMatrixV2 } from '../../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  performanceCellV2,
  type PerformanceProjectionV2,
} from '../../results/relational-performance-facts-v2';
import {
  type GradebookPostgresWritePortV1,
  transactionalDatabaseV1,
} from '../../../persistence/postgres/postgres-database-v1';

import { buildPerformanceAnalysisV3 } from './performance-analysis-v3';
import {
  performanceMatrixStatisticsV2,
  readRelationalPerformanceV2,
} from './relational-performance-v2';

/** The same class read projected on an earlier trimester, for the arrows; no query. */
function projectEarlierMatrix(
  matrix: PerformanceMatrixV2,
  projections: ReadonlyMap<number, readonly PerformanceProjectionV2[]>,
  period: 1 | 2,
): PerformanceMatrixV2 {
  const rows = matrix.rows.map((row) => {
    const byOffer = new Map(
      (projections.get(row.student.id) ?? []).map((projection) => [projection.offerId, projection]),
    );
    return {
      ...row,
      cells: matrix.offers.map((offer) =>
        performanceCellV2(byOffer.get(offer.id)!, period, matrix.mode),
      ),
    };
  });
  // The caller's response schema validates the projection; it is not parsed twice here.
  return {
    ...matrix,
    period,
    rows,
    statistics: performanceMatrixStatisticsV2(rows, matrix.statistics.classRows, matrix.mode),
  };
}

export function buildPerformanceDashboardOverviewV5(
  analysis: PerformanceAnalysisV3,
): PerformanceDashboardV5['overview'] {
  const eligibleIds = analysis.matrix.rows
    .filter((row) => row.student.indicatorEligible)
    .map((row) => row.student.id);
  const groups = {
    allAtOrAbove: [] as number[],
    withBelow: [] as number[],
    pending: [] as number[],
  };
  const rows = new Map(analysis.rows.map((row) => [row.studentId, row]));
  for (const studentId of eligibleIds) {
    const row = rows.get(studentId);
    const buckets = row?.values.map((value) => value.bucket) ?? [];
    if (buckets.includes('below')) groups.withBelow.push(studentId);
    else if (buckets.length > 0 && buckets.every((bucket) => bucket === 'above'))
      groups.allAtOrAbove.push(studentId);
    else groups.pending.push(studentId);
  }
  const ranking = dashboardRankingV5(analysis.matrix.rows);
  if (ranking === null) throw new Error('performance-ranking-overflow');
  return {
    denominator: 'eligible-students-in-current-scope',
    students: {
      eligible: eligibleIds.length,
      classified: groups.allAtOrAbove.length + groups.withBelow.length,
      allAtOrAbove: groups.allAtOrAbove.length,
      withBelow: groups.withBelow.length,
      pending: groups.pending.length,
    },
    groups,
    ranking,
    columns: analysis.columns.map((column) => ({
      key: column.key,
      offerId: column.offerId,
      label: column.label,
      considered: column.summary.considered,
      atOrAbove: column.summary.groups.above.length,
      below: column.summary.groups.below.length,
      incomplete: column.summary.groups.incomplete.length,
      noShow: column.summary.groups['no-show'].length,
      unscaled: column.summary.groups.unscaled.length,
    })),
  };
}

export function createPerformanceDashboardV5(database: GradebookPostgresWritePortV1) {
  return {
    async execute(input: unknown): Promise<PerformanceDashboardResponseV5> {
      const parsed = performanceDashboardRequestSchemaV5.safeParse(input);
      if (!parsed.success) return { transportVersion: 5, state: 'invalid-request' };
      const db = transactionalDatabaseV1(database);
      if (!db) return { transportVersion: 5, state: 'unavailable' };
      const request = parsed.data;
      return db.transaction(async (tx) => {
        await tx.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
        let projections: ReadonlyMap<number, readonly PerformanceProjectionV2[]> = new Map();
        const matrix = await readRelationalPerformanceV2(
          tx,
          {
            transportVersion: 2,
            operation: 'matrix',
            year: request.year,
            classId: request.classId,
            period: request.period,
            mode: request.mode,
            statuses: request.statuses,
            ...(request.provisional ? { provisional: request.provisional } : {}),
            ...(request.noShowPending ? { noShowPending: request.noShowPending } : {}),
            ...(request.previousCouncil ? { previousCouncil: request.previousCouncil } : {}),
            ...(request.councilTotal ? { councilTotal: request.councilTotal } : {}),
            ...(request.recovered ? { recovered: request.recovered } : {}),
          },
          {
            ...(request.offerId === null ? {} : { descriptionOfferId: request.offerId }),
            collect: (value) => {
              projections = value;
            },
          },
        );
        if (matrix.state !== 'ready') return { transportVersion: 5, state: matrix.state } as const;
        if (matrix.operation !== 'matrix') throw new Error('unexpected-dashboard-operation');
        if (
          request.offerId !== null &&
          !matrix.offers.some((offer) => offer.id === request.offerId)
        ) {
          return { transportVersion: 5, state: 'not-found' } as const;
        }
        const view = buildPerformanceAnalysisV3(
          matrix,
          projections,
          dashboardAnalysisRequestV3(request),
        );
        // The previous trimester from the same facts: no second request, no second read.
        const previousPeriod =
          request.includePrevious === true && typeof request.period === 'number'
            ? request.period - 1
            : null;
        let previous = null;
        if (previousPeriod === 1 || previousPeriod === 2) {
          const before = buildPerformanceAnalysisV3(
            projectEarlierMatrix(matrix, projections, previousPeriod),
            projections,
            dashboardAnalysisRequestV3({ ...request, period: previousPeriod }),
          );
          previous = {
            transportVersion: 5,
            operation: 'dashboard',
            state: 'ready',
            view: before,
            overview: buildPerformanceDashboardOverviewV5(before),
          };
        }
        const response = performanceDashboardResponseSchemaV5.parse({
          transportVersion: 5,
          operation: 'dashboard',
          state: 'ready',
          view,
          overview: buildPerformanceDashboardOverviewV5(view),
          ...(previous === null ? {} : { previous }),
        });
        if (!performanceDashboardMatchesV5(request, response)) {
          throw new Error('inconsistent-dashboard-response');
        }
        return response;
      });
    },
  };
}
