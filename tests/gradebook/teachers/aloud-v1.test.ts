// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleTeachersPanelRequestV1 } from '../../../server/gradebook/http/teachers-panel-routes-v1';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import { sealWordsV1 } from '../../../server/gradebook/application/teachers/aloud-own-words-v1';
import {
  classGridsV1,
  syncAccountsV1,
  syncSmecelTeachersV1,
  writeOffersV1,
} from '../../../server/gradebook/application/teachers/sync-teachers-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import { testYearSqlV1 } from '../../../server/platform/test-year-v1';
import {
  ALOUD_COMMON_V1,
  type AloudAnswerV1,
  type AloudReadyV1,
  type AloudSampleV1,
} from '../../../shared/teachers/aloud-v1';
import { ALOUD_PATH_V1 } from '../../../shared/teachers/robot-voice-v1';
import { TEACHERS_PANEL_PATH_V1, type TeachersPanelV1 } from '../../../shared/teachers/panel-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedGridV1,
  seedSchoolYearV1,
  seedStudentV1,
} from '../../support/school-database-v1';

const HELENA = '22222222-2222-4222-8222-000000000001';
const SOUND = Buffer.from(
  'um som inventado, maior do que uma linha de base64 costuma ser, '.repeat(3),
);
const AUDIO = SOUND.toString('base64');

const YEAR = Number(schoolDayV1(-1).slice(0, 4));

let school: PGlite;
/** What went out of the school, and what comes back. */
const out: { address: string; key: string | null; text: string; voice: string; rate: number }[] =
  [];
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
/** What the Centro asks of the voice, in a year. */
async function centro<Answer>(query: string, body?: unknown, key = 'chave-inventada') {
  const cookie = await adminSessionCookieV1({
    oid: HELENA,
    name: 'Helena Duarte',
    roles: ['ADMINISTRADOR'],
  });
  const response = await handleTeachersPanelRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${TEACHERS_PANEL_PATH_V1}?ano=${YEAR}${query}`, {
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
      ...(body !== undefined && { method: 'POST', body: JSON.stringify(body) }),
    }),
    {
      ...testEnv,
      GROUP_PROFESSOR_ID: '',
      GOOGLE_TTS_API_KEY: key,
      GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
    } as never,
  );
  return { status: response!.status, answer: (await response!.json()) as Answer };
}
const SAID = { status: 200, answer: { state: 'said', audio: AUDIO } };
const AWAY = { status: 200, answer: { state: 'away' } };

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES ('${HELENA}','Helena Duarte',true);
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true`);
  out.length = 0;
  back = () => Response.json({ audioContent: AUDIO });
  vi.stubGlobal('fetch', async (address: string, options: RequestInit) => {
    const { input, voice, audioConfig } = JSON.parse(String(options.body)) as {
      input: { text: string };
      voice: { name: string };
      audioConfig: { speakingRate: number };
    };
    const key = new Headers(options.headers).get('X-Goog-Api-Key');
    out.push({ address, key, text: input.text, voice: voice.name, rate: audioConfig.speakingRate });
    return back();
  });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}, 60_000);
