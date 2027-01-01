// @vitest-environment jsdom
import './invented-school';
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  LessonAskV1,
  LessonEventV1,
  LessonPieceV1,
  LessonSheetV1,
} from '../../shared/teachers/lesson-sheet-v1';
import { readWords } from '../../src/teachers/cloud/robot/words';
import { documentsOf } from '../../src/teachers/home/lesson/document';
import { LessonPage } from '../../src/teachers/home/lesson/lesson-page';
import { isLesson, keyIn } from '../../src/teachers/home/lesson/said';
import { useLesson } from '../../src/teachers/home/lesson/use-lesson';
import { filesIn } from '../../src/teachers/home/papers/zip';
import { SCHOOL } from '../../src/teachers/school';
import { jpeg } from '../support/jpeg-v1';

// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', NodeBlob);

const question = (text: string, more: object = {}): LessonPieceV1 => ({
  is: 'question',
  text,
  options: [],
  lines: 2,
  answer: 'sim',
  why: '',
  ...more,
});
const put = (id: number, piece: LessonPieceV1): LessonEventV1 => ({
  do: 'put',
  id,
  after: null,
  piece,
});
const TITLE = put(1, { is: 'title', text: 'Frações', of: 'test' });
const end = (more: object = {}): LessonEventV1 => ({
  do: 'end',
  state: 'written',
  isWhole: true,
  left: { many: 9, until: 'day', ending: false },
  cost: 8000,
  ...more,
});

describe('what is asked to be written', () => {
  it.each([
    'faz uma atividade sobre cadeia alimentar, cinco questões, pra casa',
    'cria uma prova de equação, dez de marcar, com gabarito',
    'monta pra mim um plano de aula da era Vargas, duas aulas',
    'escreve um textinho sobre amizade com perguntas',
    'quero dez questões de fração',
    'gera uma lista de exercícios de crase',
    'monta a avaliação do trimestre',
    'faz a primeira atividade de arte do sexto ano',
    'cria a 2ª atividade',
  ])('%s', (text) => expect(isLesson(text)).toBe(true));
  it.each([
    'cria uma atividade chamada Maquete valendo 5 pontos',
    'cria uma atividade de leitura valendo 3',
    'lança a prova de matemática',
    'quero ver as notas da prova de matemática',
    'faz a média da prova de português',
    'quem não fez a atividade sobre o relevo?',
    'cria uma prova',
    'cria a primeira atividade valendo 5 pontos',
    'faz a soma das notas da segunda atividade',
  ])('and not %s', (text) => expect(isLesson(text)).toBe(false));
  it('shows and hides the answers', () => {
    expect(keyIn('esconde o gabarito')).toBe('hide');
    expect(keyIn('mostra as respostas aí')).toBe('show');
    expect(keyIn('a dois mais fácil')).toBeNull();
  });
});

/** What went to the school, and a hand on what comes of it. */
let asked: LessonAskV1[] = [];
let tell: (...events: (LessonEventV1 | 'close' | 'fail')[]) => Promise<void>;
beforeEach(() => {
  localStorage.clear();
  asked = [];
  vi.stubGlobal('fetch', async (_: string, { body, signal }: RequestInit) => {
    asked.push(JSON.parse(String(body)) as LessonAskV1);
    let control!: ReadableStreamDefaultController<Uint8Array>;
    const stream = new ReadableStream<Uint8Array>({ start: (own) => void (control = own) });
    signal!.addEventListener('abort', () => control.error(new DOMException('', 'AbortError')));
    tell = (...events) =>
      act(async () => {
        for (const event of events) {
          if (event === 'close') control.close();
          else if (event === 'fail') control.error(new TypeError('network'));
          else {
            // In two halves, as the network may bring them.
            const bytes = new TextEncoder().encode(`${JSON.stringify(event)}\n`);
            control.enqueue(bytes.slice(0, 25));
            control.enqueue(bytes.slice(25));
          }
        }
        await new Promise((done) => setTimeout(done, 5));
      });
    return new Response(stream);
  });
});
afterEach(cleanup);

const [group] = SCHOOL.classes as [(typeof SCHOOL.classes)[number]];
const NEW = { isSpoken: false, about: group.id, isNew: true };
const CHANGE = { ...NEW, isNew: false };
const textsOf = (sheet: LessonSheetV1) => sheet.map(({ piece }) => piece.text);
function open() {
  const { result, unmount } = renderHook(() => useLesson());
  const ask = (text: string, how: typeof NEW) => {
    let came!: ReturnType<typeof result.current.ask>;
    act(() => void (came = result.current.ask(text, how)));
    return came;
  };
  return { lesson: () => result.current, ask, unmount };
}
/** A sheet with two questions. */
async function written() {
  const { ask, ...more } = open();
  const came = ask('uma prova', NEW);
  await tell(TITLE, put(2, question('Um?')), put(3, question('Dois?')), end(), 'close');
  await came;
  return { ask, ...more };
}

