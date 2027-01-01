import { asAsked } from '../question-mark';
import { meantBy, type Meant } from './for-robot';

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
  /** The page understands all of it by itself. */
  isClear: (text: string) => boolean;
  /** The robot asked something, and since when, in ms. */
  isAsked: boolean;
  isWaiting: boolean;
  sinceLast: number;
  /** What was taken a moment before. */
  before: string | null;
};
const YES_ALONE = /^(?:sim|ok|certo|isso(?: mesmo)?|é|pode|confirm\p{L}*|beleza)[\s.!]*$/iu;
/** A question of the robot is of whoever answers it soon. */
const ANSWERS_MS = 15_000;
const QUIET: Partial<Record<Meant, Taken>> = {
  noise: { do: 'nothing' },
  hold: { do: 'hold' },
  end: { do: 'end' },
};

export function takenOf(said: string, now: Now): Taken {
  const meant = meantBy(said, now);
  const quiet = QUIET[meant];
  if (quiet) return quiet;
  if (YES_ALONE.test(said)) {
    if (now.isAsked && now.sinceLast < ANSWERS_MS) return { do: 'ask', text: said };
    return { do: now.isWaiting ? 'confirm' : 'nothing' };
  }
  const text = asAsked(said);
  if (now.isClear(text)) return { do: 'ask', text };
  const whole = now.before && asAsked(`${now.before.replace(/[\s.?!]+$/u, '')} ${said}`);
  if (whole && now.isClear(whole)) return { do: 'ask', text: whole };
  if (meant === 'murmur') return { do: 'nothing' };
  return { do: meant === 'ask' ? 'ask' : 'show', text };
}
