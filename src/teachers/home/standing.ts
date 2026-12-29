import {
  going,
  MARKS,
  total,
  type Mark,
  type MarkId,
  type Student,
  type Term,
} from '../sample-data';

/** What the classroom shows: everyone, who needs help, who has no mark, or everyone on a ruler. */
export type Lens = 'todos' | 'ajuda' | 'falta' | 'regua';

export const MARK_NAMES: Record<MarkId, string> = {
  atividades: 'Atividades',
  avaliacao: '1ª avaliação',
  simulado: 'Simulado',
};
export const firstName = (student: Student) => student.name.split(' ')[0]!;
const ONE_DIGIT = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
export const short = (value: number) => ONE_DIGIT.format(value);

/** Absences in the month from which a student needs a word, whatever the grades. */
export const MANY_ABSENCES = 5;

export type Level = 'none' | 'below' | 'passing';
const levelOf = (share: number | null): Level => {
  if (share === null) return 'none';
  return share < 60 ? 'below' : 'passing';
};
const pointsOf = (mark: Mark) => (mark === 'NF' ? 0 : (mark ?? 0));
/** How one grade is, by itself. */
export const levelIn = (mark: Mark, max: number): Level =>
  levelOf(mark === null ? null : (pointsOf(mark) / max) * 100);
/** The average of an assessment among whoever has a grade in it. */
export function meanOf(students: readonly Student[], id: MarkId): number | null {
  const typed = students.filter(({ marks }) => marks[id] !== null);
  return typed.length
    ? typed.reduce((sum, { marks }) => sum + pointsOf(marks[id]), 0) / typed.length
    : null;
}
/** Where a student stands in the trimester: the points so far, what is still to be graded and why
 * the student needs help, when that is so. */
export function standingOf(student: Student, term: Term) {
  const sum = total(student.marks);
  const share = going(student.marks);
  const left = MARKS.filter(({ id }) => student.marks[id] === null).reduce(
    (points, { max }) => points + max,
    0,
  );
  const missing = Math.max(0, term.min - (sum ?? 0));
  const level = levelOf(share);
  const absent = student.absences >= MANY_ABSENCES;
  let reason = absent ? `${student.absences} faltas` : '';
  if (level === 'below')
    reason = left ? `faltam ${short(missing)}` : `ficou com ${short(sum ?? 0)}`;
  return { sum, share, left, missing, level, needsHelp: level === 'below' || absent, reason };
}
export type Standing = ReturnType<typeof standingOf>;
/** Whoever is furthest behind first. */
export const byShare = (a: Standing, b: Standing) => (a.share ?? 100) - (b.share ?? 100);

export const withoutMark = (students: Student[], mark: MarkId) =>
  students.filter((student) => student.marks[mark] === null).length;
/** Only an assessment somebody already has a mark in counts as still to be typed. */
export const hasStarted = (students: Student[], mark: MarkId) =>
  students.some((student) => student.marks[mark] !== null);
/** The assessments as a choice, each with how many marks it still waits for. */
export const markItems = (students: Student[]) =>
  MARKS.map(({ id }) => {
    const started = hasStarted(students, id);
    return {
      id,
      label: id === 'avaliacao' ? 'Avaliação' : MARK_NAMES[id],
      started,
      count: started ? withoutMark(students, id) || undefined : undefined,
    };
  });
export const averageShare = (standings: Standing[]) => {
  const graded = standings.filter(({ share }) => share !== null);
  return graded.length ? graded.reduce((sum, { share }) => sum + share!, 0) / graded.length : null;
};
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A finger cannot rest over something to hold it: what the teacher chooses with one stays. */
export const FINGER = matchMedia('(hover: none)');
