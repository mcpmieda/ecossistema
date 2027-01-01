import { useEffect, useRef, useState } from 'react';
import { PT_BR_COLLATOR_V1 } from '../../../shared/locale-format-v1';
import { SCHOOL, type SchoolClass, type Student } from '../school';
import { PortalAwayError, REFUSALS, saveChange } from '../server';
import { deviceOwner, deviceStore, keepIn } from './device';
import { together } from './measures';
import { desksOf } from './plans';

/** Who sits on each seat, from the front row, left to right; null on an empty one. */
export type Seating = readonly (string | null)[];
/** Who is for now on a seat that somebody else has, in the order they came. */
export type Sharing = readonly { id: string; seat: number }[];
/** A class while its godparent arranges it. The school only has it once nobody shares a seat (BN-DEC-196). */
export type Arrangement = { seats: Seating; sharing: Sharing };
/** As many as one seat shows and a finger tells apart. */
export const MOST_ON_SEAT = 3;

/** The desks of a room: how many in a row, how many in all and the sheriff's, the first of the line
 * by the door, which always stays empty: nobody is placed on it. */
export type Desks = ReturnType<typeof desksOf>;

/** Whether the teacher is one of the class's godparents: nobody else moves a student (BN-DEC-196). */
export const arranges = ({ godparents }: Pick<SchoolClass, 'godparents'>) =>
  godparents.some(({ oid }) => oid === SCHOOL.teacher.oid);

/** Who moves the students of a class, for a teacher who does not. */
export const whoArranges = ({ godparents }: Pick<SchoolClass, 'godparents'>) =>
  godparents.length
    ? `Só quem é padrinho da turma muda os lugares: ${together.format(godparents.map(({ name }) => name))}.`
    : 'Esta turma ainda não tem padrinho: ninguém muda os lugares.';

/** The arrangement as the class is now: nobody who has a seat moves, whoever left frees theirs and
 * whoever has none yet takes the first free one, by the call: who came last is the last of it. With nothing
 * arranged it is the alphabetical order. Whoever shares a seat waits there. */
export function seated(
  arranged: Seating,
  students: readonly Student[],
  { seats: desks, sheriff }: Desks,
  sharing: Sharing = [],
): Seating {
  const enrolled = new Set(students.map(({ id }) => id));
  // A class larger than its room, with the sheriff's desk, takes the floor before the desks too.
  const length = Math.max(desks, students.length + 1);
  const seats = Array.from({ length }, (_, seat) => {
    const id = arranged[seat] ?? null;
    return id !== null && enrolled.has(id) ? id : null;
  });
  const free = seats.flatMap((id, seat) => (id === null && seat !== sheriff ? [seat] : []));
  const coming = arranged.length
    ? students
    : [...students].sort((a, b) => PT_BR_COLLATOR_V1.compare(a.name, b.name));
  const placed = new Set([...seats, ...sharing.map(({ id }) => id)]);
  for (const { id } of coming) if (!placed.has(id)) seats[free.shift()!] = id;
  return seats;
}
/** The same while seats are shared: of whoever left, the seat is of who shared it. */
function arrangedNow(
  { seats: arranged, sharing }: Arrangement,
  students: readonly Student[],
  desks: Desks,
): Arrangement {
  const here = sharing.filter(({ id }) => students.some((student) => student.id === id));
  const seats = [...seated(arranged, students, desks, here)];
  const still = here.filter(({ id, seat }) => {
    if (seats[seat] !== null) return true;
    seats[seat] = id;
    return false;
  });
  return { seats, sharing: still };
}
/** Where a student is. */
export const seatOf = ({ seats, sharing }: Arrangement, id: string): number =>
  sharing.find((one) => one.id === id)?.seat ?? seats.indexOf(id);
/** Who is on a seat, in the order they came. */
export const onSeat = ({ seats, sharing }: Arrangement, seat: number): string[] => [
  ...(seats[seat] ? [seats[seat]] : []),
  ...sharing.filter((one) => one.seat === seat).map(({ id }) => id),
];
/** The desks nobody sits at. */
export const freeDesks = (seating: Seating) =>
  seating.flatMap((id, seat) => (id === null ? [seat] : []));
