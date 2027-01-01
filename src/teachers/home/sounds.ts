/*
 * As things are heard. The microphone writes the words it knows best, and what was said may be another one
 * that sounds nearly the same: "cesto a" is the sexto A, and "Setúbal" the sétimo B.
 */
import { soundOfV1 } from '../../../shared/teachers/sounds-v1';

const DIGITS = 'zero um dois tres quatro cinco seis sete oito nove'.split(' ');
const ORDINALS: Record<string, string> = { 6: 'sexto', 7: 'setimo', 8: 'oitavo', 9: 'nono' };
/** A letter by itself, by its name. */
const LETTERS: Record<string, string> = { b: 'be', c: 'se', d: 'de', f: 'efe', g: 'je', h: 'aga' };
const wordSound = (word: string): string => {
  const [, year, tail] = /^(\d+)([ºª°]?)$/u.exec(word) ?? [];
  if (year && tail && ORDINALS[year]) return soundOfV1(ORDINALS[year]);
  if (year) return [...year].map((digit) => soundOfV1(DIGITS[Number(digit)]!)).join('');
  return soundOfV1(LETTERS[word] ?? word);
};
/** The words of a text, and where each is. */
export const wordsIn = (text: string) =>
  [...text.matchAll(/\d+[ºª°]?|\p{L}+/gu)].map(({ 0: word, index }) => ({
    word,
    index,
    end: index + word.length,
  }));
/** The sounds of a text, a letter each, with nothing between the words: nobody hears where one ends. */
export const soundsOf = (text: string): string =>
  wordsIn(text.toLowerCase())
    .map(({ word }) => wordSound(word))
    .join('')
    .replace(/[^a-zN]|(.)(?=\1)/gu, '');
/** The letters of a name that are said in two ways, whoever it is of: the W of "Wesley" and of "Wagner", the X of
 * "Alexandre" and of "Max", the CH of "Michele" and of "Michael", the H that is silent in "Heitor" and blown in
 * "Hilary", and the Y of "Yan" and of "Dyana". */
const IN_TWO_WAYS = [
  [/w/giu, 'v'],
  [/x/giu, 'cs'],
  [/ch/giu, 'k'],
  [/(?<!\p{L})h/giu, 'r'],
  [/(?<=[b-df-hj-np-tv-z])y(?=[aeiou])/giu, 'ai'],
] as const;
/** The sounds of a name in each way it may be said. */
export const waysOf = (name: string): readonly string[] => {
  // Most names have none of them, and are said in one way.
  const ways = IN_TWO_WAYS.reduce(
    (all, [letter, other]) =>
      new Set([...all, ...[...all].map((way) => way.replace(letter, other))]),
    new Set([name]),
  );
  return [...new Set([...ways].map(soundsOf))];
};

const VOWELS = 'aeiou';
/** Easily taken one for the other: "di" is said almost as "gi", "ti" as "tchi", and a W as either. */
const NEAR = [
  'Nn',
  'Nm',
  'uv',
  'ei',
  'ou',
  'pb',
  'td',
  'bdv',
  'kg',
  'fv',
  'sxj',
  'dj',
  'tx',
  'mn',
  'lr',
];
/** How much is missing without a sound: what is said through the nose, and the vowels, come and go. */
const weightOf = (sound: string) => {
  if (sound === 'N') return 0.3;
  if (VOWELS.includes(sound)) return 0.4;
  return 'mnlrs'.includes(sound) ? 0.7 : 1;
};
const changeOf = (one: string, other: string) => {
  if (one === other) return 0;
  const isNear = NEAR.some((both) => both.includes(one) && both.includes(other));
  if (VOWELS.includes(one) && VOWELS.includes(other)) return isNear ? 0.15 : 0.4;
  return isNear ? 0.4 : Math.min(1, weightOf(one) + weightOf(other));
};
/** The weight of each sound, by its code, and what changes from each to each, read once. */
const CODES = 128;
const SOUNDS = 'abdefgijklmNnoprstuvx';
const WEIGHTS = new Float64Array(CODES).fill(1);
const CHANGES = new Float64Array(CODES * CODES).fill(1);
for (const one of SOUNDS) {
  WEIGHTS[one.codePointAt(0)!] = weightOf(one);
  for (const other of SOUNDS)
    CHANGES[one.codePointAt(0)! * CODES + other.codePointAt(0)!] = changeOf(one, other);
}
const weightAt = (sounds: string, at: number) => WEIGHTS[sounds.codePointAt(at)!]!;
function weightIn(sounds: string): number {
  let all = 0;
  for (let at = 0; at < sounds.length; at += 1) all += weightAt(sounds, at);
  return all;
}
/** Two lines are enough for any two of them, and the same two serve all: a request is hundreds of comparisons. */
const LONGEST = 256;
const LINES = [new Float64Array(LONGEST + 1), new Float64Array(LONGEST + 1)] as const;
/** How far some sounds are from others: 0 when they are the same, and 1 with nothing of them there, or when
 * it is more than `most` for sure. */
export function apart(one: string, other: string, most = 1): number {
  const [all, others] = [weightIn(one), weightIn(other)];
  const longest = Math.max(all, others, 1);
  if (Math.abs(all - others) > most * longest || other.length > LONGEST) return 1;
  let [before, now]: readonly Float64Array[] = LINES;
  // From nothing to each piece of the other one.
  before![0] = 0;
  for (let at = 0; at < other.length; at += 1) before![at + 1] = before![at]! + weightAt(other, at);
  for (let from = 0; from < one.length; from += 1) {
    const row = one.codePointAt(from)! * CODES;
    const weight = weightAt(one, from);
    let last = before![0]! + weight;
    let least = last;
    now![0] = last;
    for (let to = 0; to < other.length; to += 1) {
      const code = other.codePointAt(to)!;
      last = Math.min(
        before![to]! + CHANGES[row + code]!,
        before![to + 1]! + weight,
        last + WEIGHTS[code]!,
      );
      least = Math.min(least, last);
      now![to + 1] = last;
    }
    // It only grows from here on.
    if (least > most * longest) return 1;
    [before, now] = [now, before];
  }
  return before![other.length]! / longest;
}
/** As far as a microphone writes the same sentence again: "abre o 7D", "abre o 7 D", "Abre o sétimo D". */
const SAME = 0.3;
/** What was heard after something that it began with already; null when it did not begin with it. */
export function since(heard: string, before: string): string | null {
  if (!before) return heard.trim();
  const words = heard.trim().split(/\s+/u);
  const sounds = soundsOf(before);
  let [length, least] = [0, SAME];
  for (const at of words.keys()) {
    const far = apart(soundsOf(words.slice(0, at + 1).join(' ')), sounds, least);
    if (far < least) [length, least] = [at + 1, far];
  }
  return length ? words.slice(length).join(' ') : null;
}
