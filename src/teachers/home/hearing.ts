import { maskerV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm, type Part, type SchoolClass, type Student } from '../school';
import type { Known } from './answers';
import { fluent } from './speech';
import { classIn } from './named';

/*
 * What is known of a request before it goes to Claude: the class it names, or is of, and whoever is named in it. What is
 * wanted with them, only Claude says.
 */
/** What a request is about: the class and the assessment, with whoever is in it. */
export type Aim = {
  target: SchoolClass;
  term: ClassTerm;
  part: Part | undefined;
  students: readonly Student[];
};
export const aimAt = (target: SchoolClass, { grades, termOf, partOf }: Known): Aim => ({
  target,
  term: termOf(target.id),
  part: partOf(target),
  students: grades[target.id]!,
});
export type Heard = {
  text: string;
  isSpoken: boolean;
  /** Without what is said while thinking, and the same with blanks in the place of the class. */
  clean: string;
  rest: string;
  /** And then with each name as "{6A:4}": first of the class it is about, then of any of the teacher's. */
  masked: string;
  /** The class it names, when it is only one and of this teacher. */
  named: SchoolClass | null;
  /** The same, unless the teacher has other subjects there and it is not known which one it is of. */
  exact: SchoolClass | null;
  /** The class it names, the one of whoever it names or the one the pages are on; and only the first two or, with none of
   * them, the one in sight. */
  target: SchoolClass;
  about: SchoolClass | null;
};
/** A name, with everybody it may be of. */
export const NAMED = /\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu;
/** Everybody in the teacher's classes, each class once, and who is in each: the same until a grade changes. */
type Somebody = { code: string; number: number; name: string };
type Everybody = { all: readonly Somebody[]; inClass: ReadonlyMap<string, readonly Somebody[]> };
const EVERYBODY = new WeakMap<Known['grades'], Everybody>();
function everybodyIn(grades: Known['grades']): Everybody {
  const known = EVERYBODY.get(grades);
  if (known) return known;
  const inClass = new Map(
    SCHOOL.classes.map(({ label, id }) => [
      label,
      grades[id]!.map(({ number, name }) => ({ code: label, number, name })),
    ]),
  );
  const everybody = { all: [...inClass.values()].flat(), inClass };
  EVERYBODY.set(grades, everybody);
  return everybody;
}
export function hear(
  text: string,
  isSpoken: boolean,
  { grades, group, inSight, shown = [] }: Known,
): Heard {
  const clean = fluent(text);
  const found = classIn(clean, group);
  // Of two classes, none of them is the one it is of.
  const isOfOne = !found.isSaid || !classIn(found.rest, group).isSaid;
  const isNamed = isOfOne && (found.isSaid || (found.isOfSubject && inSight));
  const named = (isNamed && found.group) || null;
  const rest = found.isSaid ? found.rest : clean;
  const here = named ?? (inSight ? group : null);
  const { all, inClass } = everybodyIn(grades);
  const refOf = ({ code, number }: Somebody) => `{${code}:${number}}`;
  const drawn = all.filter((one) => shown.includes(refOf(one)));
  const masked = maskerV1([drawn, inClass.get(here?.label ?? '') ?? [], all], {
    refOf,
    heard: isSpoken,
  })(rest);
  const codes = new Set([...masked.matchAll(/\{(\w+):/gu)].map(([, code]) => code!));
  const theirs = codes.size === 1 ? classIn([...codes][0]!, group).group! : null;
  const isOne =
    inSight ||
    found.isOfSubject ||
    SCHOOL.classes.filter(({ label }) => label === named?.label).length === 1;
  return {
    text,
    isSpoken,
    clean,
    rest,
    masked,
    named,
    exact: isOne ? named : null,
    target: named ?? theirs ?? group,
    about: here ?? theirs,
  };
}
