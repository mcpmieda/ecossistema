import type { ActionV1, MeasureV1, WhenV1 } from '../../../shared/teachers/assistant-v1';
import {
  clock,
  comingLessons,
  DAY_NAMES,
  hasSchool,
  isoOf,
  lessonsOn,
  longDay,
  markOf,
  pointsText,
  SCHOOL,
  takesGrades,
  whenIs,
  type ClassTerm,
  type Grades,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import type { BookingsState } from './bookings';
import {
  begun,
  capital,
  conditionOf,
  holds,
  inPeriod,
  many,
  nameOf,
  ofPart,
  refOf,
  round,
  sumOf,
  termsOf,
  together,
  told,
  total,
  valueOf,
  WORDS,
  type Period,
  type Somebody,
} from './measures';
import { forAll, meanOf, standingOf } from './standing';
import { classIn, partCalled, type Card, type Reading } from './understand';

/*
 * What the page answers by itself. Claude, or the robot alone, only says what is wanted: the counting is
 * done here, over every class of the teacher, and each answer says what it counted.
 */
/** What the page has at the moment of a request. */
export type Known = {
  grades: Grades;
  /** The trimester in sight, as each class has it. */
  termOf: (group: string) => ClassTerm;
  /** The class the pages are on, and whether it is in sight: the day and the week are of all of them. */
  group: SchoolClass;
  inSight: boolean;
  /** The minute of the day. */
  now: number;
  booked: BookingsState['mine'];
  /** The assessment of a grade that does not say it. */
  partOf: (group: SchoolClass) => Part | undefined;
};
export type Told = Pick<Reading, 'line'> & Partial<Reading>;
/** The class is not one of theirs, or what was asked is not there: that is said, and nothing is done. */
export class Unanswered extends Error {}

export const groupCalled = (name: string, { group }: Known): SchoolClass => {
  const { group: found } = classIn(name, group);
  if (!found) throw new Unanswered(`${name} não é uma turma sua.`);
  return found;
};
/** Every class of the teacher, whatever is in sight. */
export const ALL = 'todas';
/** The classes a request names; without one the class in sight or, with none in sight, all. */
function groupsOf(names: readonly string[], known: Known): readonly SchoolClass[] {
  if (names.includes(ALL)) return SCHOOL.classes;
  if (names.length) return [...new Set(names.map((name) => groupCalled(name, known)))];
  return known.inSight ? [known.group] : SCHOOL.classes;
}
function placeOf(groups: readonly SchoolClass[]): string {
  if (groups.length === 1) return `no ${nameOf(groups[0]!)}`;
  if (groups.length === SCHOOL.classes.length) return `nas suas ${groups.length} turmas`;
  return `em ${together.format(groups.map(nameOf))}`;
}
const opening = (group: SchoolClass, student: number | null = null) => ({
  target: group,
  open: { class: group.id, student, term: null },
});

type InPeriod = ActionV1<'students'> | ActionV1<'classes'>;
const shownIn = ({ termOf, group }: Known) => String(termOf(group.id).id) as Period;
/** What the trimester and the year say differently. */
const isOfPoints = ({ of }: MeasureV1) => ['sum', 'missing', 'below', 'share'].includes(of);
/** The period a request is about; null when it was not said and changes the answer. Of one class, in sight
 * or named, it is the trimester in sight, and the year is a touch away. */
function periodOf(
  when: WhenV1,
  looks: readonly MeasureV1[],
  known: Known,
  isOne: boolean,
): Period | null {
  const isBegun = when === 'year' || begun().some(({ id }) => String(id) === when);
  if (when && !isBegun) throw new Unanswered(`O ${when}º trimestre ainda não começou.`);
  if (when) return when;
  const isDoubtful = !isOne && begun().length > 1 && looks.some(isOfPoints);
  return isDoubtful ? null : shownIn(known);
}
const inOther = (action: InPeriod, periods: readonly Period[]): Card[] =>
  periods.map((when) => ({
    label: when === 'year' ? 'Ano todo' : `${when}º trimestre`,
    action: { ...action, when },
  }));
const askPeriod = (action: InPeriod, known: Known): Told => ({
  line: `Do ${shownIn(known)}º trimestre ou do ano todo?`,
  cards: inOther(action, [shownIn(known), 'year']),
});
/** The same in another period, for whoever did not say which: of an assessment, in each other trimester. */
function otherwise(action: InPeriod, period: Period): Card[] {
  if (action.when || begun().length < 2) return [];
  if (isOfPoints(action)) return inOther(action, ['year']);
  if (action.of === 'absences' || action.of === 'change') return [];
  const others = begun().map(({ id }) => String(id) as Period);
  return inOther(
    action,
    others.filter((one) => one !== period),
  );
}
/** Nothing is said of an assessment that is not there, nor of absences that did not come. */
function check(
  looks: readonly MeasureV1[],
  groups: readonly SchoolClass[],
  period: Period,
  { grades }: Known,
): void {
  const isThere = (part: string) =>
    groups.some((group) => termsOf(group, period).some((term) => partCalled(part, term)));
  const lost = looks.find(({ part }) => part && !isThere(part));
  if (lost) throw new Unanswered(`Não achei “${lost.part}” ${inPeriod(period)}.`);
  const isCounted = groups.some(({ id }) => grades[id]!.some(({ absences }) => absences !== null));
  if (!isCounted && looks.some(({ of }) => of === 'absences'))
    throw new Unanswered('As faltas do mês ainda não chegaram.');
}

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
): string {
  const first = rows.slice(0, top);
  const others = rows.slice(top).filter(({ text }) => isWhole || text === first.at(-1)!.text);
  const lines = [...new Set(first.map(({ text }) => text))].map((text) => {
    const who = first.filter((row) => row.text === text).map((row) => row.who);
    return `${together.format(who)}, ${text}`;
  });
  if (others.length) lines.push(`e mais ${others.length}${isWhole ? '' : ' com o mesmo'}`);
  return `${lines.join('; ')}.`;
}

