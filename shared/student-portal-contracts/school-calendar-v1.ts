import { z } from 'zod';
import { isReportYearV1 } from '../student-identity/report-year-v1';
import { portalYearV1 } from './core-v1';

/*
 * The school's calendar of the year: marked in the ADM (Portal do Aluno
 * → Políticas → Calendário), one for the whole school, never per shift, class or student. The rule
 * is 200 school days ("a regra é 200 dias"); the Portal counts the year's countdown and the
 * absence limit from it. A date not marked has no school.
 */
export const SCHOOL_DAYS_REQUIRED_V1 = 200;

const SCHOOL_DAY_KINDS_V1 = [
  'letivo',
  'sabado-letivo',
  'evento-letivo',
  'feriado',
  'recesso',
  'evento',
] as const;
export const schoolDayKindV1 = z.enum(SCHOOL_DAY_KINDS_V1);
export type SchoolDayKindV1 = z.infer<typeof schoolDayKindV1>;
/** The kinds that are a school day (they count toward the 200). */
export const SCHOOL_DAY_COUNTS_V1: Record<SchoolDayKindV1, boolean> = {
  letivo: true,
  'sabado-letivo': true,
  'evento-letivo': true,
  feriado: false,
  recesso: false,
  evento: false,
};

export const schoolCalendarDayV1 = z
  .object({
    date: z.iso.date(),
    kind: schoolDayKindV1,
    // What the day is, in the school's words ("Padroeiro da cidade", "Recesso junino").
    note: z.string().trim().max(80).optional(),
  })
  .strict();
export type SchoolCalendarDayV1 = z.infer<typeof schoolCalendarDayV1>;

export const schoolCalendarDaysV1 = z
  .array(schoolCalendarDayV1)
  .max(366)
  .superRefine((days, ctx) => {
    const seen = new Set<string>();
    for (const day of days) {
      if (seen.has(day.date)) ctx.addIssue({ code: 'custom', message: 'Duplicate day' });
      seen.add(day.date);
    }
    // Never more than the rule.
    if (days.filter(isSchoolDayV1).length > SCHOOL_DAYS_REQUIRED_V1)
      ctx.addIssue({ code: 'custom', message: 'More school days than the rule' });
  });

/** A calendar only marks days of its own year. */
export const calendarFitsYearV1 = ({
  academicYear,
  days,
}: Readonly<{ academicYear: number; days: readonly SchoolCalendarDayV1[] }>) =>
  days.every((day) => day.date.startsWith(`${academicYear}-`));

/**
 * A plain school day falls Monday to Friday, a "sábado letivo" on a Saturday and an "evento com
 * aula" on any day but Sunday (on a Saturday it may be a real one); the days without school may
 * fall on any day.
 */
export function schoolDayFitsWeekdayV1(day: Pick<SchoolCalendarDayV1, 'date' | 'kind'>): boolean {
  const weekday = new Date(`${day.date}T12:00:00Z`).getUTCDay();
  if (day.kind === 'letivo') return weekday >= 1 && weekday <= 5;
  if (day.kind === 'sabado-letivo') return weekday === 6;
  if (day.kind === 'evento-letivo') return weekday !== 0;
  return true;
}

/**
 * A school day for the Portal, the limits and the OneDrive reading alike. A day saved on the wrong
 * weekday before the rule (a "dia letivo" on a Sunday) is not one: the Portal never counts it.
 */
export function isSchoolDayV1(day: Pick<SchoolCalendarDayV1, 'date' | 'kind'>): boolean {
  return SCHOOL_DAY_COUNTS_V1[day.kind] && schoolDayFitsWeekdayV1(day);
}

/**
 * The days an admin saves: besides the rules above, no "dia letivo" on a weekend and no "sábado
 * letivo" on another day. Only the write checks it, so a calendar saved before still reads.
 */
export const schoolCalendarDaysInputV1 = schoolCalendarDaysV1.superRefine((days, ctx) => {
  for (const day of days)
    if (!schoolDayFitsWeekdayV1(day))
      ctx.addIssue({ code: 'custom', message: 'School day on the wrong weekday' });
});

