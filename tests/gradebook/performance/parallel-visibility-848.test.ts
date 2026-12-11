// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { performanceCellV2 } from '../../../server/gradebook/application/results/relational-performance-facts-v2';
import { buildPerformanceAnalysisV3 } from '../../../server/gradebook/application/read-models/performance/performance-analysis-v3';
import { buildPerformanceAnalyticsV6 } from '../../../server/gradebook/application/read-models/performance/performance-analytics-v6';
import { performanceAnalyticsResponseSchemaV6 } from '../../../shared/gradebook-contracts/performance/performance-analytics-v6';
import { performanceAnalysisResponseSchemaV3 } from '../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import { AcademicStudentReaderPostgresV1 } from '../../../server/student-portal/academic/academic-reader-v1';
import { parallelFixture848, PARALLEL_VERSION_848 } from './parallel-visibility-fixture-848';

describe('applicable parallel coverage with BN-DEC-035 numeric exception', () => {
  it.each([1, 2, 3] as const)('marks a missing eligible PARA partial in trimester %s', (term) => {
    for (const observed of [true, false]) {
      const fixture = parallelFixture848({ term, observed });
      const outcome = fixture.projection.terms[term - 1]!;
      expect(outcome.parallelApplicable).toBe(true);
      expect(outcome.coverage).toMatchObject({
        complete: true,
        requiredSlots: [1, 2, 3, 11],
        resolvedSlots: [1, 2, 11],
        missingSlots: [3],
        reasons: ['missing-slot:3'],
      });
      expect(outcome.rawMilli).toBe(14000);
      expect(fixture.cell).toMatchObject({ state: 'partial', valueMilli: 14000 });
      expect(
        fixture.detail.terms[term - 1]!.instruments.find((fact) => fact.slot === 3)?.notDone,
      ).toBe(observed ? true : undefined);
    }
  });

  it('removes only the PARA pending flag, not another missing assessment', () => {
    const pending = parallelFixture848({ av2: null });
    expect(pending.projection.terms[1]!.coverage.missingSlots).toEqual([2, 3]);
    const scoredZero = parallelFixture848({ av2: null, parallel: 0 });
    expect(scoredZero.projection.terms[1]!.coverage.missingSlots).toEqual([2]);
    expect(scoredZero.cell.state).toBe('partial');
    const exempt = parallelFixture848({ av2: null, qualitative: 16000 });
    expect(exempt.projection.terms[1]!.parallelApplicable).toBe(false);
    expect(exempt.projection.terms[1]!.coverage.missingSlots).toEqual([2]);
    expect(exempt.cell.state).toBe('partial');
  });

  it('compares a result with a blank instrument with the imported AM, like the projection does', () => {
    const { projection } = parallelFixture848();
    const withAm = (am: number | null) =>
      ({
        ...projection,
        closing: {
          ...projection.closing,
          am: projection.closing.am.map((value, index) => (index === 1 ? am : value)),
        },
      }) as unknown as typeof projection;
    expect(performanceCellV2(withAm(9000), 2, 'regular')).toMatchObject({
      state: 'partial',
      valueMilli: 14000,
      sourceReferenceMilli: 9000,
      sourceComparison: 'mismatch',
    });
    expect(performanceCellV2(withAm(14000), 2, 'regular')).toMatchObject({
      state: 'partial',
      sourceComparison: 'match',
    });
    // No imported AM: nothing to compare with.
    expect(performanceCellV2(withAm(null), 2, 'regular')).toMatchObject({
      state: 'partial',
      sourceReferenceMilli: null,
      sourceComparison: 'unavailable',
    });
  });

  it('propagates PARA coverage to the annual result', () => {
    expect(performanceCellV2(parallelFixture848().projection, 'annual', 'regular').state).toBe(
      'partial',
    );
    expect(
      performanceCellV2(parallelFixture848({ parallel: 0 }).projection, 'annual', 'regular').state,
    ).toBe('complete');
  });

  it.each([null, 0, 5000])(
    'keeps aggregate, considered quantitative and annual consumers coherent (PARA=%s)',
    (parallel) => {
      const { matrix, projections } = parallelFixture848({ parallel });
      const analytics = buildPerformanceAnalyticsV6(matrix, projections);
      expect(performanceAnalyticsResponseSchemaV6.safeParse(analytics).success).toBe(true);
      const complete = parallel !== null;
      expect(analytics.students[0]!.cells[0]!.result.state).toBe(complete ? 'complete' : 'partial');
      expect(analytics.students[0]!.cells[0]!.quantitative.complete).toBe(true);
      expect(analytics.students[0]!.cells[0]!.qualitative.complete).toBe(true);
      expect(analytics.summary.coverage).toMatchObject({
        expected: 4,
        recorded: complete ? 4 : 3,
        missing: complete ? 0 : 1,
        zeros: parallel === 0 ? 1 : 0,
      });
      expect(analytics.summary.partial).toBe(0);
      expect(analytics.summary.movement.n).toBe(1);
      expect(analytics.teachers[0]!.students[0]!.partial).toBe(complete ? 0 : 1);
      expect(
        analytics.components[0]!.instruments.find((item) => item.slot === 3)?.coverage,
      ).toMatchObject({ expected: 1, recorded: complete ? 1 : 0, missing: complete ? 0 : 1 });
    },
  );

  it('omits only an unrecorded dispensed PARA and counts numeric exceptions as resolved', () => {
    for (const parallel of [null, 0, 5000]) {
      const { matrix, projections } = parallelFixture848({ parallel, qualitative: 14000 });
      const result = buildPerformanceAnalyticsV6(matrix, projections);
      const expected = parallel === null ? 3 : 4;
      expect(result.summary.coverage).toMatchObject({
        expected,
        recorded: expected,
        missing: 0,
        zeros: parallel === 0 ? 1 : 0,
      });
      expect(result.summary.partial).toBe(0);
      expect(result.components[0]!.instruments.some((item) => item.slot === 3)).toBe(
        parallel !== null,
      );
    }
  });

  it.each([null, 0, 5000])(
    'respects the numeric exception in a shared assessment column (%s)',
    (parallel) => {
      const eligible = parallelFixture848({ studentId: 848001, parallel: 0 });
      const exempt = parallelFixture848({ studentId: 848002, parallel, qualitative: 14000 });
      const matrix = {
        ...eligible.matrix,
        rows: [...eligible.matrix.rows, ...exempt.matrix.rows],
        statistics: {
          ...eligible.matrix.statistics,
          classRows: 2,
          visibleRows: 2,
          consideredCells: 2,
          completeCells: 2,
        },
      };
      const projections = new Map([...eligible.projections, ...exempt.projections]);
      const request = {
        transportVersion: 3 as const,
        operation: 'analysis' as const,
        year: 2026,
        classId: 848001,
        period: 2 as const,
        mode: 'regular' as const,
        statuses: [null],
        lens: 'assessments' as const,
        offerId: 848001,
      };
      const result = buildPerformanceAnalysisV3(matrix, projections, request);
      expect(performanceAnalysisResponseSchemaV3.safeParse(result).success).toBe(true);
      const index = result.columns.findIndex((column) => column.slot === 3);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(result.rows[0]!.values[index]).toMatchObject({
        valueMilli: 0,
        recordedMilli: 0,
        state: 'complete',
      });
      expect(result.rows[1]!.values[index]).toMatchObject({
        valueMilli: parallel,
        recordedMilli: parallel,
        state: parallel === null ? 'not-applicable' : 'complete',
        bucket: parallel === null ? 'excluded' : 'below',
      });
      expect(result.rows[1]!.values[index]).not.toHaveProperty('notDone');
      expect(result.columns[index]!.summary.considered).toBe(parallel === null ? 1 : 2);
      // An out-of-scope eligible student does not keep a column, but an in-scope numeric exception does.
      const filtered = buildPerformanceAnalysisV3(exempt.matrix, projections, request);
      expect(filtered.columns.some((column) => column.slot === 3)).toBe(parallel !== null);
    },
  );
});