/** Who has none of it, or went the other way, is not among the first. */
function isWorth({ of, first }: ActionV1<'students'>, value: number): boolean {
  if (of === 'change') return first === 'most' ? value > 0 : value < 0;
  return ['missing', 'undone', 'blank', 'absences'].includes(of) ? value > 0 : true;
}
/** "Quem está abaixo", asked as a measure: it is a condition. */
const asCondition = (action: ActionV1<'students'>): ActionV1<'students'> => {
  if (action.of !== 'below') return action;
  const isBelow = action.first === 'most';
  const below = { of: 'below', part: '', is: '=', value: isBelow ? 1 : 0 } as const;
  const isSaid = action.where.some(({ of }) => of === 'below');
  return {
    ...action,
    of: isBelow ? 'missing' : 'sum',
    where: isSaid ? action.where : [...action.where, below],
  };
};
/** Everybody a request is of who fits it, in its order, each with what they have. */
function rowsOf(
  action: ActionV1<'students'>,
  groups: readonly SchoolClass[],
  period: Period,
  { grades }: Known,
) {
  const { where, first } = action;
  return groups
    .flatMap((group): Somebody[] => {
      const students = grades[group.id]!;
      return students.map((student) => ({ group, student, students }));
    })
    .filter((one) => where.every((look) => holds(look, valueOf(one, look, period))))
    .flatMap((one) => {
      const value = valueOf(one, action, period);
      return value !== null && (where.length || isWorth(action, value)) ? [{ ...one, value }] : [];
    })
    .sort((a, b) => (first === 'most' ? b.value - a.value : a.value - b.value));
}
/** Of what changed, the period is two of them. */
const changesFirst = (one: MeasureV1, other: MeasureV1) =>
  Number(other.of === 'change') - Number(one.of === 'change');