/** A student goes to a seat. Whoever is there stays, and both share it until one of them goes to another; the one left
 * is of who shared it. */
export function placed(now: Arrangement, id: string, to: number): Arrangement {
  const from = now.seats.indexOf(id);
  const next = now.sharing.find(({ seat }) => seat === from);
  const seats = now.seats.map((one, seat) => (seat === from ? (next?.id ?? null) : one));
  const sharing = now.sharing.filter((one) => one.id !== id && one !== next);
  if (seats[to] !== null) return { seats, sharing: [...sharing, { id, seat: to }] };
  seats[to] = id;
  return { seats, sharing };
}
/** Each of two students in the place of the other. */
export function swapped({ seats, sharing }: Arrangement, one: string, two: string): Arrangement {
  const other = (id: string) => (id === one && two) || (id === two && one) || id;
  return {
    seats: seats.map((id) => id && other(id)),
    sharing: sharing.map(({ id, seat }) => ({ id: other(id), seat })),
  };
}
/** As the school says it: a line goes from the front to the back, and the first is by the door. */
export const seatName = (seat: number, { across, seats, sheriff }: Desks) => {
  if (seat >= seats) return `${seat - seats + 1}ª vaga à frente das carteiras`;
  const line = Math.abs((seat % across) - sheriff) + 1;
  const place = `${Math.floor(seat / across) + 1}ª carteira da`;
  return line === 1 ? `${place} fila da porta` : `${place} ${line}ª fila`;
};

/** How a godparent left a class on this page. */
type Arranged = {
  now: Arrangement;
  before: readonly Arrangement[];
  /** What the school had then: with another there, somebody else arranged the class, and theirs is shown. */
  over: Seating;
  /** The school does not have it yet: a seat is shared, it has just changed or the internet is away. Until then it stays
   * on this device too, also with the page closed. */
  isUnsent: boolean;
};
export const isSame = (one: Seating | Arrangement, other: Seating | Arrangement) =>
  JSON.stringify(one) === JSON.stringify(other);
/** A moment without another change saves the map. */
const PAUSE_MS = 900;
/** What did not go, with the internet there, goes again by itself. */
const AGAIN_MS = 20_000;
/** The changes to go back on, with the one that is there. */
const KEPT = 30;
const LATE = 'O mapa desta turma mudou em outro lugar: o que esperava neste aparelho não entrou.';

/** Why a map did not go, and what becomes of it. */
function awayTold(cause: unknown): string {
  let why = 'A escola não respondeu';
  if (cause instanceof PortalAwayError && cause.status === 429) why = 'Muita coisa ao mesmo tempo';
  if (!navigator.onLine) why = 'Sem internet';
  return `${why}: o mapa está guardado neste aparelho e vai sozinho.`;
}

const keptName = (classId: string) => `carteiras ${deviceOwner()} ${classId}`;
function openKept(): Record<string, Arranged> {
  const all = SCHOOL.classes.filter(arranges).map(({ classId }) => {
    const kept = deviceStore()?.getItem(keptName(classId));
    return [classId, kept && { ...(JSON.parse(kept) as Arranged), before: [] }] as const;
  });
  return Object.fromEntries(all.flatMap(([classId, kept]) => (kept ? [[classId, kept]] : [])));
}
function keep(maps: Readonly<Record<string, Arranged>>): void {
  for (const { classId } of SCHOOL.classes) {
    const shown = maps[classId];
    if (shown?.isUnsent)
      keepIn(deviceStore(), keptName(classId), JSON.stringify({ ...shown, before: [] }));
    else deviceStore()?.removeItem(keptName(classId));
  }
}

/** How each class sits, with the last thirty changes to go back on. A class has one map, whatever
 * the subject: its godparents arrange it, and every teacher of the class sees it. */
