import { officialSubjectV1 } from '../../../../shared/student-portal-contracts/official-subjects-v1';
import type { TeachersAbsencesV1 } from '../../../../shared/teachers/portal-v1';
import { readTermRangesV2 } from '../../../attendance/student-years-v2';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { apartV1, readKeptFrequencyV1 } from '../records/student-records-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { MINE_SQL_V1 } from './agenda-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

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
    const { years } = await apartV1(
      database,
      'frequency',
      { schoolDays: null, years: new Map() },
      (db) => readKeptFrequencyV1(db, year, classId, terms, { since: `${today}-01` }),
    );
    for (const offer of offers.filter((item) => item.classId === classId)) {
      const counts = [...years].flatMap(([student, { subjects }]) => {
        const own = subjects.find(({ subject }) => subject === offer.subject);
        const count = own?.months[month - 1] ?? null;
        return count === null ? [] : [[String(student), count] as const];
      });
      if (counts.length) found[offer.id] = Object.fromEntries(counts);
    }
  }
  return found;
}
