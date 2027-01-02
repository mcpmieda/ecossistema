import type { YearPointsV1 } from '../../shared/gradebook-contracts/settings/year-points-v1';
import type { AssistantWayV1 } from '../../shared/teachers/assistant-v1';
import type { BellShiftV1 } from '../../shared/student-portal-contracts/school-bells-v1';
import type { NoticeV1, PeriodIdV1, ResourceV1, TermIdV1 } from '../../shared/teachers/panel-v1';
import type {
  ElsewhereV1,
  FinalV1,
  MarkV1,
  MoveV1,
  PartV1,
  PortalClassV1,
  PortalTermV1,
  TeachersPortalV1,
} from '../../shared/teachers/portal-v1';
import { passingMarkMilliV1 } from '../gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import { subjectOf } from './subjects';

/** Blank, "Não fez" or the grade itself. */
export type Mark = MarkV1;
/** What has a grade in a trimester: an activity, one of the two assessments or the parallel test. */
export type Part = PartV1;
export type Student = {
  id: string;
  number: number;
  name: string;
  /** As in the school's register. */
  sex: 'F' | 'M';
  /** Of the month; null while the attendance does not say. */
  absences: number | null;
  /** By the part's id; a blank one is not here. */
  marks: Readonly<Record<string, number | 'NF'>>;
  /** A change of class with the lessons going, and what the subject has of them in the other one. */
  move?: MoveV1;
  elsewhere?: readonly ElsewhereV1[];
};
export type SchoolClass = {
  id: string;
  /** The class itself, whatever the subject. */
  classId: string;
  label: string;
  subject: string;
  shift: BellShiftV1;
  /** The school's room it is in, once the Centro says so. */
  room?: number;
  students: Student[];
  /** Who went to another class, while a grade from this one may still come. */
  gone: Student[];
  parts: readonly Part[];
  seats: PortalClassV1['seats'];
  /** The only ones who arrange the class in its room. */
  godparents: PortalClassV1['godparents'];
};
/** The students of each class, by its id, with their marks. */
export type Grades = Record<string, Student[]>;

export type Term = {
  id: TermIdV1;
  name: string;
  /** The points it is worth, the least to pass in it and those of its activities. */
  max: number;
  min: number;
  activities: number;
  state: PortalTermV1['state'];
  /** Its first and last day of lessons, 'AAAA-MM-DD', when the school's calendar says them. */
  from: string | null;
  to: string | null;
  /** The last day its grades are typed. */
  closesOn: string | null;
  /** That day or, ahead of the trimester, the one it begins, when the school said it. */
  day: string | null;
  days: number | null;
  /** The week it is in and how many it has, by the school's calendar. */
  week: number | null;
  weeks: number | null;
};
/** A trimester as one class has it: its activities and assessments, and the parallel test, which
 * takes the place of the assessments and so is not one more of them. */
export type ClassTerm = Term & {
  parts: readonly Part[];
  parallel?: Part;
  /** It is the whole year, which is only seen: no grade is typed in it. */
  year?: ClassYear;
};
/** What a class has of the whole year: its trimesters and, by student, how it ended, once the final recovery
 * begins, and the absences in the subject. Each is null when it could not be read. */
export type ClassYear = {
  terms: readonly ClassTerm[];
  ends?: Readonly<Record<string, FinalV1>> | null;
  absences?: Readonly<Record<string, number>> | null;
};

