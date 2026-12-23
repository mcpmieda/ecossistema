import { recordMarksV1, registerStudentsV1 } from '../../support/school-database-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { ACADEMIC_FIXTURE_SQL_V1 } from '../academic/academic-fixture-v1';
import { openSyntheticSchoolV1 } from '../academic/open-school-fixture-v1';
import type { schoolPostgresV1 } from '../support/postgres-target-v1';

/** Two students of the same class in an open Portal, with marks ready to be released. */
export async function installIntegrationFixtureV1(
  database: Awaited<ReturnType<typeof schoolPostgresV1>>,
) {
  await database.exec(ACADEMIC_FIXTURE_SQL_V1);
  await registerStudentsV1(database);
  await openSyntheticSchoolV1(database.owner as unknown as StudentPortalPostgresSqlV1);
  // Like a real import: the recorded change prepares the edition an administrator can release.
  await recordMarksV1(database, 2026);
  return {
    emptyClassId: 910002,
    studentId: 910001,
    otherStudentId: 910002,
    otherName: 'SYNTHETIC ACADEMIC OTHER',
    scope: { kind: 'class', academicYear: 2026, classId: 910001 } as const,
  };
}
