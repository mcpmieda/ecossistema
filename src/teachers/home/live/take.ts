import type { Hearing } from '../hearing';
import { asAsked, withoutEnd } from '../question-mark';
import { isOfRoom, meantBy, orderIn } from './for-robot';
import { goesOn } from './turn';

/** How the page reads what was heard, without doing any of it. */
export type LiveRead = {
  /** None when nothing else is needed to obey it. */
  hearing: Hearing | null;
  /** All of it is understood here. */
  isClear: boolean;
};
/** What is done with something that was heard while it is live. */
export type Taken =
  /** To be obeyed, with what was said right before it when it only goes on from it. */
  | { do: 'ask'; text: string }
  /** Said to somebody else, it seems: it is shown, and is a touch away. */
  | { do: 'show'; text: string }
  /** "Não", with nothing asked, throws no grade away: it takes the word. */
  | { do: 'keep' }
  | { do: 'hold' | 'end' | 'stop' | 'nothing' };
type Now = {
  read: (text: string) => LiveRead;
  /** The robot asked something. */
  isAsked: boolean;
  /** Grades wait to be saved. */
  isWaiting: boolean;
  /** How long ago the last request was taken, in ms. */
  sinceLast: number;
  /** What was taken a moment before. */
  before: string | null;
};
const YES_ALONE = [
  /^(?:sim|t[áa](?: bom)?|ok|certo|isso(?: mesmo)?|é|confirm\p{L}*|beleza)[\s.!]*$/iu,
  /^(?:sim,? )?(?:quero|pode)(?:,? sim)?[\s.!]*$/iu,
];
const NO_ALONE =
  /^(?:n[ãa]o|nada|deixa(?: pra l[áa])?|esque[cç]\p{L}*|cancela\p{L}*|apaga\p{L}*)[\s.!]*$/iu;
/** What Whisper also writes over a noise. */
const THANKS_ALONE = /^(?:muito )?obrigad[oa][\s.!]*$/iu;
/** A question of the robot is of whoever answers it soon, and so is a thank you. */
const SOON_MS = 15_000;
const ORDERS = { noise: 'nothing', hold: 'hold', end: 'end', stop: 'stop' } as const;

/** What needs no reading: an order to the live voice itself, and the words that anybody in the room may say. */
function shortOf(said: string, { isAsked, isWaiting, sinceLast }: Now): Taken | null {
  const order = orderIn(said);
  if (order) return { do: ORDERS[order] };
  const isSoon = sinceLast < SOON_MS;
  if (YES_ALONE.some((one) => one.test(said))) {
    // Grades that wait are a question for as long as they are there.
    return isWaiting || (isAsked && isSoon) ? { do: 'ask', text: said } : { do: 'nothing' };
  }
  if (NO_ALONE.test(said)) {
    if (isAsked && isSoon) return { do: 'ask', text: said };
    return { do: isWaiting ? 'keep' : 'nothing' };
  }
  return THANKS_ALONE.test(said) && !isSoon ? { do: 'nothing' } : null;
}
export function takenOf(said: string, now: Now): Taken {
  const short = shortOf(said, now);
  if (short) return short;
  const text = asAsked(said);
  const { hearing, isClear } = now.read(text);
  const isToRoom = hearing !== null && isOfRoom(text, hearing);
  const whole = now.before && !isToRoom && asAsked(`${withoutEnd(now.before)} ${said}`);
  const isWhole = whole && now.read(whole).isClear;
  // "No 7C", alone, would only open the class.
  if (isWhole && goesOn(said)) return { do: 'ask', text: whole };
  if (isClear && !isToRoom) return { do: 'ask', text };
  if (isWhole) return { do: 'ask', text: whole };
  // A question of the robot is not waited for all day.
  const isAsked = now.isAsked && now.sinceLast < SOON_MS;
  const meant = hearing ? meantBy(text, hearing, { ...now, isAsked }) : 'ask';
  if (meant === 'murmur') return { do: 'nothing' };
  return { do: meant === 'ask' ? 'ask' : 'show', text };
}
