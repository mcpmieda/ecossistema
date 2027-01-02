// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { InventedServer } from './invented-server';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  ActionV1,
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantWayV1,
  SheetPieceV1,
} from '../../shared/teachers/assistant-v1';
import type { LessonAskV1 } from '../../shared/teachers/lesson-sheet-v1';
import type { TeachersPortalChangeV1 } from '../../shared/teachers/portal-v1';
import { openSchool } from '../../src/teachers/school';

/*
 * Conversations of two to four things said, each of which is only understood by what is on the page or was said before
 * (BN-DEC-227). Somebody who had never seen the code wrote them. Claude is given all there is to know, the page does what
 * it says, and never asks anything by itself. What Claude understands of them is measured on the site.
 */
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    live: vi.fn(),
    dispose: vi.fn(),
  }),
}));
type Read = Extract<AssistantAnswerV1, { state: 'read' }>;
let script: Read[] = [];
let asked: AssistantRequestV1[] = [];
/** What was asked of whoever writes the lessons, and how many questions come of it. */
let wanted: LessonAskV1[] = [];
let questions = 0;
let sent: TeachersPortalChangeV1[] = [];
let server = new InventedServer();
const sheetWritten = ({ sheet, text }: LessonAskV1) => {
  const last = Math.max(0, ...sheet.map(({ id }) => id));
  const title = { is: 'title', text: 'O que a IA daria', of: 'activity' };
  const first = sheet.length ? [] : [{ do: 'put', id: 1, after: null, piece: title }];
  const puts = Array.from({ length: questions }, (_, at) => ({
    do: 'put',
    id: last + 2 + at,
    after: null,
    piece: {
      is: 'question',
      text: `${text} ${at + 1}`,
      options: [],
      lines: 3,
      answer: '',
      why: '',
    },
  }));
  const left = { many: 9, until: 'day', ending: false };
  const end = { do: 'end', state: 'written', isWhole: true, left, cost: 1 };
  return [...first, ...puts, { do: 'say', line: 'Confira antes de usar.' }, end]
    .map((one) => `${JSON.stringify(one)}\n`)
    .join('');
};
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  const body: unknown = JSON.parse(String(options.body));
  if (url.includes('folha=1')) {
    wanted.push(body as LessonAskV1);
    return new Response(sheetWritten(body as LessonAskV1));
  }
  if (url.includes('pedido')) asked.push(body as AssistantRequestV1);
  if (/pedido|passo/u.test(url)) return Response.json(script.shift() ?? { state: 'away' });
  const change = body as TeachersPortalChangeV1 & { id: string };
  sent.push(change);
  return Response.json(
    change.operation === 'marks'
      ? server.take(change)
      : { state: 'saved', parts: {}, booking: '7' },
  );
});

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  openSchool(invented());
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
}, 60_000);
beforeEach(() => {
  [script, asked, wanted, sent] = [[], [], [], []];
  questions = 0;
  server = new InventedServer();
  localStorage.clear();
});
afterEach(cleanup);
/** With "Grátis + IA" or "Só IA" in the Painel (BN-DEC-226). */
const open = (hash: string, way: AssistantWayV1 = 'both') => {
  const school = invented();
  openSchool({ ...school, assistant: { ...school.assistant, way } });
  history.replaceState(null, '', `#${hash}`);
  render(<Portal now={NOW} onLeave={() => undefined} />);
};
const balloon = () => document.querySelector('.ta-answer')?.textContent ?? '';
const type = async (text: string) => {
  // Over a sheet the robot is in the corner, and the field comes with a touch.
  const corner = screen.queryByLabelText('Robô: toque para escrever o pedido');
  if (corner && !screen.queryByLabelText('Peça ao portal')) await userEvent.click(corner);
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => fireEvent.submit(field.closest('form')!));
};
const rests = () =>
  vi.waitFor(async () => {
    const line = balloon();
    await act(() => new Promise((done) => setTimeout(done, 90)));
    expect([script, balloon()]).toEqual([[], line]);
    expect(line).not.toMatch(/Continuando|Vendo|Escrevendo|Lendo|Parar|instante/u);
  }, 9000);
