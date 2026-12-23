import type { z } from 'zod';
import { trustedAdminContextV1 } from '../../../shared/student-portal-contracts/admin-v1';
import { PORTAL_ORIGIN_V1 } from '../../../shared/student-portal-contracts/core-v1';
import {
  reportCardQrRequestV1,
  reportCardQrResultV1,
} from '../../../shared/student-portal-contracts/report-card-qr-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { limitTrustedOperationV1 } from './admin-rate-limit-v1';
import { portalKeysV1, type PortalCompositionEnvV1 } from './config-v1';
import { portalContextFreshV1 } from './monitoring-v1';
import { portalDatabaseV1 } from './database-v1';
import { portalFailureV1 } from '../runtime/http-v1';
import type { CryptoPortV1 } from '../../../shared/student-portal-contracts/ports-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';

/** The listed students' active QR, enrolled in their year, signed as the Painel do Aluno reprints it. */
export async function readReportCardQrsV1(
  sql: StudentPortalPostgresQueryV1,
  cryptoPort: Pick<CryptoPortV1, 'signQr'>,
  studentIds: readonly number[],
) {
  const rows = await sql.unsafe(
    `SELECT s.student_id,q.credential_id,q.key_version FROM student_portal.student_year_v1 s
    JOIN student_portal.qr_credential q ON q.account_id=s.account_id AND q.state='active'
    WHERE ${ENROLLED_STUDENT_SQL_V1}
      AND s.student_id IN (SELECT value::integer FROM jsonb_array_elements_text($1::text::jsonb))`,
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
 * A named internal capability for the Banco's report cards: the trusted context checked and fresh,
 * the request as its schema says, the Portal serving, the actor's budget of the family, then the
 * reading. Nothing goes to the audit.
 */
export async function portalReportCardRpcV1<T, R>(
  env: PortalCompositionEnvV1,
  context: unknown,
  input: unknown,
  request: z.ZodType<T>,
  family: 'read' | 'export',
  read: (sql: StudentPortalPostgresSqlV1, request: T) => Promise<R>,
) {
  const trusted = trustedAdminContextV1.safeParse(context);
  if (!trusted.success) return portalFailureV1('forbidden');
  const fail = (state: 'forbidden' | 'invalid-request' | 'unavailable') => ({
    ...portalFailureV1(state),
    requestId: trusted.data.requestId,
  });
  if (!portalContextFreshV1(env, trusted.data)) return fail('forbidden');
  const parsed = request.safeParse(input);
  if (!parsed.success) return fail('invalid-request');
  if (env.PORTAL_SERVING_ENABLED !== 'true') return fail('unavailable');
  const limited = await limitTrustedOperationV1(env, trusted.data, family);
  if (limited) return limited;
  try {
    return await portalDatabaseV1(env, 'admin-query', (sql) => read(sql, parsed.data));
  } catch {
    return fail('unavailable');
  }
}

/** The printed report cards: each listed student's active QR, signed as the Painel do Aluno
 * reprints it. No credential is created or changed; a student without an active QR is left out. */
export function portalReportCardQrRpcV1(
  env: PortalCompositionEnvV1,
  context: unknown,
  input: unknown,
) {
  return portalReportCardRpcV1(
    env,
    context,
    input,
    reportCardQrRequestV1,
    'export',
    (sql, request) => readReportCardQrsV1(sql, portalKeysV1(env).cryptoPort, request.studentIds),
  );
}
