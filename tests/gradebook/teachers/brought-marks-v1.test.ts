import { describe, expect, it } from 'vitest';
import { withBroughtMarksV1 } from '../../../src/gradebook-domain/calculations/simplified/brought-marks-v1';
import {
  resolveSimplifiedTermV1,
  type SimplifiedInstrumentSlotV1,
} from '../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';

const NOTHING = { first: null, second: null, parallel: null, activities: null };
const fact = (
  slot: SimplifiedInstrumentSlotV1,
  maximumMilli: number | null,
  valueMilli: number | null,
) => ({
  slot,
  maximumMilli,
  valueMilli,
});
/** The class the student came into: two activities, one of them done. */
const here = [
  fact(1, 8500, null),
  fact(2, 5000, 4000),
  fact(3, null, null),
  fact(11, 5000, 3500),
  fact(12, 6500, null),
];
const total = (brought: typeof NOTHING | Record<keyof typeof NOTHING, number | null>) => {
  const { instruments, stopped } = withBroughtMarksV1(here, brought, 16_500);
  return { points: resolveSimplifiedTermV1({ term: 1, instruments }).rawMilli, stopped };
};

describe('the grades of the class a student left', () => {
  it('add to those of the new one', () => {
    expect(total(NOTHING)).toEqual({ points: 7500, stopped: [] });
    expect(total({ ...NOTHING, first: 6000, activities: 4000 })).toEqual({
      points: 17_500,
      stopped: [],
    });
  });
  it('stop at what each part is worth, and say which one did', () => {
    expect(total({ ...NOTHING, second: 3000 })).toEqual({ points: 8500, stopped: ['second'] });
    expect(total({ ...NOTHING, activities: 14_000 })).toEqual({
      points: 20_500,
      stopped: ['activities'],
    });
    // Just the whole of it is not over.
    expect(total({ ...NOTHING, activities: 13_000 }).stopped).toEqual([]);
  });
  it('takes the better of the two parallel tests', () => {
    const { instruments } = withBroughtMarksV1(
      [...here.filter(({ slot }) => slot !== 3), fact(3, null, 5000)],
      { ...NOTHING, parallel: 7000 },
      16_500,
    );
    expect(instruments.find(({ slot }) => slot === 3)!.valueMilli).toBe(7000);
  });
});
