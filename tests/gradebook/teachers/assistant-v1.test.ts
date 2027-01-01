// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import {
  askAssistantV1,
  assistantRequestSchemaV1,
  isOfWhoWasSaidV1,
} from '../../../server/gradebook/application/teachers/assistant-v1';
import {
  askedOfSchemaV1,
  askedSchemaV1,
  keepAskedV1,
  readAskedV1,
} from '../../../server/gradebook/application/teachers/asked-v1';
import { RULES_V1 } from '../../../server/gradebook/application/teachers/assistant-rules-v1';
import {
  readTeachersPortalV1,
  type PortalPersonV1,
} from '../../../server/gradebook/application/teachers/portal-v1';
import {
  classGridsV1,
  syncAccountsV1,
  syncSmecelTeachersV1,
  writeOffersV1,
} from '../../../server/gradebook/application/teachers/sync-teachers-v1';
import {
  spokenSchemaV1,
  writeDownV1,
  type EarV1,
} from '../../../server/gradebook/application/teachers/voice-v1';
import {
  changeTeachersPanelV1,
  openTeachersPanelV1,
} from '../../../server/gradebook/application/teachers/teachers-panel-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import type {
  ActionV1,
  AskedV1,
  AssistantActionV1,
  AssistantRequestV1,
} from '../../../shared/teachers/assistant-v1';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedFormerStudentsV1,
  seedGridV1,
  seedSchoolYearV1,
  seedStudentV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = { id: '22222222-2222-4222-8222-000000000001', name: 'Helena Duarte', email: null };
const OFFICE = { oid: '11111111-1111-4111-8111-111111111111', name: 'Secretaria Inventada' };
const person: PortalPersonV1 = { oid: HELENA.id, name: HELENA.name, admin: false };
const SAY: AssistantActionV1 = { do: 'say', line: 'Vai bem.' };
const GRADE: ActionV1<'grade'> = {
  do: 'grade',
  class: '',
  part: '',
  when: '',
  marks: [],
  rest: null,
  all: false,
  except: [],
  doubt: '',
};

let school: PGlite;
let offer: string;
const database = () => gradebookDatabaseV1(school);
/** What went out of the school, and what comes back. */
const out: string[] = [];
let back: () => Response;
const said = (action: unknown, more: object = {}) =>
  Response.json({
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model: 'claude-opus-5-6',
    stop_reason: 'end_turn',
    usage: { input_tokens: 1000, output_tokens: 100 },
    content: [{ type: 'text', text: JSON.stringify({ action }) }],
    ...more,
  });
const REQUEST: AssistantRequestV1 = {
  text: 'quem vai bem?',
  isSpoken: false,
  maybe: [],
  refused: '',
  before: [],
  school: ['Ano de 2027: vale 100,0 pontos, e o mínimo para passar é 60,0.'],
  now: ['Agora: quarta-feira, 10 de março de 2027, 08:52.', 'Na tela: a tabela de notas do 6A.'],
  about: null,
  numbers: [],
};
const ask = (
  text: string,
  { key = 'chave-inventada', ...more }: Partial<AssistantRequestV1> & { key?: string } = {},
) => askAssistantV1(database(), key, person, { ...REQUEST, about: offer, ...more, text });
/** What Claude was sent, by its own fields. */
const sentOf = (at = 0) =>
  JSON.parse(out[at]!) as {
    model: string;
    fallbacks?: string;
    system: string;
    messages: { content: { text: string; cache_control?: object }[] }[];
  };
