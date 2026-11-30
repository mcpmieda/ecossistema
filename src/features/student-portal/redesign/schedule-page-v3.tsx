import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
  type TouchEvent,
} from 'react';
import { CalendarOff } from 'lucide-react';
import { Alert } from '@heroui/react/alert';
import { Button } from '@heroui/react/button';
import { Card } from '@heroui/react/card';
import { Chip } from '@heroui/react/chip';
import { ProgressBar } from '@heroui/react/progress-bar';
import { Spinner } from '@heroui/react/spinner';
import { ToggleButton } from '@heroui/react/toggle-button';
import {
  bellLessonV1,
  bellMinutesV1,
  bellMomentV1,
  type BellDayV1,
  type BellItemV1,
  type BellMomentV1,
} from '../../../../shared/student-portal-contracts/school-bells-v1';
import {
  schoolDayOffLabelV1,
  type SchoolDayOffV1,
  type SchoolYearSpanV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';
import type { StudentScheduleClientV1 } from '../schedule/client-v1';
import { portalNowV1, PortalTimerV1, syncPortalClockV1 } from '../shell/portal-notices-v1';
import { usePortalPageActiveV3 } from './portal-pages-v3';
import { useCachedReadV3 } from './use-cached-read-v3';
import { PAGE_LOADING_V3 } from './page-loading-v3';
import { subjectStyleV3 } from './subject-style-v3';
import { CoffeeIconV3, FlagIconV3, type ScheduleIconV3 } from './schedule-icons-v3';
import { officialSubjectV1 } from '../../../../shared/student-portal-contracts/official-subjects-v1';

/*
 * Horário in a page of its own: the weekly grid of the student's class as the Smecel has it, read
 * by the collector from "Grade de horários". Only the
 * subject, by its official name (the Notas' "PORTUGUÊS" for the Smecel's "LINGUA PORTUGUESA",
 * official-subjects-v1), with its own colour and icon; never the teacher; a free position ("VAGA")
 * is a blank space.
 *
 * With the times marked in the ADM (Políticas → Horário), each lesson shows its time and the break
 * sits in its place; a day shows its lessons only (no 6th position on a day without a 6th lesson).
 * On top, the lesson going on now with a short clock to the break, the next lesson or the end of the
 * day, on the server's clock; on a day without school (ADM calendar), why there is none. On a phone,
 * one day at a time (today first); on a computer, the whole week side by side.
 *
 * Data: GET /api/student/schedule (createStudentScheduleClientV1), read with the sign-in and kept
 * (useCachedReadV3); shown only when the self response says `showSchedule === true`.
 */
type ScheduleLessonV3 = { weekday: number; slot: number; subject: string };
export type ScheduleClassV3 = {
  label: string;
  observedAt: string;
  lessons: readonly ScheduleLessonV3[];
  /** The times of this class's shift, Monday (1) to Friday (5); null or absent: no times marked. */
  bells?: Readonly<Record<1 | 2 | 3 | 4 | 5, BellDayV1>> | null;
};

const DAYS = [
  { weekday: 1, short: 'Seg', long: 'Segunda-feira' },
  { weekday: 2, short: 'Ter', long: 'Terça-feira' },
  { weekday: 3, short: 'Qua', long: 'Quarta-feira' },
  { weekday: 4, short: 'Qui', long: 'Quinta-feira' },
  { weekday: 5, short: 'Sex', long: 'Sexta-feira' },
] as const;
type WeekdayV3 = (typeof DAYS)[number]['weekday'];
/** The way a swipe went: back a day (-1) or ahead (1). */
type SwipeSideV3 = -1 | 1;

const SCHOOL_TIME = new Intl.DateTimeFormat('en-CA', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
/** The school's date and the seconds since its midnight, at a moment (server clock). */
function schoolClockAt(at: number) {
  const parts = SCHOOL_TIME.formatToParts(new Date(at));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '00';
  return {
    date: `${part('year')}-${part('month')}-${part('day')}`,
    seconds: Number(part('hour')) * 3600 + Number(part('minute')) * 60 + Number(part('second')),
  };
}
/**
 * The school's clock: a tick a second while something on screen counts; otherwise only at the
 * school's midnight and when the page comes back on screen, so "hoje" still moves on a page left
 * open overnight (a class without times marked never ticks).
 */
function useSchoolClockV3(ticking: boolean) {
  const [now, setNow] = useState(() => schoolClockAt(portalNowV1()));
  useEffect(() => {
    const check = () => setNow(schoolClockAt(portalNowV1()));
    check();
    if (ticking) {
      const timer = window.setInterval(check, 1000);
      return () => window.clearInterval(timer);
    }
    const untilMidnight = () => (86_400 - schoolClockAt(portalNowV1()).seconds) * 1000 + 1000;
    let timer = window.setTimeout(function tick() {
      check();
      timer = window.setTimeout(tick, untilMidnight());
    }, untilMidnight());
    const onVisible = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [ticking]);
  return now;
}

/** 0 (Sunday) to 6 (Saturday), for a YYYY-MM-DD date. */
const weekdayOf = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();
/** Days from a weekday to the Monday of the week shown (Saturday and Sunday look ahead). */
const daysToMondayV3 = (weekday: number) => {
  if (weekday === 6) return 2;
  if (weekday === 0) return 1;
  return 1 - weekday;
};
/** The date of a weekday in the week shown: this week, or the next one from Saturday on. */
const dateOfWeekday = (today: string, weekday: number) => {
  const todayWeekday = weekdayOf(today);
  const monday = Date.parse(`${today}T12:00:00Z`) + daysToMondayV3(todayWeekday) * 86_400_000;
  return new Date(monday + (weekday - 1) * 86_400_000).toISOString().slice(0, 10);
};
const shortDate = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}`;
/** A long name may break after a "/" ("ATIVIDADE DE VIDA DIÁRIA / PRÁTICA"), never mid-word. */
const subjectText = (subject: string) =>
  subject.split('/').map((part, index) => (
    <Fragment key={index /* NOSONAR the parts of one fixed name */}>
      {index ? (
        <>
          /<wbr />
        </>
      ) : null}
      {part}
    </Fragment>
  ));
/** The subject of a position, by its official name ("COMPUTAÇÃO"). */
const subjectAt = (lessons: readonly ScheduleLessonV3[], weekday: number, slot: number) => {
  const subject = lessons.find(
    (lesson) => lesson.weekday === weekday && lesson.slot === slot,
  )?.subject;
  return subject ? officialSubjectV1(subject) : null;
};
const timeText = (item: { start: string; end: string }) => `${item.start} – ${item.end}`;

type RowV3 =
  | {
      kind: 'aula';
      slot: number;
      subject: string | null;
      time: { start: string; end: string } | null;
    }
  | { kind: 'intervalo'; start: string; end: string }
  | { kind: 'parada'; start: string; end: string };
/** A class's rows of each weekday, Monday first: worked out once per reading. */
type WeekRowsV3 = readonly (readonly RowV3[])[];
/**
 * A day's rows: its positions up to its own last lesson (no 6th on a day without one), each with
 * its time, and the break before the first lesson that starts after it.
 */
function rowsOf(item: ScheduleClassV3, weekday: WeekdayV3): RowV3[] {
  const last = Math.max(
    0,
    ...item.lessons.filter((lesson) => lesson.weekday === weekday).map((lesson) => lesson.slot),
  );
  const bells = item.bells?.[weekday] ?? null;
  const pause = bells?.find((bell) => bell.kind === 'intervalo') ?? null;
  const rows: RowV3[] = [];
  let paused = false;
  // The parada before the first lesson, on a day with lessons.
  const firstTime = bellLessonV1(bells, 1);
  for (const bell of bells ?? [])
    if (
      bell.kind === 'parada' &&
      last &&
      firstTime &&
      bellMinutesV1(bell.end) <= bellMinutesV1(firstTime.start)
    )
      rows.push({ kind: 'parada', start: bell.start, end: bell.end });
  for (let slot = 1; slot <= last; slot += 1) {
    const time = bellLessonV1(bells, slot);
    if (pause && !paused && time && bellMinutesV1(time.start) >= bellMinutesV1(pause.end)) {
      rows.push({ kind: 'intervalo', start: pause.start, end: pause.end });
      paused = true;
    }
    rows.push({
      kind: 'aula',
      slot,
      subject: subjectAt(item.lessons, weekday, slot),
      time: time ? { start: time.start, end: time.end } : null,
    });
  }
  // And after the last one (Friday afternoon, until 18:00).
  const lastTime = bellLessonV1(bells, last);
  for (const bell of bells ?? [])
    if (
      bell.kind === 'parada' &&
      lastTime &&
      bellMinutesV1(bell.start) >= bellMinutesV1(lastTime.end)
    )
      rows.push({ kind: 'parada', start: bell.start, end: bell.end });
  return rows;
}

/**
 * On a phone, the day follows the finger: dragged sideways, the card
 * slides and the next (or the previous) day shows as it slides in; let go past a fifth of the width,
 * it settles on that day, otherwise it slides back. A drag that starts up or down is the page's
 * scroll. Friday is followed by Monday, and Monday comes after Friday. `onDrag` tells how far it is
 * (1 a whole day forward, -1 back) and whether the finger is still on it, so the chips follow.
 * A day picked on the chips slides in the same way: from the right when
 * it comes later in the week, from the left when earlier, pushing out the day that was shown.
 */
const SLIDE_MS_V3 = 260;
const wrapWeekdayV3 = (weekday: number) => (((((weekday - 1) % 5) + 5) % 5) + 1) as WeekdayV3;
function DaySliderV3({
  shown,
  swipedSide,
  onChange,
  onDrag,
  panel,
}: Readonly<{
  shown: WeekdayV3;
  /** The way the last swipe went (on any class's card), or null for a day picked on the chips. */
  swipedSide: SwipeSideV3 | null;
  onChange: (weekday: WeekdayV3, side?: SwipeSideV3) => void;
  onDrag: (progress: number, dragging: boolean) => void;
  panel: (weekday: WeekdayV3, current: boolean) => ReactNode;
}>) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; axis: 'x' | 'y' | null; dx: number } | null>(null);
  const [offset, setOffset] = useState(0);
  const [settling, setSettling] = useState(false);
  // The card is as tall as the day shown (a longer neighbour never leaves an empty space below).
  const currentPanel = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const element = currentPanel.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    setHeight(element.offsetHeight);
    return () => observer.disconnect();
  }, [shown]);
  // A day picked on the chips: the day it replaces waits on its side, then the track slides over.
  const [arriving, setArriving] = useState<{ from: WeekdayV3; side: SwipeSideV3 } | null>(null);
  const shownBefore = useRef(shown);
  const swiped = useRef(false);
  useLayoutEffect(() => {
    const from = shownBefore.current;
    shownBefore.current = shown;
    if (swiped.current || from === shown) {
      swiped.current = false;
      return;
    }
    // Another class's card swiped from Friday to Monday: the day still comes in the finger's way.
    const side = swipedSide ?? (shown > from ? 1 : -1);
    setArriving({ from, side });
    setOffset(side * (box.current?.offsetWidth ?? 0));
    // Two frames: the day that was shown is painted in place before the slide starts.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        setSettling(true);
        setOffset(0);
      });
    });
    const done = window.setTimeout(() => {
      setSettling(false);
      setArriving(null);
    }, SLIDE_MS_V3 + 50);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(done);
    };
  }, [shown, swipedSide]);
  const previous = arriving?.side === 1 ? arriving.from : wrapWeekdayV3(shown - 1);
  const next = arriving?.side === -1 ? arriving.from : wrapWeekdayV3(shown + 1);
  const move = (pixels: number, dragging: boolean) => {
    setOffset(pixels);
    onDrag(-pixels / (box.current?.offsetWidth || 1), dragging);
  };
  const settle = (to: -1 | 0 | 1) => {
    const width = box.current?.offsetWidth ?? 0;
    setSettling(true);
    move(-to * width, false);
    window.setTimeout(() => {
      if (to) {
        // Already in place: the change slides nothing more.
        swiped.current = true;
        onChange(to === 1 ? next : previous, to);
      }
      setSettling(false);
      move(0, false);
    }, SLIDE_MS_V3);
  };
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch || settling) return;
    drag.current = { x: touch.clientX, y: touch.clientY, axis: null, dx: 0 };
  };
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    const current = drag.current;
    if (!touch || !current) return;
    const dx = touch.clientX - current.x;
    const dy = touch.clientY - current.y;
    if (!current.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8))
      current.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (current.axis !== 'x') return;
    current.dx = dx;
    move(dx, true);
  };
  const onTouchEnd = () => {
    const current = drag.current;
    drag.current = null;
    if (current?.axis !== 'x') return;
    const width = box.current?.offsetWidth ?? 1;
    let step: -1 | 0 | 1 = 0;
    if (current.dx < -width / 5) step = 1;
    else if (current.dx > width / 5) step = -1;
    settle(step);
  };
  return (
    <div
      ref={box}
      className={'pa3-day-slider' + (offset || settling ? ' is-moving' : '')}
      style={height ? { height } : undefined}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <div
        className={'pa3-day-track' + (settling ? ' is-settling' : '')}
        style={{ transform: `translateX(calc(-100% + ${offset}px))` }}
      >
        {[previous, shown, next].map((weekday, index) => (
          <div
            key={`${index}-${weekday}`}
            ref={index === 1 ? currentPanel : undefined}
            className="pa3-day-panel"
            aria-hidden={index !== 1 || undefined}
            inert={index !== 1 || undefined}
          >
            {panel(weekday, index === 1)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SchedulePageV3({
  client,
  onLogin,
  onAuthenticationLost,
}: Readonly<{
  client: StudentScheduleClientV1;
  onLogin?: () => void;
  onAuthenticationLost?: () => void;
}>) {
  const read = useCallback(
    async (signal: AbortSignal) => {
      const value = await client.read(signal);
      // "Agora" and its clock run on the database's time, never on a phone set wrong.
      syncPortalClockV1(value.now);
      return value;
    },
    [client],
  );
  // Read with the sign-in and kept (read again only when opened after ten minutes).
  const active = usePortalPageActiveV3();
  const load = useCachedReadV3(read, active, onAuthenticationLost);
  if (load.data)
    return (
      <ScheduleWeekV3
        classes={load.data.classes}
        daysOff={load.data.daysOff}
        schoolYear={load.data.schoolYear}
        ticking={active}
      />
    );
  const [message, action] = scheduleStatusV3(load.error, onLogin, load.retry);
  return (
    <ScheduleWeekV3
      classes={null}
      status={
        <Card className="pa3-card pa3-status" role={load.error ? 'alert' : undefined}>
          {load.error ? (
            <Alert status={load.error === 'unauthenticated' ? 'warning' : 'danger'}>
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Description>{message}</Alert.Description>
              </Alert.Content>
            </Alert>
          ) : (
            <output className="pa3-status-loading">
              <Spinner size="sm" /> {message}
            </output>
          )}
          {action ? (
            <Button size="sm" variant="secondary" className="pa3-status-action" onPress={action[1]}>
              {action[0]}
            </Button>
          ) : null}
        </Card>
      }
    />
  );
}

/** The message while the week has not come yet, and the button that helps, when there is one. */
function scheduleStatusV3(
  error: string | null,
  onLogin: (() => void) | undefined,
  onRetry: () => void,
): [string, [string, () => void] | null] {
  if (!error) return [PAGE_LOADING_V3.schedule.message, null];
  if (error === 'unauthenticated')
    return [
      'Sua sessão expirou. Entre novamente para ver o horário.',
      onLogin ? ['Entrar', onLogin] : null,
    ];
  if (error === 'forbidden') return ['O horário não está disponível no momento.', null];
  return [
    'Não foi possível carregar o horário agora. Vamos tentar de novo em instantes.',
    ['Tentar agora', onRetry],
  ];
}

/** What the clock counts down to while something goes on now. */
function clockLabelInV3(current: BellItemV1, next: BellItemV1 | null) {
  if (current.kind === 'intervalo') return 'Volta em';
  if (current.kind === 'parada') return next ? 'Aulas começam em' : 'Saída em';
  if (next?.kind === 'intervalo') return 'Intervalo em';
  if (next?.kind === 'parada') return 'Parada em';
  return next ? 'Próxima aula em' : 'Saída em';
}

const PASSED_LABEL: Record<BellItemV1['kind'], string> = {
  intervalo: 'do intervalo',
  parada: 'da parada',
  aula: 'da aula',
};

type RowClockV3 = {
  isNow: (item: { start: string; end: string } | null) => boolean;
  isDone: (item: { start: string; end: string } | null) => boolean;
};

/** The row's state against the clock: the one going on now, or already over. */
const rowStateClassV3 = (clock: RowClockV3, item: { start: string; end: string } | null) =>
  (clock.isNow(item) ? ' is-now' : '') + (clock.isDone(item) ? ' is-done' : '');

/*
 * A row of the day: on the left, the day's timeline, one line from the
 * first row to the last, a dot on what is already over today and the red one, beating, on what goes
 * on now (redesign-v3.css, .pa3-schedule-rail); then the card in the subject's colour (the break's
 * amber, the parada's slate): its icon, moving while it goes on, "3ª aula" over the name, the time on
 * the right. A free position is an empty dashed card.
 */
/** The card's time, with "agora" over it while it goes on. */
function RowTimeV3({
  now,
  time,
}: Readonly<{ now: boolean; time: { start: string; end: string } }>) {
  return (
    <span className="pa3-schedule-time">
      {now ? (
        <Chip size="sm" variant="primary" className="pa3-schedule-now">
          agora
        </Chip>
      ) : null}
      {timeText(time)}
    </span>
  );
}
/** The card's icon, moving while it goes on, and the same icon large and faint behind it. */
function RowIconV3({ Icon, now }: Readonly<{ Icon: ScheduleIconV3; now: boolean }>) {
  return (
    <>
      <span className="pa3-schedule-watermark" aria-hidden="true">
        <Icon live={false} />
      </span>
      <span className="pa3-schedule-icon" aria-hidden="true">
        <Icon live={now} />
      </span>
    </>
  );
}

/** The break or the parada, in its place among the lessons. */
function pauseRowV3(row: Exclude<RowV3, { kind: 'aula' }>, clock: RowClockV3) {
  const parada = row.kind === 'parada';
  const now = clock.isNow(row);
  return (
    <li
      key={parada ? 'parada' + row.start : 'intervalo'}
      aria-current={now ? 'time' : undefined}
      className={
        'pa3-schedule-row ' +
        (parada ? 'pa3-schedule-parada' : 'pa3-schedule-break') +
        rowStateClassV3(clock, row)
      }
    >
      <span className="pa3-schedule-rail" aria-hidden="true" />
      <span className="pa3-schedule-tile">
        <RowIconV3 Icon={parada ? FlagIconV3 : CoffeeIconV3} now={now} />
        <span className="pa3-schedule-subject">
          <span className="pa3-subject-name">{parada ? 'Parada' : 'Intervalo'}</span>
        </span>
        <RowTimeV3 now={now} time={row} />
      </span>
    </li>
  );
}

/** One lesson position: its subject (or a blank, free position) and its time. */
function lessonRowV3(row: Extract<RowV3, { kind: 'aula' }>, clock: RowClockV3) {
  const now = clock.isNow(row.time);
  const look = row.subject ? subjectStyleV3(row.subject) : null;
  return (
    <li
      key={row.slot}
      className={
        'pa3-schedule-row' +
        (look ? ` pa3-subject--${look.tone}` : ' is-free') +
        rowStateClassV3(clock, row.time)
      }
      aria-current={now ? 'time' : undefined}
    >
      <span className="pa3-schedule-rail" aria-hidden="true" />
      <span className="pa3-schedule-tile">
        {look ? <RowIconV3 Icon={look.Icon} now={now} /> : null}
        {/* A screen reader hears "3ª aula: GEOGRAFIA", or "6ª aula: sem aula" for a free one. */}
        <span className="pa3-schedule-subject">
          <span className="pa3-schedule-slot">
            {row.slot}ª aula<span className="pa-visually-hidden">: </span>
          </span>
          {row.subject ? (
            <span className="pa3-subject-name">{subjectText(row.subject)}</span>
          ) : (
            <span className="pa-visually-hidden">sem aula</span>
          )}
        </span>
        {row.time ? <RowTimeV3 now={now} time={row.time} /> : null}
      </span>
    </li>
  );
}

/**
 * One day's lessons as a list: time, subject, the break in its place, the lesson going on now. The
 * bells are in whole minutes, so it is drawn again once a minute, not with every tick.
 */
const DayListV3 = memo(function DayListV3({
  rows,
  now,
  label,
}: Readonly<{
  rows: readonly RowV3[];
  /** Seconds since the school's midnight, to the whole minute, when this day is today, else null. */
  now: number | null;
  label: string;
}>) {
  const minute = now === null ? null : now / 60;
  const isNow = (item: { start: string; end: string } | null) =>
    !!item &&
    minute !== null &&
    minute >= bellMinutesV1(item.start) &&
    minute < bellMinutesV1(item.end);
  // Already over, while today's lessons go on: faded, still readable. Once the day is over, nothing
  // is faded (the day is checked after the lessons too).
  const ends = rows.flatMap((row) => {
    if (row.kind !== 'aula') {
      return [row.end];
    }
    if (row.time) {
      return [row.time.end];
    }
    return [];
  });
  const dayOver =
    minute !== null && ends.length > 0 && ends.every((end) => minute >= bellMinutesV1(end));
  const isDone = (item: { start: string; end: string } | null) =>
    !!item && minute !== null && !dayOver && minute >= bellMinutesV1(item.end);
  const clock: RowClockV3 = { isNow, isDone };
  return (
    <ol className="pa3-schedule-list" aria-label={label}>
      {rows.map((row) => (row.kind === 'aula' ? lessonRowV3(row, clock) : pauseRowV3(row, clock)))}
    </ol>
  );
});

/** Why a date has no school, as the ADM calendar says ("Feriado · Finados"). */
function DayOffV3({ day, today }: Readonly<{ day: SchoolDayOffV1; today: boolean }>) {
  return (
    <Alert status="default" className="pa3-schedule-off" role="note">
      <Alert.Indicator>
        <CalendarOff size={18} aria-hidden="true" />
      </Alert.Indicator>
      <Alert.Content>
        <Alert.Title>{today ? 'Sem aula hoje' : `Sem aula em ${shortDate(day.date)}`}</Alert.Title>
        <Alert.Description>{schoolDayOffLabelV1(day)}</Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

/**
 * The next school day after today with lessons and times for this class: a weekday the ADM calendar
 * does not mark as a day without school, inside its school year, however far (the holidays before
 * the first day keep the clock running to it, whatever their length). Without a calendar, looked
 * for up to two months ahead.
 */
function nextSchoolDayOf(
  item: ScheduleClassV3,
  week: WeekRowsV3,
  today: string,
  daysOff: readonly SchoolDayOffV1[],
  schoolYear: SchoolYearSpanV1 | null,
) {
  const off = new Set(daysOff.map((day) => day.date));
  // With a calendar the loop ends past its last school day (below); without one, after two months.
  for (let ahead = 1; schoolYear || ahead <= 62; ahead += 1) {
    const date = new Date(Date.parse(`${today}T12:00:00Z`) + ahead * 86_400_000)
      .toISOString()
      .slice(0, 10);
    // Nothing after the calendar's last school day; nothing before its first.
    if (schoolYear && date > schoolYear.lastDay) return null;
    const weekday = weekdayOf(date);
    const start = isSchoolDateV3(date, weekday, off, schoolYear)
      ? dayStartOfV3(item, week, weekday as WeekdayV3)
      : null;
    if (start) return { ahead, date, weekday: weekday as WeekdayV3, start };
  }
  return null;
}
/** A weekday the ADM calendar does not mark as without school, from the school year's first day. */
function isSchoolDateV3(
  date: string,
  weekday: number,
  off: ReadonlySet<string>,
  schoolYear: SchoolYearSpanV1 | null,
) {
  return (
    weekday >= 1 && weekday <= 5 && !off.has(date) && !(schoolYear && date < schoolYear.firstDay)
  );
}
/**
 * When a weekday's lessons start for this class: with the parada when the day has one (the students
 * arrive for it), else with its first lesson; null without a lesson with a time.
 */
function dayStartOfV3(item: ScheduleClassV3, week: WeekRowsV3, weekday: WeekdayV3): string | null {
  const rows = week[weekday - 1]!;
  const first = rows.find((row) => row.kind === 'aula');
  const bell = first?.kind === 'aula' ? bellLessonV1(item.bells?.[weekday], first.slot) : null;
  if (!bell) return null;
  const head = rows[0];
  return head?.kind === 'parada' ? head.start : bell.start;
}

const itemName = (item: BellItemV1, subject: string | null) => {
  if (item.kind === 'intervalo') {
    return 'Intervalo';
  }
  if (item.kind === 'parada') {
    return 'Parada';
  }
  return `${item.slot}ª aula${subject ? ' · ' + subject : ''}`;
};
/** The day's own items: its lessons, the break and the paradas around them (rowsOf's order). */
function bellItemsOfV3(shown: readonly RowV3[]) {
  return shown.flatMap((row): BellItemV1[] => {
    if (row.kind === 'aula') {
      if (row.time) {
        return [{ kind: 'aula', slot: row.slot, start: row.time.start, end: row.time.end }];
      }
      return [];
    }
    return [{ kind: row.kind, start: row.start, end: row.end }];
  });
}

/** After the day's last lesson, on a weekend or a day off: the clock runs to the next lessons. */
function NextLessonsCardV3({
  item,
  week,
  today,
  daysOff,
  schoolYear,
  seconds,
  named,
}: Readonly<{
  item: ScheduleClassV3;
  week: WeekRowsV3;
  today: string;
  daysOff: readonly SchoolDayOffV1[];
  schoolYear: SchoolYearSpanV1 | null;
  seconds: number;
  named: boolean;
}>) {
  const next = nextSchoolDayOf(item, week, today, daysOff, schoolYear);
  if (!next) {
    // After the calendar's last lesson, the same words as Frequência's
    // countdown; no clock.
    if (!schoolYear || today < schoolYear.lastDay) return null;
    return (
      <Card className="pa3-card pa3-now" role="status">
        {named ? <p className="pa3-schedule-class">{item.label}</p> : null}
        <Card.Header className="pa3-now-head">
          <Card.Title className="pa3-now-title">O ano letivo terminou.</Card.Title>
        </Card.Header>
      </Card>
    );
  }
  const when = next.ahead === 1 ? 'amanhã' : DAYS[next.weekday - 1]!.long.toLowerCase();
  return (
    <Card className="pa3-card pa3-now" role="status" aria-live="off">
      {named ? <p className="pa3-schedule-class">{item.label}</p> : null}
      <Card.Header className="pa3-now-head">
        <Card.Title className="pa3-now-title">
          Próximas aulas: <span className="pa3-now-pill">{when}</span>
        </Card.Title>
        <Chip size="sm" variant="soft" color="accent" className="pa3-now-until">
          {shortDate(next.date)} · {next.start}
        </Chip>
      </Card.Header>
      <div className="pa3-now-clock pa-countdown">
        <span className="pa3-now-label">Começa em</span>
        <PortalTimerV1
          seconds={next.ahead * 86_400 + bellMinutesV1(next.start) * 60 - seconds}
          label="Começa em"
        />
      </div>
    </Card>
  );
}

/**
 * The item in the card's title, filled in its colour on the Horário: the break in amber, the
 * parada in slate, a lesson in its subject's colour.
 */
function NowItemV3({ item, subject }: Readonly<{ item: BellItemV1; subject: string | null }>) {
  const tone =
    item.kind === 'aula' && subject ? ` pa3-subject--${subjectStyleV3(subject).tone}` : '';
  return (
    <span className={`pa3-now-pill pa3-now-pill--${item.kind}${tone}`}>
      {itemName(item, subject)}
    </span>
  );
}

/** The card's title, the countdown's label and target, and what comes after, for the moment. */
function nowTextsV3(
  moment: Exclude<BellMomentV1, { state: 'over' }>,
  day: readonly BellItemV1[],
  subjectOf: (bell: BellItemV1 | null) => string | null,
) {
  let title: ReactNode;
  let clockLabel: string;
  let target: string;
  let after: BellItemV1 | null = null;
  if (moment.state === 'in') {
    title = (
      <>
        {/* The red "ao vivo" dot while something is going on. */}
        <span className="pa3-live" aria-hidden="true" />
        Agora: <NowItemV3 item={moment.current} subject={subjectOf(moment.current)} />
      </>
    );
    clockLabel = clockLabelInV3(moment.current, moment.next);
    target = moment.current.end;
    // After the break comes the lesson that follows it.
    if (moment.next?.kind === 'intervalo') after = day[day.indexOf(moment.next) + 1] ?? null;
    else if (moment.next) after = moment.next;
  } else {
    clockLabel = 'Começa em';
    target = moment.next.start;
    if (moment.state !== 'before') {
      title = (
        <>
          Próxima: <NowItemV3 item={moment.next} subject={subjectOf(moment.next)} />
        </>
      );
    } else if (moment.next.kind === 'parada') {
      title = `Hoje a parada começa às ${moment.next.start}`;
      // Before the day: its first lesson, after the parada the day starts with.
      after = day.find((bell) => bell.kind === 'aula') ?? null;
    } else {
      title = `Hoje as aulas começam às ${moment.next.start}`;
      after = moment.next;
    }
  }
  return { title, clockLabel, target, after };
}

/**
 * Today, now: the lesson going on and a short clock to what comes next
 * ("Intervalo em", "Saída em"), then what follows. Before the day starts (with the parada, when
 * there is one), when it starts; after it, the clock runs to the next school day.
 */
function NowCardV3({
  item,
  week,
  today,
  schoolToday,
  daysOff,
  schoolYear,
  seconds,
  named,
}: Readonly<{
  item: ScheduleClassV3;
  week: WeekRowsV3;
  today: string;
  /**
   * Today is a weekday with school: not a weekend, not a day off of the ADM calendar, inside the
   * school year.
   */
  schoolToday: boolean;
  daysOff: readonly SchoolDayOffV1[];
  schoolYear: SchoolYearSpanV1 | null;
  seconds: number;
  named: boolean;
}>) {
  const weekday = weekdayOf(today) as WeekdayV3;
  const bells = schoolToday ? (item.bells?.[weekday] ?? []) : [];
  // Only the day's own lessons: a position past its last lesson is not "next".
  const shown = schoolToday ? week[weekday - 1]! : [];
  const lastSlot = Math.max(0, ...shown.flatMap((row) => (row.kind === 'aula' ? [row.slot] : [])));
  // The day's own items: its lessons, the break and the paradas around them (rowsOf's order).
  const day = bellItemsOfV3(shown);
  const moment =
    lastSlot && bells.length ? bellMomentV1(day, seconds / 60) : ({ state: 'over' } as const);
  if (moment.state === 'over')
    // After the day's last lesson, on a weekend or a day off: the clock runs to the next lessons.
    return (
      <NextLessonsCardV3
        item={item}
        week={week}
        today={today}
        daysOff={daysOff}
        schoolYear={schoolYear}
        seconds={seconds}
        named={named}
      />
    );
  const subjectOf = (bell: BellItemV1 | null) =>
    bell?.kind === 'aula' ? subjectAt(item.lessons, weekday, bell.slot) : null;
  const until = (time: string) => bellMinutesV1(time) * 60 - seconds;
  const { title, clockLabel, target, after } = nowTextsV3(moment, day, subjectOf);
  return (
    <Card className="pa3-card pa3-now" role="status" aria-live="off">
      {named ? <p className="pa3-schedule-class">{item.label}</p> : null}
      <Card.Header className="pa3-now-head">
        <Card.Title className="pa3-now-title">{title}</Card.Title>
        {moment.state === 'in' ? (
          <Chip size="sm" variant="soft" color="accent" className="pa3-now-until">
            até {moment.current.end}
          </Chip>
        ) : null}
      </Card.Header>
      <div className="pa3-now-clock pa-countdown">
        <span className="pa3-now-label">{clockLabel}</span>
        <PortalTimerV1 seconds={until(target)} label={clockLabel} />
      </div>
      {moment.state === 'in' ? (
        <ProgressBar
          className="pa3-now-progress"
          aria-label={`Quanto já passou ${PASSED_LABEL[moment.current.kind]}`}
          size="sm"
          color={moment.current.kind === 'intervalo' ? 'warning' : 'accent'}
          value={Math.min(
            100,
            Math.max(
              0,
              (100 * (seconds - bellMinutesV1(moment.current.start) * 60)) /
                ((bellMinutesV1(moment.current.end) - bellMinutesV1(moment.current.start)) * 60),
            ),
          )}
        >
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
      ) : null}
      {after ? (
        <p className="pa3-now-after">
          {moment.state === 'before'
            ? `Primeira: ${itemName(after, subjectOf(after))}`
            : `Depois: ${itemName(after, subjectOf(after))} · ${after.start}`}
        </p>
      ) : null}
    </Card>
  );
}

/** One day of the phone's slider: its name, why there is no school if so, and its lessons. */
function dayPanelV3(
  week: WeekRowsV3,
  offAt: (weekday: number) => SchoolDayOffV1 | null,
  isToday: (weekday: number) => boolean,
  /** The clock (whole minutes) for today's lesson going on now; null when today has no lessons. */
  seconds: number | null,
) {
  return (weekday: WeekdayV3, current: boolean) => {
    const day = DAYS[weekday - 1]!;
    const dayOff = offAt(weekday);
    return (
      <>
        <h3 aria-live={current ? 'polite' : undefined}>
          {isToday(weekday) ? `Hoje, ${day.long.toLowerCase()}` : day.long}
        </h3>
        {/* A day without school still shows its timetable, faded. */}
        {dayOff ? <DayOffV3 day={dayOff} today={isToday(weekday)} /> : null}
        <DayListV3
          rows={week[weekday - 1]!}
          now={isToday(weekday) && !dayOff ? seconds : null}
          label={`Aulas de ${day.long.toLowerCase()}`}
        />
      </>
    );
  };
}

/** A drag's progress (1 a whole day forward, -1 back) and whether the finger is still on it. */
type DayDragV3 = (progress: number, dragging: boolean) => void;
/**
 * The chips' blue pill on the day shown (0 for Monday), following a drag from the day shown toward
 * the one coming in, as far as the card has slid; it glides there on its own otherwise. The drag is
 * its own state: each move of the finger draws the pill again, never the whole week.
 */
function WeekPillV3({
  shown,
  follow,
}: Readonly<{ shown: WeekdayV3; follow: RefObject<DayDragV3 | null> }>) {
  const [drag, setDrag] = useState({ progress: 0, dragging: false });
  useImperativeHandle(follow, () => (progress, dragging) => setDrag({ progress, dragging }), []);
  const toward = wrapWeekdayV3(shown + (drag.progress > 0 ? 1 : -1));
  const pillAt = shown - 1 + (toward - shown) * Math.min(1, Math.abs(drag.progress));
  return (
    <span
      className={'pa3-week-pill' + (drag.dragging ? ' is-dragging' : '')}
      style={{ '--pa3-week-at': pillAt } as CSSProperties}
      aria-hidden="true"
    />
  );
}

/** The phone's weekday chips: today and the days without school say so; the pill on the day shown. */
function WeekChipsV3({
  shown,
  follow,
  isToday,
  isOff,
  onPick,
}: Readonly<{
  shown: WeekdayV3;
  follow: RefObject<DayDragV3 | null>;
  isToday: (weekday: number) => boolean;
  isOff: (weekday: number) => boolean;
  onPick: (weekday: WeekdayV3) => void;
}>) {
  return (
    <fieldset className="min-w-auto pa3-week-chips" aria-label="Dia da semana">
      <span className="pa3-week-track" aria-hidden="true">
        {DAYS.map((day) => (
          <span key={day.weekday} />
        ))}
      </span>
      <WeekPillV3 shown={shown} follow={follow} />
      {DAYS.map((day) => {
        const today = isToday(day.weekday);
        const off = isOff(day.weekday);
        let note: string | null = null;
        if (today) note = 'hoje';
        else if (off) note = 'sem aula';
        return (
          <ToggleButton
            key={day.weekday}
            className={'pa3-week-chip' + (today ? ' is-today' : '') + (off ? ' is-off' : '')}
            isSelected={day.weekday === shown}
            aria-label={day.long + (today ? ' (hoje)' : '') + (off ? ', sem aula' : '')}
            onChange={() => onPick(day.weekday)}
          >
            <span>{day.short}</span>
            {note ? <span className="pa3-week-chip-today">{note}</span> : null}
          </ToggleButton>
        );
      })}
    </fieldset>
  );
}

/** ISO moments (the server's): the latest is the greatest string. */
function latestObservedV3(classes: readonly ScheduleClassV3[] | null): string | undefined {
  return (classes ?? [])
    .map((item) => item.observedAt)
    .sort((a, b) => a.localeCompare(b))
    .at(-1);
}

/** Today first; on a weekend, Monday (the next school day). */
const firstShownDayV3 = (schoolDay: boolean, todayWeekday: number) =>
  schoolDay ? todayWeekday : 1;

/**
 * Today has lessons only inside the school year: after the calendar's
 * last school day, a weekday the calendar does not mark is no school day either.
 */
function inSchoolYearV3(today: string, schoolYear: SchoolYearSpanV1 | null): boolean {
  if (!schoolYear) return true;
  return today >= schoolYear.firstDay && today <= schoolYear.lastDay;
}

/** The week as read; `classes` null while it has not come yet (then `status` says why). */
export function ScheduleWeekV3({
  classes,
  daysOff = [],
  schoolYear = null,
  status,
  ticking = true,
}: Readonly<{
  classes: readonly ScheduleClassV3[] | null;
  /** The weekdays without school the ADM calendar names, with their description. */
  daysOff?: readonly SchoolDayOffV1[];
  /** The school year's first and last school day (ADM calendar); null without a calendar. */
  schoolYear?: SchoolYearSpanV1 | null;
  status?: ReactNode;
  /** The page is on screen: "Agora" counts every second (nothing while hidden). */
  ticking?: boolean;
}>) {
  const hasBells = !!classes?.some((item) => item.bells);
  // After the calendar's last school day nothing counts down: the clock waits for midnight only.
  const yearOver = !!schoolYear && schoolClockAt(portalNowV1()).date > schoolYear.lastDay;
  const clock = useSchoolClockV3(ticking && hasBells && !yearOver);
  const weekRows = useMemo(
    () =>
      new Map(
        (classes ?? []).map(
          (item) => [item, DAYS.map((day) => rowsOf(item, day.weekday))] as const,
        ),
      ),
    [classes],
  );
  const today = clock.date;
  const todayWeekday = weekdayOf(today);
  const schoolDay = todayWeekday >= 1 && todayWeekday <= 5;
  // Today first; on a weekend, Monday (the next school day). A day the reader picks stays.
  const [picked, setPicked] = useState<number | null>(null);
  const shown = (picked ?? firstShownDayV3(schoolDay, todayWeekday)) as WeekdayV3;
  const [swipedSide, setSwipedSide] = useState<SwipeSideV3 | null>(null);
  // The way of the last swipe, for every class's card (a chip picked comes by the week's order).
  const pick = (weekday: number, side: SwipeSideV3 | null = null) => {
    // Only with a new day: alone, it would cut short a slide still under way.
    if (weekday !== shown) setSwipedSide(side);
    setPicked(weekday);
  };
  // The chips' blue pill follows the day being dragged (WeekPillV3).
  const follow = useRef<DayDragV3>(null);
  const offAt = (weekday: number) =>
    daysOff.find((day) => day.date === dateOfWeekday(today, weekday)) ?? null;
  const todayOff = schoolDay ? offAt(todayWeekday) : null;
  const isToday = (weekday: number) => schoolDay && weekday === todayWeekday;
  const lessonsToday = schoolDay && !todayOff && inSchoolYearV3(today, schoolYear);
  const liveSeconds = lessonsToday ? Math.floor(clock.seconds / 60) * 60 : null;
  const latest = latestObservedV3(classes);

  return (
    <section className="pa3-schedule" aria-labelledby="pa3-schedule-title">
      <h2 id="pa3-schedule-title" className="pa3-page-title" tabIndex={-1}>
        {PAGE_LOADING_V3.schedule.title}
      </h2>

      {classes === null ? status : null}
      {classes?.length === 0 ? (
        <Card className="pa3-card">
          <p className="pa3-schedule-empty">O horário da turma ainda não está disponível.</p>
        </Card>
      ) : null}
      {classes && classes.length > 0 ? (
        <>
          {/* The lesson going on now; a day without school says why in its own panel. */}
          {classes.map((item) =>
            item.bells ? (
              <NowCardV3
                key={'now' + item.label}
                item={item}
                week={weekRows.get(item)!}
                today={today}
                schoolToday={lessonsToday}
                daysOff={daysOff}
                schoolYear={schoolYear}
                seconds={clock.seconds}
                named={classes.length > 1}
              />
            ) : null,
          )}

          {/* Phone: the day's lessons, one day at a time. */}
          <WeekChipsV3
            shown={shown}
            follow={follow}
            isToday={isToday}
            isOff={(weekday) => offAt(weekday) !== null}
            onPick={pick}
          />

          {classes.map((item) => (
            <Card key={item.label} className="pa3-card pa3-schedule-card">
              {/* The class's name only when the student has more than one (regular + integral, AEE). */}
              {classes.length > 1 ? <p className="pa3-schedule-class">{item.label}</p> : null}

              <div className="pa3-schedule-day">
                <DaySliderV3
                  shown={shown}
                  swipedSide={swipedSide}
                  onChange={pick}
                  onDrag={(progress, dragging) => follow.current?.(progress, dragging)}
                  panel={dayPanelV3(weekRows.get(item)!, offAt, isToday, liveSeconds)}
                />
              </div>

              {/* Computer: the whole week side by side, today's column marked (a break may sit
                    after a different lesson each day, so each day is its own column). */}
              <fieldset
                className="min-w-auto pa3-schedule-week"
                aria-label={`Horário da semana${classes.length > 1 ? ', ' + item.label : ''}`}
              >
                {DAYS.map((day) => {
                  const dayOff = offAt(day.weekday);
                  return (
                    <Card
                      key={day.weekday}
                      variant="secondary"
                      className={'pa3-schedule-column' + (isToday(day.weekday) ? ' is-today' : '')}
                    >
                      <h3>
                        {day.long.replace('-feira', '')}
                        {isToday(day.weekday) ? (
                          <span className="pa3-week-chip-today">hoje</span>
                        ) : null}
                      </h3>
                      {dayOff ? <DayOffV3 day={dayOff} today={isToday(day.weekday)} /> : null}
                      <DayListV3
                        rows={weekRows.get(item)![day.weekday - 1]!}
                        now={isToday(day.weekday) && !dayOff ? liveSeconds : null}
                        label={`Aulas de ${day.long.toLowerCase()}`}
                      />
                    </Card>
                  );
                })}
              </fieldset>
            </Card>
          ))}

          {/* When the class's grid was last read (no source name). */}
          {latest ? (
            <p className="pa3-footnote">Atualizado em {schoolShortDateTimeTextV1(latest)}</p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
