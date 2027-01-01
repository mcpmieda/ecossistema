import { Button, Popover } from '@heroui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  DAY_NAMES,
  dateOf,
  hasCalendar,
  isoOf,
  longDay,
  markOn,
  SCHOOL,
  type DayMark,
} from '../school';
import { go } from './pages';
import { isStill, useSideways } from './sideways';

/** What has a day of its own: an activity of the teacher, or a trimester that closes. */
export type Dated = { id: string; day: string; title: string; detail: string };
/** "Feriado · Tiradentes", or "Recesso" alone. */
export const markTold = ({ name, text }: DayMark) =>
  text && text !== name ? `${name} · ${text}` : name;

const TODAY = isoOf(SCHOOL.today.date);
const MONTHS = Array.from({ length: 12 }, (_, month) => {
  const first = new Date(SCHOOL.year, month, 1);
  const name = first.toLocaleDateString('pt-BR', { month: 'long' });
  return {
    id: isoOf(first).slice(0, 7),
    name: name.charAt(0).toUpperCase() + name.slice(1),
    days: Array.from({ length: new Date(SCHOOL.year, month + 1, 0).getDate() }, (__, day) =>
      isoOf(new Date(SCHOOL.year, month, day + 1)),
    ),
  };
});
export const ALL_DAYS = MONTHS.flatMap(({ days }) => days);
const weekdayOf = (day: string) => dateOf(day).getDay();
const isWeekend = (day: string) => weekdayOf(day) % 6 === 0;
/** It has a place in the agenda: not a Sunday, nor a Saturday without lessons. */
const opens = (day: string) => !isWeekend(day) || SCHOOL.saturdays.has(day);
/** The days of the year in the agenda, one after the other. */
export const agendaDays = () => ALL_DAYS.filter(opens);
const NO_CALENDAR = `O calendário de ${SCHOOL.year} ainda não foi cadastrado.`;

/** One line of a month: a day, or days in a row with the same to say. */
export type Line = {
  from: string;
  to: string;
  kind: DayMark['kind'] | 'trimestre' | 'atividade';
  text: string;
  /** Said small, after it; with nothing more to say, it is blank. */
  detail: string;
};
function lineOn(day: string): Line | null {
  const mark = markOn(day);
  if (!mark) return null;
  const { kind, name, text } = mark;
  const isNamed = text !== null && text !== name;
  return {
    from: day,
    to: day,
    kind,
    text: text ?? name,
    detail: isNamed ? name.toLowerCase() : '',
  };
}
/** What the school's calendar has in some days. A weekend in the middle breaks no row. */
export function marksIn(days: readonly string[]): Line[] {
  const lines: Line[] = [];
  let row: Line | null = null;
  for (const day of days) {
    const line = lineOn(day);
    if (!line && isWeekend(day)) continue;
    if (line && row?.kind === line.kind && row.text === line.text) row.to = day;
    else {
      row = line;
      if (row) lines.push(row);
    }
  }
  return lines;
}
const TERM_ENDS = SCHOOL.terms.flatMap(({ name, from, to }): Line[] => [
  ...(from
    ? [{ from, to: from, kind: 'trimestre' as const, text: `Começa o ${name}`, detail: '' }]
    : []),
  ...(to
    ? [{ from: to, to, kind: 'trimestre' as const, text: `Termina o ${name}`, detail: '' }]
    : []),
]);
const dayNumber = (day: string) => Number(day.slice(8));

/** What each colour is, with how many days there are of it. */
export const LEGEND = [
  ['sabado', 'sábado letivo', 'sábados letivos'],
  ['feriado', 'dia de feriado', 'dias de feriado'],
  ['recesso', 'dia de recesso', 'dias de recesso'],
  ['evento', 'dia sem aula', 'dias sem aula'],
  ['atividade', 'atividade sua', 'atividades suas'],
] as const;

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};
/** The arrows go from day to day, over the ones that do not open. */
function walk(event: KeyboardEvent<HTMLButtonElement>): void {
  const step = STEPS[event.key];
  if (!step) return;
  event.preventDefault();
  const days = event.currentTarget.closest('.ty')!;
  const dayAt = (at: number) => days.querySelector<HTMLElement>(`[data-day="${ALL_DAYS[at]}"]`);
  let at = ALL_DAYS.indexOf(event.currentTarget.dataset.day!) + step;
  while (ALL_DAYS[at] && !dayAt(at)) at += step;
  dayAt(at)?.focus();
}

/** What is written of the year besides the school's calendar: the trimesters, and what is of the teacher. */
const linesOf = (works: readonly Dated[]): Line[] => [
  ...TERM_ENDS,
  ...works.map(({ day, title, detail }) => ({
    from: day,
    to: day,
    kind: 'atividade' as const,
    text: title,
    detail,
  })),
];

