import { classOf, markOf, pointsText, type Mark, type Part, type Student } from '../school';
import type { Shown } from './assistant';

/*
 * "Não, foi a Camila", right after "o Davi tirou 7": the grade that waits is of somebody else, and a grade with the wrong
 * student is the worst that can happen. Claude is told which ones wait, or were just saved, and whoever had it by mistake goes
 * back to what was there before; both wait for the yes, as any grade does.
 */
/** The grades that wait, by the number in the call, and whose the last ones that were said are. */
export type Waiting = {
  /** They are saved already. */
  isSaved?: boolean;
  /** The class they are of. */
  label: string;
  /** The assessment they are of. */
  part: string;
  marks: ReadonlyMap<number, Mark>;
  last: readonly number[];
};
/** The grades saved last, while they may be put right: what each had before them, and when it was. */
export type Saved = Pick<Shown, 'group' | 'part' | 'marks' | 'last'> & {
  before: ReadonlyMap<string, Mark>;
  at: number;
};
/** With the grades just saved, over the ones saved a little before in the same assessment: of a grade saved twice, what
 * was there is from before the first. Whoever had one by mistake is there no more. */
export function savedAfter(
  earlier: Saved | null,
  { group, part, marks, last, undone }: Shown,
  students: readonly Student[],
  at: number,
): Saved {
  const old = earlier?.group === group && earlier.part === part ? earlier : null;
  const all = new Map(old?.marks);
  const before = new Map(old?.before);
  for (const student of students) {
    const { id } = student;
    const to = marks.get(id);
    if (to === undefined) continue;
    const held = markOf(student, part);
    if (!all.has(id) || all.get(id) !== held) before.set(id, held);
    if (undone?.get(id) === to) all.delete(id);
    else all.set(id, to);
  }
  return { group, part, marks: all, last, before, at };
}
/** The ones that are still as they were saved: the others were undone, or typed over since. */
export function stillIn(saved: Saved, students: readonly Student[]): Saved | null {
  const held = new Map(students.map((student) => [student.id, markOf(student, saved.part)]));
  const marks = new Map([...saved.marks].filter(([id, mark]) => held.get(id) === mark));
  return marks.size ? { ...saved, marks } : null;
}

/** The grades on the page that wait for a yes, and the ones that cannot go in as they were said; or the saved ones. */
export function waitingIn(
  { group, marks, wrong, last }: Pick<Shown, 'group' | 'marks' | 'wrong' | 'last'>,
  students: readonly Student[],
  { name }: Pick<Part, 'name'>,
): Waiting {
  const all = new Map(
    students.flatMap(({ id, number }): [number, Mark][] => {
      const over = wrong.get(id);
      if (marks.has(id)) return [[number, marks.get(id)!]];
      return typeof over === 'number' ? [[number, over]] : [];
    }),
  );
  const said = students.filter(({ id, number }) => last.includes(id) && all.has(number));
  return {
    label: classOf(group).label,
    part: name,
    marks: all,
    // With only one there is no other to be put right.
    last: all.size === 1 ? [...all.keys()] : said.map(({ number }) => number),
  };
}
type Going = { who: string; mark: Mark; held: Mark };
/** "Tiro o 7,0 de Breno, que volta a 6,5, e ponho em Camila?": what the yes does to whoever had the grade by mistake, and to
 * whom it is of. */
export function movedLine(from: Going, to: Going | undefined): string {
  const told = (mark: Mark) => (typeof mark === 'number' ? pointsText(mark) : '“não fez”');
  const back = from.mark === null ? '' : `, que volta a ${told(from.mark)}`;
  const leaves = `Tiro o ${told(from.held)} de ${from.who}${back}`;
  if (!to) return `${leaves}?`;
  const what = to.mark === from.held ? '' : `o ${told(to.mark)} `;
  const over = to.held === null || to.held === to.mark ? '' : `, no lugar do ${told(to.held)}`;
  return `${leaves}${back && ','} e ponho ${what}em ${to.who}${over}?`;
}
