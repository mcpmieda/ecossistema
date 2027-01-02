import {
  FIGURE_WIDE_V1,
  type FigureV1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';

/*
 * How a test is on paper, in centimetres and in points: as in 28 of the school's own, of 11 teachers, in 2026. A thin
 * margin and, when it takes fewer sides, two columns: the school saves paper. What is never saved is the room a child
 * writes in.
 */
export const PAPER = {
  wide: 21,
  tall: 29.7,
  margin: 0.5,
  letterhead: 2.5,
  /** Whose it is, in two lines: where the subject, the worth and the class begin, and the day under the class. */
  fields: { stops: [7.5, 13.2, 16], tall: 1.9, letter: 8 },
  title: 14,
  letter: 11,
  /** Between the columns. */
  gap: 1.25,
  /** From one line to write on to the next. */
  line: 0.75,
} as const;
/** To fit in fewer sides, as some of them do. */
const TIGHT = { letter: 10, gap: 0.6, line: 0.65 };
/** A plan and a text have room around them. */
export const ROOMY_MARGIN = 2;

/** As the teacher asked for it on paper; without `columns`, as many as take fewer sides. */
export type Look = { columns: 1 | 2 | null; space: 'tight' | 'usual' | 'wide' };
export const USUAL: Look = { columns: null, space: 'usual' };
export type Measures = { columns: 1 | 2; letter: number; gap: number; line: number; more: number };

/** In centimetres. */
export const POINT = 2.54 / 72;
/** A letter of Arial, on average, and a line of it, for each point of its size. */
const LETTER = 0.5 * POINT;
export const LINE = 1.15 * POINT;
const linesOf = (text: string, wide: number, letter: number) =>
  text
    .split('\n')
    .reduce((sum, line) => sum + Math.max(1, Math.ceil((line.length * letter * LETTER) / wide)), 0);
/** With more than this under it, a question and its figure would not be on one page. */
const TALLEST = 20;
/** What is written under a figure, and where it came from: that is as small as the school wants it, and no smaller. */
export const CAPTION = 9;
export const SOURCE = 5;
/** How large a figure is in a column of that width, in centimetres: all of it, in its own shape. */
export function sizeIn(column: number, { wide, tall }: Pick<FigureV1, 'wide' | 'tall'>) {
  const own = Math.min(wide, column, TALLEST / tall);
  return { wide: own, tall: own * tall };
}
/** A width that a figure may have, in tenths of a centimetre. */
export const widthOf = (wide: number) =>
  Math.round(Math.min(FIGURE_WIDE_V1.most, Math.max(FIGURE_WIDE_V1.least, wide)) * 10) / 10;
/** How wide a column is. */
export const columnWide = ({ columns, gap }: Pick<Measures, 'columns' | 'gap'>) =>
  (PAPER.wide - 2 * PAPER.margin - gap * (columns - 1)) / columns;
/** How tall a piece is, about. */
function tallOf(piece: LessonPieceV1, wide: number, { letter, line, more }: Measures): number {
  const row = letter * LINE;
  const text = (words: string) => linesOf(words, wide, letter) * row;
  if (piece.is === 'figure') return sizeIn(wide, piece).tall + (piece.text ? 2 : 1) * row;
  if (piece.is !== 'question') return text(piece.text) + row;
  const options = piece.options.reduce((sum, option) => sum + text(option), 0);
  return text(piece.text) + options + roomOf(piece, more) * line + row;
}
/** How many lines there are to write on. */
export const roomOf = (
  { options, lines }: { options: readonly string[]; lines: number },
  more = 0,
) => (options.length || !lines ? 0 : lines + more);
const measuresOf = (columns: 1 | 2, space: Look['space']): Measures => ({
  columns,
  more: space === 'wide' ? 2 : 0,
  ...(space === 'tight' ? TIGHT : PAPER),
});
/** How many sides it takes, about: what is in Word is only known in Word. */
export function sidesOf(sheet: LessonSheetV1, measures: Measures): number {
  const wide = columnWide(measures);
  const side = PAPER.tall - 2 * PAPER.margin;
  const top = PAPER.letterhead + PAPER.fields.tall + PAPER.title * 2.2 * POINT;
  const all = sheet.reduce((sum, { piece }) => sum + tallOf(piece, wide, measures), 0);
  return Math.ceil((top + all / measures.columns) / side);
}
/** The measures of a sheet, in the look it was asked for. */
export function measured(sheet: LessonSheetV1, { columns, space }: Look): Measures {
  const [one, two] = [measuresOf(1, space), measuresOf(2, space)];
  if (columns) return columns === 1 ? one : two;
  const sides = sidesOf(sheet, one);
  // In one sheet of paper, front and back, it is easier to read from side to side.
  const isShort = sides <= 2 && space !== 'tight';
  return !isShort && sidesOf(sheet, two) < sides ? two : one;
}
/** "No papel: duas colunas, uns 2 lados." */
export function laidOut(sheet: LessonSheetV1, look: Look): string {
  const measures = measured(sheet, look);
  const sides = sidesOf(sheet, measures);
  const columns = measures.columns === 2 ? 'duas colunas' : 'uma coluna';
  return `No papel: ${columns}, cerca de ${sides} ${sides === 1 ? 'lado' : 'lados'}.`;
}
/** A test and an activity are for the students, on the school's paper; a plan and a text, for the teacher. */
export function isGiven(sheet: LessonSheetV1): boolean {
  const first = sheet.find(({ piece }) => piece.is === 'title')?.piece;
  return first?.is === 'title' && (first.of === 'test' || first.of === 'activity');
}
type OnPaper = { sheet: LessonSheetV1; look: Look };
/** How wide what is written has to fit in. */
export const acrossOf = ({ sheet, look }: OnPaper) =>
  isGiven(sheet) ? columnWide(measured(sheet, look)) : PAPER.wide - 2 * ROOMY_MARGIN;
/** Whether what a student gets takes more than one sheet of paper, and may still be tightened. */
export function passesOne({ sheet, look }: OnPaper): boolean {
  return isGiven(sheet) && look.space !== 'tight' && sidesOf(sheet, measured(sheet, look)) > 2;
}
