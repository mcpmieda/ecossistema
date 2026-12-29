import type { SimplifiedInstrumentFactV1 } from './resolve-simplified-academic-engine-v1';

/**
 * What a student brings from the classes they left in the year, in one trimester of a subject, in
 * thousandths: it adds to what the new class gives, and each part stops at what it is worth (owner
 * decision of 29/12/2026). Null where nothing came.
 */
export interface BroughtMarksV1 {
  readonly first: number | null;
  readonly second: number | null;
  readonly parallel: number | null;
  readonly activities: number | null;
}
export type BroughtPartV1 = 'first' | 'second' | 'activities';

/** The points of the trimester for a student who brings some, as the calculation takes them. The
 * activities come as one, since those of the other class are not this one's. */
export function withBroughtMarksV1(
  instruments: readonly SimplifiedInstrumentFactV1[],
  brought: BroughtMarksV1,
  /** What the activities of the trimester are worth together. */
  activitiesMaximumMilli: number,
): {
  readonly instruments: readonly SimplifiedInstrumentFactV1[];
  /** The parts that went over and stopped. */
  readonly stopped: readonly BroughtPartV1[];
} {
  const stopped: BroughtPartV1[] = [];
  const sum = (part: BroughtPartV1, own: number | null, other: number | null, maximum: number) => {
    if (own === null || other === null) return own ?? other;
    if (own + other > maximum) stopped.push(part);
    return Math.min(own + other, maximum);
  };
  const at = (slot: number) => instruments.find((fact) => fact.slot === slot);
  const assessment = (slot: 1 | 2, part: 'first' | 'second'): SimplifiedInstrumentFactV1[] => {
    const own = at(slot);
    if (!own) return [];
    const maximum = own.maximumMilli ?? 0;
    return [{ ...own, valueMilli: sum(part, own.valueMilli, brought[part], maximum) }];
  };
  const parallels = [at(3)?.valueMilli ?? null, brought.parallel].filter((value) => value !== null);
  const own = instruments.filter(({ slot, valueMilli }) => slot >= 11 && valueMilli !== null);
  const typed = own.length ? own.reduce((total, fact) => total + fact.valueMilli!, 0) : null;
  const facts: SimplifiedInstrumentFactV1[] = [
    ...assessment(1, 'first'),
    ...assessment(2, 'second'),
    ...(at(3) || parallels.length
      ? [
          {
            slot: 3 as const,
            maximumMilli: at(3)?.maximumMilli ?? null,
            // Only the better of the two parallel tests can take the place of the assessments.
            valueMilli: parallels.length ? Math.max(...parallels) : null,
          },
        ]
      : []),
    {
      slot: 11,
      maximumMilli: activitiesMaximumMilli,
      valueMilli: sum('activities', typed, brought.activities, activitiesMaximumMilli),
    },
  ];
  return { instruments: facts, stopped };
}
