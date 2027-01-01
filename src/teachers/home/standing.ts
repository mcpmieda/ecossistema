import type { WhenV1 } from '../../../shared/teachers/assistant-v1';
import type { ElsewhereV1 } from '../../../shared/teachers/portal-v1';
import { withBroughtMarksV1 } from '../../gradebook-domain/calculations/simplified/brought-marks-v1';
import {
  BROUGHT_ACTIVITIES_SLOT_V1,
  resolveSimplifiedTermV1,
  type SimplifiedInstrumentFactV1,
  type SimplifiedInstrumentSlotV1,
} from '../../gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import {
  broughtTo,
  elsewhereOf,
  isMissing,
  markOf,
  nameWords,
  pointsText,
  SCHOOL,
  takesGrades,
  type ClassTerm,
  type ClassYear,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';

export const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);
export const round = (value: number) => Math.round(value * 100) / 100;

/** What the classroom shows: everyone, who needs help, who has no mark, or everyone on a ruler. */
export type Lens = 'todos' | 'ajuda' | 'falta' | 'regua';

export const firstName = ({ name }: Pick<Student, 'name'>) => name.split(' ')[0]!;
/** The first name and, when others in the class have it, the first of the next ones that is only this
 * student's: "Alana Prado", beside an Alana Moura Reis. */
export const nameIn = (student: Student, students: readonly Student[]) => {
  const [first, ...next] = nameWords(student.name);
  const others = students
    .filter((other) => other !== student && firstName(other) === first)
    .map(({ name }) => nameWords(name));
  if (!others.length) return first!;
  const own = next.find((name) => !others.some((names) => names.includes(name))) ?? next[0];
  return own ? `${first} ${own}` : first!;
};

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
/** The average of an assessment among whoever has a grade in it, to one decimal. A "Não fez" counts as
 * a zero, but not in the parallel test, which is not for everybody. */
export function meanOf(students: readonly Student[], part: Part): number | null {
  const typed = students
    .map((student) => markOf(student, part.id))
    .filter((mark) => mark !== null && (mark !== 'NF' || part.kind !== 'paralela'));
  const sum = typed.reduce<number>((total, mark) => total + pointsOf(mark), 0);
  return typed.length ? Math.round((sum / typed.length) * 10) / 10 : null;
}

const milli = (points: number) => Math.round(points * 1000);
const SLOTS = { first: 1, second: 2, parallel: 3, activities: BROUGHT_ACTIVITIES_SLOT_V1 } as const;
/** The trimester's points as the school counts them, by the calculation of the Centro: the parallel
 * test in the place of the assessments when it is more, and the total rounded. */
