import type {
  PortalRefusalV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
} from '../../shared/teachers/portal-v1';
import type { Value } from '../../src/teachers/home/keeper';

export const placeOf = (group: string, part: string, student: string) =>
  `${group} ${part} ${student}`;
type Who = 'self' | 'office';

/** The grades as the school has them, saved by the rules of the server (marks-v1.ts): each only over the
 * one that was seen, all of a request or none, and who wrote each one stays written. */
export class InventedServer {
  readonly values = new Map<string, Value>();
  readonly writes: { place: string; by: Who; before: Value; after: Value }[] = [];
  /** Who is not in the class any more, and over what the grades refused in each place were typed. */
  readonly gone = new Set<string>();
  readonly refused = new Map<string, Value[]>();
  refusal: PortalRefusalV1 | null = null;

  at(place: string): Value {
    return this.values.get(place) ?? null;
  }
  write(place: string, after: Value, by: Who): void {
    this.writes.push({ place, by, before: this.at(place), after });
    this.values.set(place, after);
  }
  /** Whether a grade was ever kept in a place. */
  had(place: string, value: Value): boolean {
    const [first] = this.writes.filter((item) => item.place === place);
    const start = first ? first.before : this.at(place);
    return (
      start === value || this.writes.some((item) => item.place === place && item.after === value)
    );
  }
  private lastBy(place: string): Who {
    return this.writes.filter((item) => item.place === place).at(-1)?.by ?? 'office';
  }
  take(change: TeachersPortalChangeV1): TeachersPortalAnswerV1 {
    if (change.operation !== 'marks') throw new Error(change.operation);
    const reason =
      this.refusal ?? (change.marks.some(({ student }) => this.gone.has(student)) && 'not-yours');
    if (reason) {
      for (const { part, student, from } of change.marks) {
        const place = placeOf(change.id, part, student);
        this.refused.set(place, [...(this.refused.get(place) ?? []), from]);
      }
      return { state: 'refused', reason };
    }
    const conflicts = change.marks.flatMap(({ part, student, from, to }) => {
      const place = placeOf(change.id, part, student);
      const now = this.at(place);
      if (now === to) return [];
      if (now === from) {
        this.write(place, to, 'self');
        return [];
      }
      const by = { name: 'Alguém', as: this.lastBy(place), at: '2027-03-10T12:00:00Z' };
      return [{ part, student, now: now as number, by }];
    });
    return { state: 'saved', ...(conflicts.length && { conflicts }) };
  }
}
/** Where the browser keeps things on the device. */
export function inventedStore(): Storage {
  const kept = new Map<string, string>();
  return {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => void kept.set(key, value),
    removeItem: (key) => void kept.delete(key),
    clear: () => kept.clear(),
    key: (index) => [...kept.keys()][index] ?? null,
    get length() {
      return kept.size;
    },
  };
}
/** The same numbers for the same seed, so that a run that fails can be run again. */
export function luck(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}