export type Lesson = {
  /** The same in every week. */
  id: string;
  weekday: number;
  slot: number;
  shift: BellShiftV1;
  start: number;
  end: number;
  group: SchoolClass;
};
type DayOff = Pick<TeachersPortalV1['daysOff'][number], 'kind' | 'text'>;
export type School = {
  year: number;
  /** The ones the teacher may look at, the newest first, and the one the portal opens on. */
  years: readonly number[];
  current: number;
  teacher: { oid: string; name: string; first: string; initials: string };
  /** The school's day. */
  today: { date: Date; weekday: number };
  /** What the year and each trimester are worth. */
  points: YearPointsV1;
  /** Otherwise the teacher says what each assessment is worth. */
  assessmentsBySchool: boolean;
  terms: Term[];
  /** The final recovery, once the 3º trimestre closed. */
  recovery: TeachersPortalV1['recovery'];
  classes: SchoolClass[];
  lessons: Lesson[];
  /** The ones until each day the grid of a class changed, the oldest first; null when they were not kept. */
  lessonsBefore: readonly { until: string; lessons: Lesson[] | null }[];
  daysOff: ReadonlyMap<string, DayOff>;
  /** The Saturdays with lessons. */
  saturdays: ReadonlySet<string>;
  /** The first and the last day of lessons of the year, when the calendar says them. */
  span: { from: string | null; to: string | null };
  reminders: TeachersPortalV1['reminders'];
  resources: readonly ResourceV1[];
  bookings: TeachersPortalV1['bookings'];
  notices: readonly NoticeV1[];
  releases: TeachersPortalV1['releases'];
  /** What the school lets the robot do. */
  assistant: TeachersPortalV1['assistant'];
  /** There is a Nuvem, with the teacher's files. */
  cloud: boolean;
  /** What could still be asked of Claude as the portal opened. */
  asks: TeachersPortalV1['asks'];
};
/** What the portal opened with. Filled once, before any page is loaded (`openSchool`): what changes
 * while the teacher works is in the pages. */
export const SCHOOL = {} as School;

export const DAY_NAMES = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];
export const clock = (value: number) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
const POINTS = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});
/** Points as the Banco de Notas writes them, always with their decimal: 6,0. */
export const pointsText = (value: number) => POINTS.format(value);
/** The same as they are typed, with no zero to erase: 6. */
export const typedText = (value: number) => value.toLocaleString('pt-BR');
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

const DAY_MS = 86_400_000;
/** 'AAAA-MM-DD' as a day of the calendar, and back. */
export const dateOf = (day: string) => {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, date);
};
export const isoOf = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
/** "14 de maio". */
export const longDay = (date: Date) =>
  date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
/** "14/05". */
export const shortDay = (day: string) => day.split('-').reverse().slice(0, 2).join('/');
/** How many days from today: less than none when it is over. */
export const daysTo = (day: string) =>
  Math.round((dateOf(day).getTime() - SCHOOL.today.date.getTime()) / DAY_MS);

const LINKS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
/** The register writes names in capitals. */
export const personName = (name: string) =>
  name
    .toLocaleLowerCase('pt-BR')
    .split(' ')
    .map((word) =>
      LINKS.has(word) ? word : word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1),
    )
    .join(' ');
export const firstWord = (name: string) => name.split(' ')[0]!;
/** Alana, Moura and Prado, for Alana de Moura Prado. */
export const nameWords = (name: string) => name.split(' ').filter((word) => !LINKS.has(word));
export const initials = (name: string) => {
  const words = name.split(' ');
  return words.length > 1 ? `${words[0]![0]}${words.at(-1)![0]}` : name.slice(0, 1);
};

