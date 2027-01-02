import type { ActionV1, MeasureV1 } from '../../../../shared/teachers/assistant-v1';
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
  studentsTold,
  Unanswered,
  type Known,
} from '../answers';
import {
  begun,
  capital,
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
 * What a page of Claude's is drawn from (BN-DEC-227): it says what to count, and here it is counted, with the same rules
 * as an answer of the robot. Each thing counted is some rows, of one set or, over the trimesters, of one for each of who
 * was asked for.
 */
export type Who = { group: SchoolClass; student: Student };
export type Row = {
  /** "8A 4", "8A", "2", the id of an assessment: two things counted with the same one go side by side. */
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
export type SetOf = { id: string; name: string; who?: Who; rows: Row[] };
export type Series = {
  by: RowsV1;
  measure: MeasureV1;
  sets: readonly SetOf[];
  /** How many there are, also past the ones that are drawn, and of how many that were looked at. */
  many: number;
  all: number;
  /** They are the ones that meet something. */
  isSome: boolean;
  /** Where the least is, from 0 to 1, when it is of points. */
  least: number | null;
  mean: number | null;
  /** What a whole bar is worth. */
  full: number;
  /** A number of it, as it is written. */
  textOf: (value: number) => string;
  /** What it is of, and where it came from. */
  noun: string;
  source: string;
  /** The same as the robot would be asked for, for the page of an answer. */
  action: ActionV1<'students'> | ActionV1<'classes'> | null;
};

const COUNTS = new Set<MeasureV1['of']>(['absences', 'undone', 'blank', 'size']);
const mean = (values: readonly number[]) => (values.length ? total(values) / values.length : null);
const PLAIN: Partial<Record<MeasureV1['of'], (value: number) => string>> = {
  missing: pointsText,
  below: String,
  absences: String,
  undone: String,
  blank: String,
};
const textOf = ({ of }: MeasureV1) => PLAIN[of] ?? WORDS[of].text;
/** The trimester or the year that it is of. */
const periodOf = ({ when }: CountedV1, known: Known): Period => {
  if (when && when !== 'year' && !begun().some(({ id }) => String(id) === when))
    throw new Unanswered(`O ${when}º trimestre ainda não começou.`);
  return when || (known.isYear ? 'year' : (String(known.termOf(known.group.id).id) as Period));
};
const somebody = ({ group, student }: Who, known: Known): Somebody => ({
  group,
  student,
  students: known.grades[group.id]!,
  end: () => endOf(group, student, known),
});
/** Each of who was said, alone: of a name of two there is nobody. */
const namedIn = (who: readonly string[], known: Known): Who[] =>
  who.length ? peopleOf(who, known).flatMap(({ found }) => (found.length === 1 ? found : [])) : [];

/** As each one is called in their class and among the others, and the class when there is more than one. */
function calledIn(people: readonly Who[], { grades }: Known) {
  const students = people.map(({ student }) => student);
  const isOfMany = new Set(people.map(({ group }) => group.label)).size > 1;
  return ({ group, student }: Who) => ({
    id: `${group.label} ${student.number}`,
    name: nameIn(student, [...grades[group.id]!, ...students]),
    beside: isOfMany ? group.label : '',
  });
}
/** Of the points a student has until now, as they are coloured everywhere. */
function levelOf({ group, student }: Who, { of }: MeasureV1, period: Period): Level {
  if (!['sum', 'missing', 'share', 'below'].includes(of)) return 'none';
  const sum = sumOf(student, termsOf(group, period), period);
  if (!sum) return 'none';
  return sum.below ? 'below' : 'passing';
}
/** What a whole bar is: what there is to get, where there is so much, or the most of them. */
function fullOf(
  measure: MeasureV1,
  groups: readonly SchoolClass[],
  period: Period,
  values: readonly number[],
): number {
  const most = Math.max(...values.map(Math.abs), 0) || 1;
  const { of, part } = measure;
  if (of === 'share') return 100;
  if (isEither(measure) || COUNTS.has(of) || of === 'missing' || of === 'change') return most;
  const worth = groups.map((group) => {
    const terms = termsOf(group, period);
    if (of === 'mark' && part) {
      const own = terms.map((term) => partCalled(part, term)?.max ?? 0);
      return Math.max(0, ...own);
    }
    return total(terms.map(({ max }) => max));
  });
  return Math.max(most, ...worth);
}
/** Of the points, where whoever passes is. */
function leastOf({ of }: MeasureV1, groups: readonly SchoolClass[], period: Period, full: number) {
  const [group] = groups;
  if (!group || !['sum', 'share', 'mark'].includes(of)) return null;
  const terms = termsOf(group, period);
  const [min, max] = [total(terms.map((one) => one.min)), total(terms.map((one) => one.max))];
  const share = passingShare({ min, max }) / 100;
  if (of !== 'sum') return share;
  // Of the year, the least is of the whole of it.
  const least = period === 'year' ? SCHOOL.points.minimumApprovalMilli / 1000 : min;
  return least <= full ? least / full : null;
}
const placeOf = (groups: readonly SchoolClass[]) => {
  const all = [...new Set(groups.map(({ label }) => label))];
  return all.length > 3 ? `${all.length} turmas` : together.format(all);
};
const isTimeless = (measure: MeasureV1) =>
  measure.of === 'absences' || measure.of === 'size' || isOfEnd(measure);
/** "Soma no 2º trimestre, 8A". */
const sourceOf = (
  { of, part }: MeasureV1,
  period: Period | null,
  groups: readonly SchoolClass[],
) => {
  const during = period === null || isTimeless({ of, part }) ? '' : ` ${inPeriod(period, of)}`;
  return `${capital(WORDS[of].noun)}${ofPart(part)}${during}, ${placeOf(groups)}`;
};

/** What an assessment is worth in a class; nothing when the class has not it. */
const worthIn = (group: SchoolClass, { part }: MeasureV1, period: Period) =>
  termsOf(group, period).flatMap((term) => partCalled(part, term)?.max ?? [])[0];
/** Of one assessment the points are its grade, and the share is of what it is worth; of the rest that is only of the whole
 * trimester there is nothing. */
function asPart<Look extends MeasureV1>(look: Look): Look | null {
  if (!look.part) return look;
  if (look.of === 'sum' || look.of === 'share') return { ...look, of: 'mark' };
  return ['missing', 'change', 'final'].includes(look.of) ? null : look;
}
const isShareOfPart = ({ of, part }: MeasureV1) => of === 'share' && part !== '';

type Counted = Omit<Series, 'by' | 'measure' | 'noun' | 'textOf' | 'isSome' | 'many'> & {
  many?: number;
};
/** As many as are drawn of whoever meets something. */
const EVERYBODY = 500;
function ofStudents(asked: CountedV1, known: Known): Counted {
  const period = periodOf(asked, known);
  const isShare = isShareOfPart(asked);
  const { of, part, first, where } = isShare ? { ...asked, of: 'mark' as const } : asked;
  const valueIn = ({ group, value }: { group: SchoolClass; value: number | null }) => {
    const worth = isShare ? worthIn(group, asked, period) : 100;
    return value === null || !worth ? null : (value / worth) * 100;
  };
  const named = namedIn(asked.who, known);
  const action: ActionV1<'students'> = {
    do: 'students',
    classes: asked.classes.length ? [...asked.classes] : [],
    when: period,
    of,
    part,
    first,
    top: EVERYBODY,
    where: [...where],
    open: false,
  };
  const told = named.length ? null : studentsTold(action, { ...known, isDrawn: true }).draws;
  const counted = told?.kind === 'students' ? told.counted.seen : [];
  const fits = counted.filter((one) => one.fits);
  const rows = named.length
    ? named.map((one) => ({
        ...one,
        value: valueIn({ ...one, value: valueOf(somebody(one, known), { of, part }, period) }),
      }))
    : fits.map((one) => ({ ...one, value: valueIn(one) }));
  // What it is worth is not the same in every class.
  if (isShare && !named.length)
    rows.sort((a, b) => (first === 'most' ? -1 : 1) * ((a.value ?? 0) - (b.value ?? 0)));
  rows.splice(asked.top || EVERYBODY);
  const groups = [...new Set((named.length ? named : counted).map(({ group }) => group))];
  const everybody = groups.length ? groups : groupsOf(asked.classes, known);
  const values = rows.flatMap(({ value }) => value ?? []);
  const full = fullOf(asked, everybody, period, values);
  const called = calledIn(rows, known);
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: rows.map((one) => ({
          ...called(one),
          who: { group: one.group, student: one.student },
          group: one.group,
          value: one.value,
          text: one.value === null ? 'sem nota' : textOf(asked)(round(one.value)),
          share: one.value === null ? 0 : Math.abs(one.value) / full,
          level: levelOf(one, asked, period),
        })),
      },
    ],
    many: where.length ? fits.length : rows.length,
    all: counted.length || total(roomsOf(everybody).map(({ id }) => known.grades[id]!.length)),
    least: leastOf(asked, everybody, period, full),
    mean: mean(values),
    full,
    source: sourceOf(asked, period, everybody),
    action: named.length ? null : { ...action, top: asked.top },
  };
}

