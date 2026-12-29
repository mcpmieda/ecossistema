import { useState } from 'react';
import type { SchoolClass, Student } from '../sample-data';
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
  { across, seats: desks, sheriff }: Desks,
): Seating {
  const enrolled = new Set(students.map(({ id }) => id));
  // A class larger than its room, with the sheriff's desk, brings more rows.
  const length = Math.max(desks, Math.ceil((students.length + 1) / across) * across);
  const seats = Array.from({ length }, (_, seat) => {
    const id = arranged[seat] ?? null;
    return id !== null && enrolled.has(id) ? id : null;
  });
  const free = seats.flatMap((id, seat) => (id === null && seat !== sheriff ? [seat] : []));
  for (const { id } of students) if (!seats.includes(id)) seats[free.shift()!] = id;
  return seats;
}
/** The student of one seat goes to the other, and whoever was there takes the first. */
export const moved = (seating: Seating, from: number, to: number): Seating =>
  seating.map((id, seat) => {
    if (seat === from) return seating[to]!;
    return seat === to ? seating[from]! : id;
  });
/** As the school says it: a line goes from the front to the back, and the first is by the door. */
export const seatName = (seat: number, { across, sheriff }: Desks) => {
  const line = Math.abs((seat % across) - sheriff) + 1;
  const place = `${Math.floor(seat / across) + 1}ª carteira da`;
  return line === 1 ? `${place} fila da porta` : `${place} ${line}ª fila`;
};

type Arranged = { now: Seating; before: Seating[] };
/** How each class sits, with the last thirty changes to go back on. A class has one map, whatever
 * the subject. Only in memory: students' data is never kept in the browser. */
export function useSeating({ label, room, students }: SchoolClass) {
  const desks = desksOf(room);
  const [maps, setMaps] = useState<Record<string, Arranged>>({});
  /** The classes whose invented newcomer has already enrolled. */
  const [joined, setJoined] = useState<string[]>([]);
  const waiting = !joined.includes(label) && students.some((student) => student.newcomer);
  const enrolled = waiting ? students.filter((student) => !student.newcomer) : students;
  const order = seated([], enrolled, desks);
  const { now: arranged, before } = maps[label] ?? { now: order, before: [] };
  const now = seated(arranged, enrolled, desks);
  const show = (next: Seating) =>
    setMaps({ ...maps, [label]: { now: next, before: [...before.slice(-29), now] } });
  const last = before.at(-1);
  return {
    desks,
    seating: now,
    onMove: (from: number, to: number) => show(moved(now, from, to)),
    onUndo: last
      ? () => setMaps({ ...maps, [label]: { now: last, before: before.slice(0, -1) } })
      : undefined,
    onCallOrder: now.some((id, seat) => id !== order[seat]) ? () => show(order) : undefined,
    onEnrol: waiting
      ? () => {
          // Kept as it stands, so the call order with one more name moves nobody.
          setMaps({ ...maps, [label]: { now, before } });
          setJoined([...joined, label]);
        }
      : undefined,
  };
}