const SHIFTS = { M: 'matutino', T: 'vespertino' } as const;
const classIn = ({
  id,
  classId,
  code,
  subject,
  shift,
  room,
  students,
  parts,
  seats,
  godparents,
}: PortalClassV1): SchoolClass => {
  const everyone = students.map(({ move, ...student }): Student => ({
    ...student,
    name: personName(student.name),
    sex: student.sex ?? 'M',
    absences: null,
    ...(move && { move: { ...move, teacher: move.teacher && personName(move.teacher) } }),
  }));
  const isGone = ({ move }: Student) => move?.way === 'to';
  return {
    id,
    classId,
    label: code,
    subject: subjectOf(subject),
    shift: SHIFTS[shift],
    room: room ?? undefined,
    students: everyone.filter((student) => !isGone(student)),
    gone: everyone.filter(isGone),
    parts,
    seats,
    godparents: godparents.map(({ oid, name }) => ({ oid, name: personName(name) })),
  };
};
function termIn({ id, state, from, to, closesOn }: PortalTermV1, points: YearPointsV1): Term {
  const { maximumMilli, qualitativeMilli } = points.terms[id - 1]!;
  const next = state === 'ahead' ? from : (closesOn ?? to);
  const weeksTo = (day: string) =>
    Math.ceil((dateOf(day).getTime() - dateOf(from!).getTime()) / DAY_MS / 7);
  const weeks = from && to ? weeksTo(to) : null;
  return {
    id,
    name: `${id}º trimestre`,
    max: maximumMilli / 1000,
    min: passingMarkMilliV1(maximumMilli, points) / 1000,
    activities: qualitativeMilli / 1000,
    state,
    from,
    to,
    closesOn,
    day: next && longDay(dateOf(next)),
    // A day gone by, as with the year over, is no longer waited for.
    days: next !== null && daysTo(next) >= 0 ? daysTo(next) : null,
    week:
      state === 'open' && weeks
        ? Math.min(
            weeks,
            Math.max(1, weeksTo(isoOf(new Date(SCHOOL.today.date.getTime() + DAY_MS)))),
          )
        : null,
    weeks,
  };
}

/** What the pages are made with as they open: with any of it changed, they have to open again. */
const frameOf = ({ today, points, terms, classes, ...rest }: TeachersPortalV1) =>
  JSON.stringify([
    today,
    points,
    rest.assessmentsBySchool,
    terms,
    rest.recovery,
    classes.map(({ id }) => id),
    rest.lessons,
    rest.releases,
    rest.resources,
    // Who understands a request changes with the page open (`understoodBy`).
    { ...rest.assistant, way: undefined },
    rest.cloud,
  ]);
let frame = '';
export const isSameSchool = (portal: TeachersPortalV1) => frameOf(portal) === frame;

/** The portal opens with what the server answered. */
export function openSchool(portal: TeachersPortalV1): void {
  frame = frameOf(portal);
  const date = dateOf(portal.today);
  SCHOOL.today = { date, weekday: date.getDay() };
  const classes = portal.classes.map(classIn);
  const byId = new Map(classes.map((group) => [group.id, group]));
  const name = personName(portal.teacher.name);
  const lessonsIn = (lessons: TeachersPortalV1['lessons']): Lesson[] =>
    lessons
      .flatMap(({ weekday, shift, lesson: slot, id }) => {
        const day = portal.bells?.[SHIFTS[shift]][weekday as 1];
        const bell = day?.find((item) => item.kind === 'aula' && item.slot === slot);
        const group = byId.get(id);
        if (!bell || !group) return [];
        const [start, end] = [minutes(bell.start), minutes(bell.end)];
        return [
          {
            id: `${weekday}-${SHIFTS[shift]}-${slot}-${id}`,
            weekday,
            slot,
            shift: SHIFTS[shift],
            start,
            end,
            group,
          },
        ];
      })
      .sort((a, b) => a.weekday - b.weekday || a.start - b.start);
  Object.assign(SCHOOL, {
    year: portal.year,
    years: portal.years,
    current: portal.current,
    teacher: { oid: portal.teacher.oid, name, first: firstWord(name), initials: initials(name) },
    points: portal.points,
    assessmentsBySchool: portal.assessmentsBySchool,
    terms: portal.terms.map((term) => termIn(term, portal.points)),
    recovery: portal.recovery,
    classes,
    lessons: lessonsIn(portal.lessons),
    lessonsBefore: portal.lessonsBefore.map(({ until, lessons }) => ({
      until,
      lessons: lessons && lessonsIn(lessons),
    })),
    span: { from: portal.terms[0]!.from, to: portal.terms.at(-1)!.to },
    reminders: portal.reminders,
    daysOff: new Map(portal.daysOff.map(({ day, ...off }) => [day, off])),
    saturdays: new Set(portal.saturdays),
    resources: portal.resources.filter(({ active }) => active),
    bookings: portal.bookings,
    notices: portal.notices,
    releases: portal.releases,
    assistant: portal.assistant,
    cloud: portal.cloud,
    asks: portal.asks,
  } satisfies Omit<School, 'today'>);
}

