import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { Line } from './pages';
import { any } from './ways';
import type { WordQuestion } from './word';

/*
 * The questions of a document, each with its lines: where one begins, how it is answered and where it ends.
 */
/** Plain letters, each in the place of the one it is of. */
const beside = (text: string) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u00df-\u024f]/gu, (one) => plainV1(one).charAt(0) || one);

/** "3.", "3)", "03 -", "04 _", "Questão 3". */
const QUESTION = new RegExp(
  String.raw`^\s*${any(
    String.raw`quest(?:ao|oes)\s*(?:n[o.º°]*\s*)?(\d{1,2})\b`,
    String.raw`(\d{1,2})\s*(?:[.)ºª°:–-]|\s-|_(?!\s*_))`,
  )}`,
  'u',
);
/** What goes with a question and not with the end of the page: the ways to answer and the lines for it. */
const OF_QUESTION = new RegExp(
  String.raw`^\s*${any(
    // "B    A Argentina", with only a space after the letter.
    String.raw`\(?\s*(?:[a-e](?:\s*[).–-]|\s{2}|\t)|[f-j]\s*\))`,
    String.raw`\(\s*\)`,
    String.raw`(?:.*_{4}|[_.\s-]{4,}$)`,
    String.raw`[ivx]+\s*[).-]`,
  )}`,
  'iu',
);
export type Question = {
  readonly number: number;
  /** Where it begins, in a Word document: with all that is of it, it goes out or to another place as one thing. */
  readonly at?: string;
  /** Up to the next one. */
  readonly lines: readonly Line[];
  /** What is only of it: after where it is answered comes the text of the next ones. Null when nothing tells. */
  readonly own: readonly Line[] | null;
};
const OF_BEFORE = /^\W*(?:disponivel|fonte|acesso|adaptad[oa])\b/u;
export const isAnswer = ([, text, mark]: Line) => OF_QUESTION.test(mark ?? beside(text));
/** Without where to answer, one more line is what it is about; more of them may be the text of the next ones. */
function ownOf(lines: readonly Line[]): readonly Line[] | null {
  const last = lines.reduce((found, line, at) => (at > 0 && isAnswer(line) ? at : found), 0);
  // Where a text came from is of what is before it, and not of the next ones.
  if (last > 0)
    return OF_BEFORE.test(beside(lines[last + 1]?.[1] ?? '')) ? null : lines.slice(0, last + 1);
  return lines.filter(([, text]) => text.trim()).length <= 2 ? lines : null;
}
/** The questions of the document, each with its lines. */
export function questionsOf(lines: readonly Line[]): Question[] {
  const starts = lines.flatMap(([, text, mark], index) => {
    const found = QUESTION.exec(beside(text)) ?? (mark ? QUESTION.exec(mark) : null);
    return found ? [{ number: Number(found[1] ?? found[2]), index }] : [];
  });
  return starts.map(({ number, index }, at) => {
    const next = starts[at + 1]?.index;
    if (next !== undefined) {
      const all = lines.slice(index, next);
      return { number, lines: all, own: ownOf(all) };
    }
    const end = lines.slice(index + 1).findIndex((line) => !isAnswer(line));
    const last = lines.slice(index, end < 0 ? undefined : index + 1 + end);
    return { number, lines: last, own: last };
  });
}
/** The questions of a Word document, which knows more of them than its lines tell. */
export const questionsOfExam = (all: readonly WordQuestion[]): Question[] =>
  all.map(({ at, number, lines, isSure }) => {
    const own = lines.length ? lines : [[at, ''] as const];
    return { at, number, lines: own, own: isSure ? own : null };
  });
/** As much of it as tells it from another. */
const BEGINS = 45;
export const beginsWith = (words: string) => {
  const text = words.replace(/\s+/gu, ' ').trim();
  return text.length > BEGINS ? `${text.slice(0, BEGINS).trimEnd()}…` : text;
};
/** "10", "9,5". */
export const amountText = (amount: number) => String(amount).replace('.', ',');
