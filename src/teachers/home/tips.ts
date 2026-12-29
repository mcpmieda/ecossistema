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

/** What the robot has to tell, the most pressing first: each is only there while it is true. */
export function tipsFor({
  now,
  page,
  group,
  grades,
  term,
  onClassroom,
  onGrades,
  onStudent,
  onWeek,
  onAlmost,
}: Readonly<{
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
}>): Tip[] {
  const tips: Tip[] = [];
  const lessons = lessonsOn(TODAY.weekday);
  const current = lessons.find(({ start, end }) => start <= now && now < end);
  const next = lessons.find(({ start }) => start > now);
  const inRoom = (id: string) => page === 'sala' && id === group.id;
  if (current && !inRoom(current.group.id)) {
    const left = Math.max(1, Math.ceil(current.end - now));
    tips.push({
      id: `aula ${current.id}`,
      line: `${left === 1 ? 'Falta 1 minuto' : `Faltam ${left} minutos`} de aula no ${current.group.label}.`,
      label: 'Abrir a sala',
      act: () => onClassroom(current.group.id),
    });
  }
  if (term.week) {
    const [missing] = CLASSES.filter(({ id }) => hasStarted(grades[id]!, 'avaliacao'))
      .map((item) => ({ item, many: withoutMark(grades[item.id]!, 'avaliacao') }))
      .filter(({ many }) => many)
      .sort((a, b) => a.many - b.many);
    if (missing && !(page === 'notas' && missing.item.id === group.id)) {
      const { item, many } = missing;
      tips.push({
        id: `notas ${item.id}`,
        line: `${many === 1 ? 'Falta' : 'Faltam'} ${plural(many, 'nota')} da 1ª avaliação para fechar o ${item.label}.`,
        label: 'Lançar',
        act: () => onGrades(item.id),
      });
    }
    const students = grades[group.id]!;
    const almost = students.filter((student) => almostThere(student, term));
    if (almost.length)
      tips.push({
        id: `quase ${group.id}`,
        line: `${plural(almost.length, 'aluno')} do ${group.label} ${almost.length === 1 ? 'está' : 'estão'} quase nos ${term.min} pontos.`,
        label: 'Ver quem',
        act: onAlmost,
      });
    const [worst] = students
      .map((student) => ({ student, standing: standingOf(student, term) }))
      .filter(({ standing }) => standing.needsHelp)
      .sort((a, b) => byShare(a.standing, b.standing));
    if (worst)
      tips.push({
        id: `ajuda ${worst.student.id}`,
        line: `${firstName(worst.student)}, do ${group.label}, é quem mais precisa de ajuda agora.`,
        label: 'Ver a ficha',
        act: () => onStudent(group.id, worst.student.id),
      });
    const [deadline] = DEADLINES;
    if (deadline && page !== 'semana')
      tips.push({
        id: `prazo ${deadline.id}`,
        line: `${deadline.title}: até ${deadline.day} de ${deadline.month}.`,
        label: 'Ver a agenda',
        act: onWeek,
      });
  }
  if (next && !inRoom(next.group.id))
    tips.push({
      id: `depois ${next.id}`,
      line: `Depois: ${next.group.label}, ${SUBJECTS[next.group.subject].name}, às ${clock(next.start)}.`,
      label: 'Abrir a sala',
      act: () => onClassroom(next.group.id),
    });
  return tips;
}
