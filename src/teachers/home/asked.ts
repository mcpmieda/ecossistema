import type {
  AskedClassV1,
  AssistantReadingV1,
  AssistantRequestV1,
} from '../../../shared/teachers/assistant-v1';
import {
  classTerm,
  clock,
  comingLessons,
  DAY_NAMES,
  lessonsToday,
  longDay,
  markOf,
  pointsText,
  SCHOOL,
  shortDay,
  whenIs,
  type ClassTerm,
  type Grades,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName } from '../subjects';
import type { BookingsState } from './bookings';
import { averageShare, nameIn, standingOf, stillToType } from './standing';
import type { Reading } from './understand';

/*
 * What Claude is told with a request, from what the page already has: the year, the lessons, how each class
 * of the teacher is and, one by one, the students of the class it is about. No name goes with the numbers,
 * and the names come back to what it says here.
 */
/** What the page has at the moment of a request. */
export type Known = {
  grades: Grades;
  /** The trimester in sight, as each class has it. */
  termOf: (group: string) => ClassTerm;
  /** The minute of the day. */
  now: number;
  booked: BookingsState['mine'];
};

const nameOf = ({ label, subject }: SchoolClass) => `${label} ${subjectName(subject)}`;
const STATES = { ahead: 'ainda não começou', open: 'aberto para notas', closed: 'fechado' };
/** A class in a line: how many, how they are and what is still to be done. */
function classLine(group: SchoolClass, { grades, termOf }: Known): string {
  const students = grades[group.id]!;
  const term = termOf(group.id);
  const standings = students.map((student) => standingOf(student, term));
  const share = averageShare(standings);
  const many = (level: string) => standings.filter((one) => one.level === level).length;
  const absences = students.reduce((sum, one) => sum + (one.absences ?? 0), 0);
  return [
    `Turma ${group.id}, ${nameOf(group)}: ${students.length} alunos`,
    share === null ? 'nenhuma nota ainda' : `aproveitamento médio ${Math.round(share)}%`,
    `${many('passing')} com a média`,
    `${many('below')} abaixo`,
    `${standings.filter(({ needsHelp }) => needsHelp).length} precisam de ajuda`,
    `${stillToType(group, students, term)} notas por lançar`,
    `${absences} faltas no mês`,
  ].join('; ');
}
/** The year, the lessons and every class of the teacher, a line each. */
export function factsFor(known: Known, shown: ClassTerm): string[] {
  const { annualMaximumMilli, minimumApprovalMilli } = SCHOOL.points;
  const today = lessonsToday().map(({ start, group }) => `${clock(start)} ${nameOf(group)}`);
  const coming = comingLessons(known.now)
    .filter(({ away }) => away > 0)
    .slice(0, 8)
    .map((one) => `${whenIs(one)} ${clock(one.lesson.start)} ${nameOf(one.lesson.group)}`);
  const booked = known.booked
    .slice(0, 10)
    .map(
      ({ lesson, day, resource }) =>
        `${resource.name} em ${shortDay(day)}, ${clock(lesson.start)}, ${lesson.group.label}`,
    );
  return [
    `Ano de ${SCHOOL.year}: vale ${pointsText(annualMaximumMilli / 1000)} pontos, e o mínimo para passar é ${pointsText(minimumApprovalMilli / 1000)}.`,
    ...SCHOOL.terms.map(({ name, max, min, state, closesOn }) => {
      const until = closesOn ? `, notas até ${shortDay(closesOn)}` : '';
      return `${name}: vale ${pointsText(max)}, mínimo ${pointsText(min)}, ${STATES[state]}${until}.`;
    }),
    `Na tela está o ${shown.name}: as notas e as contas abaixo são dele.`,
    `Aulas do professor hoje: ${today.join('; ') || 'nenhuma'}.`,
    `Próximas aulas: ${coming.join('; ') || 'nenhuma nas próximas duas semanas'}.`,
    `Reservas do professor: ${booked.join('; ') || 'nenhuma'}.`,
    ...SCHOOL.classes.map((group) => classLine(group, known)),
  ];
}

/** The students of a class, by their numbers. */
export function askedClass(group: SchoolClass, { grades, termOf }: Known): AskedClassV1 {
  const term = termOf(group.id);
  const parts = term.parallel ? [...term.parts, term.parallel] : term.parts;
  const terms = SCHOOL.terms.map((one) => classTerm(one, group.parts));
  return {
    id: group.id,
    name: nameOf(group),
    parts: parts.map(({ id, name, max }) => ({ id, name, max })),
    students: grades[group.id]!.map((student) => {
      const marks = parts.flatMap(({ id }) => {
        const mark = markOf(student, id);
        return mark === null ? [] : [[id, mark] as const];
      });
      return {
        number: student.number,
        terms: terms.map((one) => standingOf(student, one).sum),
        missing: standingOf(student, term).missing,
        absences: student.absences,
        marks: Object.fromEntries(marks),
      };
    }),
  };
}
/** The request with all it is answered with; `look` are the other classes Claude asked to see. */
export function askedOf(
  text: string,
  { target, term, part }: { target: SchoolClass; term: ClassTerm; part: Part | undefined },
  known: Known,
  before: AssistantRequestV1['before'],
  look: readonly string[] = [],
): AssistantRequestV1 {
  const { date, weekday } = SCHOOL.today;
  const others = SCHOOL.classes.filter(({ id }) => id !== target.id && look.includes(id));
  return {
    text,
    before,
    now: `${DAY_NAMES[weekday]}, ${longDay(date)} de ${date.getFullYear()}, ${clock(known.now)}`,
    facts: factsFor(known, term),
    classes: [target, ...others.slice(0, 3)].map((group) => askedClass(group, known)),
    part: part?.id ?? null,
    resources: SCHOOL.resources.map(({ id, name }) => ({ id, name })),
  };
}

/** What Claude read, as the page reads a request by itself. */
export const readingOf = ({
  marks,
  part: _part,
  look: _look,
  ...rest
}: AssistantReadingV1): Reading => ({
  ...rest,
  marks: marks.flatMap(({ students: [number, ...others], value }) =>
    number === undefined || others.length ? [] : [{ number, value }],
  ),
  doubts: marks.flatMap(({ students: numbers, value }) =>
    numbers.length > 1 ? [{ numbers, value }] : [],
  ),
});

const CITED = /\{(\w+):(\d+)\}|#(\d+)/gu;
/** An answer with each student by the class and the number, whatever the class it was given in. */
export const citedIn = (line: string, { label }: SchoolClass) =>
  line.replace(CITED, (_, code?: string, number?: string, own?: string) =>
    code ? `{${code}:${number}}` : `{${label}:${own}}`,
  );
/** The same answer as the teacher reads it, with the names. */
export function withNames(line: string, grades: Grades): string {
  return line.replace(CITED, (_, code?: string, number?: string) => {
    const group = SCHOOL.classes.find(({ label }) => label === code);
    const students: readonly Student[] = group ? grades[group.id]! : [];
    const student = students.find((one) => one.number === Number(number));
    return student ? nameIn(student, students) : `o número ${number} do ${code}`;
  });
}