afterEach(async () => {
  await school.close();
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
        text: 'São oito alunos.',
        voice: 'pt-BR-Chirp3-HD-Puck',
        rate: 1,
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
      { say: 'done', pace: 300 },
      { say: 'done', way: 'Davi' },
      { say: 'opened' },
      { say: 'opened', page: 'Davi' },
      { say: 'which', among: ['7C', 'Davi'] },
      { say: 'class', of: 'Davi', many: 2 },
      { say: 'mark', who: ['Davi'], from: 7, to: 8 },
      { say: 'mark', who: ['1'], from: 7, to: 'Davi' },
      { say: 'mark', who: ['1'], from: 7, to: 8, class: '7B' },
      { say: 'student', who: ['1', '2'], of: 'year', has: 7 },
      { say: 'student', who: ['1'], of: 'absences', has: 7 },
      { say: 'list', who: ['1', '2', '3', '4'], of: 'below' },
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
  const letters = async () =>
    (
      await school.query<{ letras: number }>('SELECT letras FROM robo_voz.mes ORDER BY mes')
    ).rows.map(({ letras }) => letras);
  it('stops before the free letters of the month are over, however many ask at once', async () => {
    // Room for one of them, and not for both.
    const [one, other] = ['Ninguém.'.length, 'Pronto.'.length];
    await school.exec(`INSERT INTO robo_voz.mes VALUES
      (date_trunc('month',now() AT TIME ZONE 'America/Los_Angeles')::date,${900_000 - one})`);
    const both = await Promise.all([say({ say: 'none' }), say({ say: 'done' })]);
    expect(both.map(({ answer }) => answer.state).sort((a, b) => a.localeCompare(b))).toEqual([
      'away',
      'said',
    ]);
    expect(out).toHaveLength(1);
    expect([900_000, 900_000 - one + other]).toContain((await letters())[0]);
    await school.exec("UPDATE robo_voz.mes SET mes=(mes-interval '1 month')::date");
    expect(await say({ say: 'shown' })).toEqual(SAID);
    expect((await letters())[1]).toBe('Está na tela.'.length);
  });
  it('counts the letters of one that failed, which may have been charged', async () => {
    back = () => new Response('no', { status: 500 });
    await say({ say: 'done' });
    expect(await letters()).toEqual(['Pronto.'.length]);
  });
  it('is said and not kept when there are too many of that voice', async () => {
    const fill = (voice: string) =>
      school.exec(`INSERT INTO robo_voz.frase(voz,texto,audio)
      SELECT 'pt-BR-Chirp3-HD-${voice}',n::text,'\\x00' FROM generate_series(1,1500) n`);
    await fill('Leda');
    expect([await say({ say: 'none' }), await say({ say: 'none' })]).toEqual([SAID, SAID]);
    expect(out).toHaveLength(1);
    await fill('Puck');
    expect([await say({ say: 'done' }), await say({ say: 'done' })]).toEqual([SAID, SAID]);
    expect(out).toHaveLength(3);
  });
  it('is heard also when it cannot be kept', async () => {
    const large = Buffer.alloc(262_145).toString('base64');
    back = () => Response.json({ audioContent: large });
    expect(await say({ say: 'done' })).toEqual({
      status: 200,
      answer: { state: 'said', audio: large },
    });
    expect((await school.query('SELECT 1 FROM robo_voz.frase')).rows).toEqual([]);
  });
  it('is the same, and counted the same, in the year of test', async () => {
    const sql = 'SELECT letras FROM robo_voz.mes';
    expect(testYearSqlV1(sql)).toBe(sql);
    const { rows } = await school.query(
      "SELECT 1 FROM ano_teste.tabela_v1 WHERE esquema='robo_voz'",
    );
    expect(rows).toEqual([]);
  });
  it('is read and counted by the application, and by nobody else', async () => {
    const may = async (role: string, what: string, table: string) =>
      (
        await school.query<{ may: boolean }>(
          `SELECT has_schema_privilege('${role}','robo_voz','USAGE') AND has_table_privilege('${role}','robo_voz.${table}','${what}') AS may`,
        )
      ).rows[0]!.may;
    expect([
      await may('gradebook_app', 'SELECT,INSERT', 'frase'),
      await may('gradebook_app', 'UPDATE', 'mes'),
      await may('gradebook_app', 'SELECT,UPDATE', 'ajuste'),
      await may('gradebook_app', 'DELETE', 'frase'),
      await may('gradebook_app', 'INSERT', 'ajuste'),
      await may('student_portal_app', 'SELECT', 'frase'),
      await may('student_portal_app', 'SELECT', 'ajuste'),
    ]).toEqual([true, true, true, false, false, false, false]);
  });
});

