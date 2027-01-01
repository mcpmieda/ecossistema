import { Button, Drawer, Popover } from '@heroui/react';
import {
  Armchair,
  CalendarCheck,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  clock,
  comingLessons,
  DAY_NAMES,
  dateOf,
  hasSchool,
  isNotKept,
  isoOf,
  lessonsOn,
  longDay,
  markOn,
  NOT_KEPT,
  SCHOOL,
  type Lesson,
  type Part,
} from '../school';
import { subjectName, subjectObjects } from '../subjects';
import { toneOf } from '../ui';
import { isOver, RESOURCES, type BookingsState, type Place } from './bookings';
import { go } from './pages';
import { useDayLine, type DayLine } from './day-line';
import { agendaDays, DayPicker, markTold, YearCalendar, type Dated } from './year-calendar';

const SHIFTS = [
  { id: 'matutino', name: 'Manhã' },
  { id: 'vespertino', name: 'Tarde' },
] as const;
const EVERY_LESSON = [SCHOOL, ...SCHOOL.lessonsBefore].flatMap(({ lessons }) => lessons ?? []);
/** A day has five lessons a shift; a sixth, on some days, only counts for whoever teaches it. */
const SLOTS = SHIFTS.map(({ id, name }) => ({
  id,
  name,
  slots: [1, 2, 3, 4, 5, 6].filter(
    (slot) =>
      slot < 6 || EVERY_LESSON.some((lesson) => lesson.shift === id && lesson.slot === slot),
  ),
}));
const TODAY = isoOf(SCHOOL.today.date);
/** So many days after a day. */
const after = (day: string, days: number) => {
  const date = dateOf(day);
  return isoOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
};
const weekdayOf = (day: string) => dateOf(day).getDay();
const mondayOf = (day: string) => after(day, -((weekdayOf(day) + 6) % 7));
/** How many weeks there is something to book in, from the one of today on: at the weekend, already the next. */
const WEEKS = 5;
const LENDS_FROM = mondayOf(weekdayOf(TODAY) % 6 ? TODAY : after(TODAY, 2));
const LENDS_UNTIL = after(LENDS_FROM, WEEKS * 7);
/** Who has what is known from this week on, and it can be booked until some weeks ahead. */
const lendsOn = (day: string) => day >= LENDS_FROM && day < LENDS_UNTIL;
const dateNumber = (day: string) => dateOf(day).getDate();
const counted = (many: number, one: string) => `${many} ${one}${many === 1 ? '' : 's'}`;
const dayName = (weekday: number) => DAY_NAMES[weekday]!.replace('-feira', '');
const lessonAt = (day: string, shift: string, slot: number) =>
  lessonsOn(day).find((lesson) => lesson.shift === shift && lesson.slot === slot);
const isNow = ({ lesson: { start, end }, day }: Place, now: number) =>
  day === TODAY && hasSchool(day) && start <= now && now < end;
const samePlace = (one: Place | undefined, { lesson, day }: Place) =>
  one?.day === day && one.lesson.id === lesson.id;
/** The lesson of now or the next one, whichever day it is. */
export const nextLesson = (now: number): Place | undefined => comingLessons(now, WEEKS * 7)[0];
/** The first lesson of a day or, by its id, one of them. */
export const lessonIn = ({ day, id }: { day: string; id?: string }): Place | undefined =>
  comingLessons(0, WEEKS * 7).find((one) => one.day === day && (!id || one.lesson.id === id));
