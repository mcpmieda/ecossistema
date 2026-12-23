// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  count: vi.fn(),
  latest: vi.fn(),
  cache: vi.fn(),
  batchContexts: vi.fn(),
}));
vi.mock('../../../server/student-portal/admin/seal-source-batch-v1', () => ({
  sealContextsBatchV1: mocks.batchContexts,
}));
vi.mock('../../../server/student-portal/admin/seal-cache-v1', () => ({
  readSealCacheV1: mocks.cache,
}));
vi.mock('../../../server/student-portal/admin/school-seals-v1', () => ({
  schoolSealCountV1: mocks.count,
}));
vi.mock('../../../server/student-portal/publication/scoped-source-v2', () => ({
  readLatestSourceBatchV2: mocks.latest,
}));
const { readSealsV1 } = await import('../../../server/student-portal/admin/seals-read-v1');

const ids = [
  '75600000-0000-4000-8000-000000009901',
  '75600000-0000-4000-8000-000000009902',
  '75600000-0000-4000-8000-000000009903',
];
const students = [9901, 9902, 9903];
const rows = ids.map((id, index) => ({ account_id: id, student_id: students[index]! }));
const context = (index: number) => ({
  account: { id: ids[index]! },
  profile: { link: { academicYear: 2026, studentId: students[index]! } },
  policy: { classId: 3 },
});
const write = (index: number) => ({
  accountId: ids[index]!,
  academicYear: 2026,
  fingerprint: 'a'.repeat(64),
  computedAt: '2026-03-31T23:59:58.000Z',
  expiresAt: null,
});
const query = {
  contractVersion: 2 as const,
  operation: 'seals-read' as const,
  page: { limit: 100 },
};
const request = '75600000-0000-4000-8000-000000000001';

describe('readSealsV1 (owner decisions 29/09/2026 and 10/12/2026)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('uses stored totals, counts only the misses from their newest edition and queues them', async () => {
    const tx = { unsafe: vi.fn(async () => rows) };
    mocks.batchContexts.mockResolvedValue(
      new Map([
        [9901, context(0)],
        [9902, context(1)],
      ]),
    );
    mocks.cache.mockResolvedValue(
      new Map([
        [9901, { write: write(0), hit: { seals: 7 } }],
        [9902, { write: write(1), hit: null }],
      ]),
    );
    mocks.latest.mockResolvedValue([{ student_id: 9902, revision: 'r', payload_json: {} }]);
    mocks.count.mockReturnValue(12);
    const now = new Date();
    const writes: unknown[] = [];
    const result = await readSealsV1(
      tx as never,
      { ...query, scope: { kind: 'class', academicYear: 2026, classId: 3 } },
      request,
      now,
      writes as never,
    );
    expect(result).toMatchObject({
      state: 'seals-read',
      items: [
        { accountId: ids[0], seals: 7 },
        { accountId: ids[1], seals: 12 },
        { accountId: ids[2], seals: null },
      ],
    });
    // Only the miss is read from the editions and counted; read-only snapshot, no lock.
    expect(mocks.latest.mock.calls).toEqual([[tx, [9902]]]);
    expect(mocks.count).toHaveBeenCalledTimes(1);
    expect(writes).toEqual([{ ...write(1), seals: 12 }]);
    expect(mocks.batchContexts).toHaveBeenCalledWith(tx, students, now);
  });

  it('reads one record without listing the class; an unreadable edition is null; never the whole school', async () => {
    const tx = { unsafe: vi.fn(async () => rows.slice(0, 1)) };
    const now = new Date();
    mocks.batchContexts.mockResolvedValue(new Map([[9901, context(0)]]));
    mocks.cache.mockResolvedValue(new Map([[9901, { write: write(0), hit: null }]]));
    mocks.latest.mockResolvedValue([]);
    mocks.count.mockImplementation(() => {
      throw new Error('synthetic-unreadable-edition');
    });
    const writes: unknown[] = [];
    const result = await readSealsV1(
      tx as never,
      { ...query, scope: { kind: 'account', academicYear: 2026, accountId: ids[0]! } },
      request,
      now,
      writes as never,
    );
    expect(result).toMatchObject({ items: [{ accountId: ids[0], seals: null }] });
    expect(writes).toEqual([{ ...write(0), seals: null }]);
    // Only the asked record is looked for, in the asked school year.
    expect(tx.unsafe.mock.calls).toEqual([[expect.any(String), [2026, JSON.stringify([ids[0]])]]]);
    expect(mocks.batchContexts).toHaveBeenCalledWith(tx, [9901], now);
    await expect(
      readSealsV1(
        tx as never,
        { ...query, scope: { kind: 'school', academicYear: 2026 } },
        request,
        now,
        [],
      ),
    ).rejects.toThrow('student-portal-seals-invalid-request');
  });
});
