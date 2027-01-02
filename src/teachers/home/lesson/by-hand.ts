import type { ActionV1, SheetPieceV1 } from '../../../../shared/teachers/assistant-v1';
import {
  LESSON_LINES_V1,
  LESSON_PIECES_V1,
  LESSON_TEXT_V1,
  withChangeV1,
  type LessonChangeV1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';

import { plainV1 } from '../../../../shared/teachers/names-v1';
import { asWords } from '../wordings';
import type { Filed } from './filing';
import type { Look } from './paper';
import type { Done } from './use-lesson';
import { titled as titledAs } from './titles';
import { pointsOf, summed, weight } from './worth';

/*
 * The sheet of a lesson as Claude is told of it, and what it writes there by itself: what the teacher dictated, and what
 * is put right (BN-DEC-213). What has to be made up is of who writes the lessons.
 */
const LETTERS = ['a', 'b', 'c', 'd'];
const KINDS = { title: 'título', section: 'parte', text: 'texto', item: 'item' } as const;
/** As much as is told of a piece, and in one line of all that is told. */
const PIECE_MOST = 1500;
const LINE_MOST = 3900;
type Question = Extract<LessonPieceV1, { is: 'question' }>;

function wordsOf(piece: LessonPieceV1): string {
  if (piece.is !== 'question') return `“${piece.text}”`;
  const { text, options, lines, answer } = piece;
  const ways = options.map((option, at) => `${LETTERS[at]}) ${option}`);
  const room = options.length ? '' : `(${lines} linhas para responder)`;
  return [`“${text}”`, ...ways, room, answer && `[resposta: ${answer}]`].filter(Boolean).join(' ');
}
/** Each piece with the number of its place; a question, with the one that is on the page too. */
export function toldLesson(sheet: LessonSheetV1, isInSight: boolean): string[] {
  if (!sheet.length) return [];
  let asked = 0;
  const lines = [`A folha${isInSight ? '' : ', que está em outra página'}, peça por peça:`];
  for (const [at, { piece }] of sheet.entries()) {
    const worth = (piece.is === 'question' || piece.is === 'title') && piece.worth;
    const name = piece.is === 'question' ? `questão ${++asked}` : KINDS[piece.is];
    const what = worth ? `${name} (vale ${pointsOf(worth)})` : name;
    const words = wordsOf(piece);
    const told = words.length > PIECE_MOST ? `${words.slice(0, PIECE_MOST)}… (continua)` : words;
    const line = `${at + 1}. ${what}: ${told}`;
    if (`${lines.at(-1)}\n${line}`.length > LINE_MOST) lines.push(line);
    else lines[lines.length - 1] += `\n${line}`;
  }
  return lines;
}

/** What the sheet is called, and where it is: to answer that, nothing has to be opened. */
export function sheetTold(
  { sheet, filed }: { sheet: LessonSheetV1; filed: Filed | null },
  { state }: { state: string },
): string | undefined {
  const title = sheet[0]?.piece;
  if (!title) return undefined;
  const many = sheet.filter(({ piece }) => piece.is === 'question').length;
  const names = filed?.papers.map(({ item }) => `“${item.name}”`).join(' e ');
  const file = names ? `, no arquivo ${names}` : '';
  const there = filed
    ? `Está salva na Nuvem, em ${filed.place}${file}, e o que muda nela vai para lá sozinho.`
    : 'Não está salva na Nuvem.';
  const where = state === 'going' ? 'Está indo agora para a Nuvem.' : there;
  return `Há uma folha com o que você escreveu para a aula: “${title.text}”, com ${many} questões. ${[summed(sheet)?.line, where].filter(Boolean).join(' ')}`;
}
/** What there was before the last change, which is still kept: each piece that is another now, or is not there any more. */
export function toldPast(sheet: LessonSheetV1, past: readonly LessonSheetV1[]): string[] {
  const last = past.at(-1);
  if (!last) return [];
  const now = new Set(sheet.map(({ piece }) => JSON.stringify(piece)));
  const gone = last.filter(({ piece }) => !now.has(JSON.stringify(piece)));
  const kept = `Está guardado como a folha era antes de cada mudança (${past.length}), e undo volta uma.`;
  const were = gone.map(({ piece }) => wordsOf(piece).slice(0, PIECE_MOST));
  const before = were.length ? ['Antes da última mudança havia:', ...were] : [];
  return [[kept, ...before].join('\n').slice(0, LINE_MOST)];
}
/** What was done to it, each thing with its number: to any of them it may go back. */
export function toldStory(all: readonly Done[]): string[] {
  if (all.length < 2) return [];
  const lines = all.map(({ id, at, by, line }) => {
    const when = new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const who = by && (by === 'robot' ? 'você' : 'o professor');
    return `${id + 1}) ${[when, who].filter(Boolean).join(', ')}: ${line}`;
  });
  const told = `Histórico da folha, e back em sheet volta a qualquer ponto:\n${lines.join('\n')}`;
  return [told.slice(0, LINE_MOST)];
}
/** "Aquela de antes era melhor, volta ela": what was there is wanted again, and nothing new. */
const WANTS_PAST = asWords(
  'desfa(?:z|ca|zer)|volt(?:a|ar|e)|retorn(?:a|ar|e)|restaur(?:a|ar|e)|(?:de|d?a) (?:antes|anterior)|como (?:era|estava|tava)',
);
export const wantsPast = (text: string): boolean => WANTS_PAST.test(plainV1(text));

/** What is not a question that can be answered, for Claude to put right. */
function wrongIn({ options, answer }: Question): string | null {
  if (!options.length) return null;
  if (options.length !== 4 || new Set(options).size !== 4)
    return 'Questão de marcar tem quatro alternativas, todas diferentes.';
  return LETTERS.includes(answer) ? null : 'Falta a letra certa em answer: resolva a questão.';
}
/** The lines there are to answer in, when nobody said how many. */
const ROOM = 4;
export const NEW: Question = {
  is: 'question',
  text: '',
  options: [],
  lines: ROOM,
  answer: '',
  why: '',
};
/** With what was said of it; what was not stays as it was, but for the answer of a question that is another one. */
function questionOf(given: SheetPieceV1, old: LessonPieceV1 | undefined): Question {
  const before = old?.is === 'question' ? old : { ...NEW, text: old?.text ?? '' };
  const isWritten = !given.options.length && given.lines > 0;
  const options = given.options.length || isWritten ? given.options : before.options;
  const text = given.text.trim() || before.text;
  const isSame = text === before.text && options.join('\n') === before.options.join('\n');
  const kept = isSame ? before : NEW;
  const said = given.answer.trim() || kept.answer;
  const answer = options.length ? said.toLowerCase().replace(/[^a-d]/gu, '') : said;
  return {
    is: 'question',
    text,
    options: [...options],
    lines: options.length ? 0 : Math.min(LESSON_LINES_V1, given.lines || before.lines),
    answer,
    why: answer === kept.answer ? kept.why : '',
    worth: weight(given.worth ?? before.worth),
  };
}
/** The piece as it is to be, or why it cannot be. */
function pieceOf(given: SheetPieceV1, old: LessonPieceV1 | undefined): LessonPieceV1 | string {
  if (old?.is === 'title') return 'O título se muda em title.';
  const { text, options, lines, answer, worth } = given;
  // Only its place was said.
  if (old && !text && !options.length && !lines && !answer && !worth) return old;
  const piece: LessonPieceV1 =
    given.is === 'question'
      ? questionOf(given, old)
      : { is: given.is, text: given.text.trim() || (old?.text ?? '') };
  if (!piece.text || piece.text.length > LESSON_TEXT_V1)
    return 'Uma peça veio sem texto, ou com texto demais.';
  return (piece.is === 'question' && wrongIn(piece)) || piece;
}
type Change = LessonChangeV1 | string;
const noPiece = (n: number) => `A folha não tem a peça ${n}.`;
function titled(sheet: LessonSheetV1, text: string, worth: number | undefined): Change[] {
  const old = sheet.find(({ piece }) => piece.is === 'title');
  if ((!text && !worth) || old?.piece.is !== 'title') return [];
  const named = text ? titledAs(old.piece, text) : old.piece;
  const piece = { ...named, worth: weight(worth ?? named.worth) };
  return [{ do: 'put', id: old.id, after: null, piece }];
}
function puts(sheet: LessonSheetV1, all: ActionV1<'sheet'>['put']): Change[] {
  let id = Math.max(0, ...sheet.map((one) => one.id));
  /** Two that go after the same piece stay in the order they came. */
  const last = new Map<number, number>();
  return all.flatMap((given): Change[] => {
    const old = sheet[given.n - 1];
    if (given.n && !old) return [noPiece(given.n)];
    const piece = pieceOf(given, old?.piece);
    if (typeof piece === 'string') return [piece];
    const isMoved = given.after > 0 && given.after !== given.n;
    if (old && !isMoved) return [{ do: 'put', id: old.id, after: null, piece }];
    const after = last.get(given.after) ?? sheet[given.after - 1]?.id ?? null;
    const own = old?.id ?? (id += 1);
    if (given.after) last.set(given.after, own);
    const put = { do: 'put', id: own, after, piece } as const;
    return old ? [{ do: 'drop', id: own }, put] : [put];
  });
}
const drops = (sheet: LessonSheetV1, all: readonly number[]): Change[] =>
  all.map((n) => {
    const old = sheet[n - 1];
    if (!old) return noPiece(n);
    return old.piece.is === 'title'
      ? 'O título não se apaga: mude em title.'
      : { do: 'drop', id: old.id };
  });
/** How it is to be on paper, of what was said: to fit in less of it, as many columns as that takes. */
export const lookAsked = ({ columns, space }: ActionV1<'sheet'>): Partial<Look> => ({
  ...((columns === 1 || columns === 2) && { columns }),
  ...(space === 'tight' && !columns && { columns: null }),
  ...(space && { space }),
});
/** The sheet as it is to be, or why it cannot be so. The places that are said are of the sheet as it is now. */
export function sheetAfter(
  sheet: LessonSheetV1,
  { title, put, drop, worth }: Pick<ActionV1<'sheet'>, 'title' | 'put' | 'drop' | 'worth'>,
): { sheet: LessonSheetV1 } | { why: string } {
  const changes = [...titled(sheet, title, worth), ...puts(sheet, put), ...drops(sheet, drop)];
  const why = changes.find((one) => typeof one === 'string');
  if (why) return { why };
  if (!changes.length) return { why: 'Nada mudou na folha.' };
  const next = (changes as LessonChangeV1[]).reduce((now, one) => withChangeV1(now, one), sheet);
  if (JSON.stringify(next) === JSON.stringify(sheet)) return { why: 'Nada mudou na folha.' };
  return next.length > LESSON_PIECES_V1 ? { why: 'A folha já está cheia.' } : { sheet: next };
}
