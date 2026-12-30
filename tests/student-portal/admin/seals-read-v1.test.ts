// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ count: vi.fn(), latest: vi.fn() }));
vi.mock('../../../server/student-portal/admin/school-seals-v1', () => ({
  schoolSealCountV1: mocks.count,
}));
vi.mock('../../../server/student-portal/publication/scoped-source-v2', () => ({
  readLatestSourceBatchV2: mocks.latest,
}));
const { readSealsV1 } = await import('../../../server/student-portal/admin/seals-read-v1');
const { sealCacheFingerprintV1 } =
  await import('../../../server/student-portal/admin/seal-cache-v1');

const ids = [
  '75600000-0000-4000-8000-000000009901',
  '75600000-0000-4000-8000-000000009902',
  '75600000-0000-4000-8000-000000009903',
];
const revision = `${'8'.repeat(32)}:1`;
const student = (index: number) => ({
  accountId: ids[index]!,
  academicYear: 2026,
  studentId: 9901 + index,
  classId: 3,
});
const now = new Date('2026-03-31T23:59:58.000Z');
/** What the one statement brings of a student: its newest edition and its stored total. */
const row = (index: number, seals: number | null, changes: Record<string, unknown> = {}) => ({
  account_id: ids[index]!,
  academic_year: 2026,
  student_id: 9901 + index,
  class_id: 3,
  counted: true,
  revision,
  fingerprint: sealCacheFingerprintV1(student(index), revision, 0),
  seals,
  closed_terms: 0,
  now,
  ...changes,
});
const write = (index: number, seals: number | null, edition: string | null = revision) => ({
  accountId: ids[index]!,
  academicYear: 2026,
  fingerprint: sealCacheFingerprintV1(student(index), edition, 0),
  seals,
  computedAt: now.toISOString(),
});
const query = {
  contractVersion: 2 as const,
  operation: 'seals-read' as const,
  page: { limit: 100 },
};
const request = '75600000-0000-4000-8000-000000000001';
const read = async (rows: unknown[], scope: unknown, writes: unknown[] = []) => {
  const tx = { unsafe: vi.fn(async (_sql: string, _values?: unknown[]) => rows) };
  const result = await readSealsV1(
    tx as never,
    { ...query, scope } as never,
    request,
    new Date(),
    writes as never,
  );
  return { tx, items: result.state === 'seals-read' ? result.items : null };
};
const CLASS = { kind: 'class', academicYear: 2026, classId: 3 };

describe('readSealsV1 (owner decisions 29/09/2026 and 10/12/2026)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('uses stored totals, counts only the misses from their newest edition and queues them', async () => {
    const newer = `${'8'.repeat(32)}:2`;
    mocks.latest.mockResolvedValue([{ student_id: 9902, revision: newer, payload_json: {} }]);
    mocks.count.mockReturnValue(12);
    const writes: unknown[] = [];
    const { tx, items } = await read(
      [row(0, 7), row(1, 9, { revision: newer }), row(2, 5, { counted: false })],
      CLASS,
      writes,
    );
    expect(items).toEqual([
      { accountId: ids[0], seals: 7 },
      { accountId: ids[1], seals: 12 },
      { accountId: ids[2], seals: null },
    ]);
    // One statement with no academic payload; only the miss is read from the editions and counted.
    expect(tx.unsafe).toHaveBeenCalledTimes(1);
    expect(String(tx.unsafe.mock.calls[0]![0])).not.toMatch(/payload_json|FOR UPDATE/u);
    expect(mocks.latest.mock.calls).toEqual([[tx, [9902]]]);
    expect(mocks.count).toHaveBeenCalledTimes(1);
    expect(writes).toEqual([write(1, 12, newer)]);
  });

  it.each([0, null, 9])(
    'keeps the stored total %s while the edition is the same',
    async (seals) => {
      const writes: unknown[] = [];
      expect((await read([row(0, seals)], CLASS, writes)).items).toEqual([
        { accountId: ids[0], seals },
      ]);
      expect(mocks.latest).not.toHaveBeenCalled();
      expect(writes).toEqual([]);
    },
  );

  it('counts again on another class or another rule, and an unreadable edition is null', async () => {
    mocks.latest.mockResolvedValue([{ student_id: 9901, revision, payload_json: {} }]);
    mocks.count.mockImplementation(() => {
      throw new Error('synthetic-unreadable-edition');
    });
    for (const change of [{ class_id: 4 }, { fingerprint: 'a'.repeat(64) }]) {
      const writes: { seals: number | null }[] = [];
      expect((await read([row(0, 7, change)], CLASS, writes)).items).toEqual([
        { accountId: ids[0], seals: null },
      ]);
      expect(writes.map((item) => item.seals)).toEqual([null]);
    }
  });

  it('answers an edition prepared between the two statements and leaves storing it to the next read', async () => {
    mocks.latest.mockResolvedValue([
      { student_id: 9901, revision: `${'8'.repeat(32)}:2`, payload_json: {} },
    ]);
    mocks.count.mockReturnValue(8);
    const writes: unknown[] = [];
    const { items } = await read([row(0, null, { fingerprint: null })], CLASS, writes);
    expect(items).toEqual([{ accountId: ids[0], seals: 8 }]);
    expect(writes).toEqual([]);
  });

  it('reads one record without listing the class, and never the whole school', async () => {
    const { tx } = await read([row(0, 7)], {
      kind: 'account',
      academicYear: 2026,
      accountId: ids[0]!,
    });
    // Only the asked record is looked for, in the asked school year.
    expect(tx.unsafe.mock.calls).toEqual([[expect.any(String), [2026, JSON.stringify([ids[0]])]]]);
    await expect(read([], { kind: 'school', academicYear: 2026 })).rejects.toThrow(
      'student-portal-seals-invalid-request',
    );
  });
});
