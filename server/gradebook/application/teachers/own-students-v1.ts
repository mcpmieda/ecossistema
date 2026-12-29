import type { PhotoAdminSubjectV1 } from '../../../../shared/student-photos/admin-http-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { MINE_SQL_V1 } from './agenda-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/** Whether every one of these students is, or was in the year, in a class of the teacher, with the
 * portal open to them: whose photos they see. */
export async function teachesAllV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  subjects: readonly PhotoAdminSubjectV1[],
): Promise<boolean> {
  return database.transaction(async (tx) => {
    const of = subjects.find((subject) => subject.source === 'gradebook')?.academicYear;
    const { year, offers } = await enterPortalV1(tx, { ...person, year: of });
    const asked = subjects.flatMap((subject) =>
      subject.source === 'gradebook' && subject.academicYear === year ? subject.studentIds : [null],
    );
    if (asked.includes(null)) return false;
    const rows = await tx.query<Record<string, unknown>>(
      `SELECT DISTINCT v.aluno_id FROM (${MINE_SQL_V1}) m JOIN gradebook.vinculo v ON v.turma_id=m.turma_id`,
      [year, offers],
    );
    const own = new Set(rows.map((row) => Number(row.aluno_id)));
    return asked.every((student) => own.has(student!));
  });
}
