import { Button, Drawer } from '@heroui/react';
import {
  Armchair,
  CalendarCheck,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  clock,
  comingLessons,
  DAY_NAMES,
  dateOf,
  hasSchool,
  isoOf,
  lessonsOn,
  markOn,
  SCHOOL,
  type Lesson,
  type Part,
} from '../school';
import { subjectName, subjectObjects } from '../subjects';
import { toneOf } from '../ui';
import { isOver, RESOURCES, type BookingsState, type Place } from './bookings';
import { go } from './pages';
import { markTold, YearCalendar, type Dated } from './year-calendar';

const WEEKDAYS = [1, 2, 3, 4, 5] as const;
const SHIFTS = [
  { id: 'matutino', name: 'Manhã' },
  { id: 'vespertino', name: 'Tarde' },
] as const;
/** A day has five lessons a shift; a sixth, on some days, only counts for whoever teaches it. */
const SLOTS = SHIFTS.map(({ id, name }) => ({
  id,
  name,
  slots: [1, 2, 3, 4, 5, 6].filter(
    (slot) =>
      slot < 6 || SCHOOL.lessons.some((lesson) => lesson.shift === id && lesson.slot === slot),
  ),
}));
/** How many weeks ahead there is something to book. */
const WEEKS = 5;
/** The Monday of a day's week: at the weekend, already the next one, but on a Saturday with lessons. */
const weekStart = (date: Date) => {
  const isOff = date.getDay() === 6 && !SCHOOL.saturdays.has(isoOf(date));
  const from = isOff ? 2 : 1 - date.getDay();
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + from);
};
const FIRST = weekStart(SCHOOL.today.date);
const dayIn = (week: number, weekday: number) =>
  isoOf(new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + week * 7 + weekday - 1));
const weekOf = (day: string) =>
  Math.round((weekStart(dateOf(day)).getTime() - FIRST.getTime()) / (7 * 86_400_000));
const TODAY = isoOf(SCHOOL.today.date);
/** The agenda goes over the year, and has the week of today also when it is of another one. */
const [FIRST_WEEK, LAST_WEEK] = [
  Math.min(0, weekOf(`${SCHOOL.year}-01-01`)),
  Math.max(0, weekOf(`${SCHOOL.year}-12-31`)),
];
/** What is booked is known, and can be booked, from this week on. */
const lendsIn = (week: number) => week >= 0 && week < WEEKS;
/** The days of a week, with its Saturday when there are lessons on it. */
const daysOf = (week: number): number[] =>
  SCHOOL.saturdays.has(dayIn(week, 6)) ? [...WEEKDAYS, 6] : [...WEEKDAYS];
const dateNumber = (day: string) => dateOf(day).getDate();
const dayName = (weekday: number) => DAY_NAMES[weekday]!.replace('-feira', '');
const lessonAt = (weekday: number, shift: string, slot: number) =>
  SCHOOL.lessons.find(
    (lesson) => lesson.weekday === weekday && lesson.shift === shift && lesson.slot === slot,
  );
/** The lessons of a week, but those of the days without school. */
const lessonsIn = (week: number) =>
  WEEKDAYS.filter((weekday) => hasSchool(dayIn(week, weekday))).flatMap(lessonsOn).length;
const isNow = ({ lesson: { start, end }, day }: Place, now: number) =>
  day === TODAY && hasSchool(day) && start <= now && now < end;
const samePlace = (one: Place | undefined, { lesson, day }: Place) =>
  one?.day === day && one.lesson.id === lesson.id;
/** The lesson of now or the next one, whichever day it is. */
export const nextLesson = (now: number): Place | undefined => comingLessons(now, WEEKS * 7)[0];
/** The first lesson of a day or, by its id, one of them. */
export const lessonIn = ({ day, id }: { day: string; id?: string }): Place | undefined =>
  comingLessons(0, WEEKS * 7).find((one) => one.day === day && (!id || one.lesson.id === id));
