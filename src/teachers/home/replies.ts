import { plainV1 } from '../../../shared/teachers/names-v1';
import type { Mark, SchoolClass } from '../school';
import type { Known } from './answers';
import { listener, NAMED, type Heard } from './hearing';
import type { Card } from './understand';
import { setOf } from './wordings';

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
  pode lanca lancar coloca colocar bota botar poe marca reserva reservar reserve`,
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
/** "Sim" and "não", as they are said out loud: "é isso mesmo", "não, nenhum dos dois". */
const IS_YES = setOf(
  'sim ta isso exato exatamente certo claro ok aham uhum positivo pode certeza quis foi e eh reserva reservar reserve muda mudar troca trocar',
);
const AROUND_YES = setOf('mesmo bom ai por favor esse essa viu robo ser com eu dizer sera');
const IS_NO = setOf('nao nenhum nenhuma nada negativo');
const AROUND_NO = setOf(
  `e eh era foi isso esse essa disso quis dizer eu outra outro coisa mesmo robo obrigado obrigada quero deixa pra la reserva reservar muda mudar troca trocar dos das
  dois duas deles delas desses dessas`,
);
/** Whether it is a yes or a no, and nothing else. */
function yesOrNo(text: string): boolean | null {
  const words = plainV1(text).match(/[a-z\d]+/gu) ?? [];
  const isOnly = (its: ReadonlySet<string>, around: ReadonlySet<string>) =>
    words.some((word) => its.has(word)) && words.every((word) => its.has(word) || around.has(word));
  if (isOnly(IS_NO, AROUND_NO)) return false;
  return isOnly(IS_YES, AROUND_YES) || null;
}
/** What a yes or a no is of: the card that says it or, for a yes, the only thing that is asked about; all of them while it
 * may be more than one. A no is "outra coisa" and, without it, nothing. After "era outra?" it was right as it was. */
export function agreedIn(
  texts: readonly string[],
  { line, cards }: { line: string; cards: readonly Option[] },
): readonly number[] | null {
  const isYes = texts.map(yesOrNo).find((one) => one !== null);
  if (isYes === undefined) return null;
  const all = [...cards.keys()];
  const called = (words: RegExp) => all.filter((at) => words.test(plainV1(cards[at]!.label ?? '')));
  const told = called(isYes ? /^sim\b/u : /^nao\b/u);
  if (told.length) return told;
  const other = called(/^outra coisa$/u);
  if (!isYes) return /\bera outra\?$/iu.test(line) ? [] : other;
  const asked = all.filter((at) => !other.includes(at));
  return asked.length === 1 ? asked : all;
}
/** The letter of a class, alone: "o D", "dê", "letra C". */
const LETTER =
  /^(?:(?:e|eh|foi|[oa]|d[oa]|n[oa]|turma|letra|quero) )*(?:([a-h])|([bcdg])e|(ef)e|(ag)a)$/u;
function letteredIn(text: string, options: readonly Option[]): readonly number[] | null {
  const [, letter, name, ef, aga] = LETTER.exec(wordsIn(text).join(' ')) ?? [];
  const called = letter ?? name ?? ((ef && 'f') || (aga && 'h'));
  if (!called) return null;
  const found = options.findIndex(
    ({ label = '' }) => /^[6-9](?:º )?[A-H]$/u.test(label) && label.endsWith(called.toUpperCase()),
  );
  return found < 0 ? null : [found];
}
/** Said as it is written: "nono A", for "9A", or the name that it sounded like. */
function calledIn(heard: Heard, options: readonly Option[], listen: (text: string) => Heard) {
  const nameOf = ({ said: { named, masked } }: Heard) =>
    [named?.label, ...wordsIn(masked).filter((one) => !AROUND.has(one))].join(' ').trim();
  const name = nameOf(heard);
  const found = options.findIndex(({ label }) => label && nameOf(listen(label)) === name);
  if (name && found >= 0) return [found];
  // "Do 7B", of what is asked of one class or of another.
  const label = heard.said.named?.label;
  const isOnlyIt = name.replace(/ (?:n[oa]|em)$/u, '') === label;
  const ofClass = [...options.keys()].filter(
    (at) => isOnlyIt && listen(options[at]!.label ?? '').said.named?.label === label,
  );
  if (ofClass.length === 1) return ofClass;
  // "A folha", of "Coluna de nota" and "Folha para imprimir": a part of what is written in only one of them.
  const words = name.split(' ');
  const isPart = ({ label: written = '' }: Option) =>
    words.every((word) => word.length > 2 && wordsIn(written).includes(word));
  const withAll = [...options.keys()].filter((at) => isPart(options[at]!));
  return withAll.length === 1 ? withAll : null;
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
    const heard = listen(text);
    const found =
      letteredIn(text, options) ??
      chosenOf(heard, options, value) ??
      calledIn(heard, options, listen);
    if (found) return found;
  }
  return null;
}
