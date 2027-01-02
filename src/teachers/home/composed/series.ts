import type { MeasureV1 } from '../../../../shared/teachers/assistant-v1';
import type { CountedV1, RowsV1 } from '../../../../shared/teachers/shown-v1';
import {
  clock,
  DAY_NAMES,
  hasSchool,
  isoOf,
  lessonsOn,
  markOf,
  pointsText,
  SCHOOL,
  typedText,
  type SchoolClass,
  type Student,
} from '../../school';
import {
  ALL,
  classValue,
  endOf,
  groupsOf,
  peopleOf,
  roomsOf,
  Unanswered,
  type Known,
} from '../answers';
import {
  begun,
  capital,
  conditionOf,
  holds,
  inPeriod,
  isEither,
  isEnding,
  isOfEnd,
  nameOf,
  ofPart,
  termsOf,
  together,
  valueOf,
  WORDS,
  type Period,
  type Somebody,
} from '../measures';
import {
  levelIn,
  meanOf,
  nameIn,
  passingShare,
  round,
  sumOf,
  total,
  type Level,
} from '../standing';
import { partCalled } from '../understand';

/*
 * What a page of Claude's is drawn from (BN-DEC-228): it says what to count, and here it is counted, with the same rules
 * as an answer of the robot. Each thing counted is some rows, of one set or, over the trimesters, of one for each of who
 * was asked for. What has no right answer is not counted, and it is told why.
 */
export type Who = { group: SchoolClass; student: Student };
/** What a number is of. */
export type Unit =
  | 'aluno'
  | 'turma'
  | 'trimestre'
  | 'faixa'
  | 'avaliação'
  | 'aula'
  | 'falta'
  | 'ponto'
  | 'nota'
  | 'dia'
  | 'semana'
  | 'hora'
  | '%';
export type Row = {
  /** "8A 4", "8A", "2", an assessment: two things counted with the same one go side by side. */
  id: string;
  /** In the page. */
  name: string;
  who?: Who;
  group?: SchoolClass;
  /** Nothing while there is no grade. */
  value: number | null;
  text: string;
  /** How long it is drawn, from 0 to 1. */
  share: number;
  level: Level;
  /** Beside its name: the class, the hour, what an assessment is worth. */
  beside: string;
};
export type SetOf = { id: string; name: string; who?: Who; group?: SchoolClass; rows: Row[] };
type Least = { share: number; text: string };
type Counted = {
  sets: readonly SetOf[];
  /** How many there are, also past the ones that are drawn, and of how many that were looked at. */
  many: number;
  all: number;
  /** Of every one of them, and not only of the ones that are drawn. */
  mean: number | null;
  /** Where the least is, when it is of points. */
  least: Least | null;
  /** The whole of a bar, as it is written; nothing when what is under zero is there too. */
  full: string | null;
  noun: string;
  /** The period it is of, in a few words too, and where it came from: of the month nothing is of a trimester. */
  period: Period | 'month' | null;
  during: string;
  source: string;
};
export type Series = Counted & {
  by: RowsV1;
  measure: MeasureV1;
  /** They are the ones that meet something. */
  isSome: boolean;
  unit: Unit;
  /** What its values are compared with in the request. */
  limits: CountedV1['where'];
  /** A number of it, as it is written. */
  textOf: (value: number) => string;
};

const mean = (values: readonly (number | null)[]) => {
  const known = values.filter((value) => value !== null);
  return known.length ? total(known) / known.length : null;
};
const SHARES = new Set<MeasureV1['of']>(['share', 'change']);
const POINTS = new Set<MeasureV1['of']>(['sum', 'mark', 'missing', 'final']);
const UNITS: Partial<Record<MeasureV1['of'], Unit>> = {
  absences: 'falta',
  undone: 'avaliação',
  blank: 'nota',
};
/** What the values of a measure are of: of a class, who did not do something is counted, and not what they did not. */
export function unitOf({ of }: MeasureV1, isOfClass: boolean): Unit {
  if (SHARES.has(of)) return '%';
  if (POINTS.has(of)) return 'ponto';
  return isOfClass && of === 'undone' ? 'aluno' : (UNITS[of] ?? 'aluno');
}
const textIn = ({ of }: MeasureV1) => {
  if (of === 'missing') return pointsText;
  return SHARES.has(of) || POINTS.has(of) ? WORDS[of].text : typedText;
};

