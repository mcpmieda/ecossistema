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
  readClosingSourceBatchV2: mocks.latest,
}));
const { readSealsV1 } = await import('../../../server/student-portal/admin/seals-read-v1');

const ids = [
  '75600000-0000-4000-8000-000000009901',
  '75600000-0000-4000-8000-000000009902',
  '75600000-0000-4000-8000-000000009903',
];
const context = (id: string) => ({
  account: { id, link: { academicYear: 2026, studentId: 9901 } },
  policy: { classId: 3 },
});
const write = (id: string) => ({
  accountId: id,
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
    const tx = { unsafe: vi.fn(async () => ids.map((id) => ({ id }))) };
    mocks.batchContexts.mockResolvedValue(new Map(ids.slice(0, 2).map((id) => [id, context(id)])));
    mocks.cache.mockResolvedValue(
      new Map([
        [ids[0], { write: write(ids[0]!), hit: { seals: 7 } }],
        [ids[1], { write: write(ids[1]!), hit: null }],
      ]),
    );
    mocks.latest.mockResolvedValue([{ account_id: ids[1], revision: 'r', payload_json: {} }]);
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
    expect(mocks.latest).toHaveBeenCalledTimes(1);
    expect(mocks.latest.mock.calls[0]![1]).toEqual([
      { accountId: ids[1], studentId: 9901, classId: 3 },
    ]);
    expect(mocks.count).toHaveBeenCalledTimes(1);
    expect(writes).toEqual([{ ...write(ids[1]!), seals: 12 }]);
    expect(mocks.batchContexts).toHaveBeenCalledWith(tx, ids, now);
  });

  it('reads one record without listing the class; an unreadable edition is null; never the whole school', async () => {
    const tx = { unsafe: vi.fn() };
    const now = new Date();
    mocks.batchContexts.mockResolvedValue(new Map([[ids[0], context(ids[0]!)]]));
    mocks.cache.mockResolvedValue(new Map([[ids[0], { write: write(ids[0]!), hit: null }]]));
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
    expect(writes).toEqual([{ ...write(ids[0]!), seals: null }]);
    expect(tx.unsafe).not.toHaveBeenCalled();
    expect(mocks.batchContexts).toHaveBeenCalledWith(tx, [ids[0]], now);
    await expect(
      readSealsV1(
        tx as never,
        { ...query, scope: { kind: 'school', academicYear: 2026 } },
        request,
        now,
        [],
      ),
    ).rejects.toThrow();
  });
});
