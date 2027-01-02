import { plainV1 } from '../../../../shared/teachers/names-v1';
import { amountText, questionsOf, type Question } from './in-document';
import type { Line } from './pages';
import { any, within, withoutEnd } from './ways';

/*
 * What is wrong in a test and the page sees by itself, for nothing: the sum of what the questions are worth, their
 * numbers, the ways to answer and a day that does not exist. Only what is sure: a warning that is not so is worse than
 * none. What is wrong in what a question says, Claude looks for (`cloud-review-rules-v1.ts`).
 */
/** In plain letters, and with the zero of "O,25" as one. */
const textOf = ([, text]: Line) =>
  plainV1(text)
    .replace(/\s+/gu, ' ')
    .replace(/\bo(?=[.,]\d)/gu, '0')
    .trim();
const UNIT = '(?:pontos?|pts?)';
/** How much something is worth, said as such: a question may be of who made 20 points in a game. */
const SAID = String.raw`\bval(?:or|e|endo)(?: total)?(?: ?[:=»›-])? ?(\d{1,3}(?:[.,]\d{1,3})?)(?![\d%])`;
/** "(1,0)", "(0,7/____)", "(2 pontos)" and also "0,5)", with what opens it left out: "(3)" is the number of something. */
const INSIDE = any(
  String.raw`(?<![\d.,])(\d{1,3}[.,]\d{1,3})(?: ?${UNIT})?\.? ?(?:\)|/ ?_)`,
  String.raw`\( ?(\d{1,3}) ?${UNIT}\.? ?\)`,
);
const [OF_ALL, LOOSE] = [new RegExp(SAID, 'gu'), new RegExp(INSIDE, 'gu')];
const WORTH = new RegExp(any(SAID, INSIDE), 'gu');
/** What is said of all of them, as in "cada questão vale 1,5": how many they are, the page does not know. */
const IS_OF_EACH = within(
  String.raw`\d(?: ?${UNIT})?\)? cada\b`,
  String.raw`\bcada [a-z]+ .*(?:vale|valendo)\b`,
);
const amountsIn = (lines: readonly Line[], way = WORTH): number[] =>
  lines
    .map(textOf)
    .filter((text) => !IS_OF_EACH.test(text))
    .flatMap((text) =>
      [...text.matchAll(way)].map((found) =>
        Number(
          found
            .slice(1)
            .find((one) => one !== undefined)!
            .replace(',', '.'),
        ),
      ),
    );
const sumUp = (some: readonly number[]) => some.reduce((one, other) => one + other, 0);
/** How much a question is worth: undefined when it does not say, and null when it is not clear. */
function worthOf({ lines }: Question): number | null | undefined {
  const all = amountsIn(lines);
  // Of parts that are worth so much each.
  if (lines.some((line) => IS_OF_EACH.test(textOf(line)))) return null;
  if (all.length < 2) return all[0];
  // Its parts, each with its own, or all of it and then each of them.
  if (!amountsIn(lines.slice(0, 1)).length) return sumUp(all);
  const [whole, ...parts] = all;
  return Math.abs(whole! - sumUp(parts)) < 0.01 ? whole : null;
}
/** The questions, without the instructions that come numbered before them. */
function testIn(lines: readonly Line[]): Question[] {
  const runs: Question[][] = [];
  for (const one of questionsOf(lines)) {
    if (one.number === 1 || !runs.length) runs.push([]);
    runs.at(-1)!.push(one);
  }
  const said = runs.map((run) => amountsIn(run.flatMap((one) => one.lines)).length);
  const withWorth = runs.filter((_, at) => said[at]);
  if (withWorth.length) return withWorth.length === 1 ? withWorth[0]! : runs.flat();
  return [...runs].sort((one, other) => other.length - one.length)[0] ?? [];
}
type Sum = {
  readonly sum: number;
  readonly total?: number;
  /** The numbers of the questions that do not say how much they are worth. */
  readonly silent: readonly number[];
};
/** What the questions are worth together, and what the test says; null when one of them is not clear. */
export function sumOf(lines: readonly Line[]): Sum | null {
  const all = testIn(lines);
  const worths = all.map(worthOf);
  const known = worths.filter((one) => typeof one === 'number');
  if (worths.includes(null) || known.length < 2) return null;
  const own = new Set(all.flatMap((one) => one.lines));
  const around = lines.filter((line) => !own.has(line));
  // Of a question that was not seen to be one.
  if (amountsIn(around, LOOSE).length) return null;
  const [total, ...others] = amountsIn(around, OF_ALL);
  const sum = Math.round(sumUp(known) * 1000) / 1000;
  const silent = all.flatMap(({ number }, at) => (worths[at] === undefined ? [number] : []));
  return total === undefined || others.length ? { sum, silent } : { sum, total, silent };
}
/** With more of them, it is how the test was made, and not something that was forgotten. */
const FORGOTTEN = 3;
function ofSum(lines: readonly Line[]): string[] {
  const { sum, total, silent = [] } = sumOf(lines) ?? {};
  if (sum === undefined || total === undefined || sum === total) return [];
  const [added, whole] = [amountText(sum), amountText(total)];
  if (!silent.length || sum > total) return [`As questões somam ${added}, e a prova diz ${whole}.`];
  if (silent.length > FORGOTTEN) return [];
  const [last, before] = [silent.at(-1), silent.slice(0, -1)];
  const which = before.length
    ? `As questões ${before.join(', ')} e ${last} estão sem valor`
    : `A questão ${last} está sem valor`;
  return [`${which}: as outras somam ${added}, e a prova diz ${whole}.`];
}

