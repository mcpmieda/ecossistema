import { z } from 'zod';
import { adminAccountReadV2 } from '../../../shared/student-portal-contracts/admin-read-v2';
import { eligibilityStateOfV1 } from '../../../shared/gradebook-contracts/student-portal/eligibility-v1';
import {
  resolvePolicyValuesRowsV1,
  type PolicyResolutionMemoV1,
} from '../policies/policy-service-v1';
import { accessGateV1, sessionExpiryV1 } from '../policies/calendar-v1';
import { accountScopeV1 } from '../auth/transaction-v1';
import { adminInstantV1 } from './common-v1';
import type { StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';

const RULE_SQL_V1 = `jsonb_agg(jsonb_build_object('scope_key',p.scope_key,'field_key',p.field_key,
      'value_json',p.value_json,'source_scope_json',p.source_scope_json,'version',p.version))`;
/** A student's own stored rules, over `student_year_v1 s`; the shared ones come from
 * `readSharedRulesV1`. */
export const STUDENT_SETTINGS_SQL_V1 = `COALESCE((SELECT ${RULE_SQL_V1} FROM student_portal.setting p
      WHERE p.scope_key='account:'||s.academic_year||':'||s.account_id),'[]'::jsonb)`;

/** The rules of the school, the classes and the shifts of a year, read once; the answer completes a
 * student's row with those that reach it. */
export async function readSharedRulesV1(tx: StudentPortalPostgresQueryV1, academicYear: number) {
  const scopes = await tx.unsafe(
    `SELECT p.scope_key,${RULE_SQL_V1} AS rules FROM student_portal.setting p
      WHERE p.academic_year=$1 AND p.scope_kind<>'account' GROUP BY p.scope_key`,
    [academicYear],
  );
  const rules = new Map(scopes.map((row) => [row.scope_key, row.rules as unknown[]]));
  return (row: Record<string, unknown>) => ({
    ...row,
    settings_rows: [
      ...[
        `school:${academicYear}`,
        `class:${academicYear}:${String(row.class_id)}`,
        `shift:${academicYear}:${String(row.shift)}`,
      ].flatMap((key) => rules.get(key) ?? []),
      ...(row.settings_rows as unknown[]),
    ],
  });
}

/** Shared bounded account/policy snapshot; never a second academic rule. The birth is one scalar
 * subquery, evaluated only for the rows the page's LIMIT keeps. */
export const ADMIN_ACCOUNT_FIELDS_V2 = `s.academic_year,s.student_id,s.account_id AS id,s.name,s.class_id,
    COALESCE(s.class_name,'') AS class_name,s.shift,s.status,s.class_id IS NOT NULL AS resolved,
    a.auth_state,COALESCE(a.blocked,false) AS blocked,COALESCE(a.version,0)::text AS account_version,
    COALESCE(a.security_version,0)::text AS security_version,
    ${STUDENT_SETTINGS_SQL_V1} AS settings_rows,
    EXISTS(SELECT 1 FROM student_portal.student_birth_v1 b WHERE b.student_uid=s.student_uid) AS birth_known,
    EXISTS(SELECT 1 FROM student_portal.qr_credential q WHERE q.account_id=a.id AND q.state='active') AS qr_issued`;

// Built once: a schema created for each account costs more than the validation it performs.
const rowV2 = z.object({
  id: z.uuid(),
  academic_year: z.number().int(),
  student_id: z.number().int().positive().safe(),
  class_id: z.number().int().positive().safe().nullable(),
  status: z.number().int().nullable(),
  security_version: z.coerce.number().int().nonnegative().safe(),
});

/** What the first access still needs: the year of birth (its PIN) and the card. */
function firstAccessV2(row: Record<string, unknown>) {
  const qrIssued = row.qr_issued === true;
  const recoveryReady = row.birth_known === true;
  if (row.auth_state === 'active')
    return { state: 'not-required' as const, qrIssued, recoveryReady };
  if (!recoveryReady) return { state: 'birth-missing' as const, qrIssued, recoveryReady };
  return {
    state: qrIssued ? ('ready' as const) : ('qr-missing' as const),
    qrIssued,
    recoveryReady,
  };
}

export async function accountReadContextV2(
  row: Record<string, unknown>,
  now: Date,
  memo?: PolicyResolutionMemoV1,
) {
  const student = rowV2.parse(row);
  const eligibility = eligibilityStateOfV1(student.status, student.class_id === null);
  // The Portal of before opened an account for everybody: without a card, it is as good as none.
  const state =
    row.auth_state === 'pending-activation' && row.qr_issued !== true ? null : row.auth_state;
  let policy: ReturnType<typeof resolvePolicyValuesRowsV1> | null = null;
  let access: z.infer<typeof adminAccountReadV2>['access'] = {
    state: 'unresolved',
    enabled: null,
    source: null,
    settingsVersion: null,
    accessPermitted: false,
  };
  if (row.resolved === true) {
    // The list applies the policy; nothing here reads its version digest.
    policy = resolvePolicyValuesRowsV1(
      accountScopeV1(student.academic_year, student.id),
      [row],
      memo,
    );
    access = {
      state: 'resolved',
      enabled: accessGateV1(policy.enforcedValue, now),
      source: policy.settings.sources.accessEnabled,
      settingsVersion: policy.settings.version,
      accessPermitted:
        state !== null &&
        eligibility === 'eligible' &&
        row.blocked === false &&
        sessionExpiryV1(policy.enforcedValue, now, false) !== null,
    };
  }
  const item = adminAccountReadV2.parse({
    accountId: student.id,
    link: { academicYear: student.academic_year, studentId: student.student_id },
    name: row.name,
    classLabel: row.class_name,
    classId: student.class_id,
    state,
    eligibility,
    blocked: row.blocked,
    version: Number(row.account_version),
    access,
    lastAuthenticationAt:
      row.last_authentication == null ? null : adminInstantV1(row.last_authentication),
    validSessionCount: 0,
    firstAccess: firstAccessV2(row),
  });
  return { item, policy, securityVersion: student.security_version };
}