export function studentsTold(asked: ActionV1<'students'>, known: Known): Told {
  const action = asCondition(asked);
  const { of, part, first, where, open } = action;
  const groups = groupsOf(action.classes, known);
  const looks = [action, ...where];
  const only = groups.length === 1 || known.inSight ? groups[0]! : null;
  const period = periodOf(action.when, looks, known, only !== null);
  if (!period) return askPeriod(action, known);
  check(looks, groups, period, known);
  const rows = rowsOf(action, groups, period, known);
  const nameIn = (called: string) => partName(called, groups, period);
  const cards = otherwise(action, period);
  const [timed] = looks.filter((look) => look.of !== 'absences').sort(changesFirst);
  const at = `${timed ? ` ${inPeriod(period, timed.of)}` : ''}, ${placeOf(groups)}`;
  // Who is close to the least is below it: once is enough.
  const isNear = where.some((look) => look.of === 'missing');
  const said = where.filter((look) => !isNear || look.of !== 'below');
  const conditions = together.format(
    said.map((look) => conditionOf({ ...look, part: nameIn(look.part) })),
  );
  if (!rows.length) return { line: `Ninguém ${conditions || 'para mostrar'}${at}.`, cards };

  const top = action.top || FEW;
  const isUndone = (one: Somebody) =>
    of === 'mark' && (valueOf(one, { of: 'undone', part }, period) ?? 0) > 0;
  const list = listed(
    rows.map(({ value, ...one }) => ({
      who: refOf(one.group, one.student) + (groups.length > 1 ? ` (${nameOf(one.group)})` : ''),
      text: value === 0 && isUndone(one) ? 'não fez' : told(of, value),
    })),
    top,
    where.length > 0,
  );
  const everyone = total(groups.map(({ id }) => known.grades[id]!.length));
  // Of an assessment, the year is the three of them together.
  const title = of === 'mark' && period === 'year' ? WORDS.sum[first] : WORDS[of][first];
  const head = where.length
    ? `${capital(conditions)}${at}: ${rows.length} de ${many(everyone, 'aluno')}. `
    : `${title}${ofPart(nameIn(part))}${at}: `;
  const isLit = groups.length === 1 && (open || (known.inSight && only === known.group));
  return {
    line: head + list,
    cards,
    found: rows
      .slice(0, where.length ? undefined : top)
      .map(({ student, value }) => ({ number: student.number, text: WORDS[of].text(value) })),
    ...(isLit && (open ? opening(only!) : { target: only! })),
  };
}

/** Each person who was named, with everybody the name may be of. */
export const peopleOf = (who: readonly string[], { group: near, grades }: Known) =>
  who.map((name) => {
    const found = [...name.matchAll(/(\w+):(\d+)/gu)].flatMap(([, label, number]) => {
      const group = [near, ...SCHOOL.classes].find((one) => one.label === label);
      const student = group && grades[group.id]!.find((one) => one.number === Number(number));
      return student ? [{ group, student }] : [];
    });
    if (!found.length) throw new Unanswered('Esse aluno não é de uma turma sua.');
    return { name, found };
  });
/** As many as are chosen from with a touch. */
const CHOICES = 8;
/** Which of them is meant, to be touched: the same request, of one alone. Of a name of too many, the class
 * is asked, and what is said next is of whoever is of it. */
export function askWho(
  { name, found }: ReturnType<typeof peopleOf>[number],
  action: ActionV1<'student'> | ActionV1<'grade'>,
): Told {
  if (found.length > CHOICES)
    return { line: `São ${found.length} alunos com esse nome. De qual turma?` };
  return {
    line: 'De quem você fala?',
    cards: found.map(({ group, student }) => {
      const one = `${group.label}:${student.number}`;
      return {
        label: `{${one}} (${nameOf(group)})`,
        action: JSON.parse(JSON.stringify(action).replaceAll(name, one)) as typeof action,
      };
    }),
  };
}

