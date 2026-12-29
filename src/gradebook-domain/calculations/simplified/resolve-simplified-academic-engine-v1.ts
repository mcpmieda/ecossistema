import type {
  YearMinimumV1,
  YearPointsV1,
} from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import { meetsAnnualMinimumMilliV1 } from './resolve-student-mark-presentation-v1';

export type SimplifiedAcademicTermV1 = 1 | 2 | 3;

const SIMPLIFIED_ROUNDING_LOWER_MILLI_V1 = 300 as const;
const SIMPLIFIED_ROUNDING_UPPER_MILLI_V1 = 750 as const;

/** The activities a student who changed class brings, together: not one of the class's, so in a place
 * of their own (`withBroughtMarksV1`). */
export const BROUGHT_ACTIVITIES_SLOT_V1 = 21;
export const SIMPLIFIED_INSTRUMENT_SLOTS_V1 = [
  1,
  2,
  3,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  BROUGHT_ACTIVITIES_SLOT_V1,
] as const;
export type SimplifiedInstrumentSlotV1 = (typeof SIMPLIFIED_INSTRUMENT_SLOTS_V1)[number];

export interface SimplifiedInstrumentFactV1 {
  readonly slot: SimplifiedInstrumentSlotV1;
  readonly maximumMilli: number | null;
  readonly valueMilli: number | null;
  /** With no value: the teacher marked it as not done. */
  readonly observed?: boolean;
}

export interface SimplifiedCoverageV1 {
  readonly complete: boolean;
  readonly requiredSlots: readonly SimplifiedInstrumentSlotV1[];
  readonly resolvedSlots: readonly SimplifiedInstrumentSlotV1[];
  readonly missingSlots: readonly SimplifiedInstrumentSlotV1[];
  readonly reasons: readonly string[];
}

interface SimplifiedTermInputV1 {
  readonly term: SimplifiedAcademicTermV1;
  readonly instruments: readonly SimplifiedInstrumentFactV1[];
  readonly points: YearPointsV1;
  /** Its grades are still being typed, in a year graded in the teachers' portal: what it adds up to
   * is the total so far, which no minimum judges. */
  readonly underWay?: boolean;
}

export interface SimplifiedTermOutcomeV1 {
  readonly term: SimplifiedAcademicTermV1;
  readonly underWay: boolean;
  readonly termMaximumMilli: number;
  readonly expectedQuantitativeMaximumMilli: number;
  readonly expectedQualitativeMaximumMilli: number;
  readonly quantitativeOriginalMilli: number;
  readonly quantitativeMaximumMilli: number;
  readonly parallelMilli: number | null;
  /** Effective applicability: normal eligibility OR an explicitly recorded numeric PARA. */
  readonly parallelApplicable: boolean | null;
  readonly quantitativeConsideredMilli: number;
  readonly qualitativeOperationalMilli: number;
  readonly rawMilli: number;
  readonly roundedMilli: number;
  readonly coverage: SimplifiedCoverageV1;
}

/** A recovery's value as the sheet holds it: its grade, blank, N/C, or "R/R" typed there (only how
 * it reads: the regimento is calculated, see `regiment`). */
export type SimplifiedRecoveryValueV1 = number | null | 'NC' | 'RR';

interface SimplifiedComponentRecoveryInputV1 {
  readonly terms: readonly [
    SimplifiedTermOutcomeV1,
    SimplifiedTermOutcomeV1,
    SimplifiedTermOutcomeV1,
  ];
  readonly recovery: Readonly<Record<SimplifiedAcademicTermV1, SimplifiedRecoveryValueV1>>;
  readonly points: YearMinimumV1;
  /** What the Conselho recorded for a recovery the sheet left blank: missed (N/C). It counts only
   * where the recovery applies and is blank: a grade in the sheet always wins. */
  readonly missingRecovery?: 'NC';
  /** Failed by the school's rules (regimento): the component with a recovery that applies fails
   * by it, whatever the sheet holds, since the student does not take the recoveries. */
  readonly regiment?: boolean;
  /** A special student (`specialStudentV1`): no recovery ever applies, whatever the grades. */
  readonly special?: boolean;
}