const used = async () =>
  (await school.query('SELECT pedidos,custo_micros::int AS cost FROM gradebook.assistente_uso'))
    .rows;

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await seedStudentV1(school, 1, { [YEAR]: null });
  await seedStudentV1(school, 2, { [YEAR]: null });
  await seedGridV1(school, YEAR, [
    ['LÍNGUA PORTUGUESA', { sourceId: '101', name: 'HELENA DUARTE' }],
  ]);
  await database().transaction(async (tx) => {
    await lockResetWriterV1(tx, YEAR);
    await syncAccountsV1(tx, [HELENA]);
    await syncSmecelTeachersV1(tx, await classGridsV1(tx, YEAR));
    await writeOffersV1(tx, YEAR);
  });
  await school.exec(`UPDATE gradebook.ano_letivo SET notas_no_site=true;
    UPDATE gradebook.professor_conta SET acesso=true;
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true;
    UPDATE gradebook.aluno SET nome='THESSALYA MOURA PRADO' WHERE id=${YEAR}0001;
    UPDATE gradebook.aluno SET nome='BRENO DE LIMA REIS' WHERE id=${YEAR}0002`);
  offer = String(
    (await school.query<{ id: number }>(`SELECT id FROM gradebook.oferta WHERE ano=${YEAR}`))
      .rows[0]!.id,
  );
  out.length = 0;
  back = () => said(SAY);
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
// Each one is some 100 MB, kept until the file ends.
afterEach(() => school.close());