const isTimeless = (measure: MeasureV1) =>
  measure.of === 'absences' || measure.of === 'size' || isOfEnd(measure);
/** What there is no right answer to: it would be said of something else. */
function refuse({ by, of, part, where, classes, who }: CountedV1): string | null {
  const looks = [{ of, part }, ...where];
  if (looks.some(isOfEnd) && !isEnding()) return 'o ano ainda não terminou';
  if (looks.some((look) => look.part && (isOfEnd(look) || ['missing', 'change'].includes(look.of))))
    return 'isso não existe de uma avaliação só';
  if (where.some((look) => look.part && look.of === 'share'))
    return 'em where, a nota de uma avaliação é mark';
  if (where.length && by !== 'students' && (by !== 'classes' || of !== 'size'))
    return 'where vale com by students ou, para contar por turma, com by classes e of size';
  if (by === 'terms' && isTimeless({ of, part })) return 'isso não é contado por trimestre';
  if (by === 'parts' && !['sum', 'mark', 'share'].includes(of)) return 'parts mostra só a nota';
  if (by === 'bands' && (part || !['sum', 'share'].includes(of))) return 'bands é só do todo';
  return !classes.length && !who.length && by === 'parts' && SCHOOL.classes.length > 12
    ? 'diga de que turmas ou de que alunos'
    : null;
}
/** A grade that is of no assessment is the sum of them, and the sum of one assessment is its grade. */
const asCounted = (measure: MeasureV1): MeasureV1['of'] => {
  if (measure.part) return measure.of === 'sum' ? 'mark' : measure.of;
  return measure.of === 'mark' ? 'sum' : measure.of;
};

/** The trimester or the year that it is of. */
function periodOf({ when, by, part }: CountedV1, known: Known): Period {
  if (when && when !== 'year' && !begun().some(({ id }) => String(id) === when))
    throw new Unanswered(`o ${when}º trimestre ainda não começou`);
  const period =
    when || (known.isYear ? 'year' : (String(known.termOf(known.group.id).id) as Period));
  if (part && period === 'year' && by !== 'parts')
    throw new Unanswered('uma avaliação é de um trimestre, e não do ano: diga qual');
  return period;
}
const somebody = ({ group, student }: Who, known: Known): Somebody => ({
  group,
  student,
  students: known.grades[group.id]!,
  end: () => endOf(group, student, known),
});
/** Each of who was said, alone: of a name of two there is nobody. */
const namedIn = (who: readonly string[], known: Known): Who[] =>
  who.length ? peopleOf(who, known).flatMap(({ found }) => (found.length === 1 ? found : [])) : [];
const everybodyIn = (groups: readonly SchoolClass[], { grades }: Known): Who[] =>
  groups.flatMap((group) => grades[group.id]!.map((student) => ({ group, student })));
/** In two subjects of the teacher they are one student. */
const once = (people: readonly Who[]) =>
  new Set(people.map(({ group, student }) => `${group.label} ${student.number}`)).size;
/** Some classes, as they are called: one with two subjects of the teacher is called by each. */
const classesOf = (people: readonly Who[]) => [...new Set(people.map(({ group }) => group))];

/** As each one is called in their class and among the others, and the class when there is more than one. */
function calledIn(people: readonly Who[], { grades }: Known) {
  const students = people.map(({ student }) => student);
  const isOfMany = classesOf(people).length > 1;
  return ({ group, student }: Who) => ({
    id: `${nameOf(group)} ${student.number}`,
    name: nameIn(student, [...grades[group.id]!, ...students]),
    beside: isOfMany ? nameOf(group) : '',
  });
}

