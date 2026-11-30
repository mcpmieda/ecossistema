import type { FrequencyDayV2, FrequencySummaryV2 } from './frequency-v2';

/*
 * One sentence about the student's absences at the top of the Portal's Frequência. Plain words
 * for families: only absences WITHOUT justification (justified ones are
 * transport, medical appointments… and never count, except that "Nenhuma falta" needs no absence of
 * either kind), told in days ("cerca de"): the student's
 * absences in lessons divided by their own average of lessons per day, rounded to the nearest
 * whole day. The law's 75% makes the limit a quarter of the year's school days (50 of 200), never
 * told as days "permitidos" (it is not a right to miss them). Saturdays
 * are symbolic compensation days with automatic attendance, so they never show a trend (only
 * weekdays do). Only the first sentence that applies is shown; with none, nothing is shown.
 */
/**
 * The days of absence that fail the year: a quarter of the school days the ADM calendar marks
 * (derived from the calendar, never fixed in the code).
 */
const absenceLimitDaysV2 = (schoolDays: number) => schoolDays / 4;
/** "Perto do limite" from three fifths of the limit on (30 of the 50). */
const NEAR_LIMIT_SHARE = 0.6;
/** The last four weeks: the twenty most recent weekdays with lessons. */
const RECENT_WEEKDAYS = 20;
/**
 * A day not read in full (or with a mark in conflict) holds back the green sentences only while it
 * can still be read again or resolved: the last 30 days. An older one is a gap that never closes, and
 * it would take the praise away for the rest of the year.
 */
const OPEN_DAY_WINDOW_DAYS = 30;

export type FrequencyCommentKindV2 =
  | 'over-limit'
  | 'will-pass'
  | 'near-limit'
  | 'in-a-row'
  | 'rising'
  | 'weekday'
  | 'improving'
  | 'none-recently'
  | 'none-this-year';
type FrequencyCommentV2 = { kind: FrequencyCommentKindV2; tone: 'alert' | 'good'; text: string };

