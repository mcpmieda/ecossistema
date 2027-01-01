import { plainV1 } from '../../../../shared/teachers/names-v1';
import { capital } from '../measures';
import { setOf } from '../question-text';
import { apart, soundsOf } from '../sounds';

/*
 * A word letter by letter, "C A E D", "cê, a, é, dê" or "T de tatu, H de hora", for when the microphone writes another one
 * than what was said. It is put together before the request is read.
 */
/** How each letter is called, as the microphone writes it. */
const LETTERS: Readonly<Record<string, string>> = {
  be: 'b',
  ce: 'c',
  de: 'd',
  efe: 'f',
  ge: 'g',
  gue: 'g',
  aga: 'h',
  jota: 'j',
  ca: 'k',
  ka: 'k',
  ele: 'l',
  eme: 'm',
  ene: 'n',
  pe: 'p',
  que: 'q',
  erre: 'r',
  esse: 's',
  te: 't',
  ve: 'v',
  dablio: 'w',
  xis: 'x',
  ipsilon: 'y',
  ze: 'z',
};
/** Words of every day too: alone they spell nothing. */
const COMMON = setOf('de ele esse que te ca ve');
/** "Soletrando:", "vou soletrar o título", with the letters after it. */
const SAYS_SO = new RegExp(
  `(?:(?:vou|deixa|eu|te|posso|quero|entao|agora) )*(?:soletr(?:a|ando|ar|o|e)|letra (?:por|a) letra)${'(?: (?:o|a|pra|para|voce|titulo|nome|palavra|ele|ela|mim|aqui|ai|e))*'}$`,
  'u',
);
/** "As turmas A, B e C" spell nothing. */
const OF_CLASSES = setOf(
  'turma turmas ano anos sexto sextos setimo setimos oitavo oitavos nono nonos',
);
/** As many letters as an acronym has: written in capitals, it stays so. */
const ACRONYM = 5;

type Token = { word: string; plain: string; at: number; end: number };
type Run = { letters: string; from: number; to: number; clear: number };
const tokensOf = (text: string): Token[] =>
  [...text.matchAll(/\p{L}+/gu)].map(({ 0: word, index }) => ({
    word,
    plain: plainV1(word),
    at: index,
    end: index + word.length,
  }));
const isBeside = (text: string, one: Token, next: Token | undefined) =>
  next !== undefined && /^[\s,.;–-]{1,3}$/u.test(text.slice(one.end, next.at));
/** "C de casa": the words after a letter that only tell which it is. */
function isSampled([of, sample]: readonly Token[], letter: string): boolean {
  const isLong = sample !== undefined && sample.word.length > 2;
  return of?.plain === 'de' && isLong && sample.plain.startsWith(plainV1(letter));
}
const isCapital = (letter: string) => letter !== letter.toLowerCase();
/** As many of the words before a place, one after the other. */
const lettersOf = (tokens: readonly Token[], at: number, many: number) =>
  tokens
    .slice(Math.max(0, at - many), at)
    .map(({ word }) => word)
    .join('');
/** The letter that a word is, where it is: "é" and "ó" are how the E and the O are called, inside of a word. */
function letterAt(
  text: string,
  tokens: readonly Token[],
  at: number,
  letters: string,
): string | undefined {
  const { word, plain, end } = tokens[at]!;
  // In "S A E B de leitura", after letters that were written, it is a word.
  const isWritten = letters !== '' && letters === lettersOf(tokens, at, letters.length);
  if (word.length > 1) return isWritten && COMMON.has(plain) ? undefined : LETTERS[plain];
  const next = tokens[at + 1];
  const isSpoken = /[éó]/u.test(word);
  if (!isSpoken) return !letters || isCapital(word) === isCapital(letters) ? word : undefined;
  // In "C A E D é dia 15" it is a word.
  const isLast = !/[\p{L}\d]/u.test(text.slice(end));
  const goesOn =
    isBeside(text, tokens[at]!, next) && (next!.word.length === 1 || next!.plain in LETTERS);
  if (!isLast && !goesOn) return undefined;
  return isCapital(letters || (next?.word ?? '')) ? plain.toUpperCase() : plain;
}
/** The letters one after the other from a word on, each by itself, by its name or as "C de casa". */
function runFrom(text: string, tokens: readonly Token[], start: number): Run {
  const run: Run = { letters: '', from: tokens[start]!.at, to: tokens[start]!.at, clear: 0 };
  let at = start;
  while (tokens[at] && (at === start || isBeside(text, tokens[at - 1]!, tokens[at]))) {
    const { word, plain } = tokens[at]!;
    const letter = letterAt(text, tokens, at, run.letters);
    if (letter === undefined) break;
    const isSample = isSampled(tokens.slice(at + 1, at + 3), letter);
    run.letters += letter;
    run.clear += Number(isSample || (word.length > 1 && !COMMON.has(plain)));
    at += isSample ? 3 : 1;
    run.to = tokens[at - 1]!.end;
  }
  return run;
}
/** What comes before a word, as it is compared. */
const before = (text: string, at: number) =>
  plainV1(text.slice(0, at))
    .split(/[\s,:]+/u)
    .filter(Boolean)
    .join(' ');
