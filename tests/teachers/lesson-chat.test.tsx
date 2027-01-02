// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { NOW } from './invented-school';
import { claudeSays, inventedHand } from './invented-claude';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ActionV1,
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
  SheetPieceV1,
} from '../../shared/teachers/assistant-v1';
import type { DrawAskV1, DrawnV1 } from '../../shared/teachers/drawing-v1';
import type { LessonAskV1 } from '../../shared/teachers/lesson-sheet-v1';
import { lendHand } from '../../src/teachers/cloud/robot/hand';
import { useAssistant } from '../../src/teachers/home/assistant';
import { useLesson } from '../../src/teachers/home/lesson/use-lesson';
import { useNotebook } from '../../src/teachers/home/notebook';
import { classTerm, SCHOOL } from '../../src/teachers/school';
import { subjectName } from '../../src/teachers/subjects';
import { jpeg } from '../support/jpeg-v1';
import { NUVEM } from '../support/nuvem-v1';

vi.mock('../../src/teachers/cloud/cloud-server', async (original) =>
  (await import('../support/nuvem-v1')).NUVEM.instead(original as never),
);
/** The browser of the test draws no picture. */
vi.mock('../../src/teachers/cloud/robot/light', () => ({
  openPicture: async () => ({ draw: async () => jpeg(800, 400), close: () => undefined }),
}));
vi.mock('../../src/teachers/home/lesson/drawing', () => ({
  drawnOn: (canvas: HTMLCanvasElement) => {
    canvas.toDataURL = () =>
      `data:image/jpeg;base64,${Buffer.from(jpeg(1600, 800)).toString('base64')}`;
  },
}));
const blank = new Uint8Array(readFileSync('src/teachers/cloud/assets/novo.docx'));

const [group] = SCHOOL.classes as [(typeof SCHOOL.classes)[number]];
const termOf = (id: string) =>
  classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