/** The days of a month, each with its colour, and what they have beside them or under them. */
function MonthDays({
  days,
  own,
  stop,
  chosen,
  isAnyDay = false,
  onStop,
  onDay,
}: Readonly<{
  days: readonly string[];
  own: readonly Line[];
  /** The day the Tab key stops on. */
  stop: string | undefined;
  /** The one that is open, where there is one. */
  chosen?: string;
  /** A Sunday too. */
  isAnyDay?: boolean;
  onStop: (day: string) => void;
  onDay: (day: string) => void;
}>) {
  const here = own.filter(({ from }) => from.slice(0, 7) === days[0]!.slice(0, 7));
  const lines = [...marksIn(days), ...here].sort((one, other) =>
    one.from.localeCompare(other.from),
  );
  const dayIn = (day: string, index: number) => {
    const mark = markOn(day);
    const on = here.filter(({ from }) => from === day);
    const date = dateOf(day);
    const said = [
      ...(mark ? [markTold(mark)] : []),
      ...on.map(({ text, detail }) => (detail ? `${text}, ${detail}` : text)),
    ].join('. ');
    const isToday = day === TODAY;
    const shared = {
      'data-kind': mark?.kind,
      'data-work': on.some(({ kind }) => kind === 'atividade'),
      'data-term': on.find(({ kind }) => kind === 'trimestre')?.text.split(' ')[0],
      'data-today': isToday,
      title: said || undefined,
      style: index ? undefined : { gridColumnStart: date.getDay() + 1 },
    };
    if (!isAnyDay && !opens(day))
      return (
        <span key={day} {...shared}>
          {index + 1}
        </span>
      );
    return (
      <button
        key={day}
        type="button"
        {...shared}
        data-day={day}
        tabIndex={day === stop ? 0 : -1}
        aria-pressed={chosen === undefined ? undefined : day === chosen}
        aria-current={isToday ? 'date' : undefined}
        aria-label={[`${DAY_NAMES[date.getDay()]}, ${longDay(date)}`, said]
          .filter(Boolean)
          .join(': ')}
        onFocus={() => onStop(day)}
        onKeyDown={walk}
        onClick={() => onDay(day)}
      >
        {index + 1}
      </button>
    );
  };
  return (
    <>
      <div className="ty-days">
        {DAY_NAMES.map((day) => (
          <i key={day} aria-hidden="true">
            {day.charAt(0)}
          </i>
        ))}
        {days.map((day, index) => dayIn(day, index))}
      </div>
      {lines.length ? (
        <ul>
          {lines.map(({ from, to, kind, text, detail }) => (
            <li key={`${from} ${kind} ${text}`} data-kind={kind}>
              <b>{from === to ? dayNumber(from) : `${dayNumber(from)} a ${dayNumber(to)}`}</b>{' '}
              <span>
                {text} {detail ? <small>{detail}</small> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

/** Between a month and the one at its side (`.ty-month`). */
const GAP = 24;
const ARRIVES = { duration: 340, easing: 'cubic-bezier(0.3, 1.2, 0.5, 1)' };
type Choice = Readonly<{
  works?: readonly Dated[];
  /** The one that is chosen; with none, it opens on `near` or today. */
  day: string | null;
  near?: string | null;
  /** A day without lessons may be chosen too, as the end of an activity. */
  isAnyDay?: boolean;
  onDay: (day: string) => void;
}>;
/** One month at a time, to choose a day, with the one before and the next at its sides, for the finger to bring. */
function DayPicker({ works = [], day, near, isAnyDay = false, onDay }: Choice) {
  const from = day ?? near ?? TODAY;
  const [at, setAt] = useState(Number(from.slice(5, 7)) - 1);
  const [stop, setStop] = useState(from);
  const strip = useRef<HTMLDivElement>(null);
  const last = useRef(at);
  /** Where the hand left the strip. */
  const left = useRef(0);
  const take = (x: number) => {
    if (!isStill()) strip.current!.style.transform = x ? `translateX(${x}px)` : '';
  };
  const arrive = (from: number) => {
    take(0);
    if (!isStill()) strip.current!.animate([{ transform: `translateX(${from}px)` }, {}], ARRIVES);
  };
  useLayoutEffect(() => {
    const way = at - last.current;
    last.current = at;
    if (!way) return;
    if (document.activeElement?.closest('.ty-month[inert]')) strip.current!.focus();
    arrive(way * (strip.current!.offsetWidth + GAP) + left.current);
    left.current = 0;
  }, [at]);
  const hands = useSideways(strip, {
    isOpen: (side) => MONTHS[at + side] !== undefined,
    onTake: () => isStill() || strip.current!.getAnimations().forEach((move) => move.cancel()),
    onMove: take,
    onLet: (side, x) => {
      if (!MONTHS[at + side]) return false;
      left.current = x;
      setAt(at + side);
      return true;
    },
    onBack: arrive,
  });
  const { id, name } = MONTHS[at]!;
  const own = linesOf(works);
  return (
    <section className="ty ty-pick" aria-label={name}>
      <header>
        <Button
          isIconOnly
          variant="ghost"
          aria-label="Mês anterior"
          isDisabled={at === 0}
          onPress={() => setAt(at - 1)}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </Button>
        <h2 aria-live="polite">
          {name} de {SCHOOL.year}
        </h2>
        <Button
          isIconOnly
          variant="ghost"
          aria-label="Próximo mês"
          isDisabled={at === MONTHS.length - 1}
          onPress={() => setAt(at + 1)}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </Button>
      </header>
      <div className="ty-strip" ref={strip} tabIndex={-1} {...hands}>
        {MONTHS.slice(Math.max(0, at - 1), at + 2).map((month) => (
          <div
            key={month.id}
            className="ty-month"
            data-side={month.id === id ? undefined : Math.sign(month.id.localeCompare(id))}
            inert={month.id !== id}
            aria-hidden={month.id !== id || undefined}
          >
            <MonthDays
              days={month.days}
              own={own}
              stop={
                stop.startsWith(month.id) ? stop : month.days.find((one) => isAnyDay || opens(one))
              }
              chosen={day ?? ''}
              isAnyDay={isAnyDay}
              onStop={setStop}
              onDay={onDay}
            />
          </div>
        ))}
      </div>
      {hasCalendar() ? null : <p>{NO_CALENDAR}</p>}
    </section>
  );
}

/** What opens a month over the page to choose a day (`children`), and goes with it. */
export function DayPopover({
  label,
  placement = 'bottom',
  children,
  onDay,
  ...choice
}: Choice &
  Readonly<{
    label: string;
    placement?: ComponentProps<typeof Popover.Content>['placement'];
    children: ReactNode;
  }>) {
  const [isOpen, setOpen] = useState(false);
  return (
    <Popover isOpen={isOpen} onOpenChange={setOpen}>
      {children}
      <Popover.Content placement={placement} className="ty-pop">
        <Popover.Dialog aria-label={label}>
          <DayPicker
            {...choice}
            onDay={(day) => {
              setOpen(false);
              onDay(day);
            }}
          />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

/** The twelve months on the wall, each with what it has written beside it. A day opens its week. */
export function YearCalendar({
  works,
  phone,
  opensOn,
  onDay,
}: Readonly<{
  works: readonly Dated[];
  phone: boolean;
  /** The day in sight as it opens, where the months are one under the other. */
  opensOn: string;
  onDay: (day: string) => void;
}>) {
  const months = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const month = opensOn.slice(0, 7);
    // The first one is in sight already, with the top of the page.
    if (phone && month !== MONTHS[0]!.id)
      months.current
        ?.querySelector(`[data-month="${month}"]`)
        ?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);
  const [stop, setStop] = useState(opensOn);
  const own = linesOf(works);
  const marks = ALL_DAYS.flatMap((day) => markOn(day)?.kind ?? []);
  const counts = LEGEND.flatMap(([kind, one, many]) => {
    const count =
      kind === 'atividade' ? works.length : marks.filter((marked) => marked === kind).length;
    return count ? [{ kind, count, name: count === 1 ? one : many }] : [];
  });
  return (
    <div className="tw ty">
      <header className="tw-head">
        <h1 className="tr-letters" aria-label={`Calendário de ${SCHOOL.year}`}>
          {SCHOOL.year}
        </h1>
        <div className="tw-tools">
          <Button size="sm" onPress={() => go('semana')}>
            <ChevronLeft size={15} aria-hidden="true" />
            Voltar à semana
          </Button>
        </div>
        {hasCalendar() ? null : <p className="ty-none">{NO_CALENDAR}</p>}
        <ul className="ty-legend" aria-label="No ano">
          {counts.map(({ kind, count, name }) => (
            <li key={kind} data-kind={kind}>
              <b>{count}</b> {name}
            </li>
          ))}
        </ul>
      </header>
      <div className="ty-months" ref={months}>
        {MONTHS.map(({ id, name, days }) => (
          <section key={id} data-month={id} aria-label={name}>
            <h2>{name}</h2>
            <MonthDays days={days} own={own} stop={stop} onStop={setStop} onDay={onDay} />
          </section>
        ))}
      </div>
    </div>
  );
}