describe('a request that Claude reads', () => {
  it('takes no name of a student out of the school, however it was written', async () => {
    const action = { ...GRADE, marks: [{ who: '6A:1', value: 7.5 }] };
    back = () => said(action);
    expect(
      await ask('dá sete e meio pra Tessália, e o Breno de Lima?', {
        before: [{ asked: 'e a Thessalya?', did: SAY, said: 'Está com {6A:1} bem, e o Breno.' }],
        numbers: ['{6A:1}: 1º 7,0; Thessalya Moura Prado'],
      }),
    ).toEqual({
      state: 'read',
      action,
      left: { many: 29, until: 'day', ending: false },
      cost: 6000,
    });
    const [school, request] = sentOf().messages[0]!.content;
    expect(request!.text).toContain('dá sete e meio pra {6A:1}, e o {6A:2}?');
    expect(request!.text).toContain('o professor disse: e a {6A:1}?\nVocê fez: {"do":"say"');
    expect(request!.text).toContain('{6A:1}: 1º 7,0; {6A:1}');
    expect(school!.text).toContain('A escola inteira tem 2 alunos em 1 turmas.');
    expect(out[0]).not.toMatch(/thessalya|tessália|breno|lima|moura|prado|reis|helena/iu);
    expect(await used()).toEqual([{ pedidos: 1, cost: 6000 }]);
  });
  it('takes no telephone, CPF or e-mail out either, as of a file that was read before', async () => {
    await ask('e agora?', {
      before: [
        {
          asked: 'lê a ficha',
          did: null,
          said: 'Mãe: (73) 99999-1234, CPF 123.456.789-09, m@exemplo.com.br.',
        },
      ],
    });
    const [, request] = sentOf().messages[0]!.content;
    expect(request!.text).toContain('Mãe: (número ou e-mail), CPF (número ou e-mail), ');
    expect(out[0]).not.toMatch(/99999|123\.456|exemplo\.com/u);
  });
  it('goes with what else may have been said, by the sound, and without the names in it', async () => {
    await ask('como está o Brasil?', { isSpoken: true, maybe: ['como está o Breno?', '6A'] });
    const [, request] = sentOf().messages[0]!.content;
    expect(request!.text).toContain('Pelo som, pode ser: como está o {6A:2}?; 6A.');
    expect(request!.text).not.toContain('A página já perguntou');
  });
  it('goes with what the teacher said that it is not, without the names in it', async () => {
    await ask('como está o Brasil?', { isSpoken: true, refused: 'Você quis dizer? Breno' });
    const [, request] = sentOf().messages[0]!.content;
    expect(request!.text).toContain(
      'A página já perguntou “Você quis dizer? {6A:2}”, e o professor',
    );
    expect(request!.text).not.toContain('Pelo som');
  });
  it('takes a request with nothing of that, also from a page that was open before it', () => {
    expect(assistantRequestSchemaV1.parse(REQUEST)).toEqual(REQUEST);
    const { maybe: _, refused: __, ...before } = REQUEST;
    expect(assistantRequestSchemaV1.parse(before)).toEqual(REQUEST);
  });
  it('is kept for an hour in what is the same for everybody, and pays for it once', async () => {
    back = () =>
      said(SAY, {
        usage: {
          input_tokens: 100,
          cache_creation_input_tokens: 3000,
          cache_read_input_tokens: 0,
          output_tokens: 50,
        },
      });
    await ask('quem vai bem?');
    const [school, request] = sentOf().messages[0]!.content;
    expect(school!.cache_control).toEqual({ type: 'ephemeral', ttl: '1h' });
    // Nothing of the teacher, of the class or of the hour is in it.
    expect(school!.text).not.toMatch(/08:52|Na tela|6A do/u);
    expect(request!.cache_control).toBeUndefined();
    expect(await used()).toEqual([{ pedidos: 1, cost: 100 * 4 + 3000 * 8 + 50 * 20 }]);
  });
  it('is of any of the teacher’s classes when none is in sight', async () => {
    await ask('como está o Breno?', { about: null });
    expect(sentOf().messages[0]!.content[1]!.text).toContain('como está o {6A:2}?');
  });
  it('is asked once more when it comes out of its form, and costs both', async () => {
    let times = 0;
    const text = (words: string) => ({ content: [{ type: 'text', text: words }] });
    back = () => said(SAY, (times += 1) === 1 ? text('Não sei dizer.') : {});
    expect(await ask('quem vai bem?')).toMatchObject({ state: 'read', action: SAY });
    expect(await used()).toEqual([{ pedidos: 1, cost: 12_000 }]);
    // With something around it, or without what was not said, it is in its form.
    const form = '```json\n{"action":{"do":"students","of":"sum","when":3,"class":null}}\n```';
    back = () => said(SAY, text(form));
    const { do: name, ...rest } = { do: 'students', of: 'sum', when: '3' } as const;
    expect(await ask('quem vai bem?')).toMatchObject({
      action: { do: name, ...rest, classes: [], part: '', first: 'most', top: 0, where: [] },
    });
  });
  it('goes with what the school taught, and no whole name of a student in it', async () => {
    await ask('quem vai bem?');
    expect(sentOf().system).not.toContain('ENSINADO');
    await school.exec(
      `UPDATE gradebook.painel_professores SET assistente_ensino='AV1 é a Prova. Breno de Lima fica fora.'`,
    );
    await ask('quem vai bem?');
    expect(sentOf(1).system.endsWith('\nAV1 é a Prova. {6A:2} fica fora.')).toBe(true);
  });
  it('goes to the model the school chose, at its own price', async () => {
    const asks = async (model: string) => {
      await school.exec(`UPDATE gradebook.painel_professores SET assistente_modelo='${model}'`);
      await school.exec('DELETE FROM gradebook.assistente_uso');
      out.length = 0;
      await ask('quem vai bem?');
      const { model: asked, fallbacks } = sentOf();
      return [asked, fallbacks, ...(await used()).map((row) => (row as { cost: number }).cost)];
    };
    expect(await asks('opus')).toEqual(['claude-opus-5-6', 'default', 6000]);
    expect(await asks('sonnet')).toEqual(['claude-sonnet-5-6', 'default', 3000]);
    // It takes no other in its place, and refuses a request that asks for one.
    expect(await asks('haiku')).toEqual(['claude-haiku-5-5', undefined, 150]);
  });
  it('comes with what of it may be said out loud, sealed by the school, and with nothing when it may not', async () => {
    const aloud = async (action: AssistantActionV1) => {
      back = () => said(action);
      const request = { ...REQUEST, about: offer };
      const answer = await askAssistantV1(
        database(),
        'chave',
        person,
        request,
        'segredo-inventado',
      );
      return 'aloud' in answer ? answer.aloud?.text : undefined;
    };
    const say = (line: string) => aloud({ do: 'say', line });
    expect([
      await say('O {6A:2} tirou 6,5 e faltou 2 vezes.'),
      await aloud({ do: 'ask', line: 'Da prova ou do ano?', choices: ['Prova', 'Ano'] }),
      await say('O {6A:2} faltou porque a mãe adoeceu.'),
      await aloud({ do: 'say', line: 'Faça em duplas, com calma.', aloud: 'Retome em duplas.' }),
      await aloud({ do: 'say', line: 'São 2 abaixo.', aloud: 'O {6A:2} adoeceu.' }),
      await aloud(GRADE),
    ]).toEqual([
      'O Breno tirou 6,5 e faltou 2 vezes.',
      'Da prova ou do ano?',
      undefined,
      'Retome em duplas.',
      'São 2 abaixo.',
      undefined,
    ]);
  });
  it('is not used when it gives a grade to who was not said', async () => {
    back = () => said({ ...GRADE, marks: [{ who: '6A:2', value: 8 }] });
    const answer = await ask('a Thessalya merece oito');
    expect(answer).toMatchObject({ state: 'read', action: { marks: [], rest: null, doubt: ' ' } });
  });
  it('is not told the name of whoever left the class, or is of another teacher', async () => {
    await school.exec(`UPDATE gradebook.vinculo SET situacao=3 WHERE aluno_id=${YEAR}0002;
      INSERT INTO gradebook.turma(ano,codigo,nome,etapa,turno) VALUES(${YEAR},'9Z','9º Z',9,'M');
      INSERT INTO gradebook.aluno(id,ano,nome) VALUES(${YEAR}0077,${YEAR},'WALDEMAR QUINTELA');
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id)
        SELECT ano,id,5,${YEAR}0077 FROM gradebook.turma WHERE codigo='9Z'`);
    await ask('o Breno e o waldemar quintela mudaram de turma?');
    const { text } = sentOf().messages[0]!.content.at(-1)!;
    expect(text).toContain('o {6A:2} e o {9Z:5} mudaram de turma?');
  });
  it('is not told who only studied here in another year, and gives their name back to the page', async () => {
    await seedFormerStudentsV1(school, ['JOAQUINA TELES PINHO', 'BRENO DE LIMA REIS']);
    await school.query('UPDATE gradebook.painel_professores SET assistente_ensino=$1', [
      'Joaquina Teles já saiu.',
    ]);
    const activity = { do: 'activity', classes: [], when: '', ideas: [], max: 5, from: '', to: '' };
    back = () => said({ ...activity, name: 'A vida de {ex-aluno 1}' });
    const answer = await ask(
      'cria a atividade a vida de Joaquina Teles, e o Breno de Lima? E Pinho?',
    );
    expect(out[0]).not.toMatch(/joaquina|teles|breno/iu);
    // One of their names alone may be any word; and who goes on in the school is of this year.
    expect(sentOf().messages[0]!.content.at(-1)!.text).toContain(
      'a vida de {ex-aluno 1}, e o {6A:2}? E Pinho?',
    );
    expect(answer).toMatchObject({ action: { ...activity, name: 'A vida de Joaquina Teles' } });
  });
  it('is not used when it is cut off, out of its form or Claude is away, and costs what it cost', async () => {
    back = () => said(SAY, { stop_reason: 'max_tokens' });
    expect(await ask('quem vai bem?')).toEqual({ state: 'away' });
    // Asked twice.
    back = () => said({ do: 'say' });
    expect(await ask('quem vai bem?')).toEqual({ state: 'away' });
    back = () =>
      Response.json({ type: 'error', error: { type: 'authentication_error' } }, { status: 401 });
    expect(await ask('quem vai bem?')).toEqual({ state: 'away' });
    expect(await used()).toEqual([{ pedidos: 3, cost: 18_000 }]);
  });
});

