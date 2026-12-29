import { Clapperboard, Projector, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { LESSONS, TODAY, type Lesson } from '../sample-data';

/** What the school lends for a lesson: one class at a time has each. */
export const RESOURCES = [
  { id: 'projetor-1', name: 'Projetor 1', icon: Projector },
  { id: 'projetor-2', name: 'Projetor 2', icon: Projector },
  { id: 'projetor-3', name: 'Projetor 3', icon: Projector },
  { id: 'video', name: 'Sala de vídeo', icon: Clapperboard },
] as const satisfies readonly { id: string; name: string; icon: LucideIcon }[];
export type ResourceId = (typeof RESOURCES)[number]['id'];
export const nameOf = (id: ResourceId) => RESOURCES.find((item) => item.id === id)!.name;

/** Who has it at a time: the class and, when it is not this teacher, whose it is. */
export type Booking = { label: string; teacher?: string };
/** By time (`Lesson.id`), then by what is lent. */
type Bookings = Readonly<Record<string, Partial<Record<ResourceId, Booking>>>>;

/** Invented colleagues, so that not everything is free. */
const OTHERS: Bookings = {
  '1-matutino-2': { 'projetor-1': { label: '6A', teacher: 'Marcos' } },
  '1-vespertino-3': { video: { label: '9C', teacher: 'Lívia' } },
  '2-matutino-1': { 'projetor-2': { label: '7B', teacher: 'Lívia' } },
  '2-matutino-4': {
    'projetor-1': { label: '6B', teacher: 'Renato' },
    video: { label: '7A', teacher: 'Marcos' },
  },
  '2-matutino-5': { 'projetor-1': { label: '9B', teacher: 'Lívia' } },
  '2-vespertino-2': { 'projetor-3': { label: '8D', teacher: 'Renato' } },
  '2-vespertino-3': { video: { label: '6D', teacher: 'Lívia' } },
  '3-matutino-3': { 'projetor-1': { label: '7A', teacher: 'Marcos' } },
  '3-vespertino-4': { 'projetor-2': { label: '8C', teacher: 'Renato' } },
  '4-matutino-2': { video: { label: '6A', teacher: 'Marcos' } },
  '4-matutino-3': { 'projetor-3': { label: '7B', teacher: 'Lívia' } },
  '5-matutino-1': { 'projetor-1': { label: '8A', teacher: 'Renato' } },
};
const MINE: readonly (readonly [lesson: number, ResourceId])[] = [
  [3, 'projetor-1'],
  [10, 'projetor-2'],
];
const first = (): Bookings =>
  MINE.reduce<Bookings>((all, [at, resource]) => {
    const { id, group } = LESSONS[at]!;
    return { ...all, [id]: { ...all[id], [resource]: { label: group.label } } };
  }, OTHERS);

/** A lesson that has ended cannot have anything booked any more. */
export const isOver = ({ weekday, end }: Pick<Lesson, 'weekday' | 'end'>, now: number) =>
  weekday < TODAY.weekday || (weekday === TODAY.weekday && end <= now);

/** What is booked in the week. Only in memory while the design is approved. */
export function useBookings() {
  const [bookings, setBookings] = useState<Bookings>(first);
  const at = (time: string) => bookings[time] ?? {};
  return {
    at,
    /** Books it for the lesson or gives it back: without `wanted`, the other of the two. What is
     * another teacher's stays theirs. */
    book: (resource: ResourceId, { id, group }: Lesson, wanted?: boolean) =>
      setBookings((before) => {
        const { [resource]: held, ...rest } = before[id] ?? {};
        if (held?.teacher) return before;
        const next = (wanted ?? !held) ? { ...rest, [resource]: { label: group.label } } : rest;
        return { ...before, [id]: next };
      }),
    /** What this teacher has booked, in the order of the week. */
    mine: LESSONS.flatMap((lesson) =>
      RESOURCES.filter(({ id }) => {
        const held = at(lesson.id)[id];
        return held && !held.teacher;
      }).map((resource) => ({ lesson, resource })),
    ),
  };
}
export type BookingsState = ReturnType<typeof useBookings>;

/** The next lesson of a class that a wish can be booked for, and what is free then: the thing itself
 * or, of the projectors, the first nobody has. Without a lesson ahead, `none`; all taken, `taken`. */
export function placeFor(
  { at }: Pick<BookingsState, 'at'>,
  wish: ResourceId | 'projetor',
  { group, weekday, now }: { group: string; weekday: number | null; now: number },
): { lesson: Lesson; resource: ResourceId } | 'none' | 'taken' {
  const wanted = RESOURCES.filter(({ id }) =>
    wish === 'projetor' ? id.startsWith('projetor') : id === wish,
  );
  const ahead = LESSONS.filter(
    (lesson) =>
      lesson.group.id === group &&
      !isOver(lesson, now) &&
      (weekday === null || lesson.weekday === weekday),
  );
  for (const lesson of ahead) {
    const free = wanted.find(({ id }) => !at(lesson.id)[id]);
    if (free) return { lesson, resource: free.id };
  }
  return ahead.length ? 'taken' : 'none';
}
