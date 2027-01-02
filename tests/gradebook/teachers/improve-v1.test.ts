// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  afterSchemaV1,
  askedSchemaV1,
  fitMomentV1,
  freeWeeksV1,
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
  read: { as: null, extra: null, unknown: [], several: false },
  voice: null,
  device: { kind: 'phone', system: 'Android', browser: 'Chrome 143', version: 'abc12345' },
};
type Read = NonNullable<MomentV1['read']>;
const reads = (read: Partial<Read>, at: Partial<MomentV1['at']> = {}): MomentV1 => ({
  ...MOMENT,
  at: { ...MOMENT.at, ...at },
  read: { ...MOMENT.read!, ...read },
});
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
  instead: null,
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
  it('keeps of the Nuvem the folder that was open, and takes what a page from before it sends', async () => {
    const at = { page: 'nuvem', class: null, subject: null, folder: { deep: 2, many: 14 } };
    const id = await keep({ moment: reads({ unknown: ['obséquio'] }, at) });
    expect((await momentOf(id))!.at).toMatchObject(at);
    expect((await momentOf(await keep()))!.at).not.toHaveProperty('folder');
  });
  it('is found in the three that began it', async () => {
    await keep({
      text: 'desce um pouco para mim ver o restante',
      said: 'Não consigo rolar a tela.',
      moment: reads({ as: 'move', extra: 'ver o restante', unknown: ['restante'] }),
    });
    await keep({
      text: 'eu tenho alguma aula na sala do porão?',
      said: 'Não encontrei essa sala.',
      moment: reads({ as: 'open', extra: 'porão?', unknown: ['porão'] }, { page: 'hoje' }),
    });
    await keep({
      text: 'esse três é do terceiro trimestre mesmo',
      said: 'Não entendi o que é o três.',
      moment: reads({ as: 'open', extra: 'esse três … mesmo' }, { student: '6A:2' }),
    });
    const groups = await read();
    expect(new Map(groups.map(({ reason, words }) => [reason, words]))).toEqual(
      new Map([
        ['denied', []],
        ['unknown', ['porão']],
        ['screen', []],
      ]),
    );
    const screen = groups.find(({ reason }) => reason === 'screen')!;
    expect(screen.cases[0]!.moment!.at.student).toBe('6A:2');
  });
  it.each<[string, Partial<AskedV1>, string | null]>([
    [
      'a name nobody has',
      { moment: reads({ unknown: ['Zoroastro'] }), text: 'o Zoroastro tirou 8' },
      'name',
    ],
    [
      'the same in small letters',
      { moment: reads({ unknown: ['zoroastro'] }), text: 'zoroastro tirou 8' },
      'name',
    ],
    ['words that are too many', { moment: reads({ as: 'open', extra: 'rapidinho' }) }, 'extra'],
    ['a way of saying it', {}, 'way'],
    ['nobody', { by: 'nobody', did: null, cost: 0 }, 'nobody'],
    ['what is of Claude', { did: { do: 'study', classes: [], who: [], when: '' } }, null],
    ['an answer of the page', { by: 'page', cost: 0, answered: 40 }, null],
    ['one that took long', { by: 'page', cost: 0, answered: 2600 }, 'slow'],
    // Before this was kept there is only what was said.
    ['one of before', { moment: null }, 'way'],
    [
      'the title of an activity',
      {
        text: 'cria a atividade sarau de poesia',
        did: {
          do: 'activity',
          classes: [],
          when: '',
          name: 'Sarau de poesia',
          ideas: [],
          max: 5,
          from: '',
          to: '',
        },
        moment: reads({ unknown: ['sarau', 'poesia'] }),
      },
      'way',
    ],
  ])('%s', async (_, asked, reason) => {
    await keep(asked);
    expect(await reasons()).toEqual(reason ? [reason] : []);
  });
  it('is what came next, when the page answered: put right, undone or asked again, and soon', async () => {
    const page = { by: 'page', cost: 0, answered: 40, moment: { ...MOMENT, read: null } } as const;
    const grade = { ...page, text: 'o Breno tirou 8', said: '1 nota para gravar.' };
    await keep(grade, { secondsAgo: 20 });
    await keep({ ...page, text: 'não, foi a Thessalya' });
    expect(await reasons()).toEqual(['corrected']);
    await school.exec('DELETE FROM gradebook.assistente_pedido');
    await keep({ ...page, text: 'mostra os faltosos da turma' }, { secondsAgo: 20 });
    await keep({ ...page, text: 'mostra quem são os faltosos' });
    expect(await reasons()).toEqual(['repeated']);
    await school.exec('DELETE FROM gradebook.assistente_pedido');
    // Another person, another subject, the same of another class, and one that came much later.
    await keep({ ...page, text: 'mostra os faltosos da turma' }, { secondsAgo: 90 });
    await keep({ ...page, text: 'mostra os faltosos da turma' }, { secondsAgo: 20 });
    await keep({ ...page, text: 'e os faltosos do 7B?' }, { secondsAgo: 10 });
    await keep({ ...page, text: 'não fez a prova quem?' }, { secondsAgo: 5 });
    await keep({ ...page, text: 'e os faltosos do 7B?' }, { secondsAgo: 9, oid: MARCOS });
    await keep({ ...page, text: 'que horas eu saio' });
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
  const basement = (text: string) => ({ text, moment: reads({ unknown: ['porão'] }) });
  it('are together, with how many they were, of how many people and for how much', async () => {
    await keep({ text: 'qual aluno é mais participativo' });
    await keep(basement('eu tenho aula no porão?'), { secondsAgo: 300 });
    await keep(basement('abre a sala do porão'), { secondsAgo: 200, oid: MARCOS });
    await keep(basement('quem fica no porão amanhã'), { secondsAgo: 100 });
    const [first, second] = await read();
    expect(first).toMatchObject({ reason: 'unknown', words: ['porão'], many: 3, people: 2 });
    expect(first).toMatchObject({ cost: 3000, solvedAt: null, isBack: false });
    expect(first!.cases.map(({ words }) => words.text)).toEqual([
      'quem fica no porão amanhã',
      'abre a sala do porão',
      'eu tenho aula no porão?',
    ]);
    expect(second).toMatchObject({ reason: 'way', many: 1 });
  });
  it('come after what somebody asked to be told, however few say it', async () => {
    const note = { do: 'note', text: 'a tabela está pequena' } as const;
    await keep({ text: 'avisa que a tabela está pequena', did: note }, { secondsAgo: 300 });
    await keep(basement('eu tenho aula no porão?'), { secondsAgo: 200 });
    await keep(basement('abre a sala do porão'), { secondsAgo: 100 });
    expect(await reasons()).toEqual(['note', 'unknown']);
  });
  it('are one case for the same words, of the reason that explains it the most', async () => {
    const text = 'desce um pouco para mim ver o restante';
    const moment = reads({ as: 'move', extra: 'ver o restante', unknown: ['restante'] });
    // With Claude away nobody understood it, and there is only the word.
    await keep({ text, by: 'nobody', did: null, cost: 0, moment }, { secondsAgo: 200 });
    await keep({ text, said: 'Não consigo rolar a tela.', moment }, { secondsAgo: 100 });
    expect(await read()).toMatchObject([{ reason: 'denied', many: 2, cost: 1000 }]);
    const screen = 'esse três é do terceiro trimestre mesmo';
    for (const page of ['notas', 'mapa'])
      await keep({ text: screen, moment: reads({}, { page }) }, { secondsAgo: 50 });
    expect((await read()).map(({ reason, many }) => [reason, many])).toEqual([
      ['screen', 2],
      ['denied', 2],
    ]);
  });
  it('have what was asked before only when it was a moment before', async () => {
    await keep({ text: 'quem passou' }, { secondsAgo: 800 });
    await keep(basement('onde fica o porão'), { secondsAgo: 100 });
    await keep({ text: 'qual aluno é mais participativo' });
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
      moment: {
        ...reads({ unknown: ['Zoroastro'], extra: 'o Zoroastro é' }),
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
      unknown: ['(palavra)'],
      extra: 'o (palavra) é',
    });
    expect(JSON.stringify(safe)).not.toMatch(/thessalya|breno|lima|oroastro/iu);
    // A teacher too, in small letters, and whoever asked before.
    await school.exec('DELETE FROM gradebook.assistente_pedido');
    await keep({ text: 'foi a helena duarte quem reservou, ou o marcos' });
    expect((await read())[0]!.cases[0]!.safe.text).toBe(
      'foi a (palavra) quem reservou, ou o (palavra)',
    );
  });
});