export const SIMPLIFIED_COMPONENT_CLASSIFICATIONS_V1 = [
  'in-progress',
  'approved-direct',
  'recovery-pending',
  'approved-after-recovery',
  'not-approved',
  'failed-no-show',
  'failed-repeat',
] as const;
export type SimplifiedComponentClassificationV1 =
  (typeof SIMPLIFIED_COMPONENT_CLASSIFICATIONS_V1)[number];

export interface SimplifiedRecoveryTermOutcomeV1 {
  readonly term: SimplifiedAcademicTermV1;
  readonly applicable: boolean;
  readonly source: SimplifiedRecoveryValueV1;
  readonly replacementMilli: number | null;
}

/** Whether a trimester's recovery is still to come: it applies and the sheet has none yet ("R/R"
 * typed in it only reads so). */
export const recoveryToComeV1 = (term: SimplifiedRecoveryTermOutcomeV1): boolean =>
  term.applicable && (term.source === null || term.source === 'RR');

export interface SimplifiedComponentRecoveryOutcomeV1 {
  readonly originalTotalMilli: number;
  readonly recoveryRequired: boolean;
  readonly recoveryTerms: Readonly<
    Record<SimplifiedAcademicTermV1, SimplifiedRecoveryTermOutcomeV1>
  >;
  readonly postRecoveryTotalMilli: number | null;
  /** While some recovery is still to come and one has its grade: the total as it stands, the terms
   * that stand and the recoveries entered added up. Null otherwise. */
  readonly provisionalTotalMilli: number | null;
  readonly classification: SimplifiedComponentClassificationV1;
}

function assertMilli(value: number, label: string, allowZero = true): void {
  if (!Number.isSafeInteger(value) || value < 0 || (!allowZero && value === 0)) {
    throw new RangeError(
      `${label} must be a ${allowZero ? 'non-negative' : 'positive'} safe integer`,
    );
  }
}

export function roundSimplifiedGradeMilliV1(valueMilli: number): number {
  assertMilli(valueMilli, 'valueMilli');
  const whole = Math.floor(valueMilli / 1000) * 1000;
  const fraction = valueMilli % 1000;
  if (fraction < SIMPLIFIED_ROUNDING_LOWER_MILLI_V1) return whole;
  if (fraction < SIMPLIFIED_ROUNDING_UPPER_MILLI_V1) return whole + 500;
  return whole + 1000;
}

function instrumentMap(
  instruments: readonly SimplifiedInstrumentFactV1[],
): ReadonlyMap<SimplifiedInstrumentSlotV1, SimplifiedInstrumentFactV1> {
  const result = new Map<SimplifiedInstrumentSlotV1, SimplifiedInstrumentFactV1>();
  for (const instrument of instruments) {
    if (!SIMPLIFIED_INSTRUMENT_SLOTS_V1.includes(instrument.slot)) {
      throw new RangeError(`unsupported instrument slot ${String(instrument.slot)}`);
    }
    if (result.has(instrument.slot))
      throw new RangeError(`duplicate instrument slot ${instrument.slot}`);
    if (instrument.maximumMilli !== null)
      assertMilli(instrument.maximumMilli, 'maximumMilli', false);
    if (instrument.valueMilli !== null) assertMilli(instrument.valueMilli, 'valueMilli');
    result.set(instrument.slot, instrument);
  }
  return result;
}

function sumValues(
  slots: readonly SimplifiedInstrumentSlotV1[],
  facts: ReadonlyMap<SimplifiedInstrumentSlotV1, SimplifiedInstrumentFactV1>,
): number {
  return slots.reduce((total, slot) => total + (facts.get(slot)?.valueMilli ?? 0), 0);
}