/** What an assessment is worth in a class; nothing when the class has not it. */
const worthIn = (group: SchoolClass, { part }: MeasureV1, period: Period) =>
  termsOf(group, period).flatMap((term) => partCalled(part, term)?.max ?? [])[0];
/** What a student has of something; of one assessment, the share is of what it is worth. */
export function valueIn(one: Who, measure: MeasureV1, period: Period, known: Known): number | null {
  const of = somebody(one, known);
  if (measure.of !== 'share' || !measure.part) return valueOf(of, measure, period);
  const mark = valueOf(of, { of: 'mark', part: measure.part }, period);
  const worth = worthIn(one.group, measure, period);
  return mark === null || !worth ? null : (mark / worth) * 100;
}
/** What a class has of it: of the points the average, and of the rest how many. */
export function classIn(group: SchoolClass, measure: MeasureV1, period: Period, known: Known) {
  if (measure.of === 'size') return known.grades[group.id]!.length;
  if (measure.of !== 'share' || !measure.part) return classValue(group, measure, period, known);
  const mark = classValue(group, { of: 'mark', part: measure.part }, period, known);
  const worth = worthIn(group, measure, period);
  return mark === null || !worth ? null : (mark / worth) * 100;
}

/** What there is to get in a period, and the least of it. */
function wholeOf(group: SchoolClass, period: Period) {
  const terms = termsOf(group, period);
  const max = total(terms.map((term) => term.max));
  return {
    max,
    passing: terms[0] ? passingShare(terms[0]) / 100 : 0,
    // Of the year, the least is of the whole of it.
    min:
      period === 'year'
        ? SCHOOL.points.minimumApprovalMilli / 1000
        : total(terms.map((term) => term.min)),
  };
}
/** How a value is drawn, from 0 to 1: as much as there is to get or, of what is only counted, as the most of them. */
function scaleOf(measure: MeasureV1, values: readonly (number | null)[]) {
  const most = Math.max(1e-9, ...values.map((value) => Math.abs(value ?? 0)));
  return (group: SchoolClass, value: number, period: Period) => {
    if (measure.of === 'share') return value / 100;
    if (measure.of === 'mark') return value / (worthIn(group, measure, period) ?? most);
    if (measure.of === 'sum') return value / Math.max(wholeOf(group, period).max, 1e-9);
    if (measure.of === 'final') return value / (SCHOOL.points.annualMaximumMilli / 1000);
    return Math.abs(value) / most;
  };
}
/** Where whoever passes is, on that scale. */
function leastOf({ of, part }: MeasureV1, group: SchoolClass, period: Period): Least | null {
  const { max, min, passing } = wholeOf(group, period);
  if (of === 'share' || (of === 'mark' && part))
    return { share: passing, text: `${Math.round(passing * 100)}%` };
  return of === 'sum' && max && min <= max ? { share: min / max, text: pointsText(min) } : null;
}
const levelAt = (share: number, least: Least | null): Level => {
  if (!least) return 'none';
  return share < least.share - 1e-9 ? 'below' : 'passing';
};
/** Of the points, how somebody is for what was graded until now, as they are coloured everywhere. */
function levelOf({ group, student }: Who, { of }: MeasureV1, period: Period): Level {
  const sum = ['sum', 'missing', 'share'].includes(of)
    ? sumOf(student, termsOf(group, period), period)
    : null;
  if (!sum) return 'none';
  return sum.below ? 'below' : 'passing';
}
/** A class is as its average, whatever there still is to get. */
function classLevel(group: SchoolClass, { of }: MeasureV1, period: Period, known: Known): Level {
  if (of !== 'sum' && of !== 'share') return 'none';
  const share = classIn(group, { of: 'share', part: '' }, period, known);
  return share === null
    ? 'none'
    : levelAt(share / 100, leastOf({ of: 'share', part: '' }, group, period));
}

