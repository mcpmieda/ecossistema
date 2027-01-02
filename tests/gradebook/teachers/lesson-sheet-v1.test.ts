// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LESSON_RULES_V1 } from '../../../server/gradebook/application/teachers/lesson-sheet-rules-v1';
import {
  classGridsV1,
  syncAccountsV1,
  syncSmecelTeachersV1,
  writeOffersV1,
} from '../../../server/gradebook/application/teachers/sync-teachers-v1';
import { handleTeachersPortalRequestV1 } from '../../../server/gradebook/http/teachers-portal-routes-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import {
  withChangeV1,
  type FigureV1,
  type LessonAskV1,
  type LessonEventV1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../shared/teachers/lesson-sheet-v1';
import { TEACHERS_PORTAL_PATH_V1 } from '../../../shared/teachers/portal-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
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
const HELENA = '22222222-2222-4222-8222-000000000001';

let school: PGlite;
let offer: string;
/** What went out of the school, and what Claude writes: a text for each time it is asked. */
const out: string[] = [];
let back: (string | { text: string; end: string | null })[] = [];
let isCut = false;
const sentOf = (at = 0) => {
  const { messages, ...rest } = JSON.parse(out[at]!) as {
    model: string;
    system: string;
    stream: boolean;
    messages: { content: string }[];
  };
  return { ...rest, text: messages[0]!.content };
};
const LETTERS_AT_ONCE = 7;
/** As Claude streams: in pieces that end anywhere, or cut when the one who reads goes away. */
function streamed(text: string, end: string | null, signal?: AbortSignal | null) {
  const encoder = new TextEncoder();
  const event = (type: string, more: object) =>
    encoder.encode(`event: ${type}\ndata: ${JSON.stringify({ type, ...more })}\n\n`);
  const body = new ReadableStream<Uint8Array>({
    start(control) {
      control.enqueue(
        event('message_start', {
          message: {
            id: 'msg_1',
            type: 'message',
            role: 'assistant',
            model: 'claude-sonnet-5-6',
            content: [],
            stop_reason: null,
            stop_sequence: null,
            usage: { input_tokens: 1000, output_tokens: 1 },
          },
        }),
      );
      control.enqueue(
        event('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }),
      );
      for (let at = 0; at < text.length; at += LETTERS_AT_ONCE)
        control.enqueue(
          event('content_block_delta', {
            index: 0,
            delta: { type: 'text_delta', text: text.slice(at, at + LETTERS_AT_ONCE) },
          }),
        );
      if (end === null) {
        signal?.addEventListener('abort', () =>
          control.error(new DOMException('gone', 'AbortError')),
        );
        // What was sent before it is read first.
        if (isCut) setTimeout(() => control.error(new TypeError('network')), 30);
        return;
      }
      control.enqueue(event('content_block_stop', { index: 0 }));
      control.enqueue(
        event('message_delta', {
          delta: { stop_reason: end, stop_sequence: null },
          usage: { output_tokens: 300 },
        }),
      );
      control.enqueue(event('message_stop', {}));
      control.close();
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
}

const ASK: LessonAskV1 = {
  text: 'uma atividade de fração, duas questões',
  isSpoken: false,
  about: null,
  sheet: [],
  before: [],
};
/** The answer, and what goes on after it began. */
async function begin(more: Partial<LessonAskV1> = {}, key = 'chave-inventada') {
  const cookie = await adminSessionCookieV1({
    oid: HELENA,
    name: 'Helena Duarte',
    roles: ['PROFESSOR'],
  });
  const env = {
    ...testEnv,
    ANTHROPIC_API_KEY: key || undefined,
    GRADEBOOK_DATABASE: gradebookDatabaseV1(school),
  } as never;
  const works: Promise<void>[] = [];
  const response = (await handleTeachersPortalRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}${TEACHERS_PORTAL_PATH_V1}?folha=1`, {
      method: 'POST',
      headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...ASK, ...more }),
    }),
    env,
    (work) => void works.push(work(env)),
  ))!;
  return { response, works };
}
async function ask(more: Partial<LessonAskV1> = {}, key?: string) {
  const { response } = await begin(more, key);
  expect(response.headers.get('Content-Type')).toBe('application/x-ndjson; charset=utf-8');
  const events = (await response.text())
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as LessonEventV1);
  let sheet: LessonSheetV1 = more.sheet ?? [];
  for (const event of events)
    if (event.do === 'put' || event.do === 'drop') sheet = withChangeV1(sheet, event);
  return {
    events,
    sheet,
    texts: sheet.map(({ piece }) => piece.text),
    said: events.flatMap((event) => (event.do === 'say' ? event.line : [])),
    end: events.at(-1) as Extract<LessonEventV1, { do: 'end' }>,
  };
}
const paid = async () =>
  (
    await school.query<{ pedidos: number; cost: number }>(
      'SELECT pedidos,custo_micros::int AS cost FROM gradebook.assistente_uso',
    )
  ).rows;

const lines = (...all: object[]) => all.map((one) => JSON.stringify(one)).join('\n');
const TITLE = { t: 'titulo', x: 'Frações na cozinha', de: 'atividade', questoes: 2 };
const OPEN = {
  t: 'questao',
  x: 'Quanto é metade de 3/4?',
  op: [],
  linhas: 3,
  r: '3/8',
  por: '3/4 ÷ 2.',
};
const CHOICE = {
  t: 'questao',
  x: 'Qual é a maior?',
  op: ['1/2', '1/3', '1/4', '1/5'],
  linhas: 0,
  r: 'A)',
  por: 'Menos partes, parte maior.',
};
const SAID = { t: 'fala', x: 'Confira as contas.' };
const question = (text: string, more: object = {}): LessonPieceV1 => ({
  is: 'question',
  text,
  options: [],
  lines: 2,
  answer: 'sim',
  why: '',
  ...more,
});
/** The title, a word to the student and three questions. */
const SHEET: LessonSheetV1 = [
  { id: 1, piece: { is: 'title', text: 'Prova', of: 'test' } },
  { id: 2, piece: { is: 'text', text: 'Leia com calma.' } },
  { id: 5, piece: question('Um?') },
  { id: 4, piece: question('Dois?') },
  { id: 9, piece: question('Três?') },
];

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await seedStudentV1(school, 1, { [YEAR]: null });
  await seedStudentV1(school, 2, { [YEAR]: null });
  await seedFormerStudentsV1(school, ['IRACEMA PRADO LEAL']);
  await seedGridV1(school, YEAR, [['MATEMÁTICA', { sourceId: '101', name: 'HELENA DUARTE' }]]);
  await gradebookDatabaseV1(school).transaction(async (tx) => {
    await lockResetWriterV1(tx, YEAR);
    await syncAccountsV1(tx, [{ id: HELENA, name: 'Helena Duarte', email: null }]);
    await syncSmecelTeachersV1(tx, await classGridsV1(tx, YEAR));
    await writeOffersV1(tx, YEAR);
  });
  await school.exec(`UPDATE gradebook.aluno SET nome='PEDRO MOURA VARGAS' WHERE id=${YEAR}0001;
    UPDATE gradebook.aluno SET nome='CECILIA DE LIMA REIS' WHERE id=${YEAR}0002;
    UPDATE gradebook.professor_conta SET acesso=true;
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true,assistente_modelo='sonnet'`);
  offer = String(
    (await school.query<{ id: number }>(`SELECT id FROM gradebook.oferta WHERE ano=${YEAR}`))
      .rows[0]!.id,
  );
  vi.stubGlobal('fetch', async (_: unknown, options: RequestInit) => {
    out.push(String(options.body));
    const next = back.shift() ?? '';
    return typeof next === 'string'
      ? streamed(next, 'end_turn')
      : streamed(next.text, next.end, options.signal);
  });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}, 60_000);
beforeEach(async () => {
  out.length = 0;
  back = [];
  isCut = false;
  await school.exec('DELETE FROM gradebook.assistente_uso');
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await school.close();
});

describe('a sheet that is written', () => {
  it('comes piece by piece, with the answers apart, and is one request of the day and what it cost', async () => {
    back = [lines(TITLE, { t: 'texto', x: 'Use o caderno.' }, CHOICE, OPEN, SAID)];
    const { sheet, said, end } = await ask({ about: offer });
    expect(sheet).toEqual([
      { id: 1, piece: { is: 'title', text: 'Frações na cozinha', of: 'activity' } },
      { id: 2, piece: { is: 'text', text: 'Use o caderno.' } },
      {
        id: 3,
        piece: question('Qual é a maior?', {
          options: ['1/2', '1/3', '1/4', '1/5'],
          lines: 0,
          answer: 'a',
          why: 'Menos partes, parte maior.',
        }),
      },
      {
        id: 4,
        piece: question('Quanto é metade de 3/4?', { lines: 3, answer: '3/8', why: '3/4 ÷ 2.' }),
      },
    ]);
    expect(said).toEqual(['Confira as contas.']);
    // 1000 × 2 + 300 × 10.
    expect(end).toEqual({
      do: 'end',
      state: 'written',
      isWhole: true,
      left: { many: 29, until: 'day', ending: false },
      cost: 5000,
    });
    expect(await paid()).toEqual([{ pedidos: 1, cost: 5000 }]);
    const { model, system, stream, text } = sentOf();
    expect({ model, stream }).toEqual({ model: 'claude-sonnet-5-6', stream: true });
    expect(system).toBe(LESSON_RULES_V1);
    expect(text).toBe(
      'Turma na tela: 6º ano, MATEMÁTICA.\n\nPedido do professor:\numa atividade de fração, duas questões',
    );
  });
  it('without a class in sight is told what the teacher gives', async () => {
    back = [lines({ ...TITLE, questoes: 0 })];
    await ask();
    expect(sentOf().text).toContain('Nenhuma turma na tela. O professor dá: 6º ano, MATEMÁTICA.');
  });
  it('asks once more only for what came out of its form or did not come, and shows none of that', async () => {
    const wrong = { ...CHOICE, x: 'Qual é a menor?', r: 'e' };
    back = [
      lines(TITLE, wrong, OPEN, SAID),
      lines({ ...CHOICE, x: 'Qual é a menor?', r: 'd', depois: 1 }, { t: 'fala', x: 'De novo.' }),
    ];
    const { texts, said, end } = await ask();
    expect(texts).toEqual(['Frações na cozinha', 'Qual é a menor?', 'Quanto é metade de 3/4?']);
    expect(said).toEqual(['Confira as contas.']);
    expect(end).toMatchObject({ state: 'written', isWhole: true, cost: 10_000 });
    expect(await paid()).toEqual([{ pedidos: 1, cost: 10_000 }]);
    const { text } = sentOf(1);
    expect(text).toContain(`fora do formato:\n${JSON.stringify(wrong)}`);
    expect(text).toContain('São 2 questões, e a folha tem 1.');
    expect(text).toContain('2. (questão 1) {"t":"questao","x":"Quanto é metade de 3/4?"');
  });
  it.each([
    ['three choices', { ...CHOICE, op: ['1', '2', '3'] }],
    ['two that are the same', { ...CHOICE, op: ['1', '2', '3', '3'] }],
    ['a right one that there is not', { ...CHOICE, r: '' }],
    ['a name that nobody has', { ...OPEN, x: 'Quanto {P7} gastou?' }],
  ])('does not show a question with %s, and says that a part is missing', async (_, wrong) => {
    back = [lines({ ...TITLE, questoes: 1 }, wrong), lines(wrong)];
    const { texts, end } = await ask();
    expect(texts).toEqual(['Frações na cozinha']);
    expect(end).toMatchObject({ state: 'written', isWhole: false });
    expect(out).toHaveLength(2);
  });
  it('goes on from where it was cut off', async () => {
    const all = lines(TITLE, CHOICE, OPEN);
    back = [{ text: all.slice(0, -20), end: 'max_tokens' }, lines({ ...OPEN, depois: 2 })];
    const { texts, end } = await ask();
    expect(texts).toEqual(['Frações na cozinha', 'Qual é a maior?', 'Quanto é metade de 3/4?']);
    expect(end).toMatchObject({ isWhole: true });
  });
  it('says only why, when it is not to be written', async () => {
    back = [lines({ t: 'fala', x: 'Recado é com a secretaria.' })];
    expect(await ask({ text: 'escreve um bilhete pra mãe do Pedro' })).toMatchObject({
      sheet: [],
      said: ['Recado é com a secretaria.'],
      end: { state: 'written', isWhole: true },
    });
    back = [{ text: '', end: 'refusal' }];
    expect(await ask()).toMatchObject({ sheet: [], said: [], end: { state: 'away' } });
  });
});

describe('a sheet that is changed', () => {
  it('changes, takes out and adds by the place of each piece, and keeps the number of its own', async () => {
    back = [
      lines(
        { ...OPEN, n: 4, x: 'Dois, mais fácil?' },
        { t: 'fora', n: 5 },
        { ...OPEN, depois: 3, x: 'Depois do um?' },
        { ...OPEN, depois: 3, x: 'E mais esta?' },
        { t: 'titulo', x: 'Prova de frações', n: 1 },
        { t: 'item', x: 'No fim.' },
      ),
    ];
    const { sheet, end } = await ask({ text: 'a dois mais fácil e tira a três', sheet: SHEET });
    expect(sheet.map(({ id, piece }) => [id, piece.text])).toEqual([
      [1, 'Prova de frações'],
      [2, 'Leia com calma.'],
      [5, 'Um?'],
      [10, 'Depois do um?'],
      [11, 'E mais esta?'],
      [4, 'Dois, mais fácil?'],
      [12, 'No fim.'],
    ]);
    expect(sheet[0]!.piece).toMatchObject({ of: 'test' });
    expect(end).toMatchObject({ isWhole: true });
    expect(sentOf().text).toContain(
      'A folha que está na tela:\n1. {"t":"titulo","x":"Prova"}\n2. {"t":"texto","x":"Leia com calma."}\n3. (questão 1) {"t":"questao","x":"Um?","op":[],"linhas":2,"r":"sim","por":""}\n4. (questão 2)',
    );
  });
  it('has what it is worth, and keeps it in a question that is another one', async () => {
    back = [lines({ ...TITLE, questoes: 1, vale: 5 }, { ...OPEN, vale: 5 })];
    const worthIn = (sheet: LessonSheetV1) =>
      sheet.map(({ piece }) => ('worth' in piece ? piece.worth : undefined));
    const { sheet } = await ask({ text: 'uma questão valendo 5' });
    expect(worthIn(sheet)).toEqual([5, 5]);
    back = [lines({ ...OPEN, n: 2, x: 'Outra?', vale: 0 })];
    const next = await ask({ text: 'troca por outra', sheet });
    expect(sentOf(1).text).toMatch(/"x":"Frações na cozinha","vale":5\}[^]*"vale":5\}/u);
    expect([next.texts[1], ...worthIn(next.sheet)]).toEqual(['Outra?', 5, 5]);
  });
  it('is told what a figure shows and where it is, and only takes it out', async () => {
    const figure: LessonPieceV1 = {
      is: 'figure',
      text: 'Figura 1',
      alt: 'Uma pizza em oito pedaços',
      mark: 'ab'.repeat(16),
      tall: 1,
      wide: 6,
      at: 'in',
    };
    const sheet = [...SHEET.slice(0, 3), { id: 20, piece: figure }, ...SHEET.slice(3)];
    // Over it, a line of text has no place: it is asked for again.
    back = [lines({ t: 'texto', x: 'Por cima.', n: 4 }), lines({ t: 'fora', n: 4 })];
    const { sheet: after } = await ask({ sheet });
    expect(sentOf().text).toContain(
      '4. {"t":"figura","x":"Figura 1","mostra":"Uma pizza em oito pedaços","onde":"dentro da questão 1"}\n5. (questão 2)',
    );
    expect(out.join('')).not.toContain('ababab');
    expect(after.map(({ id }) => id)).toEqual(SHEET.map(({ id }) => id));
    // With its question, it goes too.
    back = [lines({ t: 'fora', n: 3 })];
    const gone = await ask({ sheet });
    expect(gone.sheet.map(({ id }) => id)).toEqual(
      [...SHEET.slice(0, 2), ...SHEET.slice(3)].map(({ id }) => id),
    );
    const broken = { ...figure, mark: '../segredo' };
    expect((await begin({ sheet: [{ id: 1, piece: broken }] })).response.status).toBe(400);
  });
  it('asks for a figure by what to look for, beside the piece it was written after', async () => {
    const figure = (busca: string, more: object = {}) => ({ t: 'figura', busca, ...more });
    back = [
      lines(
        { ...TITLE, questoes: 1 },
        { t: 'texto', x: 'Leia.' },
        figure('rio'),
        OPEN,
        figure('mar'),
      ),
    ];
    const finds = (events: LessonEventV1[]) =>
      events.flatMap((one) => (one.do === 'find' ? [[one.text, one.beside, one.at]] : []));
    const { events, sheet, end } = await ask({ text: 'com duas figuras' });
    expect(finds(events)).toEqual([
      ['rio', sheet[1]!.id, undefined],
      ['mar', sheet[2]!.id, 'in'],
    ]);
    expect([sheet.length, end]).toMatchObject([3, { isWhole: true }]);
    back = [lines(figure('pizza', { depois: 3 }))];
    expect(finds((await ask({ sheet: SHEET })).events)).toEqual([['pizza', SHEET[2]!.id, 'in']]);
    // What is drawn is as it was described, and one that says nothing is asked for again.
    back = [lines({ t: 'figura', desenho: 'um cubo' }, { t: 'figura' }), lines(figure('cubo'))];
    const drawn = (await ask({ sheet: SHEET })).events.flatMap((one) =>
      one.do === 'find' ? [[one.text, one.isDrawn]] : [],
    );
    expect(drawn).toEqual([
      ['um cubo', true],
      ['cubo', false],
    ]);
  });
  it('has a chart and a map for the teacher to look at, and knows the numbers that are in them', async () => {
    const rows = [
      { name: 'Janeiro', value: 20 },
      { name: 'Março', value: 15 },
    ];
    const chart = { t: 'figura', grafico: { kind: 'bars', rows } };
    const map = { t: 'figura', mapa: { of: 'brasil', names: 'numbers' } };
    // One that cannot be drawn is asked for again.
    const none = { ...chart, grafico: { kind: 'pie', rows: [{ name: 'Só', value: 1 }] } };
    back = [lines(chart, map, none), lines({ t: 'figura', mapa: { of: 'africa' } })];
    const { events } = await ask({ sheet: SHEET });
    const made = events.flatMap((one) => (one.do === 'find' ? [one.made] : []));
    const brasil = { is: 'map', of: 'brasil', names: 'numbers', paint: [], cities: false };
    expect(made).toMatchObject([
      { is: 'chart', title: '', rows, hasValues: true },
      brasil,
      { of: 'africa' },
    ]);
    const figure = (id: number, more: Partial<FigureV1>): LessonSheetV1[number] => ({
      id,
      piece: {
        is: 'figure',
        text: '',
        alt: 'Mapa',
        mark: 'ab'.repeat(16),
        tall: 1,
        wide: 6,
        ...more,
      },
    });
    const own = { is: 'chart', kind: 'bars', title: 'Chuva', unit: 'mm', rows } as const;
    back = [lines({ t: 'texto', x: 'Leia.', n: 2 })];
    await ask({
      sheet: [
        ...SHEET,
        figure(20, { made: { ...own, hasValues: false }, alt: 'Gráfico: Janeiro; Março' }),
        figure(21, { made: made[1], key: '1 Roraima' }),
      ],
    });
    expect(sentOf().text).toContain('“Chuva” (mm): Janeiro 20; Março 15');
    expect(sentOf().text).toContain('Mapa (os números são: 1 Roraima)');
  });
  it('asks again for what is of no piece', async () => {
    back = [lines({ t: 'fora', n: 8 }), lines({ t: 'fora', n: 5 })];
    const { texts } = await ask({ sheet: SHEET });
    expect(texts).toEqual(['Prova', 'Leia com calma.', 'Um?', 'Dois?']);
  });
  it('never takes out the title, whatever was understood', async () => {
    back = [lines({ t: 'fora', n: 1 }, { t: 'fora', n: 5 })];
    const { texts } = await ask({ text: 'apaga essa opção', sheet: SHEET });
    expect(texts).toEqual(['Prova', 'Leia com calma.', 'Um?', 'Dois?']);
  });
});

describe('the names', () => {
  it('of the students stay in the school, and come back as they were written', async () => {
    back = [lines({ ...OPEN, n: 1, x: 'Quantas maçãs {P2} tem?' })];
    const sheet: LessonSheetV1 = [{ id: 1, piece: question('Pedro tem 3 maçãs.\nPedro come 1?') }];
    const { texts } = await ask({
      text: 'o Pedro e a Cecília de Lima não entendem, muda a do Pedro. E a Iracema Prado também. Meu e-mail é a@b.com',
      sheet,
    });
    expect(texts).toEqual(['Quantas maçãs Pedro tem?']);
    expect(out[0]).not.toMatch(/pedro|cec[ií]lia|lima|iracema|prado|a@b|helena/iu);
    expect(sentOf().text).toContain(
      'o {P2} e a {P3} não entendem, muda a do {P2}. E a {P4} também. Meu e-mail é {P1}',
    );
  });
  it('of what was said before stay in the school too, and it goes with the request', async () => {
    back = [lines({ ...OPEN, n: 1, x: 'Um?' })];
    await ask({
      text: 'pode ser parecido com a segunda',
      before: [
        { asked: 'uma prova como a do Pedro', said: 'Qual é o título? Opções: 1) A; 2) B.' },
      ],
    });
    expect(sentOf().text).toContain(
      'A conversa até aqui:\nProfessor: uma prova como a do {P1}\nVocê: Qual é o título? Opções: 1) A; 2) B.\n\nPedido do professor:\npode ser parecido com a segunda',
    );
  });
  it.each([
    'Plano de aula da era Vargas',
    'a independência e Dom Pedro I',
    'questões sobre Pedro Álvares Cabral',
    'um texto como os de Cecília Meireles',
    'o lugar onde fica São Pedro do Sul',
    'a Iracema, do romance',
  ])('of who the lesson is about are told to Claude: %s', async (text) => {
    back = [lines(TITLE)];
    await ask({ text });
    expect(sentOf().text).toContain(text);
  });
});

describe('when it does not come', () => {
  it('says so without the key, with the robot off and with the day over, and asks nothing', async () => {
    expect((await ask({}, '')).end).toEqual({ do: 'end', state: 'off' });
    await school.exec('UPDATE gradebook.painel_professores SET assistente=false');
    expect((await ask()).end).toEqual({ do: 'end', state: 'off' });
    await school.exec('UPDATE gradebook.painel_professores SET assistente=true,pedidos_por_dia=1');
    back = [lines(TITLE, CHOICE, OPEN)];
    await ask();
    expect((await ask()).end).toEqual({
      do: 'end',
      state: 'over',
      left: { many: 0, until: 'day', ending: true },
    });
    await school.exec('UPDATE gradebook.painel_professores SET pedidos_por_dia=30');
    expect(out).toHaveLength(1);
  });
  it('keeps what came before the network went, and pays for it', async () => {
    isCut = true;
    const text = `${lines(TITLE, CHOICE)}\n`;
    back = [{ text, end: null }];
    const { texts, end } = await ask();
    expect(texts).toEqual(['Frações na cozinha', 'Qual é a maior?']);
    const cost = 2000 + Math.ceil(text.length / 3) * 10;
    expect(end).toMatchObject({ state: 'away', isWhole: false, cost });
    expect(await paid()).toEqual([{ pedidos: 1, cost }]);
  });
  it('stops and pays for what was written when the page goes away', async () => {
    const text = `${lines(TITLE, CHOICE)}\n`;
    back = [{ text, end: null }];
    const { response, works } = await begin();
    const reader = response.body!.getReader();
    await reader.read();
    await reader.cancel();
    await Promise.all(works);
    const [{ cost } = { cost: 0 }] = await paid();
    expect(cost).toBeGreaterThan(2000);
    expect(out).toHaveLength(1);
  });
  it('takes no sheet out of its form', async () => {
    for (const more of [
      { text: '' },
      { sheet: [SHEET[0]!, SHEET[0]!] },
      { sheet: [{ id: 1, piece: question('Qual?', { options: ['1', '2', '3', '4'] }) }] },
      { about: 'x' },
      { before: [{ asked: '', said: 'Oi.' }] },
    ])
      expect((await begin(more)).response.status).toBe(400);
    expect(out).toEqual([]);
  });
});
