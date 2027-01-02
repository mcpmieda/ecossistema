import type { AsksLeftV1 } from './assistant-v1';
import type { ChartV1 } from './charts-v1';
import type { DrawingV1 } from './drawing-v1';
import type { MapV1 } from './maps-v1';

/*
 * What the robot writes for a lesson (BN-DEC-200): an activity, a test, a lesson plan or a text, piece by piece, as it
 * comes. It is the teacher's alone: none of it goes to a student by itself.
 */
export const LESSON_KINDS_V1 = ['activity', 'test', 'plan', 'text'] as const;
export type LessonKindV1 = (typeof LESSON_KINDS_V1)[number];
/** What the file with the answers is called: this, and the name of the file they are of, which it goes with. */
export const LESSON_KEY_V1 = 'GABARITO - ';
/** How many pieces there are at the most, and how many letters in one. */
export const LESSON_PIECES_V1 = 200;
export const LESSON_TEXT_V1 = 6000;
/** Lines to answer in, in one question, at most. */
export const LESSON_LINES_V1 = 40;
/** Points that a sheet, or a question of it, is worth at most. */
export const LESSON_WORTH_V1 = 100;
/** How wide a figure may be, in centimetres: to the sides of the paper. */
export const FIGURE_WIDE_V1 = { least: 2, most: 20 } as const;
/** In the question it is of: over what is asked, between that and the answers, or under them. */
export const FIGURE_PLACES_V1 = ['over', 'in', 'under'] as const;
export type FigurePlaceV1 = (typeof FIGURE_PLACES_V1)[number];
/** What a figure is made of when the page draws it: it is drawn again when it changes. */
export type MadeV1 =
  ({ is: 'drawing' } & DrawingV1) | ({ is: 'chart' } & ChartV1) | ({ is: 'map' } & MapV1);
/** A picture on the sheet (BN-DEC-234). Its bytes are kept apart, by their `mark`: the sheet goes to the robot and to the
 * story of what was done to it, and they never do. */
export type FigureV1 = {
  is: 'figure';
  /** What is written under it, or nothing. */
  text: string;
  /** What is seen in it, for whoever does not see it. */
  alt: string;
  mark: string;
  /** How tall it is for each centimetre of its width. */
  tall: number;
  /** In centimetres: what does not fit in the column is made smaller there. */
  wide: number;
  /** In which place of the question beside it; without one it is of no question. */
  at?: FigurePlaceV1;
  /** The page of the internet it came from, which is written under it unless the teacher hides it. */
  source?: { page: string; isHidden?: boolean };
  made?: MadeV1;
  /** What each number in it stands for: for the teacher alone. */
  key?: string;
};
/** A figure with the picture of another one, in its own place and size, and as open about where it came from. */
export function repicturedV1(
  figure: FigureV1,
  { mark, tall, alt, source, made, key }: FigureV1,
): FigureV1 {
  const isHidden = figure.source?.isHidden;
  return { ...figure, mark, tall, alt, source: source && { ...source, isHidden }, made, key };
}
export type LessonPieceV1 =
  /** `worth`: what all of it is worth, in points, when that was said. */
  | { is: 'title'; text: string; of: LessonKindV1; worth?: number }
  | { is: 'section' | 'text' | 'item'; text: string }
  | FigureV1
  | {
      is: 'question';
      text: string;
      /** Four, of which one is right, or none: it is answered in writing, in so many `lines`. */
      options: string[];
      lines: number;
      /** For the teacher alone: the right letter, or what is expected, and why. */
      answer: string;
      why: string;
      /** In points, when that was said. */
      worth?: number;
    };
/** Each piece has a number of its own, which goes with it wherever it is moved to. */
export type LessonSheetV1 = readonly { id: number; piece: LessonPieceV1 }[];