/**
 * Points actually distributed to the qualitative activities (slots 11+): the sum of their recorded
 * maxima; null when none was distributed or one maximum is unknown. Desempenho (qualitative lens)
 * and the Portal's trimester closing measure the activities against it.
 */
export function simplifiedQualitativeRecordedMaximumV1(
  facts: readonly { readonly slot: number; readonly maximumMilli: number | null }[],
): number | null {
  const qualitative = facts.filter((fact) => fact.slot >= 11);
  if (qualitative.some((fact) => fact.maximumMilli === null)) return null;
  const total = qualitative.reduce((sum, fact) => sum + fact.maximumMilli!, 0);
  return total > 0 ? total : null;
}

export function resolveSimplifiedTermV1(input: SimplifiedTermInputV1): SimplifiedTermOutcomeV1 {
  const underWay = input.underWay === true;
  const { maximumMilli: maximum, qualitativeMilli: expectedQualitative } =
    input.points.terms[input.term - 1]!;
  const expectedQuantitative = maximum - expectedQualitative;
  const facts = instrumentMap(input.instruments);
  const av1 = facts.get(1);
  const av2 = facts.get(2);
  if (!av1 || !av2 || av1.maximumMilli === null || av2.maximumMilli === null) {
    throw new RangeError('AV1 and AV2 must exist with positive maximums');
  }

  const quantitativeSlots = [1, 2] as const;
  const qualitativeSlots = SIMPLIFIED_INSTRUMENT_SLOTS_V1.filter(
    (slot): slot is SimplifiedInstrumentSlotV1 => slot >= 11,
  ).filter((slot) => facts.has(slot));
  const quantitativeOriginal = sumValues(quantitativeSlots, facts);
  const quantitativeMaximum = av1.maximumMilli + av2.maximumMilli;
  const qualitativeOperational = sumValues(qualitativeSlots, facts);
  const totalBeforeParallel = quantitativeOriginal + qualitativeOperational;
  const parallel = facts.get(3)?.valueMilli ?? null;
  // BN-DEC-035: normal eligibility is evaluated BEFORE PARA and rounding.
  // A recorded numeric PARA (including zero) is the sole exception to eligibility.
  // While the trimester goes on, an assessment still blank is one to come, not one not done.
  const parallelEligible =
    (!underWay || [av1, av2].every((fact) => fact.valueMilli !== null || fact.observed)) &&
    !meetsAnnualMinimumMilliV1(quantitativeOriginal, expectedQuantitative, input.points) &&
    !meetsAnnualMinimumMilliV1(totalBeforeParallel, maximum, input.points);
  const parallelApplicable = parallelEligible || parallel !== null;
  // BN-DEC-035: considered = max(Q, P); an absent PARA does not take part.
  const quantitativeConsidered = Math.max(quantitativeOriginal, parallel ?? 0);
  const raw = quantitativeConsidered + qualitativeOperational;

  // An existing PARA participates when normally eligible or numerically recorded.
  // The exception is already resolved, so it never creates a missing-slot pendency.
  // Numeric zero resolves PARA; no other absence is cleared.
  const requiredSlots: SimplifiedInstrumentSlotV1[] = [
    1,
    2,
    ...(parallelApplicable && facts.has(3) ? [3 as const] : []),
    ...qualitativeSlots,
  ];
  const resolvedSlots = requiredSlots.filter(
    (slot) => facts.get(slot)?.valueMilli !== null && facts.get(slot)?.valueMilli !== undefined,
  );
  const missingSlots = requiredSlots.filter((slot) => !resolvedSlots.includes(slot));
  const reasons: string[] = [];
  for (const slot of missingSlots) reasons.push(`missing-slot:${slot}`);

  return {
    term: input.term,
    underWay,
    termMaximumMilli: maximum,
    expectedQuantitativeMaximumMilli: expectedQuantitative,
    expectedQualitativeMaximumMilli: expectedQualitative,
    quantitativeOriginalMilli: quantitativeOriginal,
    quantitativeMaximumMilli: quantitativeMaximum,
    parallelMilli: parallel,
    parallelApplicable,
    quantitativeConsideredMilli: quantitativeConsidered,
    qualitativeOperationalMilli: qualitativeOperational,
    rawMilli: raw,
    roundedMilli: roundSimplifiedGradeMilliV1(raw),
    coverage: {
      // BN-DEC-042: a blank instrument is one the student did not do, so every term result is
      // final as it stands. The missing slots stay listed: they are what marks it "Parcial".
      complete: true,
      requiredSlots,
      resolvedSlots,
      missingSlots,
      reasons,
    },
  };
}