/** The school chose who understands what is written and said: it is so from the next request on. */
export const understoodBy = (way: AssistantWayV1): void => {
  SCHOOL.assistant = { ...SCHOOL.assistant, way };
};

export const classOf = (id: string) =>
  SCHOOL.classes.find((item) => item.id === id) ?? SCHOOL.classes[0]!;
const gridOf = (day: string) =>
  (SCHOOL.lessonsBefore.find(({ until }) => day < until) ?? SCHOOL).lessons;
/** The teacher's lessons of a day, by the grid the classes had then. */
export function lessonsOn(day: string): Lesson[] {
  const weekday = dateOf(day).getDay();
  return gridOf(day)?.filter((lesson) => lesson.weekday === weekday) ?? [];
}
export const NOT_KEPT = 'O horário de aulas desta época não foi guardado.';
/** Whether a day had lessons, and which ones is not known any more. */
export const isNotKept = (day: string) => gridOf(day) === null && hasSchool(day);
/** So many days from today. */
const dayAfter = (days: number) => {
  const { date } = SCHOOL.today;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
};
/** Whether there are lessons on a day: not on one the calendar has off, nor before the year begins or
 * after it ends. */
export function hasSchool(day: string): boolean {
  const [first] = SCHOOL.terms;
  const { from, to } = SCHOOL.span;
  if (SCHOOL.daysOff.has(day)) return false;
  if (first!.state === 'ahead' && (from === null || day < from)) return false;
  return day <= (to ?? `${SCHOOL.year}-12-31`);
}
/** " (Tiradentes)", what the calendar says of a day without lessons, to go after them; null when there are lessons. */
export function whyOff(day: string): string | null {
  if (hasSchool(day)) return null;
  const why = SCHOOL.daysOff.get(day)?.text;
  return why ? ` (${why})` : '';
}
/** Whether the school has registered the calendar of the year. */
export const hasCalendar = () => SCHOOL.daysOff.size + SCHOOL.saturdays.size > 0;
const DAY_MARKS = {
  sabado: 'Sábado letivo',
  feriado: 'Feriado',
  recesso: 'Recesso',
  evento: 'Sem aula',
} as const;
export type DayMark = { kind: keyof typeof DAY_MARKS; name: string; text: string | null };
/** What the school's calendar has on a day, with its reason; null on a plain one. */
export function markOn(day: string): DayMark | null {
  const off = SCHOOL.daysOff.get(day);
  const kind = SCHOOL.saturdays.has(day) ? 'sabado' : off?.kind;
  return kind ? { kind, name: DAY_MARKS[kind], text: off?.text ?? null } : null;
}
export type Coming = {
  lesson: Lesson;
  day: string;
  /** Days from today. */
  away: number;
};
/** The lessons from now on, day after day. */
export function comingLessons(now: number, days = 14): Coming[] {
  return Array.from({ length: days }, (_, away): Coming[] => {
    const date = dayAfter(away);
    const day = isoOf(date);
    if (!hasSchool(day)) return [];
    return lessonsOn(day)
      .filter(({ end }) => away > 0 || end > now)
      .map((lesson) => ({ lesson, day, away }));
  }).flat();
}
/** Today's lessons, over or not. */
export function lessonsToday(): Lesson[] {
  const today = isoOf(SCHOOL.today.date);
  return hasSchool(today) ? lessonsOn(today) : [];
}
/** "Hoje", "Amanhã", "Quarta" or, a week away, "Quarta, 10 de fevereiro". */
export function whenIs({ day, away }: Pick<Coming, 'day' | 'away'>): string {
  if (away < 2) return away ? 'Amanhã' : 'Hoje';
  const date = dateOf(day);
  const name = DAY_NAMES[date.getDay()]!.replace('-feira', '');
  const word = name.charAt(0).toUpperCase() + name.slice(1);
  return away < 7 ? word : `${word}, ${longDay(date)}`;
}