const terms = [1, 2, 3] as const;
function analysis(
  fixture: ReturnType<typeof parallelFixture848>,
  lens: 'quantitative' | 'assessments',
) {
  return buildPerformanceAnalysisV3(fixture.matrix, fixture.projections, {
    transportVersion: 3,
    operation: 'analysis',
    year: 2026,
    classId: 848001,
    period: fixture.matrix.period,
    mode: 'regular',
    statuses: [null],
    lens,
    offerId: lens === 'assessments' ? 848001 : null,
  });
}

describe('BN-DEC-035: PARA improves Q; it is never an extra assessment', () => {
  it.each(terms)('keeps Q=4, P=7, L=10 equal to 17, never 21, in term %s', (term) => {
    const f = parallelFixture848({ term, parallel: 7000 });
    const outcome = f.projection.terms[term - 1]!;
    expect(outcome).toMatchObject({
      quantitativeOriginalMilli: 4000,
      quantitativeConsideredMilli: 7000,
      qualitativeOperationalMilli: 10000,
      rawMilli: 17000,
      roundedMilli: 17000,
      parallelApplicable: true,
    });
    expect(outcome.quantitativeMaximumMilli).toBe(term === 3 ? 18000 : 13500);
    expect(f.cell).toMatchObject({ state: 'complete', valueMilli: 17000 });
    expect(analysis(f, 'quantitative').rows[0]!.values[0]).toMatchObject({
      valueMilli: 7000,
      state: 'complete',
    });
    const analytics = buildPerformanceAnalyticsV6(f.matrix, f.projections);
    expect(analytics.summary.parallel).toMatchObject({
      applicable: 1,
      applied: 1,
      meanGainMilli: 3000,
    });
    expect(analytics.students[0]!.cells[0]!.quantitative).toMatchObject({
      valueMilli: 7000,
      complete: true,
    });
  });

  it.each(terms)(
    'applies the recorded exception independently of either normal threshold in term %s',
    (term) => {
      const qCutoff = term === 3 ? 10800 : 8100;
      const totalCutoff = term === 3 ? 24000 : 18000;
      for (const [av1, av2, qualitative] of [
        [qCutoff - 2000, 2000, 1000],
        [2000, 2000, totalCutoff - 4000],
      ]) {
        const q = av1! + av2!;
        const unrecorded = parallelFixture848({ term, av1, av2, qualitative, parallel: null });
        expect(unrecorded.projection.terms[term - 1]!.parallelApplicable).toBe(false);
        expect(unrecorded.detail.terms[term - 1]!.showParallel).toBe(false);
        for (const parallel of [0, q - 1, q, q + 1]) {
          const f = parallelFixture848({ term, av1, av2, qualitative, parallel });
          const outcome = f.projection.terms[term - 1]!;
          expect(outcome.parallelApplicable).toBe(true);
          expect(outcome.quantitativeOriginalMilli).toBe(q);
          expect(outcome.quantitativeConsideredMilli).toBe(Math.max(q, parallel));
          expect(outcome.rawMilli).toBe(Math.max(q, parallel) + qualitative!);
          expect(outcome.coverage.complete).toBe(true);
          expect(outcome.coverage.resolvedSlots).toContain(3);
          expect(f.detail.terms[term - 1]!.showParallel).toBe(true);
          const assessments = analysis(f, 'assessments');
          const index = assessments.columns.findIndex((column) => column.slot === 3);
          expect(index).toBeGreaterThanOrEqual(0);
          expect(assessments.rows[0]!.values[index]).toMatchObject({
            valueMilli: parallel,
            recordedMilli: parallel,
            state: 'complete',
          });
          expect(assessments.rows[0]!.values[index]).not.toHaveProperty('notDone');
          const analytics = buildPerformanceAnalyticsV6(f.matrix, f.projections);
          expect(analytics.components[0]!.instruments.some((item) => item.slot === 3)).toBe(true);
          expect(analytics.summary.parallel.applied).toBe(parallel > q ? 1 : 0);
          expect(analytics.summary.parallel.meanGainMilli).toBe(parallel > q ? parallel - q : null);
        }
      }
    },
  );

  it.each(terms)(
    'keeps strict normal thresholds when no PARA has been recorded in term %s',
    (term) => {
      const qCutoff = term === 3 ? 10800 : 8100;
      const totalCutoff = term === 3 ? 24000 : 18000;
      for (const delta of [-1, 0, 1]) {
        const q = parallelFixture848({
          term,
          av1: qCutoff - 2000 + delta,
          av2: 2000,
          qualitative: 0,
        });
        expect(q.projection.terms[term - 1]!.parallelApplicable).toBe(delta < 0);
        const total = parallelFixture848({ term, qualitative: totalCutoff - 4000 + delta });
        expect(total.projection.terms[term - 1]!.parallelApplicable).toBe(delta < 0);
      }
    },
  );

  it.each([null, 0, 3000, 4000])(
    'never reduces Q or adds a non-improving PARA of %s',
    (parallel) => {
      const f = parallelFixture848({ parallel });
      const outcome = f.projection.terms[1]!;
      expect(outcome.quantitativeConsideredMilli).toBe(4000);
      expect(outcome.rawMilli).toBe(14000);
      expect(outcome.coverage.missingSlots).toEqual(parallel === null ? [3] : []);
      expect(f.cell.state).toBe(parallel === null ? 'partial' : 'complete');
    },
  );

  it('does not require either AV and never clears their missing status with a PARA', () => {
    for (const [av1, av2] of [
      [null, 2000],
      [2000, null],
      [null, null],
    ] as const) {
      const f = parallelFixture848({ av1, av2, parallel: 7000 });
      expect(f.projection.terms[1]!).toMatchObject({
        parallelApplicable: true,
        quantitativeOriginalMilli: (av1 ?? 0) + (av2 ?? 0),
        quantitativeConsideredMilli: 7000,
        rawMilli: 17000,
      });
      expect(f.cell.state).toBe('partial');
      expect(f.projection.terms[1]!.coverage.missingSlots).not.toContain(3);
    }
  });

  it('reads an empty period as not done and does not invent an absent PARA definition', () => {
    const empty = parallelFixture848({ av1: null, av2: null, qualitative: null });
    expect(empty.cell).toMatchObject({ state: 'partial', valueMilli: 0 });
    const zero = parallelFixture848({ av1: null, av2: null, qualitative: null, parallel: 0 });
    expect(zero.cell).toMatchObject({ state: 'partial', valueMilli: 0 });
    const without = parallelFixture848({ includeParallel: false });
    expect(without.projection.terms[1]!.coverage.requiredSlots).not.toContain(3);
  });

  it.each([null, 0, 5000])(
    'uses only approved Portal edition facts for exceptional PARA %s',
    (parallel) => {
      const f = parallelFixture848({ qualitative: 14000, parallel });
      const original = structuredClone(f.portalSource);
      const reader = new AcademicStudentReaderPostgresV1();
      const result = reader.projectPreparedSourceV2(f.link, PARALLEL_VERSION_848, f.portalSource);
      expect(result).not.toBeNull();
      const period = result!.student.subjects[0]!.periods.find((item) => item.period === 'T2')!;
      expect(period.final).toMatchObject({ kind: 'score', valueMilli: 26000 });
      const item = period.partials!.find((value) => value.assessmentId === 8480203);
      if (parallel === null) expect(item).toBeUndefined();
      else expect(item).toMatchObject({ mark: { kind: 'score', valueMilli: parallel } });
      expect(result!.student.subjects[0]!.officialAnnual).toMatchObject({ valueMilli: 86000 });
      expect(f.portalSource).toEqual(original);
    },
  );
});
