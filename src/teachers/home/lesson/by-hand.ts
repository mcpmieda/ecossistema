import type { ActionV1, SheetPieceV1 } from '../../../../shared/teachers/assistant-v1';
import {
  besideV1,
  blocksV1,
  LESSON_LINES_V1,
  LESSON_PIECES_V1,
  LESSON_TEXT_V1,
  repicturedV1,
  withChangeV1,
  withItsV1,
  type FigurePlaceV1,
  type FigureV1,
  type LessonChangeV1,
  type LessonPieceV1,
  type LessonSheetV1,
  type MadeV1,
} from '../../../../shared/teachers/lesson-sheet-v1';

import { chartToldV1, rowsAfterV1 } from '../../../../shared/teachers/charts-v1';
import { typedAddressV1 } from '../../../../shared/teachers/figures-v1';
import { mapOfV1 } from '../../../../shared/teachers/maps-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { asWords } from '../wordings';
import type { Filed } from './filing';
import { widthOf, type Look } from './paper';
import type { Done } from './use-lesson';
import { titled as titledAs } from './titles';
import { pointsOf, summed, weight } from './worth';

/*
 * The sheet of a lesson as Claude is told of it, and what it writes there by itself: what the teacher dictated, and what
 * is put right (BN-DEC-213). What has to be made up is of who writes the lessons.
 */
const LETTERS = ['a', 'b', 'c', 'd'];
const KINDS = {
  title: 'título',
  section: 'parte',
  text: 'texto',
  item: 'item',
  figure: 'figura',
} as const;
const PLACES = { over: 'antes', in: 'dentro', under: 'depois' } as const;
/** As much as is told of a piece, and in one line of all that is told. */
const PIECE_MOST = 1500;
const LINE_MOST = 3900;
type Question = Extract<LessonPieceV1, { is: 'question' }>;

