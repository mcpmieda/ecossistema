import {
  CLASSES,
  clock,
  DEADLINES,
  lessonsOn,
  TODAY,
  type Grades,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS } from '../subjects';
import { byShare, firstName, hasStarted, standingOf, withoutMark, type Lens } from './standing';

/** Something worth knowing now, and what to do about it. */
export type Tip = { id: string; line: string; label: string; act: () => void };

const plural = (many: number, one: string, more = `${one}s`) =>
  `${many} ${many === 1 ? one : more}`;
/** Points under the least from which a student is almost there. */
export const NEAR = 2;
export const almostThere = (student: Student, term: Term) => {
  const { sum, missing } = standingOf(student, term);
  return sum !== null && missing > 0 && missing <= NEAR;
};

type Told = Readonly<{
  now: number;
  /** Where the teacher is: nothing leads to where they already are. */
  page: string;
  group: SchoolClass;
  grades: Grades;
  term: Term;
  onClassroom: (group: string, lens?: Lens) => void;
  onGrades: (group: string) => void;
  onStudent: (group: string, student: string) => void;
  onWeek: () => void;
  /** Shows, in the room, who is almost passing. */
  onAlmost: () => void;
}>;
type Teller = (told: Told) => Tip | null;

const inRoom = ({ page, group }: Told, id: string) => page === 'sala' && id === group.id;

const lessonNow: Teller = (told) => {
  const { now, onClassroom } = told;
  const lesson = lessonsOn(TODAY.weekday).find(({ start, end }) => start <= now && now < end);
  if (!lesson || inRoom(told, lesson.group.id)) return null;
  const left = Math.max(1, Math.ceil(lesson.end - now));
  return {
    id: `aula ${lesson.id}`,
    line: `${left === 1 ? 'Falta' : 'Faltam'} ${plural(left, 'minuto')} de aula no ${lesson.group.label}.`,
    label: 'Abrir a sala',
    act: () => onClassroom(lesson.group.id),
  };
};
/** The class with the fewest grades to go. */
const gradesToGo: Teller = ({ page, group, grades, onGrades }) => {
  const [next] = CLASSES.filter(({ id }) => hasStarted(grades[id]!, 'avaliacao'))
    .map(({ id, label }) => ({ id, label, many: withoutMark(grades[id]!, 'avaliacao') }))
    .filter(({ many }) => many)
    .sort((a, b) => a.many - b.many);
  if (!next || (page === 'notas' && next.id === group.id)) return null;
  const { id, label, many } = next;
  return {
    id: `notas ${id}`,
    line: `${many === 1 ? 'Falta' : 'Faltam'} ${plural(many, 'nota')} da 1ª avaliação para fechar o ${label}.`,
    label: 'Lançar',
    act: () => onGrades(id),
  };
};
const nearlyThere: Teller = ({ group, grades, term, onAlmost }) => {
  const many = grades[group.id]!.filter((student) => almostThere(student, term)).length;
  if (!many) return null;
  return {
    id: `quase ${group.id}`,
    line: `${plural(many, 'aluno')} do ${group.label} ${many === 1 ? 'está' : 'estão'} quase nos ${term.min} pontos.`,
    label: 'Ver quem',
    act: onAlmost,
  };
};
const furthestBehind: Teller = ({ group, grades, term, onStudent }) => {
  const [worst] = grades[group.id]!.map((student) => ({
    student,
    standing: standingOf(student, term),
  }))
    .filter(({ standing }) => standing.needsHelp)
    .sort((a, b) => byShare(a.standing, b.standing));
  if (!worst) return null;
  const { student } = worst;
  return {
    id: `ajuda ${student.id}`,
    line: `${firstName(student)}, do ${group.label}, é quem mais precisa de ajuda agora.`,
    label: 'Ver a ficha',
    act: () => onStudent(group.id, student.id),
  };
};
const nextDeadline: Teller = ({ page, onWeek }) => {
  const [deadline] = DEADLINES;
  if (!deadline || page === 'semana') return null;
  return {
    id: `prazo ${deadline.id}`,
    line: `${deadline.title}: até ${deadline.day} de ${deadline.month}.`,
    label: 'Ver a agenda',
    act: onWeek,
  };
};
const lessonNext: Teller = (told) => {
  const lesson = lessonsOn(TODAY.weekday).find(({ start }) => start > told.now);
  if (!lesson || inRoom(told, lesson.group.id)) return null;
  const { group, start, id } = lesson;
  return {
    id: `depois ${id}`,
    line: `Depois: ${group.label}, ${SUBJECTS[group.subject].name}, às ${clock(start)}.`,
    label: 'Abrir a sala',
    act: () => told.onClassroom(group.id),
  };
};

/** What the robot has to tell, the most pressing first: each is only there while it is true. */
export const tipsFor = (told: Told): Tip[] =>
  [
    lessonNow,
    // Nothing of grades while the trimester is closed.
    ...(told.term.week ? [gradesToGo, nearlyThere, furthestBehind, nextDeadline] : []),
    lessonNext,
  ].flatMap((teller) => teller(told) ?? []);