/** What a class has of something: of the points the average, and of the rest how many. */
const ofClass = (group: SchoolClass, asked: CountedV1, period: Period, known: Known) => {
  if (asked.of === 'size') return known.grades[group.id]!.length;
  if (!isShareOfPart(asked)) return classValue(group, asked, period, known);
  const mark = classValue(group, { of: 'mark', part: asked.part }, period, known);
  const worth = worthIn(group, asked, period);
  return mark === null || !worth ? null : (mark / worth) * 100;
};
function ofClasses(asked: CountedV1, known: Known): Counted {
  const period = periodOf(asked, known);
  const isOfRooms = asked.of === 'absences' || asked.of === 'size';
  const asOne = groupsOf(asked.classes.length ? asked.classes : [ALL], known);
  const way = asked.first === 'most' ? -1 : 1;
  const rows = (isOfRooms ? roomsOf(asOne) : asOne)
    .flatMap((group) => {
      const value = ofClass(group, asked, period, known);
      return value === null ? [] : [{ group, value }];
    })
    .sort((one, other) => way * (one.value - other.value))
    .slice(0, asked.top || EVERYBODY);
  const groups = rows.map(({ group }) => group);
  const values = rows.map(({ value }) => value);
  // So many of a class is of how many they are.
  const sizes = groups.map(({ id }) => known.grades[id]!.length);
  const isOfSome = isEither(asked) || asked.of === 'undone';
  const full = isOfSome ? Math.max(1, ...sizes) : fullOf(asked, groups, period, values);
  const least = leastOf(asked, groups, period, full);
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: rows.map(({ group, value }, at) => {
          const share = Math.abs(value) / (isOfSome ? sizes[at]! : full);
          const isLow = least !== null && share < least;
          return {
            id: nameOf(group),
            name: nameOf(group),
            group,
            value,
            text: textOf(asked)(round(value)),
            share,
            level: least === null ? 'none' : isLow ? 'below' : 'passing',
            beside: isOfSome ? `de ${sizes[at]}` : '',
          };
        }),
      },
    ],
    all: groups.length,
    least,
    mean: mean(values),
    full,
    source: sourceOf(asked, period, groups),
    action: {
      do: 'classes',
      classes: groups.map(nameOf),
      when: period,
      of: asked.of,
      part: asked.part,
      first: asked.first,
      why: false,
      open: false,
    },
  };
}
/** From one trimester to the next: of each who was said or, without them, of each class. */
function ofTerms(asked: CountedV1, known: Known): Counted {
  const terms = begun();
  const named = namedIn(asked.who, known);
  const groups = named.length
    ? named.map(({ group }) => group)
    : groupsOf(asked.classes, known).slice(0, 12);
  const called = calledIn(named, known);
  const valuesOf = terms.map(({ id }) => {
    const when = String(id) as Period;
    if (named.length) return named.map((one) => valueOf(somebody(one, known), asked, when));
    return groups.map((group) => ofClass(group, asked, when, known));
  });
  const values = valuesOf.flat().filter((value) => value !== null);
  const fulls = terms.map(({ id }) => fullOf(asked, groups, String(id) as Period, values));
  const full = Math.max(...fulls);
  const least = leastOf(asked, groups, String(terms.at(-1)!.id) as Period, full);
  return {
    sets: groups.map((group, index) => {
      const who = named[index];
      return {
        id: who ? called(who).id : nameOf(group),
        name: who ? called(who).name : nameOf(group),
        who,
        rows: terms.map((term, at) => {
          const value = valuesOf[at]![index]!;
          const share = value === null ? 0 : Math.abs(value) / full;
          const level = least === null || value === null ? 'none' : 'passing';
          return {
            id: String(term.id),
            name: `${term.id}º tri`,
            value,
            text: value === null ? '–' : textOf(asked)(round(value)),
            share,
            level: level === 'passing' && share < least! ? 'below' : level,
            beside: '',
          };
        }),
      };
    }),
    all: terms.length,
    least,
    mean: mean(values),
    full,
    source: sourceOf(asked, null, groups) + ', por trimestre',
    action: null,
  };
}
/** Assessment by assessment: the grades of each who was said or, without them, the average of each class. */
function ofParts(asked: CountedV1, known: Known): Counted {
  const period = periodOf(asked, known);
  const named = namedIn(asked.who, known);
  const groups = named.length
    ? named.map(({ group }) => group)
    : groupsOf(asked.classes, known).slice(0, 12);
  const called = calledIn(named, known);
  const sets = groups.map((group, index) => {
    const who = named[index];
    const students = known.grades[group.id]!;
    return {
      id: who ? called(who).id : nameOf(group),
      name: who ? called(who).name : nameOf(group),
      who,
      rows: termsOf(group, period).flatMap((term) =>
        term.parts.flatMap((part): Row[] => {
          const mark = who ? markOf(who.student, part.id) : meanOf(students, part);
          if (!part.max || (!who && mark === null)) return [];
          const value = mark === 'NF' ? 0 : mark;
          return [
            {
              // The same one in two classes goes by its name.
              id: `${term.id} ${part.name}`,
              name: period === 'year' ? `${part.name} (${term.id}º)` : part.name,
              value,
              text: mark === 'NF' ? 'não fez' : value === null ? '–' : pointsText(value),
              share: value === null ? 0 : value / part.max,
              level: levelIn(mark, part, term),
              beside: `de ${pointsText(part.max)}`,
            },
          ];
        }),
      ),
    };
  });
  const byShare = (one: Row, other: Row) => {
    if (one.value === null || other.value === null)
      return Number(one.value === null) - Number(other.value === null);
    return (asked.first === 'most' ? -1 : 1) * (one.share - other.share);
  };
  if (asked.isSorted) for (const { rows } of sets) rows.sort(byShare);
  const [first] = groups;
  const [term] = first ? termsOf(first, period) : [];
  return {
    sets,
    all: Math.max(0, ...sets.map(({ rows }) => rows.length)),
    least: term ? passingShare(term) / 100 : null,
    mean: null,
    full: 1,
    source: `Nota de cada avaliação ${inPeriod(period)}, ${placeOf(groups)}`,
    action: null,
  };
}
const BANDS = 10;
/** How many are in each tenth of the points graded until now. */
function ofBands(asked: CountedV1, known: Known): Counted {
  const period = periodOf(asked, known);
  const groups = groupsOf(asked.classes, known);
  const everybody = groups.flatMap((group) =>
    known.grades[group.id]!.flatMap(
      (student) => sumOf(student, termsOf(group, period), period)?.share ?? [],
    ),
  );
  const [term] = termsOf(groups[0]!, period);
  const least = term ? passingShare(term) : 0;
  const many = Array.from(
    { length: BANDS },
    (_, at) =>
      everybody.filter((share) => Math.min(BANDS - 1, Math.floor(share / BANDS)) === at).length,
  );
  const full = Math.max(1, ...many);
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
          share: value / full,
          level: (at + 1) * BANDS <= least ? 'below' : 'passing',
          beside: '',
        })),
      },
    ],
    all: everybody.length,
    least: null,
    mean: mean(everybody),
    full,
    source: `Quantos alunos em cada faixa de aproveitamento ${inPeriod(period)}, ${placeOf(groups)}`,
    action: null,
  };
}
const DAYS = 7;
/** The lessons of a day, from today on. */
function ofLessons(asked: CountedV1, known: Known): Counted {
  const { day, classes, of } = asked;
  const { date, weekday } = SCHOOL.today;
  const today = weekday || DAYS;
  const away = day ? (day - today + DAYS) % DAYS : 0;
  const at = new Date(date.getFullYear(), date.getMonth(), date.getDate() + away);
  const own = classes.length ? new Set(groupsOf(classes, known)) : null;
  const lessons = (hasSchool(isoOf(at)) ? lessonsOn(isoOf(at)) : []).filter(
    ({ group }) => own?.has(group) ?? true,
  );
  const named = DAY_NAMES[at.getDay()]!;
  const period = periodOf(asked, known);
  const isOfHour = of === 'size';
  const inOrder = lessons.map((lesson) => ({
    ...lesson,
    value: ofClass(lesson.group, asked, period, known),
  }));
  if (asked.isSorted && !isOfHour)
    inOrder.sort((a, b) => (asked.first === 'most' ? -1 : 1) * ((a.value ?? 0) - (b.value ?? 0)));
  return {
    sets: [
      {
        id: '',
        name: '',
        rows: inOrder.map(({ id, group, start, end, value }) => ({
          id,
          name: nameOf(group),
          group,
          value,
          text: isOfHour || value === null ? clock(start) : textOf(asked)(round(value)),
          share: away || known.now < start ? 0 : Math.min(1, (known.now - start) / (end - start)),
          level: 'none',
          beside: group.room ? `Sala ${group.room}` : '',
        })),
      },
    ],
    all: lessons.length,
    least: null,
    mean: null,
    full: 1,
    source: isOfHour
      ? `Horário de aulas, ${named}`
      : sourceOf(
          asked,
          period,
          lessons.map(({ group }) => group),
        ),
    action: null,
  };
}
const COUNTED: Record<RowsV1, (asked: CountedV1, known: Known) => Counted> = {
  students: ofStudents,
  classes: ofClasses,
  terms: ofTerms,
  parts: ofParts,
  bands: ofBands,
  lessons: ofLessons,
};
const NOUNS: Partial<Record<RowsV1, string>> = {
  parts: 'nota',
  bands: 'alunos',
};
/** Counts it now; null when there is nothing of it, or it is of a class the teacher has not. */
export function seriesOf(asked: CountedV1, known: Known): Series | null {
  if (isOfEnd(asked) && !isEnding()) return null;
  const where = asked.where.map(asPart);
  // Of an assessment, or of how its points are shared, there is no such thing.
  if (!asPart(asked) || where.includes(null) || asked.where.some(isShareOfPart)) return null;
  try {
    const counted = COUNTED[asked.by](
      {
        ...asked,
        of: asked.of === 'sum' && asked.part ? 'mark' : asked.of,
        where: where.filter((one) => one !== null),
      },
      known,
    );
    return {
      many: rowsIn(counted).length,
      ...counted,
      by: asked.by,
      isSome: asked.where.length > 0,
      measure: { of: asked.of, part: asked.part },
      noun:
        asked.by === 'lessons' && asked.of === 'size'
          ? 'horário'
          : (NOUNS[asked.by] ?? WORDS[asked.of].noun + ofPart(asked.part)),
      textOf: asked.by === 'bands' ? (value) => `${Math.round(value)}%` : textOf(asked),
    };
  } catch (cause) {
    if (cause instanceof Unanswered) return null;
    throw cause;
  }
}
export const rowsIn = ({ sets }: Pick<Series, 'sets'>) => sets.flatMap(({ rows }) => rows);
