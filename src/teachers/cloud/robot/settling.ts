import { cardAgain, cardsIn } from './card';
import { examIn, type Exam, type Question } from './exam';
import { sumOf } from './mistakes';
import { toldAgain } from './notices';
import { around } from './nodes';
import { countFrom, marksOf } from './numbering';
import { bothOf, linesIn, paragraphsOf, replace, rewrite, textOf, type Line } from './pages';

/*
 * An exam whose questions are others, or in another order, put right: their numbers, each as it was written, what is said
 * of them by those numbers, where the answers are marked, and how much all of them are worth.
 */
/** A document that is open, as it is by now. */
export type Open = {
  readonly xml: Document;
  readonly lists: Document | null;
  paragraphs: Element[];
  marks: string[];
  exam: Exam;
};
export function look(
  { xml, lists }: Pick<Open, 'xml' | 'lists'>,
  ends?: ReadonlyMap<Element, Element>,
): Open {
  const paragraphs = paragraphsOf(xml);
  const marks = lists ? marksOf(paragraphs, lists) : [];
  return { xml, lists, paragraphs, marks, exam: examIn(paragraphs, marks, ends) };
}

/** What was done to them. */
export type Done = {
  /** The parts of the exam, with the questions in the order they are in now: the same ones, where nothing is another. */
  readonly parts: readonly (readonly Question[])[];
  /** What may be of no question by now. */
  readonly left: readonly Element[];
};
type Now = ReadonlyMap<Question, number>;
const padded = (number: number, isLong: boolean) => String(number).padStart(isLong ? 2 : 1, '0');
/** Writes the numbers that are written, each as it was. */
function writeNumbers(part: readonly Question[], now: Now): void {
  const wrote = ({ start, digits }: Question) => (digits ? textOf(start).slice(...digits) : '');
  const isLong = part.some((one) => wrote(one).startsWith('0'));
  for (const one of part) {
    const [number, was] = [now.get(one)!, wrote(one)];
    if (!was || number === one.number) continue;
    const [start, stop] = one.digits!;
    const put = padded(number, was.startsWith('0') || (was.length > 1 && isLong));
    for (const each of bothOf(one.start)) replace(each, { start, stop, put });
  }
}
/** Has Word count again from where it would draw another number; whether it did. */
function countAgain({ xml, lists }: Open, questions: readonly Question[], now: Now): boolean {
  if (!lists) return false;
  const paragraphs = paragraphsOf(xml);
  let marks = marksOf(paragraphs, lists);
  let hasCounted = false;
  for (const one of questions.filter(({ digits }) => !digits)) {
    const at = paragraphs.indexOf(one.start);
    if (Number(/\d+/u.exec(marks[at]!)?.[0]) === now.get(one)) continue;
    countFrom(paragraphs.slice(at), now.get(one)!, lists);
    marks = marksOf(paragraphs, lists);
    hasCounted = true;
  }
  return hasCounted;
}

export type Total = readonly [was: string, now: string] | null;
const amountIn = (words: string) => Number(words.replace(',', '.'));
/** How much all of it is worth, and how much each question is, when it is the same for all of them. */
const TOTAL =
  /((?:valor|vale(?:ndo)?|total|soma)[^\d\n]{0,20})(\d{1,3}(?:[.,]\d{1,3})?)(?![\d%])/giu;
