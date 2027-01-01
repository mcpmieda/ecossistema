import { officialSubjectV1 } from '../../../../shared/student-portal-contracts/official-subjects-v1';
import type { ClassAbsencesV1, TeachersAbsencesV1 } from '../../../../shared/teachers/portal-v1';
import {
  readTermRangesV2,
  type StudentYearV2,
  type TermRangesV2,
} from '../../../attendance/student-years-v2';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { apartV1, readKeptFrequencyV1 } from '../records/student-records-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { MINE_SQL_V1 } from './agenda-v1';
import { subjectV1 } from './portal-scope-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

type OfSubjectV1 = StudentYearV2['subjects'][number];
/** The attendance of a class, and what `countOf` takes of it in a subject, by student. Whom it is not
 * given in full is left out. */
async function countsV1(
  database: GradebookPostgresTransactionalPortV1,
  {
    year,
    classId,
    terms,
    since,
  }: { year: number; classId: number; terms: TermRangesV2; since?: string },
) {
  const { years } = await apartV1(
    database,
    'frequency',
    { schoolDays: null, years: new Map() },
    (db) => readKeptFrequencyV1(db, year, classId, terms, { since }),
  );
  return (subject: string, countOf: (own: OfSubjectV1) => number | null | undefined) =>
    Object.fromEntries(
      [...years].flatMap(([student, { subjects }]) => {
        const own = subjects.find((one) => one.subject === subject);
        const count = (own && countOf(own)) ?? null;
        return count === null ? [] : [[String(student), count] as const];
      }),
    );
}

/**
 * The absences of the month in the subject of each class of the teacher, as the Ficha counts them: who
 * the diary does not give in full is left out. Only the month is read, a class at a time and each on its
 * own: the attendance is the heaviest reading of the school, and the page is already open without it.
 */
export async function readAbsencesV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
): Promise<TeachersAbsencesV1> {
  const { year, today, offers, terms } = await database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    const entry = await enterPortalV1(tx, person);
    const rows = await tx.query<Record<string, unknown>>(
      `SELECT m.id,m.turma_id,d.nome AS subject,to_char(${SCHOOL_TODAY_SQL_V1},'YYYY-MM') AS today
      FROM (${MINE_SQL_V1}) m JOIN gradebook.disciplina d ON d.id=m.disciplina_id`,
      [entry.year, entry.offers],
    );
    return {
      year: entry.year,
      today: String(rows[0]?.today),
      offers: rows.map((row) => ({
        id: String(row.id),
        classId: Number(row.turma_id),
        subject: officialSubjectV1(String(row.subject)),
      })),
      terms: await readTermRangesV2(tx, entry.year),
    };
  });
  const found: Record<string, Record<string, number>> = {};
  const [now, month] = today.split('-').map(Number) as [number, number];
  // This month is of no lesson of a year that is over.
  if (now !== year) return found;
  for (const classId of new Set(offers.map((offer) => offer.classId))) {
    const countsOf = await countsV1(database, { year, classId, terms, since: `${today}-01` });
    for (const offer of offers.filter((item) => item.classId === classId)) {
      const counts = countsOf(offer.subject, ({ months }) => months[month - 1]);
      if (Object.keys(counts).length) found[offer.id] = counts;
    }
  }
  return found;
}

/** The absences of the year in one class of the teacher, as the Ficha counts them in the subject. */
export async function readYearAbsencesV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  id: string,
): Promise<ClassAbsencesV1> {
  const { subject, ...of } = await database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    const entry = await enterPortalV1(tx, person, Number(id));
    const { classId, subject } = await subjectV1(tx, entry, id);
    return { year: entry.year, classId, subject, terms: await readTermRangesV2(tx, entry.year) };
  });
  const countsOf = await countsV1(database, of);
  return countsOf(officialSubjectV1(subject), ({ absences }) => absences);
}