const gradeOf = (student: Student, { id, max }: Part): string => {
  const mark = markOf(student, id);
  if (mark === null) return 'sem nota';
  return mark === 'NF' ? 'não fez' : `${pointsText(mark)} de ${pointsText(max ?? 0)}`;
};
/** The grades of a student in one assessment, trimester by trimester. */
function markLine(student: Student, group: SchoolClass, part: string, period: Period): string {
  const marks = termsOf(group, period).flatMap((term) => {
    const own = partCalled(part, term);
    return own ? [`${gradeOf(student, own)} em ${own.name}, no ${term.name}`] : [];
  });
  if (!marks.length) throw new Unanswered(`Não achei “${part}” ${inPeriod(period)}.`);
  return marks.join('; ');
}
/** A trimester of a student, grade by grade. */
function termLine(student: Student, term: ClassTerm): string {
  const of = sumOf(student, [term]);
  if (!of) return `ainda sem nota no ${term.name}`;
  const grades = forAll(term)
    .filter(({ id }) => markOf(student, id) !== null)
    .map((part) => `${part.name} ${gradeOf(student, part)}`);
  const far = of.below ? `, a ${pointsText(of.missing)} do mínimo` : '';
  return `${pointsText(of.sum)} de ${pointsText(term.max)} no ${term.name}${far}. ${grades.join(', ')}`;
}
/** Each trimester of a student and the year. */
function yearLine(student: Student, terms: readonly ClassTerm[]): string {
  const { annualMaximumMilli, minimumApprovalMilli } = SCHOOL.points;
  const [all, now] = [sumOf(student, terms), sumOf(student, terms.slice(-1))];
  if (!all) return 'ainda sem nota';
  const sums = terms.flatMap((term) => {
    const { sum } = standingOf(student, term);
    return sum === null ? [] : [`${pointsText(sum)} no ${term.id}º`];
  });
  const far = now?.below ? `, a ${pointsText(now.missing)} do mínimo` : '';
  const missing = round(minimumApprovalMilli / 1000 - all.sum);
  const least = missing > 0 ? `, ${told('missing', missing)} para o mínimo` : '';
  return (
    `${together.format(sums)} trimestre${far}. ` +
    `No ano, ${pointsText(all.sum)} de ${pointsText(annualMaximumMilli / 1000)}${least}`
  );
}
const absentLine = ({ absences }: Student): string => {
  if (absences === null) return '';
  return absences ? ` ${many(absences, 'falta')} no mês.` : ' Nenhuma falta no mês.';
};
export function studentTold(action: ActionV1<'student'>, known: Known): Told {
  const { who, when, part, open } = action;
  const people = peopleOf(who, known);
  const doubt = people.find(({ found }) => found.length > 1);
  if (doubt) return askWho(doubt, action);
  const period = periodOf(when, [], known, true)!;
  const lineOf = ({ group, student }: (typeof people)[number]['found'][number]) => {
    const who = `${refOf(group, student)} (${nameOf(group)})`;
    if (part) return `${who}: ${markLine(student, group, part, period)}.`;
    const terms = termsOf(group, when || 'year');
    const line = terms.length === 1 ? termLine(student, terms[0]!) : yearLine(student, terms);
    return `${who}: ${line}.${absentLine(student)}`;
  };
  const [first] = people[0]!.found;
  return {
    line: people.map(({ found }) => lineOf(found[0]!)).join(' '),
    ...(open && opening(first!.group, first!.student.number)),
  };
}

