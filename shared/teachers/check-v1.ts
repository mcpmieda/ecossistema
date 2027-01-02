/** A second look at what was written for a class, by a model that did not write it (BN-DEC-237): it says what may be wrong,
 * and never changes nor stops anything. */
export const TEACHERS_CHECK_PATH_V1 = '/api/gradebook/teachers-check';
/** As many as are looked at together, and as many letters in one. */
export const CHECKED_AT_ONCE_V1 = 20;
export const CHECKED_TEXT_V1 = 6000;

export type CheckedV1 = {
  /** The sum (SHA-256) of its text: the same one is never looked at twice. */
  mark: string;
  /** A question to mark or to write, with its answer; a text; or what is written on a screen. */
  of: 'choice' | 'written' | 'text' | 'screen';
  text: string;
};
export type CheckAskV1 = { topic: string; all: readonly CheckedV1[] };
export type CheckFoundV1 = { mark: string } & (
  | { isRight: true }
  /** In one line each: what is wrong, and how it would be right. */
  | { isRight: false; why: string; fix: string }
);
export type CheckAnswerV1 =
  | { state: 'checked'; found: readonly CheckFoundV1[] }
  /** There is nobody to look at it now, or the school turned it off. */
  | { state: 'away' | 'off' };
