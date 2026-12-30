import { describe, expect, it } from 'vitest';
import {
  broughtQualitativeMaximumV1,
  withBroughtMarksV1,
} from '../../../src/gradebook-domain/calculations/simplified/brought-marks-v1';
import {
  BROUGHT_ACTIVITIES_SLOT_V1,
  resolveSimplifiedTermV1,
  type SimplifiedInstrumentFactV1,
  type SimplifiedInstrumentSlotV1,
} from '../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

const QUALITATIVE = POINTS_V1.terms[0].qualitativeMilli;
const fact = (
  slot: SimplifiedInstrumentSlotV1,
  maximumMilli: number | null,
  valueMilli: number | null,
): SimplifiedInstrumentFactV1 => ({ slot, maximumMilli, valueMilli });
const activities = (maximumMilli: number, valueMilli: number | null) =>
  fact(BROUGHT_ACTIVITIES_SLOT_V1, maximumMilli, valueMilli);
/** The class the student came into: two activities, one of them done. */
const here = [
  fact(1, 8500, null),
  fact(2, 5000, 4000),
  fact(3, null, null),
  fact(11, 5000, 3500),
  fact(12, 6500, null),
];
const total = (...brought: SimplifiedInstrumentFactV1[]) => {
  const { own, activities: came, stopped } = withBroughtMarksV1(here, brought, QUALITATIVE);
  const instruments = came ? [...own, came] : own;
  return {
    points: resolveSimplifiedTermV1({ term: 1, instruments, points: POINTS_V1 }).rawMilli,
    stopped,
  };
};

describe('the grades of the class a student left', () => {
  it('add to those of the new one', () => {
    expect(total()).toEqual({ points: 7500, stopped: [] });
    expect(total(fact(1, 8500, 6000), activities(5000, 4000))).toEqual({
      points: 17_500,
      stopped: [],
    });
  });
  it('stop at what each part is worth, and say which one did', () => {
    expect(total(fact(2, 5000, 3000))).toEqual({ points: 8500, stopped: [2] });
    expect(total(activities(16_500, 14_000))).toEqual({
      points: 20_500,
      stopped: [BROUGHT_ACTIVITIES_SLOT_V1],
    });
    // Just the whole of it is not over.
    expect(total(activities(16_500, 13_000)).stopped).toEqual([]);
  });
  it('takes the better of the two parallel tests', () => {
    const own = here.map((item) => (item.slot === 3 ? fact(3, null, 5000) : item));
    const { own: summed } = withBroughtMarksV1(own, [fact(3, null, 7000)], QUALITATIVE);
    expect(summed.find(({ slot }) => slot === 3)!.valueMilli).toBe(7000);
  });
  it('keeps “Não fez” of the other class as not done, and not as a blank', () => {
    const blank = { ...fact(1, 8500, null), observed: false };
    const { own } = withBroughtMarksV1([blank], [{ ...blank, observed: true }], QUALITATIVE);
    expect(own).toEqual([{ ...blank, observed: true }]);
  });
  it('does not count against them what the class did before they came', () => {
    const came = activities(5000, 4000);
    // The 5 points done here and the 5 brought, not the 6,5 of the activity they were not here for.
    expect(broughtQualitativeMaximumV1(here, came, QUALITATIVE)).toBe(10_000);
    expect(broughtQualitativeMaximumV1(here, activities(16_500, 9000), QUALITATIVE)).toBe(
      QUALITATIVE,
    );
  });
});
