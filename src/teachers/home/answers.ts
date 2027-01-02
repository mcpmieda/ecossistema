import type { ActionV1, MeasureV1, WhenV1 } from '../../../shared/teachers/assistant-v1';
import { ALOUD_CLASS_V1 } from '../../../shared/teachers/aloud-v1';
import { plainV1, REFS_V1 } from '../../../shared/teachers/names-v1';
import type { FinalV1, TeachersFinalsV1 } from '../../../shared/teachers/portal-v1';
import {
  broughtTo,
  clock,
  comingLessons,
  dateOf,
  DAY_NAMES,
  daysTo,
  elsewhereOf,
  hasSchool,
  isMissing,
  isoOf,
  lessonsOn,
  lessonsToday,
  longDay,
  markOf,
  pointsText,
  SCHOOL,
  recoversIn,
  takesGrades,
  termNow,
  whenIs,
  type ClassTerm,
  type Coming,
  type Grades,
  type Lesson,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { subjectName } from '../subjects';
import { lessonsSaid, standingSaid, studentSaid, studentsSaid } from './aloud/told';
import type { BookingsState } from './bookings';
import type { Waiting } from './correction';
import type { Counted, Draws, OfClasses, Seen } from './living/drawn';
import {
  begun,
  capital,
  conditionOf,
  ENDED_AS,
  endTold,
  holds,
  inPeriod,
  isEither,
  isEnding,
  isOfEnd,
  many,
  nameOf,
  ofPart,
  passing,
  percentOf,
  refOf,
  small,
  termsOf,
  together,
  told,
  valueOf,
  WORDS,
  type Period,
  type Somebody,
} from './measures';
import type { Draft } from './new-work/draft';
import { SCHOOL_ROOMS, type Floor } from './school-rooms';
import { forAll, hasStarted, meanOf, nameIn, round, standingOf, sumOf, total } from './standing';
import { classIn, partCalled, type Card, type Reading } from './understand';
import { setOf } from './wordings';
import type { Arrangement } from './seating';

/*
 * What the page answers by itself. Claude, or the robot alone, only says what is wanted: the counting is
 * done here, over every class of the teacher, and each answer says what it counted.
 */
/** What the page has at the moment of a request. */
export type Known = {
  grades: Grades;
  /** The trimester in sight, as each class has it: with the year there, the one grades go to. */
  termOf: (group: string) => ClassTerm;
  /** The whole year is in sight. */
  isYear?: boolean;
  /** The class the pages are on, and whether it is in sight: the day and the week are of all of them. */
  group: SchoolClass;
  inSight: boolean;
  /** That class is in the sheet: a student of it opens beside the grades, and not in a page of their own. */
  inSheet?: boolean;
  /** It is counted for a page of its own (`living/`), wherever the teacher was when they asked. */
  isDrawn?: boolean;
  /** The student whose page is in sight, or who was just told. */
  seen?: { group: SchoolClass; student: Student; term: ClassTerm } | null;
  /** The minute of the day. */
  now: number;
  booked: BookingsState['mine'];
  /** The assessment of a grade that does not say it. */
  partOf: (group: SchoolClass) => Part | undefined;
  /** The new activity that waits in its card: what is asked next is first of it. */
  work?: Draft | null;
  /** The grades that wait for a yes, or that were just saved: what is asked next may put them right. */
  waiting?: Waiting | null;
  /** Who is drawn in the answer in sight, in its order: "{6D:30}". A name, and a number, is first of theirs. */
  shown?: readonly string[];
  /** The robot answers out loud. */
  isAloud?: boolean;
  /** There is a sheet with what was written for a lesson. */
  sheet?: string;
  /** How the class in sight sits now, also before the school has it. */
  seating?: Arrangement;
  /** How the year ended, once somebody asks and it is read; null when it could not be. */
  finals?: TeachersFinalsV1 | null;
};
export type Told = Pick<Reading, 'line'> & Partial<Reading>;
/** The class is not one of theirs, or what was asked is not there: that is said, and nothing is done. */
export class Unanswered extends Error {}
/** How the year ended was not read yet: whoever asks reads it, and asks again. */
export class Unread extends Error {}
/** How the year of a student ended in the subject of a class; nothing while it did not, or could not be
 * read. */
export function endOf(
  { id }: SchoolClass,
  student: Student,
  { finals }: Known,
): FinalV1 | undefined {
  if (!isEnding()) return undefined;
  if (finals === undefined) throw new Unread('teachers-finals');
  return finals?.[id]?.[student.id];
}
/** Everybody in a class, with what they are compared by. */
function eachIn(group: SchoolClass, known: Known): Somebody[] {
  const students = known.grades[group.id]!;
  return students.map((student) => ({
    group,
    student,
    students,
    end: () => endOf(group, student, known),
  }));
}

/** Why nothing is answered of a class that the teacher has not: "7B", "7B de Matemática", "6º ano". */
export const notTheirs = (name: string): string => {
  const [isClass, label = name, subject = ''] = /^([6-9][A-H])( de .+)?$/u.exec(name) ?? [];
  const own = SCHOOL.classes.filter(
    (one) => !subject || subject === ` de ${subjectName(one.subject)}`,
  );
  const all = roomsOf(own).map((one) => one.label);
  const ofYear = all.filter((one) => one.startsWith(label[0]!)).map((one) => `o ${one}`);
  const years = [...new Set(all.map((one) => `do ${one[0]}º`))];
  const which = ofYear.length
    ? `No ${label[0]}º ano você tem ${together.format(ofYear)}.`
    : `As suas são ${together.format(years)} ano.`;
  // Of a year they have some of, what is not known is only which one.
  if (!isClass && ofYear.length) return which;
  return `Você não dá aula${subject} no ${label.replace(/^\d(?=[A-H])/u, '$&º ')}. ${which}`;
};
export const groupCalled = (name: string, { group }: Known): SchoolClass => {
  const { group: found, isSaid, label } = classIn(name, group);
  if (!found || !isSaid) throw new Unanswered(notTheirs(isSaid ? label : name));
  return found;
};
/** What the teacher has of a class: the subject that was said, the one in sight or, with neither, each one
 * of theirs there. */
export function groupsCalled(name: string, known: Known): readonly SchoolClass[] {
  const found = groupCalled(name, known);
  const isOne = known.inSight || classIn(name, known.group).isOfSubject;
  return isOne ? [found] : SCHOOL.classes.filter(({ label }) => label === found.label);
}
/** Every class of the teacher, whatever is in sight. */
export const ALL = 'todas';
/** Some of them were said, one by one. */
const isNamed = ({ classes }: { classes: readonly string[] }) =>
  classes.length > 0 && !classes.includes(ALL);
/** The classes a request names; without one the class in sight or, with none in sight, all. */
export function groupsOf(names: readonly string[], known: Known): readonly SchoolClass[] {
  if (names.includes(ALL)) return SCHOOL.classes;
  if (names.length) return [...new Set(names.flatMap((name) => groupsCalled(name, known)))];
  return known.inSight ? [known.group] : SCHOOL.classes;
}
/** The classes themselves, each once whatever the subjects. */
export const roomsOf = (groups: readonly SchoolClass[]): readonly SchoolClass[] =>
  groups.filter(({ label }, at) => groups.findIndex((one) => one.label === label) === at);
function placeOf(groups: readonly SchoolClass[]): string {
  if (groups.length === 1) return `no ${nameOf(groups[0]!)}`;
  if (groups.length === SCHOOL.classes.length) return `nas suas ${roomsOf(groups).length} turmas`;
  return `em ${together.format(groups.map(nameOf))}`;
}
const opening = (group: SchoolClass, student: number | null = null) => ({
  target: group,
  open: { class: group.id, student, term: null },
});

type InPeriod = ActionV1<'students'> | ActionV1<'classes'>;
const termShown = ({ termOf, group }: Known) => String(termOf(group.id).id) as Period;
const shownIn = (known: Known) => (known.isYear ? 'year' : termShown(known));
const periods = () => begun().map(({ id }) => String(id) as Period);
/** What the trimester and the year say differently. */
const isOfPoints = ({ of, part }: MeasureV1) =>
  !part && ['sum', 'missing', 'below', 'share'].includes(of);
/** The grade of one assessment: of the year they would be three. */
const isOfOne = ({ of, part }: MeasureV1) => of === 'mark' && part !== '';
/** Of the month, of the class or of the end of the year: the same in every trimester. */
const isTimeless = (look: MeasureV1) =>
  look.of === 'absences' || look.of === 'size' || isOfEnd(look);
/** A grade that is of no assessment is the sum of them, the end of the year is of none, and students are
 * not compared by how many they are. */
function asMeasure<Look extends MeasureV1>(look: Look): Look {
  if (isOfEnd(look)) return { ...look, part: '' };
  const isSum = look.of === 'size' || (look.of === 'mark' && !look.part);
  return isSum ? { ...look, of: 'sum' } : look;
}
/** The period a request is about; null when it was not said and changes the answer. Of one class, in sight
 * or named, it is the trimester in sight, and the year is a touch away. */
function periodOf(
  when: WhenV1,
  looks: readonly MeasureV1[],
  known: Known,
  isOne: boolean,
): Period | null {
  const isBegun = when === 'year' || periods().includes(when as Period);
  if (when && !isBegun) throw new Unanswered(`O ${when}º trimestre ainda não começou.`);
  const isOfYear = when === 'year' || (!when && known.isYear);
  if (isOfYear && looks.some(isOfOne)) return periods().length > 1 ? null : termShown(known);
  if (when) return when;
  const isDoubtful = !isOne && !known.isYear && periods().length > 1 && looks.some(isOfPoints);
  return isDoubtful ? null : shownIn(known);
}
/** The same request in other periods, to be touched: of the same classes, whatever is in sight by then. */
const inOther = (
  action: InPeriod,
  groups: readonly SchoolClass[],
  others: readonly Period[],
): Card[] =>
  others.map((when) => ({
    label: when === 'year' ? 'Ano todo' : `${when}º trimestre`,
    action: {
      ...action,
      classes: groups.length === SCHOOL.classes.length ? [ALL] : groups.map(nameOf),
      when,
    },
  }));
function askPeriod(action: InPeriod, groups: readonly SchoolClass[], known: Known): Told {
  if (action.when || known.isYear)
    return { line: 'De qual trimestre?', cards: inOther(action, groups, periods()) };
  return {
    line: `Do ${shownIn(known)}º trimestre ou do ano todo?`,
    cards: inOther(action, groups, [shownIn(known), 'year']),
  };
}
/** The same in another period, for whoever did not say which: of an assessment, in each other trimester. */
function otherwise(
  action: InPeriod,
  groups: readonly SchoolClass[],
  period: Period,
  known: Known,
): Card[] {
  if (action.when || periods().length < 2) return [];
  if (isOfPoints(action))
    return inOther(action, groups, [period === 'year' ? termShown(known) : 'year']);
  if (isTimeless(action) || action.of === 'change') return [];
  const others = periods().filter((one) => one !== period);
  return inOther(action, groups, others);
}
/** The absences are only of the month here, whatever was asked. */
const onlyOfMonth = ({ of, when }: { of: string; when: WhenV1 }) =>
  of === 'absences' && when ? ' As do ano estão em Notas, no botão Ano.' : '';
/** Why nothing can be said of how the year ended. */
function noEnd({ finals }: Known): string {
  if (!isEnding()) return 'A recuperação final ainda não abriu.';
  return finals
    ? 'O ano ainda não tem resultado.'
    : 'Não consegui ler a recuperação final agora. Tente de novo.';
}
/** The classes that have all that is asked for. When none has, why nothing can be said. */
function groupsWith(
  looks: readonly MeasureV1[],
  groups: readonly SchoolClass[],
  period: Period,
  known: Known,
): readonly SchoolClass[] {
  const isThere = (group: SchoolClass, part: string) =>
    !part || termsOf(group, period).some((term) => partCalled(part, term));
  const lost = looks.find(({ part }) => !groups.some((group) => isThere(group, part)));
  if (lost) throw new Unanswered(`Não achei “${lost.part}” ${inPeriod(period)}.`);
  if (looks.some(({ of }) => of === 'change') && (periods().length < 2 || period === '1'))
    throw new Unanswered('Ainda não há dois trimestres para comparar.');
  const found = groups.filter((group) => looks.every(({ part }) => isThere(group, part)));
  const hasAny = (look: MeasureV1) =>
    found.some((group) => eachIn(group, known).some((one) => valueOf(one, look, period) !== null));
  const empty = looks.find((look) => !hasAny(look));
  if (empty?.of === 'absences') throw new Unanswered(`${capital(noAbsences())}.`);
  if (empty && isOfEnd(empty)) throw new Unanswered(noEnd(known));
  if (empty)
    throw new Unanswered(
      `Ainda não há nota${ofPart(partName(empty.part, groups, period))} ${inPeriod(period)}, ${placeOf(groups)}.`,
    );
  return found;
}

/** They are of the month that goes: of a year that is over none will come. */
const noAbsences = () =>
  SCHOOL.today.date.getFullYear() > SCHOOL.year
    ? `${SCHOOL.year} acabou, e não há mais faltas do mês`
    : 'as faltas do mês ainda não chegaram';
/** An assessment as the class calls it; of several classes, as the teacher did. */
const partName = (part: string, groups: readonly SchoolClass[], period: Period): string => {
  const [own] = termsOf(groups[0]!, period).flatMap((term) => partCalled(part, term) ?? []);
  return part && groups.length === 1 && own ? own.name : capital(part);
};

/** As many as are named one by one. */
const FEW = 5;
/** The first of a list, those with the same together, and how many more there are: all of them or, of
 * who has the most, only who ties with the last. */
function listed(
  rows: readonly { who: string; text: string }[],
  top: number,
  isWhole: boolean,
  /** How many more there are, when some of them are there twice. */
  left?: number,
): string {
  const first = rows.slice(0, top);
  const others = rows.slice(top).filter(({ text }) => isWhole || text === first.at(-1)!.text);
  const lines = [...new Set(first.map(({ text }) => text))].map((text) => {
    const who = first.filter((row) => row.text === text).map((row) => row.who);
    return `${together.format(who)}, ${text}`;
  });
  const more = left ?? others.length;
  if (more) lines.push(`e mais ${more}${isWhole ? '' : ' com o mesmo'}`);
  return `${lines.join('; ')}.`;
}

/** Who has none of it, or went the other way, is not among the first. */
function isWorth({ of, first }: ActionV1<'students'>, value: number): boolean {
  if (of === 'change') return first === 'most' ? value > 0 : value < 0;
  const isCounted = ['missing', 'undone', 'blank', 'absences'].includes(of);
  return !isCounted || first === 'least' || value > 0;
}
/** "Quem está abaixo", asked as a measure: it is a condition. */
export function asCondition(action: ActionV1<'students'>): ActionV1<'students'> {
  if (!isEither(action)) return action;
  const { of, where, first } = action;
  const isMet = first === 'most';
  const own = { of, part: '', is: '=', value: isMet ? 1 : 0 } as const;
  const isSaid = where.some((look) => look.of === of);
  const points = isMet ? 'missing' : 'sum';
  return {
    ...action,
    of: of === 'below' ? points : 'final',
    where: isSaid ? where : [...where, own],
  };
}
/** Of a trimester, or before the final recovery begins, who is to recover and who failed is below, and who
 * passed is not. */
const IS_LOW: Partial<Record<MeasureV1['of'], boolean>> = {
  recovery: true,
  failed: true,
  passed: false,
};
const isOfTerm = ({ when }: InPeriod) => !isEnding() || Number(when) > 0;
/** The same of the trimester, unless that is of another condition. */
export function inTerm(action: ActionV1<'students'>): ActionV1<'students'> {
  const { where } = action;
  const [look, ...more] = where.filter(isOfEnd);
  const isLow = look && IS_LOW[look.of];
  if (isLow === undefined || more.length || !isOfTerm(action) || !where.every(isTimeless))
    return action;
  const value = holds(look!, 1) === isLow ? 1 : 0;
  const below = { of: 'below', part: '', is: '=', value } as const;
  const own = action.of === 'final' && ({ of: value ? 'missing' : 'sum', first: 'most' } as const);
  return { ...action, ...own, where: where.map((one) => (one === look ? below : one)) };
}
type Row = Somebody & { value: number };
/** Everybody a request is of who fits it, in its order, each with what they have. */
function rowsOf(
  action: ActionV1<'students'>,
  groups: readonly SchoolClass[],
  period: Period,
  known: Known,
): Row[] {
  const { where, first } = action;
  return groups
    .flatMap((group) => eachIn(group, known))
    .filter((one) => where.every((look) => holds(look, valueOf(one, look, period))))
    .flatMap((one) => {
      const value = valueOf(one, action, period);
      return value !== null && (where.length || isWorth(action, value)) ? [{ ...one, value }] : [];
    })
    .sort((a, b) => (first === 'most' ? b.value - a.value : a.value - b.value));
}
/** How many of some classes ended the year in some ways. */
function endsOf(groups: readonly SchoolClass[], known: Known) {
  const ends = groups.flatMap((group) => eachIn(group, known)).map(({ end }) => end()?.result);
  return (ways: readonly FinalV1['result'][]) =>
    ends.filter((one) => one && ways.includes(one)).length;
}
const WAITING = 'aguardando nota';
/** How many, and how some of them did. */
type Way = readonly [value: number, some: number, how: string];
/** "25 aprovados (89%, 1 na recuperação), 3 reprovados (11%, 1 pelo regimento)": the share is of
 * `everyone`, when it is known how many they are. */
function waysTold(passed: Way, failed: Way, waiting: number, everyone = 0): string {
  const told = ([value, some, how]: Way, text: string) => {
    const notes = [
      ...(everyone ? [percentOf(value, everyone)] : []),
      ...(some ? [`${some} ${how}`] : []),
    ];
    return value ? [many(value, text) + (notes.length ? ` (${notes.join(', ')})` : '')] : [];
  };
  return together.format([
    ...told(passed, 'aprovado'),
    ...told(failed, 'reprovado'),
    ...(waiting ? [`${waiting} ${WAITING}`] : []),
  ]);
}
/** What goes with a question of the end of the year alone: what came of whoever took the final recovery, and
 * who is not in the answer. */
function besides(
  [only, ...more]: ActionV1<'students'>['where'],
  groups: readonly SchoolClass[],
  known: Known,
): { went: string; also: string } {
  const isMet = only && holds(only, 1);
  if (!only || more.length || !isOfEnd(only) || !(isMet || only.of === 'recovery'))
    return { went: '', also: '' };
  const manyOf = endsOf(groups, known);
  const [missed, waiting] = [manyOf(ENDED_AS.missed), manyOf(ENDED_AS.pending)];
  const others = (value: number, text: string) => (value ? ` ${text}: ${value}.` : '');
  if (only.of === 'pending') return { went: '', also: others(missed, 'Fora esses, com N/C') };
  const hasPassed = only.of === 'failed' && manyOf(ENDED_AS.failed) > 0;
  const passed = hasPassed ? others(manyOf(ENDED_AS.passed), 'Aprovados') : '';
  if (only.of !== 'recovery') return { went: '', also: passed + others(waiting, capital(WAITING)) };
  const failed: Way = [manyOf(['failed', 'missed']), missed, 'com N/C'];
  const went = waysTold([manyOf(['passed']), 0, ''], failed, waiting);
  // With two subjects in a class the same student may be in both.
  const isOnce = roomsOf(groups).length === groups.length;
  return {
    went: isMet && isOnce && went ? `, ${went}` : '',
    also: others(manyOf(['regiment']), 'Reprovados pelo regimento, sem recuperação'),
  };
}
/** How the year ended in some classes, all together: how many took the final recovery and what came of
 * everybody, which is nothing while it did not end. */
function endingOf(groups: readonly SchoolClass[], known: Known): { took: number; ways: string } {
  const manyOf = endsOf(groups, known);
  return {
    took: manyOf(ENDED_AS.recovery),
    ways: waysTold(
      [manyOf(ENDED_AS.passed), manyOf(['passed']), 'na recuperação'],
      [manyOf(ENDED_AS.failed), manyOf(['regiment']), 'pelo regimento'],
      manyOf(ENDED_AS.pending),
      total(groups.map(({ id }) => known.grades[id]!.length)),
    ),
  };
}
/** Whoever has no grade in the final recovery: it is still to come, or they did not. */
const NO_GRADE = new Set<MeasureV1['of']>(['pending', 'missed']);
const NO_POINTS: Partial<Record<FinalV1['result'], string>> = {
  missed: 'N/C',
  'to-come': 'falta nota',
};
/** What stands in the place of a number: of whoever did not do it, and of who has no grade in the final
 * recovery. */
function insteadOf(one: Row, { of, part }: MeasureV1, period: Period): string | null {
  if (of === 'final') return NO_POINTS[one.end()!.result] ?? null;
  const isUndone = of === 'mark' && !one.value && valueOf(one, { of: 'undone', part }, period);
  return isUndone ? 'não fez' : null;
}
/** How many fit some conditions, out of whom, and how much of them that is: what came of the final recovery
 * is out of whoever took it. */
function countTold(
  fits: number,
  where: ActionV1<'students'>['where'],
  groups: readonly SchoolClass[],
  known: Known,
): string {
  const isOfIt = where.some(
    ({ of, value }) => value === 1 && (NO_GRADE.has(of) || (of === 'recovery' && where.length > 1)),
  );
  const took: readonly FinalV1['result'][] = ENDED_AS.recovery;
  const everyone = groups
    .flatMap((group) => eachIn(group, known))
    .filter(({ end }) => !isOfIt || took.includes(end()?.result ?? 'direct'));
  const all = new Set(everyone.map(({ group, student }) => refOf(group, student))).size;
  const stayed = all === 1 ? 'ficou' : 'ficaram';
  const whom = isOfIt ? `${all} que ${stayed} nela` : many(all, 'aluno');
  return `${fits} de ${whom} (${percentOf(fits, all)})`;
}
/** How many are in each of a few classes, when not everybody is named, with the class. */
function eachTold(
  rows: readonly Row[],
  groups: readonly SchoolClass[],
  calledIn: (group: SchoolClass) => string,
): string {
  if (roomsOf(groups).length < 2 || groups.length > FEW || rows.length <= FEW) return '';
  const each = groups.map(
    (group) => `${calledIn(group)}, ${rows.filter((one) => one.group === group).length}`,
  );
  return `Por turma: ${each.join('; ')}. `;
}
/** The first of them, each with what they have. Whoever has no grade in the final recovery has no points to
 * tell. */
function whoTold(
  rows: readonly { who: string; text: string; ref: string }[],
  { of, where, top }: ActionV1<'students'>,
): string {
  const [only, ...more] = where;
  if (only && !more.length && NO_GRADE.has(only.of) && holds(only, 1))
    return `${fewOf(rows.map(({ who }) => who))}.`;
  if (!only) return listed(rows, top || FEW, false);
  const points = of === 'final' ? 'No fim do ano: ' : '';
  // Of two subjects in a class, the same student is there twice.
  const uniqueIn = (some: typeof rows) => new Set(some.map(({ ref }) => ref)).size;
  const left = uniqueIn(rows) - uniqueIn(rows.slice(0, top || FEW));
  return points + listed(rows, top || FEW, true, left);
}
/** Of a few classes that were named, the first of each one that has nobody among the ones that were told. */
function firstsTold(
  named: readonly { label: string; ref: string; text: string }[],
  action: ActionV1<'students'>,
  groups: readonly SchoolClass[],
): string {
  if (action.where.length || !isNamed(action) || roomsOf(groups).length > FEW) return '';
  const told = new Set(named.slice(0, action.top || FEW).map(({ label }) => label));
  return roomsOf(groups)
    .filter(({ label }) => !told.has(label))
    .flatMap(({ label }) => named.find((one) => one.label === label) ?? [])
    .map(({ label, ref, text }) => ` No ${label}, ${ref}, ${text}.`)
    .join('');
}
/** Whoever answers is lit in their class, which opens when it is not the one in sight. */
const litIn = (group: SchoolClass, open: boolean, { inSight, group: near }: Known) =>
  !open && inSight && group === near ? { target: group } : opening(group);
/** Where the page has it, of the trimester in sight. */
function columnOf({ of, part }: MeasureV1, period: Period, group: SchoolClass, known: Known) {
  if (of === 'absences') return of;
  const term = known.termOf(group.id);
  if (period !== shownIn(known)) return undefined;
  if (part) return known.isYear ? undefined : partCalled(part, term)?.id;
  return isOfPoints({ of, part }) || of === 'mark' ? 'total' : undefined;
}
/** Everybody an answer looked at: first the ones in it, in their order. */
function seenOf(
  rows: readonly Row[],
  many: number,
  groups: readonly SchoolClass[],
  known: Known,
  textOf: (one: Row) => string | null,
): Seen[] {
  const fits = rows.slice(0, many);
  const shown = new Set(fits.map(({ student }) => student));
  const others = groups
    .flatMap((group) => eachIn(group, known))
    .filter(({ student }) => !shown.has(student));
  return [
    ...fits.map((one) => ({ ...one, fits: true, instead: textOf(one) })),
    ...others.map((one) => ({ ...one, value: null, fits: false, instead: null })),
  ];
}
/** Of what changed, the period is two of them. */
const changesFirst = (one: MeasureV1, other: MeasureV1) =>
  Number(other.of === 'change') - Number(one.of === 'change');
/** In more than one class they have a page drawn for them. In one they are lit where it is, unless what was asked is
 * of another trimester: the pages stay on theirs, and would say something else. */
function drawnOf(
  asked: ActionV1<'students'>,
  groups: readonly SchoolClass[],
  counted: Counted,
  known: Known,
  isOfYear: boolean,
): Draws | undefined {
  const isElsewhen = Number(counted.period) > 0 && counted.period !== shownIn(known);
  const isLit = groups.length === 1 && (isHere(groups[0]!, known) || asked.open || !isElsewhen);
  return isLit && !known.isDrawn
    ? undefined
    : {
        kind: 'students',
        // Said, the trimester would change what the end of the year is asked for.
        action: {
          ...asked,
          classes: groups.map(nameOf),
          when: isOfYear ? asked.when : counted.period,
        },
        counted,
      };
}
export function studentsTold(asked: ActionV1<'students'>, known: Known): Told {
  if (asked.of === 'size' && !asked.where.length)
    return sizesTold(
      { ...asked, do: 'classes', why: false, open: false },
      groupsOf(asked.classes, known),
      known,
    );
  const action = inTerm(asCondition({ ...asMeasure(asked), where: asked.where.map(asMeasure) }));
  const { of, part, first, where, open, top } = action;
  const all = groupsOf(action.classes, known);
  const looks = [action, ...where];
  const isOne = all.length === 1 || known.inSight || known.isDrawn === true;
  const period = periodOf(action.when, looks, known, isOne);
  if (!period) return askPeriod(action, all, known);
  // The absences are of the student, and not of a subject.
  const isOfRooms = looks.every((look) => look.of === 'absences');
  const having = groupsWith(looks, all, period, known);
  const groups = isOfRooms ? roomsOf(having) : having;
  const rows = rowsOf(action, groups, period, known);
  const nameIn = (called: string) => partName(called, groups, period);
  const calledIn = (group: SchoolClass) => (isOfRooms ? group.label : nameOf(group));
  const cards = otherwise(action, all, period, known);
  const [timed] = looks.filter((look) => !isTimeless(look)).sort(changesFirst);
  const during = timed ? ` ${inPeriod(period, timed.of)}` : '';
  const at = `${during}, ${placeOf(groups)}`;
  // Who is close to the least is below it: once is enough. And the period is of what comes last.
  const isNear = where.some((look) => look.of === 'missing');
  const said = where
    .filter((look) => !isNear || look.of !== 'below')
    .sort((one, other) => Number(isTimeless(other)) - Number(isTimeless(one)));
  const conditions = together.format(
    said.map((look) => conditionOf({ ...look, part: nameIn(look.part) })),
  );
  const { went, also } = besides(where, groups, known);
  const isLast = onlyOfMonth(action) + also;
  const says = studentsSaid(action, rows, groups, period);
  if (!rows.length) {
    const nobody = conditions.replaceAll('ados na matéria', 'ado na matéria');
    return { line: `Ninguém ${nobody || 'para mostrar'}${at}.${isLast}`, cards, says };
  }

  const textOf = (one: Row) => insteadOf(one, action, period);
  const ofName = ofPart(nameIn(part));
  const named = rows.map((one) => {
    const ref = refOf(one.group, one.student);
    const who = groups.length > 1 ? `${ref} (${calledIn(one.group)})` : ref;
    return { ref, who, label: one.group.label, text: textOf(one) ?? told(of, one.value) };
  });
  const fits = new Set(named.map(({ ref }) => ref)).size;
  const isRanked = !where.length;
  const counted = isRanked ? '' : countTold(fits, where, groups, known) + went;
  /** The first of a list, by what they are the first in; whoever meets something, by what it is. */
  const its = isRanked
    ? {
        head: WORDS[of === 'mark' && period === 'year' ? 'sum' : of][first] + `${ofName}${at}: `,
        title: ofName,
        line: isLast.trim(),
        many: top || FEW,
      }
    : {
        head: `${capital(conditions)}${at}: ${counted}. ${eachTold(rows, groups, calledIn)}`,
        title: conditions,
        line: `${counted}, ${placeOf(groups)}.${isLast}`,
        many: rows.length,
      };
  const seen = seenOf(rows, its.many, groups, known, textOf);
  return {
    draws: drawnOf(
      asked,
      groups,
      { line: its.line, title: its.title + during, measure: action, first, period, isRanked, seen },
      known,
      looks.some(isOfEnd),
    ),
    line: its.head + whoTold(named, action) + firstsTold(named, action, groups) + isLast,
    says,
    cards,
    found: rows.slice(0, its.many).map((one) => ({
      number: one.student.number,
      text: textOf(one) ?? WORDS[of].text(one.value),
    })),
    ...(groups.length === 1 && {
      ...litIn(groups[0]!, open, known),
      column: columnOf(action, period, groups[0]!, known),
    }),
  };
}

/** Each person who was named, with everybody the name may be of. Of a teacher with two subjects in a class,
 * it is the one of the subject that is on the page or was said. */
export const peopleOf = (who: readonly string[], { group: near, grades }: Known) =>
  who.map((name) => {
    const found = [...name.matchAll(REFS_V1)].flatMap(([, label, number]) => {
      const group = [near, ...SCHOOL.classes].find((one) => one.label === label);
      const student = group && grades[group.id]!.find((one) => one.number === Number(number));
      return student ? [{ group, student }] : [];
    });
    if (!found.length) {
      const [, label, number] = [...name.matchAll(REFS_V1)][0] ?? [];
      const isOurs = SCHOOL.classes.some((one) => one.label === label);
      throw new Unanswered(
        isOurs ? `Não há nº ${number} no ${label}.` : 'Esse aluno não é de uma turma sua.',
      );
    }
    return { name, found };
  });
/** As many as are chosen from with a touch. */
const CHOICES = 8;
/** Which of them is meant, to be touched: the same request, of one alone. Of a name of too many, the class
 * is asked, and what is said next is of whoever is of it. */
export function askWho(
  { name, found }: ReturnType<typeof peopleOf>[number],
  action: ActionV1<'student' | 'grade' | 'seat'>,
): Told {
  if (found.length > CHOICES)
    return { line: `São ${found.length} alunos com esse nome. De qual turma?` };
  return {
    line: 'De quem você fala?',
    isOfOne: true,
    cards: found.map(({ group, student }) => {
      const one = `${group.label}:${student.number}`;
      return {
        label: `{${one}} (${nameOf(group)})`,
        who: `{${one}}`,
        action: JSON.parse(JSON.stringify(action).replaceAll(name, one)) as typeof action,
      };
    }),
  };
}

const outOf = (mark: Mark, worth: number | null): string =>
  mark === 'NF' ? 'não fez' : `${pointsText(mark ?? 0)} de ${pointsText(worth ?? 0)}`;
/** A grade as it was typed here or came from the class the student was in; nothing while it is blank. */
function gradeOf(student: Student, part: Part): string {
  const mark = markOf(student, part.id);
  if (mark !== null) return outOf(mark, part.max);
  // Of the activities the other class says only the sum.
  const brought = part.kind === 'atividade' ? undefined : broughtTo(student, part);
  return brought ? `${outOf(brought.points, brought.worth)}, da outra turma` : '';
}
/** The grades of a student in one assessment, trimester by trimester. */
function markLine(student: Student, group: SchoolClass, part: string, period: Period): string {
  const marks = termsOf(group, period).flatMap((term) => {
    const own = partCalled(part, term);
    return own ? [`${gradeOf(student, own) || 'sem nota'} em ${own.name}, no ${term.name}`] : [];
  });
  if (!marks.length) throw new Unanswered(`Não achei “${part}” ${inPeriod(period)}.`);
  return marks.join('; ');
}
/** What is said of a student of one class: an assessment of one trimester, or the sum of it or of the year, which is not
 * the last word once the year ended. */
function saidOf(
  { group, student }: One,
  part: string,
  period: Period,
  known: Known,
): Reading['says'] {
  const terms = termsOf(group, period);
  if (part) {
    const parts = terms.flatMap((term) => partCalled(part, term) ?? []);
    const has = parts.length === 1 ? markOf(student, parts[0]!.id) : null;
    return has === null ? undefined : studentSaid(student, { of: 'mark', has });
  }
  const isOfYear = terms.length > 1;
  const of = sumOf(student, terms, isOfYear ? 'year' : period);
  if (!of || (isOfYear && endOf(group, student, known))) return undefined;
  return studentSaid(student, {
    of: isOfYear ? 'year' : 'term',
    has: of.sum,
    left: of.missing,
  });
}
/** A trimester of a student, grade by grade. */
function termLine(student: Student, term: ClassTerm): string {
  const of = sumOf(student, [term], String(term.id) as Period);
  if (!of) return `ainda sem nota no ${term.name}`;
  const isSpared = standingOf(student, term).spared;
  const parts = [...forAll(term), ...(term.parallel && !isSpared ? [term.parallel] : [])];
  const grades = parts.flatMap((part) => {
    const grade = gradeOf(student, part);
    return grade ? [`${part.name} ${grade}`] : [];
  });
  const brought = elsewhereOf(student, term.id).find(({ part }) => part === 'activities');
  if (brought) grades.push(`atividades da outra turma ${outOf(brought.points, brought.worth)}`);
  const far = of.below ? `, a ${pointsText(of.missing)} do mínimo` : '';
  return `${pointsText(of.sum)} de ${pointsText(term.max)} no ${term.name}${far}. ${grades.join(', ')}`;
}
/** How the year ended for a student, each trimester and the year. */
function yearLine(student: Student, terms: readonly ClassTerm[], end?: FinalV1): string {
  const all = sumOf(student, terms, 'year');
  if (!all) return 'ainda sem nota';
  const last = terms.at(-1)!;
  const now = sumOf(student, [last], String(last.id) as Period);
  const sums = terms.flatMap((term) => {
    const { sum } = standingOf(student, term);
    return sum === null ? [] : [`${pointsText(sum)} no ${term.id}º`];
  });
  const least = all.missing
    ? `, ${told('missing', all.missing)} para o mínimo`
    : ', e já tem o mínimo para passar';
  if (end) {
    const left = end.result === 'to-come' ? least : '';
    const before = `${together.format(sums)} trimestre, ${pointsText(all.sum)} ao todo${left}`;
    return `${endTold(end)}. ${end.taken ? 'Antes dela: ' : ''}${before}`;
  }
  const far = now?.below ? `, a ${pointsText(now.missing)} do mínimo` : '';
  // It could not be read, or the year of this one is not decided by the grades.
  const isShort = all.missing > 0 && isEnding();
  const worth = pointsText(SCHOOL.points.annualMaximumMilli / 1000);
  return (
    `${together.format(sums)} trimestre${far}. ` +
    `No ano, ${pointsText(all.sum)} de ${worth}${isShort ? ', sem contar a recuperação final' : least}`
  );
}
const absentIn = ({ absences }: Student): string =>
  absences === null ? noAbsences() : `${WORDS.absences.text(absences)} no mês`;
const absentLine = (student: Student): string =>
  student.absences === null ? '' : ` ${capital(absentIn(student))}.`;
type One = { group: SchoolClass; student: Student };
/** A student alone in the light, with what was asked of them over their head. */
function lit({ group, student }: One, { when, part, of }: ActionV1<'student'>, known: Known) {
  const period = Number(when) ? (when as Period) : shownIn(known);
  const look: MeasureV1 = { of: part ? 'mark' : of || 'sum', part };
  const [own] = termsOf(group, period).flatMap((term) => partCalled(part, term) ?? []);
  const one = eachIn(group, known).find((each) => each.student === student)!;
  const value = valueOf(one, look, period);
  const isUndone = part !== '' && own !== undefined && markOf(student, own.id) === 'NF';
  const text = value === null ? '–' : WORDS[look.of].text(value);
  return {
    target: group,
    found: [{ number: student.number, text: isUndone ? 'NF' : text }],
    column: columnOf(look, period, group, known),
  };
}
/** Some students who were named, side by side: the one with the most first, and the rest of their classes to see them by. */
function besideOf(
  action: ActionV1<'student'>,
  people: readonly One[],
  asked: Period,
  known: Known,
): Draws {
  const { of, part } = action;
  const isOfDays = of === 'absences' && !part;
  const ofPoints = part ? 'mark' : 'sum';
  const measure: MeasureV1 = { of: isOfDays ? of : ofPoints, part };
  const groups = [...new Set(people.map(({ group }) => group))];
  const isThem = ({ group, student }: One) =>
    people.some((one) => one.group === group && one.student.number === student.number);
  const them = groups.flatMap((group) => eachIn(group, known)).filter(isThem);
  const hasAny = (when: Period) => them.some((one) => valueOf(one, measure, when) !== null);
  // With no grade in the trimester there is nothing to compare: it is the last one that has any.
  const before = periods().filter((when) => Number(when) < Number(asked));
  before.reverse();
  const period = isOfDays || hasAny(asked) ? asked : (before.find(hasAny) ?? asked);
  const rows = them
    .map((one) => ({ ...one, value: valueOf(one, measure, period) }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  // In two subjects of the teacher, somebody is there twice.
  const each = [...new Map(rows.map((one) => [refOf(one.group, one.student), one])).values()];
  const called = ({ student }: One) =>
    nameIn(
      student,
      each.map((one) => one.student),
    );
  const during = isOfDays ? 'no mês' : inPeriod(period, measure.of);
  const [most, next] = each as [(typeof each)[0], ...typeof each];
  const apart = () => {
    if (!next) return '';
    if (most.value === null) return isOfDays ? `${capital(noAbsences())}.` : '';
    if (next.value === null)
      return `Só ${called(most)} tem ${isOfDays ? 'as faltas' : 'nota'} ${during}.`;
    const far = most.value - next.value;
    if (!far) return `${called(most)} e ${called(next)} estão empatados.`;
    const ahead = isOfDays ? many(far, 'falta') : pointsText(far);
    return `${called(most)} tem ${ahead} a mais que ${called(next)}.`;
  };
  const isBlank = !isOfDays && !hasAny(asked);
  const blank = `Ainda sem notas${ofPart(measure.part)} ${inPeriod(asked)}`;
  const instead = period === asked ? '.' : `: a comparação é ${inPeriod(period)}.`;
  const line = [isBlank && `${blank}${instead}`, apart()].filter(Boolean).join(' ');
  return {
    kind: 'students',
    // Each by the number: of a name that served for more than one it was asked already.
    action: { ...action, who: each.map((one) => `${one.group.label}:${one.student.number}`) },
    counted: {
      title: `${together.format(each.map(called))}${ofPart(measure.part)} ${during}`,
      line,
      measure,
      first: 'most',
      period,
      isRanked: true,
      isNamed: true,
      seen: [
        ...rows.map((one) => ({ ...one, fits: true, instead: null })),
        ...seenOf([], 0, groups, known, () => null).filter((one) => !isThem(one)),
      ],
    },
  };
}
export function studentTold(action: ActionV1<'student'>, known: Known): Told {
  const { who, when, part, of, open } = action;
  if (!who.length) throw new Unanswered('Diga o nome ou o número do aluno.');
  const people = peopleOf(who, known);
  const doubt = people.find(({ found }) => found.length > 1);
  if (doubt) return askWho(doubt, action);
  const period = periodOf(when, [], known, true)!;
  /** The same student in each subject, with no class in sight. */
  const everywhere = ({ group, student }: One) =>
    groupsCalled(known.inSight ? nameOf(group) : group.label, known).flatMap((one) => {
      const same = known.grades[one.id]!.find(({ number }) => number === student.number);
      return same ? [{ group: one, student: same }] : [];
    });
  const isOfAbsences = of === 'absences' && !part;
  const lineOf = ({ group, student }: One) => {
    // The absences are of the student, and not of a subject.
    const who = `${refOf(group, student)} (${isOfAbsences ? group.label : nameOf(group)})`;
    if (isOfAbsences) return `${who}: ${absentIn(student)}.`;
    if (part) return `${who}: ${markLine(student, group, part, period)}.`;
    const terms = termsOf(group, when || 'year');
    const line =
      terms.length === 1
        ? termLine(student, terms[0]!)
        : yearLine(student, terms, endOf(group, student, known));
    return `${who}: ${line}.${absentLine(student)}`;
  };
  const [first] = people[0]!.found;
  const isBeside = known.inSheet && known.group.label === first!.group.label;
  const isOnPage = known.inSight && !open;
  const isDrawn = people.length === 1 && (known.isDrawn || !(isOnPage || isBeside));
  const { group, student } = first!;
  const isOnly = people.length === 1 && !isOfAbsences && everywhere(first!).length === 1;
  const ofAll = part ? period : when || 'year';
  // The absences are of the student, and not of a subject.
  const named = people.flatMap(({ found }) => (isOfAbsences ? [found[0]!] : everywhere(found[0]!)));
  const isBesides = people.length > 1 && (known.isDrawn || !known.inSheet);
  return {
    ...(isBesides && { draws: besideOf(action, named, period, known) }),
    says: isOnly ? saidOf(first!, part, ofAll, known) : undefined,
    ...(isDrawn && {
      draws: {
        kind: 'student' as const,
        action: { ...action, who: [`${group.label}:${student.number}`] },
        group,
        student,
      },
    }),
    line: named.map(lineOf).join(' ') + (isOfAbsences ? onlyOfMonth(action) : ''),
    ...(people.length === 1 && lit(first!, action, known)),
    ...(open && opening(first!.group, first!.student.number)),
  };
}

/** What a class has of something: of the points the average, and of the rest how many. */
export function classValue(group: SchoolClass, look: MeasureV1, period: Period, known: Known) {
  const [own] = termsOf(group, period).flatMap((term) => partCalled(look.part, term) ?? []);
  if (look.of === 'mark') return own ? meanOf(known.grades[group.id]!, own) : null;
  const values = eachIn(group, known).flatMap((one) => valueOf(one, look, period) ?? []);
  if (!values.length) return null;
  if (look.of === 'undone') return values.filter(Boolean).length;
  const sum = total(values);
  const isCounted = isEither(look) || look.of === 'blank' || look.of === 'absences';
  return isCounted ? sum : sum / values.length;
}
function classText(look: MeasureV1, value: number, everyone: number): string {
  if (isEither(look)) return value ? `${value} (${percentOf(value, everyone)})` : '0';
  if (look.of === 'undone') return `${many(value, 'aluno')} sem fazer`;
  const text = WORDS[look.of].text(round(value));
  return ['sum', 'mark', 'final'].includes(look.of) ? `média ${text}` : text;
}
/** "Ana, Rui e mais 3". */
function fewOf(names: readonly string[]): string {
  const few = names.length > FEW ? names.slice(0, FEW - 1) : names;
  const left = names.length - few.length;
  return together.format([...few, ...(left ? [`mais ${left}`] : [])]);
}
/** What is still to be typed in a class or, with the trimester closed, was never: who has no grade in each
 * assessment and, while it is open, those that nobody has one in. */
function blanksOf(group: SchoolClass, period: Period, known: Known, called = '') {
  const students = known.grades[group.id]!;
  const terms = termsOf(group, period);
  const partsOf = (term: ClassTerm) =>
    called ? [partCalled(called, term)].filter((part) => part !== undefined) : term.parts;
  const parts = terms.flatMap((term) =>
    partsOf(term).map((part) => ({
      name: period === 'year' ? `${part.name} do ${term.id}º` : part.name,
      isOpen: takesGrades(term, group),
      hasBegun: hasStarted(students, part.id),
      who: students.filter((one) => isMissing(one, part)),
    })),
  );
  const some = parts.filter(({ hasBegun, who }) => hasBegun && who.length > 0);
  return {
    isOpen: terms.some((term) => takesGrades(term, group)),
    some,
    blank: total(some.map(({ who }) => who.length)),
    none: parts.filter(({ isOpen, hasBegun }) => isOpen && !hasBegun).map(({ name }) => name),
  };
}
function blankLine(group: SchoolClass, period: Period, known: Known): string[] {
  const { isOpen, blank, none } = blanksOf(group, period, known);
  if (!isOpen) return blank ? [`${capital(many(blank, 'nota'))} em branco`] : [];
  const lines = [
    ...(blank ? [`Falta lançar ${many(blank, 'nota')}`] : []),
    ...(none.length ? [`Ainda sem nenhuma nota: ${together.format(none)}`] : []),
  ];
  return lines.length ? lines : ['Nenhuma nota por lançar'];
}
/** What is still to be typed: how many in each class or, in one of them, whose grade in each assessment. */
function blanksTold(
  groups: readonly SchoolClass[],
  period: Period,
  known: Known,
  called: string,
): string {
  const all = groups.map((group) => ({ group, ...blanksOf(group, period, known, called) }));
  const isOne = groups.length === 1;
  // Of the year, a part of it is closed.
  const isOpen = period !== 'year' && all.some((one) => one.isOpen);
  const blank = total(all.map((one) => one.blank));
  const each = isOne
    ? all[0]!.some.map(
        ({ name, who }) => `${name}, de ${fewOf(who.map((one) => refOf(groups[0]!, one)))}`,
      )
    : all
        .filter((one) => one.blank > 0)
        .sort((a, b) => b.blank - a.blank)
        .map((one) => `${nameOf(one.group)}, ${one.blank}`);
  const none = [...new Set(all.flatMap((one) => one.none))].map((name) => {
    const where = all.filter((one) => one.none.includes(name)).map(({ group }) => nameOf(group));
    return isOne ? name : `${name}, em ${together.format(where)}`;
  });
  const untouched = isOne ? together.format(none) : none.join('; ');
  const isOver = !isOpen && period !== 'year';
  const at =
    ofPart(partName(called, groups, period)) +
    ` ${inPeriod(period)}${isOver ? ', que já fechou' : ''}, ${placeOf(groups)}`;
  if (!blank && none.length) return `Só falta o que ainda não tem nota${at}: ${untouched}.`;
  if (!blank) return `Nenhuma nota ${isOpen ? 'por lançar' : 'em branco'}${at}.`;
  const verb = blank === 1 ? 'Falta' : 'Faltam';
  const head = isOpen ? `${verb} ${many(blank, 'nota')}` : `${many(blank, 'nota')} em branco`;
  const more = none.length ? ` Ainda sem nenhuma nota: ${untouched}.` : '';
  return `${head}${at}: ${each.join('; ')}.${more}`;
}
/** The whole of a class in a period: how many, how they are, what is still to be typed, the absences and, of
 * the year, how it ended. */
export const classTold = (group: SchoolClass, period: Period, known: Known): string =>
  `${aboutClass(group, period, known).join('. ')}.`;
/** What there is to know of a class besides how many they are, unless there is nothing else. */
const withoutSize = (about: readonly string[]) =>
  `${(about.length > 1 ? about.slice(1) : about).join('. ')}.`;
/** What there is to know of a class, each thing by itself: first how many they are. */
function aboutClass(group: SchoolClass, period: Period, known: Known): string[] {
  const students = known.grades[group.id]!;
  const terms = termsOf(group, period);
  const rows = students.flatMap((student) => {
    const of = sumOf(student, terms, period);
    return of ? [{ who: refOf(group, student), of }] : [];
  });
  const head = `${nameOf(group)} ${inPeriod(period)}: ${many(students.length, 'aluno')}`;
  if (!rows.length) return [`${head}, ainda sem nota`];
  const share = total(rows.map(({ of }) => of.share)) / rows.length;
  const below = rows
    .filter(({ of }) => of.below)
    .sort((a, b) => b.of.missing - a.of.missing)
    .map(({ who, of }) => `${who}, ${told('missing', of.missing)}`);
  const who = below.length && below.length <= FEW ? ` (${below.join('; ')})` : '';
  const absences = classValue(group, { of: 'absences', part: '' }, period, known);
  const { took, ways } = endingOf(period === 'year' ? [group] : [], known);
  return [
    `${head}, aproveitamento de ${Math.round(share)}%`,
    `${rows.length - below.length} com ${passing()} ou mais e ${below.length} abaixo${who}`,
    ...blankLine(group, period, known),
    ...(absences === null ? [] : [`${capital(many(absences, 'falta'))} no mês`]),
    ...(ways ? [`De recuperação final: ${took}`, `No fim do ano, na matéria: ${ways}`] : []),
  ];
}
/** What weighs the most on a class: the assessment with the lowest average for what it is worth, and how
 * many did not do something. */
function whyOf(group: SchoolClass, period: Period, known: Known): string {
  const [worst] = termsOf(group, period)
    .flatMap(forAll)
    .flatMap((part) => {
      const mean = part.max ? meanOf(known.grades[group.id]!, part) : null;
      return mean === null ? [] : [{ name: part.name, mean, max: part.max! }];
    })
    .sort((a, b) => a.mean / a.max - b.mean / b.max);
  if (!worst) return '';
  const undone = classValue(group, { of: 'undone', part: '' }, period, known);
  const { name, mean, max } = worst;
  const more = undone ? `; ${many(undone, 'aluno')} sem fazer alguma avaliação` : '';
  return ` O que mais pesa no ${nameOf(group)}: ${name}, média ${pointsText(mean)} de ${pointsText(max)}${more}.`;
}
const isHere = (group: SchoolClass, known: Known) =>
  !known.isDrawn && known.inSight && group.label === known.group.label;
/** Of one class, on a page with its room lit, unless it is the one in sight: its numbers by themselves. */
function ofOne(
  asked: ActionV1<'classes'>,
  groups: readonly SchoolClass[],
  known: Known,
  tell: (group: SchoolClass, period: Period) => Pick<OfClasses, 'title' | 'line'>,
): Draws | undefined {
  const [group, ...others] = roomsOf(groups);
  if (!group || others.length || asked.open || isHere(group, known)) return undefined;
  const period = shownIn(known);
  return {
    kind: 'classes',
    action: { ...asked, classes: groups.map(nameOf) },
    ...tell(group, period),
    measure: { of: 'size', part: '' },
    period,
    rows: [{ group, text: '', share: null, people: [], all: [] }],
  };
}
/** How the year ended in the classes, by the subject of each. */
function yearTold(asked: ActionV1<'classes'>, groups: readonly SchoolClass[], known: Known): Told {
  const subjects = [...new Set(groups.map(({ subject }) => subject))];
  const lines = subjects.flatMap((subject) => {
    const own = groups.filter((group) => group.subject === subject);
    const { took, ways } = endingOf(own, known);
    const everyone = total(own.map(({ id }) => known.grades[id]!.length));
    const at = subjects.length > 1 ? `em ${subjectName(subject)}` : placeOf(own);
    const all = `De recuperação final, ${at}: ${took} de ${many(everyone, 'aluno')} (${percentOf(took, everyone)}).`;
    return ways ? [`${all} No fim do ano, na matéria: ${ways}.`] : [];
  });
  if (!lines.length) throw new Unanswered(noEnd(known));
  const line = lines.join(' ');
  return {
    line,
    draws: ofOne(asked, groups, known, ({ label }) => ({ title: `${label} no fim do ano`, line })),
  };
}
/** The classes, what is taught there and how many students they have; of one of them, only how many. */
function sizesTold(asked: ActionV1<'classes'>, groups: readonly SchoolClass[], known: Known): Told {
  const rooms = roomsOf(groups).map(({ label, id }) => ({
    label,
    size: known.grades[id]!.length,
  }));
  const [only, ...others] = rooms;
  const isAll = groups.length === SCHOOL.classes.length;
  if (!others.length && !isAll) {
    const size = many(only!.size, 'aluno');
    return {
      line: `O ${only!.label} tem ${size}.`,
      says: ALOUD_CLASS_V1.test(only!.label)
        ? { say: 'size', class: only!.label, many: only!.size }
        : undefined,
      draws: ofOne(asked, groups, known, (group, period) => ({
        title: `${group.label}: ${size}`,
        line: withoutSize(aboutClass(group, period, known)),
      })),
    };
  }
  const subjects = [...new Set(groups.map(({ subject }) => subjectName(subject)))];
  const sizes = rooms.map(({ size }) => size);
  const [most, least] = [Math.max(...sizes), Math.min(...sizes)];
  const having = (value: number) =>
    `${together.format(rooms.filter(({ size }) => size === value).map(({ label }) => label))} (${value})`;
  // Of many, who asks for the largest does not go over all of them.
  const ends =
    rooms.length > FEW && most > least
      ? `. Com mais alunos: ${having(most)}; com menos: ${having(least)}. Em cada uma: `
      : ': ';
  const each = rooms.map(({ label, size }) => `${label}, ${size}`).join('; ');
  return {
    line: `${isAll ? 'Você tem' : 'São'} ${many(rooms.length, 'turma')} de ${together.format(subjects)}, com ${many(total(sizes), 'aluno')}${ends}${each}.`,
    says: isAll ? { say: 'rooms', many: rooms.length } : undefined,
    ...(isAll && asked.open && inSchool(groups)),
  };
}
/** Who asks for the class with more to recover, or for who passed in a trimester, asks for who is below. */
function asBelow(action: ActionV1<'classes'>): ActionV1<'classes'> {
  if (action.of === 'missing') return { ...action, of: 'below' };
  const isLow = IS_LOW[action.of];
  if (isLow === undefined || !isOfTerm(action)) return asMeasure(action);
  const first = isLow === (action.first === 'most') ? 'most' : 'least';
  return { ...action, of: 'below', first };
}
const RECOVERY: MeasureV1 = { of: 'recovery', part: '' };
/** Whoever has no grade in the final recovery yet. */
const TO_COME = { of: 'pending', part: '', is: '=', value: 1 } as const;
/** "Quantas faltas tem a turma?" is how many, and who has the most. */
function absencesTold(group: SchoolClass, action: ActionV1<'classes'>, known: Known): Told {
  const sum = classValue(group, action, 'year', known);
  if (sum === 0)
    return { line: `Nenhuma falta no mês, ${placeOf([group])}.${onlyOfMonth(action)}` };
  const most = studentsTold({ ...action, do: 'students', first: 'most', top: 0, where: [] }, known);
  return { ...most, line: `${many(sum ?? 0, 'falta')} no mês. ${most.line}` };
}
/** What says it better than a measure of each class, when something does. */
function toldApart(
  asked: ActionV1<'classes'>,
  groups: readonly SchoolClass[],
  known: Known,
): Told | null {
  const action = asBelow(asked);
  const { of, part, when } = action;
  const isOne = groups.length === 1;
  if (of === 'final') return yearTold(asked, groups, known);
  if (asked.of === 'size') return sizesTold(asked, groups, known);
  const students = { ...action, do: 'students', top: 0 } as const;
  // With the trimesters closed, only a final recovery still waits for a grade.
  if (of === 'blank' && !part && !when && SCHOOL.recovery.state === 'open')
    return isOne
      ? studentsTold({ ...students, of: 'final', where: [TO_COME] }, known)
      : classesTold({ ...action, of: 'pending' }, known);
  // Who passed in one class is told one by one.
  return isOne && isOfEnd(action) ? studentsTold({ ...students, where: [] }, known) : null;
}
type ClassRow = { who: string; text: string };
/** How many of each class it is, or the classes that were named: each of them, one by one. */
const eachOf = (rows: readonly ClassRow[]) =>
  rows.map(({ who, text }) => `${who}, ${text}`).join('; ') + '.';
/** Of all of them, the first ones and the last one. */
function endsTold(rows: readonly ClassRow[]): string {
  const last = rows.at(-1)!;
  const isFar = rows.length > FEW && last.text !== rows[FEW - 1]!.text;
  return listed(rows, FEW, false) + (isFar ? ` Por último, ${last.who}, ${last.text}.` : '');
}
/** What the first class of them all has: "maior aproveitamento", "mais alunos abaixo". */
function headOf(action: ActionV1<'classes'>): string {
  const { of, first } = action;
  if (!isEither(action)) return small(WORDS[of][first]);
  return `${first === 'most' ? 'mais' : 'menos'} ${WORDS[of].noun}`;
}
/** What one class has, under its name. */
function ownOf({ of }: MeasureV1, text: string): string {
  if (of === 'share') return `aproveitamento de ${text}`;
  if (of === 'absences') return `${text} no mês`;
  return ['sum', 'mark', 'final', 'undone'].includes(of) ? text : `${WORDS[of].noun}, ${text}`;
}
type Measured = { group: SchoolClass; who: string; text: string; value: number };
/** What each class has of it, in the order that was asked for. */
function classRows(
  groups: readonly SchoolClass[],
  action: ActionV1<'classes'>,
  period: Period,
  known: Known,
): Measured[] {
  const { of, first } = action;
  const way = first === 'most' ? -1 : 1;
  return groups
    .flatMap((group) => {
      const value = classValue(group, action, period, known);
      if (value === null) return [];
      // Of what came of the final recovery, everybody is whoever took it.
      const took = NO_GRADE.has(of) && classValue(group, RECOVERY, period, known);
      const text = classText(action, value, took || known.grades[group.id]!.length);
      return [{ group, who: of === 'absences' ? group.label : nameOf(group), text, value }];
    })
    .sort((a, b) => way * (a.value - b.value));
}
/** What the students of each class are shown by, and who to look at first in it: whoever meets it, or has the most
 * of it, and of the points the furthest behind. */
function firstsOf(action: ActionV1<'classes'>, period: Period, known: Known) {
  const { of } = action;
  const isMet = isEither(action);
  const isCounted = ['absences', 'undone', 'blank'].includes(of);
  const byWhat = isMet && of !== 'below' ? 'final' : 'missing';
  const measure: MeasureV1 = isCounted ? action : { of: byWhat, part: '' };
  /** Everybody in it, from the one with the most. */
  const allIn = (group: SchoolClass) =>
    eachIn(group, known)
      .map((one) => {
        const value = valueOf(one, measure, period);
        const isThere = measure.of === 'missing' && value === 0;
        return { ...one, value, fits: true, instead: isThere ? 'já tem o mínimo' : null };
      })
      .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const firstsOfAll = (all: ReturnType<typeof allIn>): Seen[] =>
    all.filter(
      (one) => one.value !== null && (isMet ? valueOf(one, action, period) === 1 : one.value > 0),
    );
  return { measure, allIn, firstsOfAll };
}
/** What goes with the answer: in which period, of which assessment, and what ends it. */
type OfAnswer = { period: Period; during: string; name: string; tail: string; known: Known };
/** One class by what it has, and more of them by the first and the last. */
function drawsOfClasses(
  asked: ActionV1<'classes'>,
  action: ActionV1<'classes'>,
  rows: readonly Measured[],
  { period, during, name, tail, known }: OfAnswer,
): Draws {
  const { of } = action;
  const [head, last] = [rows[0]!, rows.at(-1)!];
  const { measure, allIn, firstsOfAll } = firstsOf(action, period, known);
  /** How many have any, which the class's own number does not say. */
  const had = () =>
    `${firstsOfAll(allIn(head.group)).length} de ${many(known.grades[head.group.id]!.length, 'aluno')} faltaram.`;
  const ofOnly = () =>
    of === 'absences' ? had() : withoutSize(aboutClass(head.group, period, known));
  const isOnly = rows.length === 1;
  return {
    kind: 'classes',
    // Said, the trimester would change what the year or the month is asked for.
    action: {
      ...asked,
      classes: rows.map(({ group }) => nameOf(group)),
      when: during ? period : asked.when,
    },
    title: `${head.who}: ${isOnly ? ownOf(action, head.text) : headOf(action)}${name}${during}`,
    line: (isOnly ? ofOnly() : `Por último, ${last.who}, ${last.text}.`) + tail,
    measure,
    period,
    rows: rows.map(({ group, text, value }) => {
      const all = allIn(group);
      return {
        group,
        text,
        value,
        share: of === 'share' ? value : null,
        people: firstsOfAll(all),
        all,
      };
    }),
  };
}
/** One class: an assessment, or another measure, by itself and then the class. */
function oneTold(
  action: ActionV1<'classes'>,
  { group, text }: Measured,
  { period, name, tail, known }: OfAnswer,
): string {
  const own = ['mark', 'change', 'undone'].includes(action.of)
    ? `${capital(text)}${name} ${inPeriod(period, action.of)}. `
    : '';
  return own + classTold(group, period, known) + tail;
}
/** How one class is: how many are below, of the ones with a grade. Of many, only of the one with the most of them. */
function classSaid(
  { of, part, first }: ActionV1<'classes'>,
  [head, next]: readonly Measured[],
  period: Period,
  known: Known,
): Reading['says'] {
  const isOfBelow = of === 'below' && !part && first === 'most' && next?.value !== head!.value;
  if (next ? !isOfBelow : part) return undefined;
  const below = eachIn(head!.group, known).flatMap(
    (one) => valueOf(one, { of: 'below', part: '' }, period) ?? [],
  );
  return below.length
    ? standingSaid('below', total(below), [head!.group], below.length)
    : undefined;
}
export function classesTold(asked: ActionV1<'classes'>, known: Known): Told {
  const action = asBelow(asked);
  const { of, part, why, open } = action;
  const all = groupsOf(action.classes, known);
  const isOne = (of === 'absences' ? roomsOf(all) : all).length === 1;
  const apart = toldApart(asked, all, known);
  if (apart) return apart;
  const period = periodOf(action.when, [action], known, isOne || known.inSight);
  if (!period) return askPeriod(action, all, known);
  const having = groupsWith([action], all, period, known);
  const groups = of === 'absences' ? roomsOf(having) : having;
  const rows = classRows(groups, action, period, known);
  const head = rows[0]!;
  // Of one class, it is there to be seen.
  const more = {
    cards: otherwise(action, all, period, known),
    ...((open || isOne) && opening(head.group)),
  };
  if (of === 'blank') return { line: blanksTold(having, period, known, part), ...more };
  const its: OfAnswer = {
    period,
    during: isTimeless(action) ? '' : ` ${inPeriod(period, of)}`,
    name: ofPart(partName(part, groups, period)),
    tail: (why ? whyOf(head.group, period, known) : '') + onlyOfMonth(action),
    known,
  };
  // The class that is in sight, or that is to be opened, has its own page.
  const isThere = open || (isOne && isHere(head.group, known));
  const draws = isThere ? undefined : drawsOfClasses(asked, action, rows, its);
  if (isOne && of === 'absences') return { ...absencesTold(head.group, action, known), draws };
  const says = classSaid(action, rows, period, known);
  if (isOne) return { line: oneTold(action, head, its), says, draws, ...more };
  const list = isEither(action) || isNamed(action) ? eachOf(rows) : endsTold(rows);
  const title = capital(of === 'mark' ? `média${its.name}` : WORDS[of].noun);
  return {
    line: `${title}${its.during}, ${placeOf(groups)}: ${list}${its.tail}`,
    says,
    draws,
    ...more,
  };
}

const WEEK = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const roomOf = ({ room }: SchoolClass) => (room ? ` (sala ${room})` : '');
const withRoom = (group: SchoolClass) => nameOf(group) + roomOf(group);
/** The classes the school has not put in a room yet. */
function lostRooms(groups: readonly SchoolClass[]): string {
  const labels = roomsOf(groups)
    .filter(({ room }) => !room)
    .map(({ label }) => label);
  if (!labels.length) return '';
  const of = labels.length > 1 ? 'de' : 'do';
  return ` A Secretaria ainda não informou a sala ${of} ${together.format(labels)}.`;
}
/** Seen in the school, each class in its room; not when none has one yet. */
function inSchool(groups: readonly SchoolClass[]) {
  const rooms = roomsOf(groups)
    .filter(({ room }) => room)
    .map(({ label }) => label);
  return rooms.length ? ({ page: 'escola', rooms } as const) : null;
}
/** As teachers there say it: the two rooms below are the "porão". */
const ON_FLOOR: Record<Floor, string> = { baixo: 'no porão', cima: 'em cima' };
const floorOf = ({ room }: SchoolClass) => (room ? SCHOOL_ROOMS[room]?.floor : undefined);
/** "O 9A e o 9C na sala 7 e o 9B na sala 8". */
function inRooms(groups: readonly SchoolClass[]): string {
  const rooms = [...new Set(groups.map(({ room }) => room!))].sort((one, other) => one - other);
  const inRoom = (room: number) =>
    together.format(groups.filter((one) => one.room === room).map(({ label }) => `o ${label}`));
  return together.format(rooms.map((room) => `${inRoom(room)} na sala ${room}`));
}
/** Which of some classes are on a floor or, when none is, where they are. */
function floorTold(groups: readonly SchoolClass[], floor: Floor, isOfAll: boolean): Told {
  const there = groups.filter((one) => floorOf(one) === floor);
  const placed = groups.filter(({ room }) => room);
  const seen = there.length ? there : placed;
  const where = ON_FLOOR[floor];
  const other = ON_FLOOR[floor === 'baixo' ? 'cima' : 'baixo'];
  let line = '';
  if (there.length) line = `${capital(where)}: ${inRooms(there)}.`;
  else if (placed.length)
    line = `${isOfAll ? 'Nenhuma turma sua fica' : 'Não fica'} ${where}. ${capital(other)}: ${inRooms(placed)}.`;
  return { line: (line + lostRooms(groups)).trim(), ...inSchool(seen) };
}
/** The room of each class. */
export function roomsTold({ classes, floor }: ActionV1<'rooms'>, known: Known): Told {
  const groups = roomsOf(groupsOf(classes, known));
  if (floor) return floorTold(groups, floor, classes.includes(ALL));
  const each = groups
    .filter(({ room }) => room)
    .map(({ label, room }) => `${label} (sala ${room})`);
  const [only] = groups;
  const told =
    groups.length === 1 && only!.room
      ? `O ${only!.label} fica na sala ${only!.room}.`
      : each.length && `${together.format(each)}.`;
  return { line: ((told || '') + lostRooms(groups)).trim(), ...inSchool(groups) };
}

/** The lessons that are asked for: all of the teacher's or, of a class, only its own, and how that is said. */
type Asked = {
  only: readonly SchoolClass[] | null;
  at: string;
  /** Also where they are, and the room of that class. */
  rooms: boolean;
  where: string;
  /** What there is in a day of the week, and the same with its hour. */
  lessonsOf: (weekday: number) => Lesson[];
  usual: (weekday: number) => string[];
};
/** Seen in the week. */
const inWeek = (day: string, id?: string) => ({ page: 'semana', lessons: { day, id } }) as const;
const FEW_LESSONS = 10;
/** The lesson that is on, the next one and how many there are in the week. */
function weekTold({ only, at, rooms, where, usual }: Asked, { now }: Known): Told {
  const isOf = ({ lesson }: Coming) => !only || only.includes(lesson.group);
  const coming = comingLessons(now, 90).filter(isOf);
  const isOn = ({ away, lesson }: Coming) => away === 0 && lesson.start <= now;
  const next = coming.find((one) => !isOn(one));
  const current = coming.find(isOn);
  const free = only || !lessonsToday().length ? '' : 'Agora, nenhuma aula. ';
  const on = current
    ? `Agora, ${withRoom(current.lesson.group)}, até ${clock(current.lesson.end)}. `
    : free;
  const first = next
    ? `Próxima aula: ${whenIs(next).toLowerCase()}, das ${clock(next.lesson.start)} às ${clock(next.lesson.end)}, ${withRoom(next.lesson.group)}.`
    : `Não há mais aula marcada${at}${where}.`;
  const each = WEEK.map((weekday, index) => ({ weekday, lessons: usual(index + 1) })).filter(
    ({ lessons }) => lessons.length > 0,
  );
  const all = total(each.map(({ lessons }) => lessons.length));
  // Of a whole floor they may be too many to be told one by one.
  const isEach = only !== null && all <= FEW_LESSONS;
  const week = each.map(
    ({ weekday, lessons }) => `${weekday} ${isEach ? together.format(lessons) : lessons.length}`,
  );
  const told = [current, next].flatMap((one) => one?.lesson.group ?? []);
  return {
    line: `${on}${first} Na semana normal, ${many(all, 'aula')}${at}: ${week.join(', ')}.${rooms ? lostRooms(told) : ''}`,
    ...(rooms ? inSchool(told) : next && inWeek(next.day, next.lesson.id)),
  };
}
/** "Quantos alunos eu dou aula hoje?", "quantos alunos eu tenho amanhã?". Who came or missed it is another question. */
const OF_DAY = setOf(
  `e robo me diz fala ver quantos alunos que eu dou tenho vou dar ter ver atendo atender ensino ensinar aula aulas para pra
  no dia de so hoje amanha ao todo total mesmo ne`,
);
/** Everybody in the classes of that day, each class once; null when it is asked of something else. */
export function studentsInDay(said: string, { grades }: Known): string | null {
  const plain = plainV1(said)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
  const isOfDay = /\bquantos alunos\b/u.test(plain) && /\b(?:hoje|amanha)\b/u.test(plain);
  if (!isOfDay || !plain.split(' ').every((word) => OF_DAY.has(word))) return null;
  const isNext = /\bamanha\b/u.test(plain);
  const { date } = SCHOOL.today;
  const that = new Date(date.getFullYear(), date.getMonth(), date.getDate() + Number(isNext));
  const groups = roomsOf(
    hasSchool(isoOf(that)) ? lessonsOn(isoOf(that)).map(({ group }) => group) : [],
  );
  const day = isNext ? 'amanhã' : 'hoje';
  const manyIn = ({ id }: SchoolClass) => grades[id]!.length;
  if (!groups.length) {
    const all = roomsOf(SCHOOL.classes);
    const ofAll = all.reduce((sum, one) => sum + manyIn(one), 0);
    return `Você não tem aula ${day}. Ao todo são ${many(ofAll, 'aluno')}, em ${many(all.length, 'turma')}.`;
  }
  const everyone = groups.reduce((sum, one) => sum + manyIn(one), 0);
  const each = together.format(groups.map((one) => `${one.label} (${manyIn(one)})`));
  return `${capital(day)}, ${many(everyone, 'aluno')}, em ${many(groups.length, 'turma')}: ${each}.`;
}
/** The lessons of a day. Without school the usual ones are told too. */
function lessonDayTold(day: number, { only, at, rooms, where, lessonsOf, usual }: Asked): Told {
  const { date } = SCHOOL.today;
  const away = (day - date.getDay() + 7) % 7;
  const that = new Date(date.getFullYear(), date.getMonth(), date.getDate() + away);
  const lessons = lessonsOf(day % 7);
  const [first, last] = [lessons[0], lessons.at(-1)];
  const none = SCHOOL.saturdays.has(isoOf(that))
    ? 'é letivo, mas o horário desse dia não está aqui'
    : `você não tem aula${at}${where}`;
  const has =
    first && last
      ? `você tem ${many(lessons.length, 'aula')}${at}${where}, das ${clock(first.start)} às ${clock(last.end)}: ${together.format(usual(day % 7))}`
      : none;
  const when = `${capital(DAY_NAMES[day % 7]!)}, ${longDay(that)}`;
  const groups = lessons.map(({ group }) => group);
  const lost = rooms ? lostRooms(groups) : '';
  const seen = rooms ? inSchool(groups) : null;
  const isOfAll = only === null;
  const saturday = !first && SCHOOL.saturdays.has(isoOf(that));
  if (hasSchool(isoOf(that)))
    return {
      line: `${when}, ${has}.${lost}`,
      says: saturday ? undefined : lessonsSaid(isoOf(that), lessons, isOfAll),
      ...(seen ?? (first && inWeek(isoOf(that)))),
    };
  const reason = SCHOOL.daysOff.get(isoOf(that))?.text;
  const why = reason ? ` (${reason})` : '';
  return {
    line: `${when}, não há aula${why}. No horário normal, ${has}.${lost}`,
    says: lessonsSaid(isoOf(that), [], isOfAll),
    ...seen,
  };
}
/** No lesson there is of the class, or on the floor, that is asked about: then where the classes are. */
function noLessonTold(
  at: string,
  ofClass: readonly SchoolClass[] | null,
  floor?: Floor | '',
): Told {
  if (!floor) throw new Unanswered(`Não há aula sua${at} no horário.`);
  const groups = roomsOf(ofClass ?? SCHOOL.classes);
  const told = floorTold(groups, floor, !ofClass);
  const isThere = groups.some((one) => floorOf(one) === floor);
  return isThere ? { ...told, line: `Você não tem aula${at}. ${told.line}` } : told;
}
/** The lessons of a day, or the week with the next one. */
export function lessonsTold(action: ActionV1<'lessons'>, known: Known): Told {
  const { day, class: name, floor } = action;
  if (!SCHOOL.lessons.length) throw new Unanswered('O seu horário ainda não chegou.');
  const rooms = action.rooms || Boolean(floor);
  const ofClass = name ? groupsCalled(name, known) : null;
  const ofFloor = (ofClass ?? SCHOOL.classes).filter((one) => floorOf(one) === floor);
  const only = floor ? ofFloor : ofClass;
  const at = [ofClass && placeOf(ofClass), floor && ON_FLOOR[floor]]
    .map((place) => (place ? ` ${place}` : ''))
    .join('');
  const isOf = (group: SchoolClass) => !only || only.includes(group);
  if (!SCHOOL.lessons.some(({ group }) => isOf(group))) return noLessonTold(at, ofClass, floor);
  const isOfOne = ofClass !== null;
  const called = rooms ? withRoom : nameOf;
  const lessonsOf = (weekday: number) =>
    SCHOOL.lessons.filter((lesson) => lesson.weekday === weekday && isOf(lesson.group));
  const usual = (weekday: number) =>
    lessonsOf(weekday).map(({ start, group }) =>
      isOfOne ? clock(start) : `${clock(start)} ${called(group)}`,
    );
  const where = rooms && ofClass ? roomOf(ofClass[0]!) : '';
  const asked = { only, at, rooms, where, lessonsOf, usual };
  return day ? lessonDayTold(day, asked) : weekTold(asked, known);
}

/** "28 de agosto, daqui a 12 dias". */
function dayTold(day: string): string {
  const days = daysTo(day);
  const away = ['hoje', 'amanhã'][days] ?? (days > 0 && `daqui a ${days} dias`);
  return longDay(dateOf(day)) + (away ? `, ${away}` : '');
}
type Span = Pick<Term, 'name' | 'from' | 'to' | 'closesOn'> & { isOpen: string };
/** It takes grades: since when, and until when there are lessons and grades. */
function openTold({ name, isOpen, closesOn, from, to }: Span): string {
  const since = from ? ` desde ${longDay(dateOf(from))}` : '';
  const hasLessons = to !== null && to !== closesOn && daysTo(to) >= 0;
  const days = [
    ...(hasLessons ? [`aulas até ${longDay(dateOf(to))}`] : []),
    ...(closesOn ? [`notas até ${dayTold(closesOn)}`] : []),
  ];
  const until = days.length ? `, com ${together.format(days)}` : '';
  return `${name} ${isOpen}${since}${until}.`;
}
/** It takes none any more, but in the classes that have it `again`. */
function closedTold({ name, isOpen, closesOn, from, to }: Span, again: readonly SchoolClass[]) {
  const lasted = from && to ? ` foi de ${longDay(dateOf(from))} a ${longDay(dateOf(to))} e` : '';
  // Closed by the school before its day, that day tells nothing.
  const isPast = closesOn !== null && daysTo(closesOn) < 0;
  const until = isPast ? `: as notas foram até ${dayTold(closesOn)}` : '';
  const still = again.length ? ` Mas ${isOpen} ${placeOf(again)}.` : '';
  return `${name}${lasted} já fechou${until}.${still}`;
}
/** Whether a trimester takes grades, and from when and until when. */
function termTold(term: Term): string {
  const { from, to, state, closesOn } = term;
  const name = `O ${term.name}`;
  const span = { name, isOpen: 'está aberto', closesOn, from, to };
  if (state === 'open') return openTold(span);
  if (state === 'closed')
    return closedTold(
      span,
      SCHOOL.classes.filter((one) => takesGrades(term, one)),
    );
  const until = to ? `, e vai até ${longDay(dateOf(to))}` : '';
  const begins = from ? `: começa em ${dayTold(from)}${until}` : '';
  return `${name} ainda não começou${begins}.`;
}
/** The same of the final recovery. */
function recoveryTold(): string {
  const { state, closesOn } = SCHOOL.recovery;
  const name = 'A recuperação final';
  const span = { name, isOpen: 'está aberta', closesOn, from: null, to: null };
  if (state === 'open') return openTold(span);
  if (state === 'closed') return closedTold(span, SCHOOL.classes.filter(recoversIn));
  return `${name} abre quando o ${SCHOOL.terms.at(-1)!.name} fechar.`;
}
/** Of the one asked for, where the last one is the final recovery, or of the one that is on and what comes
 * after it. */
export function termsTold(id: number | null): string {
  const toldOf = (at: number) => {
    const term = SCHOOL.terms[at - 1];
    return term ? termTold(term) : recoveryTold();
  };
  if (id) return toldOf(id);
  const now = termNow().id;
  return `${toldOf(now)} ${toldOf(now + 1)}`;
}
