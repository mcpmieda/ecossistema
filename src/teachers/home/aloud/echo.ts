import { aloudTextV1, type AloudV1 } from '../../../../shared/teachers/aloud-v1';
import type { Heard, LiveEars } from '../live/ears';
import { orderIn } from '../live/orders';
import { isYes } from '../live/take';
import { apart, soundsOf } from '../sounds';
import type { Mouth } from './mouth';
import { aloudOrderIn, wordsIn } from './orders';

/*
 * The microphone stays open while the robot speaks, and so it hears the robot too. Its own voice is known by the phrase:
 * the words of it, in their order. Anything else is of whoever speaks to it, and then it is quiet and listens.
 */
/** "Quer que eu lance?" heard as "quer que eu lança" is no order to do it, as "lança" is, alone. */
const ASKED: Readonly<Record<string, readonly string[]>> = { lance: ['lanca'], faca: ['faz'] };
const ORDERS = new Set(Object.values(ASKED).flat());
/** A phrase as it may come back: each of its words, in order, with the other ways a microphone writes it. */
export type Echo = readonly (readonly string[])[];
export function echoOf(phrase: AloudV1, isBrief = false): Echo {
  const words = wordsIn(aloudTextV1(phrase, isBrief))
    .split(' ')
    .map((word) => [word]);
  if ('many' in phrase) words[isBrief ? 0 : 1]!.push(String(phrase.many));
  if ('at' in phrase) {
    const [hour, minute] = [Math.floor(phrase.at / 60), phrase.at % 60];
    const [year, letter] = wordsIn([...phrase.class].join(' ')).split(' ') as [string, string];
    words[0]!.push(year, `${year}${letter}`);
    words[1]!.push(letter);
    // After the class, the day and "às".
    words[3 + phrase.day.split(' ').length]!.push(`${hour}`, `${hour}h`, `${hour}h${minute}`);
    words.at(-1)!.push(`${minute}`);
  }
  return words.map((ways) => [...ways, ...(ASKED[ways[0]!] ?? [])]);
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
  const isNow = (length: number): boolean => {
    if (length === words.length) return length > 1 || !ORDERS.has(first);
    return isFirst && (length > 1 || isOpening);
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

/** What was heard after something that it began with already, which a microphone may write a little otherwise when the
 * sentence is over: "abre o 7 D". */
function since(heard: string, before: string): string {
  const words = heard.trim().split(/\s+/u);
  const sounds = soundsOf(before);
  let [length, least] = [0, NEAR];
  for (const at of before ? words.keys() : []) {
    const far = apart(soundsOf(words.slice(0, at + 1).join(' ')), sounds, least);
    if (far < least) [length, least] = [at + 1, far];
  }
  return words.slice(length).join(' ');
}

/** What is not of the robot has to stay so for this long to stop it: a microphone often writes the first word of its
 * voice wrong, and puts it right with the next one. */
const STANDS_MS = 400;
/** The most that is kept of what was taken for its voice. */
const MOST = 3;
/** What the robot says, or has just said; whether all of it; and what it had heard before of the same request, which it
 * may answer before the microphone is done with it. */
type Said = { echo: Echo; isOver: boolean; before: string };
/** What is new in what was heard, and is not of the robot. */
function newIn(heard: string, { echo, isOver, before }: Said): string {
  const now = since(heard, before);
  return now && withoutEcho(now, echo, isOver);
}
/** All that somebody else said of the request; nothing when there is nothing new. */
const theirs = (heard: string, said: Said): string => {
  const now = newIn(heard, said);
  return now && `${said.before} ${now}`.trim();
};

/** The ears beside a mouth: they do not take what it says for a request, and who speaks over it stops it. */
export function earsBeside(ears: LiveEars, mouth: Mouth): LiveEars {
  let told: Parameters<LiveEars['on']>[0];
  /** What the robot had said when the request in hand began, or was saying when it went on. */
  let late: Said | null = null;
  /** What was last heard that is said over its voice, and when that stops it. */
  let over: Heard | null = null;
  let timer = 0;
  /** What was taken for its voice since the last request, and what was given of this one. */
  let dropped: readonly string[] = [];
  let given = '';

  const give = (heard: Heard) => {
    given = heard.text;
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
    given = '';
    ears.next();
  };
  /** Of what was heard, what is not of the robot. */
  const after = (heard: Heard) => {
    const echo = mouth.echo();
    late ??= echo && { echo, isOver: true, before: '' };
    if (!late) return give(heard);
    const own = (text: string) => theirs(text, late!);
    // What picks one of what is asked on the page is an answer, also in the words of the question.
    const text = own(heard.text) || (mouth.isAnswer(heard.text) ? heard.text : '');
    if (text) return give({ ...heard, text, others: heard.others.map(own).filter(Boolean) });
    // Only its own words until now, which may be the first ones of a request too: what comes will tell. What was given
    // before is taken back.
    drop(heard);
    if (given) give({ ...heard, text, others: [] });
  };
  const during = (heard: Heard, echo: Echo) => {
    const said = { echo, isOver: false, before: given };
    const own = newIn(heard.text, said);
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
      (one) => wordsIn(one).split(' ').length >= Math.min(2, echo.length) && !newIn(one, said),
    );
    if (!own || isWrong) {
      forget();
      if (since(heard.text, given)) drop(heard);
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
      late = { echo, isOver: false, before: given };
      told.voice();
      after(heard);
    } else begin();
    ears.awake?.();
  };
  return {
    ...ears,
    next: () => {
      if (given) dropped = [];
      begin();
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
