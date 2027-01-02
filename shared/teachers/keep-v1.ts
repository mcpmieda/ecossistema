/** The keep: what a teacher makes in the Lousa and in the Laboratório, in a store of the school's own (BN-DEC-237).
 * `?de=` says which of the two and `?id=` which one: a GET without the id lists them, with it brings one, a PUT saves it
 * and a DELETE takes it away for good. With `&miniatura` it is the small picture of it (WebP or, from an iPhone, JPEG). */
export const TEACHERS_KEEP_PATH_V1 = '/api/gradebook/teachers-keep';
export type KeptKindV1 = 'quadros' | 'experimentos';

/** As much as one of them weighs, its small picture, and all that a teacher has in the store. */
export const KEPT_BYTES_V1 = 1024 * 1024;
export const KEPT_PICTURE_BYTES_V1 = 30 * 1024;
export const KEPT_ROOM_BYTES_V1 = 100 * 1024 * 1024;
/** In letters, the longest of each: they go beside the piece, where there is little room. */
export const KEPT_HEAD_LETTERS_V1 = { title: 200, for: 80, style: 80 } as const;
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
  /** When it went to the bin, by the clock of the device: how long it stays there goes by the school's. */
  binned: string | null;
};
export type KeptV1 = KeptHeadV1 & {
  /** Made by the page, which may be without internet when it begins one. */
  id: string;
  /** When it was last saved. */
  changed: string;
  /** Of the save it is as of. The next one says over which it goes (`?marca=`, none when it is new): what somebody saved
   * since then is never written over. */
  mark: string;
};
/** In the list, also the version of its small picture, which goes in the address of it; null while there is none. */
export type KeptListedV1 = KeptV1 & { picture: string | null };

/** What a PUT brings. The page makes the mark of each save: one that got there without an answer is known when it comes
 * again, and is not taken for somebody else's. */
export type KeepAskV1 = { head: KeptHeadV1; piece: unknown; mark: string };
/** There is another save there than the one the page knows of, or none any more. */
type ElsewhereV1 = { state: 'changed-elsewhere'; mark: string | null };
export type KeepAnswerV1 =
  | { state: 'kept'; mark: string; changed: string }
  /** This one is kept beside it, as a copy. */
  | ElsewhereV1
  /** The teacher's room is over. */
  | { state: 'full' };
export type KeptGoneV1 = { state: 'gone' } | ElsewhereV1;
/** `none`: it has no piece to be the picture of. */
export type KeptPictureV1 = { state: 'kept'; picture: string } | { state: 'none' };
export type KeptListV1 = { state: 'listed'; all: readonly KeptListedV1[] };
export type KeptOneV1 = { state: 'here'; kept: KeptV1; piece: unknown } | { state: 'none' };