describe('a phrase that names a student', () => {
  /** Two of them are called Ana, the third is of no class of hers, and the register says the sex of Davi only. */
  const [ANA, DAVI, OTHER_ANA, STRANGER] = [1, 2, 3, 4].map((number) => `${YEAR}000${number}`);
  beforeEach(async () => {
    for (const number of [1, 2, 3, 4]) await seedStudentV1(school, number, { [YEAR]: null });
    await seedGridV1(school, YEAR, [
      ['LÍNGUA PORTUGUESA', { sourceId: '101', name: 'HELENA DUARTE' }],
    ]);
    await gradebookDatabaseV1(school).transaction(async (tx) => {
      await lockResetWriterV1(tx, YEAR);
      await syncAccountsV1(tx, [{ id: HELENA, name: 'Helena Duarte', email: null }]);
      await syncSmecelTeachersV1(tx, await classGridsV1(tx, YEAR));
      await writeOffersV1(tx, YEAR);
    });
    await school.exec(`SET session_replication_role=replica;
      UPDATE gradebook.ano_letivo SET notas_no_site=true;
      UPDATE gradebook.professor_conta SET acesso=true;
      UPDATE gradebook.aluno SET nome='ANA PRADO LIMA' WHERE id=${ANA};
      UPDATE gradebook.aluno SET nome='DAVI ESTEVES DE MOURA' WHERE id=${DAVI};
      UPDATE gradebook.aluno SET nome='ANA FIGUEIRA' WHERE id=${OTHER_ANA};
      INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (900,${YEAR},'9H','9º H',9,'M');
      UPDATE gradebook.vinculo SET turma_id=900 WHERE aluno_id=${STRANGER};
      INSERT INTO attendance.student_report_profile_v2(academic_year,enrollment_hash,profile_json,observed_at,received_at)
        VALUES (${YEAR},md5('${DAVI}')||md5('${DAVI}'),'{"sex":"Masculino"}',now(),now());
      SET session_replication_role=origin;`);
  }, 60_000);

  it('has only the first name and the grade, and is made again every time: none is kept', async () => {
    const change = { say: 'mark', who: [DAVI], from: 7, to: 8 };
    const text = 'Quer que eu troque o sete do Davi por oito?';
    const made = { ...SAID, answer: { ...SAID.answer, text } };
    expect([await say(change), await say(change)]).toEqual([made, made]);
    await say({ say: 'student', who: [DAVI], of: 'year', has: 56, left: 4 });
    // Two in the class have that name.
    await say({ say: 'mark', who: [ANA], from: null, to: 9.5 });
    await say({ say: 'who', who: [ANA] });
    expect(out.map(({ text }) => text)).toEqual([
      'Quer que eu troque o sete do Davi por oito?',
      'Quer que eu troque o sete do Davi por oito?',
      'O Davi está com cinquenta e seis no ano, faltam quatro.',
      'O número um tirou nove e meio. Quer que eu lance?',
      'Qual Ana?',
    ]);
    expect((await school.query('SELECT 1 FROM robo_voz.frase')).rows).toEqual([]);
    const { rows } = await school.query<{ letras: number }>('SELECT letras FROM robo_voz.mes');
    expect(rows[0]!.letras).toBe(out.reduce((sum, { text }) => sum + text.length, 0));
  });
  it('may be what Claude wrote, only with the seal of the server, and is not kept either', async () => {
    const mine = { oid: HELENA };
    const words = await sealWordsV1('O Davi vai bem.', mine, testEnv.SESSION_SECRET);
    expect(await say({ say: 'own', seal: words.seal })).toEqual({
      ...SAID,
      answer: { ...SAID.answer, text: 'O Davi vai bem.' },
    });
    expect(out.map(({ text }) => text)).toEqual(['O Davi vai bem.']);
    expect((await school.query('SELECT 1 FROM robo_voz.frase')).rows).toEqual([]);
    expect((await say(words)).status).toBe(400);
    const others = await sealWordsV1('O Davi vai bem.', { oid: 'outro' }, testEnv.SESSION_SECRET);
    for (const seal of [others.seal, 'O Davi vai mal.'])
      expect(await say({ say: 'own', seal })).toEqual(AWAY);
    expect(out).toHaveLength(1);
  });
  it('is refused of a student who is in no class of the teacher', async () => {
    for (const who of [[STRANGER], [DAVI, STRANGER], ['99999']])
      expect((await say({ say: 'list', of: 'below', who })).status).toBeGreaterThanOrEqual(400);
    expect(out).toEqual([]);
  });
});

