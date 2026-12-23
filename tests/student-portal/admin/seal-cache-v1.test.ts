// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  readSealCacheV1,
  saveSealCacheV1,
  sealCacheFingerprintV1,
  type SealCacheWriteV1,
} from '../../../server/student-portal/admin/seal-cache-v1';
import { initialPolicyDefaultsV1 } from '../policies/policy-defaults-fixture';
import { SYNTHETIC_SELF_V1 } from '../fixtures/contracts-fixtures-v1';

const accountId = '75600000-0000-4000-8000-000000009901';
const studentId = 9901;
const revision = `${'8'.repeat(32)}:1`;
function context() {
  const defaults = initialPolicyDefaultsV1();
  return {
    account: {
      id: accountId,
      studentUid: accountId,
      version: 1,
      securityVersion: 0,
      state: 'active',
      blocked: false,
    },
    student: { academicYear: 2026, studentId },
    assessmentLabels: new Map(),
    profile: {
      ...SYNTHETIC_SELF_V1.profile,
      accountId,
      link: { academicYear: 2026, studentId },
      academicState: 'regular',
      result: 'in-progress',
    },
    policy: {
      classId: 3,
      policyVersion: 'policy:synthetic',
      enforcedValue: {
        ...defaults,
        accessEnabled: true,
        showPartials: true,
        allowedPeriods: ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'],
        calendar: {
          ...defaults.calendar,
          yearStartsAt: '2026-01-01T00:00:00Z',
          t1EndsAt: '2026-04-01T00:00:00Z',
          t2StartsAt: '2026-04-02T00:00:00Z',
          t2EndsAt: '2026-07-01T00:00:00Z',
          t3StartsAt: '2026-07-02T00:00:00Z',
          t3EndsAt: '2026-11-01T00:00:00Z',
          recoveriesStartAt: '2026-11-02T00:00:00Z',
          disclosure: {
            mode: 'single',
            at: null,
            periods: ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'],
          },
        },
      },
    },
    now: new Date('2026-03-31T23:59:59Z'),
  } as unknown as Parameters<typeof sealCacheFingerprintV1>[0];
}
function database(saved: Record<string, unknown>[] = []) {
  return { unsafe: vi.fn(async (_sql: string, _values?: unknown[]) => saved) };
}
const row = (
  value: ReturnType<typeof context>,
  seals: number | null,
  edition: string | null = revision,
) => {
  const plan = sealCacheFingerprintV1(value, edition);
  return {
    student_id: studentId,
    revision: edition,
    ...plan,
    seals,
    computed_at: '2026-03-31 23:59:58+00',
    expires_at: plan.expiresAt,
  };
};

describe('versioned private seal cache', () => {
  it.each([0, null, 9])(
    'accepts %s in one statement, without academic payloads, and normalizes PG timestamps',
    async (seals) => {
      const current = context();
      const tx = database([row(current, seals)]);
      const result = await readSealCacheV1(tx as never, [current]);
      expect(result.get(studentId)?.hit).toEqual({ seals });
      expect(tx.unsafe).toHaveBeenCalledTimes(1);
      expect(tx.unsafe.mock.calls.every(([sql]) => !String(sql).includes('payload_json'))).toBe(
        true,
      );
    },
  );

  it("changes only with the student's own newest edition, class or account, never with a date", async () => {
    const current = context();
    const saved = row(current, 9);
    // Another student's mark, a policy, a date or a release leaves this student's edition as it was.
    expect(
      (await readSealCacheV1(database([saved]) as never, [current])).get(studentId)?.hit,
    ).toEqual({ seals: 9 });
    const newer = { ...saved, revision: `${'8'.repeat(32)}:2` };
    expect(
      (await readSealCacheV1(database([newer]) as never, [current])).get(studentId)?.hit,
    ).toBeNull();
    const otherClass = { ...current, policy: { ...current.policy, classId: 4 } };
    expect(
      (await readSealCacheV1(database([saved]) as never, [otherClass])).get(studentId)?.hit,
    ).toBeNull();
    const otherEnd = context();
    otherEnd.policy.enforcedValue.calendar.t3EndsAt = '2026-10-15T00:00:00Z';
    expect(sealCacheFingerprintV1(otherEnd, revision).fingerprint).toBe(saved.fingerprint);
    expect(sealCacheFingerprintV1(current, null).fingerprint).not.toBe(saved.fingerprint);
    const later = { ...current, now: new Date('2026-12-20T00:00:00Z') };
    expect(sealCacheFingerprintV1(later, revision)).toEqual(
      sealCacheFingerprintV1(current, revision),
    );
    expect(sealCacheFingerprintV1(current, revision).expiresAt).toBeNull();
  });

  it('skips accounts without a publication head; corrupt/future rows and bad editions are misses', async () => {
    const current = context();
    expect(await readSealCacheV1(database([]) as never, [current])).toEqual(new Map());
    expect(await readSealCacheV1(database([]) as never, [])).toEqual(new Map());
    expect(
      await readSealCacheV1(database([{ ...row(current, 9), revision: 'bad' }]) as never, [
        current,
      ]),
    ).toEqual(new Map());
    for (const changed of [
      { seals: -1 },
      { computed_at: '2030-01-01 00:00:00+00' },
      { computed_at: 'invalid' },
      { fingerprint: null },
    ])
      expect(
        (
          await readSealCacheV1(database([{ ...row(current, 9), ...changed }]) as never, [current])
        ).get(studentId)?.hit,
      ).toBeNull();
  });

  it('deduplicates writes, fences concurrent stale results, skips identical values, and absorbs persistence errors', async () => {
    const sql = { unsafe: vi.fn(async () => []), begin: vi.fn() };
    const write: SealCacheWriteV1 = {
      accountId,
      academicYear: 2026,
      fingerprint: 'a'.repeat(64),
      seals: null,
      computedAt: '2026-03-31T23:59:58Z',
      expiresAt: null,
    };
    await saveSealCacheV1(sql, [write, { ...write, seals: 0, computedAt: '2026-03-31T23:59:59Z' }]);
    const [text, values] = sql.unsafe.mock.calls[0] as unknown as [string, string[]];
    expect(text).toContain('computed_at<=EXCLUDED.computed_at');
    expect(text).toContain('IS DISTINCT FROM');
    expect(JSON.parse(values[0]!)).toMatchObject([{ academic_year: 2026, seals: 0 }]);
    // The same account in another school year is another total.
    await saveSealCacheV1(sql, [write, { ...write, academicYear: 2027 }]);
    const [, both] = sql.unsafe.mock.calls[1] as unknown as [string, string[]];
    expect(JSON.parse(both[0]!)).toHaveLength(2);
    sql.unsafe.mockRejectedValueOnce(new Error('synthetic-cache-unavailable'));
    await expect(saveSealCacheV1(sql, [write])).resolves.toBeUndefined();
  });
});
