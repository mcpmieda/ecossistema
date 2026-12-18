import { z } from 'zod';
import {
  reportCardSealsRequestV1,
  reportCardSealsResultV1,
} from '../../../shared/student-portal-contracts/report-card-seals-v1';
import { ENROLLED_ACCOUNT_SQL_V1 } from '../admin/queries-v1';
import { countAccountSealsV1 } from '../admin/seal-warm-v1';
import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalReportCardRpcV1 } from './report-card-qr-v1';

const accountsV1 = z.array(z.object({ id: z.uuid(), student_id: z.string() })).max(200);

/** The listed students' selos brilhantes, enrolled this year, counted as the Painel do Aluno counts
 * them (a stored total that still holds; the others counted now and stored). */
export async function readReportCardSealsV1(
  sql: StudentPortalPostgresSqlV1,
  studentIds: readonly number[],
) {
  let accounts: z.infer<typeof accountsV1> = [];
  const counts = await countAccountSealsV1(sql, async (tx) => {
    accounts = accountsV1.parse(
      await tx.unsafe(
        `SELECT a.id,a.gradebook_student_id::text AS student_id FROM student_portal.account a
        WHERE a.academic_year=2026 AND ${ENROLLED_ACCOUNT_SQL_V1}
          AND a.gradebook_student_id IN (SELECT value::bigint FROM jsonb_array_elements_text($1::text::jsonb))`,
        [JSON.stringify(studentIds)],
      ),
    );
    return accounts.map((account) => account.id);
  });
  const seals = accounts.flatMap((account) => {
    const count = counts.get(account.id);
    return typeof count === 'number'
      ? [{ studentId: Number(account.student_id), seals: count }]
      : [];
  });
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