describe('the voice the school chooses', () => {
  const made = () => out.map(({ text, voice, rate }) => [text, voice.slice(16), rate]);
  const use = (voice: object) => centro<TeachersPanelV1>('', { operation: 'assistant', ...voice });

  it('is the one every phrase is said with from then on, and each is made once in each voice', async () => {
    const { assistant } = (await use({ speaker: 'Leda', pace: 120, brief: true })).answer;
    expect(assistant).toMatchObject({
      speaker: 'Leda',
      pace: 120,
      brief: true,
      sounds: true,
      letters: 0,
    });
    await say({ say: 'students', many: 8 });
    await say({ say: 'students', many: 8 });
    await use({ speaker: 'Puck' });
    await say({ say: 'students', many: 8 });
    // A teacher told it to slow down.
    await say({ say: 'students', many: 8, pace: 85 });
    await use({ speaker: 'Leda', brief: false });
    await say({ say: 'students', many: 8 });
    expect(made()).toEqual([
      ['Oito alunos.', 'Leda', 1.2],
      ['Oito alunos.', 'Puck', 1.2],
      ['Oito alunos.', 'Puck', 0.85],
      ['São oito alunos.', 'Leda', 1.2],
    ]);
    const letters = out.reduce((sum, { text }) => sum + text.length, 0);
    expect((await centro<TeachersPanelV1>('')).answer.assistant.letters).toBe(letters);
  });
  it('is one of those there are, and only the Centro chooses it', async () => {
    for (const voice of [{ speaker: 'Davi' }, { pace: 99 }, { brief: 1 }])
      expect((await use(voice)).status, JSON.stringify(voice)).toBe(400);
    for (const query of ['&ouvir=Davi&ritmo=100', '&ouvir=Leda&ritmo=7', '&ouvir=Leda'])
      expect((await centro(query)).status, query).toBe(400);
    expect(out).toEqual([]);
  });
  it('is heard before it is chosen, and paid for once', async () => {
    const hear = async () => (await centro<AloudSampleV1>('&ouvir=Kore&ritmo=85&curta=1')).answer;
    const text = 'Oito alunos. Quer que eu troque essa nota?';
    const heard = { ...SAID.answer, letters: text.length };
    expect([await hear(), await hear()]).toEqual([heard, heard]);
    expect(made()).toEqual([[text, 'Kore', 0.85]]);
    expect((await centro<TeachersPanelV1>('')).answer.assistant.speaker).toBe('Puck');
  });
  it('has the phrases it says the most made, some at a time, and none of them twice', async () => {
    await say({ say: 'done' });
    const ready = async () => (await centro<AloudReadyV1>('&frases=1', {})).answer;
    const first = await ready();
    expect(first.isAway).toBe(false);
    expect(out).toHaveLength(7);
    let { left } = first;
    expect(left).toBe(ALOUD_COMMON_V1.length - 7);
    while (left) ({ left } = await ready());
    expect(out).toHaveLength(ALOUD_COMMON_V1.length);
    expect(new Set(out.map(({ text }) => text)).size).toBe(ALOUD_COMMON_V1.length);
    const letters = out.reduce((sum, { text }) => sum + text.length, 0);
    expect(await ready()).toEqual({ left: 0, isAway: false, letters });
  });
  it('says that they cannot be made now, instead of asking for ever', async () => {
    back = () => new Response('no', { status: 429 });
    expect((await centro<AloudReadyV1>('&frases=1', {})).answer).toMatchObject({
      left: ALOUD_COMMON_V1.length,
      isAway: true,
    });
  });
  it('is the browser’s without the key, and the panel says so', async () => {
    const { answer } = await centro<TeachersPanelV1>('', undefined, '');
    expect(answer.assistant.sounds).toBe(false);
  });
});
