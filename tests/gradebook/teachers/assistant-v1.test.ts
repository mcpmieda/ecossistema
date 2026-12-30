// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import {
  askAssistantV1,
  assistantRequestSchemaV1,
  isOfWhoWasSaidV1,
} from '../../../server/gradebook/application/teachers/assistant-v1';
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
import { changeTeachersPanelV1 } from '../../../server/gradebook/application/teachers/teachers-panel-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import type { AssistantReadingV1, AssistantRequestV1 } from '../../../shared/teachers/assistant-v1';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedGridV1,
  seedSchoolYearV1,
  seedStudentV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = { id: '22222222-2222-4222-8222-000000000001', name: 'Helena Duarte', email: null };
const OFFICE = { oid: '11111111-1111-4111-8111-111111111111', name: 'Secretaria Inventada' };
const person: PortalPersonV1 = { oid: HELENA.id, name: HELENA.name, admin: false };
const NOTHING: AssistantReadingV1 = {
  page: null,
  lens: null,
  open: null,
  part: null,
  marks: [],
  found: [],
  booking: null,
  line: '',
  unread: null,
  look: [],
};

let school: PGlite;
let offer: string;
const database = () => gradebookDatabaseV1(school);
/** What went out of the school, and what comes back. */
const out: string[] = [];
let back: () => Response;
const said = (reading: unknown, more: object = {}) =>
  Response.json({
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model: 'claude-opus-5-6',
    stop_reason: 'end_turn',
    usage: { input_tokens: 1000, output_tokens: 100 },
    content: [{ type: 'text', text: JSON.stringify(reading) }],
    ...more,
  });
const classOf = (id: string) => ({
  id,
  name: '6A Português',
  parts: [{ id: '7', name: 'Prova', max: 8.5 }],
  students: [{ number: 1, terms: [7, null, null], missing: 11, absences: 2, marks: { 7: 7 } }],
});
const ask = (
  text: string,
  { key = 'chave-inventada', ...more }: Partial<AssistantRequestV1> & { key?: string } = {},
) =>
  askAssistantV1(database(), key, person, {
    text,
    isSpoken: false,
    before: [],
    now: 'quarta-feira, 10 de março de 2027, 08:52',
    facts: ['Aulas do professor hoje: 08:30 6A Português.'],
    classes: [classOf(offer)],
    part: '7',
    resources: [],
    ...more,
  });
/** What Claude was sent, by its own fields. */
const sentOf = (at = 0) =>
  JSON.parse(out[at]!) as {
    model: string;
    fallbacks?: string;
    messages: { content: { text: string }[] }[];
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
  back = () => said(NOTHING);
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

describe('a request that Claude reads', () => {
  it('takes no name of a student out of the school, however it was written', async () => {
    const reading = { ...NOTHING, marks: [{ students: [1], value: 7.5 }] };
    back = () => said(reading);
    expect(
      await ask('dá sete e meio pra Tessália, e o Breno de Lima?', {
        before: [{ asked: 'e a Thessalya?', said: 'Está com {6A:1} bem.' }],
      }),
    ).toEqual({ state: 'read', reading, left: { many: 29, until: 'day', ending: false } });
    const [school, request] = sentOf().messages[0]!.content;
    expect(request!.text).toContain('dá sete e meio pra #1, e o #2?');
    expect(request!.text).toContain('o professor disse: e a {6A:1}?');
    expect(school!.text).toContain('A escola inteira tem 2 alunos em 1 turmas.');
    expect(out[0]).not.toMatch(/thessalya|tessália|breno|lima|moura|prado|reis|helena/iu);
    expect(await used()).toEqual([{ pedidos: 1, cost: 6000 }]);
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
  it('is not used when it gives a grade to who was not said', async () => {
    back = () => said({ ...NOTHING, marks: [{ students: [2], value: 8 }] });
    const answer = await ask('a Thessalya merece oito');
    expect(answer).toMatchObject({ state: 'read', reading: { marks: [], unread: '' } });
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
  it('is not used when it is cut off, out of its form or Claude is away, and costs what it cost', async () => {
    back = () => said({ ...NOTHING }, { stop_reason: 'max_tokens' });
    expect(await ask('quem vai bem?')).toEqual({ state: 'away' });
    back = () => said({ line: 'sem o resto' });
    expect(await ask('quem vai bem?')).toEqual({ state: 'away' });
    back = () =>
      Response.json({ type: 'error', error: { type: 'authentication_error' } }, { status: 401 });
    expect(await ask('quem vai bem?')).toEqual({ state: 'away' });
    expect(await used()).toEqual([{ pedidos: 3, cost: 12_000 }]);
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
    expect(assistant).toMatchObject({ spent: 1, used: [{ oid: HELENA.id, requests: 1 }] });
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
    const others = { classes: [classOf(offer), classOf('999')] };
    await expect(ask('quem vai bem?', others)).rejects.toThrow('not-yours');
    await expect(ask('quem vai bem?', { classes: [classOf('999')] })).rejects.toThrow('not-yours');
    expect(out).toHaveLength(0);
  });
});

describe('whose each grade is', () => {
  const fits = (said: string, ...marks: AssistantReadingV1['marks']) =>
    isOfWhoWasSaidV1({ ...NOTHING, marks }, said);
  it('is who was said, or the others when they were said', () => {
    expect(fits('#4 tirou 8', { students: [4], value: 8 })).toBe(true);
    expect(fits('#4 tirou 8', { students: [5], value: 8 })).toBe(false);
    // By the number itself, as good as by the name.
    expect(fits('o 4 tirou 8', { students: [4], value: 8 })).toBe(true);
    expect(fits('#4 tirou 8 e o resto 6', { students: [5], value: 6 })).toBe(true);
  });
  it('is not the number of a class', () => {
    expect(fits('no 8A, #4 tirou 9', { students: [8], value: 9 })).toBe(false);
    expect(fits('no 8º a, #4 tirou 9', { students: [4], value: 9 })).toBe(true);
  });
  it('is taken away only from who was said', () => {
    expect(fits('apaga a de #4', { students: [4], value: 'apagar' })).toBe(true);
    expect(fits('apaga a de todos', { students: [5], value: 'apagar' })).toBe(false);
  });
  it('is not the one with the same number in another class', () => {
    expect(fits('{8A:4} tirou 9', { students: [4], value: 9 })).toBe(false);
    expect(fits('{8A:4} e #4 tiraram 9', { students: [4], value: 9 })).toBe(true);
  });
  it('is never one of two with the same name, chosen by Claude', () => {
    expect(fits('#1|#2 tirou 8', { students: [1, 2], value: 8 })).toBe(true);
    expect(fits('#1|#2 tirou 8', { students: [1], value: 8 })).toBe(false);
    expect(fits('#1|#2 tirou 8 e o resto 6', { students: [2], value: 6 })).toBe(false);
  });
});

it('takes only what the page sends, with no room for anything else of a student', () => {
  const [one] = classOf('1').students;
  const fits = (student: object) =>
    assistantRequestSchemaV1.safeParse({
      text: 'oi',
      isSpoken: false,
      before: [],
      now: 'hoje',
      facts: [],
      classes: [{ ...classOf('1'), students: [student] }],
      part: null,
      resources: [],
    }).success;
  expect(fits(one!)).toBe(true);
  expect(fits({ ...one, name: 'Ana' })).toBe(false);
});
