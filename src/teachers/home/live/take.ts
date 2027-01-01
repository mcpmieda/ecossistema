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
  /** And it changes nothing: to open, to show, to answer. */
  isFree: boolean;
  /** What it is, for the same said in more words to be known: "abre o 7A", "abre o 7A pra mim". */
  what: string;
};
/** What is done with something that was heard while it is live. */
export type Taken =
  /** To be obeyed, with what was said right before it when it only goes on from it; `isInstead` of what was done before
   * the request was over. */
  | { do: 'ask'; text: string; isInstead?: boolean }
  /** Said to somebody else, it seems: it is shown, and is a touch away. */
  | { do: 'show'; text: string }
  /** "Não", with nothing asked, throws no grade away: it takes the word. */
  | { do: 'keep' }
  | { do: 'hold' | 'end' | 'stop' | 'nothing' };
type Now = {
  read: (text: string, instead?: string | null) => LiveRead;
  /** The robot asked something. */
  isAsked: boolean;
  /** Grades wait to be saved. */
  isWaiting: boolean;
  /** How long ago the last request was taken, in ms. */
  sinceLast: number;
  /** What was taken a moment before. */
  before: string | null;
  /** What was done already of this same request, which went on. */
  instead: string | null;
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
/** What went on after it was done: all of it in the place of what was done, or what was said after that, as a request
 * of its own. */
function wentOn(said: string, instead: string, now: Now): Taken {
  const isSame = said.toLowerCase().startsWith(instead.toLowerCase());
  const more = isSame ? said.slice(instead.length).trim() : '';
  const text = asAsked(said);
  const whole = now.read(text, instead);
  const isToRoom = whole.hearing !== null && isOfRoom(text, whole.hearing);
  if (whole.isClear && !isToRoom && !orderIn(more || said))
    return whole.what === now.read(asAsked(instead), instead).what
      ? { do: 'nothing' }
      : { do: 'ask', text, isInstead: true };
  if (more && !goesOn(more)) return takenOf(more, { ...now, before: instead, instead: null });
  return isToRoom ? { do: 'show', text } : { do: 'ask', text, isInstead: true };
}
export function takenOf(said: string, now: Now): Taken {
  if (now.instead) return wentOn(said, now.instead, now);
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
