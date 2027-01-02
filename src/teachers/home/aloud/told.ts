import {
  ALOUD_CLASS_V1,
  ALOUD_DAYS_V1,
  ALOUD_FEW_V1,
  ALOUD_MOST_V1,
  type AloudPageV1,
  type AloudStandingV1,
  type AloudV1,
} from '../../../../shared/teachers/aloud-v1';
import { REFS_V1 } from '../../../../shared/teachers/names-v1';
import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import { dateOf, isoOf, SCHOOL, type Lesson, type SchoolClass, type Student } from '../../school';
import { holds, type Period, type Somebody } from '../measures';

/*
 * The answers of the page as the robot says them: from the same count that is on it, and never from what is written
 * there. What is not here is only read.
 */
type One = Pick<Somebody, 'group' | 'student'>;
export const counted = (say: 'students' | 'grades', many: number): AloudV1 => ({
  say,
  many: Math.min(many, ALOUD_MOST_V1),
});
/** "Hoje", "amanhã" and, from then on, the day of the week. */
export function dayOf(day: string): (typeof ALOUD_DAYS_V1)[number] {
  const { date } = SCHOOL.today;
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const near = [isoOf(date), isoOf(tomorrow)].indexOf(day);
  // After today and tomorrow they go from Monday on.
  return ALOUD_DAYS_V1[near < 0 ? 2 + ((dateOf(day).getDay() + 6) % 7) : near]!;
}
/** The only class of these, when it can be said. */
function onlyClass(groups: readonly SchoolClass[]): string | undefined {
  const labels = [...new Set(groups.map(({ label }) => label))];
  return labels.length === 1 && ALOUD_CLASS_V1.test(labels[0]!) ? labels[0] : undefined;
}

/** A class of which so few are below is well. */
const FEW_BELOW = 0.1;
/** How many of the students of some classes are so; of `everyone`, when it is how the class is that was asked. */
export function standingSaid(
  of: AloudStandingV1,
  many: number,
  groups: readonly SchoolClass[],
  everyone = many,
): AloudV1 {
  const isFew = of === 'below' && many > 0 && many <= everyone * FEW_BELOW;
  const only = onlyClass(groups);
  return { say: 'class', of, many, ...(only && { class: only }), ...(only && isFew && { isFew }) };
}
/** What is asked of the students, when it is one of the ways they may be: in an assessment, only to be without a grade. */
function standingOf(where: ActionV1<'students'>['where']): AloudStandingV1 | null {
  const [look, ...more] = where;
  if (!look || more.length || !holds(look, 1) || holds(look, 0)) return null;
  if (look.of === 'blank') return 'blank';
  const isOne = look.of === 'below' || look.of === 'recovery';
  return isOne && !look.part ? (look.of as 'below' | 'recovery') : null;
}
/** Who meets something: by their names when they are few, and otherwise how many. */
export function studentsSaid(
  { where, of, top }: ActionV1<'students'>,
  rows: readonly (One & { value: number })[],
  groups: readonly SchoolClass[],
  period: Period,
): AloudV1 {
  if (!where.length) return firstSaid(of, top, rows, period);
  // Of two subjects in a class, the same student is there twice.
  const each = new Map(rows.map((one) => [`${one.group.label}:${one.student.number}`, one]));
  const standing = standingOf(where);
  if (!standing) return each.size ? counted('students', each.size) : { say: 'none' };
  return each.size && each.size <= ALOUD_FEW_V1
    ? { say: 'list', of: standing, who: [...each.values()].map(({ student }) => student.id) }
    : standingSaid(standing, each.size, groups);
}
/** Who has the most, or the least, of the points: only one of them, and when the first was asked for. */
function firstSaid(
  of: ActionV1<'students'>['of'],
  top: number,
  [first, next]: readonly (One & { value: number })[],
  period: Period,
): AloudV1 {
  const isOfPoints = of === 'mark' || of === 'sum';
  if (!first || !isOfPoints || top > 1 || next?.value === first.value) return { say: 'shown' };
  const ofTerms = period === 'year' ? 'year' : 'term';
  return {
    say: 'student',
    who: [first.student.id],
    of: of === 'mark' ? 'mark' : ofTerms,
    has: first.value,
  };
}
/** What a student has. */
export const studentSaid = (
  { id }: Student,
  has: Omit<Extract<AloudV1, { say: 'student' }>, 'say' | 'who'>,
): AloudV1 => ({ say: 'student', who: [id], ...has });

/** The lessons of a day: all of them or, of one class, the only one. */
export function lessonsSaid(
  day: string,
  lessons: readonly Lesson[],
  isOfAll: boolean,
): AloudV1 | undefined {
  const [first, ...more] = lessons;
  if (!first || isOfAll)
    return { say: 'day', day: dayOf(day), many: lessons.length, first: first?.start };
  const only = onlyClass([first.group]);
  return only && !more.length
    ? { say: 'lesson', class: only, day: dayOf(day), at: first.start }
    : undefined;
}
/** What Claude wrote and may not be said: how many students it is of. */
export function toldSaid(line: string): AloudV1 | undefined {
  const many = new Set([...line.matchAll(REFS_V1)].map(([ref]) => ref)).size;
  return many > 1 ? counted('students', many) : undefined;
}
/** The page that opens, and whose it is. */
export function openedSaid(
  page: AloudPageV1 | 'resposta' | null | undefined,
  group: SchoolClass | null,
): AloudV1 | undefined {
  const own = page === 'resposta' ? null : page;
  const only = group ? onlyClass([group]) : undefined;
  return own || only
    ? { say: 'opened', ...(only && { class: only }), ...(own && { page: own }) }
    : undefined;
}
