import { plainV1 } from '../../../shared/teachers/names-v1';
import { inDigitsV1 } from '../../../shared/teachers/numbers-v1';

/*
 * Out loud nothing is said at once: there is the sound of who is still thinking, a word twice, the same
 * question again. It goes away here, before the robot reads the request. What is said to somebody else in
 * the room takes more than this, and is told apart by Claude.
 */
const SOUNDS = [
  // "Éeee", "ããã", "ah", "hum". "É" and "a" by themselves are words.
  '[eéê]{2,}h*',
  '[aãâ]{2,}h*',
  'a+h+[mn]*',
  'h+[aã]+[mn]*',
  'u*h+u*m+',
  'u+h+',
  'né',
  'tipo(?: assim)?',
  'assim',
  'sabe',
  'entendeu',
  '(?:es)?pera(?: ?a?[ií])?',
  'deixa(?: eu| me)? (?:ver|pensar|lembrar)',
  'vamos ver',
];
const THINKING = new RegExp(String.raw`(?<![\p{L}\d])(?:${SOUNDS.join('|')})(?![\p{L}\d])`, 'giu');
const NUMBERS = new Set('zero um dois tres quatro cinco seis sete oito nove dez meio'.split(' '));

/** A request as who thinks before speaking would make it. What is said twice in a row is there once, but
 * for a number: that may be the student, and then the grade. */
export function fluent(text: string): string {
  const words =
    text
      .normalize('NFC')
      // "O oitavo", written as a fraction.
      .replace(/\b1\/([6-9])\b/gu, '$1º')
      // "Tirou oito", said in one breath.
      .replace(/\b[tg]iroito\b/giu, 'tirou 8')
      .replace(THINKING, ' ')
      .match(/\S+\s*/gu) ?? [];
  const plain = words.map((word) => plainV1(word).replace(/[^a-z\d]/gu, ''));
  const isWord = (word: string) => /[a-z]/u.test(word) && !NUMBERS.has(word);
  for (let size = Math.floor(words.length / 2); size > 0; size -= 1)
    for (let at = words.length - 2 * size; at >= 0; at -= 1) {
      const piece = plain.slice(at, at + size);
      const isAgain = piece.every((word, index) => word === plain[at + size + index]);
      if (!isAgain || !piece.some(isWord)) continue;
      words.splice(at, size);
      plain.splice(at, size);
    }
  return words.join('').trim();
}
