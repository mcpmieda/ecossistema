import {
  performanceResultCountsV2,
  type PerformanceMatrixV2,
} from '../../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  ANALYSIS_BUCKETS_V3,
  type PerformanceAnalysisRequestV3,
  type PerformanceAnalysisV3,
  type AnalysisReadingV3,
} from '../../../../../shared/gradebook-contracts/performance/performance-analysis-v3';

import type { YearMinimumV1 } from '../../../../../shared/gradebook-contracts/settings/year-points-v1';
import { broughtQualitativeMaximumV1 } from '../../../../../src/gradebook-domain/calculations/simplified/brought-marks-v1';
import { simplifiedQualitativeRecordedMaximumV1 } from '../../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import { meetsAnnualMinimumMilliV1 } from '../../../../../src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import {
  isGradedV2,
  performanceRecoveryCellIsRelevantV2,
  underWayV2,
  type PerformanceFactV2,
  type PerformanceProjectionV2,
} from '../../results/relational-performance-facts-v2';

const TERMS = [1, 2, 3] as const;
type Column = PerformanceAnalysisV3['columns'][number];
type RawReading = Pick<
  AnalysisReadingV3,
  'valueMilli' | 'maximumMilli' | 'recordedMilli' | 'state' | 'notDone'
>;
const empty = (state: RawReading['state'] = 'unavailable'): RawReading => ({
  valueMilli: null,
  maximumMilli: null,
  recordedMilli: null,
  state,
});
function sum(values: readonly number[]): number {
  const result = values.reduce((total, value) => total + value, 0);
  if (!Number.isSafeInteger(result)) throw new Error('analysis-value-overflow');
  return result;
}
function dimension(
  projection: PerformanceProjectionV2,
  request: PerformanceAnalysisRequestV3,
): RawReading {
  const terms = request.period === 'annual' ? TERMS : [request.period];
  const outcomes = terms.map((term) => projection.terms[term - 1]);
  if (outcomes.some((value) => value == null)) return empty();
  const quantitative = request.lens === 'quantitative';
  const factsByTerm = terms.map((term, index) =>
    projection.facts.filter(
      (fact) =>
        fact.term === term &&
        (quantitative
          ? fact.slot <= 3 && outcomes[index]!.coverage.requiredSlots.includes(fact.slot)
          : fact.slot >= 11),
    ),
  );
  if (factsByTerm.some((facts) => facts.length === 0)) return empty();
  // Completude da dimensão é cobertura dos slots do núcleo, não um novo resultado final.
  if (underWayV2(projection, request.period) && !factsByTerm.flat().some(isGradedV2))
    return empty('not-recorded');
  const resolved = factsByTerm.flatMap((facts, index) =>
    facts.map((fact) => outcomes[index]!.coverage.resolvedSlots.includes(fact.slot)),
  );
  // BN-DEC-042: a blank instrument was not done; the dimension always has its value.
  const state = resolved.every(Boolean) ? 'complete' : 'partial';
  const maximumMilli = quantitative
    ? sum(outcomes.map((value) => value!.quantitativeMaximumMilli))
    : simplifiedQualitativeRecordedMaximumV1(
        factsByTerm.flatMap((facts, index): Pick<PerformanceFactV2, 'slot' | 'maximumMilli'>[] => {
          const brought = projection.brought.find((fact) => fact.term === terms[index]);
          if (!brought) return facts;
          const { expectedQualitativeMaximumMilli: most } = outcomes[index]!;
          return [
            { slot: brought.slot, maximumMilli: broughtQualitativeMaximumV1(facts, brought, most) },
          ];
        }),
      );
  return {
    state,
    recordedMilli: null,
    maximumMilli: maximumMilli === 0 ? null : maximumMilli,
    valueMilli: sum(
      outcomes.map((value) =>
        quantitative ? value!.quantitativeConsideredMilli : value!.qualitativeOperationalMilli,
      ),
    ),
  };
}
function assessment(projection: PerformanceProjectionV2, column: Column): RawReading {
  const fact = projection.facts.find(
    (value) => value.term === column.term && value.slot === column.slot,
  );
  if (!fact) return empty();
  const outcome = projection.terms[column.term! - 1];
  const maximumMilli =
    fact.slot === 3 ? (outcome?.quantitativeMaximumMilli ?? null) : fact.maximumMilli;
  if (fact.slot === 3 && outcome?.parallelApplicable !== true)
    return {
      ...empty(outcome?.parallelApplicable === false ? 'not-applicable' : 'unavailable'),
      maximumMilli,
    };
  return {
    maximumMilli,
    recordedMilli: fact.valueMilli,
    ...(fact.observed === true && fact.valueMilli === null ? { notDone: true as const } : {}),
    valueMilli: fact.valueMilli,
    state: fact.valueMilli === null ? 'not-recorded' : 'complete',
  };
}
function reading(
  raw: RawReading,
  key: string,
  eligible: boolean,
  /** A total so far: it is shown, and nothing judges it. */
  underWay: boolean,
  year: YearMinimumV1,
): AnalysisReadingV3 {
  // BN-DEC-042: complete and partial readings are both classified, in every lens.
  const classificationReady = performanceResultCountsV2(raw.state) && !underWay;
  const percent =
    classificationReady && raw.valueMilli !== null && raw.maximumMilli !== null
      ? (raw.valueMilli / raw.maximumMilli) * 100
      : null;
  let bucket: 'excluded' | 'below' | 'no-show' | 'incomplete' | 'unscaled' | 'above';
  if (!eligible || raw.state === 'not-applicable') {
    bucket = 'excluded';
  } else if (raw.state === 'repeat-failure') {
    bucket = 'below';
  } else if (raw.state === 'no-show') {
    bucket = 'no-show';
  } else if (!classificationReady) {
    bucket = 'incomplete';
  } else if (percent === null) {
    bucket = 'unscaled';
  } else if (meetsAnnualMinimumMilliV1(raw.valueMilli!, raw.maximumMilli!, year)) {
    bucket = 'above';
  } else {
    bucket = 'below';
  }
  return { ...raw, key, percent, bucket };
}
function emptySummary(): Column['summary'] {
  return {
    considered: 0,
    scaled: 0,
    meanPercent: null,
    medianPercent: null,
    groups: { above: [], below: [], incomplete: [], 'no-show': [], unscaled: [] },
  };
}
export function buildPerformanceAnalysisV3(
  matrix: PerformanceMatrixV2,
  projections: ReadonlyMap<number, readonly PerformanceProjectionV2[]>,
  request: PerformanceAnalysisRequestV3,
): PerformanceAnalysisV3 {
  let columns: Column[];
  if (request.lens === 'assessments') {
    const selectedProjections = matrix.rows.flatMap((row) =>
      (projections.get(row.student.id) ?? []).filter((value) => value.offerId === request.offerId),
    );
    const source = selectedProjections[0];
    const parallelTerms = new Set(
      selectedProjections.flatMap((projection) =>
        projection.terms.flatMap((term) => (term?.parallelApplicable === true ? [term.term] : [])),
      ),
    );
    columns = (source?.facts ?? [])
      .filter((fact) => request.period === 'annual' || fact.term === request.period)
      .filter((fact) => fact.slot !== 3 || parallelTerms.has(fact.term))
      .map((fact) => ({
        key: `${request.offerId}:${fact.term}:${fact.slot}`,
        offerId: request.offerId!,
        term: fact.term,
        slot: fact.slot,
        label: request.period === 'annual' ? `T${fact.term} · ${fact.label}` : fact.label,
        summary: emptySummary(),
      }));
  } else
    columns = matrix.offers.map((offer) => ({
      key: String(offer.id),
      offerId: offer.id,
      label: offer.subject.label,
      term: null,
      slot: null,
      summary: emptySummary(),
    }));
  const offerIndexes = new Map(matrix.offers.map((offer, i) => [offer.id, i]));
  const rows = matrix.rows.map((row) => {
    const byOffer = new Map(
      (projections.get(row.student.id) ?? []).map((value) => [value.offerId, value]),
    );
    return {
      studentId: row.student.id,
      values: columns.map((column) => {
        const cell = row.cells[offerIndexes.get(column.offerId)!]!;
        const projection = byOffer.get(column.offerId);
        let raw: RawReading;
        if (request.lens === 'result') {
          raw = {
            valueMilli: cell.valueMilli,
            maximumMilli: cell.maximumMilli,
            recordedMilli: null,
            state: cell.state,
          };
        } else if (!projection) {
          raw = empty();
        } else if (request.lens === 'assessments') {
          raw = assessment(projection, column);
        } else {
          raw = dimension(projection, request);
        }
        return reading(
          raw,
          column.key,
          row.student.indicatorEligible &&
            (matrix.mode === 'regular' || performanceRecoveryCellIsRelevantV2(cell)),
          // An assessment's own grade is what it is as soon as it is typed.
          request.lens !== 'assessments' &&
            projection !== undefined &&
            underWayV2(projection, request.period),
          matrix.context,
        );
      }),
    };
  });
  columns = columns.map((column, i) => {
    const summary = emptySummary();
    const percentages: number[] = [];
    for (const row of rows) {
      const value = row.values[i]!;
      if (value.bucket === 'excluded') continue;
      summary.groups[value.bucket].push(row.studentId);
      if (value.percent !== null) percentages.push(value.percent);
    }
    summary.considered = ANALYSIS_BUCKETS_V3.reduce(
      (total, bucket) => total + summary.groups[bucket].length,
      0,
    );
    summary.scaled = percentages.length;
    if (percentages.length) {
      percentages.sort((a, b) => a - b);
      summary.meanPercent = percentages.reduce(
        (total, value) => total + value / percentages.length,
        0,
      );
      const mid = Math.floor(percentages.length / 2);
      summary.medianPercent =
        percentages.length % 2
          ? percentages[mid]!
          : percentages[mid - 1]! / 2 + percentages[mid]! / 2;
    }
    return { ...column, summary };
  });
  return {
    transportVersion: 3,
    state: 'ready',
    operation: 'analysis',
    matrix,
    lens: request.lens,
    offerId: request.offerId,
    columns,
    rows,
  };
}
