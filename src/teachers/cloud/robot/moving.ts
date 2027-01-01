import type { WordOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { besideOf, Blocks } from './blocks';
import type { Question } from './exam';
import { bringHome } from './figures';
import { isTied, lift, mayBeBeside } from './lifting';
import { all, around, putAfter, putBefore } from './nodes';
import type { Done, Open } from './settling';

/*
 * Questions that go out of an exam, or to another place in it, with all that is of each.
 */
export type Carried = Extract<WordOrderV1, { do: 'take' | 'move' | 'number' }>;
export type WordProblem = 'gone' | 'tied';

const firstOf = ({ above, blocks }: Question, isWithAbove: boolean) =>
  (isWithAbove ? above[0] : undefined) ?? blocks[0]!;
const lastOf = ({ blocks, blanks }: Question) => blanks.at(-1) ?? blocks.at(-1)!;
/** Whether what is over it is for these questions and for no other. */
export const isOnlyFor = ({ aboveOf }: Question, numbers: readonly number[]) =>
  aboveOf.length > 0 && aboveOf.every((number) => numbers.includes(number));

function take({ xml, exam }: Open, gone: readonly Question[]): Done | WordProblem {
  const parts = exam.map((part) =>
    part.some((one) => gone.includes(one)) ? part.filter((one) => !gone.includes(one)) : part,
  );
  for (const part of exam)
    for (const [at, one] of part.entries()) {
      const next = part[at + 1];
      if (next && gone.includes(one) !== gone.includes(next)) bringHome(xml, one, next);
    }
  const left: Element[] = [];
  for (const one of gone) {
    const part = exam.find((some) => some.includes(one))!;
    const numbers = part.filter((other) => gone.includes(other)).map(({ number }) => number);
    const isAlone = isOnlyFor(one, numbers);
    if (!isAlone && !one.aboveOf.length) left.push(...one.above);
    const blocks = [...(isAlone ? one.above : []), ...one.blocks];
    if (isTied(blocks)) return 'tied';
    lift([...blocks, ...one.blanks]);
  }
  return { parts, left };
}
function move(
  { xml, exam }: Open,
  one: Question,
  to: 'before' | 'after',
  other: Question,
): Done | WordProblem {
  const part = exam.find((some) => some.includes(one))!;
  const at = part.indexOf(one);
  const [previous, next] = [part[at - 1], part[at + 1]];
  const isNext = other === (to === 'before' ? next : previous);
  if (one === other || isNext) return { parts: exam, left: [] };
  if (previous) bringHome(xml, previous, one);
  if (next) bringHome(xml, one, next);
  const isAlone = isOnlyFor(one, [one.number]);
  const blocks = [...(isAlone ? one.above : []), ...one.blocks];
  if (isTied(blocks)) return 'tied';
  // What is over the other is for it: this one goes over that too, unless it is for both.
  const isOver = !other.aboveOf.includes(one.number);
  const place = to === 'before' ? firstOf(other, isOver) : lastOf(other);
  if (!blocks.every((block) => mayBeBeside(block, place))) return 'tied';
  // The last one has no blank lines under it, and is the last no more: it goes with the ones right over it.
  const over = one.above.length ? [] : (previous?.blanks ?? []);
  const blanks = (one.blanks.length ? one.blanks : over).filter((each) => mayBeBeside(each, place));
  const isLast = to === 'after' && !other.blanks.length;
  lift([...blocks, ...blanks]);
  if (to === 'before') putBefore(place, [...blocks, ...blanks]);
  else if (isLast) putAfter(place, [...blanks, ...blocks]);
  else putAfter(place, [...blocks, ...blanks]);
  const both = to === 'before' ? [one, other] : [other, one];
  const parts = exam.map((some) =>
    some.includes(one) || some.includes(other)
      ? some
          .filter((each) => each !== one)
          .flatMap((each): readonly Question[] => (each === other ? both : [each]))
      : some,
  );
  return { parts, left: [] };
}

/** These lines and the blank ones under them; a table, when there is nothing else in it. */
export function clear({ paragraphs, marks }: Open, gone: readonly Element[]): WordProblem | null {
  const blocks = new Blocks(paragraphs, marks);
  const wholeOf = (one: Element) => {
    const table = around(one, 'tbl');
    const words = table ? all(table, 'p').filter((each) => blocks.wordsOf(each).trim()) : [];
    return table && words.every((each) => gone.includes(each)) ? table : one;
  };
  const places = [...new Set(gone.map(wholeOf))];
  const blanks = places.flatMap((place) => {
    const under = besideOf(place);
    const after = under.slice(under.indexOf(place) + 1);
    const end = after.findIndex((one) => !blocks.isBlank(one));
    return after.slice(0, end < 0 ? undefined : end);
  });
  const out = [...new Set([...places, ...blanks])];
  if (isTied(out)) return 'tied';
  lift(out);
  return null;
}

export function carry(
  open: Open,
  order: Carried,
  lineAt: (at: string) => Element | undefined,
): Done | WordProblem {
  const all = open.exam.flat();
  /** By its first line or, when that one is of none, by another that is in it. */
  const questionAt = (at: string) => {
    const line = lineAt(at);
    return (
      all.find(({ start }) => start === line) ??
      all.find(({ blocks }) => line && blocks.some((block) => block.contains(line)))
    );
  };
  if (order.do === 'number') return { parts: open.exam.map((part) => [...part]), left: [] };
  if (order.do === 'take') {
    const gone = [...new Set(order.questions)].map(questionAt);
    return gone.every((one) => one !== undefined) ? take(open, gone) : 'gone';
  }
  const [one, other] = [questionAt(order.question), questionAt(order.of)];
  return one && other ? move(open, one, order.to, other) : 'gone';
}
