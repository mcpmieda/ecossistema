import { Clapperboard, Projector } from 'lucide-react';
import { useRef, useState } from 'react';
import { clock, comingLessons, isoOf, SCHOOL, shortDay, type Coming, type Lesson } from '../school';
import { REFUSALS, saveChange } from '../server';
import type { Back, Done, Notebook } from './notebook';

/** What the school lends for a lesson: one class at a time has each. */
export const RESOURCES = SCHOOL.resources.map(({ id, name, kind }) => ({
  id,
  name,
  kind,
  icon: kind === 'sala' ? Clapperboard : Projector,
}));
export const nameOf = (id: string) => RESOURCES.find((item) => item.id === id)?.name ?? '';

/** A lesson on its day. */
export type Place = Pick<Coming, 'lesson' | 'day'>;
/** Who has it at a time: the class and, when it is not this teacher, whose it is. Without an id it is
 * still on its way to the school. */
export type Booking = { id: string | null; label: string; teacher?: string };
/** By time (`timeOf`), then by what is lent. */
type Bookings = Readonly<Record<string, Readonly<Record<string, Booking>>>>;
const timeOf = (day: string, { shift, slot }: Pick<Lesson, 'shift' | 'slot'>) =>
  `${day} ${shift} ${slot}`;

const SHIFTS = { M: 'matutino', T: 'vespertino' } as const;
const first = (): Bookings =>
  SCHOOL.bookings.reduce<Bookings>(
    (all, { id, resource, day, shift, lesson, oid, code, teacher }) => {
      const time = timeOf(day, { shift: SHIFTS[shift], slot: lesson });
      const whose = oid === SCHOOL.teacher.oid ? {} : { teacher: teacher.split(' ')[0]! };
      return { ...all, [time]: { ...all[time], [resource]: { id, label: code, ...whose } } };
    },
    {},
  );

/** A lesson that has ended cannot have anything booked any more. */
export const isOver = ({ lesson, day }: Place, now: number) => {
  const today = isoOf(SCHOOL.today.date);
  return day < today || (day === today && lesson.end <= now);
};

/** What is booked, from this week on. A booking shows at once and goes back if the school says that
 * another teacher was faster (`onProblem` tells it). */
export function useBookings(onProblem: (line: string) => void, notebook: Pick<Notebook, 'add'>) {
  const [bookings, setBookings] = useState<Bookings>(first);
  const latest = useRef(bookings);
  /** Given back before the school answered that they were booked. */
  const unwanted = useRef(new Set<string>());
  const put = (time: string, resource: string, booking: Booking | null) => {
    const { [resource]: _, ...rest } = latest.current[time] ?? {};
    const next = booking ? { ...rest, [resource]: booking } : rest;
    latest.current = { ...latest.current, [time]: next };
    setBookings(latest.current);
  };
  const lend = async (time: string, resource: string, { lesson, day }: Place) => {
    const { id, label } = lesson.group;
    put(time, resource, { id: null, label });
    const answer = await saveChange({
      operation: 'book',
      id,
      resource,
      day,
      lesson: lesson.slot,
    }).catch(() => null);
    const isUnwanted = unwanted.current.delete(`${time} ${resource}`);
    if (answer?.state === 'saved') {
      const held = { id: answer.booking!, label };
      put(time, resource, held);
      if (isUnwanted) void giveBack(time, resource, held);
      return;
    }
    put(time, resource, null);
    if (!answer) return onProblem('Sem internet: a reserva não foi feita.');
    onProblem(
      answer.reason === 'taken'
        ? `${nameOf(resource)} já está com outra turma nessa aula.`
        : REFUSALS[answer.reason],
    );
  };
  const giveBack = async (time: string, resource: string, held: Booking & { id: string }) => {
    put(time, resource, null);
    const answer = await saveChange({ operation: 'unbook', booking: held.id }).catch(() => null);
    // Refused, it was not theirs any more.
    if (answer) return;
    put(time, resource, held);
    onProblem('Sem internet: a reserva continua com você.');
  };
  const at = (day: string, lesson: Pick<Lesson, 'shift' | 'slot'>) =>
    bookings[timeOf(day, lesson)] ?? {};
  const change = (resource: string, place: Place, wanted?: boolean): boolean => {
    const time = timeOf(place.day, place.lesson);
    const held = latest.current[time]?.[resource];
    if (held?.teacher) return false;
    if (wanted ?? !held) {
      if (!held) void lend(time, resource, place);
    } else if (held?.id) void giveBack(time, resource, { ...held, id: held.id });
    else if (held) unwanted.current.add(`${time} ${resource}`);
    return true;
  };
  /** What was booked, or given back, to go back on while it is so. */
  const doneOf = (resource: string, place: Place, isBooked: boolean): Done => {
    const { lesson, day } = place;
    const held = () => latest.current[timeOf(day, lesson)]?.[resource];
    const about = `${nameOf(resource)} para o ${lesson.group.label}, ${shortDay(day)}, ${clock(lesson.start)}`;
    const what = `a ${isBooked ? 'reserva' : 'devolução'} de ${about}`;
    return {
      what,
      isThere: () => (isBooked ? held() !== undefined && !held()!.teacher : !held()),
      back: (): Back =>
        change(resource, place, !isBooked)
          ? { line: `Desfiz: ${what}.`, again: () => book(resource, place, isBooked) }
          : { line: `Não desfiz: ${nameOf(resource)} já está com outra pessoa.` },
    };
  };
  /** Books it for the lesson or gives it back: without `wanted`, the other of the two. What is
   * another teacher's stays theirs, and then it is false. */
  const book = (resource: string, place: Place, wanted?: boolean): boolean => {
    const isHeld = latest.current[timeOf(place.day, place.lesson)]?.[resource] !== undefined;
    const isBooked = wanted ?? !isHeld;
    if (!change(resource, place, wanted)) return false;
    if (isBooked !== isHeld) notebook.add(doneOf(resource, place, isBooked));
    return true;
  };
  return {
    at,
    /** After the school was read again. */
    renew: () => {
      latest.current = first();
      setBookings(latest.current);
    },
    book,
    /** What this teacher has booked from today on, in order. */
    mine: comingLessons(0, AHEAD.said).flatMap((coming) =>
      RESOURCES.filter(({ id }) => {
        const held = at(coming.day, coming.lesson)[id];
        return held && !held.teacher && held.label === coming.lesson.group.label;
      }).map((resource) => ({ ...coming, resource })),
    ),
  };
}
export type BookingsState = ReturnType<typeof useBookings>;