function orderedTerms(
  terms: SimplifiedComponentRecoveryInputV1['terms'],
): Readonly<Record<SimplifiedAcademicTermV1, SimplifiedTermOutcomeV1>> {
  const result = {} as Record<SimplifiedAcademicTermV1, SimplifiedTermOutcomeV1>;
  for (const term of terms) {
    if (result[term.term]) throw new RangeError(`duplicate term ${term.term}`);
    result[term.term] = term;
  }
  if (!result[1] || !result[2] || !result[3])
    throw new RangeError('terms 1, 2, and 3 are required');
  return result;
}

type RecoveryTermInputV1 = SimplifiedComponentRecoveryInputV1['terms'][number];
type RecoverySourceV1 = SimplifiedComponentRecoveryInputV1['recovery'][SimplifiedAcademicTermV1];

/** The term's value after recovery: the recovery grade where it applies, the term grade where it
 * does not, and none while it is pending, missing, NC or RR. */
function recoveryReplacementV1(
  term: RecoveryTermInputV1,
  source: RecoverySourceV1,
  applicable: boolean,
): number | null {
  if (!applicable) return term.roundedMilli;
  return typeof source === 'number' ? source : null;
}

/** The year still under way, then the regimento, direct approval, NC, a pending recovery, and the
 * total. Every term result no longer under way is final as it stands (BN-DEC-042). */
function componentClassificationV1(facts: {
  underWay: boolean;
  failsRegiment: boolean;
  recoveryRequired: boolean;
  hasNc: boolean;
  missingApplicableRecovery: boolean;
  postRecoveryTotal: number | null;
  minimumApprovalMilli: number;
}): SimplifiedComponentClassificationV1 {
  if (facts.underWay) return 'in-progress';
  if (facts.failsRegiment) return 'failed-repeat';
  if (!facts.recoveryRequired) return 'approved-direct';
  if (facts.hasNc) return 'failed-no-show';
  if (facts.missingApplicableRecovery || facts.postRecoveryTotal === null)
    return 'recovery-pending';
  if (facts.postRecoveryTotal >= facts.minimumApprovalMilli) return 'approved-after-recovery';
  return 'not-approved';
}