export type LessonAskV1 = {
  /** As the teacher said it, with the names. */
  text: string;
  isSpoken: boolean;
  /** The class in sight, by its id: of it are the subject and the year. */
  about: string | null;
  /** What is on the page, to be changed; empty when it is to be written. */
  sheet: LessonSheetV1;
  /** What was said before it, the last at the end: what "isso" is, and what was asked of the teacher. */
  before: readonly { asked: string; said: string }[];
};
export type LessonChangeV1 =
  /** A piece as it is now or, when there was none of its number, a new one: after another or, without it, at the end. */
  | { do: 'put'; id: number; after: number | null; piece: LessonPieceV1 }
  | { do: 'drop'; id: number };
/** What comes of it, a line each. The `end` is the last of them. */
export type LessonEventV1 =
  | LessonChangeV1
  /** A figure goes there: for the teacher to choose among the ones that are found with these words; with `isDrawn`, as
   * they say that it is to be drawn; or the chart, or the map, that it is (`made`), for them to look at first. */
  | {
      do: 'find';
      text: string;
      isDrawn: boolean;
      made?: MadeV1;
      beside: number | null;
      at?: FigurePlaceV1;
    }
  | { do: 'say'; line: string }
  /** `away` is when it stopped on the way: what came is good. It is not `isWhole` when a part of it did not come. What
   * it `cost` is in millionths of a dollar. */
  | {
      do: 'end';
      state: 'written' | 'away';
      isWhole: boolean;
      left: AsksLeftV1;
      cost: number;
    }
  | { do: 'end'; state: 'over'; left: AsksLeftV1 }
  | { do: 'end'; state: 'off' };

const isOverV1 = (piece: LessonPieceV1) => piece.is === 'figure' && piece.at === 'over';
/** The sheet in what is never parted, on paper or when it is moved: a question with its figures, or a piece alone. */
export function blocksV1(sheet: LessonSheetV1): LessonSheetV1[] {
  const blocks: LessonSheetV1[number][][] = [];
  for (const one of sheet) {
    const { piece } = one;
    const at = piece.is === 'figure' ? piece.at : undefined;
    const last = blocks.at(-1) ?? [];
    const isAsked = last.some((its) => its.piece.is === 'question');
    const isOver = last.length > 0 && last.every((its) => isOverV1(its.piece));
    const goesOn = isOver && (piece.is === 'question' || at === 'over');
    if (goesOn || (isAsked && (at === 'in' || at === 'under'))) last.push(one);
    else blocks.push([one]);
  }
  return blocks;
}
/** With some more in it: beside a piece or, without it, at the end. What is not of a question goes after all of it. */
export function besideV1(
  sheet: LessonSheetV1,
  beside: number | null,
  some: LessonSheetV1,
): LessonSheetV1 {
  const isOver = some.every(({ piece }) => isOverV1(piece));
  const all = blocksV1(sheet).flatMap((block) => {
    if (!block.some(({ id }) => id === beside)) return block;
    // Right before the question, and after the ones that are already over it.
    const asked = isOver ? block.findIndex(({ piece }) => piece.is === 'question') : -1;
    const to = asked < 0 ? block.length : asked;
    return [...block.slice(0, to), ...some, ...block.slice(to)];
  });
  return all.length > sheet.length ? all : [...all, ...some];
}
/** What goes with a piece: with a question, its figures. */
export function withItsV1(sheet: LessonSheetV1, id: number): LessonSheetV1 {
  const block = blocksV1(sheet).find((some) => some.some((one) => one.id === id)) ?? [];
  const own = block.filter((one) => one.id === id);
  return own[0]?.piece.is === 'question' ? block : own;
}
/** The sheet after one more of what comes. */
export function withChangeV1(sheet: LessonSheetV1, change: LessonChangeV1): LessonSheetV1 {
  if (change.do === 'drop') {
    const gone = new Set(withItsV1(sheet, change.id).map(({ id }) => id));
    return sheet.filter(({ id }) => !gone.has(id));
  }
  const { id, after, piece } = change;
  return sheet.some((one) => one.id === id)
    ? sheet.map((one) => (one.id === id ? { id, piece } : one))
    : besideV1(sheet, after, [{ id, piece }]);
}
