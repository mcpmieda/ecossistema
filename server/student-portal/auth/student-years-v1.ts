import { z } from 'zod';
import { FIRST_PORTAL_YEAR_V1 } from '../../../shared/student-portal-contracts/core-v1';
import { SCHOOL_YEAR_SQL_V1 } from '../../gradebook/application/school-year-v1';
import type { StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';

/** A school year the student is in, with the class, and when its lessons begin. */
export type StudentYearV1 = {
  readonly academicYear: number;
  readonly studentId: number;
  readonly name: string;
  readonly classId: number | null;
  /** The class roll's situation: null and 7 study; 1 special, 2 assisted; 3, 4 and 5 left. */
  readonly status: number | null;
  /** The first school day of the calendar; null until the school completes it. */
  readonly startsOn: string | null;
  readonly started: boolean;
};
export type PortalYearsV1 =
  | {
      readonly state: 'open';
      readonly opens: StudentYearV1;
      /** Every year the student may read, the one that opens first. */
      readonly readable: readonly StudentYearV1[];
    }
  /** Enrolled for a year whose lessons are still to begin, on `startsOn`. */
  | { readonly state: 'waiting'; readonly opens: StudentYearV1; readonly startsOn: string }
  /** The same, without a calendar: there is no day to tell yet. */
  | { readonly state: 'unscheduled' }
  | { readonly state: 'none' };

const attendsV1 = ({ status }: StudentYearV1) => ![3, 4, 5].includes(status ?? 0);

/**
 * The year the Portal opens: the newest whose lessons began and where the student has a class. The
 * enrolment in it decides who enters, so who left the school this year does not come in by the year
 * before. Who has no such year but is enrolled for the next one (a new student) waits for it.
 */
export function portalYearsV1(years: readonly StudentYearV1[]): PortalYearsV1 {
  const enrolled = years
    .filter((year) => year.classId !== null)
    .sort((one, other) => one.academicYear - other.academicYear);
  const begun = enrolled.filter((year) => year.started);
  const opens = begun.at(-1);
  if (opens && attendsV1(opens))
    return { state: 'open', opens, readable: begun.filter(attendsV1).reverse() };
  const next = enrolled.find((year) => !year.started && attendsV1(year));
  if (!next) return { state: 'none' };
  return next.startsOn === null
    ? { state: 'unscheduled' }
    : { state: 'waiting', opens: next, startsOn: next.startsOn };
}

/** Who has a card and shows in the Painel: a class this year, studying, special or come from another
 * class. The assisted (2) and who left (3, 4 and 5) do not. Over `student_year_v1 s`. */
export const ENROLLED_STUDENT_SQL_V1 =
  '(s.class_id IS NOT NULL AND (s.status IS NULL OR s.status IN (1,7)))';

/** The year an event of the account is told under when it does not enter: the last one of the student
 * that began, where the school looks for it, or the one still to begin of who has no other. */
export function lastYearV1(years: readonly StudentYearV1[]): number {
  const begun = years.filter((year) => year.started);
  return Math.max(
    FIRST_PORTAL_YEAR_V1,
    ...(begun.length ? begun : years).map((year) => year.academicYear),
  );
}

const rowsV1 = z.array(
  z
    .object({
      academic_year: z.number().int(),
      student_id: z.number().int().positive(),
      name: z.string(),
      class_id: z.number().int().positive().nullable(),
      status: z.number().int().nullable(),
      starts_on: z.iso.date().nullable(),
      started: z.boolean(),
    })
    .transform((row) => ({
      academicYear: row.academic_year,
      studentId: row.student_id,
      name: row.name,
      classId: row.class_id,
      status: row.status,
      startsOn: row.starts_on,
      started: row.started,
    })),
);

export async function readStudentYearsV1(
  tx: StudentPortalPostgresQueryV1,
  studentUid: string,
): Promise<StudentYearV1[]> {
  return rowsV1.parse(
    Array.from(
      await tx.unsafe(
        `SELECT s.academic_year,s.student_id,s.name,s.class_id,s.status,y.starts_on::text AS starts_on,y.started
        FROM student_portal.student_year_v1 s JOIN student_portal.school_year_v1 y USING(academic_year)
        WHERE s.student_uid=$1::uuid`,
        [studentUid],
      ),
    ),
  );
}

/** The school's year in course, for who has not signed in. */
export async function schoolYearInCourseV1(tx: StudentPortalPostgresQueryV1): Promise<number> {
  const [row] = await tx.unsafe(`SELECT ${SCHOOL_YEAR_SQL_V1} AS year`);
  return z
    .number()
    .int()
    .parse(row?.year ?? FIRST_PORTAL_YEAR_V1);
}
