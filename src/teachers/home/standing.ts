import type { ElsewhereV1 } from '../../../shared/teachers/portal-v1';
import {
  withBroughtMarksV1,
  type BroughtMarksV1,
} from '../../gradebook-domain/calculations/simplified/brought-marks-v1';
import {
  resolveSimplifiedTermV1,
  type SimplifiedInstrumentSlotV1,
} from '../../gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import {
  broughtTo,
  elsewhereOf,
  isMissing,
  markOf,
  type ClassTerm,
  type Mark,
  type Part,
  type Student,
} from '../school';

/** What the classroom shows: everyone, who needs help, who has no mark, or everyone on a ruler. */
export type Lens = 'todos' | 'ajuda' | 'falta' | 'regua';

export const firstName = (student: Student) => student.name.split(' ')[0]!;
const ONE_DIGIT = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
export const short = (value: number) => ONE_DIGIT.format(value);

/** Absences in the month from which a student needs a word, whatever the grades. */
export const MANY_ABSENCES = 5;

export type Level = 'none' | 'below' | 'passing';
const pointsOf = (mark: Mark) => (mark === 'NF' ? 0 : (mark ?? 0));
/** The share of the points, from 0 to 100, from which a student passes. */
export const passingShare = ({ min, max }: Pick<ClassTerm, 'min' | 'max'>) => (min / max) * 100;
/** How one grade is, by itself. */
export function levelIn(mark: Mark, part: Part, term: ClassTerm): Level {
  if (mark === null || part.max === null) return 'none';
  return (pointsOf(mark) / part.max) * 100 < passingShare(term) ? 'below' : 'passing';
}
/** The average of an assessment among whoever has a grade in it. */
export function meanOf(students: readonly Student[], part: Part): number | null {
  const typed = students.map((student) => markOf(student, part.id)).filter((mark) => mark !== null);
  return typed.length
    ? typed.reduce<number>((sum, mark) => sum + pointsOf(mark), 0) / typed.length
    : null;
}

const milli = (points: number) => Math.round(points * 1000);
/** What came from the other class, as the calculation takes it. */
const broughtMarks = (elsewhere: readonly ElsewhereV1[]): BroughtMarksV1 => {
  const of = (part: ElsewhereV1['part']) => {
    const found = elsewhere.find((item) => item.part === part);
    return found ? milli(pointsOf(found.points)) : null;
  };
  return {
    first: of('first'),
    second: of('second'),
    parallel: of('parallel'),
    activities: of('activities'),
  };
};
/** The trimester's points as the school counts them, by the calculation of the Centro: the parallel
 * test in the place of the assessments when it is more, and the total rounded. */
function pointsIn(student: Student, { id, parts, parallel, activities }: ClassTerm) {
  const fact = (slot: number, part: Part) => {
    const mark = markOf(student, part.id);
    return {
      slot: slot as SimplifiedInstrumentSlotV1,
      maximumMilli: part.max === null ? null : milli(part.max),
      valueMilli: mark === null ? null : milli(pointsOf(mark)),
    };
  };
  const slots = { primeira: 1, segunda: 2, paralela: 3 };
  let activity = 10;
  const own = [...parts, ...(parallel ? [parallel] : [])].map((part) =>
    fact(part.kind === 'atividade' ? ++activity : slots[part.kind], part),
  );
  const elsewhere = elsewhereOf(student, id);
  const { instruments, stopped } = elsewhere.length
    ? withBroughtMarksV1(own, broughtMarks(elsewhere), milli(activities))
    : { instruments: own, stopped: [] };
  const { roundedMilli } = resolveSimplifiedTermV1({ term: id, instruments });
  return { points: roundedMilli / 1000, stopped };
}
const worthOf = (parts: readonly Part[]) => parts.reduce((sum, { max }) => sum + (max ?? 0), 0);
/** Where a student stands in the trimester: the points so far, what is still to be graded and why
 * the student needs help, when that is so. */