it('tells how many cost nothing in each of the last weeks, this one the last, with none in the ones without any', async () => {
  const weeks = async () => {
    const all = await database().transaction((tx) => freeWeeksV1(tx));
    expect(all).toHaveLength(12);
    expect(new Set(all.map(({ week }) => new Date(week).getUTCDay()))).toEqual(new Set([1]));
    return all.map(({ many, free }) => [many, free]);
  };
  const DAY = 86_400;
  await keep({ by: 'page', cost: 0 });
  await keep({ by: 'claude' });
  await keep({ by: 'nobody' });
  // A card is always free, and a file is another thing.
  await keep({ by: 'page', from: 'card' });
  await keep({ by: 'page', from: 'paper' });
  await keep({ by: 'page', from: 'voice' }, { secondsAgo: 14 * DAY });
  await keep({ by: 'page' }, { secondsAgo: 85 * DAY });
  const none = (many: number) => new Array(many).fill([0, 0]);
  expect(await weeks()).toEqual([...none(9), [1, 1], ...none(1), [3, 1]]);
});

describe('what there was around a request', () => {
  it('is kept with it, or left out for it to be kept', async () => {
    expect(await momentOf(await keep())).toEqual(MOMENT);
    const wrong = askedSchemaV1.parse({ ...ASKED, moment: { ...MOMENT, name: 'Breno' } });
    expect(wrong.moment).toBeNull();
    // Nobody breaks the page of the administration with what is no word.
    expect(askedSchemaV1.parse({ ...ASKED, moment: reads({ unknown: ['(('] }) }).moment).toBeNull();
    const { moment: _, ...before } = ASKED;
    expect(askedSchemaV1.parse(before).moment).toBeNull();
  });
  it('is of the whole request, which takes the place of what was done before it was over', async () => {
    const early = await keep({ text: 'quem está abaixo' });
    const other = await keep({ text: 'quem passou' }, { oid: MARCOS });
    await keep({ text: 'quem está abaixo no 7B', cost: 400, instead: early });
    // Of somebody else, or of long ago, nothing goes.
    const late = await keep({ text: 'quem faltou', instead: other }, { secondsAgo: 400 });
    await keep({ text: 'quem mais faltou', instead: late });
    const { rows } = await school.query(
      'SELECT texto AS text,custo_micros AS cost FROM gradebook.assistente_pedido ORDER BY id',
    );
    expect(rows).toEqual([
      { text: 'quem passou', cost: 1000 },
      { text: 'quem está abaixo no 7B', cost: 1400 },
      { text: 'quem faltou', cost: 1000 },
      { text: 'quem mais faltou', cost: 1000 },
    ]);
  });
  it('has no more than the table takes: the other ways it was heard go first', async () => {
    const all = (letter: string, word = letter): MomentV1 => {
      const many = (length: number, size: number) =>
        Array.from({ length }, () => letter.repeat(size));
      const [extra] = many(1, 160) as [string];
      const read = {
        ...MOMENT.read!,
        as: 'open',
        extra,
        unknown: Array.from({ length: 10 }, () => word.repeat(30)),
      } as const;
      return { ...MOMENT, read, voice: { others: many(3, 200), quiet: 900 } };
    };
    expect(fitMomentV1(all('漢'))).toEqual(all('漢'));
    // Each of these is written in six.
    const long = all('\u0001', '漢');
    const short = { ...long, voice: { others: [], quiet: 900 } };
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
