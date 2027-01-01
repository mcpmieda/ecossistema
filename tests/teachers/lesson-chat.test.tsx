// @vitest-environment jsdom
import { NOW } from './invented-school';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AssistantActionV1, AssistantRequestV1 } from '../../shared/teachers/assistant-v1';
import type { LessonAskV1 } from '../../shared/teachers/lesson-sheet-v1';
import { useAssistant } from '../../src/teachers/home/assistant';
import { useLesson } from '../../src/teachers/home/lesson/use-lesson';
import { useNotebook } from '../../src/teachers/home/notebook';
import { classTerm, SCHOOL } from '../../src/teachers/school';
import { subjectName } from '../../src/teachers/subjects';

const [group] = SCHOOL.classes as [(typeof SCHOOL.classes)[number]];
const termOf = (id: string) =>
  classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
/** What the Nuvem answers of a folder. */
let cloud: () => Response | Promise<Response>;
const folder = (...names: string[]) =>
  Response.json({
    state: 'folder',
    name: '',
    way: [],
    isCut: false,
    isReadOnly: false,
    web: null,
    items: names.map((name) => ({
      id: name,
      name,
      kind: name.endsWith('.docx') ? 'file' : 'folder',
    })),
  });
/** How many questions come, each with room to write. */
let questions = 0;
/** What Claude takes the words that the page does not know for, and what it was told of the page. */
let meant: AssistantActionV1;
let told: AssistantRequestV1[] = [];
/** What was asked to be written. */
let asked: LessonAskV1[] = [];
beforeEach(() => {
  localStorage.clear();
  location.hash = '#notas';
  asked = [];
  questions = 0;
  told = [];
  cloud = () => new Response(null, { status: 503 });
  vi.stubGlobal('fetch', async (address: string, options?: RequestInit) => {
    if (address.includes('teachers-cloud')) return cloud();
    if (address.includes('pedido=1')) {
      told.push(JSON.parse(String(options!.body)) as AssistantRequestV1);
      const left = { many: 9, until: 'day', ending: false };
      return Response.json({ state: 'read', action: meant, left, cost: 1000 });
    }
    // What else is told to the school.
    if (!address.includes('folha=1')) return Response.json({});
    asked.push(JSON.parse(String(options!.body)) as LessonAskV1);
    const lines = [
      {
        do: 'put',
        id: 1,
        after: null,
        piece: { is: 'title', text: 'O nome que a IA deu', of: 'test' },
      },
      ...Array.from({ length: questions }, (_, at) => ({
        do: 'put',
        id: at + 2,
        after: null,
        piece: {
          is: 'question',
          text: 'Explique com as suas palavras.',
          options: [],
          lines: 4,
          answer: '',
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
afterEach(() => void vi.unstubAllGlobals());

function robot(page = 'notas') {
  const { result } = renderHook(() => {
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
      onBook: () => ({ line: '' }),
      onParts: () => undefined,
      onNear: () => undefined,
      lesson,
      notebook: useNotebook(),
    });
    return { lesson, assistant };
  });
  const ask = (text: string) => act(async () => void (await result.current.assistant.ask(text)));
  const title = () => result.current.lesson.sheet[0]?.piece.text;
  const answer = () => result.current.assistant.answer;
  return { ask, title, answer, lesson: () => result.current.lesson };
}
const ENDS = `DE ${subjectName(group.subject).toUpperCase()} DO I TRIMESTRE – ${group.label[0]}º ANO`;

describe('what the robot writes for a lesson', () => {
  it('asks for the title of a test, and has the one of the school to be touched', async () => {
    const { ask, title, answer } = robot();
    await ask('faz uma prova de crase, quatro questões');
    expect(asked).toEqual([]);
    expect(answer().line).toBe('Qual é o título?');
    expect(answer().cards!.map(({ label }) => label)).toEqual([
      'Avaliação do I trimestre',
      'Próxima atividade',
    ]);
    await act(async () => void (await answer().cards![0]!.act!()));
    expect(asked).toEqual([
      {
        text: 'faz uma prova de crase, quatro questões',
        isSpoken: false,
        about: group.id,
        sheet: [],
      },
    ]);
    expect(title()).toBe(`AVALIAÇÃO ${ENDS}`);
    expect(location.hash).toBe('#folha');
    expect(answer()).toMatchObject({ kind: 'said', line: 'Confira as contas.' });
  });
  it('has the number of the next activity when the folder of the trimester tells it', async () => {
    const levels = [
      folder(`ATIVIDADES ${SCHOOL.year}`),
      folder('I TRIMESTRE'),
      folder(`II ATIVIDADE ${ENDS}.docx`, 'Lista de livros.docx'),
    ];
    cloud = () => levels.shift()!;
    const { ask, title, answer } = robot();
    await ask('faz uma atividade de crase, quatro questões');
    await vi.waitFor(() => expect(answer().cards![0]!.label).toBe('III atividade do I trimestre'));
    await act(async () => void (await answer().cards![0]!.act!()));
    expect(title()).toBe(`III ATIVIDADE ${ENDS}`);
  });
  it('asks for the number when it cannot be counted, and never guesses it', async () => {
    const { ask, title, answer } = robot();
    await ask('faz uma atividade de crase, quatro questões');
    await act(async () => void (await answer().cards![0]!.act!()));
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
    expect(answer().line).toBe('Confira as contas. No papel, passa de uma folha.');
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
    const { ask, answer, lesson } = robot();
    await ask('monta a avaliação do trimestre com 40 questões');
    await act(async () => void (await answer().cards![0]!.act!()));
    expect(lesson().look.space).toBe('tight');
    expect(answer().line).toMatch(/^No papel: /u);
    questions = 3;
    await ask('monta a avaliação do trimestre com três questões');
    expect(answer()).toMatchObject({ line: 'Confira as contas.', cards: undefined });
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
    expect(asked).toEqual([{ text, isSpoken: false, about: group.id, sheet: [] }]);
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
    await ask('aquilo ficou muito fácil pra eles');
    expect(told[1]!.now).toContain('Há uma folha com o que você escreveu para a aula.');
    expect(asked[1]!.sheet).toHaveLength(1);
  });
  it('tells Claude which page it is', async () => {
    meant = { do: 'say', line: 'Oi.' };
    const { ask } = robot('folha');
    await ask('me explica uma coisa aqui rapidinho por obséquio');
    expect(told[0]!.now.join(' ')).toContain('Na tela: a folha do que você escreve para a aula');
  });
});