const placeOf = (groups: readonly SchoolClass[]) => {
  const all = [...new Set(groups.map(({ label }) => label))];
  return all.length > 3 ? `${all.length} turmas` : together.format(all);
};
/** What it is of, when, and of whom. */
function sourceOf(
  measure: MeasureV1,
  period: Period | null,
  groups: readonly SchoolClass[],
  noun = WORDS[measure.of].noun + ofPart(measure.part),
): Pick<Counted, 'noun' | 'period' | 'during' | 'source'> {
  const isAnytime = period === null || isTimeless(measure);
  const during = isAnytime ? '' : inPeriod(period, measure.of);
  const ownPeriod = isAnytime ? null : period;
  return {
    noun,
    period: measure.of === 'absences' ? 'month' : ownPeriod,
    during: during.replace(/^n?[ao] /u, ''),
    source: `${capital([noun, during].filter(Boolean).join(' '))}, ${placeOf(groups)}`,
  };
}
const inOrder = (first: CountedV1['first']) => {
  const way = first === 'most' ? -1 : 1;
  return (one: { value: number | null }, other: { value: number | null }) => {
    if (one.value === null || other.value === null)
      return Number(one.value === null) - Number(other.value === null);
    return way * (one.value - other.value);
  };
};
const cut = <One>(all: readonly One[], top: number) => (top ? all.slice(0, top) : all);

/** Whoever is asked for by what they only are or are not is shown by the points that it is of. */
function asMet(asked: CountedV1): CountedV1 {
  if (!isEither(asked)) return asked;
  const isMet = asked.first === 'most';
  const isSaid = asked.where.some(({ of }) => of === asked.of);
  const own = { of: asked.of, part: asked.part, is: '=', value: isMet ? 1 : 0 } as const;
  const points = isMet ? 'missing' : 'sum';
  return {
    ...asked,
    of: asked.of === 'below' ? points : 'final',
    part: '',
    first: 'most',
    where: isSaid ? asked.where : [...asked.where, own],
  };
}
const fitsIn = (people: readonly Who[], { where }: CountedV1, period: Period, known: Known) =>
  people.filter((one) =>
    where.every((look) => holds(look, valueOf(somebody(one, known), look, period))),
  );
function ofStudents(given: CountedV1, known: Known): Counted {
  const asked = asMet(given);
  const { of, part, where, top, first } = asked;
  const period = periodOf(asked, known);
  const named = namedIn(asked.who, known);
  const groups = groupsOf(asked.classes, known);
  // The absences are of the student, and not of a subject.
  const isOfRooms = [asked, ...where].every((look) => look.of === 'absences');
  const rooms = isOfRooms ? roomsOf(groups) : groups;
  const everybody = named.length ? named : everybodyIn(rooms, known);
  const fits = fitsIn(everybody, asked, period, known)
    .map((one) => ({ ...one, value: valueIn(one, asked, period, known) }))
    .filter(({ value }) => value !== null || named.length > 0);
  fits.sort(inOrder(first));
  const shown = cut(fits, top);
  const called = calledIn(shown, known);
  const scale = scaleOf(
    asked,
    fits.map(({ value }) => value),
  );
  const classes = classesOf(everybody);
  const least = classes[0] ? leastOf(asked, classes[0], period) : null;
  const textOf = (one: Who, value: number | null) => {
    if (value === null) return of === 'absences' ? '–' : 'sem nota';
    const own =
      of === 'mark'
        ? termsOf(one.group, period).flatMap((term) => partCalled(part, term) ?? [])
        : [];
    return own[0] && markOf(one.student, own[0].id) === 'NF'
      ? 'não fez'
      : textIn(asked)(round(value));
  };
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: shown.map((one) => {
          const share = one.value === null ? 0 : scale(one.group, one.value, period);
          return {
            ...called(one),
            who: { group: one.group, student: one.student },
            group: one.group,
            value: one.value,
            text: textOf(one, one.value),
            share,
            level: part && one.value !== null ? levelAt(share, least) : levelOf(one, asked, period),
          };
        }),
      },
    ],
    // Of a list in its order, they are the ones in it.
    many: once(where.length ? fits : shown),
    all: once(everybody),
    mean: mean(fits.map(({ value }) => value)),
    least,
    full: of === 'change' ? null : fullText(asked, classes[0], period, fits),
    ...sourceOf(asked, period, classes),
  };
}
/** The whole of what it is drawn on, as it is written. */
function fullText(
  measure: MeasureV1,
  group: SchoolClass | undefined,
  period: Period,
  rows: readonly { value: number | null }[],
): string {
  const text = textIn(measure);
  if (measure.of === 'share') return '100%';
  if (group && measure.of === 'sum') return text(wholeOf(group, period).max);
  if (group && measure.of === 'mark') return text(worthIn(group, measure, period) ?? 0);
  return text(Math.max(0, ...rows.map(({ value }) => value ?? 0)));
}

