// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  saveSealCacheV1,
  sealCacheFingerprintV1,
  type SealCacheWriteV1,
} from '../../../server/student-portal/admin/seal-cache-v1';

const accountId = '75600000-0000-4000-8000-000000009901';
const revision = `${'8'.repeat(32)}:1`;
const student = { accountId, academicYear: 2026, studentId: 9901, classId: 3 };

describe('versioned private seal cache', () => {
  it("changes only with the student's own newest edition, class or account", () => {
    const kept = sealCacheFingerprintV1(student, revision, 0);
    expect(sealCacheFingerprintV1({ ...student }, revision, 0)).toBe(kept);
    for (const other of [
      sealCacheFingerprintV1(student, `${'8'.repeat(32)}:2`, 0),
      sealCacheFingerprintV1(student, null, 0),
      // A trimester of the teachers' portal closed: its marks are now of a whole trimester.
      sealCacheFingerprintV1(student, revision, 1),
      sealCacheFingerprintV1({ ...student, classId: 4 }, revision, 0),
      sealCacheFingerprintV1({ ...student, studentId: 9902 }, revision, 0),
      sealCacheFingerprintV1({ ...student, accountId: accountId.replace('1', '2') }, revision, 0),
    ])
      expect(other).not.toBe(kept);
  });

  it('deduplicates writes, fences concurrent stale results, skips identical values, and absorbs persistence errors', async () => {
    const sql = { unsafe: vi.fn(async () => []), begin: vi.fn() };
    const write: SealCacheWriteV1 = {
      accountId,
      academicYear: 2026,
      fingerprint: 'a'.repeat(64),
      seals: null,
      computedAt: '2026-03-31T23:59:58Z',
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