/** How many questions come, each with room to write. */
let questions = 0;
/** With it there is a file of answers too. */
let expected = '';
/** What Claude takes the words that the page does not know for, and what it was told of the page. */
let meant: AssistantActionV1;
type Written = ActionV1<'lesson'>;
const writes = (more: Partial<Written> = {}): Written => ({ do: 'lesson', of: '', ...more });
const TEST = writes({ of: 'test', title: 'Avaliação do I trimestre' });
const ACTIVITY = writes({ of: 'activity', title: 'I atividade do primeiro trimestre' });
/** What it writes there by itself, as it was dictated. */
const dictated = (
  put: Partial<SheetPieceV1>[],
  more: Partial<ActionV1<'sheet'>> = {},
): ActionV1<'sheet'> => ({
  do: 'sheet',
  title: '',
  drop: [],
  ...more,
  put: put.map((one) => ({
    n: 0,
    after: 0,
    is: 'question',
    text: '',
    options: [],
    lines: 0,
    answer: '',
    ...one,
  })),
});
let told: AssistantRequestV1[] = [];
/** What it says next, each time that it hears what came of the step before, and what it heard. */
let after: AssistantAnswerV1[] = [];
let went: AssistantStepV1[] = [];
/** What was asked to be written, and to be drawn, with what comes of it. */
let asked: LessonAskV1[] = [];
let drew: DrawAskV1[] = [];
let drawn: DrawnV1 = { state: 'away' };
beforeEach(() => {
  localStorage.clear();
  location.hash = '#notas';
  asked = [];
  questions = 0;
  expected = '';
  told = [];
  went = [];
  after = [];
  meant = writes();
  NUVEM.clear();
  vi.stubGlobal('Blob', NodeBlob);
  vi.stubGlobal('fetch', async (address: string, options?: RequestInit) => {
    if (address.includes('novo')) return new Response(blank);
    if (address.includes('pedido=1')) {
      told.push(JSON.parse(String(options!.body)) as AssistantRequestV1);
      return Response.json(claudeSays(meant, { cost: 1000 }));
    }
    if (address.includes('passo=1')) {
      went.push(JSON.parse(String(options!.body)) as AssistantStepV1);
      return Response.json(after.shift() ?? { state: 'away' });
    }
    if (address.includes('desenho=1')) {
      drew.push(JSON.parse(String(options!.body)) as DrawAskV1);
      return Response.json(drawn);
    }
    // What else is told to the school.
    if (!address.includes('folha=1')) return Response.json({});
    const wanted = JSON.parse(String(options!.body)) as LessonAskV1;
    asked.push(wanted);
    const of = wanted.text.includes('atividade') ? 'activity' : 'test';
    const title = { is: 'title', text: 'O nome que a IA deu', of };
    const lines = [
      ...(wanted.sheet.length ? [] : [{ do: 'put', id: 1, after: null, piece: title }]),
      ...Array.from({ length: questions }, (_, at) => ({
        do: 'put',
        id: at + 2,
        after: null,
        piece: {
          is: 'question',
          text: 'Explique com as suas palavras.',
          options: [],
          lines: 4,
          answer: expected,
          why: '',
        },
      })),
      { do: 'say', line: 'Confira as contas.' },
      {
        do: 'end',
        state: 'written',
        isWhole: true,
        left: { many: 9, until: 'day', ending: false },
        cost: 5000,
      },
    ];
    return new Response(lines.map((line) => `${JSON.stringify(line)}\n`).join(''));
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function robot(page = 'notas') {
  const { result, unmount } = renderHook(() => {
    const lesson = useLesson();
    const assistant = useAssistant({
      grades: Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, [...students]])),
      termOf,
      isYear: false,
      part: undefined,
      page,
      now: NOW,
      booked: [],
      group,
      student: null,
      seating: { seats: [], sharing: [] } as never,
      onSeats: async () => null,
      onSeatsBack: undefined,
      onOpen: () => undefined,
      onSave: () => true,
      onSaveMany: () => null,
      onBook: () => ({ line: '' }),
      onParts: () => undefined,
      onNear: () => undefined,
      lesson,
      notebook: useNotebook(),
    });
    return { lesson, assistant };
  });
  /** Once it is done, what goes to the Nuvem is there too. */
  const doing = async (work: () => unknown) => {
    await act(async () => void (await work()));
    await vi.waitFor(async () => {
      await act(async () => undefined);
      expect(result.current.lesson.filing.state).not.toBe('going');
    });
  };
  /** With what Claude takes it for, when it is another thing. */
  const ask = (text: string, as = meant) => {
    meant = as;
    return doing(() => result.current.assistant.ask(text));
  };
  /** "Criar prova ou atividade", in the clip. */
  const clip = () => doing(() => result.current.assistant.startLesson());
  const title = () => result.current.lesson.sheet[0]?.piece.text;
  const answer = () => result.current.assistant.answer;
  const touch = (at: number) => doing(() => answer().cards![at]!.act!());
  const work = () => result.current.assistant.work;
  const assistant = () => result.current.assistant;
  const lesson = () => result.current.lesson;
  return { ask, clip, touch, doing, title, answer, work, lesson, assistant, unmount };
}
const ENDS = `DE ${subjectName(group.subject).toUpperCase()} DO I TRIMESTRE – ${group.label[0]}º ANO`;

/** The Nuvem with this folder of the teacher open in it. */
function openFolder(ids: string[], place: string, isOwn = true) {
  const folder = { trail: { from: 'meus', ids }, place, isOwn, names: [] };
  lendHand(inventedHand({ folder: () => folder }));
}

const PLACE = `ATIVIDADES ${SCHOOL.year}/I TRIMESTRE`;
const IN_IT = 'Está na Nuvem, em I TRIMESTRE.';
const THERE = `Pronto. ${IN_IT}`;

describe('what the robot writes for a lesson', () => {
  it('begins with the title of the school when none was said, and takes another one after', async () => {
    const term = NUVEM.add(NUVEM.add('top', `ATIVIDADES ${SCHOOL.year}`), 'I TRIMESTRE');
    for (const name of [`II ATIVIDADE ${ENDS}.docx`, 'Lista de livros.docx'])
      NUVEM.add(term, name.replace('–', '-'), new Blob(['de antes']));
    const { ask, title, answer } = robot();
    const first = 'faz uma uma atividade assim de gramática sabe';
    await ask(first, writes({ of: 'activity' }));
    expect(asked).toMatchObject([{ text: first, isSpoken: false, about: group.id, sheet: [] }]);
    expect([title(), went]).toEqual([`III ATIVIDADE ${ENDS}`, []]);
    expect(location.hash).toBe('#folha');
    const line = `${THERE} Ficou com o título da escola: se quiser outro, é só dizer.`;
    expect(answer()).toMatchObject({ kind: 'said', line });
    await ask('é… título… Pronomes', dictated([], { title: 'Pronomes' }));
    expect([title(), asked.length]).toEqual(['Pronomes', 1]);
  });
  it('takes one of the two of the clip by its place, or any other answer', async () => {
    const { ask, clip, title } = robot();
    await clip();
    await ask('a segunda', { do: 'choose', n: 2 });
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    await clip();
    const reply = 'não gostei muito, queria alguma coisa com a cara de junho';
    await ask(reply, writes({ of: 'activity', title: 'Festa junina', empty: true }));
    const ways = ['I atividade do I trimestre', 'Avaliação do I trimestre'];
    expect(told[0]!.now.at(-1)).toMatch(/^Você está perguntando a ele: “Qual é o título\?”/u);
    expect(told[0]!.now.at(-1)).toContain(`na ordem da tela: 1) ${ways[0]}; 2) ${ways[1]}.`);
    expect(told[0]!.before.at(-1)).toMatchObject({ said: 'Qual é o título?' });
    expect([title(), asked]).toEqual(['Festa junina', []]);
  });
  it('writes in the sheet that is open, and changes its title, with nothing asked', async () => {
    questions = 2;
    const { ask, title, answer } = robot('folha');
    await ask('faz a avaliação do trimestre, duas questões', TEST);
    await ask('escreve aí a questão número 1', writes());
    expect(asked).toHaveLength(2);
    expect(asked[1]!.sheet.length).toBeGreaterThan(1);
    expect(asked[1]!.before).toMatchObject([
      { asked: 'faz a avaliação do trimestre, duas questões', said: 'Confira as contas.' },
    ]);
    await ask(
      'o título é Treino de maio, não é esse aí',
      dictated([], { title: 'Treino de maio' }),
    );
    expect([title(), asked.length]).toEqual(['Treino de maio', 2]);
    expect(answer().line).toBe('Mudei a folha.');
  });
  it('takes back what was just written, and never empties the sheet for it', async () => {
    questions = 2;
    const { ask, title, answer, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, duas questões', TEST);
    await ask('o título é Treino de maio', dictated([], { title: 'Treino de maio' }));
    await ask('desfaz');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    await ask('faz outra, chamada Errada', writes({ of: 'test', title: 'Errada' }));
    expect(title()).toBe('Errada');
    // First out of the Nuvem, and then out of the page.
    await ask('apaga isso aí', { do: 'undo' });
    expect([answer().line, title()]).toEqual(['Tirei da Nuvem. A folha continua aqui.', 'Errada']);
    await ask('não quero ela aqui não');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(lesson().sheet.length).toBeGreaterThan(1);
  });
  it('puts a figure of the Nuvem by its number, and lets the teacher choose when nobody said which', async () => {
    questions = 2;
    const { ask, answer, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, duas questões', TEST);
    const body = new Blob(['mapa']);
    const item = { id: NUVEM.add('top', 'mapa-do-brasil.png', body), name: 'mapa-do-brasil.png' };
    const thing = { item: { ...item, size: body.size }, from: { from: 'meus', ids: [] } } as never;
    lendHand(inventedHand({ thing: (n) => (n === 3 ? thing : null) }));
    const put = (figure: SheetPieceV1['figure'], after = 3) =>
      dictated([{ is: 'figure', after, figure }]);
    await ask('põe na dois o mapa que está na nuvem', put({ file: 3, wide: 6 }));
    const last = () => lesson().sheet.at(-1)!.piece;
    expect(last()).toMatchObject({ is: 'figure', alt: 'mapa do brasil', at: 'in', wide: 6 });
    expect(answer().line).toBe('Escrevi na folha.');
    await ask('desfaz');
    expect(last().is).toBe('question');
    // Claude is told of one that is not in the list, and nothing changes.
    after = [claudeSays({ do: 'say', line: 'Não achei essa imagem.' })];
    await ask('põe a outra', put({ file: 8 }));
    expect(went[0]!.came[0]).toMatchObject({ isDone: false });
    expect(went[0]!.came[0]!.told).toMatch(/não está na lista/u);
    expect(last().is).toBe('question');
    await ask('põe uma figura depois da dois', put({ at: 'after' }));
    expect(answer().line).toBe('Escolha a figura.');
    const beside = lesson().sheet[2]!.id;
    expect(lesson().picking).toMatchObject({ beside, at: 'under' });
    await ask('põe um vulcão na dois, com 5 cm', put({ find: 'vulcão desenho', wide: 5 }));
    const { as, ...asked } = lesson().picking!;
    expect(asked).toMatchObject({ beside, at: 'in', find: 'vulcão desenho' });
    expect(as!(last() as never)).toMatchObject({ wide: 5 });
    expect(lesson().sheet).toHaveLength(3);
    lendHand(null);
  });
  it('has a figure drawn, and changed, and is told when it is better with a photo', async () => {
    questions = 1;
    drew = [];
    const { ask, answer, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, uma questão', TEST);
    const figure = (more: object) => dictated([{ is: 'figure', ...more }]);
    const drawing = { w: 1000, h: 500, shapes: [] };
    drawn = { state: 'drawn', drawing, alt: 'Um cubo', line: 'Confira as arestas.', cost: 1 };
    await ask('desenha um cubo na 1', figure({ after: 2, figure: { draw: 'um cubo', wide: 5 } }));
    const last = () => lesson().sheet.at(-1)!.piece;
    expect(last()).toMatchObject({ alt: 'Um cubo', at: 'in', wide: 5, made: { is: 'drawing' } });
    expect(answer()).toMatchObject({ kind: 'said', line: 'Confira as arestas.' });
    expect(drew[0]).toMatchObject({ beside: 'Explique com as suas palavras.', drawing: null });
    drawn = { ...drawn, alt: 'Um cubo maior', line: 'Aumentei.' };
    await ask('aumenta o cubo', figure({ n: 3, figure: { draw: 'aumenta o cubo' } }));
    expect(drew[1]).toMatchObject({ text: 'aumenta o cubo', drawing });
    expect([lesson().sheet.length, last()]).toMatchObject([3, { alt: 'Um cubo maior', wide: 5 }]);
    drawn = { state: 'photo', find: 'Zumbi dos Palmares', line: 'É uma pessoa.', cost: 1 };
    after = [claudeSays({ do: 'say', line: 'Procuro uma figura?' })];
    await ask('desenha o Zumbi', figure({ figure: { draw: 'Zumbi' } }));
    expect(went[0]!.came[0]!.told).toContain('figure.find: “Zumbi dos Palmares”');
    expect(lesson().sheet).toHaveLength(3);
  });
  it('has a map at once, and the numbers of a chart looked at before it goes in', async () => {
    questions = 1;
    const { ask, answer, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, uma questão', TEST);
    const figure = (figure: SheetPieceV1['figure'], n = 0) =>
      dictated([{ is: 'figure', n, after: n ? 0 : 2, figure }]);
    const last = () => lesson().sheet.at(-1)!.piece;
    await ask('põe o mapa do Brasil sem nomes', figure({ map: { of: 'brasil', names: 'none' } }));
    expect(last()).toMatchObject({ at: 'in', made: { is: 'map', of: 'brasil', names: 'none' } });
    await ask('pinta a Bahia', figure({ map: { paint: [{ place: 'BA', color: 'red' }] } }, 3));
    expect(last()).toMatchObject({ made: { names: 'none', paint: [{ place: 'BA' }] } });
    expect(lesson().sheet).toHaveLength(3);
    after = [claudeSays({ do: 'say', line: 'Não achei.' })];
    await ask('pinta a Lua', figure({ map: { paint: [{ place: 'Lua', color: 'red' }] } }, 3));
    expect(went[0]!.came[0]!.told).toContain('Não achei “Lua” nesse mapa.');
    const rows = [
      { name: 'Janeiro', value: 20 },
      { name: 'Março', value: 15 },
    ];
    await ask('faz um gráfico da chuva', figure({ chart: { rows, unit: 'mm' } }));
    expect(answer().line).toBe('Confira os números do gráfico.');
    expect(lesson().sheet).toHaveLength(3);
    const { made, ...picking } = lesson().picking!;
    expect(made).toMatchObject({ is: 'chart', kind: 'bars', rows, unit: 'mm' });
    const put = { is: 'figure', text: '', alt: '', mark: 'a', tall: 1, wide: 5 } as const;
    act(() => void lesson().putPicked({ ...put, made: made! }, picking));
    const march = { rows: [{ name: 'março', value: 12 }] };
    await ask('a barra de março é 12', figure({ chart: march }, 4));
    expect(last()).toMatchObject({
      alt: 'Gráfico de barras (mm): Janeiro 20; Março 12',
      made: { rows: [rows[0], { name: 'Março', value: 12 }] },
    });
  });
  it('goes back to a point of its story when Claude says which, and tells it all of them', async () => {
    questions = 2;
    const { ask, title, answer, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, duas questões', TEST);
    await ask('o título é Treino', dictated([], { title: 'Treino' }));
    await ask('tira a primeira', dictated([], { drop: [2] }));
    await ask('volta como estava antes do título', dictated([], { back: 1 }));
    expect(told.at(-1)!.seen.join()).toMatch(
      /Histórico da folha.+1\) .+Como começou.+Título “Treino”/su,
    );
    expect([title(), lesson().sheet.length]).toEqual([`AVALIAÇÃO ${ENDS}`, 3]);
    expect(answer().line).toBe('A folha voltou a como era.');
  });
  it('has what is dictated in the sheet that is open, and never loses its title', async () => {
    questions = 1;
    const { ask, title, answer, lesson } = robot('folha');
    const pieces = () => lesson().sheet.map(({ piece }) => piece.text);
    await ask('faz a avaliação do trimestre, uma questão', TEST);
    await ask(
      'anota aí no quadro pra mim a questão dois, o que é uma lenda',
      dictated([{ text: 'O que é uma lenda?' }]),
    );
    expect(told.at(-1)!.seen.join('\n')).toContain(
      `1. título: “AVALIAÇÃO ${ENDS}”\n2. questão 1: “Explique com as suas palavras.” (4 linhas para responder)`,
    );
    expect(pieces()).toEqual([title(), 'Explique com as suas palavras.', 'O que é uma lenda?']);
    expect(asked).toHaveLength(1);
    const before = pieces();
    after = [claudeSays({ do: 'say', line: 'Qual alternativa eu tiro?' })];
    await ask('tira essa alternativa daí', dictated([], { drop: [1] }));
    expect(went[0]!.came[0]).toMatchObject({ isDone: false });
    expect(went[0]!.came[0]!.told).toMatch(/^O título não se apaga/u);
    expect(pieces()).toEqual(before);
    expect(answer().line).toBe('Qual alternativa eu tiro?');
  });
  it.each([
    'aquele de antes, o segundo que você falou',
    'não é isso',
    'sei lá, alguma coisa com mais cara de junho',
    'muda o assunto pra fração primeiro',
    'outro, esses dois ficaram ruins',
    'eu já disse o nome',
    'escreve uma questão sobre o mar',
  ])('is for Claude to understand, and is no title: %s', async (reply) => {
    meant = { do: 'say', line: 'Entendi.' };
    const { ask, clip, answer, lesson } = robot();
    await clip();
    await ask(reply);
    expect([told.length, asked.length, lesson().sheet.length]).toEqual([1, 0, 0]);
    expect(told[0]!.now.at(-1)).toMatch(/^Você está perguntando a ele: “Qual é o título\?”/u);
    expect(answer().line).toBe('Entendi.');
  });
  it('takes the way that Claude understood, and never the one that saves', async () => {
    const { ask, clip, title } = robot();
    await clip();
    await ask('ah, vai naquela debaixo mesmo', { do: 'choose', n: 2 });
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(went).toEqual([]);
  });
  it('takes back what Claude wrote in the sheet, by its button and when it is told that it is wrong', async () => {
    const { ask, answer, lesson, doing } = robot('folha');
    await ask('faz a avaliação do trimestre, uma questão', TEST);
    const before = lesson().sheet;
    meant = dictated([{ text: 'O que é uma lenda?', lines: 2 }]);
    await ask('põe aí, o que é uma lenda, duas linhas');
    expect(lesson().sheet).toHaveLength(before.length + 1);
    await doing(() => answer().action!.act());
    expect(lesson().sheet).toEqual(before);
    await ask('põe aí, o que é uma lenda, duas linhas');
    meant = { do: 'undo' };
    await ask('ih, ficou tudo errado isso que você botou aí agora');
    expect(lesson().sheet).toEqual(before);
  });
  it('has what was there before exactly as it was, one change at a time, and never writes another', async () => {
    const { ask, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, uma questão', TEST);
    const first = lesson().sheet;
    meant = dictated([{ text: 'O que é uma lenda?' }]);
    await ask('põe aí, o que é uma lenda');
    const second = lesson().sheet;
    meant = dictated([{ n: 2, text: 'O que é um mito?' }]);
    await ask('troca essa por, o que é um mito');
    expect(lesson().sheet).not.toEqual(second);
    // Even when Claude takes it for something to be written, nobody writes it.
    meant = { do: 'lesson', of: '' };
    after = [claudeSays({ do: 'undo' })];
    await ask('olha, a de antes estava bem melhor, volta pra ela');
    expect(went[0]!.came[0]).toMatchObject({ isDone: false });
    expect(went[0]!.came[0]!.told).toMatch(/Use undo/u);
    expect(told.at(-1)!.seen.join('\n')).toMatch(
      /antes de cada mudança \(3\), e undo volta uma\.\nAntes da última mudança havia:\n“O que é uma lenda\?”/u,
    );
    expect(lesson().sheet).toEqual(second);
    // Said again, it goes back one more; and "desfaz", alone, is of the page.
    meant = { do: 'undo' };
    await ask('ainda não, mais uma pra trás');
    expect(lesson().sheet).toEqual(first);
    const many = told.length;
    meant = dictated([{ text: 'Outra?' }]);
    await ask('põe aí, outra');
    await ask('desfaz');
    expect(lesson().sheet).toEqual(first);
    expect([told.length, asked.length]).toEqual([many + 1, 1]);
  });
  it('begins a sheet with what is dictated, when there is none', async () => {
    meant = dictated([{ text: 'O que é uma lenda?' }], { title: 'Lendas' });
    const { ask, title, lesson } = robot();
    await ask('anota num papel aí pra turma, o que é uma lenda');
    expect([title(), lesson().sheet.length, asked.length]).toEqual(['Lendas', 2, 0]);
    expect(location.hash).toBe('#folha');
  });
  it('has no number in the title when it is not known, and never guesses it', async () => {
    NUVEM.now.isAway = true;
    const { ask, clip, title, touch } = robot();
    await ask('faz uma atividade de crase, quatro questões', writes({ of: 'activity' }));
    expect(title()).toBe(`ATIVIDADE ${ENDS}`);
    await clip();
    await touch(0);
    expect(title()).toBe(`ATIVIDADE ${ENDS}`);
  });
  it('changes the sheet that is in sight, and still answers what is of something else', async () => {
    const { ask, lesson, answer } = robot('folha');
    await ask('faz um plano de aula sobre crase', writes({ of: 'plan' }));
    await ask('a segunda parte mais curta', writes());
    expect(asked[1]).toMatchObject({ text: 'a segunda parte mais curta', about: null });
    expect(asked[1]!.sheet).toHaveLength(1);
    await ask('esconde o gabarito', dictated([], { key: 'hide' }));
    expect(lesson().hasKey).toBe(false);
    // Nothing is waited for any more: what comes next may be written.
    expect(answer().kind).not.toBe('reading');
    await ask(`quem está abaixo da média no ${group.label}?`);
    expect(asked).toHaveLength(2);
  });
  it('says once that it takes more than one sheet of paper, and tightens it by a touch', async () => {
    questions = 40;
    const { ask, answer, lesson } = robot('folha');
    await ask('monta a avaliação do trimestre com 40 questões', TEST);
    expect(answer().line).toBe(`No papel, passa de uma folha. ${IN_IT}`);
    expect(answer().cards!.map(({ label }) => label)).toEqual(['Faz caber em uma folha']);
    // Told already: a change in it does not say it again.
    await ask('a segunda questão mais curta', writes());
    expect(answer()).toMatchObject({ line: 'Confira as contas.', cards: undefined });
    await ask('faz caber em uma folha', dictated([], { space: 'tight' }));
    expect(lesson().look).toEqual({ columns: null, space: 'tight' });
    expect(answer().line).toMatch(/^No papel: duas colunas, cerca de \d lados\.$/u);
    expect(asked).toHaveLength(2);
    await ask('desfaz');
    expect(lesson().look).toEqual({ columns: null, space: 'usual' });
  });
  it('tightens it by the button as by the words, and says nothing of what fits', async () => {
    questions = 40;
    const { ask, answer, lesson, touch } = robot();
    await ask('monta a avaliação do trimestre com 40 questões', TEST);
    await touch(0);
    expect(lesson().look.space).toBe('tight');
    expect(answer().line).toMatch(/^No papel: /u);
    questions = 3;
    await ask('monta a avaliação do trimestre com três questões');
    // The other was just tightened, and that was not in the Nuvem yet.
    expect(answer()).toMatchObject({ line: `${THERE} Salvei a anterior na Nuvem.`, cards: [] });
  });
  it('has the words as they were, and the title of the school as it was said', async () => {
    const text = 'me arruma umas continha de fração pros menino treinar';
    const { ask, title } = robot();
    await ask(text, ACTIVITY);
    expect(asked).toMatchObject([{ text, isSpoken: false, about: group.id, sheet: [] }]);
    expect(title()).toBe(`I ATIVIDADE ${ENDS}`);
  });
  it('has no title to ask for of a plan or a text', async () => {
    meant = { do: 'lesson', of: 'plan' };
    const { ask } = robot();
    await ask('me organiza aí a aula de quinta sobre o sistema solar');
    expect(asked).toHaveLength(1);
  });
  it('is changed from another page too, and with none there is nothing to change', async () => {
    const { ask } = robot();
    await ask('aquilo ficou muito fácil pra eles', writes());
    expect(told[0]!.now.join(' ')).not.toContain('Há uma folha');
    expect(went[0]!.came[0]!.told).toMatch(/^Não há folha aberta/u);
    expect(asked).toEqual([]);
    await ask('faz a primeira atividade', ACTIVITY);
    expect(asked[0]!.sheet).toEqual([]);
    await ask('aquilo na folha ficou muito fácil pra eles', writes());
    expect(told.at(-1)!.now.join(' ')).toContain(
      'Há uma folha com o que você escreveu para a aula',
    );
    expect(asked[1]!.sheet).toHaveLength(1);
  });
  it('is of the sheet all along, also where it is saved and what comes out of it', async () => {
    questions = 3;
    const { ask, title, lesson } = robot('folha');
    const text =
      'bora montar uma atividade sobre os vulcões da Itália pro sexto ano, o nome é Os Vulcões';
    await ask(text, writes({ of: 'activity', title: 'Os Vulcões' }));
    const file = `${PLACE}/Os Vulcões.docx`;
    await ask('a 2 ficou moleza', writes());
    expect(asked.map((one) => one.text)).toEqual([text, 'a 2 ficou moleza']);
    await ask('ela já tá guardada na nuvem?', { do: 'say', line: 'Está, em I TRIMESTRE.' });
    expect(told.at(-1)!.now.join(' ')).toContain(
      `“Os Vulcões”, com ${lesson().sheet.length - 1} questões. Está salva na Nuvem, em ATIVIDADES ${SCHOOL.year} › I TRIMESTRE, no arquivo “Os Vulcões.docx”`,
    );
    const before = lesson().sheet;
    await ask('tira a última', dictated([], { drop: [before.length] }));
    expect(lesson().sheet).toEqual(before.slice(0, -1));
    await ask('não, volta ela', { do: 'undo' });
    expect(lesson().sheet).toEqual(before);
    expect([title(), NUVEM.all(), location.hash, went]).toEqual([
      'Os Vulcões',
      [file],
      '#folha',
      [],
    ]);
  });
  it('tells Claude which page it is, and until when there are lessons', async () => {
    meant = { do: 'say', line: 'Oi.' };
    const { ask } = robot('folha');
    await ask('me explica uma coisa aqui rapidinho por obséquio');
    expect(told[0]!.now.join(' ')).toContain(
      'Na tela: o Laboratório, com a folha do que você escreve para a aula',
    );
    expect(told[0]!.school.join(' ')).toContain('aulas de 06/09 a 17/12');
  });
  it('is in the Nuvem by itself, and comes out of it by the button, to go back when it is wanted', async () => {
    const { ask, answer, lesson, doing } = robot('folha');
    await ask('faz a avaliação do trimestre, quatro questões', TEST);
    const name = `AVALIAÇÃO ${ENDS}`.replace('–', '-');
    expect(NUVEM.all()).toEqual([`${PLACE}/${name}.docx`]);
    expect(answer().action!.label).toBe('Desfazer');
    // Said, it is what is in sight that is undone.
    await ask('desfaz');
    expect(answer().line).toBe('Tirei da Nuvem. A folha continua aqui.');
    expect(NUVEM.all()).toEqual([]);
    expect(lesson().sheet).toHaveLength(1);
    expect(lesson().filed).toBeNull();
    // What changes in it does not put it there again; the teacher does.
    await ask('a primeira questão mais fácil', writes());
    expect(NUVEM.all()).toEqual([]);
    await doing(() => lesson().save());
    expect(NUVEM.all()).toEqual([`${PLACE}/${name}.docx`]);
  });
  it('is undone from another page too, as the last thing that was done', async () => {
    const { ask, answer } = robot();
    await ask('faz a avaliação do trimestre, quatro questões', TEST);
    await ask('oi');
    await ask('desfaz');
    await vi.waitFor(() => expect(answer().line).toMatch(/^Tirei da Nuvem/u));
    expect(NUVEM.all()).toEqual([]);
  });
  it('offers the column of the grade of an activity, for the classes of its title', async () => {
    const { ask, answer } = robot();
    await ask('faz a primeira atividade de crase, quatro questões', ACTIVITY);
    const [card] = answer().cards!;
    expect(card).toMatchObject({
      label: 'Criar a coluna da nota',
      action: { do: 'activity', name: 'I Atividade', when: '1', max: 0 },
    });
    expect((card!.action as { classes: string[] }).classes).toContain(group.label);
  });
  it('says why it is not in the Nuvem, and keeps it here', async () => {
    const { ask, answer, lesson } = robot();
    NUVEM.now.isAway = true;
    await ask('faz a avaliação do trimestre, quatro questões', TEST);
    const why = 'O OneDrive não respondeu. Tente de novo.';
    expect(answer().line).toBe(`Confira as contas. Não salvei na Nuvem. ${why}`);
    expect(answer().action).toBeUndefined();
    expect(lesson()).toMatchObject({ filed: null, filing: { state: 'none', why } });
  });
  it('leaves to the card of the new activity what is said while it is open, over the sheet too', async () => {
    const { ask, answer, work } = robot('folha');
    await ask('faz a primeira atividade de crase, quatro questões', ACTIVITY);
    const maquete: AssistantActionV1 = {
      do: 'activity',
      classes: [],
      when: '',
      name: 'Maquete',
      ideas: [],
      max: 2,
      from: '',
      to: '',
    };
    await ask('cria uma coluna chamada Maquete valendo 2', maquete);
    expect(work().draft).toMatchObject({ name: 'Maquete' });
    await ask('vale 3', { ...maquete, max: 3 });
    expect(work().draft).toMatchObject({ name: 'Maquete', worth: '3' });
    expect(asked).toHaveLength(1);
    expect(answer().line).not.toBe('Qual é o título?');
  });
  it('has only the paper when only that is asked for, saved, and is written under the title after', async () => {
    const { ask, answer, title, lesson } = robot('folha');
    const only = 'cria a avaliação do trimestre, só o cabeçalho por enquanto';
    await ask(only, { ...TEST, empty: true });
    expect(asked).toEqual([]);
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(lesson().sheet).toHaveLength(1);
    expect(answer().line).toBe(THERE);
    expect(NUVEM.all()).toHaveLength(1);
    await ask('faz cinco questões sobre crase', writes({ of: 'activity' }));
    expect(asked).toMatchObject([{ sheet: [{ id: 1, piece: { is: 'title' } }] }]);
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
  });
  it('has the trimester and the number of the folder that is open in the Nuvem', async () => {
    const id = NUVEM.add(NUVEM.add('top', 'ATIVIDADES 2027'), 'II TRIMESTRE');
    const second = ENDS.replace('I TRIMESTRE', 'II TRIMESTRE');
    NUVEM.add(id, `III ATIVIDADE ${second}.docx`.replace('–', '-'), new Blob(['de antes']));
    openFolder([NUVEM.things.get(id)!.parent, id], 'ATIVIDADES 2027 › II TRIMESTRE');
    const { clip, answer, title, touch } = robot('nuvem');
    await clip();
    await vi.waitFor(() =>
      expect(answer().cards!.map(({ label }) => label)).toEqual([
        'IV atividade do II trimestre',
        'Avaliação do II trimestre',
      ]),
    );
    await touch(0);
    expect(title()).toBe(`IV ATIVIDADE ${second}`);
    expect(answer().line).toBe('Pronto. Está na Nuvem, em II TRIMESTRE.');
    lendHand(null);
  });
  it('goes to the folder that is open in the Nuvem, when it is the teacher’s own and was chosen', async () => {
    const id = NUVEM.add('top', 'Provas');
    const at = (ids: string[], isOwn = true) => openFolder(ids, 'Provas', isOwn);
    const text = 'cria uma atividade chamada Vírgula com três questões sobre uso da vírgula';
    at([id]);
    questions = 1;
    const { ask, answer, title } = robot('nuvem');
    await ask(text, writes({ of: 'activity', title: 'Vírgula' }));
    expect(title()).toBe('Vírgula');
    expect(NUVEM.all()).toEqual(['Provas/Vírgula.docx']);
    expect(answer()).toMatchObject({ line: 'Pronto. Está na Nuvem, em Provas.', isBrief: true });
    // At the top none was chosen, and in one of everybody all would see it.
    for (const [ids, isOwn] of [
      [[], true],
      [[id], false],
    ] as const) {
      at([...ids], isOwn);
      await ask(text);
      expect(answer().line).toBe(THERE);
    }
    lendHand(null);
  });
  it('has the same button under the finger once the number of the next activity comes', async () => {
    NUVEM.now.isAway = true;
    const { clip, answer } = robot();
    await clip();
    const [next] = answer().cards!;
    expect(next).toMatchObject({ id: 'next', label: 'Próxima atividade' });
    NUVEM.now.isAway = false;
    await clip();
    await vi.waitFor(() => expect(answer().cards![0]!.label).toBe('I atividade do I trimestre'));
    expect(answer().cards![0]!.id).toBe(next!.id);
  });
});

describe('a new sheet', () => {
  const withHands = (page?: string) => {
    const its = robot(page);
    /** The X of the sheet. */
    return { ...its, shut: () => its.doing(() => its.assistant().closeLesson()) };
  };
  /** Only the paper, with this title. */
  const blank = (title: string) => writes({ of: 'activity', title, empty: true });
  const first = 'faz a avaliação do trimestre, duas questões';
  const file = (title: string) => `${PLACE}/${title.replace('–', '-')}.docx`;
  beforeEach(() => {
    questions = 1;
    history.replaceState(null, '', '#hoje');
  });
  it('is begun by the clip whatever there is, by its title, and the other stays in the Nuvem', async () => {
    const { ask, clip, answer, title, touch, lesson } = withHands('folha');
    await ask(first, TEST);
    await clip();
    expect(answer().line).toBe('Qual é o título?');
    await ask('o título é Treino de maio', blank('Treino de maio'));
    expect([title(), lesson().sheet.length]).toEqual(['Treino de maio', 1]);
    expect(asked).toHaveLength(1);
    expect(NUVEM.all()).toContain(file(`AVALIAÇÃO ${ENDS}`));
    expect(NUVEM.all()).toContain(file('Treino de maio'));
    await clip();
    await touch(0);
    expect(lesson().sheet[0]!.piece).toMatchObject({ text: `I ATIVIDADE ${ENDS}`, of: 'activity' });
  });
  it('has the other saved before, when it was only here, and says so', async () => {
    const { ask, answer } = withHands('folha');
    NUVEM.now.isAway = true;
    await ask(first, TEST);
    NUVEM.now.isAway = false;
    await ask('faz uma prova chamada Outra, duas questões', writes({ of: 'test', title: 'Outra' }));
    expect(NUVEM.all()).toContain(file(`AVALIAÇÃO ${ENDS}`));
    expect(answer().line).toBe(`${THERE} Salvei a anterior na Nuvem.`);
  });
  it('is what comes after the X and the portal opened again', async () => {
    const { ask, shut, lesson, unmount } = withHands('folha');
    await ask(first, TEST);
    await shut();
    expect(lesson().sheet).toEqual([]);
    const there = NUVEM.all();
    expect(there).toContain(file(`AVALIAÇÃO ${ENDS}`));
    unmount();
    const again = withHands();
    expect(again.lesson().sheet).toEqual([]);
    await again.clip();
    await again.ask('Treino de maio', blank('Treino de maio'));
    expect(again.title()).toBe('Treino de maio');
    expect(NUVEM.all()).toEqual(expect.arrayContaining(there));
  });
  it('the X saves what is only here first, and while it cannot, the sheet stays', async () => {
    const { ask, shut, answer, lesson } = withHands('folha');
    NUVEM.now.isAway = true;
    await ask(first, TEST);
    await shut();
    expect(answer().line).toBe('Não fechei a folha. O OneDrive não respondeu. Tente de novo.');
    expect(lesson().sheet.length).toBeGreaterThan(1);
    NUVEM.now.isAway = false;
    await shut();
    expect(lesson().sheet).toEqual([]);
    expect(NUVEM.all()).toContain(file(`AVALIAÇÃO ${ENDS}`));
  });
  it('the X gives back one that was taken out of the Nuvem', async () => {
    const { ask, shut, answer, title, doing } = withHands('folha');
    await ask(first, TEST);
    await ask('desfaz');
    await shut();
    expect(answer().line).toBe('Fechei a folha. Ela não está na Nuvem.');
    expect(NUVEM.all()).toEqual([]);
    await doing(() => answer().action!.act());
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
  });
  it('is not one whose file was deleted, which asks before it is saved again', async () => {
    const { ask, answer, lesson, doing } = withHands('folha');
    await ask(first, TEST);
    // In the OneDrive itself: nobody tells.
    for (const one of NUVEM.things.values()) if (one.body) one.parent = 'bin';
    const call = (text: string) =>
      act(async () => lesson().write(1, { is: 'title', text, of: 'test' }));
    await call('Outra');
    await vi.waitFor(
      () => expect(answer().line).toMatch(/foi apagado na Nuvem\. Salvo de novo\?$/u),
      5000,
    );
    // Whatever changes in it, it is not there again by itself.
    await call('Mais outra');
    await ask('a primeira questão mais difícil', writes());
    expect([NUVEM.all(), lesson().filing.state]).toEqual([[], 'none']);
    await doing(() => lesson().save());
    expect(NUVEM.all()).toHaveLength(1);
  }, 12_000);
  it('is one file, with its answers, however it is called and changed', async () => {
    const { ask, shut, lesson } = withHands('folha');
    expected = 'Resposta pessoal.';
    await ask(first, TEST);
    expect(NUVEM.all()).toHaveLength(2);
    await ask('o título é Treino de maio', dictated([], { title: 'Treino de maio' }));
    await vi.waitFor(() => expect(NUVEM.all()).toContain(file('Treino de maio')), 5000);
    await vi.waitFor(() => expect(lesson().filing.state).not.toBe('going'));
    questions = 3;
    await ask('agora me dá mais duas', writes());
    await shut();
    expect(lesson().sheet).toEqual([]);
    expect(NUVEM.all()).toEqual([file('Treino de maio'), file('GABARITO - Treino de maio')]);
  }, 12_000);
  it('is never put in a second file by itself when somebody else changed the first', async () => {
    const { ask, answer, lesson, doing } = withHands('folha');
    await ask(first, TEST);
    const [thing] = [...NUVEM.things.values()].filter(({ body }) => body);
    const theirs = new Blob(['de outra pessoa']);
    Object.assign(thing!, { body: theirs, version: 9 });
    await act(async () => lesson().write(1, { is: 'title', text: 'Outra', of: 'test' }));
    await vi.waitFor(
      () => expect(answer().line).toMatch(/Salvo esta folha em outro arquivo\?$/u),
      5000,
    );
    await ask('a primeira questão mais difícil', writes());
    expect(NUVEM.all()).toHaveLength(1);
    await doing(() => lesson().save());
    expect(NUVEM.all()).toHaveLength(2);
    expect(thing!.body).toBe(theirs);
  }, 12_000);
  it('is of what its title says, also in small letters', async () => {
    const { ask, clip, lesson } = withHands('folha');
    const kind = () => lesson().sheet[0]!.piece;
    await clip();
    await ask('atividade treino de maio', {
      ...blank('Atividade treino de maio'),
      of: 'test',
    });
    expect(kind()).toMatchObject({ text: 'Atividade treino de maio', of: 'activity' });
    await ask('o título é prova de maio', dictated([], { title: 'Prova de maio' }));
    expect(kind()).toMatchObject({ of: 'test' });
    const text = 'faz uma prova chamada Atividade de junho, duas questões';
    await ask(text, writes({ of: 'test', title: 'Atividade de junho' }));
    expect(kind()).toMatchObject({ text: 'Atividade de junho', of: 'activity' });
  });
});
