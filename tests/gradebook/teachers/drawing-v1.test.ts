// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawingReaderV1 } from '../../../server/gradebook/application/teachers/drawing-shapes-v1';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import type { DrawAskV1, DrawingV1, DrawnV1 } from '../../../shared/teachers/drawing-v1';
import { TEACHERS_PORTAL_PATH_V1 } from '../../../shared/teachers/portal-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedFormerStudentsV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const line = {
  is: 'line',
  at: [
    [0, 0],
    [10, 10],
  ],
} as const;
const text = (words: string) => ({ is: 'text', x: 5, y: 5, text: words }) as const;
const THERE: DrawingV1 = { w: 1000, h: 500, shapes: [line, text('base'), text('altura')] };
const read = (there: DrawingV1 | null, ...lines: (object | string)[]) => {
  const reader = drawingReaderV1(there);
  for (const one of lines) reader.onLine(typeof one === 'string' ? one : JSON.stringify(one));
  return reader;
};

describe('a drawing as it is described', () => {
  it('is only of the shapes there are, and a shape out of its form is left out', () => {
    const reader = read(
      null,
      'Aqui está:',
      { is: 'paper', w: 1000, h: 400 },
      line,
      { is: 'svg', body: '<script>' },
      { is: 'line', at: [[0, 0]] },
      { is: 'rect', x: 0, y: 0, w: 1e9, h: 1 },
      { is: 'oval', x: 1, y: 1, rx: 5, ry: 5, fill: 'url(#a)', onclick: 'x' },
      { ...text('<img src=x>'), href: 'https://a.example' },
      '{"is":"line","at":',
      { is: 'end', alt: 'Um traço.', line: 'Confira.' },
    );
    expect(reader.drawing()).toEqual({
      w: 1000,
      h: 400,
      shapes: [
        line,
        // Another colour is not why a shape is missing.
        { is: 'oval', x: 1, y: 1, rx: 5, ry: 5, fill: 'light-grey' },
        // It is only words: the page writes them with a pen.
        text('<img src=x>'),
      ],
    });
    expect([reader.lost(), reader.end().alt]).toEqual([4, 'Um traço.']);
  });
  it('is changed by the number of each shape, in its place in the pile', () => {
    const reader = read(
      THERE,
      { n: 2, ...text('base 6 cm') },
      { n: 3, is: 'out' },
      { after: 1, ...text('por cima do traço') },
      text('por cima de tudo'),
      { n: 9, is: 'out' },
      { n: 8, ...line },
    );
    expect(reader.drawing().shapes).toEqual([
      line,
      text('por cima do traço'),
      text('base 6 cm'),
      text('por cima de tudo'),
    ]);
    expect([reader.drawing().h, reader.lost()]).toEqual([500, 2]);
  });
});

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = '22222222-2222-4222-8222-000000000001';
let school: PGlite;
let out: { system: string; text: string }[] = [];
let back = '';
let stops = 'end_turn';
const said = (...lines: object[]) => lines.map((one) => JSON.stringify(one)).join('\n');
function streamed() {
  const event = (type: string, more: object) =>
    `event: ${type}\ndata: ${JSON.stringify({ type, ...more })}\n\n`;
  const message = {
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-5-6',
    content: [],
    stop_reason: null,
    stop_sequence: null,
    usage: { input_tokens: 2000, output_tokens: 1 },
  };
  const body = [
    event('message_start', { message }),
    event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }),
    event('content_block_delta', { index: 0, delta: { type: 'text_delta', text: back } }),
    event('content_block_stop', { index: 0 }),
    event('message_delta', {
      delta: { stop_reason: stops, stop_sequence: null },
      usage: { output_tokens: 600 },
    }),
    event('message_stop', {}),
  ].join('');
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
}
const ASK: DrawAskV1 = {
  text: 'um triângulo',
  isSpoken: false,
  about: null,
  beside: '',
  drawing: null,
};
async function asks(more: object = {}, key = 'chave-inventada') {
  const cookie = await adminSessionCookieV1({
    oid: HELENA,
    name: 'Helena Duarte',
    roles: ['PROFESSOR'],
  });
  const response = await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${TEACHERS_PORTAL_PATH_V1}?desenho=1`, {
      method: 'POST',
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...ASK, ...more }),
    }),
    {
      ...testEnv,
      ANTHROPIC_API_KEY: key || undefined,
      GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
    } as never,
  );
  return { status: response!.status, drawn: (await response!.json()) as DrawnV1 };
}
describe('asking for one', () => {
  beforeAll(async () => {
    school = await schoolDatabaseV1();
    await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
    await seedFormerStudentsV1(school, ['Tarcila Quaresma']);
    await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,acesso) VALUES ('${HELENA}','Helena Duarte',true);
      UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true,assistente_modelo='sonnet'`);
    vi.stubGlobal('fetch', async (_: unknown, { body }: RequestInit) => {
      const { system, messages } = JSON.parse(String(body)) as {
        system: string;
        messages: { content: string }[];
      };
      out.push({ system, text: messages[0]!.content });
      return streamed();
    });
  });
  beforeEach(async () => {
    [out, back, stops] = [[], '', 'end_turn'];
    await school.exec('DELETE FROM gradebook.assistente_uso');
  });
  afterAll(async () => {
    vi.unstubAllGlobals();
    await school.close();
  });
  it('draws it for the question, with no name of a student, and is one request of the day and what it cost', async () => {
    back = said(line, text('{P1}'), { is: 'end', alt: 'Um traço.', line: 'Confira.' });
    const beside = 'Quanto mede a base?';
    const { drawn } = await asks({ text: 'a pipa da Tarcila Quaresma', beside });
    expect(drawn).toEqual({
      state: 'drawn',
      drawing: { w: 1000, h: 600, shapes: [line, text('Tarcila Quaresma')] },
      alt: 'Um traço.',
      line: 'Confira.',
      cost: 2000 * 2 + 600 * 10,
    });
    expect(out[0]!.text).toContain(`A questão em que o desenho entra:\n${beside}`);
    expect(out[0]!.text).toContain('Pedido do professor:\na pipa da {P1}');
    expect(out[0]!.system).toMatch(/^Você desenha/u);
    const { rows } = await school.query(
      'SELECT pedidos,custo_micros::int AS cost FROM gradebook.assistente_uso',
    );
    expect(rows).toEqual([{ pedidos: 1, cost: 10_000 }]);
  });
  it('changes the one that is there, which it sees by the number of each shape', async () => {
    back = said({ n: 2, is: 'out' }, { is: 'end', alt: 'Sem a base.', line: 'Tirei.' });
    const { drawn } = await asks({ text: 'tira a base', drawing: THERE });
    expect(out[0]!.text).toContain(
      '{"is":"paper","w":1000,"h":500}\n1. {"is":"line","at":[[0,0],[10,10]]}\n2. {"is":"text"',
    );
    expect(drawn).toMatchObject({ drawing: { h: 500, shapes: [line, text('altura')] } });
  });
  it('says when it is better with a photo, and gives no half of a drawing', async () => {
    back = said({ is: 'photo', find: 'Zumbi dos Palmares', line: 'É melhor com uma figura.' });
    expect((await asks()).drawn).toMatchObject({ state: 'photo', find: 'Zumbi dos Palmares' });
    [back, stops] = [said(line), 'max_tokens'];
    expect((await asks()).drawn).toEqual({ state: 'away' });
    [back, stops] = ['Não sei desenhar isso.', 'end_turn'];
    expect((await asks()).drawn).toEqual({ state: 'away' });
    expect((await asks({}, '')).drawn).toEqual({ state: 'off' });
  });
  it('takes no drawing out of its form', async () => {
    for (const more of [
      { text: '' },
      { drawing: { w: 1000, h: 500, shapes: [{ is: 'svg' }] } },
      { drawing: { w: 1e6, h: 500, shapes: [] } },
      { drawing: { w: 1000, h: 500, shapes: Array.from({ length: 161 }, () => line) } },
    ])
      expect((await asks(more)).status).toBe(400);
    expect(out).toEqual([]);
  });
});
