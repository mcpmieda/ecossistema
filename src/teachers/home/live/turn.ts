import { plainV1 } from '../../../../shared/teachers/names-v1';
import { NAMED, type Heard } from '../hearing';
import { PAUSE_MS } from '../pauses';
import { withoutEnd } from '../question-mark';
import { fluent } from '../speech';
import { asStart, asWords, setOf } from '../wordings';
import { orderIn } from './orders';

/*
 * When a request said out loud is over. Nobody touches anything: it is the silence after the last word that
 * says so, and how long it has to be depends on what was said. "Quem está abaixo da média no" goes on for
 * sure, and whoever reads the grades from a paper stops between two of them.
 */
/** In ms: after a yes, an order or the class, which is nearly always what a request ends with; after what may be all of it;
 * after what cannot end there; and between grades that are read one after the other. It is over sooner once the browser says so
 * (`told`), which it does about a second after the last word. */
const WAITS = {
  whole: { ends: 1000, told: 300 },
  class: { ends: 1000, told: 0 },
  usual: { ends: 1600, told: 900 },
  open: { ends: 2600, told: 2600 },
  grades: { ends: 3500, told: 3500 },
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
/** "Né" and "hein" are said at the end; any other sound is of who still thinks. */
const IS_OVER = setOf('ne hein sabe entendeu');
/** "Pra turma toda" is many grades said at once. */
const ALL = asWords('todos|todas|todo mundo|turma toda|resto|outros|demais');
const wordsIn = (text: string): string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];
/** "O 12", who is called by the number. */
const CALLED = /(?<!\p{L})(?:[oa]|n[úu]mero)\s\d{1,2}(?![\d.,]*\d)/giu;
/** Whether grades are being read one by one: whoever they are of, and the numbers. */
function isDictated(said: string, { masked }: Heard): boolean {
  const text = masked.replace(NAMED, 'o 1');
  const who = text.match(CALLED)?.length ?? 0;
  const marks = text.replace(CALLED, '').match(/\d+(?:[.,]\d+)?/gu)?.length ?? 0;
  return !ALL.test(said) && who > 0 && marks > 0 && who + marks > 2;
}
/** How what was said so far ends. */
function endingOf(text: string, heard: Heard): Ending {
  const words = wordsIn(text);
  const said = words.join(' ');
  const last = words.at(-1) ?? '';
  // There are blanks where the class was, three with the space before it: "6A", alone, is of something still to be said.
  const isOfClass = withoutEnd(heard.clean).length - withoutEnd(heard.rest).length > 2;
  const lastSaid = text.match(/\p{L}+/gu)?.at(-1) ?? last;
  const isThinking = last !== '' && !IS_OVER.has(last) && fluent(lastSaid) === '';
  const isOpen = OPEN.has(last) && !isOfClass && !IS_ASKED.test(text);
  if (isDictated(said, heard)) return 'grades';
  if (isOpen || isThinking || /(?:\.{2}|…|,)\s*$/u.test(text)) return 'open';
  if (GIVES.test(said) && !ASKS.test(said)) return 'open';
  return isOfClass ? 'class' : 'usual';
}

/** "No 7C", "da média", "e meio": what begins so goes on from what was said a moment before, when a silence had already
 * ended it. Alone, "no 7C" would only open the class. */
const MORE_OF_IT = asStart(
  'e|ou|mas|nem|que|d[aeo]s?|n[ao]s?|em|por|pel[ao]|para|pr[ao]s?|com|sem|entre|abaixo|acima|meio|virgula|(?:[6-9]|sexto|setimo|oitavo|nono) ?(?:ano )?[a-h]',
);
/** "Na prova o Davi tirou 7" is a request of its own. */
const OF_ITS_OWN = asWords(
  'tirou|tiraram|faltou|faltaram|fez|fizeram|abr[ea]|mostr[ea]|coloca|coloque|bot[ae]|poe|lanca|muda|troca',
);
export const goesOn = (text: string): boolean => {
  const said = wordsIn(text).join(' ');
  return MORE_OF_IT.test(said) && !OF_ITS_OWN.test(said);
};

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

type Said = {
  text: string;
  /** What is known of it; null of what the page takes by itself: a yes, and what is said to the voice. */
  heard: Heard | null;
  /** The browser says that the sentence is over. */
  isOver: boolean;
};
/** In how much silence, in ms, what was heard so far is over, for whoever speaks at this `pace`. */
export function waitsFor({ text, heard, isOver }: Said, pace = 1): number {
  const ending = !heard || orderIn(text) !== null ? 'whole' : endingOf(text, heard);
  const { ends, told } = WAITS[ending];
  return Math.min(LONGEST, Math.round(ends * pace), isOver ? told : Infinity);
}