describe('what the school lets it cost', () => {
  it('is nothing without the key, or with the assistant switched off', async () => {
    expect(await ask('quem vai bem?', { key: '' })).toEqual({ state: 'off' });
    await school.exec('UPDATE gradebook.painel_professores SET assistente=false');
    expect(await ask('quem vai bem?')).toEqual({ state: 'off' });
    expect(out).toHaveLength(0);
    expect(await used()).toEqual([]);
  });
  it('stops at the requests of the day and at the money of the month, and says when they come back', async () => {
    const limits = (day: number, month: number) =>
      school.exec(
        `UPDATE gradebook.painel_professores SET pedidos_por_dia=${day},gasto_por_mes=${month}`,
      );
    await limits(1, 100);
    expect(await ask('quem vai bem?')).toMatchObject({ left: { many: 0, ending: true } });
    const over = (until: string) => ({ state: 'over', left: { many: 0, until, ending: true } });
    expect(await ask('quem vai bem?')).toEqual(over('day'));
    await limits(9, 1);
    await school.exec('UPDATE gradebook.assistente_uso SET custo_micros=1000000');
    expect(await ask('quem vai bem?')).toEqual(over('month'));
    expect(out).toHaveLength(1);
    const { assistant } = await changeTeachersPanelV1(
      database(),
      YEAR,
      { operation: 'assistant', perDay: 9 },
      OFFICE,
    );
    expect(assistant).toMatchObject({ spent: 1, used: [{ oid: HELENA.id, claude: 1 }] });
  });
  it('says that they are ending from nine in ten on, of the day or of the month', async () => {
    const after = async (asked: number, micros: number, byOthers = 1) => {
      const today = `(now() AT TIME ZONE 'America/Bahia')::date`;
      await school.exec(`DELETE FROM gradebook.assistente_uso; INSERT INTO gradebook.assistente_uso VALUES
        (${today},'${HELENA.id}',${asked},${micros}),(${today},gen_random_uuid(),${byOthers},0)`);
      const { asks } = await readTeachersPortalV1(database(), person);
      return asks;
    };
    await school.exec(
      'UPDATE gradebook.painel_professores SET pedidos_por_dia=100,gasto_por_mes=100',
    );
    expect(await after(89, 0)).toEqual({ many: 11, until: 'day', ending: false });
    expect(await after(90, 0)).toEqual({ many: 10, until: 'day', ending: true });
    // At what each has cost, the money of the month ends first.
    expect(await after(50, 95_000_000)).toEqual({ many: 2, until: 'month', ending: true });
    // Also when it still has more than the day.
    expect(await after(50, 90_000_000, 950)).toEqual({ many: 111, until: 'month', ending: true });
    await school.exec('UPDATE gradebook.painel_professores SET assistente=false');
    expect(await after(90, 0)).toBeUndefined();
  });
  it('is only for the teacher’s own class', async () => {
    await expect(ask('quem vai bem?', { about: '999' })).rejects.toThrow('not-yours');
    expect(out).toHaveLength(0);
  });
});

