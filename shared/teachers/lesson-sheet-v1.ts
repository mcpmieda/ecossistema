import type { AsksLeftV1 } from './assistant-v1';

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
export type LessonPieceV1 =
  /** `worth`: what all of it is worth, in points, when that was said. */
  | { is: 'title'; text: string; of: LessonKindV1; worth?: number }
  | { is: 'section' | 'text' | 'item'; text: string }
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

/** The sheet after one more of what comes. */
export function withChangeV1(sheet: LessonSheetV1, change: LessonChangeV1): LessonSheetV1 {
  if (change.do === 'drop') return sheet.filter(({ id }) => id !== change.id);
  const { id, after, piece } = change;
  if (sheet.some((one) => one.id === id))
    return sheet.map((one) => (one.id === id ? { id, piece } : one));
  const at = sheet.findIndex((one) => one.id === after) + 1 || sheet.length;
  return [...sheet.slice(0, at), { id, piece }, ...sheet.slice(at)];
}