/** "7A, B e C": the letters are of classes, from the first of them. */
function isOfClasses(text: string, tokens: readonly Token[], start: number): boolean {
  let first = start;
  while (
    first > 0 &&
    tokens[first - 1]!.word.length === 1 &&
    isBeside(text, tokens[first - 1]!, tokens[first])
  )
    first -= 1;
  const last = before(text, tokens[first]!.at).split(' ').at(-1)!;
  return OF_CLASSES.has(last) || /\d[ºo°]?$/u.test(last);
}
/** Whether it is a word spelt, and not "a, e, o", and how much of it was said by its name. */
function isSpelt(text: string, tokens: readonly Token[], start: number): boolean {
  const { letters, clear, from } = runFrom(text, tokens, start);
  if (letters.length < 2 || isOfClasses(text, tokens, start)) return false;
  if (SAYS_SO.test(before(text, from))) return true;
  // "É C A E D" begins with no letter.
  if (tokens[start]!.word === 'é') return false;
  if (clear > 0) return letters.length > (clear > 1 ? 2 : 3);
  const isAlone = tokens
    .slice(start, start + letters.length)
    .every(({ word }) => word.length === 1);
  return isAlone && letters.length > 2 && /[^aeiou]/iu.test(plainV1(letters));
}
/** What was said by the names of the letters is no acronym, nor is a long word in capitals. */
function wordOf({ letters, clear }: Run): string {
  if (clear > 0) return plainV1(letters);
  return isCapital(letters) && letters.length > ACRONYM
    ? letters.charAt(0) + letters.slice(1).toLowerCase()
    : letters;
}

/** Where so many words before a place begin. */
function lastWords(text: string, to: number, many: number): number {
  const words = [...text.slice(0, to).matchAll(/[^\s,:]+/gu)];
  return words[words.length - many]?.index ?? 0;
}
/** A request with the words that were spelt in it put together, and the last of them; none when nothing was spelt. */
export function respelt(request: string): { text: string; word: string } {
  let text = request.normalize('NFC');
  let word = '';
  for (let from = 0; ;) {
    const tokens = tokensOf(text);
    const at = tokens.findIndex((token, index) => token.at >= from && isSpelt(text, tokens, index));
    if (at < 0) return { text, word };
    const run = runFrom(text, tokens, at);
    const told = before(text, run.from);
    const [way = ''] = SAYS_SO.exec(told) ?? [];
    word = wordOf(run);
    // Without the "vou soletrar o título", which is no part of it.
    const start = way
      ? text.slice(0, lastWords(text, run.from, way.split(' ').length))
      : text.slice(0, run.from);
    text = `${start}${word}${text.slice(run.to)}`;
    from = start.length + word.length;
  }
}

/** As far as the word that was heard may be from the one that was spelt. */
const SOUNDS_LIKE = 0.45;
/** A name with the word that was spelt in the place of the one that sounds like it: "Maquete da Taís", with "Thaís". Without
 * such a word, it is the whole name. */
export function corrected(name: string, word: string): string {
  const words = name.split(' ');
  const far = words.map((one) => apart(soundsOf(one), soundsOf(word)));
  const least = Math.min(...far);
  if (words.length < 2 || least > SOUNDS_LIKE) return word;
  const own = isCapital(words[far.indexOf(least)]!.charAt(0)) ? capital(word) : word;
  return words.map((one, at) => (at === far.indexOf(least) ? own : one)).join(' ');
}