const WEEKDAY_PLURAL = [
  '',
  'às segundas-feiras',
  'às terças-feiras',
  'às quartas-feiras',
  'às quintas-feiras',
  'às sextas-feiras',
];
const days = (count: number) => (count === 1 ? '1 dia' : `${count} dias`);
const dateLabel = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}`;

/** The lesson positions of each calendar day already over, and the recent ones not read in full. */
function calendarLessonsV2(
  months: readonly Pick<FrequencySummaryV2, 'days'>[],
  today: string,
  openSince: string,
) {
  const lessons = new Map<string, Set<string>>();
  const open = new Set<string>();
  for (const day of months.flatMap((month) => month.days ?? []) as FrequencyDayV2[]) {
    if (day.date >= today) continue;
    if (day.complete === false && day.date >= openSince) open.add(day.date);
    const set = lessons.get(day.date) ?? new Set<string>();
    for (const slot of day.slots) set.add(`${day.shift}:${slot}`);
    lessons.set(day.date, set);
  }
  return { lessons, open };
}

/** Each day already over: its lessons (every shift's positions) and its absences without
 * justification, most recent first; days without lessons are left out. `open`: some shift of the day
 * was not read in full (or had a mark in conflict) in the last 30 days, as the ring and the
 * calendar show it. A mark on a position the day's lessons do not hold (kept from an older reading)
 * adds that position and leaves the day open, as frequencyCountV2 and the calendar read it: never
 * "sem falta". Only days already over: an FP there is a lesson without absence (pendingTodayV2), as
 * the Portal shows it. */
function pastSchoolDaysV2(
  months: readonly Pick<FrequencySummaryV2, 'marks' | 'days'>[],
  today: string,
) {
  const openSince = new Date(Date.parse(`${today}T12:00:00Z`) - OPEN_DAY_WINDOW_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const { lessons, open } = calendarLessonsV2(months, today, openSince);
  const absent = new Map<string, number>();
  const marked = new Set<string>();
  for (const mark of months.flatMap((month) => month.marks)) {
    if (mark.date >= today) continue;
    const set = lessons.get(mark.date) ?? new Set<string>();
    const position = `${mark.shift}:${mark.slot}`;
    if (!set.has(position)) {
      set.add(position);
      lessons.set(mark.date, set);
      if (mark.date >= openSince) open.add(mark.date);
    }
    marked.add(mark.date);
    if (mark.mark === 'X') absent.set(mark.date, (absent.get(mark.date) ?? 0) + 1);
  }
  return [...lessons.entries()]
    .map(([date, set]) => ({
      date,
      lessons: set.size,
      absences: absent.get(date) ?? 0,
      marked: marked.has(date),
      open: open.has(date),
      weekday: new Date(`${date}T12:00:00Z`).getUTCDay(),
    }))
    .filter((day) => day.lessons > 0)
    .sort((left, right) => right.date.localeCompare(left.date));
}

/** Whole weekdays missed in a row, counting back from the most recent. */
function missedInARowV2(weekdays: readonly { absences: number; lessons: number }[]) {
  let streak = 0;
  for (const day of weekdays) {
    if (day.absences < day.lessons) break;
    streak += 1;
  }
  return streak;
}

type PastDayV2 = ReturnType<typeof pastSchoolDaysV2>[number];
const alert = (kind: FrequencyCommentKindV2, text: string): FrequencyCommentV2 => ({
  kind,
  tone: 'alert',
  text,
});
const good = (kind: FrequencyCommentKindV2, text: string): FrequencyCommentV2 => ({
  kind,
  tone: 'good',
  text,
});
/** Absences per lesson in the days given (0 without lessons). */
function absenceRateV2(list: readonly PastDayV2[]) {
  const total = list.reduce((sum, day) => sum + day.lessons, 0);
  return total ? list.reduce((sum, day) => sum + day.absences, 0) / total : 0;
}
/** No absence of either kind and nothing that may hide one. */
const withoutAbsenceV2 = (day: PastDayV2) => !day.marked && !day.open;

/** The green sentences, once no warning applies. */
function goodCommentV2({
  all,
  recent,
  before,
  recentRate,
  beforeRate,
}: {
  all: readonly PastDayV2[];
  recent: readonly PastDayV2[];
  before: readonly PastDayV2[];
  recentRate: number;
  beforeRate: number;
}): FrequencyCommentV2 | null {
  if (before.length && beforeRate >= 0.1 && recentRate < 0.5 * beforeRate)
    return good('improving', 'Está faltando menos dias. Continue assim!');
  // "Nenhuma falta" is for who never missed: a justified absence is still an absence.
  // A recent day not read in full (or with a mark in conflict) may hide one: it never counts as "sem falta".
  if (all.every(withoutAbsenceV2))
    return good('none-this-year', 'Nenhuma falta este ano. Parabéns!');
  if (recent.length && recent.every(withoutAbsenceV2))
    return good('none-recently', 'Nenhuma falta nas últimas 4 semanas. Muito bem!');
  return null;
}

export function frequencyCommentV2({
  months,
  today,
  schoolDays,
  remainingSchoolDays,
}: {
  /** Every month so far, as the Portal reads them (marks and lesson days of the school calendar). */
  months: readonly Pick<FrequencySummaryV2, 'marks' | 'days'>[];
  today: string;
  /** The year's school days in the calendar (the rule's 200 without a calendar). */
  schoolDays: number;
  /** School days left in the calendar, today included (0 without a calendar). */
  remainingSchoolDays: number;
}): FrequencyCommentV2 | null {
  const limit = absenceLimitDaysV2(schoolDays);
  const all = pastSchoolDaysV2(months, today);
  if (!all.length) return null;
  const totalLessons = all.reduce((sum, day) => sum + day.lessons, 0);
  const totalAbsences = all.reduce((sum, day) => sum + day.absences, 0);
  const perDay = totalLessons / all.length;
  const absenceDays = totalAbsences / perDay;
  const shown = Math.round(absenceDays);

  // Trends on weekdays only (a Saturday never shows the student came back).
  const weekdays = all.filter((day) => day.weekday >= 1 && day.weekday <= 5);
  const recent = weekdays.slice(0, RECENT_WEEKDAYS);
  const before = weekdays.slice(RECENT_WEEKDAYS);
  const recentRate = absenceRateV2(recent);
  const beforeRate = absenceRateV2(before);
  const recentAbsenceDays = recent.reduce((sum, day) => sum + day.absences, 0) / perDay;
  const fullDays = weekdays.filter((day) => day.absences >= day.lessons);
  const streak = missedInARowV2(weekdays);
  const byWeekday = [0, 0, 0, 0, 0, 0];
  for (const day of fullDays) byWeekday[day.weekday]! += 1;
  const topWeekday = byWeekday.indexOf(Math.max(...byWeekday));

  if (absenceDays > limit)
    return alert('over-limit', `Já faltou cerca de ${days(shown)}. Pode reprovar por falta.`);
  // The pace needs about two days missed at least: "cerca de 0 dias" contradicts the warning, and
  // one day missed is no pace (owner decision 29/11/2026, D15). It holds all year: with a short
  // history (a student transferred in, or whose reading starts late) a single day may still project
  // past the limit, and shows no warning either.
  if (shown >= 2 && absenceDays + recentRate * remainingSchoolDays > limit)
    return alert(
      'will-pass',
      `Já faltou cerca de ${days(shown)}. Faltando assim, pode reprovar por falta.`,
    );
  // From three fifths of the limit on (30 days of 50). No sentence names the limit (a number of
  // days reads as freedom to miss); it only decides when a warning shows.
  if (absenceDays >= limit * NEAR_LIMIT_SHARE)
    return alert('near-limit', `Já faltou cerca de ${days(shown)}. Mais faltas podem reprovar.`);
  if (streak >= 3)
    return alert(
      'in-a-row',
      `Não vem à escola desde ${dateLabel(weekdays[streak - 1]!.date)} (${streak} dias seguidos).`,
    );
  // "Antes" needs weekdays before the last four weeks (a student who just arrived has none).
  if (before.length && recentAbsenceDays >= 4 && recentRate >= 2 * beforeRate)
    return alert(
      'rising',
      `Faltou cerca de ${days(Math.round(recentAbsenceDays))} nas últimas 4 semanas. Antes, faltava menos.`,
    );
  if (fullDays.length >= 8 && byWeekday[topWeekday]! >= 0.4 * fullDays.length)
    return alert('weekday', `Falta muito ${WEEKDAY_PLURAL[topWeekday]}.`);
  return goodCommentV2({ all, recent, before, recentRate, beforeRate });
}
