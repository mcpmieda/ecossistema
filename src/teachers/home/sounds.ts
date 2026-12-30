/*
 * As things are heard. The microphone writes the words it knows best, and what was said may be another one
 * that sounds nearly the same: "cesto a" is the sexto A, and "Setúbal" the sétimo B.
 */
const DIGITS = 'zero um dois tres quatro cinco seis sete oito nove'.split(' ');
const ORDINALS: Record<string, string> = { 6: 'sexto', 7: 'setimo', 8: 'oitavo', 9: 'nono' };
/** A letter by itself, by its name. */
const LETTERS: Record<string, string> = { b: 'be', c: 'se', d: 'de', f: 'efe', g: 'je', h: 'aga' };
/** From how a word is written to how it is said, one after the other. */
const SAID: readonly (readonly [written: RegExp, said: string])[] = [
  [/ão|am$/gu, 'au'],
  [/ç/gu, 's'],
  [/[\u0300-\u036f]/gu, ''],
  [/ch|sh/gu, 'x'],
  [/ph/gu, 'f'],
  [/h/gu, ''],
  [/s?c(?=[eiy])|x(?=[ptc])|z/gu, 's'],
  [/qu(?=[ei])|[cq]/gu, 'k'],
  [/gu(?=[ei])/gu, 'G'],
  [/g(?=[ei])/gu, 'j'],
  [/G/gu, 'g'],
  [/y/gu, 'i'],
  [/w|l(?![aeiou])/gu, 'u'],
  [/[mn](?![aeiou])/gu, 'n'],
  [/(?<=^|[a-z]{2})o(?=s?$)/gu, 'u'],
  [/(?<=[a-z]{2})e(?=s?$)/gu, 'i'],
];
const wordSound = (word: string): string => {
  const [, year, tail] = /^(\d+)([ºª°]?)$/u.exec(word) ?? [];
  if (year && tail && ORDINALS[year]) return wordSound(ORDINALS[year]);
  if (year) return [...year].map((digit) => wordSound(DIGITS[Number(digit)]!)).join('');
  return SAID.reduce(
    (said, [written, sound]) => said.replace(written, sound).normalize('NFD'),
    (LETTERS[word] ?? word).normalize('NFC'),
  );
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
    .replace(/(.)\1+/gu, '$1');

const VOWELS = 'aeiou';
/** Easily taken one for the other: "di" is said almost as "gi", and "ti" as "tchi". */
const NEAR = ['ei', 'ou', 'pb', 'td', 'bdv', 'kg', 'fv', 'sxj', 'dj', 'tx', 'mn', 'lr'];
/** How much is missing without a sound: the vowels come and go. */
const weightOf = (sound: string) => {
  if (VOWELS.includes(sound)) return 0.4;
  return 'mnlrs'.includes(sound) ? 0.7 : 1;
};
const changeOf = (one: string, other: string) => {
  if (one === other) return 0;
  const isNear = NEAR.some((both) => both.includes(one) && both.includes(other));
  if (VOWELS.includes(one) && VOWELS.includes(other)) return isNear ? 0.15 : 0.4;
  return isNear ? 0.4 : Math.min(1, weightOf(one) + weightOf(other));
};
/** Each sound with its weight, and from each to each what changes, read once. */
const SOUNDS = 'abdefgijklmnoprstuvx';
const WEIGHTS = new Map([...SOUNDS].map((sound) => [sound, weightOf(sound)]));
const CHANGES = new Map(
  [...SOUNDS].flatMap((one) => [...SOUNDS].map((other) => [one + other, changeOf(one, other)])),
);
const whole = (sounds: string) =>
  [...sounds].reduce((sum, sound) => sum + (WEIGHTS.get(sound) ?? 1), 0);
/** How far some sounds are from others: 0 when they are the same, and 1 with nothing of them there, or when
 * it is more than `most` for sure. */
export function apart(one: string, other: string, most = 1): number {
  const [all, against] = [whole(one), whole(other)];
  const longest = Math.max(all, against, 1);
  if (Math.abs(all - against) / longest > most) return 1;
  let before = [0];
  for (const sound of other) before.push(before.at(-1)! + (WEIGHTS.get(sound) ?? 1));
  for (const sound of one) {
    const weight = WEIGHTS.get(sound) ?? 1;
    const now = [before[0]! + weight];
    for (let at = 0; at < other.length; at += 1)
      now.push(
        Math.min(
          before[at]! + (CHANGES.get(sound + other[at]!) ?? 1),
          before[at + 1]! + weight,
          now[at]! + (WEIGHTS.get(other[at]!) ?? 1),
        ),
      );
    before = now;
  }
  return before.at(-1)! / longest;
}
