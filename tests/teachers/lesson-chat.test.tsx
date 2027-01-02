// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { NOW } from './invented-school';
import { claudeSays } from './invented-claude';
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
import type { LessonAskV1 } from '../../shared/teachers/lesson-sheet-v1';
import { lendHand } from '../../src/teachers/cloud/robot/hand';
import { useAssistant } from '../../src/teachers/home/assistant';
import { useLesson } from '../../src/teachers/home/lesson/use-lesson';
import { useNotebook } from '../../src/teachers/home/notebook';
import { classTerm, SCHOOL } from '../../src/teachers/school';
import { subjectName } from '../../src/teachers/subjects';
import { NUVEM } from '../support/nuvem-v1';

vi.mock('../../src/teachers/cloud/cloud-server', async (original) =>
  (await import('../support/nuvem-v1')).NUVEM.instead(original as never),
);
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
let told: AssistantRequestV1[] = [];
/** What it says next, each time that it hears what came of the step before, and what it heard. */
let after: AssistantAnswerV1[] = [];
let went: AssistantStepV1[] = [];
/** What was asked to be written. */
let asked: LessonAskV1[] = [];
beforeEach(() => {
  localStorage.clear();
  location.hash = '#notas';
  asked = [];
  questions = 0;
  expected = '';
  told = [];
  went = [];
  after = [];
  meant = { do: 'lesson', of: '' };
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
  const ask = (text: string) => doing(() => result.current.assistant.ask(text));
  const title = () => result.current.lesson.sheet[0]?.piece.text;
  const answer = () => result.current.assistant.answer;
  const touch = (at: number) => doing(() => answer().cards![at]!.act!());
  const work = () => result.current.assistant.work;
  const assistant = () => result.current.assistant;
  const lesson = () => result.current.lesson;
  return { ask, touch, doing, title, answer, work, lesson, assistant, unmount };
}
const ENDS = `DE ${subjectName(group.subject).toUpperCase()} DO I TRIMESTRE – ${group.label[0]}º ANO`;

/** The Nuvem with this folder of the teacher open in it. */
function openFolder(ids: string[], place: string, isOwn = true) {
  const folder = { trail: { from: 'meus', ids }, place, isOwn, names: [] };
  const no = () => null;
  const hand = { undo: no, notice: no, review: no, hasOpen: () => false, drop: () => undefined };
  const isNot = () => false;
  const of = { isOfFiles: isNot, mayBeOfFiles: isNot, isAtOnce: isNot };
  lendHand({ ...hand, ...of, ask: async () => null, folder: () => folder });
}

const PLACE = `ATIVIDADES ${SCHOOL.year}/I TRIMESTRE`;
const IN_IT = 'Está na Nuvem, em I TRIMESTRE.';
const THERE = `Pronto. ${IN_IT}`;

describe('what the robot writes for a lesson', () => {
  it('asks for the title of a test, and has the one of the school to be touched', async () => {
    const { ask, title, answer, touch } = robot();
    await ask('faz uma prova de crase, quatro questões');
    expect(asked).toEqual([]);
    expect(answer().line).toBe('Qual é o título?');
    expect(answer().cards!.map(({ label }) => label)).toEqual([
      'Avaliação do I trimestre',
      'I atividade do I trimestre',
    ]);
    await touch(0);
    expect(asked).toMatchObject([
      {
        text: 'faz uma prova de crase, quatro questões',
        isSpoken: false,
        about: group.id,
        sheet: [],
      },
    ]);
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(location.hash).toBe('#folha');
    expect(answer()).toMatchObject({ kind: 'said', line: THERE });
  });
  it('has the number of the next activity when the folder of the trimester tells it', async () => {
    const term = NUVEM.add(NUVEM.add('top', `ATIVIDADES ${SCHOOL.year}`), 'I TRIMESTRE');
    for (const name of [`II ATIVIDADE ${ENDS}.docx`, 'Lista de livros.docx'])
      NUVEM.add(term, name.replace('–', '-'), new Blob(['de antes']));
    const { ask, title, answer, touch } = robot();
    await ask('faz uma atividade de crase, quatro questões');
    await vi.waitFor(() => expect(answer().cards![0]!.label).toBe('III atividade do I trimestre'));
    await touch(0);
    expect(title()).toBe(`III ATIVIDADE ${ENDS}`);
  });
  it('takes one of the two by its place, and asks Claude when it is no answer of those', async () => {
    const { ask, title } = robot();
    await ask('faz uma atividade de crase, quatro questões');
    await ask('a opção dois');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    const first = 'faz uma atividade sobre festas, quatro questões';
    const reply = 'não gostei muito, queria alguma coisa com a cara de junho';
    await ask(first);
    meant = { do: 'lesson', of: 'activity', title: 'Festa junina', wish: first };
    await ask(reply);
    const ways = ['I atividade do I trimestre', 'Avaliação do I trimestre'];
    expect(told[0]!.now.at(-1)).toBe(
      `Você está perguntando a ele: “Qual é o título?” Opções, na ordem da tela: 1) ${ways[0]}; 2) ${ways[1]}.`,
    );
    expect(told[0]!.before.at(-1)).toMatchObject({ asked: first, said: 'Qual é o título?' });
    expect(told[0]!.before.at(-1)!.ways![1]).toBe(ways[1]);
    expect(asked.at(-1)).toMatchObject({ text: first, sheet: [] });
    expect(title()).toBe('Festa junina');
  });
  it('writes in the sheet that is open, and changes its title, with nothing asked', async () => {
    questions = 2;
    const { ask, title, answer } = robot('folha');
    await ask('faz a avaliação do trimestre, duas questões');
    await ask('escreve aí a questão número 1');
    expect(asked).toHaveLength(2);
    expect(asked[1]!.sheet.length).toBeGreaterThan(1);
    expect(asked[1]!.before).toMatchObject([
      { asked: 'faz a avaliação do trimestre, duas questões', said: 'Confira as contas.' },
    ]);
    await ask('o título é Treino de maio, não é esse aí');
    expect([title(), asked.length]).toEqual(['Treino de maio', 2]);
    expect(answer().line).toBe('O título agora é “Treino de maio”.');
  });
  it('takes back what was just written, and never empties the sheet for it', async () => {
    questions = 2;
    const { ask, title, answer, lesson } = robot('folha');
    await ask('faz a avaliação do trimestre, duas questões');
    await ask('o título é Treino de maio');
    await ask('apaga isso');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    await ask('faz uma prova chamada Errada, duas questões');
    expect(title()).toBe('Errada');
    await ask('apaga isso aí');
    expect(answer().line).toBe('Tirei a folha que acabei de fazer.');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(lesson().sheet.length).toBeGreaterThan(1);
  });
  const dictated = (put: Partial<SheetPieceV1>[], more: object = {}): ActionV1<'sheet'> => ({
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
  it('goes on as a conversation: what answers a question is never taken to the letter', async () => {
    questions = 1;
    const { ask, title, answer, lesson } = robot('folha');
    const pieces = () => lesson().sheet.map(({ piece }) => piece.text);
    await ask('faz a avaliação do trimestre, uma questão');
    // Dictated, it goes in the sheet that is open, and no title is asked for.
    meant = dictated([{ text: 'O que é uma lenda?' }]);
    await ask('anota aí no quadro pra mim a questão dois, o que é uma lenda');
    expect(told.at(-1)!.seen.join('\n')).toContain(
      `1. título: “AVALIAÇÃO ${ENDS}”\n2. questão 1: “Explique com as suas palavras.” (4 linhas para responder)`,
    );
    expect(pieces()).toEqual([title(), 'Explique com as suas palavras.', 'O que é uma lenda?']);
    expect(asked).toHaveLength(1);
    // One of the two, by its place.
    await ask('faz uma atividade sobre festas, uma questão');
    await ask('a opção um');
    expect(title()).toBe(`I ATIVIDADE ${ENDS}`);
    // The ones that are not there any more are in what was talked about.
    meant = dictated([], { title: 'Avaliação do primeiro trimestre' });
    await ask('bota a número dois daquelas que você mostrou ainda agora');
    expect(told.at(-1)!.before.map(({ ways }) => ways?.[1])).toContain('Avaliação do I trimestre');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    // The title is never taken out, and nor is the sheet with it.
    const before = pieces();
    meant = dictated([], { drop: [1] });
    after = [claudeSays({ do: 'say', line: 'Qual alternativa eu tiro?' })];
    await ask('tira essa alternativa daí');
    expect(went[0]!.came[0]).toMatchObject({ isDone: false });
    expect(went[0]!.came[0]!.told).toMatch(/^O título não se apaga/u);
    expect(pieces()).toEqual(before);
    expect(answer().line).toBe('Qual alternativa eu tiro?');
    // Said as it is, it is not asked again.
    await ask('deixa');
    await ask('faz uma atividade sobre festas, uma questão');
    await ask('o título é revisão de junho');
    expect(title()).toBe('Revisão de junho');
    await ask('faz uma atividade sobre festas, uma questão');
    await ask('o título é treino de julho e não é nenhuma dessas duas aí que você falou');
    expect(title()).toBe('Treino de julho');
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
    const { ask, answer, lesson } = robot();
    await ask('faz uma atividade sobre festas, uma questão');
    await ask(reply);
    expect([told.length, asked.length, lesson().sheet.length]).toEqual([1, 0, 0]);
    expect(told[0]!.now.at(-1)).toMatch(/^Você está perguntando a ele: “Qual é o título\?”/u);
    expect(answer().line).toBe('Entendi.');
  });
  it('takes the way that Claude understood, and never the one that saves', async () => {
    const { ask, title } = robot();
    await ask('faz uma atividade sobre festas, uma questão');
    meant = { do: 'choose', n: 2 };
    await ask('ah, vai naquela debaixo mesmo');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(went).toEqual([]);
  });
  it('takes back what Claude wrote in the sheet, by its button and when it is told that it is wrong', async () => {
    const { ask, answer, lesson, doing } = robot('folha');
    await ask('faz a avaliação do trimestre, uma questão');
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
    await ask('faz a avaliação do trimestre, uma questão');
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
    // Said again, it goes back one more; and "desfaz", however it is said, is of the page.
    meant = { do: 'undo' };
    await ask('ainda não, mais uma pra trás');
    expect(lesson().sheet).toEqual(first);
    const many = told.length;
    meant = dictated([{ text: 'Outra?' }]);
    await ask('põe aí, outra');
    await ask('não é isso, desfaz');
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
  it('asks for the number when it cannot be counted, and never guesses it', async () => {
    NUVEM.now.isAway = true;
    const { ask, title, answer, touch } = robot();
    await ask('faz uma atividade de crase, quatro questões');
    await touch(0);
    expect(answer().line).toBe('Qual é o número da atividade?');
    expect(asked).toEqual([]);
    await ask('é a quarta');
    expect(title()).toBe(`IV ATIVIDADE ${ENDS}`);
  });
  it('takes the title as it is answered', async () => {
    const { ask, title } = robot();
    await ask('faz uma atividade de crase, quatro questões');
    await ask('a segunda atividade');
    expect(title()).toBe(`II ATIVIDADE ${ENDS}`);
    await ask('faz uma atividade sobre o folclore');
    await ask('Folclore brasileiro');
    expect(title()).toBe('Folclore brasileiro');
    expect(asked.map(({ text }) => text)).toEqual([
      'faz uma atividade de crase, quatro questões',
      'faz uma atividade sobre o folclore',
    ]);
  });
  it('asks nothing when it was said, or when it is of a plan, and leaves it when told not to', async () => {
    const { ask, title, answer } = robot();
    await ask('monta a avaliação do trimestre com dez questões de marcar');
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    await ask('faz um plano de aula sobre crase');
    expect(title()).toBe('O nome que a IA deu');
    await ask('faz uma prova de crase');
    await ask('não');
    expect(answer().line).not.toBe('Qual é o título?');
    expect(asked).toHaveLength(2);
  });
  it('changes the sheet that is in sight, and still answers what is of something else', async () => {
    const { ask, lesson } = robot('folha');
    await ask('faz um plano de aula sobre crase');
    await ask('a segunda parte mais curta');
    expect(asked[1]).toMatchObject({ text: 'a segunda parte mais curta', about: null });
    expect(asked[1]!.sheet).toHaveLength(1);
    await ask('esconde o gabarito');
    expect(lesson().hasKey).toBe(false);
    await ask(`quem está abaixo da média no ${group.label}?`);
    expect(asked).toHaveLength(2);
  });
  it('says once that it takes more than one sheet of paper, and tightens it by a touch', async () => {
    questions = 40;
    const { ask, answer, lesson } = robot('folha');
    await ask('monta a avaliação do trimestre com 40 questões');
    expect(answer().line).toBe(`No papel, passa de uma folha. ${IN_IT}`);
    expect(answer().cards!.map(({ label }) => label)).toEqual(['Faz caber em uma folha']);
    // Told already: a change in it does not say it again.
    await ask('a segunda questão mais curta');
    expect(answer()).toMatchObject({ line: 'Confira as contas.', cards: undefined });
    await ask('faz caber em uma folha');
    expect(lesson().look).toEqual({ columns: null, space: 'tight' });
    expect(answer().line).toMatch(/^No papel: duas colunas, cerca de \d lados\.$/u);
    // It is of the page, for nothing.
    expect(asked).toHaveLength(2);
    await ask('desfaz');
    expect(lesson().look).toEqual({ columns: null, space: 'usual' });
  });
  it('tightens it by the button as by the words, and says nothing of what fits', async () => {
    questions = 40;
    const { ask, answer, lesson, touch } = robot();
    await ask('monta a avaliação do trimestre com 40 questões');
    await touch(0);
    expect(lesson().look.space).toBe('tight');
    expect(answer().line).toMatch(/^No papel: /u);
    questions = 3;
    await ask('monta a avaliação do trimestre com três questões');
    // The other was just tightened, and that was not in the Nuvem yet.
    expect(answer()).toMatchObject({ line: `${THERE} Salvei a anterior na Nuvem.`, cards: [] });
  });
  it('is sent to the sheet by Claude when the page does not know the words, which go as they were', async () => {
    const text = 'me arruma umas continha de fração pros menino treinar';
    meant = { do: 'lesson', of: 'activity' };
    const { ask, title, answer } = robot();
    await ask(text);
    expect(told).toHaveLength(1);
    expect(answer().line).toBe('Qual é o título?');
    await vi.waitFor(() => expect(answer().cards![0]!.label).toMatch(/atividade/u));
    await ask('I atividade do primeiro trimestre');
    expect(asked).toMatchObject([{ text, isSpoken: false, about: group.id, sheet: [] }]);
    expect(title()).toBe(`I ATIVIDADE ${ENDS}`);
  });
  it('has no title to ask for of a plan or a text', async () => {
    meant = { do: 'lesson', of: 'plan' };
    const { ask } = robot();
    await ask('me organiza aí a aula de quinta sobre o sistema solar');
    expect(asked).toHaveLength(1);
  });
  it('is changed from another page too, when Claude takes the words for that', async () => {
    meant = { do: 'lesson', of: '' };
    const { ask } = robot();
    // With no sheet there is nothing to change: it is a new one.
    await ask('aquilo ficou muito fácil pra eles');
    expect(told[0]!.now.join(' ')).not.toContain('Há uma folha');
    expect(asked[0] ?? null).toBeNull();
    await ask('I atividade do primeiro trimestre');
    expect(asked[0]!.sheet).toEqual([]);
    await ask('aquilo na folha ficou muito fácil pra eles');
    expect(told[1]!.now).toContain('Há uma folha com o que você escreveu para a aula.');
    expect(asked[1]!.sheet).toHaveLength(1);
  });
  it('tells Claude which page it is', async () => {
    meant = { do: 'say', line: 'Oi.' };
    const { ask } = robot('folha');
    await ask('me explica uma coisa aqui rapidinho por obséquio');
    expect(told[0]!.now.join(' ')).toContain('Na tela: a folha do que você escreve para a aula');
  });
  it('is in the Nuvem by itself, and comes out of it by the button, to go back when it is wanted', async () => {
    const { ask, answer, lesson, doing } = robot('folha');
    await ask('faz a avaliação do trimestre, quatro questões');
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
    await ask('a primeira questão mais fácil');
    expect(NUVEM.all()).toEqual([]);
    await doing(() => lesson().save());
    expect(NUVEM.all()).toEqual([`${PLACE}/${name}.docx`]);
  });
  it('is undone from another page too, as the last thing that was done', async () => {
    const { ask, answer } = robot();
    await ask('faz a avaliação do trimestre, quatro questões');
    await ask('oi');
    await ask('desfaz');
    await vi.waitFor(() => expect(answer().line).toMatch(/^Tirei da Nuvem/u));
    expect(NUVEM.all()).toEqual([]);
  });
  it('offers the column of the grade of an activity, for the classes of its title', async () => {
    const { ask, answer } = robot();
    await ask('faz a primeira atividade de crase, quatro questões');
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
    await ask('faz a avaliação do trimestre, quatro questões');
    const why = 'O OneDrive não respondeu. Tente de novo.';
    expect(answer().line).toBe(`Confira as contas. Não salvei na Nuvem. ${why}`);
    expect(answer().action).toBeUndefined();
    expect(lesson()).toMatchObject({ filed: null, filing: { state: 'none', why } });
  });
  it('asks which of the two it is, when only the teacher knows', async () => {
    const { ask, answer } = robot();
    await ask('cria uma atividade de arte');
    expect(answer().line).toBe('É a coluna da nota ou a folha para imprimir?');
    expect(answer().cards!.map(({ label }) => label)).toEqual([
      'Coluna de nota',
      'Folha para imprimir',
    ]);
    await ask('a folha');
    expect(answer().line).toBe('Qual é o título?');
    await ask('não');
    await ask('cria uma atividade de arte');
    await ask('a coluna');
    expect(answer().line).not.toMatch(/título|imprimir/u);
    expect(asked).toEqual([]);
    expect(told).toEqual([]);
  });
  it('leaves to the card of the new activity what is said while it is open, over the sheet too', async () => {
    const { ask, answer, work } = robot('folha');
    await ask('faz a primeira atividade de crase, quatro questões');
    await ask('cria uma atividade chamada Maquete valendo 2');
    expect(work().draft).toMatchObject({ name: 'Maquete' });
    await ask('vale 3');
    expect(work().draft).toMatchObject({ name: 'Maquete', worth: '3' });
    expect(asked).toHaveLength(1);
    expect(answer().line).not.toBe('Qual é o título?');
  });
  it('leaves to the file that is open what may be of it, and has the rest', async () => {
    let isOpen = true;
    const took = vi.fn(async (text: string) =>
      text.includes('dessa') ? { line: 'Fiz a prova B.', by: 'page' as const, cost: 0 } : null,
    );
    lendHand({
      ask: took,
      isOfFiles: () => true,
      mayBeOfFiles: () => true,
      isAtOnce: () => false,
      hasOpen: () => isOpen,
      notice: () => null,
      review: () => null,
      folder: () => null,
      drop: () => undefined,
    });
    const { ask, answer } = robot('nuvem');
    await ask('faz uma prova B dessa mesma coisa, só troca a ordem das questões');
    expect(answer().line).toBe('Fiz a prova B.');
    await ask('faz um texto sobre amizade');
    expect(took).toHaveBeenCalledTimes(2);
    expect(asked).toHaveLength(1);
    // With only the folder open, it is for the sheet at once.
    isOpen = false;
    await ask('faz um texto sobre coragem');
    expect(took).toHaveBeenCalledTimes(2);
    lendHand(null);
  });
  it('has only the paper when only that is asked for, saved, and is written under the title after', async () => {
    const { ask, answer, title, lesson } = robot('folha');
    await ask('cria a avaliação do trimestre, só o cabeçalho por enquanto');
    expect(asked).toEqual([]);
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(lesson().sheet).toHaveLength(1);
    expect(answer().line).toBe(THERE);
    expect(NUVEM.all()).toHaveLength(1);
    await ask('faz cinco questões sobre crase');
    expect(asked).toMatchObject([{ sheet: [{ id: 1, piece: { is: 'title' } }] }]);
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
  });
  it('has the trimester and the number of the folder that is open in the Nuvem', async () => {
    const id = NUVEM.add(NUVEM.add('top', 'ATIVIDADES 2027'), 'II TRIMESTRE');
    const second = ENDS.replace('I TRIMESTRE', 'II TRIMESTRE');
    NUVEM.add(id, `III ATIVIDADE ${second}.docx`.replace('–', '-'), new Blob(['de antes']));
    openFolder([NUVEM.things.get(id)!.parent, id], 'ATIVIDADES 2027 › II TRIMESTRE');
    const { ask, answer, title, touch } = robot('nuvem');
    await ask('faz uma atividade de crase, quatro questões');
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
    const { ask, answer, title } = robot('nuvem');
    await ask(text);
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
    const { ask, answer } = robot();
    await ask('faz uma atividade sobre crase, quatro questões');
    const [next] = answer().cards!;
    expect(next).toMatchObject({ id: 'next', label: 'Próxima atividade' });
    NUVEM.now.isAway = false;
    await ask('não');
    await ask('faz uma atividade sobre crase, quatro questões');
    await vi.waitFor(() => expect(answer().cards![0]!.label).toBe('I atividade do I trimestre'));
    expect(answer().cards![0]!.id).toBe(next!.id);
  });
});

describe('a new sheet', () => {
  /** What the clip does, and the X of the sheet. */
  const withHands = (page?: string) => {
    const its = robot(page);
    return {
      ...its,
      clip: () => its.doing(() => its.assistant().startLesson()),
      shut: () => its.doing(() => its.assistant().closeLesson()),
    };
  };
  const first = 'faz a avaliação do trimestre, duas questões';
  const file = (title: string) => `${PLACE}/${title.replace('–', '-')}.docx`;
  beforeEach(() => {
    questions = 1;
    history.replaceState(null, '', '#hoje');
  });
  it('is begun by the clip whatever there is, by its title, and the other stays in the Nuvem', async () => {
    const { ask, clip, answer, title, touch, lesson } = withHands('folha');
    await ask(first);
    await clip();
    expect(answer().line).toBe('Qual é o título?');
    await ask('o título é Treino de maio');
    expect([title(), lesson().sheet.length]).toEqual(['Treino de maio', 1]);
    expect(asked).toHaveLength(1);
    expect(NUVEM.all()).toContain(file(`AVALIAÇÃO ${ENDS}`));
    expect(NUVEM.all()).toContain(file('Treino de maio'));
    await clip();
    await touch(0);
    expect(lesson().sheet[0]!.piece).toMatchObject({ text: `I ATIVIDADE ${ENDS}`, of: 'activity' });
  });
  it('is begun by what is said too, with the title of another alone on the page', async () => {
    const { ask, clip, answer, title } = withHands('folha');
    await clip();
    await ask('Treino de maio');
    await ask('faz uma prova sobre crase, duas questões');
    expect(answer().line).toBe('Qual é o título?');
    expect(title()).toBe('Treino de maio');
  });
  it('has the other saved before, when it was only here, and says so', async () => {
    const { ask, answer } = withHands('folha');
    NUVEM.now.isAway = true;
    await ask(first);
    NUVEM.now.isAway = false;
    await ask('faz uma prova chamada Outra, duas questões');
    expect(NUVEM.all()).toContain(file(`AVALIAÇÃO ${ENDS}`));
    expect(answer().line).toBe(`${THERE} Salvei a anterior na Nuvem.`);
  });
  it('is what comes after the X and the portal opened again', async () => {
    const { ask, shut, lesson, unmount } = withHands('folha');
    await ask(first);
    await shut();
    expect(lesson().sheet).toEqual([]);
    const there = NUVEM.all();
    expect(there).toContain(file(`AVALIAÇÃO ${ENDS}`));
    unmount();
    const again = withHands();
    expect(again.lesson().sheet).toEqual([]);
    await again.clip();
    await again.ask('Treino de maio');
    expect(again.title()).toBe('Treino de maio');
    expect(NUVEM.all()).toEqual(expect.arrayContaining(there));
  });
  it('the X saves what is only here first, and while it cannot, the sheet stays', async () => {
    const { ask, shut, answer, lesson } = withHands('folha');
    NUVEM.now.isAway = true;
    await ask(first);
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
    await ask(first);
    await ask('desfaz');
    await shut();
    expect(answer().line).toBe('Fechei a folha. Ela não está na Nuvem.');
    expect(NUVEM.all()).toEqual([]);
    await doing(() => answer().action!.act());
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
  });
  it('is not one whose file was deleted, which asks before it is saved again', async () => {
    const { ask, answer, lesson, doing } = withHands('folha');
    await ask(first);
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
    await ask('a primeira questão mais difícil');
    expect([NUVEM.all(), lesson().filing.state]).toEqual([[], 'none']);
    await doing(() => lesson().save());
    expect(NUVEM.all()).toHaveLength(1);
  }, 12_000);
  it('is one file, with its answers, however it is called and changed', async () => {
    const { ask, shut, lesson } = withHands('folha');
    expected = 'Resposta pessoal.';
    await ask(first);
    expect(NUVEM.all()).toHaveLength(2);
    await ask('o título é Treino de maio');
    await vi.waitFor(() => expect(NUVEM.all()).toContain(file('Treino de maio')), 5000);
    await vi.waitFor(() => expect(lesson().filing.state).not.toBe('going'));
    questions = 3;
    await ask('agora me dá mais duas');
    await shut();
    expect(lesson().sheet).toEqual([]);
    expect(NUVEM.all()).toEqual([file('Treino de maio'), file('GABARITO - Treino de maio')]);
  }, 12_000);
  it('is never put in a second file by itself when somebody else changed the first', async () => {
    const { ask, answer, lesson, doing } = withHands('folha');
    await ask(first);
    const [thing] = [...NUVEM.things.values()].filter(({ body }) => body);
    const theirs = new Blob(['de outra pessoa']);
    Object.assign(thing!, { body: theirs, version: 9 });
    await act(async () => lesson().write(1, { is: 'title', text: 'Outra', of: 'test' }));
    await vi.waitFor(
      () => expect(answer().line).toMatch(/Salvo esta folha em outro arquivo\?$/u),
      5000,
    );
    await ask('a primeira questão mais difícil');
    expect(NUVEM.all()).toHaveLength(1);
    await doing(() => lesson().save());
    expect(NUVEM.all()).toHaveLength(2);
    expect(thing!.body).toBe(theirs);
  }, 12_000);
  it('is of what its title says, also in small letters', async () => {
    const { ask, clip, lesson } = withHands('folha');
    const kind = () => lesson().sheet[0]!.piece;
    await clip();
    await ask('atividade treino de maio');
    expect(kind()).toMatchObject({ text: 'Atividade treino de maio', of: 'activity' });
    await ask('o título é prova de maio');
    expect(kind()).toMatchObject({ of: 'test' });
    await ask('faz uma prova chamada Atividade de junho, duas questões');
    expect(kind()).toMatchObject({ text: 'Atividade de junho', of: 'activity' });
  });
  it('is asked for when what is said may not be of the one out of sight', async () => {
    const { ask, answer, touch } = withHands();
    await ask(first);
    meant = { do: 'lesson', of: '' };
    await ask('aquilo ficou muito fácil pra eles');
    expect(answer().line).toBe(`É para mudar a folha “AVALIAÇÃO ${ENDS}”?`);
    expect(asked).toHaveLength(1);
    await touch(0);
    expect(asked).toHaveLength(2);
  });
});