function ofNumbers(all: readonly Question[]): string[] {
  // What begins again has a list in it, as the steps of an answer, and its numbers are not of the questions.
  if (all.slice(1).some(({ number }) => number === 1)) return [];
  if (all.length < 3 || all[0]!.number !== 1) return [];
  const steps = all.slice(1).map(({ number }, at) => ({ number, step: number - all[at]!.number }));
  const wrong = steps.filter(({ step }) => step !== 1);
  // More than one: they are of two lists, or not of questions.
  const [only, ...others] = wrong;
  if (!only || others.length) return [];
  // "1º) Leia o texto" and then its own 1 are not the same.
  if (only.step === 0 && only.number > 1) return [`Há duas questões ${only.number}.`];
  const lost = only.number - 1;
  // "2 Ligue as colunas": it is there, without its dot.
  const isWritten = all.some(({ lines }) =>
    lines.some((line) => Number.parseInt(textOf(line), 10) === lost),
  );
  return only.step === 2 && !isWritten
    ? [`Falta a questão ${lost}: da ${lost - 1} passa para a ${only.number}.`]
    : [];
}

const WAY = /^\(? ?([a-e]) ?[).–-]/u;
function ofWays({ number, lines }: Question): string[] {
  const ways = lines.flatMap((line) => {
    const text = textOf(line);
    const [start, letter] = WAY.exec(text) ?? [];
    if (!start || !letter) return [];
    // With nothing after it, it is a line to write on.
    const said = withoutEnd(text.slice(start.length).trim(), ' .;,_');
    return said ? [{ letter, said }] : [];
  });
  const steps = ways
    .slice(1)
    .map(({ letter }, at) => letter.codePointAt(0)! - ways[at]!.letter.codePointAt(0)!);
  const wrong = steps.filter((step) => step !== 1);
  // Two are parts of a question more often than ways to answer it, and one that begins again has others in its parts.
  if (ways.length < 3 || wrong.length > 1 || wrong.some(Boolean)) return [];
  if (wrong.length)
    return [`Na questão ${number}, a letra ${ways[steps.indexOf(0)]!.letter} aparece duas vezes.`];
  const at = ways.findIndex(({ said }, place) =>
    ways.slice(0, place).some((one) => one.said === said),
  );
  const same = ways.find(({ said }) => said === ways[at]?.said);
  return same
    ? [`Na questão ${number}, as letras ${same.letter} e ${ways[at]!.letter} são iguais.`]
    : [];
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
  const all = testIn(lines);
  return [
    ...ofSum(lines),
    ...ofNumbers(questionsOf(lines)),
    ...all.flatMap(ofWays),
    ...ofDays(lines),
  ];
}
