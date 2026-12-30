// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AccessArea } from '../../shared/platform-contract';
import type { Role } from '../../server/auth/roles';
import { seal } from '../../server/auth/sealed';
import { createApplicationSession, SESSION_COOKIE } from '../../server/auth/session';
import { setSessionRevocationPortForTestsV1 } from '../../server/auth/session-revocation-v1';
import { setAccessGrantsPortForTestsV1 } from '../../server/auth/access-grants-v1';
import { TeachersPortalClosedV1 } from '../../server/gradebook/application/teachers/portal-v1';
import { servePhotoRuntimeV1 } from '../../server/student-photos/http/runtime-v1';
import type { StudentWebpCodecV1 } from '../../server/student-photos/webp-codec-v1';
import { env, ORIGIN } from './http-fixture-v1';

/** Whose classes the student is in is the gradebook's to say (`teachers-portal-v1.test.ts`). */
const teachesAll = vi.hoisted(() => vi.fn<() => Promise<boolean>>());
vi.mock('../../server/gradebook/application/teachers/own-students-v1', () => ({
  teachesAllV1: teachesAll,
}));
vi.mock('../../server/student-photos/runtime-database-v1', () => ({
  openPhotoDatabaseV1: async () => ({
    database: { transaction: async () => [null] },
    gradebook: {},
    close: async () => undefined,
  }),
}));

const TEACHER = '22222222-2222-4222-8222-000000000001';
const withStorage = { ...env, PHOTO_STORAGE_SERVICE_KEY: 'synthetic-'.repeat(5) };
const ask = async (roles: Role[], path = 'avatars') => {
  const session = createApplicationSession({ oid: TEACHER, name: 'Helena Duarte', roles });
  const body = {
    version: 1,
    subjects: [{ source: 'gradebook', academicYear: 2027, studentIds: [7] }],
    known: [null],
  };
  const request = new Request(`${ORIGIN}/api/student-photos/admin/${path}`, {
    method: 'POST',
    headers: {
      cookie: `${SESSION_COOKIE}=${await seal(session, env.SESSION_SECRET, 'admin-session')}`,
      origin: ORIGIN,
      host: new URL(ORIGIN).host,
      'content-type': 'application/json',
      'x-student-photo-request': '1',
    },
    body: JSON.stringify(body),
  });
  return (await servePhotoRuntimeV1(request, withStorage, {} as StudentWebpCodecV1)).status;
};
const withAreas = (areas: AccessArea[]) =>
  setAccessGrantsPortForTestsV1({
    areasFor: async () => areas,
  } as unknown as Parameters<typeof setAccessGrantsPortForTestsV1>[0]);

beforeEach(() => {
  setSessionRevocationPortForTestsV1(null);
  withAreas([]);
  teachesAll.mockReset();
});
afterEach(() => {
  setSessionRevocationPortForTestsV1(undefined);
  setAccessGrantsPortForTestsV1(undefined);
});

it('gives a teacher the avatars of their own students, and nobody else’s', async () => {
  teachesAll.mockResolvedValueOnce(true);
  expect(await ask(['PROFESSOR'])).toBe(200);
  teachesAll.mockResolvedValueOnce(false);
  expect(await ask(['PROFESSOR'])).toBe(403);
});
it('gives nothing while the portal is closed to them, nor what is only of the Centro', async () => {
  teachesAll.mockRejectedValueOnce(new TeachersPortalClosedV1());
  expect(await ask(['PROFESSOR'])).toBe(403);
  teachesAll.mockResolvedValue(true);
  for (const path of ['state', 'open', 'recover', 'preview', 'save'])
    expect(await ask(['PROFESSOR'], path), path).toBe(403);
});
it('asks nothing of the classes when the person has an area of the Centro, and refuses the others', async () => {
  withAreas(['biblioteca']);
  expect(await ask(['PROFESSOR'])).toBe(200);
  expect(await ask(['APOIO'])).toBe(200);
  expect(await ask(['ADMINISTRADOR'])).toBe(200);
  expect(teachesAll).not.toHaveBeenCalled();
  withAreas([]);
  expect(await ask(['APOIO'])).toBe(403);
  expect(await ask(['ALUNO'])).toBe(403);
});
