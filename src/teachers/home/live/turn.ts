import { plainV1 } from '../../../../shared/teachers/names-v1';
import { NAMED, type Hearing } from '../hearing';
import { PAUSE_MS } from '../pauses';
import { withoutEnd } from '../question-mark';
import { setOf } from '../question-text';
import { fluent } from '../speech';
import { asStart, asWords } from '../wordings';
import { orderIn } from './orders';

/*
 * When a request said out loud is over. Nobody touches anything: it is the silence after the last word that
 * says so, and how long it has to be depends on what was said. "Quem está abaixo da média no" goes on for
 * sure, and whoever reads the grades from a paper stops between two of them.
 */
/** In ms: after what the robot understands whole, what it understands and may go on, what it does not
 * understand yet, which nearly always goes on, what cannot end there, and grades one after the other. What changes
 * nothing, to open, to show or to answer, is done `early`, before it is known to be over: whoever goes on says more of
 * the same request, and that one takes its place. And it is over sooner once the browser says so (`told`), which it
 * does about a second after the last word. */
const WAITS = {
  class: { ends: 1000, told: 0, early: 200 },
  whole: { ends: 1000, told: 300, early: 400 },
  half: { ends: 1400, told: 700, early: 650 },
  unread: { ends: 1600, told: 900, early: 650 },
  open: { ends: 2600, told: 2600, early: 2600 },
  grades: { ends: 3500, told: 3500, early: 3500 },
};
type Ending = keyof typeof WAITS;
const LONGEST = 5000;

/** What no request ends with, but for "qual é" and the class "sexto a". */
const OPEN = setOf(
  `a o as os um uma uns umas e ou mas nem que se porque de do da dos das em no na nos nas num numa por pelo pela
  para pra pro pros pras com sem ate sobre entre desde meu minha meus minhas esse essa nesse nessa desse dessa
  eu cada quase virgula`,
);
const IS_ASKED = /(?:qua(?:l|is)|quem|onde|quando|quant[oa]s?|que) [eé]\P{L}*$/iu;
/** An order, or a grade, without what it is of; and "quanto o Davi tirou" is whole. */
const GIVES = asWords(
  '(?:tir(?:ou|aram)|coloc[ae]|coloque|bot[ae]|poe|ponha|lanc[ae]|mud[ae]|troc[ae]|troque|corrig[ea])$',
);
const ASKS = asWords('quem|qua(?:l|is)|quant[oa]s?|que');
/** "No segundo" trimestre, "no sétimo" B. */
const GOES_ON = setOf(
  'primeiro segundo terceiro sexto setimo oitavo nono ano mais menos muito nota notas tem ta nao',
);
/** "Né" and "hein" are said at the end; any other sound is of who still thinks. */
const IS_OVER = setOf('ne hein sabe entendeu');
/** "Pra turma toda" is many grades said at once. */
const ALL = asWords('todos|todas|todo mundo|turma toda|resto|outros|demais');
/** With fewer words, and no class, there is nearly always more. */
const FEW = 3;

const wordsIn = (text: string): string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];
/** Whether grades are being read one by one: two of them, or one and whoever comes next. */
function isDictated(said: string, { heard, alone: { reading } }: Hearing): boolean {
  if (typeof reading !== 'object' || !reading || ALL.test(said)) return false;
  const { marks, doubts, unread } = reading;
  if (unread === null) return marks.length + doubts.length > 1;
  const names = [...heard.said.masked.matchAll(NAMED)];
  const numbers = [...heard.said.masked.matchAll(/(?<![\d:,.])\d+(?![\d}])/gu)];
  return names.length + numbers.length > 2;
}
/** How what was said so far ends. */
function endingOf(text: string, hearing: Hearing): Ending {
  const { heard, alone, is } = hearing;
  const words = wordsIn(text);
  const said = words.join(' ');
  const last = words.at(-1) ?? '';
  // There are blanks where the class was, three with the space before it: "6A", alone, is of something still to be said.
  const isOfClass = withoutEnd(heard.clean).length - withoutEnd(heard.rest).length > 2;
  const lastSaid = text.match(/\p{L}+/gu)?.at(-1) ?? last;
  const isThinking = last !== '' && !IS_OVER.has(last) && fluent(lastSaid) === '';
  const isOpen = OPEN.has(last) && !isOfClass && !IS_ASKED.test(text);
  if (isDictated(said, hearing)) return 'grades';
  if (isOpen || isThinking || /(?:\.{2}|…|,)\s*$/u.test(text)) return 'open';
  if (GIVES.test(said) && !ASKS.test(said)) return 'open';
  // Little is said after the class: nearly always it is what the request ends with.
  if (isOfClass) return 'class';
  if (is !== 'sure' || !alone.isRead || heard.isLost) return 'unread';
  const isGrade = typeof alone.reading === 'object' && alone.reading?.marks.length === 1;
  return isGrade || words.length < FEW || GOES_ON.has(last) ? 'half' : 'whole';
}

/** "No 7C", "da média", "e meio": what begins so goes on from what was said a moment before, when a silence had already
 * ended it. Alone, "no 7C" would only open the class. */
const MORE_OF_IT = asStart(
  'e|ou|mas|nem|que|d[aeo]s?|n[ao]s?|em|por|pel[ao]|para|pr[ao]s?|com|sem|entre|abaixo|acima|meio|virgula|(?:[6-9]|sexto|setimo|oitavo|nono) ?(?:ano )?[a-h]',
);
export const goesOn = (text: string): boolean => MORE_OF_IT.test(wordsIn(text).join(' '));

/** Most people stop for this long in the middle of what they say, on average and in ms, counting only the stops of
 * `PAUSE_MS` or more: a shorter one is between two words. */
const USUAL = 750;
/** What each stop counts for beside the ones before. */
const WEIGHT = 0.2;
/** With fewer stops nobody is known, and nobody is further than this from most people. */
const KNOWN_AFTER = 5;
const FURTHEST = 0.25;
/** How long whoever speaks stops, beside most people. It is told each silence after which they went on with the same
 * request, also when it was already taken for over. */
export function ownPace(): { paused: (ms: number) => void; factor: () => number } {
  let many = 0;
  let rest = USUAL;
  return {
    paused: (ms) => {
      if (ms < PAUSE_MS) return;
      many += 1;
      rest += (Math.min(ms, LONGEST) - rest) * WEIGHT;
    },
    factor: () =>
      many < KNOWN_AFTER ? 1 : Math.min(1 + FURTHEST, Math.max(1 - FURTHEST, rest / USUAL)),
  };
}

export type Waits = {
  /** In how much silence, in ms, the request heard so far is done, and in how much it is over. */
  acts: number;
  ends: number;
};
type Said = {
  text: string;
  /** There is none when nothing else is needed: a yes, a thank you, what the robot had asked. */
  hearing: Hearing | null;
  /** It is understood, and changes nothing. */
  isFree: boolean;
  /** The browser says that the sentence is over. */
  isOver: boolean;
};
/** For whoever speaks at this `pace`. */
export function waitsFor({ text, hearing, isFree, isOver }: Said, pace = 1): Waits {
  const ending = !hearing || orderIn(text) !== null ? 'whole' : endingOf(text, hearing);
  const { ends: usual, told, early } = WAITS[ending];
  const ends = Math.min(LONGEST, Math.round(usual * pace), isOver ? told : Infinity);
  return { ends, acts: isFree ? Math.min(early, ends) : ends };
}
