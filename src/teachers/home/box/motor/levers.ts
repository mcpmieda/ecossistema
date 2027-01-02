import type { LeversV1, ScreenMovesV1 } from '../../../../../shared/teachers/board-v1';

/** A number that changes the drawing: what it goes through, and how it goes when nobody pulls it. */
export type LeverV1 = {
  id: string;
  name: string;
  unit: string;
  from: number;
  to: number;
  start: number;
  /** 0: any number between the two. */
  step: number;
  /** There and back, around and around, or once to the end. */
  goes: 'back' | 'around' | 'once' | null;
  /** How many seconds a whole trip takes. */
  every: number;
  /** One touch at a time: steps, answers and what is hidden. */
  taps: boolean;
};

const PARTS = {
  back: (trip: number) => (1 - Math.cos(2 * Math.PI * trip)) / 2,
  around: (trip: number) => trip % 1,
  once: (trip: number) => Math.min(trip, 1),
};

/** The nearest place where the lever may stay. */
export function settled({ from, to, step }: LeverV1, value: number): number {
  const placed = step ? from + Math.round((value - from) / step) * step : value;
  const held = Math.min(Math.max(placed, Math.min(from, to)), Math.max(from, to));
  // 0.1 + 0.2 is shown to a class.
  return Number(held.toFixed(6));
}
/** Where it is at this part of its trip, from 0 to 1. */
export const valueAt = (lever: LeverV1, trip: number): number =>
  settled(lever, lever.from + (lever.to - lever.from) * PARTS[lever.goes ?? 'once'](trip));
/** And the part of the trip at which it is there, to go on from where it was left. */
export function tripOf({ from, to, goes }: LeverV1, value: number): number {
  const part = (value - from) / (to - from);
  return goes === 'back' ? Math.acos(1 - 2 * part) / (2 * Math.PI) : part;
}
/** As it is read: "25,5°", "12 m". */
export const readOf = ({ unit }: LeverV1, value: number): string => {
  const number = value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return /^[a-z]/iu.test(unit) ? `${number} ${unit}` : number + unit;
};

export type Held = ReturnType<typeof holdLevers>;
/** Where the levers of a screen are, which is all there is to know of it. */
export function holdLevers(levers: readonly LeverV1[], moves: ScreenMovesV1, given: LeversV1) {
  const at: Record<string, number> = {};
  const trips = new Map<string, number>();
  const put = (next: LeversV1): boolean => {
    let isNew = false;
    for (const lever of levers) {
      const value = next[lever.id];
      if (value === undefined || !Number.isFinite(value)) continue;
      const placed = settled(lever, value);
      if (placed === at[lever.id]) continue;
      at[lever.id] = placed;
      trips.set(lever.id, tripOf(lever, placed));
      isNew = true;
    }
    return isNew;
  };
  const starts = levers.map((lever): [string, number] => [
    lever.id,
    // A still screen says at once all that it has to say.
    moves === 'still' && lever.taps && lever.goes ? lever.to : lever.start,
  ]);
  put(Object.fromEntries(starts));
  put(given);
  return {
    at: at as LeversV1,
    put,
    /** As the time passes, but for the ones that a finger holds. */
    goOn(seconds: number, held: ReadonlySet<string>): boolean {
      let isNew = false;
      for (const lever of levers) {
        if (!lever.goes || held.has(lever.id)) continue;
        const trip = (trips.get(lever.id) ?? 0) + seconds / lever.every;
        trips.set(lever.id, lever.goes === 'once' ? trip : trip % 1);
        const value = valueAt(lever, trip);
        isNew ||= value !== at[lever.id];
        at[lever.id] = value;
      }
      return isNew;
    },
  };
}
