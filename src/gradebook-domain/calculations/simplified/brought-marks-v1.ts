import {
  BROUGHT_ACTIVITIES_SLOT_V1,
  type SimplifiedInstrumentFactV1,
  type SimplifiedInstrumentSlotV1,
} from './resolve-simplified-academic-engine-v1';

/** `observed`: a blank one the teacher marked as not done. */
type FactV1 = SimplifiedInstrumentFactV1 & { readonly observed?: boolean };

/**
 * A trimester of a subject for a student who changed class with the lessons going: what the class
 * they left has (`brought`: the assessments, and the activities together in their own place) adds to
 * what the new one gives, and each part stops at what it is worth (owner decision of 29/12/2026).
 */
export function withBroughtMarksV1<Fact extends FactV1>(
  own: readonly Fact[],
  brought: readonly Fact[],
  /** What the activities of the trimester are worth together. */
  qualitativeMilli: number,
): {
  /** The class's own, each assessment with what came to it. */
  readonly own: readonly Fact[];
  /** The activities that came, as much of them as still fits; null when none did. */
  readonly activities: Fact | null;
  /** The parts that went over and stopped. */
  readonly stopped: readonly SimplifiedInstrumentSlotV1[];
} {
  const stopped: SimplifiedInstrumentSlotV1[] = [];
  const upTo = (slot: SimplifiedInstrumentSlotV1, valueMilli: number, mostMilli: number) => {
    if (valueMilli > mostMilli) stopped.push(slot);
    return Math.min(valueMilli, mostMilli);
  };
  const summed = own.map((fact): Fact => {
    const other = brought.find(({ slot }) => slot === fact.slot);
    if (!other) return fact;
    if (other.valueMilli === null) return { ...fact, observed: true };
    const mine = fact.valueMilli ?? 0;
    return {
      ...fact,
      observed: true,
      // Only the better of two parallel tests can take the place of the assessments.
      valueMilli:
        fact.slot === 3
          ? Math.max(mine, other.valueMilli)
          : upTo(fact.slot, mine + other.valueMilli, fact.maximumMilli ?? 0),
    };
  });
  const others = brought.find(({ slot }) => slot === BROUGHT_ACTIVITIES_SLOT_V1);
  const typed = own.reduce(
    (sum, { slot, valueMilli }) => sum + (slot >= 11 ? (valueMilli ?? 0) : 0),
    0,
  );
  const activities = others && {
    ...others,
    valueMilli:
      others.valueMilli === null
        ? null
        : upTo(BROUGHT_ACTIVITIES_SLOT_V1, others.valueMilli, qualitativeMilli - typed),
  };
  return { own: summed, activities: activities ?? null, stopped };
}

/** What the activities a student who changed class was graded in are worth together: what they had no
 * grade in before they came does not count against them. */
export function broughtQualitativeMaximumV1(
  own: readonly FactV1[],
  activities: FactV1,
  qualitativeMilli: number,
): number {
  const graded = own.filter(
    ({ slot, valueMilli, observed }) => slot >= 11 && (valueMilli !== null || observed === true),
  );
  const worth = [...graded, activities].reduce((sum, fact) => sum + (fact.maximumMilli ?? 0), 0);
  return Math.min(worth, qualitativeMilli);
}