export const schoolCalendarV1 = z
  .object({
    academicYear: portalYearV1,
    version: z.number().int().nonnegative().safe(),
    days: schoolCalendarDaysV1,
    // The first school day in force (calendarStartV1): null while the calendar is a draft.
    startsOn: z.iso.date().nullable(),
  })
  .strict()
  .refine(calendarFitsYearV1, 'Day outside the school year');
export type SchoolCalendarV1 = z.infer<typeof schoolCalendarV1>;

/** The school days marked (isSchoolDayV1), in date order. */
export const schoolDaysOfV1 = (days: readonly SchoolCalendarDayV1[]) =>
  days
    .filter(isSchoolDayV1)
    .map((day) => day.date)
    // ISO dates: code-unit order is the calendar order.
    .sort((a, b) => Number(a > b) - Number(a < b));

/**
 * The first school day in force once these days are saved. Only a complete calendar (the 200 school
 * days) opens its year, on that day, for the Centro and the Portal; an incomplete one is a draft.
 * With the classes already begun (`startsOn` came) the other days change freely, such as a holiday
 * whose make-up day is not set yet, but moving the first one takes a complete calendar: undefined
 * means these days cannot be saved.
 */
export function calendarStartV1(
  days: readonly SchoolCalendarDayV1[],
  current: string | null,
  today: string,
): string | null | undefined {
  const school = schoolDaysOfV1(days);
  const begun = current !== null && current <= today;
  if (begun && school[0] === current) return current;
  if (school.length === SCHOOL_DAYS_REQUIRED_V1) return school[0]!;
  return begun ? undefined : null;
}

/**
 * The school year's first and last school day as the calendar marks them (the Horário ends the
 * year at its last lesson, never at a fixed date). Null with no school day.
 */
export const schoolYearSpanV1 = z
  .object({ firstDay: z.iso.date(), lastDay: z.iso.date() })
  .strict();
export type SchoolYearSpanV1 = z.infer<typeof schoolYearSpanV1>;
export function schoolYearSpanOfV1(days: readonly SchoolCalendarDayV1[]): SchoolYearSpanV1 | null {
  const school = schoolDaysOfV1(days);
  return school.length ? { firstDay: school[0]!, lastDay: school.at(-1)! } : null;
}

/** The next Monday to Friday after a date: on the one after the last school day the frequência is read
 * by its agenda for the last time. */
export function nextWeekdayV1(date: string): string {
  let next = date;
  do next = dayAfterV1(next);
  while (!isWeekdayV1(next));
  return next;
}
/**
 * How a year's frequência, with the timetable and the occurrences, is read on a day (owner decisions
 * of 22/12/2026): not before its classes began, by the agenda until the weekday after the last school
 * day, that one included, and only by the Coletor's button from then on.
 */
export type FrequencyReadingV1 = 'closed' | 'agenda' | 'button';
export function frequencyReadingV1(
  started: boolean,
  days: readonly SchoolCalendarDayV1[],
  today: string,
): FrequencyReadingV1 {
  if (!started) return 'closed';
  const last = schoolYearSpanOfV1(days)?.lastDay;
  return last && today > nextWeekdayV1(last) ? 'button' : 'agenda';
}
/** The last day the Coletor reads the year's student list: the one chosen in Configurações, or its
 * 31 December (BN-DEC-146). */
export const studentListEndV1 = (year: number, chosen: string | null) => chosen ?? `${year}-12-31`;
/** A day that can be chosen: of the year or of the next, the last one the Coletor is still told of it. */
export const studentListEndFitsV1 = (year: number, day: string) =>
  [year, year + 1].includes(Number(day.slice(0, 4)));
/**
 * Whether the Coletor reads the year's student list today: up to its end (studentListEndV1), so the
 * next year's begins beside it and then goes on alone (owner decision 23/12/2026). With no day chosen,
 * a list that is the school's roster stops with the diary: a transfer asked for after the classes
 * would take the result of who was approved.
 */
