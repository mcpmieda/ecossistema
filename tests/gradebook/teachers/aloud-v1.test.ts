// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import { testYearSqlV1 } from '../../../server/platform/test-year-v1';
import { ALOUD_PATH_V1, type AloudAnswerV1 } from '../../../shared/teachers/aloud-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const HELENA = '22222222-2222-4222-8222-000000000001';
const SOUND = Buffer.from(
  'um som inventado, maior do que uma linha de base64 costuma ser, '.repeat(3),
);
const AUDIO = SOUND.toString('base64');

let school: PGlite;
/** What went out of the school, and what comes back. */
const out: { address: string; key: string | null; text: string }[] = [];
let back: () => Response;
async function say(phrase: unknown, key: string | null = 'chave-inventada') {
  const cookie = await adminSessionCookieV1({
    oid: HELENA,
    name: 'Helena Duarte',
    roles: ['PROFESSOR'],
  });
  const response = await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${ALOUD_PATH_V1}`, {
      method: 'POST',
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify(phrase),
    }),
    {
      ...testEnv,
      ...(key && { GOOGLE_TTS_API_KEY: key }),
      GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
    } as never,
  );
  return { status: response!.status, answer: (await response!.json()) as AloudAnswerV1 };
}
const SAID = { status: 200, answer: { state: 'said', audio: AUDIO } };
const AWAY = { status: 200, answer: { state: 'away' } };

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, Number(schoolDayV1(-1).slice(0, 4)), schoolDayV1(-30));
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES ('${HELENA}','Helena Duarte',true);
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true`);
  out.length = 0;
  back = () => Response.json({ audioContent: AUDIO });
  vi.stubGlobal('fetch', async (address: string, options: RequestInit) => {
    const { input } = JSON.parse(String(options.body)) as { input: { text: string } };
    const key = new Headers(options.headers).get('X-Goog-Api-Key');
    out.push({ address, key, text: input.text });
    return back();
  });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}, 60_000);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a phrase of the robot', () => {
  it('is made once by Google, and is the school’s from then on', async () => {
    const phrase = { say: 'students', many: 8 };
    expect(await say(phrase)).toEqual(SAID);
    expect(out).toEqual([
      {
        address: 'https://texttospeech.googleapis.com/v1/text:synthesize',
        key: 'chave-inventada',
        text: 'São oito alunos. Estão na tela.',
      },
    ]);
    expect(await say(phrase)).toEqual(SAID);
    expect(await say(phrase, null)).toEqual(SAID);
    expect(out).toHaveLength(1);
  });
  it('is one of those there are: no text, and no name, gets there', async () => {
    for (const sent of [
      { say: 'Davi tirou quatro' },
      { say: 'done', text: 'Davi' },
      { text: 'Davi' },
      { say: 'students', many: 1000 },
      { say: 'students', many: 7.5 },
      { say: 'lesson', class: 'Davi', day: 'hoje', at: 555 },
      { say: 'lesson', class: '7B', day: 'Davi', at: 555 },
    ])
      expect((await say(sent)).status, JSON.stringify(sent)).toBe(400);
    expect(out).toEqual([]);
  });
  it('is left to the browser without the key, without the robot or when Google does not say it', async () => {
    expect(await say({ say: 'done' }, null)).toEqual(AWAY);
    back = () => new Response('no', { status: 403 });
    expect(await say({ say: 'done' })).toEqual(AWAY);
    back = () => Response.json({ audioContent: '' });
    expect(await say({ say: 'done' })).toEqual(AWAY);
    expect(out).toHaveLength(2);
    await school.exec('UPDATE gradebook.painel_professores SET assistente=false');
    expect(await say({ say: 'done' })).toEqual(AWAY);
    expect(out).toHaveLength(2);
  });
  it('stops before the free letters of the month are over, and goes on in the next one', async () => {
    await school.exec(`INSERT INTO gradebook.voz_alta(voz,texto,audio)
      SELECT 'outra '||n,repeat('a',200),'\\x00' FROM generate_series(1,4500) n`);
    expect(await say({ say: 'done' })).toEqual(AWAY);
    expect(out).toEqual([]);
    await school.exec("UPDATE gradebook.voz_alta SET em=now()-interval '32 days'");
    expect(await say({ say: 'done' })).toEqual(SAID);
  });
  it('is the same, and counted the same, in the year of test', () => {
    expect(testYearSqlV1('FROM "gradebook".voz_alta, gradebook.painel_professores')).toBe(
      'FROM "gradebook".voz_alta, teste_gradebook.painel_professores',
    );
  });
});
