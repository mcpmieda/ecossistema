import { Button, Drawer } from '@heroui/react';
import { Armchair, CalendarCheck, Check, Plus, X } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  clock,
  DAY_NAMES,
  DEADLINES,
  LESSONS,
  lessonsOn,
  TODAY,
  type Lesson,
} from '../sample-data';
import { SUBJECTS, subjectObjects } from '../subjects';
import { toneOf } from '../ui';
import { isOver, RESOURCES, type BookingsState, type ResourceId } from './bookings';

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
    (slot) => slot < 6 || LESSONS.some((lesson) => lesson.shift === id && lesson.slot === slot),
  ),
}));
const dayOf = (weekday: number) => TODAY.date.getDate() + weekday - TODAY.weekday;
const dayName = (weekday: number) => DAY_NAMES[weekday]!.replace('-feira', '');
const timeOf = (weekday: number, shift: string, slot: number) => `${weekday}-${shift}-${slot}`;
const lessonAt = (time: string) => LESSONS.find(({ id }) => id === time);
const isNow = ({ weekday, start, end }: Lesson, now: number) =>
  weekday === TODAY.weekday && start <= now && now < end;
/** The lesson of now or the next one of the week. */
export const nextLesson = (now: number) =>
  LESSONS.find((lesson) => !isOver(lesson, now)) ?? LESSONS[0]!;

/** What the lesson has booked, as small signs. */
function Signs({ held }: Readonly<{ held: ReturnType<BookingsState['at']> }>) {
  const mine = RESOURCES.filter(({ id }) => held[id] && !held[id].teacher);
  if (!mine.length) return null;
  return (
    <span className="tw-signs">
      {mine.map(({ id, name, icon: Icon }) => (
        <i key={id} title={name}>
          <Icon size={12} aria-hidden="true" />
          {id === 'video' ? null : id.at(-1)}
        </i>
      ))}
    </span>
  );
}

function LessonButton({
  lesson,
  now,
  picked,
  bookings,
  onPick,
  children,
}: Readonly<{
  lesson: Lesson;
  now: number;
  picked: boolean;
  bookings: BookingsState;
  onPick: (lesson: Lesson) => void;
  children?: ReactNode;
}>) {
  const { group, weekday, start, end } = lesson;
  return (
    <button
      type="button"
      className="tw-lesson"
      style={toneOf(group.subject)}
      aria-pressed={picked}
      aria-label={`${group.label}, ${SUBJECTS[group.subject].name}, ${dayName(weekday)}, ${clock(start)} às ${clock(end)}`}
      data-now={isNow(lesson, now)}
      data-over={isOver(lesson, now)}
      onClick={() => onPick(lesson)}
    >
      <strong>{group.label}</strong>
      <span>{SUBJECTS[group.subject].name}</span>
      {children}
      <Signs held={bookings.at(lesson.id)} />
      <img src={subjectObjects(group.subject)} alt="" />
    </button>
  );
}