export function studentListReadV1(
  year: number,
  reading: FrequencyReadingV1,
  today: string,
  chosen: string | null,
): boolean {
  if (today > studentListEndV1(year, chosen)) return false;
  return chosen !== null || !(isReportYearV1(year) && reading === 'button');
}
export const dayAfterV1 = (date: string) =>
  new Date(Date.parse(`${date}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/**
 * What the Portal shows of the calendar (no notes, no other kinds): how many school days the year
 * has, how many are left counting today, and the last one (the countdown's end).
 */
export const schoolYearProgressV1 = z
  .object({
    schoolDays: z.number().int().nonnegative().max(366),
    remaining: z.number().int().nonnegative().max(366),
    firstDay: z.iso.date().nullable(),
    lastDay: z.iso.date().nullable(),
  })
  .strict();
type SchoolYearProgressV1 = z.infer<typeof schoolYearProgressV1>;
export function schoolYearProgressOfV1(
  days: readonly SchoolCalendarDayV1[],
  today: string,
): SchoolYearProgressV1 {
  const school = schoolDaysOfV1(days);
  return {
    schoolDays: school.length,
    remaining: school.filter((date) => date >= today).length,
    firstDay: school[0] ?? null,
    lastDay: school.at(-1) ?? null,
  };
}

/**
 * The days without school the calendar names: a holiday, a recess or an
 * event without lessons, with its note, so the Portal says why there is no lesson ("Feriado ·
 * Finados") on the Horário and on the Frequência calendar. Weekdays only: a weekend is never marked.
 * A weekday inside the school year that the calendar leaves unmarked has no school either (above:
 * "a date not marked has no school"), so it comes as "Sem aula" too; never the Horário's lessons.
 */
export const schoolDayOffV1 = z
  .object({
    date: z.iso.date(),
    kind: z.enum(['feriado', 'recesso', 'evento']),
    note: z.string().trim().max(80).optional(),
  })
  .strict();
export type SchoolDayOffV1 = z.infer<typeof schoolDayOffV1>;
export const schoolDaysOffV1 = z.array(schoolDayOffV1).max(366);
const isWeekdayV1 = (date: string) => {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return weekday >= 1 && weekday <= 5;
};
export function schoolDaysOffOfV1(days: readonly SchoolCalendarDayV1[]): SchoolDayOffV1[] {
  const named: SchoolDayOffV1[] = days
    .filter((day) => !SCHOOL_DAY_COUNTS_V1[day.kind] && isWeekdayV1(day.date))
    .map((day) => ({
      date: day.date,
      kind: day.kind as SchoolDayOffV1['kind'],
      ...(day.note ? { note: day.note } : {}),
    }));
  // Unmarked weekdays between the first and the last school day: no school, without a description.
  const span = schoolYearSpanOfV1(days);
  const unmarked: SchoolDayOffV1[] = [];
  if (span) {
    const marked = new Set(days.map((day) => day.date));
    const last = Date.parse(`${span.lastDay}T12:00:00Z`);
    for (let at = Date.parse(`${span.firstDay}T12:00:00Z`); at <= last; at += 86_400_000) {
      const date = new Date(at).toISOString().slice(0, 10);
      if (!marked.has(date) && isWeekdayV1(date)) unmarked.push({ date, kind: 'evento' });
    }
  }
  return [...named, ...unmarked].sort((left, right) => left.date.localeCompare(right.date));
}
/** The Saturdays with lessons: no school day is a Sunday. */
export const schoolSaturdaysOfV1 = (days: readonly SchoolCalendarDayV1[]) =>
  schoolDaysOfV1(days).filter((date) => !isWeekdayV1(date));
const DAY_OFF_NAMES_V1: Record<SchoolDayOffV1['kind'], string> = {
  feriado: 'Feriado',
  recesso: 'Recesso',
  evento: 'Sem aula',
};
/** "Feriado · Finados", "Recesso", "Sem aula · Jornada pedagógica". */
export const schoolDayOffLabelV1 = (day: SchoolDayOffV1) =>
  day.note && day.note !== DAY_OFF_NAMES_V1[day.kind]
    ? `${DAY_OFF_NAMES_V1[day.kind]} · ${day.note}`
    : DAY_OFF_NAMES_V1[day.kind];
