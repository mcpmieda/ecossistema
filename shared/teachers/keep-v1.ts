/** The keep: what a teacher makes in the Lousa and in the Laboratório, in a store of the school's own (BN-DEC-237).
 * `?de=` says which of the two and `?id=` which one: a GET without the id lists them, with it brings one, a PUT saves it
 * and a DELETE takes it away for good. With `&miniatura` it is the small picture of it. */
export const TEACHERS_KEEP_PATH_V1 = '/api/gradebook/teachers-keep';
export type KeptKindV1 = 'quadros' | 'experimentos';

/** As much as one of them weighs, and its small picture. */
export const KEPT_BYTES_V1 = 1024 * 1024;
export const KEPT_PICTURE_BYTES_V1 = 30 * 1024;
/** What was put in the bin leaves for good after this long. */
export const KEPT_BIN_DAYS_V1 = 30;

/** What is known of one without opening it: the list is made of these. */
export type KeptHeadV1 = {
  title: string;
  /** Not finished, good to be shown to a class, or already made into an activity. */
  state: 'open' | 'approved' | 'made';
  /** How many screens it has. */
  pieces: number;
  /** The class or the year it is for, as the teacher reads it; empty when none was said. */
  for: string;
  /** The way it was drawn, so that the next ones are drawn in another. */
  style: string;
  /** When it went to the bin. */
  binned: string | null;
};
export type KeptV1 = KeptHeadV1 & {
  /** Made by the page, which may be without internet when it begins one. */
  id: string;
  /** When it was last saved. */
  changed: string;
  /** Goes back with the next save (`?marca=`): what somebody saved since then is never written over. */
  mark: string;
};

/** What a PUT brings. */
export type KeepAskV1 = { head: KeptHeadV1; piece: unknown };
export type KeepAnswerV1 =
  | { state: 'kept'; mark: string; changed: string }
  /** Saved from another device meanwhile: this one is kept beside it, as a copy. */
  | { state: 'changed-elsewhere' }
  /** The teacher's room is over, or the school's. */
  | { state: 'full' };
export type KeptListV1 = { state: 'listed'; all: readonly KeptV1[] };
export type KeptOneV1 = ({ state: 'here'; piece: unknown } & KeptV1) | { state: 'none' };