/** "13 a 17 de abril", or "30 de março a 3 de abril", which in little room is "30 mar a 3 abr". */
function spanOf(days: readonly string[], isShort: boolean): string {
  const [first, last] = [dateOf(days[0]!), dateOf(days.at(-1)!)];
  const isOfTwo = first.getMonth() !== last.getMonth();
  const month = (date: Date) =>
    isShort && isOfTwo
      ? ` ${date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}`
      : ` de ${date.toLocaleDateString('pt-BR', { month: 'long' })}`;
  return `${first.getDate()}${isOfTwo ? month(first) : ''} a ${last.getDate()}${month(last)}`;
}
/** Where a day is in the line, or where it would be: a Sunday is at the Monday. */
const placeIn = (days: readonly string[], day: string) => {
  const at = days.findIndex((one) => one >= day);
  return at < 0 ? days.length - 1 : at;
};
/** The day of the agenda for one of the year: a Sunday has none, and it is the Monday. */
export function inAgenda(day: string): string {
  const days = agendaDays();
  return days[placeIn(days, day)]!;
}
/** What is chosen in the agenda: a day and the lesson beside it, when there is one. Asked of the robot, the day comes
 * with its week, also when it is in sight already. */
export type AgendaAt = { day: string; lesson: Place | undefined; isAsked?: boolean };
/** It opens on the next lesson or, without one, on today; in the year that is over, on its last day. */
export function agendaNow(now: number): AgendaAt {
  const lesson = nextLesson(now);
  return { day: lesson?.day ?? inAgenda(TODAY), lesson };
}
/** As many classes as are named one by one. */
const FEW_CLASSES = 4;
/** The teacher's activities by their days, each with its classes. */
function worksOf(parts: Readonly<Record<string, readonly Part[]>>): Dated[] {
  const found = new Map<string, Dated & { labels: string[] }>();
  for (const { id, label } of SCHOOL.classes)
    for (const { name, kind, from, to } of parts[id]!) {
      const day = to ?? from;
      if (kind !== 'atividade' || !day) continue;
      const key = `${day} ${name}`;
      const labels = [...(found.get(key)?.labels ?? []), label];
      const detail = labels.length > FEW_CLASSES ? `${labels.length} turmas` : labels.join(', ');
      found.set(key, { id: key, day, title: name, detail, labels });
    }
  return [...found.values()];
}
/** What closes next, the nearest first: the teacher's activities and the trimester. */
function deadlinesOf(works: readonly Dated[], phone: boolean): Dated[] {
  const closing = SCHOOL.terms.flatMap(({ id, name, state, closesOn }) =>
    state === 'open' && closesOn
      ? [
          {
            id: `trimestre ${id}`,
            day: closesOn,
            title: `Fecha o ${name}`,
            // There is no room for it beside the date.
            detail: phone ? '' : 'Último dia para notas',
          },
        ]
      : [],
  );
  return [...works.filter(({ day }) => day >= TODAY), ...closing]
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, 3);
}

/** What the lesson has booked, as small signs. */
function Signs({ held }: Readonly<{ held: ReturnType<BookingsState['at']> }>) {
  const mine = RESOURCES.filter(({ id }) => held[id] && !held[id].teacher);
  if (!mine.length) return null;
  return (
    <span className="tw-signs">
      {mine.map(({ id, name, kind, icon: Icon }) => (
        <i key={id} title={name}>
          <Icon size={12} aria-hidden="true" />
          {kind === 'sala' ? null : name.at(-1)}
        </i>
      ))}
    </span>
  );
}

function LessonButton({
  place,
  now,
  picked,
  bookings,
  onPick,
  children,
}: Readonly<{
  place: Place;
  now: number;
  picked: boolean;
  bookings: BookingsState;
  onPick: (place: Place) => void;
  children?: ReactNode;
}>) {
  const { lesson, day } = place;
  const { group, weekday, start, end } = lesson;
  return (
    <button
      type="button"
      className="tw-lesson"
      data-at={`${day} ${lesson.id}`}
      style={toneOf(group.subject)}
      aria-pressed={picked}
      aria-label={`${group.label}, ${subjectName(group.subject)}, ${dayName(weekday)} ${dateNumber(day)}, ${clock(start)} às ${clock(end)}`}
      data-now={isNow(place, now)}
      data-over={isOver(place, now) || !hasSchool(day)}
      onClick={() => onPick(place)}
    >
      <strong>{group.label}</strong>
      <span>{subjectName(group.subject)}</span>
      {children}
      <Signs held={bookings.at(day, lesson)} />
      <img src={subjectObjects(group.subject)} alt="" />
    </button>
  );
}

