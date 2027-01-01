
/*
 * What an exam says of its own questions by their numbers: "responda às questões de 5 a 8", "a prova tem 10 questões".
 * With other numbers in them, it is said as it was.
 */
const QUESTIONS = 'quest(?:ões|oes|ão|ao)|perguntas?';
/** A whole one: in "1,0" there is none. */
const NUMBER = String.raw`\d{1,2}(?!\d|[.,]\d)`;
const TO = String.raw`\s*[–—-]\s*|\s+(?:a|ao|à|até)\s+(?:a\s+)?`;
const AND = String.raw`\s*[,;]\s*(?:e\s+)?|\s+e\s+(?:a\s+)?`;
const LIST = `${NUMBER}(?:(?:${TO}|${AND})${NUMBER})*`;
/** What goes before it, what they are called, what links it to the numbers, and the numbers. */
const CITED = new RegExp(
  String.raw`(?<before>(?:^|[^\p{L}\d])(?:às|as|das|nas|pelas)\s+)?(?<name>${QUESTIONS})(?<link>\s*:?\s*(?:de\s+)?(?:n(?:úmeros?|[º°o]s?)?\.?\s*)?)(?<list>${LIST})`,
  'giu',
);
const STEP = new RegExp(`(?<to>${TO})|${AND}`, 'iu');

type Cited = { readonly numbers: readonly number[]; readonly found: RegExpExecArray };
/** "5 a 8" is four of them, and "5, 6 e 8", three. */
function numbersOf(list: string): number[] {
  const numbers: number[] = [];
  let rest = list;
  let isUpTo = false;
  while (rest) {
    const number = Number.parseInt(rest, 10);
    const last = numbers.at(-1) ?? number;
    for (let one = last + 1; isUpTo && one < number; one += 1) numbers.push(one);
    numbers.push(number);
    rest = rest.replace(/^\d+/u, '');
    const step = STEP.exec(rest);
    isUpTo = step?.groups?.to !== undefined;
    rest = rest.slice(step?.[0].length ?? rest.length);
  }
  return [...new Set(numbers)];
}
export const citedIn = (text: string): Cited[] =>
  [...text.matchAll(CITED)].map((found) => ({ numbers: numbersOf(found.groups!.list!), found }));

const ONE_OF_THEM: Readonly<Record<string, string>> = {
  ões: 'ão',
  oes: 'ao',
  às: 'à',
  as: 'a',
  das: 'da',
  nas: 'na',
  pelas: 'pela',
  perguntas: 'pergunta',
};
const inOne = (words: string, way: RegExp) =>
  words.replace(way, (found) => {
    const one = ONE_OF_THEM[found.toLowerCase()] ?? found;
    if (found === found.toUpperCase()) return one.toUpperCase();
    return found.charAt(0) === found.charAt(0).toUpperCase()
      ? one.charAt(0).toUpperCase() + one.slice(1)
      : one;
  });
const inARow = (numbers: readonly number[]) =>
  numbers.every((number, at) => number === numbers[0]! + at);
/** The same words, of these questions. */
function said({ numbers: old, found }: Cited, next: readonly number[]): string {
  const { before = '', name, link, list } = found.groups as Record<string, string>;
  const isPadded = /\b0\d/u.test(list!);
  const shown = next.map((number) => String(number).padStart(isPadded ? 2 : 1, '0'));
  const last = shown.at(-1)!;
  if (next.length === 1 && old.length > 1)
    return [
      inOne(before, /às|as|das|nas|pelas/iu),
      inOne(name!, /ões|oes|perguntas/iu),
      link!.replace(/de\s+/iu, ''),
      last,
    ].join('');
  const to = new RegExp(TO, 'iu').exec(list!)?.[0];
  if (to && inARow(next) && (next.length > 2 || next.length === old.length))
    return [before, name, link, shown[0], to, last].join('');
  const each = next.length > 1 ? `${shown.slice(0, -1).join(', ')} e ${last}` : last;
  return [before, name, link!.replace(/de\s+$/iu, ''), each].join('');
}

export type Renumbered = {
  /** The number each question had and the one it has now: null when it is not there any more. */
  readonly now: ReadonlyMap<number, number | null>;
  readonly count: readonly [was: number, now: number];
};
const UNITS = 'uma duas três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze';
const WORDS = [
  '',
  ...UNITS.split(' '),
  ...'dezesseis dezessete dezoito dezenove vinte'.split(' '),
  ...UNITS.split(' ')
    .slice(0, 9)
    .map((unit) => `vinte e ${unit}`),
  'trinta',
];
/** "10 questões", "10 (dez) questões", "dez questões". */
const COUNTED = new RegExp(
  String.raw`(^|[^\p{L}\d.,])(\d{1,2})?(\s*\(?)(${WORDS.slice(1).reverse().join('|')})?(\)?\s+quest(?:ões|oes|ão|ao))(?!\p{L})`,
  'giu',
);
function countedAgain(text: string, [was, now]: Renumbered['count']): string {
  const [old, next] = [WORDS[was], WORDS[now]];
  if (was === now || !old || !next) return text;
  return text.replace(
    COUNTED,
    (whole, before: string, many = '', space: string, word = '', after: string) => {
      const isIt = many ? Number(many) === was : word.toLowerCase() === old;
      if (!isIt) return whole;
      const digits = many && String(now).padStart(many.startsWith('0') ? 2 : 1, '0');
      const inWords = word && (word === word.toUpperCase() ? next.toUpperCase() : next);
      return before + digits + space + inWords + after;
    },
  );
}
/** What is said of the questions, of the numbers they have now; `lost`, when it was only of some that are not there. */
export function toldAgain(
  text: string,
  { now, count }: Renumbered,
  from = 0,
): { readonly text: string; readonly lost: boolean } {
  let [next, lost] = [text, false];
  for (const one of citedIn(text).reverse()) {
    const { numbers, found } = one;
    // The number of a question, and not something said of it; or of something else. One in the middle may not be there.
    if (found.index < from || !now.has(numbers[0]!) || !now.has(numbers.at(-1)!)) continue;
    const left = numbers.flatMap((number) => now.get(number) ?? []).sort((a, b) => a - b);
    if (!left.length) lost = true;
    else if (left.join() !== numbers.join())
      next =
        next.slice(0, found.index) + said(one, left) + next.slice(found.index + found[0].length);
  }
  return { text: countedAgain(next, count), lost };
}
