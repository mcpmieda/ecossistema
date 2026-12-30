// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import {
  askAssistantV1,
  assistantRequestSchemaV1,
  isOfWhoWasSaidV1,
} from '../../../server/gradebook/application/teachers/assistant-v1';
import type { PortalPersonV1 } from '../../../server/gradebook/application/teachers/portal-v1';
import {
  classGridsV1,
  syncAccountsV1,
  syncSmecelTeachersV1,
  writeOffersV1,
} from '../../../server/gradebook/application/teachers/sync-teachers-v1';
import { changeTeachersPanelV1 } from '../../../server/gradebook/application/teachers/teachers-panel-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import type { AssistantReadingV1 } from '../../../shared/teachers/assistant-v1';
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
  part: null,
  marks: [],
  found: [],
  booking: null,
  line: '',
  unread: null,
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
const ask = (text: string, key: string | undefined = 'chave-inventada') =>
  askAssistantV1(database(), key, person, {
    id: offer,
    text,
    max: 30,
    min: 18,
    parts: [{ id: '7', name: 'Prova', max: 8.5 }],
    part: '7',
    students: [{ number: 1, sum: 7, missing: 11, absences: 2, marks: { 7: 7 } }],
    resources: [],
    weekday: 3,
  });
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
    expect(await ask('dá sete e meio pra Tessália, e o Breno de Lima?')).toEqual({
      state: 'read',
      reading,
    });
    expect(out[0]).toContain('dá sete e meio pra #1, e o #2?');
    expect(out[0]).not.toMatch(/thessalya|tessália|breno|lima|moura|prado|reis|helena/iu);
    expect(await used()).toEqual([{ pedidos: 1, cost: 6000 }]);
  });
  it('goes to the model the school chose, at its own price', async () => {
    const asks = async (model: string) => {
      await school.exec(`UPDATE gradebook.painel_professores SET assistente_modelo='${model}'`);
      await school.exec('DELETE FROM gradebook.assistente_uso');
      out.length = 0;
      await ask('quem vai bem?');
      const { model: asked, fallbacks } = JSON.parse(out[0]!) as Record<string, unknown>;
      return [asked, fallbacks, ...(await used()).map((row) => (row as { cost: number }).cost)];
    };
    expect(await asks('opus')).toEqual(['claude-opus-5-6', 'default', 6000]);
    expect(await asks('sonnet')).toEqual(['claude-sonnet-5-6', 'default', 3000]);
    // It takes no other in its place, and refuses a request that asks for one.
    expect(await asks('haiku')).toEqual(['claude-haiku-5-5', undefined, 150]);
  });
  it('is not used when it gives a grade to who was not said', async () => {
    back = () => said({ ...NOTHING, marks: [{ students: [2], value: 8 }] });
    expect(await ask('a Thessalya merece oito')).toEqual({ state: 'away' });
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
    expect(await ask('quem vai bem?', '')).toEqual({ state: 'off' });
    await school.exec('UPDATE gradebook.painel_professores SET assistente=false');
    expect(await ask('quem vai bem?')).toEqual({ state: 'off' });
    expect(out).toHaveLength(0);
    expect(await used()).toEqual([]);
  });
  it('stops at the requests of the day and at the money of the month', async () => {
    await school.exec('UPDATE gradebook.painel_professores SET pedidos_por_dia=1,gasto_por_mes=1');
    expect(await ask('quem vai bem?')).toMatchObject({ state: 'read' });
    expect(await ask('quem vai bem?')).toEqual({ state: 'day-over' });
    await school.exec('UPDATE gradebook.painel_professores SET pedidos_por_dia=9');
    await school.exec('UPDATE gradebook.assistente_uso SET custo_micros=1000000');
    expect(await ask('quem vai bem?')).toEqual({ state: 'month-over' });
    expect(out).toHaveLength(1);
    const { assistant } = await changeTeachersPanelV1(
      database(),
      YEAR,
      { operation: 'assistant', perDay: 9 },
      OFFICE,
    );
    expect(assistant).toMatchObject({ spent: 1, used: [{ oid: HELENA.id, requests: 1 }] });
  });
  it('is only for the teacher’s own class', async () => {
    offer = '999';
    await expect(ask('quem vai bem?')).rejects.toThrow('not-yours');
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
  it('is never one of two with the same name, chosen by Claude', () => {
    expect(fits('#1|#2 tirou 8', { students: [1, 2], value: 8 })).toBe(true);
    expect(fits('#1|#2 tirou 8', { students: [1], value: 8 })).toBe(false);
    expect(fits('#1|#2 tirou 8 e o resto 6', { students: [2], value: 6 })).toBe(false);
  });
});

it('takes only what the page sends, with no room for anything else of a student', () => {
  const one = { number: 1, sum: null, missing: 18, absences: null, marks: {} };
  const request = {
    id: '1',
    text: 'oi',
    max: 30,
    min: 18,
    parts: [],
    part: null,
    resources: [],
    weekday: 1,
  };
  expect(assistantRequestSchemaV1.safeParse({ ...request, students: [one] }).success).toBe(true);
  expect(
    assistantRequestSchemaV1.safeParse({ ...request, students: [{ ...one, name: 'Ana' }] }).success,
  ).toBe(false);
});