/** The term the portal opens on: the one that takes grades today or, between two, the last begun. */
export const termNow = (): Term =>
  SCHOOL.terms.find(({ state }) => state === 'open') ??
  [...SCHOOL.terms].reverse().find(({ state }) => state === 'closed') ??
  SCHOOL.terms[0]!;
/** Whether the school has a trimester, or the final recovery (4), open again for the class. */
const isReleased = (term: PeriodIdV1, { classId, subject }: SchoolClass) =>
  SCHOOL.releases.some(
    (release) =>
      release.term === term &&
      release.classId === classId &&
      subjectOf(release.subject) === subject,
  );
/** Whether grades of the trimester are typed in the class today. */
export const takesGrades = (
  { state, id, year }: Term & Pick<ClassTerm, 'year'>,
  group: SchoolClass,
) => !year && (state === 'open' || (state === 'closed' && isReleased(id, group)));
/** Whether the final recoveries of the class are typed today. */
export const recoversIn = (group: SchoolClass) =>
  SCHOOL.recovery.state === 'open' || (SCHOOL.recovery.state === 'closed' && isReleased(4, group));

/** Where there is room for a few letters only: the school calls the parallel test by its three. */
export const shortName = ({ kind, name }: Part) => (kind === 'paralela' ? 'PRL' : name);
const ORDER = { atividade: 0, primeira: 1, segunda: 2, paralela: 3 };
/** The trimester with what one class has in it: the activities first, then the two assessments. */
export function classTerm(term: Term, parts: readonly Part[]): ClassTerm {
  const own = parts
    .filter((part) => part.term === term.id)
    .sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
  return {
    ...term,
    parts: own.filter(({ kind }) => kind !== 'paralela'),
    parallel: own.find(({ kind }) => kind === 'paralela'),
  };
}
/** The whole year as one class has it, seen where a trimester is. */
export function classYear(
  parts: readonly Part[],
  { ends, absences }: Omit<ClassYear, 'terms'> = {},
): ClassTerm {
  const { annualMaximumMilli, minimumApprovalMilli } = SCHOOL.points;
  const states = SCHOOL.terms.map(({ state }) => state);
  return {
    ...termNow(),
    name: 'ano',
    max: annualMaximumMilli / 1000,
    min: minimumApprovalMilli / 1000,
    activities: 0,
    state: states.every((state) => state === states[0]) ? states[0]! : 'open',
    closesOn: null,
    days: null,
    parts: [],
    year: { terms: SCHOOL.terms.map((term) => classTerm(term, parts)), ends, absences },
  };
}
export const markOf = ({ marks }: Pick<Student, 'marks'>, part: string): Mark =>
  marks[part] ?? null;

/** What the other class has of the student in a trimester. */
export const elsewhereOf = ({ elsewhere = [] }: Student, term: TermIdV1) =>
  elsewhere.filter((item) => item.term === term);
const SAME_PART = {
  atividade: 'activities',
  primeira: 'first',
  segunda: 'second',
  paralela: 'parallel',
} as const;
/** The same part of the trimester in the other class. */
export const broughtTo = (student: Student, { term, kind }: Part) =>
  elsewhereOf(student, term).find(({ part }) => part === SAME_PART[kind]);
/** A grade still to type: blank here, and nothing came from the other class. */
export const isMissing = (student: Student, part: Part) =>
  markOf(student, part.id) === null && !broughtTo(student, part);
/** Whoever came from outside the school after the trimester closed still has it typed, until the last one
 * of the year closes. */
export const isLate = ({ move }: Student, { state, closesOn }: Term) =>
  SCHOOL.recovery.state === 'ahead' &&
  state === 'closed' &&
  closesOn !== null &&
  move?.way === 'from' &&
  move.code === null &&
  closesOn < move.day;
