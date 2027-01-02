import { asAsked, withoutEnd } from '../question-mark';
import { orderIn, wordsIn } from './orders';
import { goesOn } from './turn';
import { setOf } from '../wordings';

/** What is done with something that was heard while it is live. All of it is for the robot (BN-DEC-206). */
export type Taken =
  /** To be obeyed, with what was said right before it when it only goes on from it; `isInstead` of what was done before
   * the request was over. */
  | { do: 'ask'; text: string; isInstead?: boolean }
  /** "Não", alone, throws no grade away. */
  | { do: 'keep' }
  | { do: 'hold' | 'end' | 'stop' | 'nothing' };
type Now = {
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
/** What went on after it was done: what was said after that, as a request of its own, or all of it in the place of what was
 * done. */
function wentOn(said: string, instead: string, now: Now): Taken {
  const isSame = said.toLowerCase().startsWith(instead.toLowerCase());
  const more = isSame ? said.slice(instead.length).trim() : '';
  if (more && !goesOn(more)) return takenOf(more, { ...now, before: instead, instead: null });
  return { do: 'ask', text: asAsked(said), isInstead: true };
}
export function takenOf(said: string, now: Now): Taken {
  if (now.instead) return wentOn(said, now.instead, now);
  const short = shortOf(said, now);
  if (short) return short;
  // "No 7C", right after something else, is of it.
  const text = now.before && goesOn(said) ? `${withoutEnd(now.before)} ${said}` : said;
  return { do: 'ask', text: asAsked(text) };
}
