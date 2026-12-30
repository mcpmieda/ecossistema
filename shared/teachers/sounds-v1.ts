/*
 * How a word sounds in Brazilian Portuguese, a letter for each sound: "Tessália" and "Thessalya", "cesto"
 * and "sexto" are the same. An N is the sound through the nose at the end of a syllable, as in "Kauã".
 */
/** From how a word is written to how it is said, one after the other. */
const SAID: readonly (readonly [written: RegExp, said: string])[] = [
  [/ão/gu, 'au'],
  [/ã/gu, 'aN'],
  [/ç/gu, 's'],
  [/[\u0300-\u036f]/gu, ''],
  [/([a-z])\1+/gu, '$1'],
  [/ch(?=[rl])/gu, 'k'],
  [/ch|sh/gu, 'x'],
  [/ph/gu, 'f'],
  [/h/gu, ''],
  // "Juan" is said "Ruã".
  [/^ju(?=a)/gu, 'ru'],
  // "Victor".
  [/[cp](?=t)/gu, ''],
  [/s?c(?=[eiy])|x(?=[ptc])|z/gu, 's'],
  [/qu(?=[ei])|[cq]/gu, 'k'],
  [/gu(?=[ei])/gu, 'G'],
  [/g(?=[ei])/gu, 'j'],
  [/G/gu, 'g'],
  [/y/gu, 'i'],
  [/w|l(?![aeiou])/gu, 'u'],
  [/[mn](?![aeiou])/gu, 'N'],
  // At the end, "o" is said "u", and "e" is said "i".
  [/(?<=^|[a-zN]{2})o(?=s?$)/gu, 'u'],
  [/(?<=[a-zN]{2})e(?=s?$)/gu, 'i'],
  [/(.)\1+/gu, '$1'],
];
export const soundOfV1 = (word: string): string =>
  SAID.reduce(
    (said, [written, sound]) => said.replace(written, sound).normalize('NFD'),
    word.toLowerCase().normalize('NFC'),
  );
