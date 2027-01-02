import { ALOUD_MOST_V1, numberAloudV1 } from '../../../../shared/teachers/aloud-v1';
import type { Heard, LiveEars } from '../live/ears';
import { orderIn } from '../live/orders';
import { isYes } from '../live/take';
import { apart, since, soundsOf } from '../sounds';
import type { Mouth } from './mouth';
import { aloudOrderIn, wordsIn } from './orders';

/*
 * The microphone stays open while the robot speaks, and so it hears the robot too. Its own voice is known by the phrase:
 * the words of it, in their order. Anything else is of whoever speaks to it, and then it is quiet and listens.
 */
/** "Quer que eu lance?" heard as "quer que eu lança" is no order to do it, as "lança" is, alone. */
const ASKED: Readonly<Record<string, readonly string[]>> = {
  lance: ['lanca'],
  faca: ['faz'],
  troque: ['troca'],
  tire: ['tira'],
  marque: ['marca'],
  ponha: ['poe'],
};
const ORDERS = new Set(Object.values(ASKED).flat());
/** A phrase as it may come back: each of its words, in order, with the other ways a microphone writes it. */
export type Echo = readonly (readonly string[])[];
const YEARS = ['sexto', 'setimo', 'oitavo', 'nono'];
const LETTERS = ['a', 'be', 'ce', 'de', 'e', 'efe', 'ge', 'aga'];
const ORDINALS = ['primeiro', 'segundo', 'terceiro'];
/** Each number in words, as the robot says it, with its digits. */
let numbers: ReadonlyMap<string, number> | undefined;
const numbersNow = () =>
  (numbers ??= new Map(
    Array.from({ length: ALOUD_MOST_V1 + 1 }, (_, many) =>
      [false, true].map((isShe) => [wordsIn(numberAloudV1(many, isShe)), many] as const),
    ).flat(),
  ));
/** "Cinquenta e seis" has three words, and "novecentos e noventa e nove" five. */
const LONGEST = 5;
/** The number that begins at a word, and its last word. */
function numberAt(words: readonly string[], at: number): { many: number; last: number } | null {
  for (let length = Math.min(LONGEST, words.length - at); length > 0; length -= 1) {
    const many = numbersNow().get(words.slice(at, at + length).join(' '));
    if (many !== undefined) return { many, last: at + length - 1 };
  }
  return null;
}
/** What is written in one piece is of the last of its words: "7D", "56", "9h15" and "7,5". */
type Written = { at: number; as: string[] };
/** A class, or a number with what goes with it, when one begins at a word. */
function writtenAt(words: readonly string[], at: number): Written[] {
  const year = YEARS.indexOf(words[at]!);
  const letter = 'abcdefgh'[LETTERS.indexOf(words[at + 1] ?? '')];
  if (year >= 0 && letter)
    return [
      { at, as: [`${year + 6}`] },
      { at: at + 1, as: [letter, `${year + 6}${letter}`] },
    ];
  const order = ORDINALS.indexOf(words[at]!);
  if (order >= 0) return [{ at, as: [`${order + 1}`] }];
  const number = numberAt(words, at);
  if (!number) return [];
  const { many, last } = number;
  const own: Written = { at: last, as: [`${many}`, `${many}h`] };
  const tie = words[last + 1];
  if (tie === 'e' && words[last + 2] === 'meio')
    return [own, { at: last + 2, as: ['5', `${many} 5`] }];
  const next = tie === 'e' || tie === 'virgula' ? numberAt(words, last + 2) : null;
  if (!next) return [own];
  // "Zero cinco", of 7,05.
  const late = next.many === 0 ? numberAt(words, next.last + 1) : null;
  const part = late ? `0${late.many}` : `${next.many}`;
  const more = [part, `${many} ${part}`, `${many}h${part}`];
  return [own, { at: (late ?? next).last, as: more }];
}
/** What is said, as it is heard. A word with more than one way, as of a class, of a number or of who `isName`, may be said
 * by anybody too. */
