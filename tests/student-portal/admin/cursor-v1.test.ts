// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { AdminCursorV1 } from '../../../server/student-portal/admin/cursor-v1';
import {
  adminReadQueryV2,
  adminReadResponseV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import { opaqueV1, pageCursorV1 } from '../../../shared/student-portal-contracts/core-v1';

const secret = 'synthetic-cursor-regression-'.repeat(3);
const actor = '11111111-1111-4111-8111-111111111111';
const id = '22222222-2222-4222-8222-222222222222';
const now = new Date('2026-10-11T12:00:00.000Z');
const query = adminReadQueryV2.parse({
  contractVersion: 2,
  operation: 'accounts-read',
  scope: { kind: 'school', academicYear: 2026 },
  page: { limit: 1 },
});
const cursor = new AdminCursorV1(secret);

describe('bounded cursor envelope', () => {
  it.each([200, 201, 300])(
    'round-trips a %i-character accented name without changing request/response framing',
    async (length) => {
      const name = 'ÁÉÕÇ'.repeat(75).slice(0, length);
      const token = await cursor.next(query, actor, now, id, undefined, name);
      const request = adminReadQueryV2.parse({ ...query, page: { limit: 1, cursor: token } });
      expect(
        adminReadResponseV2.safeParse({
          contractVersion: 2,
          requestId: actor,
          observedAt: now.toISOString(),
          state: 'accounts-read',
          scopeVersion: 0,
          items: [],
          nextCursor: token,
          lastAuthenticationWindowMonths: 12,
        }).success,
      ).toBe(true);
      expect(await cursor.read(request, actor, now)).toEqual({ id, name });
      await expect(cursor.read(request, id, now)).rejects.toThrow('cursor-invalid');
      await expect(
        cursor.read({ ...request, page: { ...request.page, limit: 2 } }, actor, now),
      ).rejects.toThrow('cursor-invalid');
      await expect(cursor.read(request, actor, new Date(now.getTime() + 300_000))).rejects.toThrow(
        'cursor-invalid',
      );
      await expect(
        cursor.read(
          { ...request, page: { ...request.page, cursor: token.slice(0, -4) + 'AAAA' } },
          actor,
          now,
        ),
      ).rejects.toThrow('cursor-invalid');
    },
  );

  it.each(['漢'.repeat(300), '\u0001'.repeat(300)])(
    'bounds UTF-8 and worst-case JSON escaping before decryption',
    async (name) => {
      const token = await cursor.next(query, actor, now, id, now.toISOString(), name);
      expect(token.length).toBeLessThanOrEqual(4096);
      expect(
        await cursor.read({ ...query, page: { ...query.page, cursor: token } }, actor, now),
      ).toEqual({ id, at: now.toISOString(), name });
      expect(pageCursorV1.safeParse('a'.repeat(4097)).success).toBe(false);
      expect(opaqueV1.safeParse('a'.repeat(513)).success).toBe(false);
      await expect(
        cursor.read({ ...query, page: { ...query.page, cursor: 'a'.repeat(4097) } }, actor, now),
      ).rejects.toThrow('cursor-invalid');
      await expect(
        cursor.next(query, actor, now, id, undefined, 'a'.repeat(301)),
      ).rejects.toThrow();
    },
  );
});