/** What can be booked, and the lesson it is for. */
export type Free = Coming & { resource: string };
type When = { group: string; weekday: number | null; date?: string; now: number };
/** As far ahead as the lessons are looked for: of a day that was said, as far as the agenda goes. */
const AHEAD = { next: 14, said: 35 };
const isOn = ({ lesson, day }: Place, { weekday, date }: Pick<When, 'weekday' | 'date'>) =>
  (weekday === null || lesson.weekday === weekday) && (!date || day === date);
/** The next lesson of a class that a wish can be booked for, and what is free then: the thing itself
 * or, of the projectors, the first nobody has. Without a lesson ahead, `none`; all taken, `taken`. */
export function placeFor(
  { at }: Pick<BookingsState, 'at'>,
  /** The id of what is wanted, or any of a kind. */
  wish: string,
  { group, now, ...when }: When,
): Free | 'none' | 'taken' {
  const wanted = RESOURCES.filter(({ id, kind }) => wish === kind || wish === id);
  const ahead = comingLessons(now, when.date ? AHEAD.said : AHEAD.next).filter(
    (coming) => coming.lesson.group.id === group && isOn(coming, when),
  );
  for (const coming of ahead) {
    const free = wanted.find(({ id }) => !at(coming.day, coming.lesson)[id]);
    if (free) return { ...coming, resource: free.id };
  }
  return ahead.length ? 'taken' : 'none';
}
/** What else the school lends, the video room for a projector and the other way round: in the same lesson or, when what
 * is wished is `taken`, in the next one where it is free. */
export function otherFor(
  bookings: Pick<BookingsState, 'at'>,
  wish: string,
  when: When,
  found: Free | 'taken',
): Free | null {
  const wished = RESOURCES.find(({ id, kind }) => wish === kind || wish === id);
  const other = wished && placeFor(bookings, wished.kind === 'sala' ? 'projetor' : 'sala', when);
  if (typeof other !== 'object') return null;
  const isSame =
    found === 'taken' || timeOf(found.day, found.lesson) === timeOf(other.day, other.lesson);
  return isSame ? other : null;
}
/** Which of the teacher's bookings is to be given back: of what is wished and, when they are said, of the
 * day and of the class. */
export const heldFor = (
  { mine }: Pick<BookingsState, 'mine'>,
  wish: string,
  { group, now, ...when }: Omit<When, 'group'> & { group: string | undefined },
) =>
  mine.filter(
    (place) =>
      [place.resource.id, place.resource.kind].includes(wish) &&
      isOn(place, when) &&
      (group === undefined || place.lesson.group.id === group) &&
      !isOver(place, now),
  );
