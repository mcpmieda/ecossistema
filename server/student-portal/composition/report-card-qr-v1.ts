import { trustedAdminContextV1 } from '../../../shared/student-portal-contracts/admin-v1';
import { PORTAL_ORIGIN_V1 } from '../../../shared/student-portal-contracts/core-v1';
import {
  reportCardQrRequestV1,
  reportCardQrResultV1,
} from '../../../shared/student-portal-contracts/report-card-qr-v1';
import { ENROLLED_ACCOUNT_SQL_V1 } from '../admin/queries-v1';
import { limitTrustedOperationV1 } from './admin-rate-limit-v1';
import { portalKeysV1, type PortalCompositionEnvV1 } from './config-v1';
import { portalContextFreshV1 } from './monitoring-v1';
import { portalDatabaseV1 } from './database-v1';
import { portalFailureV1 } from '../runtime/http-v1';
import type { CryptoPortV1 } from '../../../shared/student-portal-contracts/ports-v1';
import type { StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';

/** The listed students' active QR, enrolled this year, signed as the Painel do Aluno reprints it. */
export async function readReportCardQrsV1(
  sql: StudentPortalPostgresQueryV1,
  cryptoPort: Pick<CryptoPortV1, 'signQr'>,
  studentIds: readonly number[],
) {
  const rows = await sql.unsafe(
    `SELECT a.gradebook_student_id::text AS student_id,q.credential_id,q.key_version
    FROM student_portal.account a
    JOIN student_portal.qr_credential q ON q.account_id=a.id AND q.state='active'
    WHERE a.academic_year=2026 AND ${ENROLLED_ACCOUNT_SQL_V1}
      AND a.gradebook_student_id IN (SELECT value::bigint FROM jsonb_array_elements_text($1::text::jsonb))`,
    [JSON.stringify(studentIds)],
  );
  const cards = await Promise.all(
    rows.map(async (row) => {
      const credentialId = String(row.credential_id);
      const version = Number(row.key_version);
      const signature = await cryptoPort.signQr(credentialId, version);
      return {
        studentId: Number(row.student_id),
        qr: `${PORTAL_ORIGIN_V1}/access#v1.${credentialId}.${version}.${signature}`,
      };
    }),
  );
  return reportCardQrResultV1.parse({ contractVersion: 1, state: 'ready', cards });
}

/**
 * Named internal capability for the Banco's printed report cards: each listed student's active QR,
 * signed as the Painel do Aluno reprints it. It reads only: no credential is created or changed and
 * no audit event is written; a student without an active QR is left out.
 */
export async function portalReportCardQrRpcV1(
  env: PortalCompositionEnvV1,
  context: unknown,
  input: unknown,
) {
  const trusted = trustedAdminContextV1.safeParse(context);
  if (!trusted.success) return portalFailureV1('forbidden');
  const fail = (state: 'forbidden' | 'invalid-request' | 'unavailable') => ({
    ...portalFailureV1(state),
    requestId: trusted.data.requestId,
  });
  if (!portalContextFreshV1(env, trusted.data)) return fail('forbidden');
  const request = reportCardQrRequestV1.safeParse(input);
  if (!request.success) return fail('invalid-request');
  if (env.PORTAL_SERVING_ENABLED !== 'true') return fail('unavailable');
  const limited = await limitTrustedOperationV1(env, trusted.data, 'export');
  if (limited) return limited;
  try {
    const { cryptoPort } = portalKeysV1(env);
    return await portalDatabaseV1(env, 'admin-query', (sql) =>
      readReportCardQrsV1(sql, cryptoPort, request.data.studentIds),
    );
  } catch {
    return fail('unavailable');
  }
}