describe('whose each grade is', () => {
  const fits = (said: string, marks: ActionV1<'grade'>['marks'], rest: number | null = null) =>
    isOfWhoWasSaidV1({ ...GRADE, marks, rest }, said, '6A');
  const one = (who: string, value: number | 'apagar' = 8) => [{ who, value }];
  it('is who was said, by the name or by the number', () => {
    expect(fits('{6A:4} tirou 8', one('6A:4'))).toBe(true);
    expect(fits('{6A:4} tirou 8', one('6A:5'))).toBe(false);
    expect(fits('o 4 tirou 8', one('6A:4'))).toBe(true);
    expect(fits('o 4 tirou 8', one('7B:4'))).toBe(false);
  });
  it('is of the rest only when the rest was said', () => {
    expect(fits('{6A:4} tirou 8 e o resto 6', one('6A:4'), 6)).toBe(true);
    expect(fits('todo mundo tirou 6', [], 6)).toBe(true);
    expect(fits('{6A:4} tirou 8', one('6A:4'), 6)).toBe(false);
  });
  it('is not the number of a class, and is of the class that was said', () => {
    expect(fits('no 8A, {8A:4} tirou 9', one('8A:8', 9))).toBe(false);
    expect(fits('no 8º a, o 4 tirou 9', one('8A:4', 9))).toBe(true);
    expect(fits('no 8º a, o 4 tirou 9', one('6A:4', 9))).toBe(false);
  });
  it('is of each of two students, and not of a class', () => {
    const both = [...one('6A:4', 7), ...one('6A:5', 7)];
    expect(fits('o 4 e o 5 tiraram 7 na prova', both)).toBe(true);
    expect(fits('O QUATRO E O CINCO tiraram sete', both)).toBe(true);
    expect(fits('o vinte e três tirou 8 e o um 8', [...one('6A:23'), ...one('6A:1')])).toBe(true);
    // "Um" is not always one, and "o 7A" is nobody.
    expect(fits('dá um 8 pra ela', one('6A:1'))).toBe(false);
    expect(fits('o 7A tirou 8', one('7A:7'))).toBe(false);
  });
  it('is of each of those from one number to the other', () => {
    const six = [1, 2, 3, 4, 5, 6].map((number) => ({ who: `6A:${number}`, value: 2 }));
    expect(fits('do 1 ao 6 foi tudo 2 no mapa', six)).toBe(true);
    expect(fits('do 1 ao 6 foi tudo 2 no mapa', one('6A:7', 2))).toBe(false);
    expect(fits('quem não entregou fica com zero', [], 0)).toBe(true);
  });
  it('is also of who was said just before', () => {
    const after = (said: string, marks: ActionV1<'grade'>['marks'], ...earlier: string[]) =>
      isOfWhoWasSaidV1({ ...GRADE, marks }, said, '6A', earlier);
    expect(after('errei, foi 7', one('6A:4', 7), '{6A:4} tirou 8 na prova')).toBe(true);
    expect(after('errei, foi 7', one('6A:9', 7), 'na prova o 9 tirou 8')).toBe(true);
    expect(after('três e meio', one('8A:9', 3.5), 'no 8A, o caderno do 9')).toBe(true);
    // The eight was a grade, and of two with the same name it is still nobody alone.
    expect(after('errei, foi 7', one('6A:8', 7), 'na prova o 9 tirou 8')).toBe(false);
    expect(after('foi 7', one('6A:1', 7), 'a {6A:1}|{6A:2} tirou 8')).toBe(false);
  });
  it('is taken away only from who was said', () => {
    expect(fits('apaga a de {6A:4}', one('6A:4', 'apagar'))).toBe(true);
    expect(fits('apaga a de todos', one('6A:5', 'apagar'))).toBe(false);
  });
  it('is not the one with the same number in another class', () => {
    expect(fits('{8A:4} tirou 9', one('6A:4', 9))).toBe(false);
    expect(fits('{8A:4} tirou 9', one('8A:4', 9))).toBe(true);
  });
  it('is never one of two with the same name, chosen by Claude', () => {
    expect(fits('{6A:1}|{6A:2} tirou 8', one('6A:1|6A:2'))).toBe(true);
    expect(fits('{6A:1}|{6A:2} tirou 8', one('6A:2|6A:1'))).toBe(true);
    expect(fits('{6A:1}|{6A:2} tirou 8', one('6A:1'))).toBe(false);
    // The nine is the grade, until it is said to be somebody.
    expect(fits('a {6A:1}|{6A:9} tirou 9', one('6A:9', 9))).toBe(false);
    expect(fits('a {6A:1}|{6A:9}, a 9, tirou 8', one('6A:9'))).toBe(true);
  });
});

