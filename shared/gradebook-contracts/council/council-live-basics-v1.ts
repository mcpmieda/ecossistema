/*
 * The Conselho ao vivo's rules that the phone page checks too, without zod: the page a teacher
 * opens from the QR loads only what it shows (BN-DEC-062).
 */

/** The room's code: six letters and digits without the ones read alike (no 0/O, 1/I/L, 5/S…). */
export const COUNCIL_LIVE_ALPHABET_V1 = 'ABCDEFGHJKMNPQRTUVWXYZ2346789';
export const COUNCIL_LIVE_LIMITS_V1 = Object.freeze({
  /** People in one room, those who only follow included. */
  participants: 60,
  /** A teacher's name as typed: short enough for every list and the room's name tags. */
  name: 13,
  /** The student's photo, a small JPEG as a data URL. */
  photo: 60_000,
  components: 40,
  /** Hours a room lives after it is opened: a whole day's meeting, opened early and with its
   * breaks, never ends by itself in the middle. */
  hours: 16,
});

/** Who is in a room: the teacher votes, the director breaks a tie and who only follows does neither;
 * the coordinator may give the vote to anyone, or take it. */
export const COUNCIL_LIVE_ROLES_V1 = ['teacher', 'director', 'observer'] as const;

/** The room's chairs (0–21: three rows, back to front) in the order people take them, spread out,
 * the middle of the front row last. The room gives each person one, the same on every screen. */
export const COUNCIL_LIVE_CHAIRS_V1 = [
  3, 10, 6, 0, 13, 19, 8, 1, 15, 11, 4, 20, 7, 12, 2, 16, 9, 14, 5, 21, 17, 18,
] as const;

const CODE_V1 = new RegExp(`^[${COUNCIL_LIVE_ALPHABET_V1}]{6}$`, 'u');
/** Whether a trimmed, upper-cased text is a room's code. */
export const isCouncilLiveCodeV1 = (value: string) => CODE_V1.test(value);
/** Whether a trimmed text is a teacher's name. */
export const isCouncilLiveNameV1 = (value: string) =>
  value.length >= 2 &&
  value.length <= COUNCIL_LIVE_LIMITS_V1.name &&
  // No markup, nor invisible or reversing characters (an "Ana" that looks like another).
  !/[<>\p{C}]/u.test(value);

/** A person's name as two are told apart: accents, case and spaces aside. */
export const councilLiveSameNameV1 = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
    .toLocaleLowerCase('pt-BR');

/** Which extras a card carries (its photo, each trimester, the year day by day, the disciplinary
 * records) for the student
 * shown, so the room sends them once to each phone: the phone says which it has. */
export function councilLiveExtrasKeyV1(
  card: {
    readonly classId: number;
    readonly studentId: number;
    readonly photo: string | null;
    readonly attendance?: unknown;
    readonly incidents?: unknown;
    readonly components: readonly { readonly terms?: unknown }[];
  } | null,
): string {
  if (!card) return '';
  const text = `${card.photo ?? ''}|${JSON.stringify(card.attendance ?? null)}|${JSON.stringify(card.incidents ?? null)}|${JSON.stringify(card.components.map((item) => item.terms ?? null))}`;
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++)
    hash = Math.imul(hash ^ (text.codePointAt(index) ?? 0), 0x01000193);
  return `${card.classId}:${card.studentId}:${(hash >>> 0).toString(36)}`;
}
/** A key as the phone sends it back. */
export const COUNCIL_LIVE_EXTRAS_KEY_V1 = /^\d{1,10}:\d{1,10}:[0-9a-z]{1,7}$/u;
