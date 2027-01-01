import type { FinalV1 } from '../../../../shared/teachers/portal-v1';
import {
  classTerm,
  classYear,
  markOf,
  SCHOOL,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../../school';
import type { Known } from '../answers';
import { termsOf } from '../measures';
import { inBlocks, levelIn, standingOf, sumOf, type Level, type Standing } from '../standing';

/*
 * Everything there is of one student, for the page that shows only them: in each subject the teacher has with
 * them, the trimester in sight, the year and where they are in the class; and the absences, which are of the student.
 */
export type OfSubject = {
  group: SchoolClass;
  student: Student;
  term: ClassTerm;
  standing: Standing;
  /** `isSpared`: who had enough did not need the parallel test. */
  marks: { part: Part; mark: Mark; level: Level; isSpared: boolean }[];
  /** The three trimesters; without a sum, nothing is graded in it yet. */
  year: {
    id: number;
    sum: number | null;
    level: Level;
    max: number;
    min: number;
    isAhead: boolean;
  }[];
  total: { sum: number; missing: number } | null;
  /** How the year ended, once it is known. */
  end: FinalV1 | undefined;
  /** What each one in the class got of what was graded, in %, from the least; and where this one is. */
  line: { shares: readonly { id: string; share: number; level: Level }[]; at: number } | null;
};
/** What each one in the class got of what was graded, from the least. */
export const sharesOf = (students: readonly Student[], term: ClassTerm) =>
  students
    .map((one) => ({ id: one.id, ...standingOf(one, term) }))
    .flatMap(({ id, share, level }) => (share === null ? [] : [{ id, share, level }]))
    .sort((a, b) => a.share - b.share);
function inSubject(group: SchoolClass, student: Student, known: Known): OfSubject {
  const term = known.isYear
    ? classYear(group.parts, { ends: known.finals?.[group.id] })
    : known.termOf(group.id);
  const standing = standingOf(student, term);
  const shares = sharesOf(known.grades[group.id]!, term);
  const at = shares.findIndex(({ id }) => id === student.id);
  return {
    group,
    student,
    term,
    standing,
    marks: inBlocks(term).map((part) => {
      const mark = markOf(student, part.id);
      const isSpared = standing.spared && part.kind === 'paralela';
      return { part, mark, level: isSpared ? 'none' : levelIn(mark, part, term), isSpared };
    }),
    year: SCHOOL.terms.map((one) => {
      const own = classTerm(one, group.parts);
      const isAhead = one.state === 'ahead';
      const { sum, level } = standingOf(student, own);
      // By what was graded until now: whoever is well in a trimester that goes on is not below it.
      return isAhead
        ? { id: one.id, max: own.max, min: own.min, isAhead, sum: null, level: 'none' as const }
        : { id: one.id, max: own.max, min: own.min, isAhead, sum, level };
    }),
    total: sumOf(student, termsOf(group, 'year'), 'year'),
    end: known.finals?.[group.id]?.[student.id],
    line: at < 0 ? null : { shares, at },
  };
}
/** The one that was asked about comes first. */
export const subjectsOf = (asked: SchoolClass, { number }: Pick<Student, 'number'>, known: Known) =>
  [asked, ...SCHOOL.classes.filter((one) => one !== asked && one.label === asked.label)].flatMap(
    (group) => {
      const student = known.grades[group.id]!.find((one) => one.number === number);
      return student ? [inSubject(group, student, known)] : [];
    },
  );
