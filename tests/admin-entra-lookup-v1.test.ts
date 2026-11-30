// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GraphError, graphRequest } from '../server/graph/client';
import { findUserByEmailV1 } from '../server/platform/groups/groups-graph-v1';
import { testEnv } from './fixtures';

vi.mock('../server/graph/client', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  graphRequest: vi.fn(),
}));

const answer = <T>(data: T) => ({ data, etag: null, correlationId: 'synthetic' });
afterEach(() => vi.mocked(graphRequest).mockReset());

describe('one account lookup for Grupos and Acessos (audit BUG-062)', () => {
  it('reads a 400 for the sign-in name as "not a sign-in name" and finds the account by e-mail', async () => {
    vi.mocked(graphRequest)
      .mockRejectedValueOnce(new GraphError(400, 'synthetic'))
      .mockResolvedValueOnce(answer({ value: [{ id: 'account' }] }));
    await expect(findUserByEmailV1(testEnv, "o'pessoa@escola.example", 'id')).resolves.toEqual({
      id: 'account',
    });
    expect(vi.mocked(graphRequest).mock.calls[1]?.[0].path).toContain('mail+eq+%27o%27%27pessoa');
  });

  it('answers no account for a missing one, for two with the e-mail and without asking for unsafe text', async () => {
    vi.mocked(graphRequest)
      .mockRejectedValueOnce(new GraphError(404, 'synthetic'))
      .mockResolvedValueOnce(answer({ value: [] }))
      .mockRejectedValueOnce(new GraphError(404, 'synthetic'))
      .mockResolvedValueOnce(answer({ value: [{ id: 'a' }, { id: 'b' }] }));
    await expect(findUserByEmailV1(testEnv, 'ninguem@escola.example', 'id')).resolves.toBeNull();
    await expect(findUserByEmailV1(testEnv, 'dois@escola.example', 'id')).resolves.toBeNull();
    await expect(findUserByEmailV1(testEnv, 'a$b@escola.example', 'id')).resolves.toBeNull();
    expect(graphRequest).toHaveBeenCalledTimes(4);
  });

  it('lets any other failure through, so the screen says unavailable', async () => {
    vi.mocked(graphRequest).mockRejectedValueOnce(new GraphError(503, 'synthetic'));
    await expect(findUserByEmailV1(testEnv, 'pessoa@escola.example', 'id')).rejects.toMatchObject({
      status: 503,
    });
  });
});
