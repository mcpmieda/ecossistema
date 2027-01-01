import { plainV1 } from '../../../../shared/teachers/names-v1';
import { amountText, questionsOf, type Question } from './in-document';
import type { Line } from './pages';
import { any, within } from './ways';

/*
 * What is wrong in a test and the page sees by itself, for nothing: the sum of what the questions are worth, their
 * numbers, the ways to answer and a day that does not exist. Only what is sure: a warning that is not so is worse than
 * none. What is wrong in what a question says, Claude looks for (`cloud-review-rules-v1.ts`).
 */
const textOf = ([, text]: Line) => plainV1(text).replace(/\s+/gu, ' ').trim();
const UNIT = '(?:pontos?|pts?)';
const SAID = String.raw`\bval(?:or|e|endo)(?: total)?(?: ?[:=»›-])? ?(\d{1,3}(?:[.,]\d{1,2})?)(?![\d%])`;
/** "(1,0)", "(2 pontos)": "(3)" is the number of something. */
const INSIDE = String.raw`\( ?(\d{1,3}[.,]\d{1,2}|\d{1,3}(?= ?${UNIT}))(?: ?${UNIT})?\.? ?\)`;
/** How much something is worth, said as such: a question may be of who made 20 points in a game. */
const WORTH = new RegExp(any(SAID, INSIDE), 'gu');
const amountsIn = (lines: readonly Line[], way = WORTH): number[] =>
  lines.flatMap((line) =>
    [...textOf(line).matchAll(way)].map(([, said, inside]) =>
      Number((said ?? inside)!.replace(',', '.')),
    ),
  );
const [OF_ALL, LOOSE] = [new RegExp(SAID, 'gu'), new RegExp(INSIDE, 'gu')];
/** "0,5 cada", "cada item vale 0,5": how many they are, the page does not know. */
const IS_OF_EACH = within(
  String.raw`\d(?: ?${UNIT})?\)? cada\b`,
  String.raw`\bcada [a-z]+ (?:vale|valendo)\b`,
);
/** How much a question is worth: undefined when it does not say, and null when it is not clear. */
function worthOf({ lines }: Question): number | null | undefined {
  const all = amountsIn(lines);
  if (all.length && lines.some((line) => IS_OF_EACH.test(textOf(line)))) return null;
  if (all.length < 2) return all[0];
  const sum = (some: readonly number[]) => some.reduce((one, other) => one + other, 0);
  // Its parts, each with its own, or all of it and then each of them.
  if (!amountsIn(lines.slice(0, 1)).length) return sum(all);
  const [whole, ...parts] = all;
  return Math.abs(whole! - sum(parts)) < 0.01 ? whole : null;
}
type Sum = { readonly sum: number; readonly total?: number; readonly isWhole: boolean };
/** What the questions are worth together, and what the test says; null when one of them is not clear. */
export function sumOf(lines: readonly Line[]): Sum | null {
  const all = questionsOf(lines);
  const worths = all.map(worthOf);
  const known = worths.filter((one) => typeof one === 'number');
  if (worths.includes(null) || known.length < 2) return null;
  const own = new Set(all.flatMap((one) => one.lines));
  const around = lines.filter((line) => !own.has(line));
  // Of a question that was not seen to be one.
  if (amountsIn(around, LOOSE).length) return null;
  const [total, ...others] = amountsIn(around, OF_ALL);
  const sum = Math.round(known.reduce((some, one) => some + one, 0) * 100) / 100;
  const isWhole = known.length === all.length;
  return total === undefined || others.length ? { sum, isWhole } : { sum, total, isWhole };
}
function ofSum(lines: readonly Line[]): string[] {
  const found = sumOf(lines);
  if (found?.total === undefined || found.sum === found.total) return [];
  // With one that does not say, it may be what is missing.
  if (!found.isWhole && found.sum < found.total) return [];
  return [`As questões somam ${amountText(found.sum)}, e a prova diz ${amountText(found.total)}.`];
}

function ofNumbers(all: readonly Question[]): string[] {
  if (all.length < 3 || all[0]!.number !== 1) return [];
  const steps = all.slice(1).map(({ number }, at) => ({ number, step: number - all[at]!.number }));
  const wrong = steps.filter(({ step }) => step !== 1);
  // More than one: they are of two lists, or not of questions.
  const [only, ...others] = wrong;
  if (!only || others.length) return [];
  // "1º) Leia o texto" and then its own 1 are not the same.
  if (only.step === 0 && only.number > 1) return [`Há duas questões ${only.number}.`];
  return only.step === 2
    ? [`Falta a questão ${only.number - 1}: da ${only.number - 2} passa para a ${only.number}.`]
    : [];
}

const WAY = /^\(? ?([a-e]) ?[).–-]/u;
function ofWays({ number, lines }: Question): string[] {
  const ways = lines.flatMap((line) => {
    const text = textOf(line);
    const [start, letter] = WAY.exec(text) ?? [];
    if (!start || !letter) return [];
    return [
      {
        letter,
        said: text
          .slice(start.length)
          .replace(/[^a-z\d]+/gu, ' ')
          .trim(),
      },
    ];
  });
  // Two are parts of a question more often than ways to answer it.
  if (ways.length < 3) return [];
  for (const [at, { letter, said }] of ways.entries()) {
    const before = ways.slice(0, at);
    if (before.some((one) => one.letter === letter))
      return [`Na questão ${number}, a letra ${letter} aparece duas vezes.`];
    const same = said && before.find((one) => one.said === said);
    if (same) return [`Na questão ${number}, as letras ${same.letter} e ${letter} são iguais.`];
  }
  return [];
}

const DAY = /(?<![\d/])(\d{1,2})\/(\d{1,2})\/(\d{4})(?![\d/])/gu;
function ofDays(lines: readonly Line[]): string[] {
  const all = lines.flatMap(([, text]) => [...text.matchAll(DAY)]);
  const wrong = all.find(([, day, month, year]) => {
    const made = new Date(Number(year), Number(month) - 1, Number(day));
    return made.getMonth() !== Number(month) - 1 || made.getDate() !== Number(day);
  });
  return wrong ? [`A data ${wrong[0]} não existe.`] : [];
}

/** All of them, the gravest first. */
export function mistakesIn(lines: readonly Line[]): string[] {
  const all = questionsOf(lines);
  return [...ofSum(lines), ...ofNumbers(all), ...all.flatMap(ofWays), ...ofDays(lines)];
}
