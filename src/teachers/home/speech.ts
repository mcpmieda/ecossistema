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
  'hein',
  '(?:es)?pera(?: ?a?[ií])?',
  'deixa(?: eu| me)? (?:ver|pensar|lembrar)',
  'vamos ver',
  'no caso',
  'na verdade',
];
const THINKING = new RegExp(String.raw`(?<![\p{L}\d])(?:${SOUNDS.join('|')})(?![\p{L}\d])`, 'giu');
const NUMBER = /^(?:um|meio)$/u;
/** What is typed in a hurry, and a word that the microphone writes as two, or as it sounds. */
const SHORT: Readonly<Record<string, string>> = {
  q: 'que',
  oq: 'o que',
  pq: 'por que',
  qdo: 'quando',
  qnd: 'quando',
  qto: 'quanto',
  qtos: 'quantos',
  qts: 'quantos',
  qnto: 'quanto',
  qntos: 'quantos',
  qnts: 'quantos',
  qntas: 'quantas',
  qm: 'quem',
  qtas: 'quantas',
  cm: 'como',
  hj: 'hoje',
  agr: 'agora',
  msm: 'mesmo',
  vc: 'você',
  cmg: 'comigo',
  pfv: 'por favor',
  obg: 'obrigado',
  p: 'para',
  ñ: 'não',
  tb: 'também',
  tbm: 'também',
  mt: 'muito',
  mto: 'muito',
  mta: 'muita',
  mts: 'muitas',
  mtas: 'muitas',
  mtos: 'muitos',
  qse: 'quase',
  pt: 'ponto',
  pts: 'pontos',
  rec: 'recuperação',
  trab: 'trabalho',
  trim: 'trimestre',
  prox: 'próxima',
  'tri mestre': 'trimestre',
  // The assessment of the state, as it is said and as the microphone writes it.
  kaedi: 'CAED',
  kaédi: 'CAED',
  kaed: 'CAED',
  'ka edi': 'CAED',
  caedi: 'CAED',
  caédi: 'CAED',
  caed: 'CAED',
  'ca edi': 'CAED',
};
const IN_SHORT = new RegExp(
  String.raw`(?<![\p{L}\d])(?:${Object.keys(SHORT).join('|')})(?![\p{L}\d])`,
  'giu',
);

/** "Mapa d sala", "alunos c nota baixa", "quem n fez", "n lança", "a Camila n", "7 d 10": but for the letter of a
 * class, "no 7A e no C amanhã", and "aluno n 5". */
const BEFORE_LETTER =
  '[dn][ao]|pr[ao]|ano|turma|sala|sexto|s[eé]tim[oa]|oitav[oa]|non[oa]|alun[oa]';
const LETTER = new RegExp(
  [
    String.raw`(?<=\p{L}{2} )(?<!(?<!\p{L})(?:${BEFORE_LETTER}) )[cdn](?= \p{L}{2})`,
    String.raw`(?<=^|, ?| e )n(?= \p{L}{2})`,
    String.raw`(?<=\p{L}{2} )n(?=\s*(?:[,.;!?]|$))`,
    String.raw`(?<=\d )d(?= \d)`,
  ].join('|'),
  'giu',
);
const LETTERS: Readonly<Record<string, string>> = { c: 'com', d: 'de', n: 'não' };
/** "6a feira". */
const WEEKDAY = /\b([2-6])[aª]?[\s-]{0,3}feira\b/giu;
const WEEKDAYS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta'];

/** "O nono ano C" and "o nono ano D", as the microphone writes them: "o nono a não ser", "o nono a noite". It is no class
 * with something left out of it, "a não ser que", "a não ser o 9B". */
const AFTER_YEAR = String.raw`(?<=(?<!\p{L})(?:sexto|s[eé]timo|oitavo|nono|[6-9][ºo°]) )`;
const THE_END = String.raw`(?=[\s.?!]*$|,? (?:na tela|na tabela|nas notas|(?:para|pra) mim|por favor|aí|agora|hoje|amanhã)(?!\p{L}))`;
const YEAR_SPREAD = new RegExp(
  String.raw`${AFTER_YEAR}a n[ãa]?o (ser|s[êe]i?|c[êe]?|b[êe]?|v[êe]|d[êe]?|h?[áa])${THE_END}`,
  'giu',
);
const AT_NIGHT = new RegExp(`${AFTER_YEAR}a noit[ei]${THE_END}`, 'giu');

/** A request as who thinks before speaking would make it, with its numbers in digits. What is said twice in
 * a row is there once, but for a number: that may be the student, and then the grade. */
export function fluent(text: string): string {
  const said = text
    .normalize('NFC')
    // "Mostraaa a tabelaaa", drawled: no word has the same vowel three times.
    .replace(/(?<=\p{L})([aeiouáâãàéêíóôõú])\1{2,}/gu, '$1')
    // "O oitavo", written as a fraction.
    .replace(/\b1\/([6-9])\b/gu, '$1º')
    .replace(YEAR_SPREAD, (_, letter: string) => `ano ${letter}`)
    .replace(AT_NIGHT, 'ano D')
    // "7-A".
    .replace(/(?<![\p{L}\d])([6-9][ºo°ª]?)-(?=[a-h](?![\p{L}\d]))/giu, '$1')
    // "Tirou oito", said in one breath.
    .replace(/\b[tg]iroito\b/giu, 'tirou 8')
    .replace(/\b([1-3])(?=tri)/giu, '$1 ')
    .replace(IN_SHORT, (short) => SHORT[short.toLowerCase()]!)
    .replace(LETTER, (letter) => LETTERS[letter.toLowerCase()]!)
    .replace(WEEKDAY, (_, number: string) => `${WEEKDAYS[Number(number) - 2]}-feira`)
    .replace(THINKING, ' ');
  const words = inDigitsV1(said).match(/\S+\s*/gu) ?? [];
  const plain = words.map((word) => plainV1(word).replace(/[^a-z\d]/gu, ''));
  const isWord = (word: string) => /[a-z]/u.test(word) && !NUMBER.test(word);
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
