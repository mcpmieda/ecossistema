import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import { TEACHER_PHOTO_PATH_V1 } from '../../../shared/teachers/portal-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import { gradebookDatabaseV1, schoolDatabaseV1 } from '../../support/school-database-v1';

vi.mock(import('../../../server/graph/client'), async (original) => ({
  ...(await original()),
  getGraphToken: async () => 'token',
}));

const TEACHER = '22222222-2222-4222-8222-000000000001';
const PICTURE = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
let school: PGlite;

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await school.exec(
    `INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES ('${TEACHER}','DOCENTE INVENTADO',true)`,
  );
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
}, 60_000);
afterEach(() => vi.unstubAllGlobals());

/** The picture as the browser asks for it, with Microsoft answering what it is given. */
async function photo(microsoft: () => Response) {
  vi.stubGlobal('fetch', async () => microsoft());
  const cookie = await adminSessionCookieV1({
    ...{ oid: '11111111-1111-4111-8111-111111111111', name: 'Secretaria Inventada' },
    roles: ['ADMINISTRADOR'],
  });
  const response = await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${TEACHER_PHOTO_PATH_V1}?professor=${TEACHER}`, {
      headers: { cookie },
    }),
    { ...testEnv, GRADEBOOK_DATABASE: gradebookDatabaseV1(school) } as never,
  );
  return { status: response!.status, kept: response!.headers.get('cache-control') };
}
const away = () => new Response(null, { status: 403 });

it('keeps for a day that there is no picture only when Microsoft says so', async () => {
  const failed = await photo(away);
  expect(failed.status).toBeGreaterThanOrEqual(500);
  expect(failed.kept).toContain('no-store');
  expect(await photo(() => new Response(null, { status: 404 }))).toMatchObject({
    status: 404,
    kept: expect.stringContaining('max-age='),
  });
});

it('goes on with the picture kept while Microsoft does not answer', async () => {
  await school.exec('UPDATE gradebook.professor_conta SET foto_em=NULL');
  const asJpeg = { headers: { 'Content-Type': 'image/jpeg' } };
  expect(await photo(() => new Response(PICTURE, asJpeg))).toMatchObject({ status: 200 });
  await school.exec("UPDATE gradebook.professor_conta SET foto_em=now()-interval '8 days'");
  expect(await photo(away)).toMatchObject({ status: 200 });
});
