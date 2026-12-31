// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PHOTO_MOST_V1 } from '../../../server/gradebook/application/teachers/paper-photo-v1';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import { PAPER_PATH_V1, type PaperReadV1 } from '../../../shared/teachers/paper-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = '22222222-2222-4222-8222-000000000001';
const LIST = 'Nº | Nome | Nota\n1 | Alana Prado | 8,0\n2 | Breno Lima | 1,0 ou 7,0';
const PHOTO = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]).toString('base64');

let school: PGlite;
/** What went out of the school, and what comes back. */
const out: string[] = [];
let back: () => Response;
const copied = (more: object = {}) =>
  Response.json({
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model: 'claude-opus-5-6',
    stop_reason: 'end_turn',
    usage: { input_tokens: 4500, output_tokens: 800 },
    content: [{ type: 'text', text: LIST }],
    ...more,
  });
type Roles = Parameters<typeof adminSessionCookieV1>[0]['roles'];
async function send(
  sent: unknown,
  { key = 'chave-inventada', roles = ['PROFESSOR'] }: { key?: string; roles?: Roles } = {},
) {
  const cookie = await adminSessionCookieV1({ oid: HELENA, name: 'Helena Duarte', roles });
  const response = await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${PAPER_PATH_V1}`, {
      method: 'POST',
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify(sent),
    }),
    {
      ...testEnv,
      ANTHROPIC_API_KEY: key,
      GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
    } as never,
  );
  return { status: response!.status, read: (await response!.json()) as PaperReadV1 };
}
const used = async () =>
  (await school.query('SELECT pedidos,custo_micros::int AS cost FROM gradebook.assistente_uso'))
    .rows;

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES ('${HELENA}','Helena Duarte',true);
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true`);
  out.length = 0;
  back = copied;
  vi.stubGlobal('fetch', async (_: unknown, options: RequestInit) => {
    out.push(String(options.body));
    return back();
  });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}, 60_000);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the photo of a list', () => {
  it('is copied by Claude as it is written, and is one more request, paid in the month', async () => {
    const cost = 4500 * 4 + 800 * 20;
    expect(await send({ photo: PHOTO })).toEqual({
      status: 200,
      read: {
        state: 'read',
        text: LIST,
        left: { many: 29, until: 'day', ending: false },
        cost,
      },
    });
    expect(await used()).toEqual([{ pedidos: 1, cost }]);
    const { model, messages } = JSON.parse(out[0]!) as {
      model: string;
      messages: { content: [{ source: object }, unknown] }[];
    };
    expect(model).toBe('claude-opus-5-6');
    expect(messages[0]!.content[0].source).toEqual({
      type: 'base64',
      media_type: 'image/jpeg',
      data: PHOTO,
    });
  });
  it('is not taken by halves, and costs what it cost', async () => {
    back = () => copied({ stop_reason: 'max_tokens' });
    expect((await send({ photo: PHOTO })).read).toEqual({ state: 'away' });
    back = () => copied({ stop_reason: 'refusal', content: [] });
    expect((await send({ photo: PHOTO })).read).toEqual({ state: 'away' });
    expect(await used()).toEqual([{ pedidos: 2, cost: 2 * (4500 * 4 + 800 * 20) }]);
    back = () => Response.json({ type: 'error' }, { status: 400 });
    expect((await send({ photo: PHOTO })).read).toEqual({ state: 'away' });
    // Only what failed is told, and nothing of what is in the photo.
    expect(vi.mocked(console.error).mock.calls).toEqual([['photo-away', 400]]);
  });
  it('does not leave the school when the robot is off, there is no key or no more may be asked for', async () => {
    expect((await send({ photo: PHOTO }, { key: '' })).read).toEqual({ state: 'off' });
    await school.exec('UPDATE gradebook.painel_professores SET pedidos_por_dia=1');
    await send({ photo: PHOTO });
    expect((await send({ photo: PHOTO })).read).toMatchObject({
      state: 'over',
      left: { many: 0, until: 'day' },
    });
    await school.exec('UPDATE gradebook.painel_professores SET assistente=false');
    expect((await send({ photo: PHOTO })).read).toEqual({ state: 'off' });
    expect(out).toHaveLength(1);
  });
  it('is only a JPEG, of a size the page sends, by who may come in', async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64');
    for (const wrong of [{ photo: png }, { photo: '/9j/ä' }, {}, { photo: PHOTO, rules: 'outras' }])
      expect((await send(wrong)).status).toBe(400);
    expect((await send({ photo: PHOTO.padEnd(PHOTO_MOST_V1 + 4, 'A') })).status).toBe(413);
    expect((await send({ photo: PHOTO }, { roles: ['ALUNO'] })).status).toBe(403);
    await school.exec('UPDATE gradebook.professor_conta SET acesso=false');
    expect((await send({ photo: PHOTO })).status).toBe(403);
    expect(out).toHaveLength(0);
    expect(await used()).toEqual([]);
  });
});
