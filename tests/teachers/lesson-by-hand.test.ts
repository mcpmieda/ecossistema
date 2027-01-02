// @vitest-environment jsdom
import { invented } from './invented-school';
import { expect, it } from 'vitest';
import { sheetAfter, toldLesson, toldStory } from '../../src/teachers/home/lesson/by-hand';
import { USUAL, type Look } from '../../src/teachers/home/lesson/paper';
import { storyOf } from '../../src/teachers/home/lesson/story';
import { split, summed, weighed, worthOf } from '../../src/teachers/home/lesson/worth';
import { openSchool } from '../../src/teachers/school';
import type { SheetPieceV1 } from '../../shared/teachers/assistant-v1';
import type { LessonSheetV1 } from '../../shared/teachers/lesson-sheet-v1';

openSchool(invented());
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
it('takes a piece to another place as it is, and says when nothing changed', () => {
  const idsOf = (after: ReturnType<typeof put>) =>
    'sheet' in after ? after.sheet.map(({ id }) => id) : after.why;
  // "Põe a 2 no começo": after the title.
  const first = put({ n: 3, after: 1 });
  expect(idsOf(first)).toEqual([1, 7, 4]);
  expect('sheet' in first && first.sheet[1]!.piece).toEqual(SHEET[2]!.piece);
  expect(idsOf(put({ n: 2, after: 3, text: 'E o que é mito?' }))).toEqual([1, 7, 4]);
  // "Duplica ela".
  expect(idsOf(put({ after: 2, text: 'O que é mito?' }))).toEqual([1, 4, 8, 7]);
  for (const same of [{ n: 3 }, { n: 3, after: 2 }, { n: 2, lines: 3, text: 'O que é lenda?' }])
    expect(idsOf(put(same))).toBe('Nada mudou na folha.');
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
it('tells in plain words what is another in a sheet, whoever changed it', () => {
  const now = (sheet: LessonSheetV1, look: Look = USUAL) =>
    storyOf({ sheet: SHEET, look: USUAL }, { sheet, look });
  const [title, first, second] = SHEET as [LessonSheetV1[0], LessonSheetV1[0], LessonSheetV1[0]];
  expect(now(SHEET)).toBeNull();
  expect(now([title, second, first])).toBe('Mudou a ordem');
  expect(now([title, first])).toBe('Saiu a questão 2');
  expect(now(SHEET, { columns: 2, space: 'tight' })).toBe('Duas colunas; menos espaço');
  const longer = { ...first, piece: { ...question, lines: 6, answer: 'Uma história.', why: '' } };
  expect(now([title, longer, second])).toBe('Mudou a questão 1 (linhas, resposta)');
  const many = [11, 12, 13, 14].map((id) => ({ ...first, id }));
  expect(now([...SHEET, ...many])).toBe('Peças novas: 4');
  const worth = many.map(({ id, piece }) => ({ id, piece: { ...piece, worth: 2 } }));
  const look = USUAL;
  expect(storyOf({ sheet: [title, ...many], look }, { sheet: [title, ...worth], look })).toBe(
    'Mudou valor em 4 questões',
  );
});
it('adds up what each question is worth, and says what does not close', () => {
  const [title, first] = SHEET as [LessonSheetV1[0], LessonSheetV1[0]];
  const three = [title, ...[4, 5, 6].map((id) => ({ ...first, id }))];
  const each = (sheet: LessonSheetV1) =>
    sheet.flatMap(({ piece }) => (piece.is === 'question' ? [piece.worth] : []));
  // Nothing was said: nothing is told, nor printed.
  expect([summed(three), worthOf(three)]).toEqual([null, undefined]);
  const ten = weighed(three, 10);
  expect(each(ten)).toEqual([3.4, 3.3, 3.3]);
  expect([summed(ten), worthOf(ten)]).toEqual([
    { line: 'As questões somam 10,0 pontos.', isRight: true },
    10,
  ]);
  expect(each(split(three, 0.25))).toEqual([0.09, 0.08, 0.08]);
  // With a worth of their own they stay, and it is said what there is between them and the whole.
  const eight = weighed(ten, 8);
  expect(each(eight)).toEqual([3.4, 3.3, 3.3]);
  expect(summed(eight)!.line).toBe('As questões somam 10,0 pontos: passam 2,0.');
  expect(summed(weighed(ten, 10.5))!.line).toBe('As questões somam 10,0 pontos: faltam 0,5.');
  expect(summed([...ten, { ...first, id: 9 }])).toEqual({
    line: 'As questões somam 10,0 pontos, e 1 de 4 sem valor.',
    isRight: false,
  });
  // Without the whole, it is what they add up to.
  const own = weighed(ten, undefined);
  expect([summed(own)!.isRight, worthOf(own)]).toEqual([true, 10]);
  expect(storyOf({ sheet: three, look: USUAL }, { sheet: ten, look: USUAL })).toBe(
    'Vale 10,0; mudou a questão 1 (valor); mudou a questão 2 (valor); mudou a questão 3 (valor)',
  );
});
it('takes the worth that Claude says, keeps it with the rest, and takes it off', () => {
  const after = (sheet: LessonSheetV1, worth?: number, ...all: Partial<SheetPieceV1>[]) => {
    const given = all.map((one) => ({ ...NEW, ...one }));
    const now = sheetAfter(sheet, { title: '', drop: [], put: given, worth });
    return 'sheet' in now ? now.sheet : [];
  };
  const five = after(SHEET, 5, { n: 2, worth: 3 }, { n: 3, worth: 2 });
  expect(toldLesson(five, true)[0]!.split('\n').slice(1)).toEqual([
    expect.stringMatching(/^1\. título \(vale 5,0\): “Lendas”/u),
    expect.stringMatching(/^2\. questão 1 \(vale 3,0\): “O que é lenda\?”/u),
    expect.stringMatching(/^3\. questão 2 \(vale 2,0\): “Qual é do mar\?”/u),
  ]);
  // Another text, and the same worth.
  expect(after(five, undefined, { n: 2, text: 'O que é um mito?' })[1]!.piece).toMatchObject({
    text: 'O que é um mito?',
    worth: 3,
  });
  const none = after(five, -1, { n: 2, worth: -1 }, { n: 3, worth: -1 });
  expect([summed(none), worthOf(none)]).toEqual([null, undefined]);
});
it('has each point of the story with its number, for Claude to go back to', () => {
  const at = new Date(2027, 0, 2, 9, 41).getTime();
  expect(toldStory([{ id: 0, at, by: null, line: 'Como começou' }])).toEqual([]);
  const [told] = toldStory([
    { id: 0, at, by: null, line: 'Como começou' },
    { id: 2, at, by: 'robot', line: 'Mudou a ordem' },
  ]);
  // By its own number, and not by its place: what has nothing to tell is left out.
  expect(told).toContain('1) 09:41: Como começou\n3) 09:41, você: Mudou a ordem');
});
