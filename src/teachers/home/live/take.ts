import type { Hearing } from '../hearing';
import { asAsked, withoutEnd } from '../question-mark';
import { orderIn, wordsIn } from './orders';
import { goesOn } from './turn';
import { setOf } from '../wordings';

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
  /** What the page answers, when it is asked of what is in sight. */
  line?: string;
};
/** What is done with something that was heard while it is live. All of it is for the robot (BN-DEC-206). */
export type Taken =
  /** To be obeyed, with what was said right before it when it only goes on from it; `isInstead` of what was done before
   * the request was over. */
  | { do: 'ask'; text: string; isInstead?: boolean }
  /** "Não", alone, throws no grade away. */
  | { do: 'keep' }
  | { do: 'hold' | 'end' | 'stop' | 'nothing' };
type Now = {
  read: (text: string, instead?: string | null) => LiveRead;
  /** The robot asked something, and it is there. */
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
/** A yes, which answers what is asked and, with nothing asked, asks for nothing. */
const YES = setOf(
  'sim ta tao bom bem aham uhum ok okay certo isso mesmo e entao pronto beleza claro combinado quero pode confirmo confirma confirmar',
);
export const isYes = (said: string): boolean => wordsIn(said).every((word) => YES.has(word));
const NO_ALONE =
  /^(?:n[ãa]o|nada|deixa(?: pra l[áa])?|esque[cç]\p{L}*|cancela\p{L}*|apaga\p{L}*)[\s.!]*$/iu;
/** What Whisper also writes over a noise: only whoever was just answered says it. */
const THANKS_ALONE = /^(?:muito )?obrigad[oa][\s.!]*$/iu;
const SOON_MS = 15_000;
const ORDERS = { noise: 'nothing', hold: 'hold', end: 'end', stop: 'stop' } as const;

/** What needs no reading: an order to the live voice itself, and a yes or a no, which answer what is asked on the page for
 * as long as it is there. */
function shortOf(said: string, { isAsked, isWaiting, sinceLast }: Now): Taken | null {
  const order = orderIn(said);
  if (order) return { do: ORDERS[order] };
  if (isYes(said)) return isAsked || isWaiting ? { do: 'ask', text: said } : { do: 'nothing' };
  if (NO_ALONE.test(said)) {
    if (isAsked) return { do: 'ask', text: said };
    return { do: isWaiting ? 'keep' : 'nothing' };
  }
  return THANKS_ALONE.test(said) && sinceLast > SOON_MS ? { do: 'nothing' } : null;
}
/** What went on after it was done: all of it in the place of what was done, or what was said after that, as a request
 * of its own. */
function wentOn(said: string, instead: string, now: Now): Taken {
  const isSame = said.toLowerCase().startsWith(instead.toLowerCase());
  const more = isSame ? said.slice(instead.length).trim() : '';
  const text = asAsked(said);
  const whole = now.read(text, instead);
  if (whole.isClear && !orderIn(more || said))
    return whole.what === now.read(asAsked(instead), instead).what
      ? { do: 'nothing' }
      : { do: 'ask', text, isInstead: true };
  // "Sétimo D", right after "qual deles?", is the answer, and no more of what was asked.
  const isAnswer = now.isAsked && more !== '' && now.read(asAsked(more)).isClear;
  if (isAnswer || (more && !goesOn(more)))
    return takenOf(more, { ...now, before: instead, instead: null });
  return { do: 'ask', text, isInstead: true };
}
export function takenOf(said: string, now: Now): Taken {
  if (now.instead) return wentOn(said, now.instead, now);
  const short = shortOf(said, now);
  if (short) return short;
  const text = asAsked(said);
  const { isClear } = now.read(text);
  const whole = now.before && asAsked(`${withoutEnd(now.before)} ${said}`);
  // "No 7C", alone, would only open the class. What is read as if it had not been said is a request of its own.
  const both = whole && (!isClear || goesOn(said)) ? now.read(whole) : null;
  const isWhole = both?.isClear && both.what !== now.read(asAsked(now.before!)).what;
  return { do: 'ask', text: isWhole ? whole! : text };
}