/** "13 a 17 de abril", or "30 de março a 3 de abril". */
const spanOf = (week: number) => {
  const [first, last] = [dateOf(dayIn(week, 1)), dateOf(dayIn(week, daysOf(week).length))];
  const month = (date: Date) => date.toLocaleDateString('pt-BR', { month: 'long' });
  const start =
    first.getMonth() === last.getMonth()
      ? first.getDate()
      : `${first.getDate()} de ${month(first)}`;
  return `${start} a ${last.getDate()} de ${month(last)}`;
};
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
function deadlinesOf(works: readonly Dated[]): Dated[] {
  const closing = SCHOOL.terms.flatMap(({ id, name, state, closesOn }) =>
    state === 'open' && closesOn
      ? [
          {
            id: `trimestre ${id}`,
            day: closesOn,
            title: `Fecha o ${name}`,
            detail: 'Último dia para notas',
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
      aria-label={`${group.label}, ${subjectName(group.subject)}, ${dayName(weekday)}, ${clock(start)} às ${clock(end)}`}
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
  week,
  weekday,
  now,
  picked,
  bookings,
  onPick,
}: Readonly<{
  week: number;
  weekday: number;
  now: number;
  picked: Place | undefined;
  bookings: BookingsState;
  onPick: (place: Place) => void;
}>) {
  const day = dayIn(week, weekday);
  const isPicked = (shift: string, slot: number) =>
    picked?.day === day && picked.lesson.shift === shift && picked.lesson.slot === slot;
  const cell = (resource: (typeof RESOURCES)[number], shift: Lesson['shift'], slot: number) => {
    const lesson = lessonAt(weekday, shift, slot);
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
      {lendsIn(weekOf(day)) ? (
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

/** The week in one look: each lesson in its place, what the school lends lesson by lesson and, at the
 * side, the lesson chosen with what is booked for it. One press away, the whole year. */
export function Week({
  isYear,
  now,
  phone,
  picked,
  bookings,
  parts,
  onPick,
  onClassroom,
}: Readonly<{
  isYear: boolean;
  now: number;
  phone: boolean;
  /** None when no lesson is ahead. */
  picked: Place | undefined;
  bookings: BookingsState;
  parts: Readonly<Record<string, readonly Part[]>>;
  onPick: (place: Place) => void;
  onClassroom: (group: string) => void;
}>) {
  const [shown, setShown] = useState({
    week: picked ? weekOf(picked.day) : 0,
    weekday: picked?.lesson.weekday ?? 1,
  });
  const { week } = shown;
  const weekdays = daysOf(week);
  // The Saturday of one week is not in the next.
  const weekday = Math.min(shown.weekday, weekdays.length);
  const [seen, setSeen] = useState(picked);
  // Another lesson chosen, here or by a request, brings its week and its day.
  if (picked && seen !== picked) {
    setSeen(picked);
    setShown({ week: weekOf(picked.day), weekday: picked.lesson.weekday });
  }
  const [open, setOpen] = useState(false);
  const works = worksOf(parts);
  if (isYear)
    return (
      <YearCalendar
        works={works}
        phone={phone}
        opensOn={week === 0 ? TODAY : dayIn(week, weekday)}
        onDay={(day) => {
          setShown({ week: weekOf(day), weekday: dateOf(day).getDay() });
          go('semana');
        }}
      />
    );
  const many = lessonsIn(week);
  const lessons = many === 1 ? '1 aula' : `${many} aulas`;
  const pick = (place: Place) => {
    onPick(place);
    setOpen(true);
  };
  const panel = picked && (
    <LessonPanel
      place={picked}
      now={now}
      bookings={bookings}
      onClassroom={onClassroom}
      onPick={onPick}
    />
  );
  const days = (
    <fieldset className="tw-days" aria-label="Dia">
      {weekdays.map((each) => {
        const day = dayIn(week, each);
        const on = markOn(day);
        const told = hasSchool(day) ? `${lessonsOn(each).length} aulas` : 'sem aula';
        return (
          <button
            key={each}
            type="button"
            aria-pressed={each === weekday}
            data-today={day === TODAY}
            data-off={!hasSchool(day)}
            data-kind={on?.kind}
            title={on ? markTold(on) : undefined}
            onClick={() => setShown({ week, weekday: each })}
          >
            {phone ? dayName(each).slice(0, 3) : dayName(each)}
            <b>{dateNumber(day)}</b>
            <small>{each === 6 ? 'letivo' : (!phone && on?.text) || (on?.name ?? told)}</small>
          </button>
        );
      })}
    </fieldset>
  );
  const chosen = markOn(dayIn(week, weekday));
  const lent = (
    <Lent
      week={week}
      weekday={weekday}
      now={now}
      picked={picked}
      bookings={bookings}
      onPick={onPick}
    />
  );
  return (
    <div className="tw">
      <header className="tw-head">
        <h1 className="tr-letters">Agenda</h1>
        <div className="tw-week">
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Semana anterior"
            isDisabled={week === FIRST_WEEK}
            onPress={() => setShown({ week: week - 1, weekday })}
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </Button>
          <p>
            {spanOf(week)}
            <span>
              {many ? lessons : 'Sem aula'}, {bookings.mine.length}{' '}
              {bookings.mine.length === 1 ? 'reserva' : 'reservas'}
            </span>
          </p>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Próxima semana"
            isDisabled={week === LAST_WEEK}
            onPress={() => setShown({ week: week + 1, weekday })}
          >
            <ChevronRight size={17} aria-hidden="true" />
          </Button>
        </div>
        <Button size="sm" className="tw-year" onPress={() => go('calendario')}>
          <CalendarRange size={15} aria-hidden="true" />
          Calendário do ano
        </Button>
        <ul aria-label="Próximos prazos">
          {deadlinesOf(works).map(({ id, day, title, detail }) => (
            <li key={id}>
              <time dateTime={day}>
                <b>{dateNumber(day)}</b>
                {dateOf(day).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
              </time>
              <span>
                <strong>{title}</strong>
                {detail}
              </span>
            </li>
          ))}
        </ul>
      </header>
      <div className="tw-body">
        <div className="tw-sheet" style={{ '--days': weekdays.length } as CSSProperties}>
          {days}
          {chosen && weekday < 6 ? <p className="tw-why">{markTold(chosen)}</p> : null}
          {phone && weekday === 6 ? <Saturday /> : null}
          {phone ? (
            <ol key={`${week} ${weekday}`} className="tw-list">
              {lessonsOn(weekday).map((lesson) => (
                <li key={lesson.id}>
                  <time>
                    {clock(lesson.start)}
                    <small>{clock(lesson.end)}</small>
                  </time>
                  <LessonButton
                    place={{ lesson, day: dayIn(week, weekday) }}
                    now={now}
                    picked={false}
                    bookings={bookings}
                    onPick={pick}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <div className="tw-shifts">
              {weekdays.length > 5 ? <Saturday /> : null}
              {SLOTS.map(({ id: shift, name, slots }) => (
                <section key={shift} className="tw-shift" aria-label={name}>
                  {slots.map((slot) => (
                    <div key={slot} className="tw-row">
                      <span title={name}>{slot}ª</span>
                      {WEEKDAYS.map((each) => {
                        const lesson = lessonAt(each, shift, slot);
                        const place = lesson && { lesson, day: dayIn(week, each) };
                        return (
                          <div key={each} data-day={each === weekday}>
                            {place ? (
                              <LessonButton
                                place={place}
                                now={now}
                                picked={samePlace(picked, place)}
                                bookings={bookings}
                                onPick={onPick}
                              >
                                <time>{clock(place.lesson.start)}</time>
                              </LessonButton>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </section>
              ))}
            </div>
          )}
          {lendsIn(week) && weekday < 6 ? (
            <>
              <h2 className="tw-title">
                <CalendarCheck size={16} aria-hidden="true" />
                Projetores e sala de vídeo
                <span style={{ '--dot': 'var(--accent)' } as CSSProperties}>seu</span>
                <span style={{ '--dot': '#b9bdd3' } as CSSProperties}>de outro</span>
                <span data-free="true">livre</span>
              </h2>
              {lent}
            </>
          ) : null}
        </div>
        {phone || !panel ? null : <div className="tr-side dark">{panel}</div>}
      </div>
      {phone && panel ? (
        <Drawer.Backdrop isOpen={open} onOpenChange={setOpen}>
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