describe('the sheet', () => {
  it('fills as it comes, and is there again with the page opened anew', async () => {
    const { lesson, ask, unmount } = open();
    const came = ask('uma prova de fração', NEW);
    expect(asked).toEqual([
      { text: 'uma prova de fração', isSpoken: false, about: group.id, sheet: [] },
    ]);
    await tell(TITLE);
    expect(textsOf(lesson().sheet)).toEqual(['Frações']);
    expect(lesson().isWriting).toBe(true);
    await tell(put(2, question('Um?')), { do: 'say', line: 'Confira a 1.' }, end(), 'close');
    expect(await came).toEqual({ line: 'Confira a 1.', isDone: true, cost: 8000 });
    expect(lesson().isWriting).toBe(false);
    unmount();
    const again = open();
    expect(textsOf(again.lesson().sheet)).toEqual(['Frações', 'Um?']);
    expect(again.lesson().about).toBe(group.id);
  });
  it('sends what is there to be changed, and goes back in one step', async () => {
    const { lesson, ask } = await written();
    const came = ask('a dois mais fácil e tira a um', CHANGE);
    expect(asked[1]!.sheet.map(({ id }) => id)).toEqual([1, 2, 3]);
    await tell(put(3, question('Dois, fácil?')), { do: 'drop', id: 2 }, end(), 'close');
    await came;
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Dois, fácil?']);
    act(() => void lesson().undo());
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um?', 'Dois?']);
  });
  it('is changed by hand, a question with the other and not with what is between them', async () => {
    const { lesson } = await written();
    act(() => lesson().write(2, question('Um, outro?')));
    act(() => lesson().move(3, -1));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Dois?', 'Um, outro?']);
    // There is none before the first.
    act(() => lesson().move(3, -1));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Dois?', 'Um, outro?']);
    act(() => lesson().drop(3));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um, outro?']);
  });
  it('comes back when nothing of a new one came, and says why', async () => {
    const { lesson, ask } = await written();
    const over = ask('outra prova', NEW);
    expect(lesson().sheet).toEqual([]);
    await tell(
      { do: 'end', state: 'over', left: { many: 0, until: 'day', ending: true } },
      'close',
    );
    expect(await over).toMatchObject({ isDone: false, line: expect.stringContaining('Amanhã') });
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um?', 'Dois?']);
    const stopped = ask('outra prova', NEW);
    act(() => lesson().stop());
    await act(async () => expect(await stopped).toMatchObject({ line: '', isDone: false }));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um?', 'Dois?']);
  });
  it('keeps what came before the network went', async () => {
    const { lesson, ask } = open();
    const came = ask('uma prova', NEW);
    await tell(TITLE);
    await tell('fail');
    expect((await came).line).toBe('Parou no meio. O que já veio está aqui: peça o que falta.');
    expect(textsOf(lesson().sheet)).toEqual(['Frações']);
  });
  it('is of the last request, when another one comes before the end', async () => {
    const { lesson, ask } = await written();
    const first = ask('outra prova', NEW);
    const second = ask('a um mais difícil', CHANGE);
    await first;
    expect(asked[2]!.sheet.map(({ id }) => id)).toEqual([1, 2, 3]);
    await tell(put(2, question('Um, difícil?')), end({ isWhole: false }), 'close');
    expect((await second).line).toBe('Não veio tudo o que você pediu. Peça o que falta.');
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um, difícil?', 'Dois?']);
  });
});

describe('the page of the sheet', () => {
  const Page = ({ onAsk = vi.fn() }: { onAsk?: (text: string) => void }) => (
    <LessonPage lesson={useLesson()} onAsk={onAsk} onClose={vi.fn()} />
  );
  it('is written on, and asks by the number that is seen', async () => {
    await written();
    cleanup();
    const onAsk = vi.fn();
    render(<Page onAsk={onAsk} />);
    const words = screen.getByRole('textbox', { name: 'Enunciado da questão 2' });
    fireEvent.change(words, { target: { value: 'Dois, à mão? ' } });
    fireEvent.blur(words);
    expect(words).toHaveProperty('value', 'Dois, à mão?');
    // A question is taken out in its menu, and not by leaving it blank.
    fireEvent.change(words, { target: { value: ' ' } });
    fireEvent.blur(words);
    expect(words).toHaveProperty('value', 'Dois, à mão?');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Mudar a questão 2' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mais fácil' }));
    expect(onAsk).toHaveBeenCalledWith('deixa a questão 2 mais fácil');
    await user.click(screen.getByRole('button', { name: 'Esconder gabarito' }));
    expect(screen.queryByRole('textbox', { name: 'Resposta da questão 1' })).toBeNull();
  });
});

