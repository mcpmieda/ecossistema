// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  receiptExpiresAtV1,
  replayReceiptV1,
  type StudentPortalPostgresQueryV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';
import type {
  IdempotencyRecordV1,
  PortalTransactionV1,
} from '../../../shared/student-portal-contracts/ports-v1';

const now = new Date('2026-06-01T12:00:00.000Z');
const operationId = '11111111-1111-4111-8111-111111111111';

function setup(receipt: IdempotencyRecordV1 | null) {
  const unsafe = vi.fn(async () => []);
  const tx = { unsafe } as unknown as StudentPortalPostgresQueryV1;
  const store = { readIdempotency: vi.fn(async () => receipt) } as unknown as PortalTransactionV1;
  const replay = () => replayReceiptV1(tx, store, 'key', 'actor', 'digest', now, 'x-conflict');
  return { unsafe, replay };
}
const stored = (expiresAt: string, requestDigest = 'digest'): IdempotencyRecordV1 => ({
  key: 'key',
  actorId: 'actor',
  requestDigest,
  operationId,
  version: 3,
  expiresAt,
});

describe('operation receipt replay', () => {
  it('runs the command without a receipt', async () => {
    const { unsafe, replay } = setup(null);
    expect(await replay()).toBeNull();
    expect(unsafe).not.toHaveBeenCalled();
  });
  it('removes an expired receipt so the key can be used again', async () => {
    const { unsafe, replay } = setup(stored(now.toISOString()));
    expect(await replay()).toBeNull();
    expect(unsafe).toHaveBeenCalledWith(expect.stringContaining('DELETE'), ['key', 'actor']);
  });
  it('answers the same request with the stored result and refuses another one', async () => {
    const valid = receiptExpiresAtV1(now);
    expect(Date.parse(valid) - now.getTime()).toBe(86_400_000);
    expect(await setup(stored(valid)).replay()).toEqual({ operationId, version: 3 });
    await expect(setup(stored(valid, 'other')).replay()).rejects.toThrow('x-conflict');
  });
});