/** The projectors and the video room on one day, lesson by lesson: who has each, and what is free. */
function Lent({
  weekday,
  now,
  picked,
  bookings,
  onPick,
}: Readonly<{
  weekday: number;
  now: number;
  picked: Lesson;
  bookings: BookingsState;
  onPick: (lesson: Lesson) => void;
}>) {
  const cell = (resource: (typeof RESOURCES)[number], shift: string, slot: number) => {
    const time = timeOf(weekday, shift, slot);
    const lesson = lessonAt(time);
    const held = bookings.at(time)[resource.id];
    if (held?.teacher)
      return (
        <span data-held="other" title={`Prof. ${held.teacher}, ${held.label}`}>
          {held.label}
        </span>
      );
    if (!lesson) return <span data-held="none" aria-label="Sem aula sua" />;
    const over = isOver(lesson, now);
    return (
      <button
        type="button"
        data-held={held ? 'mine' : 'free'}
        disabled={over}
        aria-pressed={held !== undefined}
        aria-label={`${resource.name}, ${slot}ª aula, ${lesson.group.label}: ${held ? 'reservado por você' : 'livre'}`}
        title={held ? 'Toque para devolver' : `Reservar para o ${lesson.group.label}`}
        onClick={() => {
          onPick(lesson);
          bookings.toggle(resource.id, lesson);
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
              {dayName(weekday)} <b>{dayOf(weekday)}</b>
            </th>
            {SLOTS.map(({ id, slots }) =>
              slots.map((slot, index) => (
                <th
                  key={`${id}-${slot}`}
                  scope="col"
                  data-first={index === 0 && id === 'vespertino'}
                  data-picked={timeOf(weekday, id, slot) === picked.id}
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
                      data-picked={timeOf(weekday, shift, slot) === picked.id}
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
  lesson,
  now,
  bookings,
  onClassroom,
  onPick,
}: Readonly<{
  lesson: Lesson;
  now: number;
  bookings: BookingsState;
  onClassroom: (group: string) => void;
  onPick: (lesson: Lesson) => void;
}>) {
  const { group, weekday, slot, start, end } = lesson;
  const over = isOver(lesson, now);
  const held = bookings.at(lesson.id);
  const state = (id: ResourceId) => {
    const by = held[id];
    if (by?.teacher) return `Prof. ${by.teacher}, ${by.label}`;
    if (by) return 'Reservado para você';
    return over ? 'Não foi usado' : 'Livre';
  };
  return (
    <aside className="tw-panel" aria-label={`Aula do ${group.label}`}>
      <header key={lesson.id}>
        <img src={subjectObjects(group.subject)} alt="" />
        <strong>{group.label}</strong>
        <p>
          {SUBJECTS[group.subject].name}
          {group.room ? `, sala ${group.room}` : ''}
        </p>
        <p>
          {isNow(lesson, now) ? <em>Agora</em> : null}
          {dayName(weekday)}, {slot}ª aula, {clock(start)} às {clock(end)}
        </p>
      </header>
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
                onClick={() => bookings.toggle(id, lesson)}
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
      <Button size="sm" onPress={() => onClassroom(group.id)}>
        <Armchair size={15} aria-hidden="true" />
        Abrir a sala
      </Button>
      {bookings.mine.length ? (
        <>
          <h3>
            Suas reservas na semana <b>{bookings.mine.length}</b>
          </h3>
          <ul className="tw-mine">
            {bookings.mine.map(({ lesson: of, resource }) => (
              <li key={`${of.id}/${resource.id}`} data-over={isOver(of, now)}>
                <button type="button" onClick={() => onPick(of)}>
                  <b>{of.group.label}</b>
                  {resource.name}
                  <small>
                    {dayName(of.weekday).slice(0, 3)}, {of.slot}ª
                  </small>
                </button>
                {isOver(of, now) ? null : (
                  <button
                    type="button"
                    aria-label={`Devolver ${resource.name}, ${of.group.label}, ${dayName(of.weekday)}`}
                    onClick={() => bookings.toggle(resource.id, of)}
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </aside>
  );
}

/** The week in one look: each lesson in its place, what the school lends lesson by lesson and, at the
 * side, the lesson chosen with what is booked for it. */
export function Week({
  now,
  phone,
  picked,
  bookings,
  onPick,
  onClassroom,
}: Readonly<{
  now: number;
  phone: boolean;
  picked: Lesson;
  bookings: BookingsState;
  onPick: (lesson: Lesson) => void;
  onClassroom: (group: string) => void;
}>) {
  const [weekday, setWeekday] = useState(picked.weekday);
  const [seen, setSeen] = useState(picked);
  // Another lesson chosen, here or by a request, brings its day.
  if (seen !== picked) {
    setSeen(picked);
    setWeekday(picked.weekday);
  }
  const [open, setOpen] = useState(false);
  const pick = (lesson: Lesson) => {
    onPick(lesson);
    setOpen(true);
  };
  const panel = (
    <LessonPanel
      lesson={picked}
      now={now}
      bookings={bookings}
      onClassroom={onClassroom}
      onPick={onPick}
    />
  );
  const days = (
    <div className="tw-days" role="group" aria-label="Dia">
      {WEEKDAYS.map((day) => (
        <button
          key={day}
          type="button"
          aria-pressed={day === weekday}
          data-today={day === TODAY.weekday}
          onClick={() => setWeekday(day)}
        >
          {phone ? dayName(day).slice(0, 3) : dayName(day)}
          <b>{dayOf(day)}</b>
          <small>{lessonsOn(day).length} aulas</small>
        </button>
      ))}
    </div>
  );
  const lent = (
    <Lent weekday={weekday} now={now} picked={picked} bookings={bookings} onPick={onPick} />
  );
  return (
    <div className="tw">
      <header className="tw-head">
        <h1 className="tr-letters">Agenda</h1>
        <p>
          {dayOf(1)} a {dayOf(5)} de abril
          <span>
            {LESSONS.length} aulas, {bookings.mine.length}{' '}
            {bookings.mine.length === 1 ? 'reserva' : 'reservas'}
          </span>
        </p>
        <ul aria-label="Próximos prazos">
          {DEADLINES.map(({ id, day, month, title, detail }) => (
            <li key={id}>
              <time>
                <b>{day}</b>
                {month}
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
        <div className="tw-sheet">
          {days}
          {phone ? (
            <ol key={weekday} className="tw-list">
              {lessonsOn(weekday).map((lesson) => (
                <li key={lesson.id}>
                  <time>
                    {clock(lesson.start)}
                    <small>{clock(lesson.end)}</small>
                  </time>
                  <LessonButton
                    lesson={lesson}
                    now={now}
                    picked={false}
                    bookings={bookings}
                    onPick={pick}
                  />
                </li>
              ))}
            </ol>
          ) : (
            SLOTS.map(({ id: shift, name, slots }) => (
              <section key={shift} className="tw-shift" aria-label={name}>
                {slots.map((slot) => (
                  <div key={slot} className="tw-row">
                    <span title={name}>{slot}ª</span>
                    {WEEKDAYS.map((day) => {
                      const lesson = lessonAt(timeOf(day, shift, slot));
                      return (
                        <div key={day} data-day={day === weekday}>
                          {lesson ? (
                            <LessonButton
                              lesson={lesson}
                              now={now}
                              picked={lesson.id === picked.id}
                              bookings={bookings}
                              onPick={onPick}
                            >
                              <time>{clock(lesson.start)}</time>
                            </LessonButton>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </section>
            ))
          )}
          <h2 className="tw-title">
            <CalendarCheck size={16} aria-hidden="true" />
            Projetores e sala de vídeo
            <span style={{ '--dot': 'var(--accent)' } as CSSProperties}>seu</span>
            <span style={{ '--dot': '#b9bdd3' } as CSSProperties}>de outro</span>
            <span data-free="true">livre</span>
          </h2>
          {lent}
        </div>
        {phone ? null : <div className="tr-side dark">{panel}</div>}
      </div>
      {phone ? (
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
