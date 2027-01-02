// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  afterSchemaV1,
  askedSchemaV1,
  fitMomentV1,
  keepAfterV1,
  keepAskedV1,
} from '../../../server/gradebook/application/teachers/asked-v1';
import {
  readImproveV1,
  solveCasesV1,
} from '../../../server/gradebook/application/teachers/improve-v1';
import type { PortalPersonV1 } from '../../../server/gradebook/application/teachers/portal-v1';
import type { AskedV1 } from '../../../shared/teachers/assistant-v1';
import type { MomentV1 } from '../../../shared/teachers/moment-v1';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
  seedStudentV1,
} from '../../support/school-database-v1';

/* An invented school: nobody here is real, and nothing was said by anybody. */
const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const [HELENA, MARCOS] = [1, 2].map((at) => `22222222-2222-4222-8222-00000000000${at}`) as [
  string,
  string,
];
const personOf = (oid: string): PortalPersonV1 => ({ oid, name: 'Docente', admin: false });
const MOMENT: MomentV1 = {
  v: 1,
  at: {
    page: 'notas',
    class: '6A',
    subject: 'Português',
    term: 3,
    student: null,
    window: null,
    file: null,
    waits: null,
  },
  voice: null,
  device: { kind: 'phone', system: 'Android', browser: 'Chrome 143', version: 'abc12345' },
};
const ASKED: AskedV1 = {
  from: 'typed',
  ears: null,
  text: 'quem vai bem',
  said: 'Dois alunos.',
  by: 'claude',
  did: { do: 'say', line: 'Dois alunos.' },
  where: '6A, notas',
  cost: 1000,
  opened: null,
  spoken: null,
  written: null,
  answered: 1500,
  moment: MOMENT,
};

