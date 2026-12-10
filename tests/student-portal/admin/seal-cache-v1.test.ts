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
const revision = `${'8'.repeat(32)}:1`;
function context() {
  const defaults = initialPolicyDefaultsV1();
  return {
    account: {
      id: accountId,
      version: 1,
      link: { academicYear: 2026, studentId: 9901 },
      state: 'active',
      eligibility: 'eligible',
      blocked: false,
      closedAt: null,
    },
    eligibility: {
      dataVersion: `${'8'.repeat(32)}:1`,
      current: { academicYear: 2026, studentId: 9901, classId: 3, status: null },
    },
    profile: {
      ...SYNTHETIC_SELF_V1.profile,
      accountId,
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
  } as Parameters<typeof sealCacheFingerprintV1>[0];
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
    account_id: accountId,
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
      expect(result.get(accountId)?.hit).toEqual({ seals });
      expect(tx.unsafe).toHaveBeenCalledTimes(1);
      expect(tx.unsafe.mock.calls.every(([sql]) => !String(sql).includes('payload_json'))).toBe(
        true,
      );
    },
  );

  it("changes only with the student's own newest edition, class, account or trimester ends", async () => {
    const current = context();
    const saved = row(current, 9);
    // Another student's mark, a policy or a release leaves this student's edition as it was.
    expect(
      (await readSealCacheV1(database([saved]) as never, [current])).get(accountId)?.hit,
    ).toEqual({ seals: 9 });
    const newer = { ...saved, revision: `${'8'.repeat(32)}:2` };
    expect(
      (await readSealCacheV1(database([newer]) as never, [current])).get(accountId)?.hit,
    ).toBeNull();
    const otherClass = { ...current, policy: { ...current.policy, classId: 4 } };
    expect(
      (await readSealCacheV1(database([saved]) as never, [otherClass])).get(accountId)?.hit,
    ).toBeNull();
    const otherEnd = context();
    otherEnd.policy.enforcedValue.calendar.t3EndsAt = '2026-10-15T00:00:00Z';
    expect(sealCacheFingerprintV1(otherEnd, revision).fingerprint).not.toBe(saved.fingerprint);
    expect(sealCacheFingerprintV1(current, null).fingerprint).not.toBe(saved.fingerprint);
  });

  it('expires at the next trimester end, when the Brilhante assessments start counting', async () => {
    const current = context();
    expect(sealCacheFingerprintV1(current, revision).expiresAt).toBe('2026-04-01T00:00:00.000Z');
    const atEnd = { ...current, now: new Date('2026-04-01T00:00:00Z') };
    expect(
      (await readSealCacheV1(database([row(current, 9)]) as never, [atEnd])).get(accountId)?.hit,
    ).toBeNull();
    expect(sealCacheFingerprintV1(atEnd, revision).fingerprint).not.toBe(
      sealCacheFingerprintV1(current, revision).fingerprint,
    );
    const last = { ...current, now: new Date('2026-12-01T00:00:00Z') };
    expect(sealCacheFingerprintV1(last, revision).expiresAt).toBeNull();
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
        ).get(accountId)?.hit,
      ).toBeNull();
  });

  it('deduplicates writes, fences concurrent stale results, skips identical values, and absorbs persistence errors', async () => {
    const sql = { unsafe: vi.fn(async () => []), begin: vi.fn() };
    const write: SealCacheWriteV1 = {
      accountId,
      fingerprint: 'a'.repeat(64),
      seals: null,
      computedAt: '2026-03-31T23:59:58Z',
      expiresAt: null,
    };
    await saveSealCacheV1(sql, [write, { ...write, seals: 0, computedAt: '2026-03-31T23:59:59Z' }]);
    const [text, values] = sql.unsafe.mock.calls[0] as unknown as [string, string[]];
    expect(text).toContain('computed_at<=EXCLUDED.computed_at');
    expect(text).toContain('IS DISTINCT FROM');
    expect(JSON.parse(values[0]!)).toHaveLength(1);
    expect(JSON.parse(values[0]!)[0].seals).toBe(0);
    sql.unsafe.mockRejectedValueOnce(new Error('synthetic-cache-unavailable'));
    await expect(saveSealCacheV1(sql, [write])).resolves.toBeUndefined();
  });
});