/** Says something that only Claude can understand, who answers with these. What it was told is given. */
const say = async (text: string, ...answers: Read[]): Promise<string> => {
  const many = asked.length;
  script = [...answers];
  await type(text);
  await vi.waitFor(() => expect(asked).toHaveLength(many + 1), 4000);
  await rests();
  const { now, seen, touch, before } = asked.at(-1)!;
  const told = before.flatMap((one) => [one.asked, one.said, ...(one.ways ?? [])]);
  return [...now, ...seen, ...touch, ...told].join('\n');
};
const does = (action: AssistantActionV1, more: { ends?: boolean; line?: string } = {}) =>
  claudeSays(action, more);
const tells = (line: string) => does({ do: 'say', line });
const all = (...actions: AssistantActionV1[]): Read => ({
  ...does(actions[0]!),
  calls: actions.flatMap((action, at) =>
    does(action, { ends: at === actions.length - 1 }).calls.map((one) => ({
      ...one,
      id: `c${at}`,
    })),
  ),
});
type Written = Partial<Extract<AssistantActionV1, { do: 'lesson' }>>;
const writes = (more: Written = {}) => ({ do: 'lesson', of: '', ...more }) as const;
const PIECE: SheetPieceV1 = {
  n: 0,
  after: 0,
  is: 'question',
  text: '',
  options: [],
  lines: 0,
  answer: '',
};
const puts = (put: Partial<SheetPieceV1>[], more: Partial<ActionV1<'sheet'>> = {}) =>
  ({
    do: 'sheet',
    title: '',
    drop: [],
    ...more,
    put: put.map((one) => ({ ...PIECE, ...one })),
  }) as const;
const GRADE: ActionV1<'grade'> = {
  do: 'grade',
  class: '',
  part: 'prova',
  when: '',
  marks: [],
  rest: null,
  all: false,
  except: [],
  doubt: '',
};
const gives = (...marks: [number, number | 'NF' | 'tirar'][]): AssistantActionV1 => ({
  ...GRADE,
  marks: marks.map(([number, value]) => ({ who: `6A:${number}`, value })),
});
const ACTIVITY: ActionV1<'activity'> = {
  do: 'activity',
  classes: [],
  when: '',
  name: '',
  ideas: [],
  max: 0,
  from: '',
  to: '',
};
const one = (who: string): AssistantActionV1 => ({
  do: 'student',
  who: [who],
  when: '',
  part: '',
  of: '',
  open: true,
});
const typed = (label: string) => screen.getByLabelText<HTMLInputElement>(label).value;
/** The sheet, as it is on the page. */
const title = () => typed('Título');
const pieces = () =>
  [...document.querySelectorAll<HTMLTextAreaElement>('.ls-question textarea')]
    .filter((field) => field.getAttribute('aria-label')!.startsWith('Enunciado'))
    .map(({ value }) => value);
const changed = (all: string[], to: Record<number, string>) =>
  all.map((text, at) => to[at] ?? text);
/** A sheet with only its title. */
const begins = async (name: string, of: 'activity' | 'test' | 'plan' = 'activity') => {
  await say(`abre uma folha em branco, ${name}`, does(writes({ of, title: name, empty: true })));
  expect([title(), pieces()]).toEqual([name, []]);
};
/** And one with questions in it. */
const filled = async (name: string, many: number) => {
  questions = many;
  await say(`faz ${many} sobre pronomes`, does(writes({ of: 'activity', title: name })));
  questions = 0;
  expect(pieces()).toHaveLength(many);
};
/** "Criar prova ou atividade", in the clip: the page asks for the title, because the button was touched. */
const button = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Voz, foto ou documento' }));
  const name = 'Criar prova ou atividade';
  await userEvent.click(await screen.findByRole('menuitem', { name }));
  await vi.waitFor(() => expect(balloon()).toMatch(/Qual é o título\?/u));
};

