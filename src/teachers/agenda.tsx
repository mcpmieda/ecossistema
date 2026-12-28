import { useState, type ReactNode } from 'react';
import type { Go } from './portal';
import {
  clock,
  DAY_NAMES,
  DEADLINES,
  LESSONS,
  lessonsOn,
  TODAY,
  type SchoolClass,
} from './sample-data';
import { SUBJECTS } from './subjects';
import { ClassPhoto, toneOf } from './ui';

const WEEKDAYS = [1, 2, 3, 4, 5] as const;
const dayOf = (weekday: number) => TODAY.date.getDate() + weekday - TODAY.weekday;

/* The week as a wall: the morning, a short gap for lunch and the afternoon, at the real times. */
const MORNING = 7 * 60;
const NOON = 11 * 60 + 45;
const AFTERNOON = 13 * 60 + 15;
const EVENING = 18 * 60;
const LUNCH = 28;
const top = (minute: number) =>
  minute < AFTERNOON
    ? Math.min(minute, NOON) - MORNING
    : NOON - MORNING + LUNCH + (minute - AFTERNOON);
const HOURS = [7, 8, 9, 10, 11, 14, 15, 16, 17];

function Deadlines() {
  return (
    <section className="tp-deadlines" aria-label="Próximos prazos">
      {DEADLINES.map((deadline) => (
        <article key={deadline.id} className="tp-win">
          <time>
            <strong>{deadline.day}</strong>
            {deadline.month}
          </time>
          <p>
            <strong>{deadline.title}</strong>
            <span>{deadline.detail}</span>
          </p>
        </article>
      ))}
    </section>
  );
}

export function Agenda({
  now,
  go,
  picture = (group) => <ClassPhoto group={group} />,
}: Readonly<{ now: number; go: Go; picture?: (group: SchoolClass) => ReactNode }>) {
  const [day, setDay] = useState<number>(TODAY.weekday);
  const onNow = (weekday: number, start: number, end: number) =>
    weekday === TODAY.weekday && start <= now && now < end;
  return (
    <div className="tp-page tp-agenda">
      <header className="tp-page__head">
        <h1>Agenda</h1>
        <p>
          {dayOf(1)} a {dayOf(5)} de abril
        </p>
      </header>
      <Deadlines />

      <section
        className="tp-win tp-week"
        style={{ '--rows': top(EVENING) } as object}
        aria-label="Aulas da semana"
      >
        <div className="tp-week__hours" aria-hidden="true">
          {HOURS.map((hour) => (
            <span key={hour} style={{ '--at': top(hour * 60) } as object}>
              {hour}h
            </span>
          ))}
        </div>
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="tp-week__day" data-today={weekday === TODAY.weekday}>
            <h2>
              {DAY_NAMES[weekday]!.replace('-feira', '')} <b>{dayOf(weekday)}</b>
            </h2>
            <div>
              {LESSONS.filter((lesson) => lesson.weekday === weekday).map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  data-now={onNow(weekday, lesson.start, lesson.end)}
                  style={
                    {
                      ...toneOf(lesson.group.subject),
                      '--at': top(lesson.start),
                      '--tall': lesson.end - lesson.start,
                    } as object
                  }
                  onClick={() => go(`turma/${lesson.group.id}`)}
                >
                  <strong>{lesson.group.label}</strong>
                  <span>{SUBJECTS[lesson.group.subject].name}</span>
                </button>
              ))}
              {weekday === TODAY.weekday && now >= MORNING && now <= EVENING ? (
                <i className="tp-week__now" style={{ '--at': top(now) } as object} />
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <section className="tp-days" aria-label="Aulas do dia">
        <div role="group" aria-label="Dia">
          {WEEKDAYS.map((weekday) => (
            <button
              key={weekday}
              type="button"
              aria-pressed={weekday === day}
              aria-label={DAY_NAMES[weekday]}
              onClick={() => setDay(weekday)}
            >
              {DAY_NAMES[weekday]!.slice(0, 3)}
              <strong>{dayOf(weekday)}</strong>
            </button>
          ))}
        </div>
        <ol>
          {lessonsOn(day).map((lesson) => (
            <li key={lesson.id}>
              <button
                type="button"
                className="tp-win"
                data-now={onNow(day, lesson.start, lesson.end)}
                onClick={() => go(`turma/${lesson.group.id}`)}
              >
                {picture(lesson.group)}
                <p>
                  <strong>{lesson.group.label}</strong>
                  <span>{SUBJECTS[lesson.group.subject].name}</span>
                </p>
                <time>
                  <b>{clock(lesson.start)}</b>
                  {clock(lesson.end)}
                </time>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