export function standingOf(student: Student, term: ClassTerm) {
  const elsewhere = elsewhereOf(student, term.id);
  const isActivity = ({ kind }: Part) => kind === 'atividade';
  const activities = term.parts.filter(
    (part) => isActivity(part) && markOf(student, part.id) !== null,
  );
  const assessments = term.parts.filter((part) => !isActivity(part) && !isMissing(student, part));
  const parallel = term.parallel ? markOf(student, term.parallel.id) : null;
  const { points, stopped } = pointsIn(student, term);
  const any = activities.length + assessments.length + elsewhere.length > 0 || parallel !== null;
  const sum = any ? points : null;
  /** What was graded already, here or in the other class. */
  const worth =
    worthOf(assessments) +
    Math.min(
      term.activities,
      worthOf(activities) + (elsewhere.find(({ part }) => part === 'activities')?.worth ?? 0),
    );
  /** Once the trimester closes, what is blank is over. */
  const left = term.state === 'closed' ? 0 : term.max - worth;
  const share =
    sum === null || !(term.max - left) ? null : Math.min(100, (sum / (term.max - left)) * 100);
  const missing = Math.max(0, term.min - (sum ?? 0));
  let level: Level = 'none';
  if (share !== null) level = share < passingShare(term) ? 'below' : 'passing';
  const absences = student.absences ?? 0;
  const absent = absences >= MANY_ABSENCES;
  let reason = absent ? `${absences} faltas` : '';
  if (level === 'below')
    reason = left ? `faltam ${short(missing)}` : `ficou com ${short(sum ?? 0)}`;
  return {
    sum,
    share,
    left,
    missing,
    level,
    needsHelp: level === 'below' || absent,
    reason,
    /** The parts where this class and the other one together went over the most, and stopped. */
    stopped,
  };
}
export type Standing = ReturnType<typeof standingOf>;
/** Whoever is furthest behind first. */
export const byShare = (a: Standing, b: Standing) => (a.share ?? 100) - (b.share ?? 100);

export const withoutMark = (students: readonly Student[], part: Part) =>
  students.filter((student) => isMissing(student, part)).length;
/** Only an assessment somebody already has a mark in counts as still to be typed. */
export const hasStarted = (students: readonly Student[], part: string) =>
  students.some((student) => markOf(student, part) !== null);
/** The grades still to type in the class: the blanks of every assessment that has started. */
export const stillToType = (students: readonly Student[], { parts }: ClassTerm) =>
  parts
    .filter(({ id }) => hasStarted(students, id))
    .reduce((sum, part) => sum + withoutMark(students, part), 0);
/** The assessment the teacher is at: the first one started that still waits for grades, then the
 * first nobody has yet. */
export function partToType(students: readonly Student[], { parts }: ClassTerm): Part | undefined {
  const open = parts.filter((part) => withoutMark(students, part));
  return open.find(({ id }) => hasStarted(students, id)) ?? open[0] ?? parts[0];
}
/** The parallel test is of whoever did not get enough in the two assessments. It only comes in sight
 * when somebody needs it or already has a grade in it. */
export function parallelOf(students: readonly Student[], term: ClassTerm): Part | undefined {
  const { parallel, parts } = term;
  const assessments = parts.filter(({ kind }) => kind !== 'atividade');
  const got = (student: Student, part: Part) =>
    pointsOf(markOf(student, part.id)) + pointsOf(broughtTo(student, part)?.points ?? null);
  const needs = (student: Student) => {
    if (assessments.some((part) => isMissing(student, part))) return false;
    const share =
      assessments.reduce((sum, part) => sum + got(student, part), 0) / worthOf(assessments);
    return share * 100 < passingShare(term);
  };
  return parallel &&
    students.some((student) => markOf(student, parallel.id) !== null || needs(student))
    ? parallel
    : undefined;
}
/** The assessments as a choice, each with how many marks it still waits for. */
export const markItems = (students: readonly Student[], { parts }: ClassTerm) =>
  parts.map((part) => {
    const started = hasStarted(students, part.id);
    return {
      id: part.id,
      label: part.name,
      started,
      count: started ? withoutMark(students, part) || undefined : undefined,
    };
  });
export const averageShare = (standings: Standing[]) => {
  const graded = standings.filter(({ share }) => share !== null);
  return graded.length ? graded.reduce((sum, { share }) => sum + share!, 0) / graded.length : null;
};
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A finger cannot rest over something to hold it: what the teacher chooses with one stays. */
export const FINGER = matchMedia('(hover: none)');
