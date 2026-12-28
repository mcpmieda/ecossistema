import { useState } from 'react';
import type { SchoolClass, Student } from '../sample-data';

/** Who sits on each seat, from the front row, left to right; null on an empty one. */
export type Seating = readonly (string | null)[];

/** The seats of a row of the map. */
export const PER_ROW = 6;
/** The first desk of the line by the door, the last of the front row, is the sheriff's: it always
 * stays empty, and nobody is placed on it. */
export const SHERIFF_SEAT = PER_ROW - 1;
/** The pictures of the room go from four to seven rows. */
const ROWS = { least: 4, most: 7 };
/** The rows of desks a class of this size needs, with the sheriff's and at least one more for
 * whoever enrols next. */
const rowsFor = (students: number) =>
  Math.min(ROWS.most, Math.max(ROWS.least, Math.ceil((students + 2) / PER_ROW)));

/** The arrangement as the class is now: nobody who has a seat moves, whoever left frees theirs and
 * whoever has none yet takes the first free one. With nothing arranged it is the call order. */
export function seated(arranged: Seating, students: readonly Student[]): Seating {
  const enrolled = new Set(students.map(({ id }) => id));
  const seats = Array.from({ length: rowsFor(students.length) * PER_ROW }, (_, seat) => {
    const id = arranged[seat] ?? null;
    return id !== null && enrolled.has(id) ? id : null;
  });
  const free = seats.flatMap((id, seat) => (id === null && seat !== SHERIFF_SEAT ? [seat] : []));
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
export const seatName = (seat: number) => {
  const line = PER_ROW - (seat % PER_ROW);
  return `${Math.floor(seat / PER_ROW) + 1}ª carteira da ${line === 1 ? 'fila da porta' : `${line}ª fila`}`;
};

type Arranged = { now: Seating; before: Seating[] };
/** How each class sits, with the last thirty changes to go back on. A class has one map, whatever
 * the subject. Only in memory: students' data is never kept in the browser. */
export function useSeating({ label, students }: SchoolClass) {
  const [maps, setMaps] = useState<Record<string, Arranged>>({});
  /** The classes whose invented newcomer has already enrolled. */
  const [joined, setJoined] = useState<string[]>([]);
  const waiting = !joined.includes(label) && students.some((student) => student.newcomer);
  const enrolled = waiting ? students.filter((student) => !student.newcomer) : students;
  const order = seated([], enrolled);
  const { now: arranged, before } = maps[label] ?? { now: order, before: [] };
  const now = seated(arranged, enrolled);
  const show = (next: Seating) =>
    setMaps({ ...maps, [label]: { now: next, before: [...before.slice(-29), now] } });
  const last = before.at(-1);
  return {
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
