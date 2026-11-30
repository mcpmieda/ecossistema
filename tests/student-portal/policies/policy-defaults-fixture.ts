import { SCHOOL_TIME_ZONE_V1 } from '../../../shared/school-time-zone-v1';
import {
  DEFAULT_RISK_V1,
  settingsValueV1,
} from '../../../shared/student-portal-contracts/policy-v1';
import { PolicyServiceV1 } from '../../../server/student-portal/policies/policy-service-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';

/** Synthetic school defaults: no access, publication, institutional dates or runtime fallback. */
export function initialPolicyDefaultsV1() {
  return settingsValueV1.parse({
    accessEnabled: false,
    accessSchedule: null,
    showPartials: false,
    autoUpdate: false,
    showFinalResult: false,
    showTermClosing: false,
    termClosingConclusive: true,
    showFrequency: false,
    showSchedule: false,
    showIncidents: false,
    allowedPeriods: [],
    risk: DEFAULT_RISK_V1,
    calendar: {
      timezone: SCHOOL_TIME_ZONE_V1,
      enrollmentStartsAt: null,
      yearStartsAt: null,
      t1EndsAt: null,
      t2StartsAt: null,
      t2EndsAt: null,
      t3StartsAt: null,
      t3EndsAt: null,
      recoveriesStartAt: null,
      yearEndsAt: null,
      finalDisclosureAt: null,
      disclosure: { mode: 'single', at: null, periods: ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'] },
    },
  });
}

const SCHOOL = { kind: 'school', academicYear: 2026 } as const;
// No row already reads as off, so the fixture never needs migrations 0021, 0027, 0028 or 0032.
const LATER_FIELDS = new Set(['showFrequency', 'showSchedule', 'showIncidents']);

/** The school rows a fresh synthetic database needs before any policy read; production already
 * has them. Idempotent: an existing school row set is left as it is. */
export async function initializePolicyDefaultsFixtureV1(sql: StudentPortalPostgresSqlV1) {
  await sql.begin(async (tx) => {
    await tx.unsafe('SELECT pg_advisory_xact_lock_shared(613,0)');
    await tx.unsafe('SELECT pg_advisory_xact_lock(613,2026)');
    const rows = await tx.unsafe(
      "SELECT field_key FROM student_portal.setting WHERE scope_key='school:2026' FOR UPDATE",
    );
    if (rows.length > 0) return;
    for (const [field, value] of Object.entries(initialPolicyDefaultsV1()))
      if (value !== null && !LATER_FIELDS.has(field))
        await tx.unsafe(
          `INSERT INTO student_portal.setting
          (scope_key,field_key,scope_kind,academic_year,class_id,account_id,value_json,source_scope_json,version)
          VALUES ('school:2026',$1,'school',2026,NULL,NULL,$2::text::jsonb,$3::text::jsonb,1)`,
          [field, JSON.stringify(value), JSON.stringify(SCHOOL)],
        );
  });
  return new PolicyServiceV1(sql).readSnapshot(SCHOOL);
}
