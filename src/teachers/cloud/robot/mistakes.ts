import { plainV1 } from '../../../../shared/teachers/names-v1';
import { amountText, questionsOf, type Question } from './in-document';
import type { Line } from './pages';
import { any } from './ways';

/*
 * What is wrong in a test and the page sees by itself, for nothing: the sum of what the questions are worth, their
 * numbers, the ways to answer and a day that does not exist. Only what is sure: a warning that is not so is worse than
 * none. What is wrong in what a question says, Claude looks for (`cloud-review-rules-v1.ts`).
 */
const AMOUNT = String.raw`(\d{1,3}(?:[.,]\d{1,2})?)`;
/** How much something is worth, said as such: a question may be of who made 20 points in a game. */
const WORTH = new RegExp(
  any(
    String.raw`\bval(?:or|e|endo)(?: total)?\s*[:=-]?\s*${AMOUNT}(?!\d|\s*%)`,
    String.raw`\(\s*${AMOUNT}\s*(?:pontos?|pts?)?\.?\s*\)`,
  ),
  'gu',
);
const amountsIn = (lines: readonly Line[]): number[] =>
  lines.flatMap(([, text]) =>
    [...plainV1(text).matchAll(WORTH)].map(([, said, inside]) =>
      Number((said ?? inside)!.replace(',', '.')),
    ),
  );
/** Of a question with parts, each worth something, the page does not know how much it is. */
const IS_OF_PARTS = /\bcada\b/u;
type Sum = { readonly sum: number; readonly total: number | null; readonly isWhole: boolean };
/** What the questions are worth together, and what the test says; null when one of them is not clear. */
export function sumOf(lines: readonly Line[]): Sum | null {
  const all = questionsOf(lines);
  const worths = all.map((one) => amountsIn(one.lines));
  const isClear = all.every(
    (one, at) =>
      worths[at]!.length <= 1 && !one.lines.some(([, text]) => IS_OF_PARTS.test(plainV1(text))),
  );
  const known = worths.flat();
  if (!isClear || known.length < 2) return null;
  const own = new Set(all.flatMap((one) => one.lines));
  const [total = null, ...others] = amountsIn(lines.filter((line) => !own.has(line)));
  const sum = Math.round(known.reduce((some, one) => some + one, 0) * 100) / 100;
  return { sum, total: others.length ? null : total, isWhole: known.length === all.length };
}
function ofSum(lines: readonly Line[]): string[] {
  const found = sumOf(lines);
  if (!found || found.total === null || found.sum === found.total) return [];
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
  if (only.step === 0) return [`Há duas questões ${only.number}.`];
  return only.step === 2
    ? [`Falta a questão ${only.number - 1}: da ${only.number - 2} passa para a ${only.number}.`]
    : [];
}

const WAY = /^\s*\(?\s*([a-e])\s*[).–-]\s*(.*)$/u;
function ofWays({ number, lines }: Question): string[] {
  const ways = lines.flatMap(([, text]) => {
    const [, letter, said = ''] = WAY.exec(plainV1(text)) ?? [];
    return letter ? [{ letter, said: said.replace(/[^a-z\d]+/gu, ' ').trim() }] : [];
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
