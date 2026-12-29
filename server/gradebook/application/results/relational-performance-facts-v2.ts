import { performanceResultCountsV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  BROUGHT_ACTIVITIES_SLOT_V1,
  resolveSimplifiedTermV1,
  resolveSimplifiedComponentRecoveryV1,
  recoveryToComeV1,
  type SimplifiedAcademicTermV1,
  type SimplifiedInstrumentFactV1,
  type SimplifiedTermOutcomeV1,
  type SimplifiedComponentRecoveryOutcomeV1,
  type SimplifiedRecoveryValueV1,
} from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import type {
  PerformanceCellV2,
  PerformanceModeV2,
  PerformancePeriodV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import type { YearPointsV1 } from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import { councilTotalMilliV1 } from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1';
import { resolveStudentMarkPresentationV1 } from '../../../../src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';

export interface PerformanceFactV2 extends SimplifiedInstrumentFactV1 {
  readonly term: SimplifiedAcademicTermV1;
  readonly label: string;
}
export interface PerformanceClosingV2 {
  readonly am: readonly [number | null, number | null, number | null];
  readonly rec: readonly [
    SimplifiedRecoveryValueV1,
    SimplifiedRecoveryValueV1,
    SimplifiedRecoveryValueV1,
  ];
  readonly u: number | null;
}
export const EMPTY_PERFORMANCE_CLOSING_V2: PerformanceClosingV2 = {
  am: [null, null, null],
  rec: [null, null, null],
  u: null,
};
export interface PerformanceProjectionV2 {
  readonly offerId: number;
  /** Of the class's own instruments. */
  readonly facts: readonly PerformanceFactV2[];
  /** The activities brought from the class the student left, one a trimester. */
  readonly brought: readonly PerformanceFactV2[];
  readonly terms: readonly [
    SimplifiedTermOutcomeV1 | null,
    SimplifiedTermOutcomeV1 | null,
    SimplifiedTermOutcomeV1 | null,
  ];
  readonly recovery: SimplifiedComponentRecoveryOutcomeV1 | null;
  readonly closing: PerformanceClosingV2;
  readonly points: YearPointsV1;
  /** A special student's component (`specialStudentV1`): no recovery, every grade in blue. */
  readonly special?: boolean;
}

export function performanceRecoveryCellIsRelevantV2(cell: PerformanceCellV2): boolean {
  return cell.recoveryApplicable === true || cell.state === 'repeat-failure';
}

const TERMS = [1, 2, 3] as const;

/** What of the student, or of the class, enters the calculation beside the marks. */
interface PerformanceRulesV2 {
  /** The Conselho recorded the blank recoveries as missed. */
  readonly missingRecovery?: 'NC';
  readonly regiment?: boolean;
  readonly special?: boolean;
  /** How many trimesters have their result, from the first; the others are under way. */
  readonly settledTerms?: number;
}

/** No academic formula here: incomplete structural definitions remain unavailable. */
export function projectPerformanceFactsV2(
  offerId: number,
  /** Those of the class and, in their own place, the activities the student brings from another. */
  all: readonly PerformanceFactV2[],
  closing: PerformanceClosingV2,
  points: YearPointsV1,
  { missingRecovery, regiment = false, special = false, settledTerms = 3 }: PerformanceRulesV2 = {},
): PerformanceProjectionV2 {
  const terms = TERMS.map((term) => {
    const instruments = all.filter((fact) => fact.term === term);
    if (
      ![1, 2].every((slot) =>
        instruments.some((fact) => fact.slot === slot && fact.maximumMilli !== null),
      )
    )
      return null;
    return resolveSimplifiedTermV1({ term, instruments, points, underWay: term > settledTerms });
  }) as unknown as PerformanceProjectionV2['terms'];
  const [t1, t2, t3] = terms;
  const recovery =
    t1 && t2 && t3
      ? resolveSimplifiedComponentRecoveryV1({
          terms: [t1, t2, t3],
          recovery: { 1: closing.rec[0], 2: closing.rec[1], 3: closing.rec[2] },
          points,
          missingRecovery,
          regiment,
          special,
        })
      : null;
  const isBrought = ({ slot }: PerformanceFactV2) => slot === BROUGHT_ACTIVITIES_SLOT_V1;
  return {
    offerId,
    facts: all.filter((fact) => !isBrought(fact)),
    brought: all.filter(isBrought),
    closing,
    terms,
    recovery,
    points,
    special,
  };
}

/** A value of the component against its maximum and the year's minimum. */
const meetsMinimumV2 = (
  { points, special }: PerformanceProjectionV2,
  valueMilli: number | null,
  maximumMilli: number,
) =>
  resolveStudentMarkPresentationV1({
    valueMilli,
    maximumMilli,
    annualMaximumMilli: points.annualMaximumMilli,
    minimumApprovalMilli: points.minimumApprovalMilli,
    special: special === true,
  });

type TermOutcomeV2 = PerformanceProjectionV2['terms'][number];
type CellResultV2 = { state: PerformanceCellV2['state']; valueMilli: number | null };

/** Whether the trimester, or some trimester of the year, is still under way. */
export const underWayV2 = ({ terms }: PerformanceProjectionV2, period: PerformancePeriodV2) =>
  terms.some((term) => term?.underWay && (period === 'annual' || period === term.term));
/** Whether an instrument already says something of the student: a mark, or that it was not done. */
export const isGradedV2 = ({ valueMilli, observed }: PerformanceFactV2) =>
  valueMilli !== null || observed === true;

/** The source's own result to compare with: U for the annual recovery, AM for a regular term. */
function sourceReferenceV2(
  projection: PerformanceProjectionV2,
  period: PerformancePeriodV2,
  mode: PerformanceModeV2,
): number | null {
  if (period === 'annual') return mode === 'recovery' ? projection.closing.u : null;
  return mode === 'regular' ? projection.closing.am[period - 1]! : null;
}

/** The regular result: the term's (or the year's original total) once every term is known. */
function regularResultV2(
  projection: PerformanceProjectionV2,
  period: PerformancePeriodV2,
  term: TermOutcomeV2 | null,
): CellResultV2 {
  const outcomes = period === 'annual' ? projection.terms : [term];
  if (!outcomes.every((value) => value !== null)) return { state: 'unavailable', valueMilli: null };
  const underWay = underWayV2(projection, period);
  const graded = [...projection.facts, ...projection.brought].filter(isGradedV2);
  if (underWay && !graded.some((fact) => period === 'annual' || period === fact.term))
    return { state: 'not-recorded', valueMilli: null };
  // BN-DEC-042: every result counts. "partial" only marks that some instrument is blank: in what is
  // still under way, it is one to come.
  const state =
    underWay || outcomes.every((value) => value!.coverage.missingSlots.length === 0)
      ? 'complete'
      : 'partial';
  return {
    state,
    valueMilli: period === 'annual' ? projection.recovery!.originalTotalMilli : term!.roundedMilli,
  };
}

/** The recovery result: "R/R" where the sheet has it typed, then not applicable, then the
 * recovery's own value. A student failed by the regimento takes no recovery: one left blank, and
 * the year's total after them, do not apply. */
function recoveryResultV2(
  projection: PerformanceProjectionV2,
  period: PerformancePeriodV2,
  applicable: boolean | null,
): CellResultV2 {
  // A special student takes no recovery: not even an "R/R" typed in the sheet reads as one.
  if (projection.special === true) return { state: 'not-applicable', valueMilli: null };
  const recovery = projection.recovery;
  if (period !== 'annual' && recovery?.recoveryTerms[period].source === 'RR')
    return { state: 'repeat-failure', valueMilli: null };
  if (applicable === false) return { state: 'not-applicable', valueMilli: null };
  if (applicable !== true || recovery === null) return { state: 'unavailable', valueMilli: null };
  const byRegiment = recovery.classification === 'failed-repeat';
  if (period === 'annual')
    return byRegiment
      ? { state: 'not-applicable', valueMilli: null }
      : annualRecoveryResultV2(recovery);
  const source = recovery.recoveryTerms[period].source;
  return byRegiment && source === null
    ? { state: 'not-applicable', valueMilli: null }
    : termRecoveryResultV2(source);
}

function annualRecoveryResultV2(
  recovery: NonNullable<PerformanceProjectionV2['recovery']>,
): CellResultV2 {
  if (recovery.classification === 'failed-no-show') return { state: 'no-show', valueMilli: null };
  if (recovery.postRecoveryTotalMilli === null)
    return { state: 'recovery-pending', valueMilli: null };
  return { state: 'complete', valueMilli: recovery.postRecoveryTotalMilli };
}

/** A term's REC source: "R/R" typed in the sheet, N/C, still to come, or its grade. */
function termRecoveryResultV2(value: number | 'RR' | 'NC' | null): CellResultV2 {
  if (value === 'RR') return { state: 'repeat-failure', valueMilli: null };
  if (value === 'NC') return { state: 'no-show', valueMilli: null };
  if (value === null) return { state: 'recovery-pending', valueMilli: null };
  return { state: 'complete', valueMilli: value };
}

/** A read-only proportional classification using the configured annual threshold. */
function cellLevelV2(state: PerformanceCellV2['state'], meetsMinimum: boolean | null) {
  if (state === 'repeat-failure') return 'below';
  if (meetsMinimum === null) return 'not-classified';
  return meetsMinimum ? 'at-or-above' : 'below';
}

function sourceComparisonV2(
  state: PerformanceCellV2['state'],
  sourceReferenceMilli: number | null,
  valueMilli: number | null,
) {
  if (!performanceResultCountsV2(state) || sourceReferenceMilli === null || valueMilli === null)
    return 'unavailable';
  return valueMilli === sourceReferenceMilli ? 'match' : 'mismatch';
}

/** A year's total still waiting for recoveries, as the engine has it standing
 * (`provisionalTotalMilli`), with its level against the minimum. */
function provisionalTotalV2(
  projection: PerformanceProjectionV2,
): PerformanceCellV2['provisional'] | undefined {
  const valueMilli = projection.recovery?.provisionalTotalMilli ?? null;
  if (valueMilli === null) return undefined;
  const meets = meetsMinimumV2(projection, valueMilli, projection.points.annualMaximumMilli);
  return { valueMilli, level: meets ? 'at-or-above' : 'below' };
}

/** The year's total the Council decision in force raises, if one does. */
const councilTotalV2 = (
  { recovery, points }: PerformanceProjectionV2,
  decision: number | null | undefined,
) =>
  recovery === null || decision == null
    ? null
    : councilTotalMilliV1(decision, recovery, points.minimumApprovalMilli);

export function performanceCellV2(
  projection: PerformanceProjectionV2,
  period: PerformancePeriodV2,
  mode: PerformanceModeV2,
  /** `provisional`: a year's total after the recoveries still waiting for some carries the total
   * as it stands; `noShowPending`: an N/C total says whether a recovery is still to come;
   * `recovered`: a year's total the recovery was taken for carries the total after it (only for the
   * pages that ask for them). */
  options: {
    readonly provisional?: boolean;
    readonly noShowPending?: boolean;
    readonly recovered?: boolean;
    /** The student's Council decision in force, for who asks for the year's total it raised. */
    readonly councilDecision?: number | null;
  } = {},
): PerformanceCellV2 {
  const term = period === 'annual' ? null : (projection.terms[period - 1] ?? null);
  const recovery = projection.recovery;
  const maximumMilli =
    period === 'annual'
      ? projection.points.annualMaximumMilli
      : projection.points.terms[period - 1]!.maximumMilli;
  const applicable =
    period === 'annual'
      ? (recovery?.recoveryRequired ?? null)
      : (recovery?.recoveryTerms[period].applicable ?? null);
  const base = {
    offerId: projection.offerId,
    maximumMilli,
    sourceReferenceMilli: sourceReferenceV2(projection, period, mode),
    recoveryApplicable: applicable,
  };
  const { state, valueMilli } =
    mode === 'regular'
      ? regularResultV2(projection, period, term)
      : recoveryResultV2(projection, period, applicable);
  const meetsMinimum =
    performanceResultCountsV2(state) && !underWayV2(projection, period)
      ? meetsMinimumV2(projection, valueMilli, maximumMilli)
      : null;
  const provisional =
    options.provisional === true && period === 'annual' && state === 'recovery-pending'
      ? provisionalTotalV2(projection)
      : undefined;
  const noShowPending =
    options.noShowPending === true &&
    period === 'annual' &&
    state === 'no-show' &&
    recovery !== null &&
    Object.values(recovery.recoveryTerms).some(recoveryToComeV1);
  const councilTotalMilli =
    period === 'annual' ? councilTotalV2(projection, options.councilDecision) : null;
  return {
    ...base,
    state,
    valueMilli,
    // This is a read-only proportional classification using the configured annual threshold.
    // It is not the separate central rule that determines REC eligibility.
    level: cellLevelV2(state, meetsMinimum),
    sourceComparison: sourceComparisonV2(state, base.sourceReferenceMilli, valueMilli),
    ...(provisional ? { provisional } : {}),
    ...(noShowPending ? { noShowPending: true as const } : {}),
    ...(councilTotalMilli ? { councilTotalMilli } : {}),
    ...(options.recovered === true && period === 'annual' && mode === 'regular'
      ? recoveredTotalV2(projection, applicable)
      : {}),
  };
}

/** The year's total after the recovery of a component it was taken for, once that total is whole:
 * the recovery's own cell of the year, so the two never disagree. */
function recoveredTotalV2(
  projection: PerformanceProjectionV2,
  applicable: boolean | null,
): Pick<PerformanceCellV2, 'recovered'> {
  if (applicable !== true) return {};
  const after = performanceCellV2(projection, 'annual', 'recovery');
  return after.state === 'complete' && after.valueMilli !== null && after.level !== 'not-classified'
    ? { recovered: { valueMilli: after.valueMilli, level: after.level } }
    : {};
}