function pointsIn(student: Student, { id, parts, parallel, activities }: ClassTerm) {
  const fact = (slot: number, part: Part) => {
    const mark = markOf(student, part.id);
    // "Não fez" the parallel test is no grade in it: a zero would say that the student needed it.
    const isBlank = mark === null || (mark === 'NF' && part.kind === 'paralela');
    return {
      slot: slot as SimplifiedInstrumentSlotV1,
      maximumMilli: part.max === null ? null : milli(part.max),
      valueMilli: isBlank ? null : milli(pointsOf(mark)),
    };
  };
  const slots = { primeira: 1, segunda: 2, paralela: 3 };
  let activity = 10;
  const own = [...parts, ...(parallel ? [parallel] : [])].map((part) =>
    fact(part.kind === 'atividade' ? ++activity : slots[part.kind], part),
  );
  const brought = elsewhereOf(student, id).map(({ part, points, worth }) => ({
    slot: SLOTS[part],
    maximumMilli: worth === null ? null : milli(worth),
    valueMilli: milli(pointsOf(points)),
  }));
  const sum = withBroughtMarksV1<SimplifiedInstrumentFactV1>(own, brought, milli(activities));
  const { roundedMilli, parallelApplicable } = resolveSimplifiedTermV1({
    term: id,
    points: SCHOOL.points,
    instruments: sum.activities ? [...sum.own, sum.activities] : sum.own,
  });
  const isStopped = ({ part }: ElsewhereV1) => sum.stopped.includes(SLOTS[part]);
  return {
    points: roundedMilli / 1000,
    parallelApplicable,
    stopped: elsewhereOf(student, id)
      .filter(isStopped)
      .map(({ part }) => part),
  };
}
const worthOf = (parts: readonly Part[]) => parts.reduce((sum, { max }) => sum + (max ?? 0), 0);
type Counted = {
  sum: number | null;
  /** Of what was graded until now, in %. */
  share: number | null;
  /** The points still to be graded. */
  left: number;
  missing: number;
  level: Level;
};
/** With why the student needs help, when that is so. */
function withReason(counted: Counted, { absences }: Student) {
  const { sum, left, missing, level } = counted;
  const absent = (absences ?? 0) >= MANY_ABSENCES;
  let reason = absent ? `${absences} faltas` : '';
  if (level === 'below')
    reason = left ? `faltam ${pointsText(missing)}` : `ficou com ${pointsText(sum ?? 0)}`;
  return { ...counted, needsHelp: level === 'below' || absent, reason };
}
/** What a student has in the trimesters of a period; null while nothing is graded. Whoever is `below` is
 * so for what was graded until now, and `missing` is always to the least of the whole of it: of the year,
 * also of its trimesters to come. */
export function sumOf(student: Student, terms: readonly ClassTerm[], period: WhenV1) {
  const graded = terms
    .map((term) => ({ term, standing: standingOf(student, term) }))
    .filter(({ standing }) => standing.sum !== null);
  if (!graded.length) return null;
  const sum = round(total(graded.map(({ standing }) => standing.sum!)));
  const worth = total(graded.map(({ term, standing }) => term.max - standing.left));
  const [min, max] = [total(terms.map((term) => term.min)), total(terms.map((term) => term.max))];
  const least = period === 'year' ? SCHOOL.points.minimumApprovalMilli / 1000 : min;
  const share = worth ? Math.min(100, (sum / worth) * 100) : 100;
  return {
    sum,
    share,
    missing: Math.max(0, round(least - sum)),
    below: share < passingShare({ min, max }) ? 1 : 0,
  };
}
/** The same of the whole year. The final recovery is in none of it: how the year ended is said apart. */
function standingInYear(student: Student, { min }: ClassTerm, { terms }: ClassYear): Standing {
  const begun = terms.filter(({ state }) => state !== 'ahead');
  const all = sumOf(student, begun, 'year');
  let level: Level = 'none';
  if (all) level = all.below ? 'below' : 'passing';
  const counted: Counted = {
    sum: all?.sum ?? null,
    share: all?.share ?? null,
    left: round(total(terms.map((term) => standingOf(student, term).left))),
    missing: all?.missing ?? min,
    level,
  };
  return { ...withReason(counted, student), stopped: [], spared: false };
}
/** Where a student stands in the trimester, or in the whole year: the points so far, what is still to be
 * graded and why the student needs help, when that is so. */
export function standingOf(student: Student, term: ClassTerm): Standing {
  if (term.year) return standingInYear(student, term, term.year);
  const elsewhere = elsewhereOf(student, term.id);
  const isActivity = ({ kind }: Part) => kind === 'atividade';
  const activities = term.parts.filter(
    (part) => isActivity(part) && markOf(student, part.id) !== null,
  );
  const assessments = term.parts.filter((part) => !isActivity(part) && !isMissing(student, part));
  const parallel = term.parallel ? markOf(student, term.parallel.id) : null;
  const { points, stopped, parallelApplicable } = pointsIn(student, term);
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
  const left = term.state === 'closed' ? 0 : Math.round((term.max - worth) * 100) / 100;
  const share =
    sum === null || !(term.max - left) ? null : Math.min(100, (sum / (term.max - left)) * 100);
  const missing = Math.max(0, term.min - (sum ?? 0));
  let level: Level = 'none';
  if (share !== null) level = share < passingShare(term) ? 'below' : 'passing';
  return {
    ...withReason({ sum, share, left, missing, level }, student),
    stopped,
    spared: parallel === 'NF' && !parallelApplicable,
  };
}
export type Standing = ReturnType<typeof withReason> & {
  /** The parts where this class and the other one together went over the most, and stopped. */
  stopped: readonly ElsewhereV1['part'][];
  /** "Não fez" the parallel test because there was no need to. */
  spared: boolean;
};
/** Whoever is furthest behind first. */
export const byShare = (a: Standing, b: Standing) => (a.share ?? 100) - (b.share ?? 100);