const EACH = [
  /cada\s[^\d\n]{0,30}(\d{1,2}(?:[.,]\d{1,3})?)/iu,
  /(\d{1,2}(?:[.,]\d{1,3})?)[^\d\n]{0,12}\scada(?!\p{L})/iu,
];
/** What is written out of the questions. */
function outOf({ paragraphs, exam }: Open): Element[] {
  const blocks = exam.flat().flatMap((one) => one.blocks);
  return paragraphs.filter((one) => !blocks.some((block) => block.contains(one)));
}
export function sumIn(open: Open): number | null {
  const starts = new Map(open.exam.flat().map((one) => [one.start, one]));
  // Only the questions begin with a number there: a list in one of them is not of others.
  const lines = linesIn(open.paragraphs, [], String).map(([at, text]): Line => {
    const one = starts.get(open.paragraphs[Number(at)]!);
    return [at, one ? `${one.number}. ${text.slice(one.digits?.[1])}` : `· ${text}`];
  });
  const { sum, silent = [] } = sumOf(lines) ?? {};
  if (sum !== undefined) return silent.length ? null : sum;
  const each = outOf(open).flatMap((one) => {
    const text = textOf(one);
    return EACH.map((way) => way.exec(text)?.[1]).find(Boolean) ?? [];
  });
  const all = each.length === 1 ? amountIn(each[0]!) * open.exam.flat().length : null;
  return all && Math.round(all * 1000) / 1000;
}
/** The total the exam says, when it was the sum of its questions and is not any more. */
export function setTotal(open: Open, sum: number | null): Total {
  const next = sum === null ? null : sumIn(open);
  if (next === null || next === sum) return null;
  let total: Total = null;
  for (const one of outOf(open)) {
    const text = textOf(one).replaceAll(TOTAL, (whole, before: string, was: string) => {
      // "Total de questões: 10" is of how many they are.
      if (amountIn(was) !== sum || /quest/iu.test(before)) return whole;
      const [, sign = ',', after = ''] = /([.,])(\d+)/u.exec(was) ?? [];
      const least = String(next).split('.')[1]?.length ?? 0;
      const now = next.toFixed(Math.max(after.length, least)).replace('.', sign);
      total = [was, now];
      return before + now;
    });
    if (text !== textOf(one)) bothOf(one).forEach((each) => rewrite(each, text));
  }
  return total;
}

export type Told = {
  readonly now: Now;
  /** How many lines that speak of the questions by their numbers were put right. */
  readonly notices: number;
  /** Where the answers are marked was put right. */
  readonly hasCard: boolean;
  readonly left: readonly Element[];
  readonly hasCounted: boolean;
};
/** Puts right what is said of the questions by the numbers they had. */
export function settle(open: Open, { parts, left }: Done): Told {
  const { xml, exam } = open;
  const now = new Map(
    parts.flatMap((part, nth) =>
      part.map((one, at) => {
        const number = part === exam[nth] ? one.number : exam[nth]![0]!.number + at;
        return [one, number] as const;
      }),
    ),
  );
  // With two of the same number, what is said is of the first.
  const maps = exam.map(
    (part) => new Map([...part].reverse().map((one) => [one.number, now.get(one) ?? null])),
  );
  const paragraphs = paragraphsOf(xml);
  const cards = cardsIn(xml, paragraphs, exam);
  const ends = cards.map((slots) => {
    const map = maps.find((one) => slots.every(({ number }) => one.has(number)));
    return map ? cardAgain(slots, map) : 'odd';
  });
  // One that is not as the others is for the teacher to see.
  const lost = cards
    .filter((_, nth) => ends[nth] === 'odd')
    .flatMap((slots) => slots.map(({ place }) => around(place, 'tbl') ?? place));
  const places = cards.flat().map(({ place }) => place);
  const partOf = (paragraph: Element) =>
    exam.findIndex((part) =>
      part.some((one) => [...one.above, ...one.blocks].some((block) => block.contains(paragraph))),
    );
  const digits = new Map(exam.flat().map((one) => [one.start, one.digits?.[1]]));
  const [were, are] = [exam.flat().length, now.size];
  const blocks = exam.flat().flatMap((one) => one.blocks);
  let notices = 0;
  for (const one of paragraphs) {
    const text = textOf(one);
    if (!/quest|pergunta/iu.test(text) || places.some((place) => place.contains(one))) continue;
    const map = maps.length === 1 ? maps[0] : maps[partOf(one)];
    // How many they are is not said in one of them: "Ana acertou 10 questões" is of Ana.
    const count = [were, blocks.some((block) => block.contains(one)) ? were : are] as const;
    const told = toldAgain(text, { now: map ?? new Map(), count }, digits.get(one) ?? 0);
    if (told.lost) lost.push(one);
    if (told.text === text) continue;
    notices += 1;
    bothOf(one).forEach((each) => rewrite(each, told.text));
  }
  parts.forEach((part) => writeNumbers(part, now));
  const hasCounted = countAgain(open, parts.flat(), now);
  const hasCard = ends.includes('right');
  return { now, notices, hasCard, hasCounted, left: [...left, ...lost] };
}