/** What a class has of something: of the points the average, and of the rest how many. */
function classValue(group: SchoolClass, look: MeasureV1, period: Period, { grades }: Known) {
  const students = grades[group.id]!;
  const [own] = termsOf(group, period).flatMap((term) => partCalled(look.part, term) ?? []);
  if (look.of === 'mark') return own ? meanOf(students, own) : null;
  const values = students.flatMap(
    (student) => valueOf({ group, student, students }, look, period) ?? [],
  );
  if (look.of === 'undone') return values.filter(Boolean).length;
  if (!values.length) return null;
  const sum = total(values);
  return ['below', 'blank', 'absences'].includes(look.of) ? sum : sum / values.length;
}
function classText(of: MeasureV1['of'], value: number): string {
  if (of === 'below') return many(value, 'aluno');
  if (of === 'undone') return `${many(value, 'aluno')} sem fazer`;
  const text = WORDS[of].text(round(value));
  return of === 'sum' || of === 'mark' ? `média ${text}` : text;
}
/** What is still to be typed in a class or, with the trimester closed, was never. */
function blankLine(group: SchoolClass, period: Period, known: Known): string[] {
  const blank = classValue(group, { of: 'blank', part: '' }, period, known) ?? 0;
  const isOpen = termsOf(group, period).some((term) => takesGrades(term, group));
  if (isOpen) return [blank ? `Falta lançar ${many(blank, 'nota')}` : 'Nenhuma nota por lançar'];
  return blank ? [`${capital(many(blank, 'nota'))} em branco`] : [];
}
/** The whole of a class in a period: how many, how they are, what is still to be typed and the absences. */
export function classTold(group: SchoolClass, period: Period, known: Known): string {
  const students = known.grades[group.id]!;
  const terms = termsOf(group, period);
  const rows = students.flatMap((student) => {
    const of = sumOf(student, terms);
    return of ? [{ who: refOf(group, student), of }] : [];
  });
  const head = `${nameOf(group)} ${inPeriod(period)}: ${many(students.length, 'aluno')}`;
  if (!rows.length) return `${head}, ainda sem nota.`;
  const share = total(rows.map(({ of }) => of.share)) / rows.length;
  const below = rows
    .filter(({ of }) => of.below)
    .sort((a, b) => b.of.missing - a.of.missing)
    .map(({ who, of }) => `${who}, ${told('missing', of.missing)}`);
  const who = below.length && below.length <= FEW ? ` (${below.join('; ')})` : '';
  const absences = classValue(group, { of: 'absences', part: '' }, period, known);
  const lines = [
    `${head}, aproveitamento de ${Math.round(share)}%`,
    `${rows.length - below.length} com o mínimo ou mais e ${below.length} abaixo${who}`,
    ...blankLine(group, period, known),
    ...(absences === null ? [] : [`${capital(many(absences, 'falta'))} no mês`]),
  ];
  return `${lines.join('. ')}.`;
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
export function classesTold(asked: ActionV1<'classes'>, known: Known): Told {
  // The class with more to recover is the one with more students below.
  const action = asked.of === 'missing' ? { ...asked, of: 'below' as const } : asked;
  const { of, part, first, why, open } = action;
  const groups = groupsOf(action.classes, known);
  const isOne = groups.length === 1;
  const period = periodOf(action.when, [action], known, isOne || known.inSight);
  if (!period) return askPeriod(action, known);
  check([action], groups, period, known);
  const cards = otherwise(action, period);
  const rows = groups
    .flatMap((group) => {
      const value = classValue(group, action, period, known);
      return value === null
        ? []
        : [{ group, who: nameOf(group), text: classText(of, value), value }];
    })
    .sort((a, b) => (first === 'most' ? b.value - a.value : a.value - b.value));
  const [head] = rows;
  if (!head) return { line: `Ainda não há nota ${inPeriod(period)}, ${placeOf(groups)}.`, cards };
  const more = {
    cards,
    ...(open && opening(head.group)),
  };
  const reason = why ? whyOf(head.group, period, known) : '';
  const name = partName(part, groups, period);
  if (isOne) {
    // An assessment, or another measure by itself, and then the class.
    const own = ['mark', 'change', 'undone'].includes(of)
      ? `${capital(head.text)}${ofPart(name)} ${inPeriod(period, of)}. `
      : '';
    return { line: own + classTold(head.group, period, known) + reason, ...more };
  }
  const last = rows.length > FEW ? rows.at(-1)! : null;
  const end = last ? ` No fim, ${last.who}, ${last.text}.` : '';
  const title = capital(of === 'mark' ? `média${ofPart(name)}` : WORDS[of].noun);
  const at = of === 'absences' ? '' : ` ${inPeriod(period, of)}`;
  return {
    line: `${title}${at}, ${placeOf(groups)}: ${listed(rows, FEW, false)}${end}${reason}`,
    ...more,
  };
}

const WEEK = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
/** The lessons of a day, or the week with the next one. Without school the usual day is told too. */
export function lessonsTold({ day, class: name }: ActionV1<'lessons'>, known: Known): Told {
  if (!SCHOOL.lessons.length) throw new Unanswered('O seu horário ainda não chegou.');
  const only = name ? groupCalled(name, known) : null;
  const at = only ? ` no ${nameOf(only)}` : '';
  const isOf = (group: SchoolClass) => !only || only === group;
  const usual = (weekday: number) =>
    lessonsOn(weekday)
      .filter(({ group }) => isOf(group))
      .map(({ start, group }) => (only ? clock(start) : `${clock(start)} ${nameOf(group)}`));
  if (!day) {
    const next = comingLessons(known.now, 90).find(({ lesson }) => isOf(lesson.group));
    const each = WEEK.map((weekday, index) => ({ weekday, lessons: usual(index + 1) })).filter(
      ({ lessons }) => lessons.length > 0,
    );
    const first = next
      ? `Próxima aula: ${whenIs(next).toLowerCase()}, ${clock(next.lesson.start)}, ${nameOf(next.lesson.group)}.`
      : `Não há mais aula${at} marcada.`;
    const week = each.map(
      ({ weekday, lessons }) => `${weekday} ${only ? together.format(lessons) : lessons.length}`,
    );
    const all = total(each.map(({ lessons }) => lessons.length));
    return { line: `${first} Na semana normal, ${many(all, 'aula')}${at}: ${week.join(', ')}.` };
  }
  const { date } = SCHOOL.today;
  const away = (day - date.getDay() + 7) % 7;
  const that = new Date(date.getFullYear(), date.getMonth(), date.getDate() + away);
  const lessons = usual(day % 7);
  const has = lessons.length
    ? `você tem ${many(lessons.length, 'aula')}${at}: ${together.format(lessons)}`
    : `você não tem aula${at}`;
  const when = `${capital(DAY_NAMES[day % 7]!)}, ${longDay(that)}`;
  if (hasSchool(isoOf(that))) return { line: `${when}, ${has}.` };
  const why = SCHOOL.daysOff.get(isoOf(that));
  return {
    line: `${when}, não há aula${why ? ` (${why})` : ''}. No horário normal, ${has}.`,
  };
}
