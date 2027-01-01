import { Button } from '@heroui/react';
import { ChevronLeft } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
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
const ALL_DAYS = MONTHS.flatMap(({ days }) => days);
const weekdayOf = (day: string) => dateOf(day).getDay();
const isWeekend = (day: string) => weekdayOf(day) % 6 === 0;
/** There is a week to open: not of a Sunday, nor of a Saturday without lessons. */
const opens = (day: string) => !isWeekend(day) || SCHOOL.saturdays.has(day);

/** One line of a month: a day, or days in a row with the same to say. */
type Line = {
  from: string;
  to: string;
  kind: DayMark['kind'] | 'trimestre' | 'atividade';
  text: string;
  /** Said small, after it. */
  detail?: string | undefined;
};
/** What the school's calendar has in a month. A weekend in the middle breaks no row. */
function marksIn(days: readonly string[]): Line[] {
  const lines: Line[] = [];
  let row: Line | null = null;
  for (const day of days) {
    const mark = markOn(day);
    if (!mark && isWeekend(day)) continue;
    const text = mark?.text ?? mark?.name;
    if (row && row.kind === mark?.kind && row.text === text) row.to = day;
    else {
      const detail: string | undefined = text === mark?.name ? undefined : mark?.name.toLowerCase();
      row = mark && { from: day, to: day, kind: mark.kind, text: text!, detail };
      if (row) lines.push(row);
    }
  }
  return lines;
}
const TERM_ENDS = SCHOOL.terms.flatMap(({ name, from, to }): Line[] => [
  ...(from ? [{ from, to: from, kind: 'trimestre' as const, text: `Começa o ${name}` }] : []),
  ...(to ? [{ from: to, to, kind: 'trimestre' as const, text: `Termina o ${name}` }] : []),
]);
const dayNumber = (day: string) => Number(day.slice(8));

/** What each colour is, with how many days there are of it. */
const LEGEND = [
  ['sabado', 'sábado letivo', 'sábados letivos'],
  ['feriado', 'feriado', 'feriados'],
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
function walk(event: KeyboardEvent<HTMLElement>): void {
  const step = STEPS[event.key];
  let at = ALL_DAYS.indexOf((event.target as HTMLElement).dataset.day ?? '');
  if (!step || at < 0) return;
  event.preventDefault();
  let day: string | undefined;
  do day = ALL_DAYS[(at += step)];
  while (day && !opens(day));
  event.currentTarget.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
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
  /** The day the Tab key stops on. */
  const [stop, setStop] = useState(
    ALL_DAYS.includes(opensOn) && opens(opensOn) ? opensOn : ALL_DAYS.find(opens),
  );
  const own: Line[] = [
    ...TERM_ENDS,
    ...works.map(({ day, title, detail }) => ({
      from: day,
      to: day,
      kind: 'atividade' as const,
      text: title,
      detail,
    })),
  ];
  const marks = ALL_DAYS.flatMap((day) => markOn(day)?.kind ?? []);
  const counts = LEGEND.flatMap(([kind, one, many]) => {
    const count =
      kind === 'atividade' ? works.length : marks.filter((marked) => marked === kind).length;
    return count ? [{ kind, count, name: count === 1 ? one : many }] : [];
  });
  const dayIn = (day: string, index: number) => {
    const mark = markOn(day);
    const here = own.filter(({ from }) => from === day);
    const date = dateOf(day);
    const said = [
      ...(mark ? [markTold(mark)] : []),
      ...here.map(({ text, detail }) => (detail ? `${text}, ${detail}` : text)),
    ].join('. ');
    const isToday = day === TODAY;
    const shared = {
      'data-kind': mark?.kind,
      'data-work': here.some(({ kind }) => kind === 'atividade'),
      'data-term': here.find(({ kind }) => kind === 'trimestre')?.text.split(' ')[0],
      'data-today': isToday,
      title: said || undefined,
      style: index ? undefined : { gridColumnStart: date.getDay() + 1 },
    };
    if (!opens(day))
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
        aria-current={isToday ? 'date' : undefined}
        aria-label={`${DAY_NAMES[date.getDay()]}, ${longDay(date)}${said ? `: ${said}` : ''}`}
        onFocus={() => setStop(day)}
        onClick={() => onDay(day)}
      >
        {index + 1}
      </button>
    );
  };
  return (
    <div className="tw ty">
      <header className="tw-head">
        <h1 className="tr-letters" aria-label={`Calendário de ${SCHOOL.year}`}>
          {SCHOOL.year}
        </h1>
        <Button size="sm" className="tw-year" onPress={() => go('semana')}>
          <ChevronLeft size={15} aria-hidden="true" />
          Voltar à semana
        </Button>
        {hasCalendar() ? null : (
          <p className="ty-none">O calendário de {SCHOOL.year} ainda não foi cadastrado.</p>
        )}
        <ul className="ty-legend" aria-label="No ano">
          {counts.map(({ kind, count, name }) => (
            <li key={kind} data-kind={kind}>
              <b>{count}</b> {name}
            </li>
          ))}
        </ul>
      </header>
      <div className="ty-months" ref={months} onKeyDown={walk}>
        {MONTHS.map(({ id, name, days }) => {
          const lines = [...marksIn(days), ...own.filter(({ from }) => from.startsWith(id))].sort(
            (one, other) => one.from.localeCompare(other.from),
          );
          return (
            <section key={id} data-month={id} aria-label={name}>
              <h2>{name}</h2>
              <div className="ty-days">
                {DAY_NAMES.map((day) => (
                  <i key={day} aria-hidden="true">
                    {day.charAt(0)}
                  </i>
                ))}
                {days.map(dayIn)}
              </div>
              {lines.length ? (
                <ul>
                  {lines.map(({ from, to, kind, text, detail }) => (
                    <li key={`${from} ${kind} ${text}`} data-kind={kind}>
                      <b>
                        {from === to ? dayNumber(from) : `${dayNumber(from)} a ${dayNumber(to)}`}
                      </b>
                      <span>
                        {text} {detail ? <small>{detail}</small> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
