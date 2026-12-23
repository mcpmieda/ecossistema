import { z } from 'zod';
import {
  reportCardSealsRequestV1,
  reportCardSealsResultV1,
} from '../../../shared/student-portal-contracts/report-card-seals-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { countStudentSealsV1 } from '../admin/seal-warm-v1';
import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalReportCardRpcV1 } from './report-card-qr-v1';

const studentsV1 = z.array(z.object({ student_id: z.number().int().positive() })).max(200);

/** The listed students' selos brilhantes, enrolled in their year, counted as the Painel do Aluno
 * counts them (a stored total that still holds; the others counted now and stored). */
export async function readReportCardSealsV1(
  sql: StudentPortalPostgresSqlV1,
  studentIds: readonly number[],
) {
  const counts = await countStudentSealsV1(sql, async (tx) =>
    studentsV1
      .parse(
        Array.from(
          await tx.unsafe(
            `SELECT s.student_id FROM student_portal.student_year_v1 s WHERE ${ENROLLED_STUDENT_SQL_V1}
            AND s.student_id IN (SELECT value::integer FROM jsonb_array_elements_text($1::text::jsonb))`,
            [JSON.stringify(studentIds)],
          ),
        ),
      )
      .map((student) => student.student_id),
  );
  const seals = [...counts].flatMap(([studentId, count]) =>
    count === null ? [] : [{ studentId, seals: count }],
  );
  return reportCardSealsResultV1.parse({ contractVersion: 1, state: 'ready', seals });
}

/** The Banco's report cards: each listed student's selos brilhantes, read as the Painel do Aluno
 * reads them, within the actor's reading budget. */
export function portalReportCardSealsRpcV1(
  env: PortalCompositionEnvV1,
  context: unknown,
  input: unknown,
) {
  return portalReportCardRpcV1(
    env,
    context,
    input,
    reportCardSealsRequestV1,
    'read',
    (sql, request) => readReportCardSealsV1(sql, request.studentIds),
  );
}