let school: PGlite;
const database = () => gradebookDatabaseV1(school);
/** Asks, and then goes back in time for what comes next to be so many seconds after it. */
const keep = async (more: Partial<AskedV1> = {}, { secondsAgo = 0, oid = HELENA } = {}) => {
  const asked = askedSchemaV1.parse({ ...ASKED, ...more });
  const id = await keepAskedV1(database(), personOf(oid), asked);
  await school.exec(
    `UPDATE gradebook.assistente_pedido SET em=now()-interval '${secondsAgo} seconds' WHERE id=${id ?? 0}`,
  );
  return id!;
};
const read = () => database().transaction((tx) => readImproveV1(tx, YEAR));
const reasons = async () => (await read()).map(({ reason }) => reason);
const momentOf = async (id: string) =>
  (
    await school.query<{ retrato: MomentV1 | null }>(
      `SELECT retrato FROM gradebook.assistente_pedido WHERE id=${id}`,
    )
  ).rows[0]!.retrato;

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await seedStudentV1(school, 1, { [YEAR]: null });
  await seedStudentV1(school, 2, { [YEAR]: null });
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso)
      VALUES ('${HELENA}','Helena Duarte',true),('${MARCOS}','Marcos Tavares',true);
    UPDATE gradebook.aluno SET nome='THESSALYA MOURA PRADO' WHERE id=${YEAR}0001;
    UPDATE gradebook.aluno SET nome='BRENO DE LIMA REIS' WHERE id=${YEAR}0002`);
}, 60_000);
beforeEach(() =>
  school.exec(`DELETE FROM gradebook.assistente_pedido;
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true,assistente_registro=true`),
);
afterAll(() => school.close());

describe('why a request did not go well', () => {
  it('keeps of the Nuvem the folder that was open', async () => {
    const at = { page: 'nuvem', class: null, subject: null, folder: { deep: 2, many: 14 } };
    const id = await keep({ moment: { ...MOMENT, at: { ...MOMENT.at, ...at } } });
    expect((await momentOf(id))!.at).toMatchObject(at);
    expect((await momentOf(await keep()))!.at).not.toHaveProperty('folder');
  });
  it.each<[string, Partial<AskedV1>, string | null]>([
    ['what Claude says that cannot be done', { said: 'Não consigo rolar a tela.' }, 'denied'],
    [
      'what it did, whatever it says of it',
      { said: 'Abri. Não dá para editar.', did: { do: 'move', to: 'down', little: false } },
      null,
    ],
    ['nobody', { by: 'nobody', did: null, cost: 0 }, 'nobody'],
    ['an answer', {}, null],
    ['one that took long', { answered: 9000 }, 'slow'],
  ])('%s', async (_, asked, reason) => {
    await keep(asked);
    expect(await reasons()).toEqual(reason ? [reason] : []);
  });
  it('is what came next: put right, undone or asked again, and soon', async () => {
    const grade = { text: 'o Breno tirou 8', said: '1 nota para gravar.' };
    await keep(grade, { secondsAgo: 20 });
    await keep({ text: 'não, foi a Thessalya' });
    expect(await reasons()).toEqual(['corrected']);
    await school.exec('DELETE FROM gradebook.assistente_pedido');
    await keep({ text: 'mostra os faltosos da turma' }, { secondsAgo: 20 });
    await keep({ text: 'mostra quem são os faltosos' });
    expect(await reasons()).toEqual(['repeated']);
    await school.exec('DELETE FROM gradebook.assistente_pedido');
    // Another person, another subject, the same of another class, and one that came much later.
    await keep({ text: 'mostra os faltosos da turma' }, { secondsAgo: 90 });
    await keep({ text: 'mostra os faltosos da turma' }, { secondsAgo: 20 });
    await keep({ text: 'e os faltosos do 7B?' }, { secondsAgo: 10 });
    await keep({ text: 'não fez a prova quem?' }, { secondsAgo: 5 });
    await keep({ text: 'e os faltosos do 7B?' }, { secondsAgo: 9, oid: MARCOS });
    await keep({ text: 'que horas eu saio' });
    expect(await reasons()).toEqual([]);
    const id = await keep(grade);
    await keepAfterV1(database(), personOf(HELENA), {
      id,
      after: { did: 'undid', to: null, in: 3 },
    });
    expect(await reasons()).toEqual(['undone']);
  });
});

describe('the requests that are the same', () => {
  const basement = (text: string) => ({ text, said: 'Não consigo ver o porão.' });
  it('are together, with how many they were, of how many people and for how much', async () => {
    await keep({ text: 'qual aluno é mais participativo', by: 'nobody', did: null });
    await keep(basement('eu tenho aula no porão?'), { secondsAgo: 300 });
    await keep(basement('abre a sala do porão'), { secondsAgo: 200, oid: MARCOS });
    await keep(basement('quem fica no porão'), { secondsAgo: 100 });
    const [first, second] = await read();
    expect(first).toMatchObject({ reason: 'denied', many: 3, people: 2 });
    expect(first).toMatchObject({ cost: 3000, solvedAt: null, isBack: false });
    expect(first!.cases.map(({ words }) => words.text)).toEqual([
      'quem fica no porão',
      'abre a sala do porão',
      'eu tenho aula no porão?',
    ]);
    expect(second).toMatchObject({ reason: 'nobody', many: 1 });
  });
  it('come after what somebody asked to be told, however few say it', async () => {
    const note = { do: 'note', text: 'a tabela está pequena' } as const;
    await keep({ text: 'avisa que a tabela está pequena', did: note }, { secondsAgo: 300 });
    await keep(basement('eu tenho aula no porão?'), { secondsAgo: 200 });
    await keep(basement('abre a sala do porão'), { secondsAgo: 100 });
    expect(await reasons()).toEqual(['note', 'denied']);
  });
  it('are one case for the same words, of the reason that explains it the most', async () => {
    const text = 'desce um pouco para mim ver o restante';
    // With Claude away nobody understood it.
    await keep({ text, by: 'nobody', did: null, cost: 0 }, { secondsAgo: 200 });
    await keep({ text, said: 'Não consigo rolar a tela.' }, { secondsAgo: 100 });
    expect(await read()).toMatchObject([{ reason: 'denied', many: 2, cost: 1000 }]);
  });
  it('have what was asked before only when it was a moment before', async () => {
    const lost = { by: 'nobody', did: null } as const;
    await keep({ ...lost, text: 'quem passou' }, { secondsAgo: 800 });
    await keep(basement('onde fica o porão'), { secondsAgo: 100 });
    await keep({ ...lost, text: 'qual aluno é mais participativo' });
    const before = (await read()).map(({ cases: [one] }) => [one!.words.text, one!.words.before]);
    expect(new Map(before as [string, string | null][])).toEqual(
      new Map([
        ['quem passou', null],
        ['onde fica o porão', null],
        ['qual aluno é mais participativo', 'onde fica o porão'],
      ]),
    );
  });
  it('are solved until it happens again', async () => {
    await keep(basement('eu tenho aula no porão?'), { secondsAgo: 300 });
    await keep(basement('abre a sala do porão'), { secondsAgo: 200 });
    const solve = async (isSolved: boolean) => {
      const { ids } = (await read())[0]!;
      await database().transaction((tx) => solveCasesV1(tx, { ids, isSolved }));
    };
    await solve(true);
    expect(await read()).toMatchObject([{ many: 2, isBack: false, solvedAt: expect.any(String) }]);
    await solve(false);
    expect(await read()).toMatchObject([{ many: 2, solvedAt: null }]);
    await solve(true);
    await keep(basement('onde fica o porão'));
    const [group] = await read();
    expect(group).toMatchObject({ many: 1, cost: 1000, isBack: true });
    expect(group!.ids).toHaveLength(3);
  });
  it('go to another AI with nobody in them: whoever is of the school by the number, and any other name hidden', async () => {
    await keep({ text: 'e a Thessalya?', said: 'Thessalya tem 8,0.' }, { secondsAgo: 300 });
    await keep({
      from: 'voice',
      text: 'o Zoroastro é melhor que o Breno de Lima',
      said: 'Não achei Zoroastro. Breno tem 7,0.',
      did: { do: 'student', who: ['Zoroastro', '6A:2'], when: '', part: '', of: '', open: false },
      answered: 9000,
      moment: {
        ...MOMENT,
        voice: {
          others: ['o Oroastro é melhor que o Breno'],
          quiet: null,
          dropped: ['quem é o Breno de Lima'],
        },
      },
    });
    const { words, safe, moment } = (await read())[0]!.cases[0]!;
    expect(moment?.voice?.dropped).toEqual(['quem é o Breno de Lima']);
    expect(words.text).toContain('Zoroastro');
    expect(safe).toMatchObject({
      text: 'o (palavra) é melhor que o {6A:2}',
      said: 'Não achei (palavra). {6A:2} tem 7,0.',
      before: 'e a {6A:1}?',
      others: ['o (palavra) é melhor que o {6A:2}'],
    });
    expect(JSON.stringify(safe)).not.toMatch(/thessalya|breno|lima|oroastro/iu);
    // A teacher too, in small letters, and whoever asked before.
    await school.exec('DELETE FROM gradebook.assistente_pedido');
    await keep({ text: 'foi a helena duarte quem reservou, ou o marcos', answered: 9000 });
    expect((await read())[0]!.cases[0]!.safe.text).toBe(
      'foi a (palavra) quem reservou, ou o (palavra)',
    );
  });
});

describe('what there was around a request', () => {
  it('is kept with it, or left out for it to be kept', async () => {
    expect(await momentOf(await keep())).toEqual(MOMENT);
    const wrong = askedSchemaV1.parse({ ...ASKED, moment: { ...MOMENT, name: 'Breno' } });
    expect(wrong.moment).toBeNull();
    const { moment: _, ...before } = ASKED;
    expect(askedSchemaV1.parse(before).moment).toBeNull();
  });
  it('has no more than the table takes: the other ways it was heard go first', async () => {
    const all = (letter: string): MomentV1 => ({
      ...MOMENT,
      voice: { others: Array.from({ length: 3 }, () => letter.repeat(200)), quiet: 900 },
    });
    expect(fitMomentV1(all('漢'))).toEqual(all('漢'));
    // Each of these is written in six.
    const long = {
      ...all('\u0001'),
      voice: { ...all('\u0001').voice!, dropped: all('\u0001').voice!.others },
    };
    const short = { ...MOMENT, voice: { others: [], quiet: 900 } };
    expect(fitMomentV1(long)).toEqual(short);
    expect(await momentOf(await keep({ moment: long }))).toEqual(short);
    expect(await momentOf(await keep({ moment: all('漢') }))).toEqual(all('漢'));
    await expect(
      school.exec(
        `UPDATE gradebook.assistente_pedido SET retrato=jsonb_build_object('a',repeat('a',4096))`,
      ),
    ).rejects.toThrow(/retrato_check/u);
  });
  it('gets what the teacher did next only once, of their own request and while the school keeps them', async () => {
    const id = await keep();
    const MAP = { page: 'mapa', class: '6A', student: false };
    const then = (after: object, oid = HELENA) =>
      keepAfterV1(
        database(),
        personOf(oid),
        afterSchemaV1.parse({ id, after: { did: 'went', to: MAP, in: 9, ...after } }),
      );
    await then({}, MARCOS);
    await school.exec('UPDATE gradebook.painel_professores SET assistente_registro=false');
    await then({});
    expect(await momentOf(id)).toEqual(MOMENT);
    expect(await keep()).toBeNull();
    await school.exec('UPDATE gradebook.painel_professores SET assistente_registro=true');
    await then({});
    await then({ did: 'closed' });
    expect(await momentOf(id)).toEqual({
      ...MOMENT,
      after: { did: 'went', to: MAP, in: 9 },
    });
    for (const wrong of [{ did: 'sumiu' }, { in: 31 }, { to: 'a Sala' }])
      expect(() => then(wrong)).toThrow();
  });
});