const SOME: Partial<Record<MeasureV1['of'], string>> = { undone: 'alunos sem fazer' };
function ofClasses(asked: CountedV1, known: Known): Counted {
  const { of, part, where } = asked;
  const period = periodOf(asked, known);
  const asOne = groupsOf(asked.classes.length ? asked.classes : [ALL], known);
  const groups = of === 'absences' || of === 'size' ? roomsOf(asOne) : asOne;
  const found = groups
    .map((group) => ({
      group,
      value: where.length
        ? fitsIn(everybodyIn([group], known), asked, period, known).length
        : classIn(group, asked, period, known),
    }))
    .filter(({ value }) => value !== null)
    .sort(inOrder(asked.first));
  const values = found.map(({ value }) => value);
  // So many of a class is of how many they are.
  const isOfSome = isEither(asked) || of === 'undone' || where.length > 0;
  const sizeOf = ({ id }: SchoolClass) => known.grades[id]!.length;
  const whoMeet = `alunos ${together.format(where.map(conditionOf))}`;
  // Who meets something does so in a period, and how many they are is of none.
  const meant = where[0] ?? asked;
  const scale = scaleOf(asked, values);
  const least = groups[0] ? leastOf(asked, groups[0], period) : null;
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: cut(found, asked.top).map(({ group, value }) => {
          const share = isOfSome ? value! / sizeOf(group) : scale(group, value!, period);
          return {
            id: nameOf(group),
            name: nameOf(group),
            group,
            value,
            text: textIn(asked)(round(value!)),
            share,
            level: part ? levelAt(share, least) : classLevel(group, asked, period, known),
            beside: isOfSome ? `de ${sizeOf(group)}` : '',
          };
        }),
      },
    ],
    many: cut(found, asked.top).length,
    all: groups.length,
    mean: mean(values),
    least,
    full: of === 'change' ? null : fullText(asked, groups[0], period, found),
    ...sourceOf(meant, period, groups, where.length ? whoMeet : SOME[of]),
  };
}
/** Each of who was said or, without them, each class. */
function setsOf(
  asked: CountedV1,
  known: Known,
): readonly (Omit<SetOf, 'rows'> & { group: SchoolClass })[] {
  const named = namedIn(asked.who, known);
  const called = calledIn(named, known);
  return named.length
    ? named.map((who) => ({ id: called(who).id, name: called(who).name, who, group: who.group }))
    : groupsOf(asked.classes, known)
        .slice(0, 12)
        .map((group) => ({ id: nameOf(group), name: nameOf(group), group }));
}
/** From one trimester to the next, each one of what it is worth. */
function ofTerms(asked: CountedV1, known: Known): Counted {
  const terms = begun();
  const sets = setsOf(asked, known);
  const valueAt = ({ who, group }: (typeof sets)[number], period: Period) =>
    who ? valueIn(who, asked, period, known) : classIn(group, asked, period, known);
  const values = sets.map((set) => terms.map(({ id }) => valueAt(set, String(id) as Period)));
  const scale = scaleOf(asked, values.flat());
  const last = String(terms.at(-1)!.id) as Period;
  const least = leastOf({ of: 'share', part: asked.part }, sets[0]!.group, last);
  const isOfPoints = ['sum', 'share', 'mark'].includes(asked.of);
  return {
    sets: sets.map((set, index) => ({
      ...set,
      rows: terms.map((term, at) => {
        const value = values[index]![at]!;
        const period = String(term.id) as Period;
        const own = set.who
          ? levelOf(set.who, asked, period)
          : classLevel(set.group, asked, period, known);
        const share = value === null ? 0 : scale(set.group, value, period);
        const level = asked.part && isOfPoints ? levelAt(share, least) : own;
        return {
          id: String(term.id),
          name: `${term.id}º tri`,
          value,
          text: value === null ? '–' : textIn(asked)(round(value)),
          share,
          level: value === null ? 'none' : level,
          beside: '',
        };
      }),
    })),
    many: terms.length,
    all: terms.length,
    mean: mean(values.flat()),
    least: isOfPoints ? least : null,
    full: null,
    ...sourceOf(
      asked,
      null,
      sets.map(({ group }) => group),
    ),
    during: 'por trimestre',
  };
}
/** Assessment by assessment: the grades of each who was said or, without them, the average of each class. */
function ofParts(asked: CountedV1, known: Known): Counted {
  const period = periodOf(asked, known);
  const given = setsOf(asked, known);
  const sets = given.map((set) => {
    const { who, group } = set;
    const students = known.grades[group.id]!;
    const rows = termsOf(group, period).flatMap((term) =>
      term.parts.flatMap((part): Row[] => {
        const mark = who ? markOf(who.student, part.id) : meanOf(students, part);
        if (!part.max || (!who && mark === null)) return [];
        const value = mark === 'NF' ? 0 : mark;
        const written = value === null ? '–' : pointsText(value);
        return [
          {
            // The same one in two classes goes by its name.
            id: `${term.id} ${part.name}`,
            name: period === 'year' ? `${part.name} (${term.id}º)` : part.name,
            value,
            text: mark === 'NF' ? 'não fez' : written,
            share: value === null ? 0 : value / part.max,
            level: levelIn(mark, part, term),
            beside: `de ${pointsText(part.max)}`,
          },
        ];
      }),
    );
    const byShare = inOrder(asked.first);
    if (asked.isSorted)
      rows.sort((one, other) =>
        byShare(
          { value: one.value === null ? null : one.share },
          { value: other.value === null ? null : other.share },
        ),
      );
    return { ...set, rows };
  });
  const all = new Set(sets.flatMap(({ rows }) => rows.map(({ id }) => id))).size;
  return {
    sets,
    many: all,
    all,
    mean: null,
    least: given[0] ? leastOf({ of: 'share', part: '' }, given[0].group, period) : null,
    full: null,
    ...sourceOf(
      { of: 'sum', part: '' },
      period,
      given.map(({ group }) => group),
      given[0]?.who ? 'nota de cada avaliação' : 'média em cada avaliação',
    ),
  };
}
const BANDS = 10;
/** How many are in each tenth of the points graded until now. */
function ofBands(asked: CountedV1, known: Known): Counted {
  const period = periodOf(asked, known);
  const groups = groupsOf(asked.classes, known);
  const share = { of: 'share', part: '' } as const;
  const everybody = everybodyIn(groups, known);
  const shares = everybody.flatMap((one) => valueIn(one, share, period, known) ?? []);
  const least = leastOf(share, groups[0]!, period)!;
  const many = Array.from(
    { length: BANDS },
    (_, at) => shares.filter((one) => Math.min(BANDS - 1, Math.floor(one / BANDS)) === at).length,
  );
  const most = Math.max(1, ...many);
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: many.map((value, at) => ({
          id: String(at * BANDS),
          name: `${at * BANDS}%`,
          value,
          text: value ? String(value) : '',
          share: value / most,
          level: levelAt(((at + 1) * BANDS - 0.5) / 100, least),
          beside: '',
        })),
      },
    ],
    many: shares.length,
    all: everybody.length,
    mean: mean(shares),
    least: null,
    full: null,
    ...sourceOf(share, period, groups, 'alunos em cada faixa de aproveitamento'),
  };
}
const DAYS = 7;
/** The lessons of a day, from today on: when each one is or, with a measure, how its class is. */
function ofLessons(asked: CountedV1, known: Known): Counted {
  const { day, classes, of } = asked;
  const { date, weekday } = SCHOOL.today;
  const today = weekday || DAYS;
  const away = day ? (day - today + DAYS) % DAYS : 0;
  const at = new Date(date.getFullYear(), date.getMonth(), date.getDate() + away);
  const own = classes.length ? new Set(groupsOf(classes, known)) : null;
  const named = DAY_NAMES[at.getDay()]!;
  const period = periodOf(asked, known);
  const isOfHour = of === 'size';
  const lessons = (hasSchool(isoOf(at)) ? lessonsOn(isoOf(at)) : [])
    .filter(({ group }) => own?.has(group) ?? true)
    .map((lesson) => ({ ...lesson, value: classIn(lesson.group, asked, period, known) }));
  if (asked.isSorted && !isOfHour) lessons.sort(inOrder(asked.first));
  const groups = lessons.map(({ group }) => group);
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: lessons.map(({ id, group, start, end, value }) => ({
          id,
          name: nameOf(group),
          group,
          value: isOfHour ? start : value,
          text: isOfHour ? clock(start) : lessonText(asked, value),
          share: away || known.now < start ? 0 : Math.min(1, (known.now - start) / (end - start)),
          level: classLevel(group, asked, period, known),
          beside: group.room ? `Sala ${group.room}` : '',
        })),
      },
    ],
    many: lessons.length,
    all: lessons.length,
    mean: isOfHour ? null : mean(lessons.map(({ value }) => value)),
    least: null,
    full: null,
    ...(isOfHour
      ? { noun: 'horário', period: null, during: named, source: `Horário de aulas, ${named}` }
      : sourceOf(asked, period, groups, SOME[of])),
  };
}
const lessonText = (measure: MeasureV1, value: number | null) =>
  value === null ? '–' : textIn(measure)(round(value));