/** The projectors and the video room on one day, lesson by lesson: who has each, and what is free. */
function Lent({
  day,
  now,
  picked,
  bookings,
  onPick,
}: Readonly<{
  day: string;
  now: number;
  picked: Place | undefined;
  bookings: BookingsState;
  onPick: (place: Place) => void;
}>) {
  const weekday = weekdayOf(day);
  const isPicked = (shift: string, slot: number) =>
    picked?.day === day && picked.lesson.shift === shift && picked.lesson.slot === slot;
  const cell = (resource: (typeof RESOURCES)[number], shift: Lesson['shift'], slot: number) => {
    const lesson = lessonAt(day, shift, slot);
    const held = bookings.at(day, { shift, slot })[resource.id];
    if (held?.teacher)
      return (
        <span data-held="other" title={`Prof. ${held.teacher}, ${held.label}`}>
          {held.label}
        </span>
      );
    if (!lesson) return <span data-held="none" aria-label="Sem aula sua" />;
    const place = { lesson, day };
    const over = isOver(place, now) || !hasSchool(day);
    return (
      <button
        type="button"
        data-held={held ? 'mine' : 'free'}
        disabled={over}
        aria-pressed={held !== undefined}
        aria-label={`${resource.name}, ${slot}ª aula, ${lesson.group.label}: ${held ? 'reservado por você' : 'livre'}`}
        title={held ? 'Toque para devolver' : `Reservar para o ${lesson.group.label}`}
        onClick={() => {
          onPick(place);
          bookings.book(resource.id, place);
        }}
      >
        {held ? held.label : <Plus size={13} aria-hidden="true" />}
      </button>
    );
  };
  return (
    <section className="tw-lent" aria-label={`Projetores e sala de vídeo, ${dayName(weekday)}`}>
      <table>
        <thead>
          <tr>
            <th scope="col">
              {dayName(weekday)} <b>{dateNumber(day)}</b>
            </th>
            {SLOTS.map(({ id, slots }) =>
              slots.map((slot, index) => (
                <th
                  key={`${id}-${slot}`}
                  scope="col"
                  data-first={index === 0 && id === 'vespertino'}
                  data-picked={isPicked(id, slot)}
                >
                  {slot}ª
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody>
          {RESOURCES.map((resource) => {
            const { id, name, icon: Icon } = resource;
            return (
              <tr key={id}>
                <th scope="row">
                  <Icon size={15} aria-hidden="true" />
                  <span>{name}</span>
                </th>
                {SLOTS.map(({ id: shift, slots }) =>
                  slots.map((slot, index) => (
                    <td
                      key={`${shift}-${slot}`}
                      data-first={index === 0 && shift === 'vespertino'}
                      data-picked={isPicked(shift, slot)}
                    >
                      {cell(resource, shift, slot)}
                    </td>
                  )),
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

/** One lesson: when it is, its room, and what is booked for it. */
function LessonPanel({
  place,
  now,
  bookings,
  onClassroom,
  onPick,
}: Readonly<{
  place: Place;
  now: number;
  bookings: BookingsState;
  onClassroom: (group: string) => void;
  onPick: (place: Place) => void;
}>) {
  const { lesson, day } = place;
  const { group, weekday, slot, start, end } = lesson;
  const over = isOver(place, now) || !hasSchool(day);
  const held = bookings.at(day, lesson);
  const state = (id: string) => {
    const by = held[id];
    if (by?.teacher) return `Prof. ${by.teacher}, ${by.label}`;
    if (by) return 'Reservado para você';
    return over ? 'Não foi usado' : 'Livre';
  };
  return (
    <aside className="tw-panel" aria-label={`Aula do ${group.label}`}>
      <header key={`${day} ${lesson.id}`}>
        <img src={subjectObjects(group.subject)} alt="" />
        <strong>{group.label}</strong>
        <p>
          {subjectName(group.subject)}
          {group.room ? `, sala ${group.room}` : ''}
        </p>
        <p>
          {isNow(place, now) ? <em>Agora</em> : null}
          {dayName(weekday)} {dateNumber(day)}, {slot}ª aula, {clock(start)} às {clock(end)}
        </p>
      </header>
      {lendsOn(day) ? (
        <>
          <h3>Reservar para esta aula</h3>
          <ul className="tw-book">
            {RESOURCES.map(({ id, name, icon: Icon }) => {
              const taken = held[id]?.teacher !== undefined;
              const mine = held[id] !== undefined && !taken;
              return (
                <li key={id}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={mine}
                    disabled={taken || over}
                    data-taken={taken}
                    onClick={() => bookings.book(id, place)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>
                      <b>{name}</b>
                      <small key={state(id)}>{state(id)}</small>
                    </span>
                    <i aria-hidden="true">{mine ? <Check size={13} strokeWidth={3} /> : null}</i>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      <Button size="sm" onPress={() => onClassroom(group.id)}>
        <Armchair size={15} aria-hidden="true" />
        Abrir a sala
      </Button>
      {bookings.mine.length ? (
        <>
          <h3>
            Suas reservas <b>{bookings.mine.length}</b>
          </h3>
          <ul className="tw-mine">
            {bookings.mine.map(({ resource, ...of }) => {
              const { group: whose, weekday: on, slot: at } = of.lesson;
              const gone = isOver(of, now);
              return (
                <li key={`${of.day}/${of.lesson.id}/${resource.id}`} data-over={gone}>
                  <button type="button" onClick={() => onPick(of)}>
                    <b>{whose.label}</b>
                    {resource.name}
                    <small>
                      {dayName(on).slice(0, 3)} {dateNumber(of.day)}, {at}ª
                    </small>
                  </button>
                  {gone ? null : (
                    <button
                      type="button"
                      aria-label={`Devolver ${resource.name}, ${whose.label}, ${dayName(on)}`}
                      onClick={() => bookings.book(resource.id, of, false)}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </aside>
  );
}

/** A Saturday with lessons: which ones, the school's timetable does not say. */
const Saturday = () => (
  <p className="tw-saturday">
    <strong>Sábado letivo</strong> O horário deste dia não está aqui.
  </p>
);

/** The days one after the other, each with its lessons in their places where there is room for them. */
function Days({
  days,
  line,
  phone,
  day,
  now,
  picked,
  bookings,
  onDay,
  onPick,
}: Readonly<{
  days: readonly string[];
  line: DayLine;
  phone: boolean;
  day: string;
  now: number;
  picked: Place | undefined;
  bookings: BookingsState;
  onDay: (day: string) => void;
  onPick: (place: Place) => void;
}>) {
  const at = placeIn(days, day);
  /** The Tab key stops on the day that is chosen or, when it is not in sight, on the first that is. */
  const stop = line.isSeen(at) ? at : line.first;
  const walk = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const next = step && days[days.indexOf(event.currentTarget.dataset.date!) + step];
    if (!next) return;
    event.preventDefault();
    onDay(next);
    line.line.current
      ?.querySelector<HTMLElement>(`[data-date="${next}"]`)
      ?.focus({ preventScroll: true });
  };
  const lessonIn = (lesson: Lesson, on: string) => (
    <LessonButton
      place={{ lesson, day: on }}
      now={now}
      picked={samePlace(picked, { lesson, day: on })}
      bookings={bookings}
      onPick={onPick}
    >
      <time>{clock(lesson.start)}</time>
    </LessonButton>
  );
  const dayIn = (each: string, index: number) => {
    const weekday = weekdayOf(each);
    const mark = markOn(each);
    const lessons = isNotKept(each) ? '–' : `${lessonsOn(each).length} aulas`;
    const told = hasSchool(each) ? lessons : 'sem aula';
    const marked = (!phone && mark?.text) || (mark?.name ?? told);
    return (
      <>
        <button
          type="button"
          className="tw-date"
          aria-pressed={each === day}
          tabIndex={index === stop ? 0 : -1}
          data-date={each}
          data-today={each === TODAY}
          data-off={!hasSchool(each)}
          data-kind={mark?.kind}
          title={mark ? markTold(mark) : undefined}
          onClick={() => onDay(each)}
          onKeyDown={walk}
        >
          {phone ? dayName(weekday).slice(0, 3) : dayName(weekday)}
          <b>{dateNumber(each)}</b>
          <small>{weekday === 6 ? 'letivo' : marked}</small>
        </button>
        {phone || weekday < 6 ? null : <Saturday />}
        {phone || weekday === 6
          ? null
          : SLOTS.map(({ id: shift, slots }) => (
              <div key={shift} className="tw-shift">
                {slots.map((slot) => {
                  const lesson = lessonAt(each, shift, slot);
                  return <div key={slot}>{lesson ? lessonIn(lesson, each) : null}</div>;
                })}
              </div>
            ))}
      </>
    );
  };
  return (
    <fieldset aria-label="Dias">
      {/* A group that slides by itself does not stop at a day. */}
      <div
        ref={line.line}
        className="tw-line"
        style={{ '--in-sight': line.inSight } as CSSProperties}
      >
        {days.map((each, index) => (
          <div key={each} data-chosen={each === day}>
            {line.isNear(index) ? dayIn(each, index) : null}
          </div>
        ))}
      </div>
    </fieldset>
  );
}

/** "35 aulas, 2 reservas", of the days in sight. */
function toldOf(sight: readonly string[], { mine }: BookingsState): string {
  const many = sight.filter(hasSchool).flatMap(lessonsOn).length;
  const none = sight.some(isNotKept) ? 'Horário não guardado' : 'Sem aula';
  const lessons = many ? counted(many, 'aula') : none;
  // Of the weeks gone by, and of the ones far ahead, it is not known here what is booked.
  if (!sight.some(lendsOn)) return lessons;
  return `${lessons}, ${counted(mine.filter(({ day }) => sight.includes(day)).length, 'reserva')}`;
}
/** What is in sight, with the ways to another week, to today and to the year, and beside them what closes next. */
function AgendaHead({
  phone,
  day,
  sight,
  told,
  line,
  isAway,
  works,
  onDay,
  onTurn,
  onToday,
}: Readonly<{
  phone: boolean;
  day: string;
  sight: readonly string[];
  /** How much there is in those days. */
  told: string;
  line: DayLine;
  /** Today is not the day chosen, or is not in sight. */
  isAway: boolean;
  works: readonly Dated[];
  onDay: (day: string) => void;
  onTurn: (way: 1 | -1) => void;
  onToday: () => void;
}>) {
  const [isChoosing, setChoosing] = useState(false);
  return (
    <header className="tw-head">
      <h1 className="tr-letters">Agenda</h1>
      <div className="tw-tools">
        <Button size="sm" data-away={isAway} isDisabled={!isAway} onPress={onToday}>
          Hoje
        </Button>
        <Button size="sm" onPress={() => go('calendario')}>
          <CalendarRange size={15} aria-hidden="true" />
          {phone ? 'Calendário' : 'Calendário do ano'}
        </Button>
      </div>
      <div className="tw-week">
        <Button
          isIconOnly
          variant="ghost"
          aria-label="Semana anterior"
          isDisabled={line.isStart}
          onPress={() => onTurn(-1)}
        >
          <ChevronLeft size={26} aria-hidden="true" />
        </Button>
        <Popover isOpen={isChoosing} onOpenChange={setChoosing}>
          <Button variant="ghost" className="tw-span">
            <span>
              {spanOf(sight, phone)}
              <ChevronDown size={14} aria-hidden="true" />
            </span>
            <small>{told}</small>
          </Button>
          <Popover.Content placement="bottom" className="ty-pop">
            <Popover.Dialog aria-label="Escolher o dia">
              <DayPicker
                works={works}
                day={day}
                onDay={(one) => {
                  setChoosing(false);
                  onDay(one);
                }}
              />
            </Popover.Dialog>
          </Popover.Content>
        </Popover>
        <Button
          isIconOnly
          variant="ghost"
          aria-label="Próxima semana"
          isDisabled={line.isEnd}
          onPress={() => onTurn(1)}
        >
          <ChevronRight size={26} aria-hidden="true" />
        </Button>
      </div>
      <ul aria-label="Próximos prazos">
        {deadlinesOf(works, phone).map(({ id, day: closes, title, detail }) => (
          <li key={id}>
            <time dateTime={closes}>
              <b>{dateNumber(closes)}</b>
              {dateOf(closes).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
            </time>
            <span>
              <strong>{title}</strong> <small>{detail}</small>
            </span>
          </li>
        ))}
      </ul>
    </header>
  );
}

/** The day chosen, with what the calendar has on it; of a Saturday with lessons, the sheet says it. */
function DayTold({ day }: Readonly<{ day: string }>) {
  const weekday = weekdayOf(day);
  const mark = markOn(day);
  const told = isNotKept(day) ? NOT_KEPT : mark && markTold(mark);
  return (
    <p className="tw-told" data-off={!hasSchool(day)}>
      {dayName(weekday)}, {longDay(dateOf(day))}
      {told && weekday < 6 ? <b> {told}</b> : null}
    </p>
  );
}

/** The days of the year in a line that slides: each lesson in its place, what the school lends lesson by lesson
 * and, at the side, the lesson chosen with what is booked for it. */
function Agenda({
  now,
  phone,
  at,
  bookings,
  works,
  onAt,
  onClassroom,
}: Readonly<{
  now: number;
  phone: boolean;
  at: AgendaAt;
  bookings: BookingsState;
  works: readonly Dated[];
  onAt: (at: AgendaAt) => void;
  onClassroom: (group: string) => void;
}>) {
  const { day, lesson: picked } = at;
  const days = useMemo(agendaDays, [SCHOOL.saturdays]);
  /** The day with its week, which begins on the Monday. */
  const sightOf = (one: string) => placeIn(days, mondayOf(one));
  /** Five days, and six in a week with lessons on the Saturday. */
  const line = useDayLine(days.length, sightOf(day), (index) =>
    days[index + 5] === after(days[index]!, 5) ? 6 : 5,
  );
  const isSeen = (one: string) => line.isSeen(placeIn(days, one));
  // Chosen here or by a request, it comes into sight.
  useEffect(() => {
    const isToCome = at.isAsked || !isSeen(day);
    if (isToCome && line.goal.current !== sightOf(day)) line.slideTo(sightOf(day));
  }, [at]);
  const [isOpen, setOpen] = useState(false);
  const choose = (one: string) => onAt({ day: one, lesson: picked });
  const pick = (place: Place) => onAt({ day: place.day, lesson: place });
  /** The week before the one in sight, or after it, on the same day of it. */
  const turn = (way: 1 | -1) => {
    const monday = mondayOf(days[line.goal.current]!);
    // In the middle of a week, back is to where it begins.
    const isMiddle = way < 0 && days[line.goal.current]! > monday;
    const to = isMiddle ? monday : after(monday, way * 7);
    line.slideTo(placeIn(days, to));
    const same = after(to, (weekdayOf(day) + 6) % 7);
    choose(days.includes(same) ? same : days[placeIn(days, after(to, 4))]!);
  };
  const today = TODAY.startsWith(String(SCHOOL.year)) ? days[placeIn(days, TODAY)]! : null;
  const isAway = today !== null && (day !== today || !isSeen(today));
  const sight = days.slice(line.first, line.first + line.inSight);
  const weekday = weekdayOf(day);
  const panel = picked && (
    <LessonPanel
      place={picked}
      now={now}
      bookings={bookings}
      onClassroom={onClassroom}
      onPick={pick}
    />
  );
  return (
    <div className="tw">
      <AgendaHead
        phone={phone}
        day={day}
        sight={sight}
        told={toldOf(sight, bookings)}
        line={line}
        isAway={isAway}
        works={works}
        onDay={choose}
        onTurn={turn}
        onToday={() => {
          choose(today!);
          line.slideTo(sightOf(today!));
        }}
      />
      <div className="tw-body">
        <div className="tw-sheet">
          <div className="tw-days">
            {phone ? null : (
              <div className="tw-slots" aria-hidden="true">
                {SLOTS.map(({ id, slots }) => (
                  <div key={id} className="tw-shift">
                    {slots.map((slot) => (
                      <span key={slot}>{slot}ª</span>
                    ))}
                  </div>
                ))}
              </div>
            )}
            <Days
              days={days}
              line={line}
              phone={phone}
              day={day}
              now={now}
              picked={picked}
              bookings={bookings}
              onDay={choose}
              onPick={pick}
            />
          </div>
          <DayTold day={day} />
          {phone && weekday === 6 ? <Saturday /> : null}
          {phone ? (
            <ol key={day} className="tw-list">
              {lessonsOn(day).map((lesson) => (
                <li key={lesson.id}>
                  <time>
                    {clock(lesson.start)}
                    <small>{clock(lesson.end)}</small>
                  </time>
                  <LessonButton
                    place={{ lesson, day }}
                    now={now}
                    picked={false}
                    bookings={bookings}
                    onPick={(place) => {
                      pick(place);
                      setOpen(true);
                    }}
                  />
                </li>
              ))}
            </ol>
          ) : null}
          {lendsOn(day) && weekday < 6 ? (
            <>
              <h2 className="tw-title">
                <CalendarCheck size={16} aria-hidden="true" />
                Projetores e sala de vídeo
                <span style={{ '--dot': 'var(--accent)' } as CSSProperties}>seu</span>
                <span style={{ '--dot': '#b9bdd3' } as CSSProperties}>de outro</span>
                <span data-free="true">livre</span>
              </h2>
              <Lent day={day} now={now} picked={picked} bookings={bookings} onPick={pick} />
            </>
          ) : null}
        </div>
        {phone || !panel ? null : <div className="tr-side dark">{panel}</div>}
      </div>
      {phone && panel ? (
        <Drawer.Backdrop isOpen={isOpen} onOpenChange={setOpen}>
          <Drawer.Content placement="bottom">
            <Drawer.Dialog className="tw-drawer dark" aria-label="Aula">
              <Drawer.Handle />
              <Drawer.CloseTrigger aria-label="Fechar" />
              <Drawer.Body>{panel}</Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      ) : null}
    </div>
  );
}

/** The agenda and, one press away, the calendar of the year, where a day opens it. */
export function Week({
  isYear,
  parts,
  ...agenda
}: Readonly<
  { isYear: boolean; parts: Readonly<Record<string, readonly Part[]>> } & Omit<
    Parameters<typeof Agenda>[0],
    'works'
  >
>) {
  const works = worksOf(parts);
  if (!isYear) return <Agenda {...agenda} works={works} />;
  const { at, phone, onAt } = agenda;
  return (
    <YearCalendar
      works={works}
      phone={phone}
      opensOn={at.day}
      onDay={(day) => {
        onAt({ ...at, day });
        go('semana');
      }}
    />
  );
}
