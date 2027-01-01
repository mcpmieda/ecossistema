import { plainV1 } from '../../../../shared/teachers/names-v1';
import { NAMED, type Hearing } from '../hearing';
import { setOf } from '../question-text';
import { fluent } from '../speech';
import { asWords } from '../wordings';
import { isOfScreen, orderIn } from './for-robot';

/*
 * When a request said out loud is over. Nobody touches anything: it is the silence after the last word that
 * says so, and how long it has to be depends on what was said. "Quem está abaixo da média no" goes on for
 * sure, and whoever reads the grades from a paper stops between two of them.
 */
/** In ms: after what the robot understands whole, what it understands and may go on, what it does not
 * understand yet, which nearly always goes on, what cannot end there, and grades one after the other. */
const WAITS = { whole: 1000, half: 1800, unread: 2400, open: 3000, grades: 3500 };
const LONGEST = 5000;

/** What no request ends with, but for "qual é" and the class "sexto a". */
const OPEN = setOf(
  `a o as os um uma uns umas e ou mas nem que se porque de do da dos das em no na nos nas num numa por pelo pela
  para pra pro pros pras com sem ate sobre entre desde meu minha meus minhas esse essa nesse nessa desse dessa
  eu cada quase virgula`,
);
const IS_ASKED = /(?:qua(?:l|is)|quem|onde|quando|quant[oa]s?|que) [eé]\P{L}*$/iu;
const ENDS_IN_CLASS = /\s{3,}[\s.,?!]*$/u;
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
/** "Todo mundo" is many grades said at once. */
const ALL = asWords('todos|todas|todo mundo|turma toda|resto|outros|demais');
/** With fewer words, and no class, there is nearly always more. */
const FEW = 3;

/** Whether grades are being read one by one: two of them, or one and whoever comes next. */
function isDictated(said: string, { heard, alone: { reading } }: Hearing): boolean {
  if (typeof reading !== 'object' || !reading || ALL.test(said)) return false;
  const { marks, doubts, unread } = reading;
  if (unread === null) return marks.length + doubts.length > 1;
  return (
    [NAMED, /(?<![\d:,.])\d+(?![\d}])/gu]
      .map((some) => heard.said.masked.match(some)?.length ?? 0)
      .reduce((sum, many) => sum + many) > 2
  );
}
/** What the silence has to be after this, for whoever speaks as most people do. */
function usualAfter(text: string, hearing: Hearing): number {
  const { heard, alone, is } = hearing;
  const words = plainV1(text).match(/[a-z\d]+/gu) ?? [];
  const said = words.join(' ');
  const last = words.at(-1) ?? '';
  const isOfClass = ENDS_IN_CLASS.test(heard.rest);
  const isThinking =
    !IS_OVER.has(last) && fluent(/\p{L}+(?=\P{L}*$)/u.exec(text)?.[0] ?? '-') === '';
  const isOpen = OPEN.has(last) && !isOfClass && !IS_ASKED.test(text);
  if (isDictated(said, hearing)) return WAITS.grades;
  if (isOpen || isThinking || /(?:\.{2}|…|,)\s*$/u.test(text)) return WAITS.open;
  if (GIVES.test(said) && !ASKS.test(said)) return WAITS.open;
  if (isOfClass) return WAITS.whole;
  if (is !== 'sure' || !alone.isRead || heard.isLost) return WAITS.unread;
  const isGrade = typeof alone.reading === 'object' && alone.reading?.marks.length === 1;
  return isGrade || words.length < FEW || GOES_ON.has(last) ? WAITS.half : WAITS.whole;
}

/** Most people stop for this long in the middle of what they say, on average and in ms, counting only the stops that
 * are long enough to be seen (`PAUSE_MS`). */
const USUAL = 750;
/** What each stop counts for beside the ones before. */
const WEIGHT = 0.2;
/** With fewer stops nobody is known, and nobody is further than this from most people. */
const KNOWN_AFTER = 5;
const FURTHEST = 0.4;
/** How long whoever speaks stops, beside most people. It is told each silence after which they went on with the same
 * request, also when it was already taken for over. */
export function ownPace(): { paused: (ms: number) => void; factor: () => number } {
  let many = 0;
  let rest = USUAL;
  return {
    paused: (ms) => {
      many += 1;
      rest += (Math.min(ms, LONGEST) - rest) * WEIGHT;
    },
    factor: () =>
      many < KNOWN_AFTER ? 1 : Math.min(1 + FURTHEST, Math.max(1 - FURTHEST, rest / USUAL)),
  };
}

/** How much silence, in ms, ends the request heard so far, for whoever speaks at this `pace`. It `isAnswer` when nothing
 * else is needed: a yes, a thank you, what the robot had asked. */
export function waitFor(
  text: string,
  hearing: Hearing,
  { pace = 1, isAnswer = false }: { pace?: number; isAnswer?: boolean } = {},
): number {
  const isWhole = isAnswer || orderIn(text) !== null || isOfScreen(text);
  const wait = isWhole ? WAITS.whole : usualAfter(text, hearing);
  return Math.min(LONGEST, Math.round(wait * pace));
}