const COUNTED: Record<RowsV1, (asked: CountedV1, known: Known) => Counted> = {
  students: ofStudents,
  classes: ofClasses,
  terms: ofTerms,
  parts: ofParts,
  bands: ofBands,
  lessons: ofLessons,
};
/** What the rows of each are. */
export const ROWS_OF: Record<RowsV1, Unit> = {
  students: 'aluno',
  classes: 'turma',
  terms: 'trimestre',
  parts: 'avaliação',
  bands: 'aluno',
  lessons: 'aula',
};
function valuesOf({ by, of, part }: CountedV1, isOfClass: boolean): Unit {
  if (by === 'bands') return 'aluno';
  if (by === 'parts') return 'ponto';
  return by === 'lessons' && of === 'size' ? 'hora' : unitOf({ of, part }, isOfClass);
}
/** Counts it now. What cannot be counted is told why (`Unanswered`). */
export function seriesOf(given: CountedV1, known: Known): Series {
  const asked = {
    ...given,
    of: asCounted(given),
    where: given.where.map((look) => ({ ...look, of: asCounted(look) })),
  };
  const why = refuse(asked);
  if (why) throw new Unanswered(why);
  const counted = COUNTED[asked.by](asked, known);
  if (!counted.sets.some(({ rows }) => rows.length)) throw new Unanswered('não há ninguém nisso');
  const measure = asked.by === 'students' ? asMet(asked) : asked;
  const isOfClass = asked.by !== 'students' && !asked.who.length;
  return {
    ...counted,
    by: asked.by,
    measure: { of: measure.of, part: measure.part },
    isSome: measure.where.length > 0,
    unit: valuesOf({ ...asked, ...measure }, isOfClass),
    limits: asked.where,
    textOf: asked.by === 'bands' ? (value) => `${Math.round(value)}%` : textIn(measure),
  };
}
export const rowsIn = ({ sets }: Pick<Series, 'sets'>) => sets.flatMap(({ rows }) => rows);
