// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { onRequest } from '../../functions/api/gradebook/import-persistence';
import { createCouncilWorkspaceRequestHandlerV1 } from '../../server/gradebook/http/council-routes-v1';
import { handleSchoolYearRequestV1 } from '../../server/gradebook/http/school-year-routes-v1';
import { SCHOOL_YEAR_ROUTE_V1 } from '../../shared/gradebook-contracts/settings/school-year-contract-v1';
import { testEnv } from '../fixtures';
import type { RuntimeEnv } from '../../server/env';
const mocks = vi.hoisted(() => ({ execute: vi.fn(), auth: vi.fn(), removePhotos: vi.fn() }));
vi.mock('../../server/auth/session', async (original) => ({
  ...(await original<typeof import('../../server/auth/session')>()),
  requireAuth: mocks.auth,
}));
vi.mock('../../server/gradebook/persistence/postgres/official-gradebook-database-v1', () => ({
  withOfficialGradebookDatabaseV1: async (env: RuntimeEnv, run: (env: RuntimeEnv) => unknown) =>
    run({ ...env, GRADEBOOK_DATABASE: {} }),
}));
vi.mock('../../server/gradebook/application/import/import-service', () => ({
  createGradebookImportService: () => ({ execute: mocks.execute }),
}));
vi.mock(
  '../../shared/gradebook-contracts/imports/import-persistence-transport-v9',
  async (original) => ({
    ...(await original<
      typeof import('../../shared/gradebook-contracts/imports/import-persistence-transport-v9')
    >()),
    inspectGradebookImportPersistenceRequestV9: () => 'ready',
  }),
);
vi.mock('../../server/gradebook/application/council/relational-council-v3', () => ({
  createRelationalCouncilV3: () => ({ execute: mocks.execute }),
}));
vi.mock('../../server/gradebook/application/settings/school-years-v1', () => ({
  executeSchoolYearV1: mocks.execute,
}));
vi.mock('../../server/student-photos/storage-v1', () => ({
  PhotoStorageV1: class {
    removeForgotten = mocks.removePhotos;
  },
}));
const session = {
  oid: '11111111-1111-4111-8111-111111111111',
  name: 'Synthetic',
  roles: ['ADMINISTRADOR'],
  exp: 4102444800,
};
const request = (path: string, body: unknown) =>
  new Request(testEnv.OFFICIAL_ORIGIN + path, {
    method: 'POST',
    headers: { Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
beforeEach(() => {
  mocks.execute.mockReset();
  mocks.removePhotos.mockReset();
  mocks.auth.mockReset().mockResolvedValue(session);
});

describe('post-commit notifications at HTTP boundaries', () => {
  it('waits for import commit and does not delay its response on delivery', async () => {
    let commit!: (value: unknown) => void;
    mocks.execute.mockImplementation(
      () =>
        new Promise((resolve) => {
          commit = resolve;
        }),
    );
    const drainLive = vi.fn().mockResolvedValue(true),
      pending: Promise<unknown>[] = [];
    const result = onRequest({
      env: { ...testEnv, PORTAL_SERVICE: { drainLive } },
      request: request('/api/gradebook/import-persistence', {}),
      waitUntil: (work: Promise<unknown>) => pending.push(work),
    } as unknown as Parameters<typeof onRequest>[0]);
    await vi.waitFor(() => expect(mocks.execute).toHaveBeenCalledOnce());
    expect(drainLive).not.toHaveBeenCalled();
    commit({ transportVersion: 9, state: 'applied' });
    expect((await result).status).toBe(200);
    await Promise.all(pending);
    expect(drainLive).toHaveBeenCalledOnce();
  });
  it.each(['no-changes', 'conflict', 'blocked', 'unavailable'])(
    'does not notify an import with %s',
    async (state) => {
      mocks.execute.mockResolvedValue({ transportVersion: 9, state });
      const drainLive = vi.fn(),
        waitUntil = vi.fn();
      await onRequest({
        env: { ...testEnv, PORTAL_SERVICE: { drainLive } },
        request: request('/api/gradebook/import-persistence', {}),
        waitUntil,
      } as unknown as Parameters<typeof onRequest>[0]);
      expect(waitUntil).not.toHaveBeenCalled();
      expect(drainLive).not.toHaveBeenCalled();
    },
  );
  const councilEnv = {
    ...testEnv,
    GRADEBOOK_STORAGE_PROVIDER: 'postgres',
    GRADEBOOK_DATABASE: {},
  } as RuntimeEnv;
  const councilBody = (operation: string) => ({
    contractVersion: 3,
    operation,
    year: 2026,
    classId: 1,
    ...(operation === 'vote' ? { studentId: 1, approve: 1, reject: 0 } : {}),
    ...(operation === 'reason' ? { studentId: 1, reason: null } : {}),
  });
  it.each(['workspace', 'open', 'vote', 'reason'])(
    'notifies the Council %s only when it changes a result',
    async (operation) => {
      mocks.execute.mockResolvedValue({ contractVersion: 3, state: 'ready', operation });
      const afterCommit = vi.fn();
      const response = await createCouncilWorkspaceRequestHandlerV1()(
        request('/api/gradebook/council-workspace', councilBody(operation)),
        councilEnv,
        afterCommit,
      );
      expect(response?.status).toBe(200);
      expect(afterCommit).toHaveBeenCalledTimes(['vote', 'reason'].includes(operation) ? 1 : 0);
    },
  );
  it('does not notify a refused Council vote', async () => {
    mocks.execute.mockResolvedValue({ contractVersion: 3, state: 'invalid-request' });
    const afterCommit = vi.fn();
    await createCouncilWorkspaceRequestHandlerV1()(
      request('/api/gradebook/council-workspace', councilBody('vote')),
      councilEnv,
      afterCommit,
    );
    expect(afterCommit).not.toHaveBeenCalled();
  });
  const schoolYear = (result: object, photoPaths: string[], afterCommit: () => void) => {
    mocks.execute.mockResolvedValue({
      response: { contractVersion: 1, state: 'ready', ...result },
      photoPaths,
    });
    return handleSchoolYearRequestV1(
      request(SCHOOL_YEAR_ROUTE_V1, { contractVersion: 1, operation: 'list' }),
      councilEnv,
      afterCommit,
    );
  };
  it.each(['list', 'preview-removal', 'open', 'remove'])(
    'notifies the school year %s only when it changes one',
    async (operation) => {
      const afterCommit = vi.fn();
      expect((await schoolYear({ operation, year: 2027 }, [], afterCommit))?.status).toBe(200);
      expect(afterCommit).toHaveBeenCalledTimes(['open', 'remove'].includes(operation) ? 1 : 0);
      expect(mocks.removePhotos).not.toHaveBeenCalled();
    },
  );
  it('erases the photos of a removed year after the commit, and tells how many stayed', async () => {
    const removed = { operation: 'remove', year: 2027, deletedRows: 9, photoFilesLeft: 0 };
    const paths = ['write/a/synthetic/avatar.webp', 'write/b/synthetic/avatar.webp'];
    for (const [answer, left] of [
      [async () => undefined, 0],
      [async () => Promise.reject(new Error('synthetic-storage')), 2],
    ] as const) {
      const afterCommit = vi.fn();
      mocks.removePhotos.mockImplementation(() => {
        expect(afterCommit).toHaveBeenCalledOnce();
        return answer();
      });
      const response = await schoolYear(removed, paths, afterCommit);
      // The year is already gone: a silent Storage does not make it a failure.
      expect(response?.status).toBe(200);
      expect(await response!.json()).toMatchObject({ state: 'ready', photoFilesLeft: left });
      expect(mocks.removePhotos).toHaveBeenLastCalledWith(paths, expect.any(AbortSignal));
    }
  });
});
