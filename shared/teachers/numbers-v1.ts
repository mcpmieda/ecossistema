/*
 * The numbers of a request, as they are said: "o vinte e três" is the 23.
 */
const UNITS =
  `zero um dois tr[eê]s quatro cinco seis sete oito nove dez onze doze treze (?:qua|ca)torze quinze
  dezesseis dezessete dezoito dezenove`.split(/\s+/u);
const TENS = ['vinte', 'trinta', 'quarenta'];
const either = (words: readonly string[]) => words.join('|');
const isIt = (word: string) => (one: string) => new RegExp(`^${one}$`, 'iu').test(word);
const TEN = new RegExp(
  String.raw`(?<!\p{L})(${either(TENS)})(?: e (${either(UNITS.slice(1, 10))}))?(?!\p{L})`,
  'giu',
);
/** "Um" is one only as somebody's number. */
const ONE = /(?<=(?<!\p{L})(?:[oa]|n[uú]mero) )um(?!\p{L})/giu;
const UNIT = new RegExp(
  String.raw`(?<!\p{L})(?:${either(UNITS.filter((one) => one !== 'um'))})(?!\p{L})`,
  'giu',
);
/** With each number in digits, whatever the case and the accents. */
export const inDigitsV1 = (text: string): string =>
  text
    .replace(TEN, (_, ten: string, unit?: string) =>
      String((TENS.findIndex(isIt(ten)) + 2) * 10 + (unit ? UNITS.findIndex(isIt(unit)) : 0)),
    )
    .replace(ONE, '1')
    .replace(UNIT, (word) => String(UNITS.findIndex(isIt(word))));