it('is taught with examples that are in their form', () => {
  const examples = RULES_V1.slice(RULES_V1.indexOf('\nEXEMPLOS\n'))
    .split('\n')
    .flatMap((line) => line.split(' → ')[1] ?? []);
  expect(examples.length).toBeGreaterThan(10);
  for (const example of examples) {
    const { action } = JSON.parse(example) as { action: AssistantActionV1 };
    const before = [{ asked: 'antes', did: action, said: 'depois' }];
    const read = assistantRequestSchemaV1.parse({ ...REQUEST, before });
    expect(read.before[0]!.did).toEqual(action);
  }
});
it('takes only what the page sends, with no room for anything else', () => {
  const fits = (more: object) =>
    assistantRequestSchemaV1.safeParse({ ...REQUEST, ...more }).success;
  expect(fits({})).toBe(true);
  expect(fits({ students: ['Ana'] })).toBe(false);
  expect(fits({ before: [{ asked: 'oi', did: { do: 'apagar tudo' }, said: 'olá' }] })).toBe(false);
});

describe('what is asked of the robot', () => {
  const ASKED: AskedV1 = {
    from: 'voice',
    ears: 'browser',
    text: 'quem vai bem',
    said: 'Dois alunos.',
    by: 'page',
    did: SAY,
    where: '6A, sala',
    cost: 0,
    opened: 90,
    spoken: 1800,
    written: 320,
    answered: 1000,
    moment: null,
    instead: null,
  };
  const keep = (more: Partial<AskedV1> = {}) =>
    keepAskedV1(database(), person, askedSchemaV1.parse({ ...ASKED, ...more }));
  const read = (more: object = {}) =>
    database().transaction((tx) =>
      readAskedV1(tx, askedOfSchemaV1.parse({ oid: person.oid, before: null, by: null, ...more })),
    );
  it('is kept with who understood it, its price and its times, and read from the newest', async () => {
    await keep();
    await keep({
      from: 'typed',
      ears: null,
      by: 'claude',
      cost: 2600,
      opened: null,
      spoken: null,
      written: null,
    });
    const [last, first] = await read();
    expect(last).toMatchObject({ from: 'typed', by: 'claude', cost: 2600, opened: null });
    const { did, moment: _, instead: _before, ...told } = ASKED;
    expect(first).toMatchObject(told);
    expect(await read({ by: 'claude' })).toHaveLength(1);
    expect(await read({ before: last!.id })).toEqual([first]);
    expect(await read({ oid: '99999999-9999-4999-8999-999999999999' })).toEqual([]);
    const kept = await school.query<{ acao: object }>(
      'SELECT acao FROM gradebook.assistente_pedido',
    );
    expect(kept.rows[0]!.acao).toEqual(did);
  });
  it('is read in its order, a page after the other, also from the tenth on', async () => {
    const all = Array.from({ length: 12 }, (_, at) => `pedido ${at + 1}`);
    for (const text of all) await keep({ text });
    const lines = await read();
    expect(lines.map(({ text }) => text)).toEqual([...all].reverse());
    const older = await read({ before: lines[4]!.id });
    expect(older.map(({ text }) => text)).toEqual(all.slice(0, 7).reverse());
  });
  it('is counted by each person in the month, with what Claude was paid', async () => {
    await keep();
    await keep({ by: 'nobody' });
    await ask('quem vai bem?');
    const { assistant } = await openTeachersPanelV1(database(), YEAR, null);
    expect(assistant.used).toEqual([
      { oid: person.oid, name: HELENA.name, free: 1, claude: 1, nobody: 1, spent: 0.006 },
    ]);
    // What is kept of the months before is still there to be looked at.
    await school.exec(`DELETE FROM gradebook.assistente_uso;
      UPDATE gradebook.assistente_pedido SET em=now()-interval '40 days'`);
    expect((await openTeachersPanelV1(database(), YEAR, null)).assistant.used).toEqual([
      { oid: person.oid, name: HELENA.name, free: 0, claude: 0, nobody: 0, spent: 0 },
    ]);
  });
  it('is not kept when the school says so, nor with the robot turned off', async () => {
    await keep();
    await school.exec('UPDATE gradebook.painel_professores SET assistente_registro=false');
    await keep({ text: 'quem passou' });
    await school.exec(
      'UPDATE gradebook.painel_professores SET assistente_registro=true,assistente=false',
    );
    await keep({ text: 'quem faltou' });
    expect(await read()).toHaveLength(1);
  });
  it('is of nobody who cannot come in, and of nothing out of its form', async () => {
    await school.exec('UPDATE gradebook.professor_conta SET acesso=false');
    await expect(keep()).rejects.toThrow();
    for (const wrong of [{ text: ' ' }, { cost: -1 }, { answered: 1.5 }, { by: 'ninguem' }])
      expect(askedSchemaV1.safeParse({ ...ASKED, ...wrong }).success).toBe(false);
  });
});