describe('the Word documents', () => {
  const file = readFileSync('src/teachers/cloud/assets/novo.docx');
  const blank = file.buffer.slice(
    file.byteOffset,
    file.byteOffset + file.byteLength,
  ) as ArrayBuffer;
  const SHEET: LessonSheetV1 = [
    { id: 1, piece: { is: 'title', text: 'Prova: 1/2 & "metades"', of: 'test' } },
    {
      id: 2,
      piece: question('Qual é < 1?', {
        options: ['1/2', '2', '3', '4'],
        lines: 0,
        answer: 'a',
        why: '1 em 2.',
      }),
    },
    { id: 3, piece: question('Explique.\nCom suas palavras.', { answer: '' }) },
  ];
  const about = { teacher: 'Helena Duarte', of: '8A · Português', letterhead: null };
  const linesOf = async (body: Blob) => {
    const item = { name: 'a.docx' } as Parameters<typeof readWords>[0];
    const { lines } = await readWords(item, async () => body.arrayBuffer());
    return lines.map(([, text]) => text);
  };
  it('have the sheet without the answers, and those in another one', async () => {
    const [sheet, answers] = await documentsOf(blank, SHEET, about, 'apart');
    expect([sheet!.name, answers!.name]).toEqual([
      'Prova 1 2 & metades.docx',
      'Prova 1 2 & metades (gabarito).docx',
    ]);
    const lines = await linesOf(sheet!.body);
    expect(lines.slice(2)).toEqual([
      'Prova: 1/2 & "metades"',
      '1. Qual é < 1?',
      'a) 1/2',
      'b) 2',
      'c) 3',
      'd) 4',
      '2. Explique. Com suas palavras.',
    ]);
    expect(lines.join()).not.toContain('1 em 2.');
    expect((await linesOf(answers!.body)).slice(1)).toEqual([
      '1. a 1 em 2.',
      '2. Resposta pessoal.',
    ]);
  });
  it('have them at the end, on a page of their own, or not at all, with lines to write on', async () => {
    const [whole, ...more] = await documentsOf(blank, SHEET, about, 'end');
    expect(more).toEqual([]);
    expect((await linesOf(whole!.body)).slice(-3)).toEqual([
      'Gabarito',
      '1. a 1 em 2.',
      '2. Resposta pessoal.',
    ]);
    const xml = await filesIn(await whole!.body.arrayBuffer())
      .find(({ name }) => name === 'word/document.xml')!
      .text();
    expect(xml.match(/w:leader="underscore"/gu)).toHaveLength(2);
    expect(xml).toContain('<w:pageBreakBefore/>');
    const [alone] = await documentsOf(blank, SHEET, about, 'none');
    expect(await linesOf(alone!.body)).not.toContain('Gabarito');
  });
  it('have the letterhead of the school in what a student gets, when it can be printed', async () => {
    const letterhead = jpeg(2000, 255, 4096);
    const inside = async (sheet: LessonSheetV1, image: typeof letterhead | null) => {
      const [made] = await documentsOf(blank, sheet, { ...about, letterhead: image }, 'none');
      return new Map(filesIn(await made!.body.arrayBuffer()).map((one) => [one.name, one]));
    };
    const files = await inside(SHEET, letterhead);
    expect([...files.keys()].at(-1)).toBe('word/media/timbre.jpeg');
    expect(await files.get('word/document.xml')!.text()).toContain('<a:blip r:embed="timbre"/>');
    expect(await files.get('word/_rels/document.xml.rels')!.text()).toContain(
      'Target="media/timbre.jpeg"',
    );
    const plan: LessonSheetV1 = [
      { id: 1, piece: { is: 'title', text: 'Plano', of: 'plan' } },
      ...SHEET.slice(1),
    ];
    expect((await inside(plan, letterhead)).has('word/media/timbre.jpeg')).toBe(false);
    expect((await inside(SHEET, jpeg(900, 900, 4096))).has('word/media/timbre.jpeg')).toBe(false);
  });
});
