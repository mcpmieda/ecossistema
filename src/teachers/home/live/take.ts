import type { Hearing } from '../hearing';
import { asAsked, withoutEnd } from '../question-mark';
import { isOfRoom, meantBy, orderIn } from './for-robot';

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
  /** "Sim", said in a room full of people, puts no grade in: it takes the word. */
  | { do: 'confirm' }
  | { do: 'hold' | 'end' | 'nothing' };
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
const YES_ALONE = /^(?:sim|ok|certo|isso(?: mesmo)?|é|pode|confirm\p{L}*|beleza)[\s.!]*$/iu;
/** What Whisper also writes over a noise. */
const THANKS_ALONE = /^(?:muito )?obrigad[oa][\s.!]*$/iu;
/** A question of the robot is of whoever answers it soon, and so is a thank you. */
const SOON_MS = 15_000;
const ORDERS = { noise: 'nothing', hold: 'hold', end: 'end' } as const;

export function takenOf(said: string, now: Now): Taken {
  const order = orderIn(said);
  if (order) return { do: ORDERS[order] };
  const isSoon = now.sinceLast < SOON_MS;
  if (YES_ALONE.test(said)) {
    if (now.isAsked && isSoon) return { do: 'ask', text: said };
    return { do: now.isWaiting ? 'confirm' : 'nothing' };
  }
  if (THANKS_ALONE.test(said) && !isSoon) return { do: 'nothing' };
  const text = asAsked(said);
  const { hearing, isClear } = now.read(text);
  const isToRoom = hearing !== null && isOfRoom(text, hearing);
  if (isClear && !isToRoom) return { do: 'ask', text };
  const whole = now.before && !isToRoom && asAsked(`${withoutEnd(now.before)} ${said}`);
  if (whole && now.read(whole).isClear) return { do: 'ask', text: whole };
  const meant = hearing ? meantBy(text, hearing, now) : 'ask';
  if (meant === 'murmur') return { do: 'nothing' };
  return { do: meant === 'ask' ? 'ask' : 'show', text };
}