describe('what is said to the robot', () => {
  const SPOKEN = { audio: 'AAAA', words: 'Turmas: 6A.' };
  const HEARD = { text: ' Abre o 6A. ', transcription_info: { duration: 10 } };
  const run = vi.fn<EarV1['run']>();
  const listen = (ear: EarV1 | null = { run }) =>
    writeDownV1(database(), ear ?? undefined, person, spokenSchemaV1.parse(SPOKEN));
  const use = async () =>
    (
      await school.query(
        'SELECT pedidos,custo_micros::int AS cost,voz_segundos AS seconds FROM gradebook.assistente_uso',
      )
    ).rows;
  beforeEach(async () => {
    run.mockReset().mockResolvedValue(HEARD);
    await school.exec(
      `UPDATE gradebook.painel_professores SET assistente_voz=true,assistente_ouvinte='cloudflare'`,
    );
  });
  it('is written down with the words to expect, and counted by the second', async () => {
    expect(await listen()).toEqual({ state: 'written', text: 'Abre o 6A.', cost: 86 });
    expect(run.mock.calls[0]![1]).toMatchObject({
      audio: 'AAAA',
      language: 'pt',
      initial_prompt: 'Turmas: 6A.',
      vad_filter: true,
    });
    await listen();
    expect(await use()).toEqual([{ pedidos: 0, cost: 172, seconds: 20 }]);
    // With money spent and nothing asked of Claude yet, there is still all of the day.
    expect((await readTeachersPortalV1(database(), person)).asks).toMatchObject({ many: 30 });
  });
  it('is not sent where the school left it with the browser, nor without the service', async () => {
    expect(await listen(null)).toEqual({ state: 'away' });
    await school.exec(`UPDATE gradebook.painel_professores SET assistente_ouvinte='navegador'`);
    expect(await listen()).toEqual({ state: 'away' });
    expect(run).not.toHaveBeenCalled();
    expect(await use()).toEqual([]);
  });
  it('ends with the half hour of the day, and with the money of the month', async () => {
    await listen();
    await school.exec('UPDATE gradebook.assistente_uso SET voz_segundos=1800');
    expect(await listen()).toEqual({ state: 'over' });
    await school.exec(`UPDATE gradebook.assistente_uso SET voz_segundos=0,custo_micros=100000000`);
    expect(await listen()).toEqual({ state: 'over' });
    expect(run).toHaveBeenCalledTimes(1);
  });
  it('says that it could not, and nothing of what was said, when the service fails', async () => {
    run.mockRejectedValueOnce(new Error('Abre o 6A')).mockResolvedValueOnce({ nada: true });
    expect(await listen()).toEqual({ state: 'away' });
    expect(await listen()).toEqual({ state: 'away' });
    expect(vi.mocked(console.error).mock.calls.flat().join()).not.toContain('6A');
    expect(await use()).toEqual([]);
    expect(spokenSchemaV1.safeParse({ ...SPOKEN, audio: 'não é' }).success).toBe(false);
  });
});