export const withoutMark = (students: readonly Student[], part: Part) =>
  students.filter((student) => isMissing(student, part)).length;
/** Only an assessment somebody already has a mark in counts as still to be typed. */
export const hasStarted = (students: readonly Student[], part: string) =>
  students.some((student) => markOf(student, part) !== null);
/** The grades still to type in the class: the blanks of every assessment that has started, while the
 * trimester takes them. */
export const stillToType = (
  group: SchoolClass,
  students: readonly Student[],
  term: ClassTerm,
): number =>
  takesGrades(term, group)
    ? term.parts
        .filter(({ id }) => hasStarted(students, id))
        .reduce((sum, part) => sum + withoutMark(students, part), 0)
    : 0;
/** The assessment the teacher is at: the first one started that still waits for grades, then the
 * first nobody has yet. One that nobody said what it is worth takes no grade. */
export function partToType(students: readonly Student[], { parts }: ClassTerm): Part | undefined {
  const open = parts.filter((part) => part.max !== null && withoutMark(students, part));
  return open.find(({ id }) => hasStarted(students, id)) ?? open[0] ?? parts[0];
}
/** What a class is graded in, block by block, as in the teacher's own workbook: the two assessments, the
 * parallel test, which takes their place, and then the activities. */
export const blocksOf = ({ parts, parallel }: ClassTerm) => {
  const isActivity = ({ kind }: Part) => kind === 'atividade';
  return [
    { name: 'Avaliações', parts: parts.filter((part) => !isActivity(part)) },
    { name: 'Paralela', parts: parallel ? [parallel] : [] },
    { name: 'Atividades', parts: parts.filter(isActivity) },
  ].filter((block) => block.parts.length > 0);
};
export const inBlocks = (term: ClassTerm): Part[] => blocksOf(term).flatMap(({ parts }) => parts);
/** The same without the parallel test, which is not for everybody. */
export const forAll = (term: ClassTerm): Part[] => inBlocks({ ...term, parallel: undefined });
/** The parallel test is of whoever did not get enough in the two assessments. It only comes in sight
 * when somebody needs it or already has a grade in it: the workbooks say "Não fez" of everybody else. */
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
    students.some((student) => typeof markOf(student, parallel.id) === 'number' || needs(student))
    ? parallel
    : undefined;
}
/** The assessments as a choice, each with how many marks it still waits for. */
export const markItems = (students: readonly Student[], term: ClassTerm) =>
  forAll(term).map((part) => {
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

/** What the student still needs, in one sentence. */
export function outlook({ sum, missing, left }: Standing, term: ClassTerm): string {
  if (sum === null) return `Ainda sem nota neste ${term.year ? 'ano' : 'trimestre'}.`;
  if (missing === 0) return `Já tem os ${pointsText(term.min)} pontos.`;
  if (left === 0) return `Fechou com ${pointsText(sum)} de ${pointsText(term.max)}.`;
  return missing <= left
    ? `Precisa de ${pointsText(missing)} dos ${pointsText(left)} pontos que ainda vai fazer.`
    : `Faltam ${pointsText(missing)} pontos e só restam ${pointsText(left)}.`;
}