export function echoOf(text: string, isName: (word: string) => boolean = () => false): Echo {
  const words = wordsIn(text).split(' ');
  const ways = words.map((word) => [word, ...(ASKED[word] ?? []), ...(isName(word) ? [word] : [])]);
  /** Where what is written in one piece ends. */
  let until = 0;
  for (const [at, word] of words.entries()) {
    const written = at < until ? [] : writtenAt(words, at);
    const last = written.at(-1);
    if (!last) continue;
    for (const { at: of, as } of written) ways[of]!.push(...as);
    ways[at]!.push(word);
    until = last.at + 1;
  }
  return ways;
}
/** A longer word may be written nearly as it is: "escola", of "escolha". */
const LONG = 4;
const NEAR = 0.3;
const isOf = (word: string, ways: readonly string[]) =>
  ways.includes(word) ||
  (word.length >= LONG &&
    ways.some((way) => way.length >= LONG && apart(soundsOf(word), soundsOf(way), NEAR) <= NEAR));
/** Of each beginning of what was heard: how many of its words are of the phrase, in its order, and how far in the phrase
 * they go. */
function followed(words: readonly string[], echo: Echo): { many: number; at: number }[] {
  // The most of them there are until each word of the phrase.
  let most = echo.map(() => 0);
  return words.map((word) => {
    const next: number[] = [];
    for (const [at, ways] of echo.entries()) {
      const isHere = isOf(word, ways) ? (most[at - 1] ?? 0) + 1 : 0;
      next.push(Math.max(most[at]!, next.at(-1) ?? 0, isHere));
    }
    most = next;
    const many = most.at(-1)!;
    return { many, at: most.indexOf(many) };
  });
}
/** A microphone far from the sound gets some of the words wrong: with this many of them right it is the robot. */
const SAME = 0.6;
/** What was heard without what the robot said, which comes first: nothing when it is all of the robot. Once the phrase
 * `isOver` only the end of it is heard late: "na tela", after "estão na tela", and not "sete", after "são sete alunos". */
export function withoutEcho(heard: string, echo: Echo, isOver: boolean): string {
  const words = heard.trim().split(/\s+/u);
  const plain = words.map(wordsIn);
  const [first] = plain as [string];
  const all = followed(plain, echo);
  const isFirst = isOf(first, echo.flat());
  const isLate = (length: number, isEnd: boolean): boolean => {
    const isAll = length === words.length;
    return isFirst && (length > 1 ? isEnd || isAll : isEnd && isAll && !ORDERS.has(first));
  };
  /** "Escolha", before what somebody says over it. The class that a lesson begins with may be said by anybody. */
  const isOpening = first.length >= LONG && echo[0]!.length === 1 && isOf(first, echo[0]!);
  /** "O Davi" and "o 7", before what somebody says of them. */
  const isOfSomebody =
    /^(?:[oa]|d[oa])$/u.test(first) &&
    echo.some((ways) => ways.length > 1 && ways.includes(plain[1] ?? ''));
  const isNow = (length: number): boolean => {
    if (length === words.length) return length > 1 || !ORDERS.has(first);
    return isFirst && (length > 1 ? length > 2 || !isOfSomebody : isOpening);
  };
  let its = words.length;
  for (; its; its -= 1) {
    const { many, at } = all[its - 1]!;
    // What comes after the last word of the phrase is not of it.
    const isLast = many > (all[its - 2]?.many ?? 0);
    if (!isLast || many < its * SAME) continue;
    if (isOver ? isLate(its, at === echo.length - 1) : isNow(its)) break;
  }
  return words.slice(its).join(' ');
}

/** What is not of the robot has to stay so for this long to stop it: a microphone often writes the first word of its
 * voice wrong, and puts it right with the next one. */
const STANDS_MS = 400;
/** The most that is kept of what was taken for its voice. */
const MOST = 3;
/** What the robot says, or has just said, and whether all of it. What is heard may begin with what was `taken` already, as
 * it was heard, with the robot in the middle of it; of that, `given` is of this same request, which the robot answers
 * before it is known to be over. */
type Said = { echo: Echo; isOver: boolean; taken: string; given: string };
/** What is new in what was heard. */
const newIn = (heard: string, { taken }: Said): string => since(heard, taken) ?? heard;
/** And what of it is not of the robot. */
const leftIn = (heard: string, said: Said): string => {
  const now = newIn(heard, said);
  return now && withoutEcho(now, said.echo, said.isOver);
};

