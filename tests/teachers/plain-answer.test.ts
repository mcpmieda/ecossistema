// @vitest-environment jsdom
import { invented } from './invented-school';
import { expect, it } from 'vitest';
import { sheetAfter, toldLesson } from '../../src/teachers/home/lesson/by-hand';
import { isPlainAnswer } from '../../src/teachers/home/plain-answer';
import { openSchool } from '../../src/teachers/school';
import type { SheetPieceV1 } from '../../shared/teachers/assistant-v1';
import type { LessonSheetV1 } from '../../shared/teachers/lesson-sheet-v1';

openSchool(invented());
it('takes to the letter only what is an answer and nothing else', () => {
  const plain = ['Mapa do relevo', 'Folclore brasileiro', 'atividade teste', 'Segunda Guerra'];
  expect(plain.filter((one) => !isPlainAnswer(one))).toEqual([]);
  const talk = [
    'a opção um',
    'a segunda',
    'aquele de antes',
    'nenhum desses dois',
    'o que você sugeriu',
    'não foi isso que eu pedi',
    'apaga essa',
    'ah, vai naquela debaixo mesmo',
    'sei lá, alguma coisa de junho',
    'qual era mesmo?',
    '',
  ];
  expect(talk.filter((one) => isPlainAnswer(one))).toEqual([]);
});

const question = {
  is: 'question' as const,
  text: 'O que é lenda?',
  options: [] as string[],
  lines: 3,
};
const SHEET: LessonSheetV1 = [
  { id: 1, piece: { is: 'title', text: 'Lendas', of: 'activity' } },
  { id: 4, piece: { ...question, answer: 'Uma história.', why: 'Passa de boca em boca.' } },
  {
    id: 7,
    piece: {
      is: 'question',
      text: 'Qual é do mar?',
      options: ['Iara', 'Saci', 'Curupira', 'Cuca'],
      lines: 0,
      answer: 'a',
      why: 'Canta no rio.',
    },
  },
];
const NEW: SheetPieceV1 = {
  n: 0,
  after: 0,
  is: 'question',
  text: '',
  options: [],
  lines: 0,
  answer: '',
};
const put = (...all: Partial<SheetPieceV1>[]) =>
  sheetAfter(SHEET, { title: '', drop: [], put: all.map((one) => ({ ...NEW, ...one })) });
it('tells each piece by its place, and cuts none in two lines', () => {
  const [told] = toldLesson(SHEET, true);
  expect(told!.split('\n')).toEqual([
    'A folha, peça por peça:',
    '1. título: “Lendas”',
    '2. questão 1: “O que é lenda?” (3 linhas para responder) [resposta: Uma história.]',
    '3. questão 2: “Qual é do mar?” a) Iara b) Saci c) Curupira d) Cuca [resposta: a]',
  ]);
  const long = Array.from({ length: 30 }, (_, at) => ({
    id: at + 1,
    piece: { is: 'text' as const, text: 'x'.repeat(2000) },
  }));
  expect(toldLesson(long, true).every((line) => line.length <= 4000)).toBe(true);
  expect(toldLesson([], true)).toEqual([]);
});
it('puts each thing in its place, and leaves the rest as it was', () => {
  const after = put(
    { n: 2, text: 'O que é um mito?' },
    { text: 'Uma', after: 2 },
    { text: 'Outra', after: 2 },
  );
  const pieces = 'sheet' in after ? after.sheet : [];
  expect(pieces.map(({ id }) => id)).toEqual([1, 4, 8, 9, 7]);
  // Of another question, the answer that was there is not the right one.
  expect(pieces[1]!.piece).toEqual({
    ...question,
    text: 'O que é um mito?',
    answer: '',
    why: '',
  });
  expect(pieces[2]!.piece).toMatchObject({ text: 'Uma', lines: 4 });
  const fixed = put({ n: 3, answer: 'B)' });
  expect('sheet' in fixed && fixed.sheet[2]!.piece).toMatchObject({
    text: 'Qual é do mar?',
    answer: 'b',
    why: '',
  });
});
it('is a test or an activity as its new title says', () => {
  const title = 'AVALIAÇÃO DE ARTE DO I TRIMESTRE – 6º ANO';
  const after = sheetAfter(SHEET, { title, put: [], drop: [] });
  expect('sheet' in after && after.sheet[0]!.piece).toEqual({
    is: 'title',
    text: title,
    of: 'test',
  });
});
it('says why not, for Claude to put it right', () => {
  const why = (one: ReturnType<typeof sheetAfter>) => ('why' in one ? one.why : null);
  expect(why(put({ text: 'Marque.', options: ['a', 'b'] }))).toMatch(/quatro alternativas/u);
  expect(why(put({ text: 'Marque.', options: ['1', '2', '3', '4'] }))).toMatch(/letra certa/u);
  expect(why(put({ n: 9, text: 'Oi' }))).toBe('A folha não tem a peça 9.');
  expect(why(put({ n: 1, text: 'Oi' }))).toMatch(/title/u);
  expect(why(put({}))).toMatch(/sem texto/u);
  expect(why(put())).toBe('Nada mudou na folha.');
  expect(why(sheetAfter(SHEET, { title: '', put: [], drop: [1] }))).toMatch(/não se apaga/u);
});
