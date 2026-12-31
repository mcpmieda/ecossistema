import { plainV1 } from '../../../shared/teachers/names-v1';
import type { Mark, SchoolClass } from '../school';
import type { Known } from './answers';
import { listener, NAMED, type Heard } from './hearing';
import { setOf } from './question-text';
import type { Card } from './understand';

/*
 * What the robot asks is answered with a touch or in a few words: by the order, "o segundo", or by the name or
 * the number in the call of whoever is meant. Claude is not asked: only the teacher knows which of two it is.
 */
/** What there is to choose from: how it is written, and whom it is of. */
type Option = Partial<Pick<Card, 'label' | 'who'>>;
/** What may be said around it. "No segundo" is a trimester, and "os dois" are both. */
const AROUND = setOf(
  `e eh foi era seria eu quis dizer falo falei to falando digo quero acho que o a de do da dos das dois duas pro pra
  para sim isso esse essa desses dessas deles delas mesmo mesma ai lista opcao aluno aluna numero n por favor viu oxe
  pode lanca lancar coloca colocar bota botar poe marca`,
);
const WORDS = /\d[\d.,]*(?:\s?[ºª°]|[oa]\b)?|[a-z]+/gu;
const wordsIn = (text: string): string[] => plainV1(text).match(WORDS) ?? [];
const ORDER = ['ultim', 'primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim', 'oitav'];
/** "Segundo", "2ª" or, typed, "2a", which from the sixth on is a class. The last one is before the first. */
function placeOf(word: string): number | undefined {
  const [, sign, typed] = /^(?:([1-8])\s?[ºª°]|([1-5])[oa])$/u.exec(word) ?? [];
  if (sign ?? typed) return Number(sign ?? typed);
  const at = ORDER.findIndex((one) => word === `${one}o` || word === `${one}a`);
  return at < 0 ? undefined : at;
}
/** Without the grade that waits, said again after whom it is of: "o segundo que tirou 8". */
function withoutGrade(said: string, value: Mark | undefined): string {
  const again = /(?: que)? tirou(?: (\d+(?:[.,]\d+)?)(?: e (meio))?)?[\s.!?]*$/u.exec(said);
  const [told = '', points, half] = again ?? [];
  const isSame = !points || Number(points.replace(',', '.')) + (half ? 0.5 : 0) === value;
  return isSame ? said.slice(0, said.length - told.length) : said;
}
/** Of everybody who was named, and of the class, when one was. */
const isOf = ({ who = '' }: Option, names: readonly string[], named: SchoolClass | null) =>
  names.every((name) => name.split('|').includes(who)) &&
  (!named || who.startsWith(`{${named.label}:`));
/** The one in a place, or all of them when there is nobody there. Of one alone, "o primeiro, o Davi Rocha", who is
 * the second, and "o segundo do 7B", who has nobody else, are not clear. */
function placed(place: number, among: readonly number[], order: readonly number[]) {
  const at = order.at(place - 1);
  if (among.length === 1 && at !== among[0]) return null;
  return at === undefined ? among : [at];
}
function chosenOf(
  { isLost, said: { named, masked } }: Heard,
  options: readonly Option[],
  value: Mark | undefined,
): readonly number[] | null {
  const names = [...masked.matchAll(NAMED)].map(([name]) => name);
  const said = plainV1(masked.replace(NAMED, ' '))
    // "O primeiro dos dois", and "nenhum" as the microphone writes it.
    .replace(/ d[oa]s \d\b/u, ' ')
    .replace(/\bnem (?=uma?\b)/u, 'nenh');
  const rest = withoutGrade(said, value);
  const words = wordsIn(rest);
  const [word, ...more] = words.filter((one) => !AROUND.has(one));
  if (isLost || more.length || !(word || names.length)) return null;
  if (/^nenhuma?$/u.test(word ?? '')) return [];
  const all = [...options.keys()];
  const among = all.filter((at) => isOf(options[at]!, names, named));
  if (!among.length) return null;
  if (!word) return among;
  const place = placeOf(word);
  // "O segundo", between "3º trimestre" and "Ano todo", is no order of theirs, nor "segunda" and "quarta".
  const isOrdered = ({ label = '' }: Option) =>
    wordsIn(label).some((one) => placeOf(one) !== undefined);
  if (place !== undefined && options.some(isOrdered)) return null;
  if (place !== undefined)
    return placed(place, among, names.length > 0 && among.length === 1 ? all : among);
  // "O 2" is the 2 of the call, as in any grade, and "foi 2" is the grade. When the order says another one, it is
  // still asked.
  const isNumber = rest === said && /^(?:d|pr)?[oa]$/u.test(words[words.indexOf(word) - 1] ?? '');
  const isCalled = (at: number) => isNumber && options[at]!.who?.endsWith(`:${word}}`);
  return among.some(isCalled)
    ? among.filter((at, order) => isCalled(at) || String(order + 1) === word)
    : null;
}
/** Which of what the robot asks about is meant, from each way it may have been heard: more than one while it may be any
 * of them, none when it is of nobody, and null when it is another request. `value` is the grade it asks about. */
export function chosenIn(
  texts: readonly string[],
  options: readonly Option[],
  known: Known,
  { isSpoken, value }: { isSpoken: boolean; value?: Mark },
): readonly number[] | null {
  const { listen } = listener(
    known,
    isSpoken,
    options.flatMap(({ who }) => who ?? []),
  );
  for (const text of texts) {
    const found = chosenOf(listen(text), options, value);
    if (found) return found;
  }
  return null;
}