export function useSeating({ classId, room, seats }: SchoolClass, students: readonly Student[]) {
  const desks = desksOf(room);
  const [maps, setMaps] = useState(openKept);
  /** Why the last change of a class is not in the school. */
  const [trouble, setTrouble] = useState<{ classId: string; line: string } | null>(null);
  const timers = useRef(new Map<string, number>());
  const later = useRef(0);
  const inSchool = { seats: seated(seats, students, desks), sharing: [] };
  const order = { seats: seated([], students, desks), sharing: [] };
  const mine = maps[classId];
  const isBehind =
    mine !== undefined && !isSame(mine.over, seats) && !isSame(mine.now.seats, seats);
  const { now: arranged, before } = mine && !isBehind ? mine : { now: inSchool, before: [] };
  const now = arrangedNow(arranged, students, desks);
  useEffect(() => keep(maps), [maps]);

  /** Of any class: the answer may come, and the internet may be back, with another one open. */
  const save = async (of: string, next: Seating) => {
    const { id } = SCHOOL.classes.find((group) => group.classId === of)!;
    let why: unknown;
    const answer = await saveChange({ operation: 'seats', id, seats: next }).catch(
      (cause: unknown) => {
        why = cause;
        return null;
      },
    );
    const isSaved = answer?.state === 'saved';
    if (isSaved) for (const group of SCHOOL.classes) if (group.classId === of) group.seats = next;
    setMaps(({ [of]: shown, ...others }) => {
      // What the school refused is not the map of the class.
      if (!shown || answer?.state === 'refused') return others;
      if (!isSaved) return { ...others, [of]: shown };
      // It may have changed again meanwhile.
      const isUnsent = !isSame(shown.now, { seats: next, sharing: [] });
      return { ...others, [of]: { ...shown, over: next, isUnsent } };
    });
    const isRefused = answer?.state === 'refused';
    const line = isRefused ? REFUSALS[answer.reason] : awayTold(why);
    setTrouble(isSaved ? null : { classId: of, line });
    if (!isSaved && !isRefused) {
      clearTimeout(later.current);
      later.current = window.setTimeout(() => latest.current(), AGAIN_MS);
    }
    return isSaved;
  };
  const show = (next: Arrangement, kept: readonly Arrangement[]) => {
    setMaps({ ...maps, [classId]: { now: next, before: kept, over: seats, isUnsent: true } });
    setTrouble(null);
    clearTimeout(timers.current.get(classId));
  };
  /** With a seat that is shared, nothing goes to the school yet. */
  const change = (next: Arrangement, kept: readonly Arrangement[]) => {
    show(next, kept);
    if (next.sharing.length) return;
    timers.current.set(
      classId,
      window.setTimeout(() => void save(classId, next.seats), PAUSE_MS),
    );
  };
  const again = () => {
    for (const [of, { now: next, over, isUnsent }] of Object.entries(maps)) {
      const there = SCHOOL.classes.find((group) => group.classId === of)!.seats;
      if (isUnsent && !next.sharing.length && isSame(over, there)) void save(of, next.seats);
    }
  };
  const latest = useRef(again);
  latest.current = again;
  useEffect(() => {
    const retry = () => latest.current();
    retry();
    addEventListener('online', retry);
    return () => {
      removeEventListener('online', retry);
      clearTimeout(later.current);
    };
  }, []);
  const isLate = isBehind && mine.isUnsent;
  useEffect(() => {
    if (!isLate) return;
    clearTimeout(timers.current.get(classId));
    setMaps(({ [classId]: _, ...others }) => others);
    setTrouble({ classId, line: LATE });
  }, [classId, isLate]);

  /** The same one while nobody moves, for the room not to be drawn again. */
  const there = now.sharing.length ? inSchool.seats : now.seats;
  const steady = useRef(there);
  if (!isSame(steady.current, there)) steady.current = there;
  const last = before.at(-1);
  const kept = [...before.slice(1 - KEPT), now];
  return {
    desks,
    /** With each one on a seat of their own: as the school has it while one is shared. */
    seating: steady.current,
    arrangement: now,
    trouble: trouble?.classId === classId ? trouble.line : null,
    onMove: (student: string, to: number) => change(placed(now, student, to), kept),
    onUndo: last ? () => change(last, before.slice(0, -1)) : undefined,
    onAlphabetical: isSame(now, order) ? undefined : () => change(order, kept),
    /** An arrangement from before, for whoever is in the class now; whether the school has it or, with a shared seat,
     * waits for it. */
    onArrange: async (old: Arrangement) => {
      const next = arrangedNow(old, students, desks);
      show(next, kept);
      return next.sharing.length > 0 || save(classId, next.seats);
    },
  };
}