const centimetres = (wide: number) => `${wide.toLocaleString('pt-BR')} cm de largura`;
/** What the page drew: a chart by its numbers, and a map as it is asked for. */
function madeTold(made: MadeV1, key = ''): string {
  if (made.is === 'drawing') return 'desenho seu';
  if (made.is === 'chart')
    return `chart: ${chartToldV1(made, true)}${made.hasValues ? '' : ', sem os números à mostra'}`;
  const { is, ...map } = made;
  return `${is}: ${JSON.stringify(map)}${key && `, e os números são: ${key}`}`;
}
function wordsOf(piece: LessonPieceV1): string {
  if (piece.is === 'figure') {
    const caption = piece.text ? `legenda “${piece.text}”` : 'sem legenda';
    const { page, isHidden } = piece.source ?? {};
    const source = page && `fonte ${typedAddressV1(page)}${isHidden ? ', escondida' : ''}`;
    const { made, key, alt } = piece;
    const drawn = made && madeTold(made, key);
    // Of a chart, and of a map, all there is was said.
    const shown = (!made || made.is === 'drawing') && alt && `[mostra: ${alt}]`;
    return [drawn, centimetres(piece.wide), caption, source, shown].filter(Boolean).join(', ');
  }
  if (piece.is !== 'question') return `“${piece.text}”`;
  const { text, options, lines, answer } = piece;
  const ways = options.map((option, at) => `${LETTERS[at]}) ${option}`);
  const room = options.length ? '' : `(${lines} linhas para responder)`;
  return [`“${text}”`, ...ways, room, answer && `[resposta: ${answer}]`].filter(Boolean).join(' ');
}
/** What each piece is: a question by the number that is on the page too, and a figure by the question it is in. */
function namesIn(sheet: LessonSheetV1): string[] {
  let asked = 0;
  return blocksV1(sheet).flatMap((block) => {
    const isAsked = block.some(({ piece }) => piece.is === 'question');
    if (isAsked) asked += 1;
    return block.map(({ piece }) => {
      if (piece.is === 'question') return `questão ${asked}`;
      const isIn = isAsked && piece.is === 'figure' && piece.at;
      return isIn ? `figura, ${PLACES[isIn]} da questão ${asked}` : KINDS[piece.is];
    });
  });
}
/** Each piece with the number of its place. */
export function toldLesson(sheet: LessonSheetV1, isInSight: boolean): string[] {
  if (!sheet.length) return [];
  const names = namesIn(sheet);
  const lines = [`A folha${isInSight ? '' : ', que está em outra página'}, peça por peça:`];
  for (const [at, { piece }] of sheet.entries()) {
    const worth = (piece.is === 'question' || piece.is === 'title') && piece.worth;
    const what = worth ? `${names[at]} (vale ${pointsOf(worth)})` : names[at];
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
/** What takes the caption off, as Claude is told. */
const OFF = /^apagar$/iu;
/** With what was said of it; what was not stays as it was. */
function figureOf({ text, figure = {} }: SheetPieceV1, old: FigureV1): FigureV1 {
  const said = text.trim();
  return {
    ...old,
    text: OFF.test(said) ? '' : said || old.text,
    alt: figure.alt?.trim() || old.alt,
    wide: widthOf(figure.wide || old.wide),
    ...(figure.source &&
      old.source && { source: { ...old.source, isHidden: figure.source === 'hide' } }),
  };
}
/** With what was said of it, for one that the teacher is to choose. */
export const asSaid = (given: SheetPieceV1) => (figure: FigureV1) => figureOf(given, figure);
/** The pictures that came for the figures that were asked for. */
export type Brought = ReadonlyMap<SheetPieceV1, FigureV1>;
type GivenFigure = NonNullable<SheetPieceV1['figure']>;
/** The chart, or the map, that it is to be: what was said of it, over what it was. */
export function madeAsked({ chart, map }: GivenFigure, old?: MadeV1): MadeV1 | null {
  if (map) {
    const was = old?.is === 'map' ? old : mapOfV1(map.of ?? 'bahia');
    const isOther = map.of !== undefined && map.of !== was.of;
    // The places of one are not in another.
    return { ...was, ...(isOther && { mark: [], paint: [] }), ...map, is: 'map' };
  }
  if (!chart) return null;
  const { rows = [], out = [], ...more } = chart;
  const blank = { kind: 'bars', title: '', unit: '', rows: [], hasValues: true } as const;
  const was = old?.is === 'chart' ? old : blank;
  return { ...was, ...more, rows: rowsAfterV1(was.rows, rows, out), is: 'chart' };
}
const madeIn = (sheet: LessonSheetV1, n: number): MadeV1 | undefined => {
  const piece = sheet[n - 1]?.piece;
  return piece?.is === 'figure' ? piece.made : undefined;
};
/** A figure with another picture, for it to be brought by the robot (`brought`) or chosen by the teacher (`chosen`): it has
 * to come before it goes in the sheet. The numbers of a new chart are for the teacher to look at first. */
export function howComes(
  sheet: LessonSheetV1,
  { is, n, figure = {} }: SheetPieceV1,
): 'brought' | 'chosen' | null {
  if (is !== 'figure' || figure.same) return null;
  const { file, draw, map, chart, find } = figure;
  if (file || draw || map || (chart && madeIn(sheet, n)?.is === 'chart')) return 'brought';
  return !n || find || chart ? 'chosen' : null;
}
/** The piece as it is to be, or why it cannot be. */
function pieceOf(
  given: SheetPieceV1,
  old: LessonPieceV1 | undefined,
  brought: FigureV1 | undefined,
): LessonPieceV1 | string {
  if (old?.is === 'title') return 'O título se muda em title.';
  const { text, options, lines, answer, worth, figure } = given;
  const picture = brought ?? (old?.is === 'figure' ? old : null);
  if (picture) {
    return figureOf(given, old?.is === 'figure' ? repicturedV1(old, picture) : picture);
  }
  // Only its place was said.
  if (old && !text && !options.length && !lines && !answer && !worth && !figure) return old;
  if (given.is === 'figure') return 'Essa peça não é uma figura.';
  const piece: LessonPieceV1 =
    given.is === 'question'
      ? questionOf(given, old)
      : { is: given.is, text: given.text.trim() || (old?.text ?? '') };
  if (!piece.text || piece.text.length > LESSON_TEXT_V1)
    return 'Uma peça veio sem texto, ou com texto demais.';
  return (piece.is === 'question' && wrongIn(piece)) || piece;
}
/** What is done to the sheet, or why it cannot be. */
type Change = ((sheet: LessonSheetV1) => LessonSheetV1) | string;
const one = (change: LessonChangeV1) => (sheet: LessonSheetV1) => withChangeV1(sheet, change);
const noPiece = (n: number) => `A folha não tem a peça ${n}.`;
function titled(sheet: LessonSheetV1, text: string, worth: number | undefined): Change[] {
  const old = sheet.find(({ piece }) => piece.is === 'title');
  if ((!text && !worth) || old?.piece.is !== 'title') return [];
  const named = text ? titledAs(old.piece, text) : old.piece;
  const piece = { ...named, worth: weight(worth ?? named.worth) };
  return [one({ do: 'put', id: old.id, after: null, piece })];
}
type Spot = { beside: number | null; at?: FigurePlaceV1 };
const AT = { before: 'over', inside: 'in', after: 'under' } as const;
/** Where a figure goes, of the piece in the place `n` and of what was said of it. With a place in a question and no piece,
 * it is of the last question: also of one that was just put. */
export function spotAt(
  sheet: LessonSheetV1,
  n: number,
  said: NonNullable<SheetPieceV1['figure']>['at'],
): Spot {
  const questions = said ? sheet.filter(({ piece }) => piece.is === 'question') : [];
  const piece = n ? sheet[n - 1] : questions.at(-1);
  if (!piece) return { beside: null };
  const question = blocksV1(sheet)
    .find((block) => block.includes(piece))
    ?.find((its) => its.piece.is === 'question');
  if (question) {
    const own = piece.piece.is === 'figure' ? piece.piece.at : undefined;
    return { beside: question.id, at: said ? AT[said] : (own ?? 'in') };
  }
  return { beside: (said === 'before' ? sheet[n - 2] : piece)?.id ?? null };
}
/** What is put there as the piece `own`; `old` when there was one. */
type Placing = { given: SheetPieceV1; own: number; old: LessonPieceV1 | undefined };
const isMoved = ({ n, after }: SheetPieceV1) => after > 0 && after !== n;
/** A figure goes to its place in the question it is put beside. */
function putsFigure(sheet: LessonSheetV1, figure: FigureV1, { given, own, old }: Placing): Change {
  const at = given.figure?.at;
  const stays = one({ do: 'put', id: own, after: null, piece: figure });
  if (old && !isMoved(given) && !at) return stays;
  const beside = isMoved(given) || !old ? given.after : given.n;
  return (now) => {
    const spot = spotAt(beside ? sheet : now, beside, at);
    // One that is of no question is beside nothing but itself.
    if (spot.beside === own) return stays(now);
    const put = [{ id: own, piece: { ...figure, at: spot.at } }];
    return besideV1(withChangeV1(now, { do: 'drop', id: own }), spot.beside, put);
  };
}
/** Any other goes after another one, or stays where it was. */
function putsPiece(
  sheet: LessonSheetV1,
  piece: LessonPieceV1,
  { given, own, old }: Placing,
  after: number | null,
): Change {
  const put = { do: 'put', id: own, after, piece } as const;
  // Its figures go with it: next to one of them it is where it was.
  const its = old ? withItsV1(sheet, own) : [];
  if (!old || !isMoved(given) || its.some(({ id }) => id === after)) return one(put);
  return (now) => {
    const moved = withItsV1(withChangeV1(now, put), own);
    return besideV1(withChangeV1(now, { do: 'drop', id: own }), after, moved);
  };
}
function puts(sheet: LessonSheetV1, all: ActionV1<'sheet'>['put'], brought: Brought): Change[] {
  let id = Math.max(0, ...sheet.map((its) => its.id));
  /** Two that go after the same piece stay in the order they came. */
  const last = new Map<number, number>();
  return all.map((given): Change => {
    const old = sheet[given.n - 1];
    if (given.n && !old) return noPiece(given.n);
    const same = sheet[(given.figure?.same ?? 0) - 1]?.piece;
    const picture = same?.is === 'figure' ? same : brought.get(given);
    const piece = pieceOf(given, old?.piece, picture);
    if (typeof piece === 'string') return piece;
    const placing = { given, own: old?.id ?? (id += 1), old: old?.piece };
    if (piece.is === 'figure') return putsFigure(sheet, piece, placing);
    const after = last.get(given.after) ?? sheet[given.after - 1]?.id ?? null;
    if (given.after) last.set(given.after, placing.own);
    return putsPiece(sheet, piece, placing, after);
  });
}
const drops = (sheet: LessonSheetV1, all: readonly number[]): Change[] =>
  all.map((n) => {
    const old = sheet[n - 1];
    if (!old) return noPiece(n);
    return old.piece.is === 'title'
      ? 'O título não se apaga: mude em title.'
      : one({ do: 'drop', id: old.id });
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
  brought: Brought = new Map(),
): { sheet: LessonSheetV1 } | { why: string } {
  const changes = [
    ...titled(sheet, title, worth),
    ...puts(sheet, put, brought),
    ...drops(sheet, drop),
  ];
  let next = sheet;
  for (const change of changes) {
    if (typeof change === 'string') return { why: change };
    next = change(next);
  }
  if (JSON.stringify(next) === JSON.stringify(sheet)) return { why: 'Nada mudou na folha.' };
  return next.length > LESSON_PIECES_V1 ? { why: 'A folha já está cheia.' } : { sheet: next };
}
