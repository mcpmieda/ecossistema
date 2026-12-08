/*
 * What one school day was for a student, the same everywhere it is shown (the Portal's calendar,
 * the Conselho's year on the teachers' phones): "sem falta", "faltou algumas aulas" (an absence
 * in some lessons, one at least not justified), "faltou o dia todo" (in every lesson, one at least
 * not justified) or "justificado" (every absence of the day justified). A day counts once it is
 * over and its shifts were read in full: today never does (frequencyCountV2).
 */

export type FrequencyDayMarkV1 = {
  readonly date: string;
  readonly slot: number;
  readonly shift: string;
  readonly mark: 'X' | 'J';
};
export type FrequencyLessonDayV1 = {
  readonly date: string;
  readonly shift: string;
  readonly slots: readonly number[];
  readonly complete: boolean;
};
export type ShiftLessonsV1 = {
  readonly shift: string;
  readonly slots: readonly number[];
  readonly complete: boolean;
};
export type FrequencyDayKindV1 = 'clear' | 'partial' | 'full' | 'justified';

/** A day already over whose shifts were read in full: nothing more will come. */
export const settledDayV1 = (date: string, today: string, lessons: readonly ShiftLessonsV1[]) =>
  date < today && lessons.every((item) => item.complete);

export function marksByDayV1<T extends { readonly date: string }>(marks: readonly T[]) {
  const map = new Map<string, T[]>();
  for (const mark of marks) {
    const list = map.get(mark.date);
    if (list) list.push(mark);
    else map.set(mark.date, [mark]);
  }
  return map;
}

/**
 * Each date's lessons by shift. The server sends one lesson day per date and shift, its positions
 * in order. A mark on a position the day's latest reading does not hold (kept from an older
 * reading), or on a date with no lesson day, adds that position to its shift, which is then not
 * complete: a mark without its lesson is a reading not complete, never "sem falta".
 */
export function lessonsByDayV1(
  days: readonly FrequencyLessonDayV1[],
  marksByDay: ReadonlyMap<string, readonly { readonly shift: string; readonly slot: number }[]>,
) {
  const map = new Map<string, ShiftLessonsV1[]>();
  for (const day of days) {
    const lessons = { shift: day.shift, slots: day.slots, complete: day.complete };
    const list = map.get(day.date);
    if (list) list.push(lessons);
    else map.set(day.date, [lessons]);
  }
  for (const [date, marks] of marksByDay) {
    const list = map.get(date) ?? [];
    for (const mark of marks) {
      const index = list.findIndex((item) => item.shift === mark.shift);
      const group = list[index];
      if (group?.slots.includes(mark.slot)) continue;
      const lessons = {
        shift: mark.shift,
        slots: [...(group?.slots ?? []), mark.slot].sort((a, b) => a - b),
        complete: false,
      };
      if (group) list[index] = lessons;
      else list.push(lessons);
    }
    list.sort((a, b) => a.shift.localeCompare(b.shift));
    map.set(date, list);
  }
  return map;
}

/** The day's lessons missed: how many, their share of the day and whether all were justified. */
export function missedOfDayV1(
  lessons: readonly ShiftLessonsV1[],
  marks: readonly { readonly shift: string; readonly slot: number; readonly mark: 'X' | 'J' }[],
) {
  const order = lessons.flatMap((group) => group.slots.map((slot) => `${group.shift}:${slot}`));
  const missedAt = new Set(marks.map((mark) => `${mark.shift}:${mark.slot}`));
  const count = order.filter((key) => missedAt.has(key)).length;
  return {
    order,
    missedAt,
    count,
    share: order.length ? count / order.length : 0,
    justified: count > 0 && marks.every((mark) => mark.mark === 'J'),
  };
}

/** The kind of a day by its absences. */
export function dayKindV1(day: {
  readonly count: number;
  readonly share: number;
  readonly justified: boolean;
}): FrequencyDayKindV1 {
  if (day.count === 0) return 'clear';
  if (day.justified) return 'justified';
  return day.share >= 1 ? 'full' : 'partial';
}

const LETTERS_V1: Record<FrequencyDayKindV1, string> = {
  clear: 'o',
  partial: 's',
  full: 'a',
  justified: 'j',
};
const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/**
 * The year day by day in one letter a day, from the first school day to the last (o sem falta,
 * s algumas aulas, a o dia todo, j justificado, - sem aula, . not counted yet: today on, or a day
 * not read in full). A school day is the calendar's (a Saturday of lessons included); without it,
 * a day with lessons. A past school day with no lesson before the diary's last reading (`readOn`)
 * had none for the student: "sem aula", as the Portal says.
 */
export function yearDaysV1(input: {
  readonly days: readonly FrequencyLessonDayV1[];
  readonly marks: readonly FrequencyDayMarkV1[];
  readonly today: string;
  readonly schoolDays: ReadonlySet<string> | undefined;
  readonly first: string;
  readonly last: string;
  readonly readOn?: string | null;
}): { readonly first: string; readonly days: string } | null {
  // No school day known (a student without lessons yet): nothing to draw.
  if (!input.first || !input.last || input.first > input.last) return null;
  const marksByDay = marksByDayV1(input.marks);
  const lessonsByDay = lessonsByDayV1(input.days, marksByDay);
  let text = '';
  for (let date = input.first; date <= input.last && text.length < 400; date = addDays(date, 1)) {
    const lessons = lessonsByDay.get(date) ?? [];
    const school = input.schoolDays ? input.schoolDays.has(date) : lessons.length > 0;
    const read = Boolean(input.readOn) && date < input.today && date < input.readOn!;
    if (!school || (!lessons.length && read)) text += '-';
    else if (!lessons.length || !settledDayV1(date, input.today, lessons)) text += '.';
    else text += LETTERS_V1[dayKindV1(missedOfDayV1(lessons, marksByDay.get(date) ?? []))];
  }
  return { first: input.first, days: text };
}
