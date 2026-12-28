import { useState } from 'react';
import type { SchoolClass, Student } from '../sample-data';
import { MAP_SEATS } from './seats';

/** Who sits on each seat, from the front row, left to right; null on an empty one. */
export type Seating = readonly (string | null)[];

/** The seats of a row of the map. */
export const PER_ROW = 6;
const SEAT_COUNT = MAP_SEATS.desk.seats.length;

export const callOrder = (students: readonly Student[]): Seating =>
  Array.from({ length: SEAT_COUNT }, (_, seat) => students[seat]?.id ?? null);
/** The student of one seat goes to the other, and whoever was there takes the first. */
export const moved = (seating: Seating, from: number, to: number): Seating =>
  seating.map((id, seat) => {
    if (seat === from) return seating[to]!;
    return seat === to ? seating[from]! : id;
  });
export const seatName = (seat: number) =>
  `${Math.floor(seat / PER_ROW) + 1}ª fila, ${(seat % PER_ROW) + 1}ª carteira`;

type Arranged = { now: Seating; before: Seating[] };
/** How each class sits, with the last thirty changes to go back on. A class has one map, whatever
 * the subject. Only in memory: students' data is never kept in the browser. */
export function useSeating({ label }: SchoolClass, students: readonly Student[]) {
  const [maps, setMaps] = useState<Record<string, Arranged>>({});
  const order = callOrder(students);
  const { now, before } = maps[label] ?? { now: order, before: [] };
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
  };
}