/** The ears beside a mouth: they do not take what it says for a request, and who speaks over it stops it. */
export function earsBeside(ears: LiveEars, mouth: Mouth): LiveEars {
  let told: Parameters<LiveEars['on']>[0];
  /** What the robot had said when the request in hand began, or was saying when it went on. */
  let late: Said | null = null;
  /** What was last heard that is said over its voice, and when that stops it. */
  let over: Heard | null = null;
  let timer = 0;
  /** What was taken for its voice since the last request. */
  let dropped: readonly string[] = [];
  /** Something new was heard while it spoke: its voice did not take the sound from the microphone. */
  let hears = false;
  /** Of what is heard, what is of requests that are over, and what was taken until now; and what was given of this one. */
  let past = '';
  let taken = '';
  let given = '';

  const give = (heard: Heard, whole = heard.text) => {
    given = heard.text;
    taken = whole;
    told.heard({ ...heard, dropped });
  };
  const drop = ({ text }: Heard) => {
    const before = dropped.filter((one) => !text.toLowerCase().startsWith(one.toLowerCase()));
    dropped = [...before, text].slice(-MOST);
  };
  const forget = () => {
    clearTimeout(timer);
    timer = 0;
    over = null;
  };
  const begin = () => {
    late = null;
    [past, taken, given] = ['', '', ''];
    ears.next();
  };
  /** Of what was heard, what is not of the robot. */
  const after = (heard: Heard) => {
    const echo = mouth.echo();
    late ??= echo && { echo, isOver: true, taken: past, given: '' };
    if (!late) return give(heard);
    const its = late;
    const own = (text: string) => {
      const left = leftIn(text, its);
      return left && `${its.given} ${left}`.trim();
    };
    // What picks one of what is asked on the page is an answer, also in the words of the question.
    const text = own(heard.text) || (mouth.isAnswer(heard.text) ? heard.text : '');
    const others = heard.others.map(own).filter(Boolean);
    if (text) return give({ ...heard, text, others }, heard.text);
    // Only its own words until now, which may be the first ones of a request too: what comes will tell. What was given
    // before is taken back.
    drop(heard);
    told.nothing?.();
    if (given) give({ ...heard, text, others: [] }, its.taken);
  };
  const during = (heard: Heard, echo: Echo) => {
    const said = { echo, isOver: false, taken, given };
    // What was asked comes again when it is over, also to who hears nothing more.
    hears ||= newIn(heard.text, said) !== '';
    const own = leftIn(heard.text, said);
    const isHushed = [heard.text, own, ...heard.others].some(
      (one) => aloudOrderIn(one, 'speaking', true) === 'hush',
    );
    const order = isHushed ? 'hush' : aloudOrderIn(own, 'speaking', true);
    if (order) {
      forget();
      return mouth.obey(order);
    }
    // With another way to write it that is the phrase, it was only written down wrong.
    const isWrong = heard.others.some(
      (one) => wordsIn(one).split(' ').length >= Math.min(2, echo.length) && !leftIn(one, said),
    );
    if (!own || isWrong) {
      forget();
      told.nothing?.();
      if (newIn(heard.text, said)) drop(heard);
      return;
    }
    over = heard;
    if (orderIn(own) === 'end') return mouth.hush();
    // A yes saves grades, and no piece of its voice may be one: it waits for the phrase to end.
    if (!isYes(own)) timer ||= window.setTimeout(mouth.hush, STANDS_MS);
  };
  /** It speaks no more: what was said over it is a request, which may go on, and anything else is of nobody. */
  const quiet = () => {
    const heard = over;
    const echo = mouth.echo();
    forget();
    if (heard && echo) {
      late = { echo, isOver: false, taken, given };
      told.voice();
      after(heard);
    } else begin();
    ears.awake?.(!hears);
    hears = false;
  };
  return {
    ...ears,
    next: () => {
      if (given) dropped = [];
      if (!over) return begin();
      // What is being said over its voice is of the next one, and goes on.
      [past, given] = [taken, ''];
    },
    stop: () => {
      forget();
      ears.stop();
    },
    on: (handlers) => {
      told = handlers;
      ears.on({
        ...handlers,
        voice: () => mouth.isSpeaking() || handlers.voice(),
        heard: (heard) => {
          const echo = mouth.isSpeaking() ? mouth.echo() : null;
          if (echo) during(heard, echo);
          else after(heard);
        },
      });
      mouth.onQuiet(quiet);
    },
  };
}
