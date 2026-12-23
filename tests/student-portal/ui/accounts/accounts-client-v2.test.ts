// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  createPortalAdminReadClientV2,
  createPortalClassCatalogV2,
} from '../../../../src/features/student-portal-admin/accounts/accounts-client-v2';
import { readClassOptionsV1 } from '../../../../src/features/student-portal-admin/accounts/class-filter-v1';
import { accountJsonV1, accountPageV1, accountFixtureV1, ACCOUNT_SCHOOL_V1 } from './fixtures-v1';
describe('administrative account readers', () => {
  it('uses the fixed no-store V2 endpoint and rejects a mismatched operation response', async () => {
    const fetcher = vi.fn(async () => accountJsonV1(accountPageV1([accountFixtureV1()])));
    const client = createPortalAdminReadClientV2({ fetch: fetcher });
    const input = {
      contractVersion: 2 as const,
      operation: 'accounts-read' as const,
      scope: ACCOUNT_SCHOOL_V1,
      page: {},
    };
    await client.query(input);
    expect(fetcher).toHaveBeenCalledWith(
      '/api/student-portal/admin/query',
      expect.objectContaining({ cache: 'no-store', credentials: 'same-origin', method: 'POST' }),
    );
    await expect(client.query({ ...input, operation: 'overview' })).rejects.toMatchObject({
      state: 'invalid-response',
    });
  });
  it('fetches a full paged BN catalog of the chosen year, including empty classes', async () => {
    const calls: unknown[] = [];
    const catalog = createPortalClassCatalogV2(2027, async (request) => {
      calls.push(request);
      return {
        contractVersion: 2,
        state: 'ready',
        operation: 'search',
        context: { year: 2027, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
        items: [
          {
            entity: { kind: 'class-group', id: 753002, label: 'SYNTHETIC EMPTY CLASS' },
            description: null,
          },
        ],
        nextOffset: null,
      };
    });
    expect((await catalog(100, '')).items[0]?.id).toBe(753002);
    expect(calls[0]).toMatchObject({ year: 2027, kind: 'class-group', offset: 100, limit: 100 });
  });
  it('does not accept a foreign year or unauthorized response', async () => {
    const result = {
      contractVersion: 2 as const,
      state: 'ready' as const,
      operation: 'search' as const,
      context: { year: 2025, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
      items: [],
      nextOffset: null,
    };
    await expect(createPortalClassCatalogV2(2026, async () => result)(0, '')).rejects.toThrow();
    const refused = async () => ({ contractVersion: 2 as const, state: 'not-authorized' as const });
    await expect(createPortalClassCatalogV2(2026, refused)(0, '')).rejects.toMatchObject({
      state: 'forbidden',
    });
  });
});

describe('class options', () => {
  const signal = new AbortController().signal;
  const page = (ids: number[], nextOffset: number | null) => ({
    items: ids.map((id) => ({ id, label: `SYNTHETIC CLASS ${id}` })),
    nextOffset,
  });
  it('reads every page of the catalog', async () => {
    const catalog = vi.fn(async (offset: number) =>
      offset === 0 ? page([1, 2], 2) : page([3], null),
    );
    expect((await readClassOptionsV1(catalog, signal)).map((item) => item.id)).toEqual([1, 2, 3]);
    expect(catalog.mock.calls.map(([offset]) => offset)).toEqual([0, 2]);
  });
  it('rejects a cursor that does not advance and an id repeated in or across pages', async () => {
    await expect(readClassOptionsV1(async () => page([1], 0), signal)).rejects.toMatchObject({
      state: 'invalid-response',
    });
    await expect(readClassOptionsV1(async () => page([1, 1], null), signal)).rejects.toMatchObject({
      state: 'invalid-response',
    });
    await expect(
      readClassOptionsV1(
        async (offset) => (offset === 0 ? page([1, 2], 2) : page([2], null)),
        signal,
      ),
    ).rejects.toMatchObject({ state: 'invalid-response' });
  });
});
