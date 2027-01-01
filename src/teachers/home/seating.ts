import { useRef, useState } from 'react';
import { SCHOOL, type SchoolClass, type Student } from '../school';
import { saveChange } from '../server';
import { desksOf } from './plans';

/** Who sits on each seat, from the front row, left to right; null on an empty one. */
export type Seating = readonly (string | null)[];

/** The desks of a room: how many in a row, how many in all and the sheriff's, the first of the line
 * by the door, which always stays empty: nobody is placed on it. */
export type Desks = ReturnType<typeof desksOf>;

/** The arrangement as the class is now: nobody who has a seat moves, whoever left frees theirs and
 * whoever has none yet takes the first free one. With nothing arranged it is the call order. */
export function seated(
  arranged: Seating,
  students: readonly Student[],
  { seats: desks, sheriff }: Desks,
): Seating {
  const enrolled = new Set(students.map(({ id }) => id));
  // A class larger than its room, with the sheriff's desk, takes the floor before the desks too.
  const length = Math.max(desks, students.length + 1);
  const seats = Array.from({ length }, (_, seat) => {
    const id = arranged[seat] ?? null;
    return id !== null && enrolled.has(id) ? id : null;
  });
  const free = seats.flatMap((id, seat) => (id === null && seat !== sheriff ? [seat] : []));
  for (const { id } of students) if (!seats.includes(id)) seats[free.shift()!] = id;
  return seats;
}
/** The desks nobody sits at. */
export const freeDesks = (seating: Seating) =>
  seating.flatMap((id, seat) => (id === null ? [seat] : []));
/** The student of one seat goes to the other, and whoever was there takes the first. */
export const moved = (seating: Seating, from: number, to: number): Seating =>
  seating.map((id, seat) => {
    if (seat === from) return seating[to]!;
    return seat === to ? seating[from]! : id;
  });
/** As the school says it: a line goes from the front to the back, and the first is by the door. */
export const seatName = (seat: number, { across, seats, sheriff }: Desks) => {
  if (seat >= seats) return `${seat - seats + 1}ª vaga à frente das carteiras`;
  const line = Math.abs((seat % across) - sheriff) + 1;
  const place = `${Math.floor(seat / across) + 1}ª carteira da`;
  return line === 1 ? `${place} fila da porta` : `${place} ${line}ª fila`;
};

type Arranged = { now: Seating; before: Seating[] };
/** A moment without another change saves the map. */
const PAUSE_MS = 900;
/** How each class sits, with the last thirty changes to go back on. A class has one map, whatever
 * the subject, and the other teachers of the class see it. */
export function useSeating(
  { id, classId, room, seats }: SchoolClass,
  students: readonly Student[],
) {
  const desks = desksOf(room);
  const [maps, setMaps] = useState<Record<string, Arranged>>({});
  const timers = useRef(new Map<string, number>());
  const order = seated([], students, desks);
  const { now: arranged, before } = maps[classId] ?? { now: seats, before: [] };
  const now = seated(arranged, students, desks);
  const save = async (next: Seating) => {
    for (const group of SCHOOL.classes) if (group.classId === classId) group.seats = next;
    // shortcut: a map that could not be saved stays only on this page, and goes with the next
    // change; tell the teacher if it ever happens in practice.
    const answer = await saveChange({ operation: 'seats', id, seats: next }).catch(() => null);
    return answer?.state === 'saved';
  };
  const show = (next: Seating, kept: Seating[]) => {
    setMaps({ ...maps, [classId]: { now: next, before: kept } });
    clearTimeout(timers.current.get(classId));
  };
  const change = (next: Seating, kept: Seating[]) => {
    show(next, kept);
    timers.current.set(
      classId,
      window.setTimeout(() => void save(next), PAUSE_MS),
    );
  };
  const last = before.at(-1);
  return {
    desks,
    seating: now,
    onMove: (from: number, to: number) => change(moved(now, from, to), [...before.slice(-29), now]),
    onUndo: last ? () => change(last, before.slice(0, -1)) : undefined,
    onCallOrder: now.some((student, seat) => student !== order[seat])
      ? () => change(order, [...before.slice(-29), now])
      : undefined,
    /** An arrangement from before, for whoever is in the class now; whether the school has it. */
    onArrange: (old: Seating) => {
      const next = seated(old, students, desks);
      show(next, [...before.slice(-29), now]);
      return save(next);
    },
  };
}
