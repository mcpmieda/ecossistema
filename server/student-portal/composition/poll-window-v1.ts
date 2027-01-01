import {
  isSchoolDayV1,
  SCHOOL_DAY_COUNTS_V1,
  type SchoolDayKindV1,
} from '../../../shared/student-portal-contracts/school-calendar-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalDatabaseV1 } from './database-v1';

/**
 * Whether a day is a school day, for the OneDrive reading: its 10 s poll lasts longer on school
 * days. The Portal owns the calendar, so it answers; the notes Worker's database role does not
 * read that table.
 */
export type SchoolDayWindowV1 = {
  readonly schoolDay: boolean;
  readonly source: 'calendar' | 'weekday-fallback';
};

/** Monday = 1 … Sunday = 7, of a "YYYY-MM-DD" day. */
function isoWeekdayV1(day: string): number {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

/** The window of `day` from the calendar days as stored (they may be missing). */
export function schoolDayWindowV1(day: string, calendarDays: unknown): SchoolDayWindowV1 {
  if (!Array.isArray(calendarDays) || calendarDays.length === 0) {
    const weekday = isoWeekdayV1(day);
    return { schoolDay: weekday >= 1 && weekday <= 5, source: 'weekday-fallback' };
  }
  const entry = (calendarDays as Array<{ date?: unknown; kind?: unknown }>).find(
    (item) => item?.date === day,
  );
  // An unknown kind from the stored json is not a school day.
  const kind =
    typeof entry?.kind === 'string' && Object.hasOwn(SCHOOL_DAY_COUNTS_V1, entry.kind)
      ? (entry.kind as SchoolDayKindV1)
      : null;
  return { schoolDay: kind !== null && isSchoolDayV1({ date: day, kind }), source: 'calendar' };
}

const DAY_V1 = /^\d{4}-\d{2}-\d{2}$/u;

/** jsonb may come back as text, depending on the driver's parsing. */
function jsonValueV1(value: unknown): unknown {
  if (typeof value !== 'string') return value ?? null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function readSchoolDayWindowV1(
  env: PortalCompositionEnvV1,
  day: string,
): Promise<SchoolDayWindowV1 | null> {
  if (!DAY_V1.test(day)) return null;
  const year = Number(day.slice(0, 4));
  return portalDatabaseV1(env, 'cleanup', async (sql) => {
    // Until the new year is made, the calendar is the one before, in which January has no school day.
    const [calendar] = await sql.unsafe(
      'SELECT days_json FROM student_portal.school_calendar_v1 WHERE academic_year<=$1 ORDER BY academic_year DESC LIMIT 1',
      [year],
    );
    return schoolDayWindowV1(
      day,
      jsonValueV1((calendar as { days_json?: unknown } | undefined)?.days_json),
    );
  });
}
