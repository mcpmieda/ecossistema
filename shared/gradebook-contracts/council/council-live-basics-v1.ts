/*
 * The Conselho ao vivo's rules that the phone page checks too, without zod: the page a teacher
 * opens from the QR loads only what it shows (BN-DEC-062).
 */

/** The room's code: six letters and digits without the ones read alike (no 0/O, 1/I/L, 5/S…). */
export const COUNCIL_LIVE_ALPHABET_V1 = 'ABCDEFGHJKMNPQRTUVWXYZ2346789';
export const COUNCIL_LIVE_LIMITS_V1 = Object.freeze({
  /** People in one room, those who only follow included. */
  participants: 60,
  /** A teacher's name as typed. */
  name: 60,
  /** The student's photo, a small JPEG as a data URL. */
  photo: 60_000,
  components: 40,
  /** Hours a room lives after it is opened. */
  hours: 8,
});

/** Who is in a room: who votes (everyone but who only follows) and the director, who also breaks a
 * tie. */
export const COUNCIL_LIVE_ROLES_V1 = [
  'teacher',
  'director',
  'vice',
  'coordinator',
  'observer',
] as const;

const CODE_V1 = new RegExp(`^[${COUNCIL_LIVE_ALPHABET_V1}]{6}$`, 'u');
/** Whether a trimmed, upper-cased text is a room's code. */
export const isCouncilLiveCodeV1 = (value: string) => CODE_V1.test(value);
/** Whether a trimmed text is a teacher's name. */
export const isCouncilLiveNameV1 = (value: string) =>
  value.length >= 2 && value.length <= COUNCIL_LIVE_LIMITS_V1.name && !/[\0<>]/u.test(value);