export function resolveSimplifiedComponentRecoveryV1(
  input: SimplifiedComponentRecoveryInputV1,
): SimplifiedComponentRecoveryOutcomeV1 {
  const { minimumApprovalMilli } = input.points;
  assertMilli(minimumApprovalMilli, 'minimumApprovalMilli', false);
  const terms = orderedTerms(input.terms);
  const originalTotal = terms[1].roundedMilli + terms[2].roundedMilli + terms[3].roundedMilli;
  // Until every trimester has its result the year has none, and no recovery is known to apply.
  const underWay = input.terms.some((term) => term.underWay);
  const recoveryRequired =
    !underWay && input.special !== true && originalTotal < minimumApprovalMilli;

  const recoveryTerms = {} as Record<SimplifiedAcademicTermV1, SimplifiedRecoveryTermOutcomeV1>;
  let failsRegiment = false;
  for (const termNumber of [1, 2, 3] as const) {
    const term = terms[termNumber];
    const recorded = input.recovery[termNumber];
    if (typeof recorded === 'number') assertMilli(recorded, `recovery[${termNumber}]`);
    const applicable =
      recoveryRequired &&
      !meetsAnnualMinimumMilliV1(term.roundedMilli, term.termMaximumMilli, input.points);
    // The source is what the sheet holds, "R/R" typed in it included: that is only how the
    // recovery reads, and counts as one still to come. A recovery still to come that the Conselho
    // recorded as missed is N/C, blank or "R/R" alike: the Portal, which never sees "R/R", reads it
    // so too. For whom the regimento failed no recovery is to come: "R/R" stays as the sheet has it.
    const toCome = recorded === null || (recorded === 'RR' && !input.regiment);
    const source: SimplifiedRecoveryValueV1 =
      toCome && applicable && input.missingRecovery ? input.missingRecovery : recorded;
    if (applicable && input.regiment) failsRegiment = true;
    const replacement = recoveryReplacementV1(term, source, applicable);

    recoveryTerms[termNumber] = {
      term: termNumber,
      applicable,
      source,
      replacementMilli: replacement,
    };
  }

  const applied = Object.values(recoveryTerms).filter((term) => term.applicable === true);
  const hasNc = applied.some((term) => term.source === 'NC');
  const missingApplicableRecovery = applied.some(recoveryToComeV1);
  const replacements = [
    recoveryTerms[1].replacementMilli,
    recoveryTerms[2].replacementMilli,
    recoveryTerms[3].replacementMilli,
  ];
  const postRecoveryTotal = replacements.every((value): value is number => value !== null)
    ? replacements.reduce((total, value) => total + value, 0)
    : null;
  const provisionalTotal =
    postRecoveryTotal === null && applied.some((term) => typeof term.source === 'number')
      ? replacements.reduce<number>((total, value) => total + (value ?? 0), 0)
      : null;

  const classification = componentClassificationV1({
    underWay,
    failsRegiment,
    recoveryRequired,
    hasNc,
    missingApplicableRecovery,
    postRecoveryTotal,
    minimumApprovalMilli,
  });

  return {
    originalTotalMilli: originalTotal,
    recoveryRequired,
    recoveryTerms,
    postRecoveryTotalMilli: postRecoveryTotal,
    provisionalTotalMilli: provisionalTotal,
    classification,
  };
}

/**
 * Whether the grades decide the student's year: who is in the class (no status, or come from
 * another class of the school). Who left, the assisted, the special and the like have their year
 * by their status: the regimento is not theirs, and their recoveries never read "R/R".
 */
export const gradesDecideYearV1 = (status: number | null): boolean =>
  status === null || status === 7;

/**
 * A special student (status 1 in the class list) is approved by the status (BN-DEC-095): no
 * recovery applies to them, every grade of theirs reads at or above the minimum, even a zero, and
 * the Conselho does not deliberate on them.
 */
export const specialStudentV1 = (status: number | null): boolean => status === 1;

/**
 * The regimento: a student whose year leaves at least `limit` trimester recoveries (the terms
 * below the minimum in the components that closed the year below it) fails without taking them.
 * A limit of 0 means no such rule; it counts only once the class has every component's 3º
 * trimestre (`ready`), since before that the year's totals are not closed.
 */
export function resolveSimplifiedRegimentV1(
  components: readonly (SimplifiedComponentRecoveryOutcomeV1 | null)[],
  rule: { readonly limit: number; readonly ready: boolean },
): { readonly count: number; readonly fails: boolean } {
  assertMilli(rule.limit, 'limit');
  const count = components.reduce(
    (total, component) =>
      total +
      (component
        ? Object.values(component.recoveryTerms).filter((term) => term.applicable).length
        : 0),
    0,
  );
  return { count, fails: rule.ready && rule.limit > 0 && count >= rule.limit };
}
