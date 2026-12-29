import { scopedSelfV2 } from '../../../server/student-portal/publication/scoped-self-v2';
import { PERIODS_V1 } from '../../../server/student-portal/publication/state-v1';
import type { StudentPortalPostgresQueryV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { settingsValueV1 } from '../../../shared/student-portal-contracts/policy-v1';
import { SYNTHETIC_SELF_V1 } from '../fixtures/contracts-fixtures-v1';
import { initialPolicyDefaultsV1 } from '../policies/policy-defaults-fixture';
import { POINTS_V1 } from '../../support/year-points-v1';
import { PARALLEL_ACCOUNT_848 } from '../../gradebook/performance/parallel-visibility-fixture-848';

/** An open 2026 Portal policy after the final disclosure; overrides apply last. */
export function selfPolicy848(overrides: Record<string, unknown> = {}) {
  const defaults = initialPolicyDefaultsV1();
  return settingsValueV1.parse({
    ...defaults,
    accessEnabled: true,
    showPartials: true,
    showFinalResult: false,
    showTermClosing: false,
    termClosingConclusive: true,
    autoUpdate: false,
    allowedPeriods: [...PERIODS_V1],
    calendar: {
      ...defaults.calendar,
      yearStartsAt: '2026-01-01T00:00:00Z',
      t1EndsAt: '2026-04-01T00:00:00Z',
      t2StartsAt: '2026-04-02T00:00:00Z',
      t2EndsAt: '2026-07-01T00:00:00Z',
      t3StartsAt: '2026-07-02T00:00:00Z',
      t3EndsAt: '2026-08-31T00:00:00Z',
      recoveriesStartAt: '2026-09-01T00:00:00Z',
      finalDisclosureAt: '2026-09-17T00:00:00Z',
      yearEndsAt: '2026-12-31T23:59:59Z',
      disclosure: { mode: 'single', at: null, periods: [...PERIODS_V1] },
      // The result before the recoveries shows with the T3 (off unless a scope turns it on).
      finalWithT3: true,
    },
    ...overrides,
  });
}

/** The database as the Self reads it: the edition of each period and the newest one, each with the points
 * of the year, one of workbooks. */
export function selfSources848(
  rows: readonly Record<string, unknown>[],
  latest?: { payload_json: unknown; class_id: number; revision: string },
) {
  const queries: string[] = [];
  const withPoints = (row: Record<string, unknown>) => ({ year_points: POINTS_V1, ...row });
  const tx = {
    async unsafe(query: string) {
      queries.push(query);
      if (query.includes('selected.*')) return structuredClone(rows.map(withPoints));
      if (query.includes('SELECT s.student_id,s.payload_json'))
        return latest ? [withPoints(latest)] : [];
      throw new Error('unexpected-query');
    },
  } as unknown as StudentPortalPostgresQueryV1;
  return { tx, queries };
}

/** The Self context after authentication; authorization and SQL selection have their own gates. */
export function selfContext848(value: ReturnType<typeof selfPolicy848>, link: unknown) {
  return {
    account: { id: PARALLEL_ACCOUNT_848, studentUid: 'synthetic-student-key' },
    policy: {
      enforcedValue: value,
      classId: 848001,
      policyVersion: SYNTHETIC_SELF_V1.revisions.policyVersion,
      settings: { value },
    },
    profile: {
      ...SYNTHETIC_SELF_V1.profile,
      accountId: PARALLEL_ACCOUNT_848,
      link,
      name: 'ESTUDANTE SINTETICO',
      classLabel: 'TURMA SINTETICA',
      academicState: 'regular',
      result: 'in-progress',
    },
    now: new Date('2026-09-18T00:00:00Z'),
  } as unknown as Parameters<typeof scopedSelfV2>[1];
}