it.each(['both', 'claude'] as const)(
  'writes in the sheet that has only a title, and asks for none again: %s',
  async (way) => {
    open('notas', way);
    await button();
    const told = await say(
      'Treino de junho',
      does(writes({ of: 'activity', title: 'Treino de junho', empty: true })),
    );
    expect(told).toContain('Você está perguntando a ele: “Qual é o título?”');
    expect([title(), wanted]).toEqual(['Treino de junho', []]);
    questions = 3;
    const text = 'Prepare uma atividade de geografia sobre vulcões para o 9 ano';
    const seen = await say(text, does(writes({ of: 'activity', classes: ['9A'] })));
    expect(seen).toContain('1. título: “Treino de junho”');
    // Even as a new one, it goes in the one that was waiting for it.
    expect(wanted).toMatchObject([{ text, sheet: [{ piece: { text: 'Treino de junho' } }] }]);
    expect([title(), pieces().length]).toEqual(['Treino de junho', 3]);
    expect(balloon()).not.toMatch(/\?/u);
  },
);
it('begins the sheet, and not the column of a grade, and leaves the card that was a mistake', async () => {
  open('hoje');
  const text = 'bora montar uma atividade sobre vulcões pro sexto ano, o nome é Os Vulcões';
  const sheet = writes({ of: 'activity', title: 'Os Vulcões', wish: text });
  questions = 3;
  // With neither how much it is worth nor its day, it is told back before any card is there.
  await say(text, does({ ...ACTIVITY, name: 'Os Vulcões' }), does(sheet));
  expect(screen.queryByRole('dialog', { name: 'Nova atividade' })).toBeNull();
  expect([title(), pieces().length]).toEqual(['Os Vulcões', 3]);
  cleanup();
  localStorage.clear();
  open('hoje');
  await say(text, does({ ...ACTIVITY, name: 'Os Vulcões', max: 2 }));
  expect(screen.getByRole('dialog', { name: 'Nova atividade' })).toBeTruthy();
  await say('a 2 ficou moleza', all({ do: 'drop' }, sheet));
  expect(screen.queryByRole('dialog', { name: 'Nova atividade' })).toBeNull();
  expect([title(), pieces().length, sent]).toEqual(['Os Vulcões', 3, []]);
});
it('takes no number of a grade that was counted by heart', async () => {
  open('notas');
  await say(
    'quanto a 5 precisa pra passar?',
    tells('Faltam 999 pontos.'),
    tells('Faltam 7 pontos.'),
  );
  expect(balloon()).toMatch(/^Faltam 7 pontos/u);
});
it('begins at once with the title of the school when none was said, and hears another after', async () => {
  open('notas');
  questions = 3;
  await say('faz uns exercícios de crase', does(writes({ of: 'activity' })));
  await vi.waitFor(() =>
    expect(title()).toMatch(/ATIVIDADE DE PORTUGUÊS DO I TRIMESTRE – 6º ANO$/u),
  );
  expect(pieces()).toHaveLength(3);
  await say('é… o título é Crase', does(puts([], { title: 'Crase' })));
  expect([title(), pieces().length]).toEqual(['Crase', 3]);
});
it('goes on with the conversation of the day once the page is read again, until whoever it is leaves', async () => {
  open('notas', 'claude');
  await say('quantos pontos vale o trimestre?', tells('Vale 30 pontos.'));
  cleanup();
  open('notas', 'claude');
  expect(await say('e o outro?', tells('Também vale 30.'))).toContain('Vale 30 pontos.');
  // Of another day, it is not told any more.
  const [name] = Object.keys(localStorage).filter((one) => one.includes('conversa'));
  const { chat } = JSON.parse(localStorage.getItem(name!)!) as { chat: unknown[] };
  expect(chat).toHaveLength(2);
  localStorage.setItem(name!, JSON.stringify({ day: 'ontem', chat }));
  cleanup();
  open('notas', 'claude');
  expect(await say('e no ano?', tells('Vale 100.'))).not.toContain('Vale 30 pontos.');
  const { signOut } = await import('../../src/teachers/session');
  await signOut();
  expect(Object.keys(localStorage).filter((one) => one.includes('conversa'))).toEqual([]);
});
it('1: the second button, then another trimester, then what goes in it', async () => {
  open('notas');
  await button();
  await type('a segunda');
  await vi.waitFor(() => expect(title()).toBe('AVALIAÇÃO DE PORTUGUÊS DO I TRIMESTRE – 6º ANO'));
  expect(asked).toEqual([]);
  await say(
    'só que é do segundo, o primeiro já fechou faz tempo',
    does(puts([], { title: 'Avaliação do II trimestre' })),
  );
  expect(title()).toBe('AVALIAÇÃO DE PORTUGUÊS DO II TRIMESTRE – 6º ANO');
  questions = 10;
  await say('isso. dez questão de vervo, metade de marcar e metade pra escrever', does(writes()));
  expect([title(), pieces().length]).toEqual([
    'AVALIAÇÃO DE PORTUGUÊS DO II TRIMESTRE – 6º ANO',
    10,
  ]);
});
it('2: a title that looks like an order, and what was asked before the text came', async () => {
  open('notas');
  await button();
  const name = 'Cria da Ladeira';
  await say(name, does(writes({ of: 'activity', title: name, empty: true })));
  expect([title(), wanted]).toEqual([name, []]);
  await say(
    'é o nome do continho que eles vão ler, faz cinco perguntas sobre ele',
    tells('Não tenho esse conto. Cola ou dita aqui.'),
  );
  questions = 5;
  const wish = 'cinco perguntas sobre o conto que está na folha';
  const told = await say(
    'é pequeno, escreve aí: o menino desceu a ladeira correndo atrás da pipa. pronto acabou',
    all(
      puts([{ is: 'text', text: 'O menino desceu a ladeira correndo atrás da pipa.' }]),
      writes({ wish }),
    ),
  );
  expect(told).toContain('faz cinco perguntas sobre ele');
  expect(wanted).toMatchObject([{ text: wish, sheet: [{}, { piece: { is: 'text' } }] }]);
  expect(pieces()).toHaveLength(5);
});
it('3: the wrong question was made harder, and it was the one below', async () => {
  open('notas');
  await filled('Pronomes', 6);
  const before = pieces();
  await say(
    'a 3 tá fácil demais, isso aí até meu sobrinho responde',
    does(puts([{ n: 4, text: 'Difícil?' }])),
  );
  expect(pieces()[2]).toBe('Difícil?');
  const told = await say(
    'eita olhei errado, era a de baixo',
    all({ do: 'undo' }, puts([{ n: 5, text: 'Mais difícil?' }])),
  );
  expect(told).toContain('Antes da última mudança havia:');
  expect(pieces()).toEqual(changed(before, { 3: 'Mais difícil?' }));
  await say('agora sim. a última também', does(puts([{ n: 7, text: 'E esta?' }])));
  expect(pieces()).toEqual(changed(before, { 3: 'Mais difícil?', 5: 'E esta?' }));
});
it('4: only lines to write on, the theme over them, and how many', async () => {
  open('notas');
  await begins('Redação');
  await say(
    'nessa não vai ter questão não, só as linha pra eles escrever',
    does(puts([{ text: 'Escreva aqui.', lines: 15 }])),
  );
  await say(
    'e em cima um tema né, sei lá, celular na escola',
    does(puts([{ after: 1, is: 'text', text: 'Celular na escola.' }])),
  );
  const told = await say('vinte e cinco tá bom', does(puts([{ n: 3, lines: 25 }])));
  expect(told).toContain('3. questão 1: “Escreva aqui.” (15 linhas para responder)');
  expect([title(), document.querySelectorAll('.ls-lines i').length]).toEqual(['Redação', 25]);
});
it('5: how much each is worth, written by each, and then the last one goes', async () => {
  open('notas');
  await filled('Prova', 8);
  await say('se a prova vale 20 fica quanto cada uma', tells('São 8: 2,5 cada.'));
  const each = pieces().map((text, at) => ({ n: at + 2, text: `${text} (2,5 pontos)` }));
  const told = await say('então escreve isso do lado', does(puts(each)));
  expect(told).toContain('São 8: 2,5 cada.');
  expect(pieces().every((text) => text.endsWith('(2,5 pontos)'))).toBe(true);
  const five = { n: 6, text: 'Produção (5 pontos)' };
  await say(
    'pensando bem vou tirar a última, e a 5 vale o dobro das outras',
    does(puts([five], { drop: [9] })),
  );
  expect([pieces().length, pieces()[4]]).toEqual([7, 'Produção (5 pontos)']);
});
it('6: “monta” and “título” are of the card that is open, and not of a sheet', async () => {
  open('notas');
  const first = { ...ACTIVITY, name: 'Produção de texto', max: 5, from: '2027-03-12' };
  await say('bota uma coluna pra produção de texto valendo 5 sexta', does(first));
  const told = await say('monta pro 8 também', does({ ...ACTIVITY, classes: ['6A', '8A'] }));
  expect(told).toMatch(/Cartão aberto na tela: .*“Produção de texto”/u);
  await say('o título tá grande, deixa só Texto', does({ ...ACTIVITY, name: 'Texto' }));
  expect(balloon()).toMatch(
    /^“Texto”, 5 pontos, sexta, 12 de março, para 6A e 8A\. Posso gravar\?/u,
  );
  await say('blz', does({ do: 'save' }));
  await vi.waitFor(() =>
    expect(sent).toMatchObject([{ operation: 'activity', name: 'Texto', also: ['2'] }]),
  );
});
it('7: who is under somebody, who was there after all, and the yes', async () => {
  open('notas');
  await type('na prova o 4 tirou 7 e meio, o 5 faltou');
  await vi.waitFor(() => expect(balloon()).toMatch(/de 7,0 para 7,5/u), 4000);
  const told = await say('o debaixo dele também', does(gives([6, 'NF'])));
  expect(told).toMatch(/Notas que esperam o sim, em Prova.*\{6A:4\} 7,5/u);
  await say('não pera, o 5 veio sim, tava lá no fundo. foi 6', does(gives([5, 6])));
  expect(sent).toEqual([]);
  await say('agora vai', does({ do: 'save' }));
  await vi.waitFor(() => expect(sent).toHaveLength(1), 4000);
  const { marks } = sent[0] as Extract<TeachersPortalChangeV1, { operation: 'marks' }>;
  const given = Object.fromEntries(marks.map(({ student, to }) => [student, to]));
  expect(given).toEqual({ 1004: 7.5, 1005: 6, 1006: 'NF' });
});
it('8: what would be is only told, and the same of somebody else', async () => {
  open('notas');
  await say(
    'a Camila passa?',
    does({ do: 'study', classes: [], who: ['6A:27'], when: '' }),
    tells('Ainda falta a prova.'),
  );
  await say('e se ela fizer 8 na prova que falta', tells('Com 8, ela passa.'));
  const told = await say('e o Breno, mesma coisa', tells('Com 8, ele também.'));
  expect(told).toContain('e se ela fizer 8 na prova que falta');
  expect([balloon(), sent]).toEqual([expect.stringMatching(/^Com 8, ele também/u), []]);
});
it('9: the same booking, of another thing, and then of another day', async () => {
  open('hoje');
  const book = { do: 'book', wish: 'projetor', day: 0, class: '8A', gives: false } as const;
  await say('projetor pro 8A na terça que vem', does({ ...book, date: '2027-03-16' }));
  const told = await say(
    'melhor a sala de vídeo que o projetor vive dando pau',
    does({ ...book, wish: 'video', date: '2027-03-16' }),
  );
  expect(told).toMatch(/Posso reservar\?” Opções, na ordem da tela: 1\) Sim, reservar/u);
  expect(balloon()).toMatch(/^Sala de vídeo para o 8A, terça/u);
  await say(
    'xi lembrei que terça eles tem prova. tem na quarta?',
    does({ ...book, wish: 'video', date: '2027-03-17' }),
  );
  expect(balloon()).toMatch(/^Sala de vídeo para o 8A, quarta/u);
  expect(sent).toEqual([]);
  await say('então faz', does({ do: 'save' }));
  await vi.waitFor(() => expect(sent).toMatchObject([{ operation: 'book', day: '2027-03-17' }]));
});
it('10: two change seats, one goes back, and who is there now', async () => {
  open('mapa');
  const seat = (...moves: ActionV1<'seat'>['moves']): AssistantActionV1 => ({
    do: 'seat',
    class: '',
    moves,
    asks: false,
  });
  const go = { line: 0, desk: 0 };
  await say(
    'põe o 4 no lugar do 9, não aguento mais esse menino no fundão',
    does(seat({ who: '6A:4', to: 'swap', of: '6A:9', ...go })),
  );
  await vi.waitFor(() => expect(sent).toHaveLength(1));
  const told = await say('hmm ela não enxerga de longe, coitada. volta ela', does({ do: 'undo' }));
  expect(told).toContain('não aguento mais esse menino no fundão');
  await vi.waitFor(() => expect(sent).toHaveLength(2));
  await say('quem foi parar lá atrás então?', tells('O número 4.'));
  expect(balloon()).toMatch(/^O número 4/u);
});
it('11: “prova” and “atividade” of the student whose card is open', async () => {
  open('notas');
  await say('deixa eu ver a ficha do 5', does(one('6A:5')));
  const told = await say('ela fez a prova?', tells('Fez: tirou 3.'));
  expect(told).toMatch(/O aluno que está na tela, no 1º trimestre: \{6A:5\}/u);
  await say('e as atividade, fez todas ou tá me devendo', tells('Fez todas.'));
  await say('o 9 é pior, abre aí pra eu ver', does(one('6A:9')));
  expect([wanted, document.querySelector('.ls')]).toEqual([[], null]);
});
it('12: the third of the list, without them, and something on paper for the others', async () => {
  open('notas');
  const below: AssistantActionV1 = {
    do: 'students',
    classes: ['6A'],
    when: '',
    of: 'missing',
    part: '',
    first: 'most',
    top: 0,
    where: [{ of: 'below', part: '', is: '=', value: 1 }],
    open: false,
  };
  await say('me mostra de novo quem ficou pra trás', does(below));
  const told = await say('abre o terceiro', does(one('6A:5')));
  expect(told).toContain('me mostra de novo quem ficou pra trás');
  await say('ah esse chegou ontem de outra escola, nem conta. volta lá e tira ele', does(below));
  questions = 2;
  const wish = 'uma folha curta de concordância';
  await say(
    'pros que sobraram monta uma coisinha de concordância, no papel mesmo, curta',
    does(writes({ of: 'activity', title: 'Concordância', wish })),
  );
  expect([title(), pieces().length, sent]).toEqual(['Concordância', 2, []]);
});
it('13: a count, what is in it, and the same of the other two', async () => {
  open('calendario');
  await say(
    'quantas aula eu ainda tenho com o 6 até fechar o trimestre',
    does({ do: 'look' }),
    tells('São 27, até 14 de maio.'),
  );
  await say('já tirou os feriado dessa conta?', tells('Já.'));
  const told = await say('e os outros dois?', tells('No 8A, 18. No 9A, 19.'));
  expect(told).toContain('São 27, até 14 de maio.');
  expect(balloon()).toMatch(/^No 8A, 18/u);
});
it('14: the title waits while something else is seen, and is then what was meant', async () => {
  open('hoje');
  await button();
  const open8 = { do: 'open', page: 'notas', class: '8A', term: 0, lens: '', day: '' } as const;
  await say('calma aí, antes me mostra como o 8A foi no simulado', does(open8));
  expect([location.hash, wanted]).toEqual(['#notas', []]);
  const name = 'I atividade do I trimestre';
  const told = await say(
    'nossa que tristeza. tá, então vai ser atividade mesmo, prova só ia piorar',
    does(writes({ of: 'activity', title: name, empty: true, classes: ['8A'] })),
  );
  expect(told).toContain('Qual é o título?');
  expect(title()).toBe('I ATIVIDADE DE PORTUGUÊS DO I TRIMESTRE – 8º ANO');
  questions = 8;
  await say('oração su bordinada, umas oito, e começa das fácil', does(writes()));
  expect([title(), pieces().length]).toEqual([
    'I ATIVIDADE DE PORTUGUÊS DO I TRIMESTRE – 8º ANO',
    8,
  ]);
});
it('15: a plan, what is in it, and a name to put there', async () => {
  open('notas');
  await begins('Plano de aula: figuras de linguagem', 'plan');
  const text =
    'são duas aulas, na primeira eu explico, na segunda eles fazem uma atividade e eu dou visto';
  await say(
    text,
    does(
      puts([
        { is: 'section', text: 'Aula 1' },
        { is: 'section', text: 'Aula 2' },
      ]),
    ),
  );
  await say(
    'a atividade é aquela de metáfora que eu já fiz, deve tá nos meus arquivos',
    tells('Achei “Metáforas do dia”. É essa?'),
  );
  await say(
    'essa. só põe o nome dela lá, não precisa copiar tudo',
    does(puts([{ is: 'text', text: 'Metáforas do dia' }])),
  );
  expect(title()).toBe('Plano de aula: figuras de linguagem');
  expect(document.querySelector('.ls')!.textContent).not.toMatch(/Questão/u);
  expect(sent).toEqual([]);
});
