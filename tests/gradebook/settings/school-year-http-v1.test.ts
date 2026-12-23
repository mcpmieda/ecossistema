// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../../../server/env';
import { handleSchoolYearRequestV1 } from '../../../server/gradebook/http/school-year-routes-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

let pg: PGlite;
beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await seedYearV1(pg, 2026, null);
  await seedYearV1(pg, 2027, null);
  const uid = await seedStudentV1(pg, 1, { 2027: null });
  await pg.exec(`INSERT INTO student_photos.photo_family_v1(student_uid,assets)
    VALUES ('${uid}','{"portrait":null,"avatar":{"itemId":"write/${uid}/${uid}/avatar.webp"}}');`);
}, 60_000);
afterAll(async () => {
  await pg?.close();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const afterCommit = vi.fn();
async function http(
  body: object,
  role: 'ADMINISTRADOR' | 'PROFESSOR' | null = 'ADMINISTRADOR',
  database: unknown = gradebookDatabaseV1(pg),
) {
  afterCommit.mockClear();
  const headers = new Headers({
    Origin: testEnv.OFFICIAL_ORIGIN,
    'Content-Type': 'application/json',
  });
  if (role)
    headers.set(
      'Cookie',
      await adminSessionCookieV1({
        oid: '11111111-1111-4111-8111-111111111111',
        name: 'Synthetic',
        username: 'synthetic@example.test',
        roles: [role],
      }),
    );
  const response = await handleSchoolYearRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}/api/gradebook/school-years`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ contractVersion: 1, ...body }),
    }),
    {
      ...testEnv,
      GRADEBOOK_DATABASE: database,
      PHOTO_STORAGE_SERVICE_KEY: 'synthetic-storage-key-'.repeat(2),
    } as unknown as RuntimeEnv,
    afterCommit,
  );
  expect(response!.headers.get('Cache-Control')).toContain('no-store');
  return { status: response!.status, json: (await response!.json()) as Record<string, unknown> };
}

describe('the school years of the Configurações over HTTP', () => {
  it('are only for the administrator, and nothing is read for anybody else', async () => {
    const database = { transaction: vi.fn() };
    expect((await http({ operation: 'list' }, null, database)).status).toBe(401);
    expect((await http({ operation: 'list' }, 'PROFESSOR', database)).status).toBe(403);
    expect(database.transaction).not.toHaveBeenCalled();
    expect(await http({ operation: 'list' })).toMatchObject({ status: 200 });
  });

  it('tell nobody when nothing changed: a read, a refusal or a database that does not answer', async () => {
    await http({ operation: 'list' });
    expect(afterCommit).not.toHaveBeenCalled();
    expect(await http({ operation: 'open', year: 2028 })).toEqual({
      status: 409,
      json: { contractVersion: 1, state: 'not-yet' },
    });
    expect(afterCommit).not.toHaveBeenCalled();
    const failing = { transaction: () => Promise.reject(new Error('synthetic-unavailable')) };
    expect(await http({ operation: 'open', year: 2028 }, 'ADMINISTRADOR', failing)).toEqual({
      status: 503,
      json: { contractVersion: 1, state: 'unavailable' },
    });
    expect(afterCommit).not.toHaveBeenCalled();
  });

  it('remove the year even when the photos cannot be deleted, and say how many files are left', async () => {
    const { json: seen } = await http({ operation: 'preview-removal', year: 2027 });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const storage = vi.fn(async () => new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', storage);
    const removed = await http({
      operation: 'remove',
      year: 2027,
      previewRevision: seen.previewRevision,
      confirmationPhrase: seen.confirmationPhrase,
      understandsIrreversible: true,
    });
    expect(removed).toMatchObject({ status: 200, json: { state: 'ready', photoFilesLeft: 1 } });
    expect(storage).toHaveBeenCalled();
    expect(afterCommit).toHaveBeenCalledOnce();
  });
});
