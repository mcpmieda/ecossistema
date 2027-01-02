import type { ActionV1, AssistantRequestV1 } from '../../../shared/teachers/assistant-v1';
import { REFS_V1 } from '../../../shared/teachers/names-v1';
import {
  classTerm,
  clock,
  DAY_NAMES,
  isoOf,
  markOf,
  pointsText,
  SCHOOL,
  shortDay,
  type Grades,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName } from '../subjects';
import { ALL, classTold, endOf, roomsOf, type Known } from './answers';
import type { Waiting } from './correction';
import { begun, endTold, isEnding, nameOf, type Period } from './measures';
import { outlineNow } from './composed/pages';
import { cardTold } from './new-work/draft';
import type { Tab } from './pages';
import { nameIn, standingOf, stillToType, sumOf } from './standing';
import { classIn } from './understand';

/*
 * What goes to Claude with a request. The year is the same for every teacher, and is kept there for an
 * hour; of this one go the classes and what is in sight. The grades stay on the page (`answers.ts`): only
 * what Claude asks to see goes, for a question that takes thinking over them. No name goes with any, and
 * the names come back to what it says here.
 */
const STATES = { ahead: 'ainda não começou', open: 'aberto para notas', closed: 'fechado' };
/** The year, its trimesters and the days off: the same for every teacher in the day. */
function schoolLines(): string[] {
  const { annualMaximumMilli, minimumApprovalMilli } = SCHOOL.points;
  const off = [...SCHOOL.daysOff]
    .filter(([day]) => day >= isoOf(SCHOOL.today.date))
    .sort(([one], [other]) => one.localeCompare(other))
    .slice(0, 6)
    .map(([day, { text }]) => [shortDay(day), text].filter(Boolean).join(' '));
  const saturdays = [...SCHOOL.saturdays]
    .filter((day) => day >= isoOf(SCHOOL.today.date))
    .sort((one, other) => one.localeCompare(other))
    .slice(0, 6)
    .map(shortDay);
  return [
    `Ano de ${SCHOOL.year}: vale ${pointsText(annualMaximumMilli / 1000)} pontos, e o mínimo para passar é ${pointsText(minimumApprovalMilli / 1000)}.`,
    ...SCHOOL.terms.map(({ name, max, min, state, from, to, closesOn }) => {
      const lessons = from && to ? `, aulas de ${shortDay(from)} a ${shortDay(to)}` : '';
      const until = closesOn ? `, notas até ${shortDay(closesOn)}` : '';
      return `${name}: vale ${pointsText(max)}, mínimo ${pointsText(min)}, ${STATES[state]}${lessons}${until}.`;
    }),
    `Recuperação final: ${STATES[SCHOOL.recovery.state].replace('aberto', 'aberta').replace('fechado', 'fechada')}.`,
    `Próximos dias sem aula: ${off.join('; ') || 'nenhum marcado'}.`,
    `Próximos sábados letivos: ${saturdays.join('; ') || 'nenhum marcado'}.`,
    `Avisos da escola no sino: ${SCHOOL.notices.length}.`,
  ];
}
const PAGES: Readonly<Record<string, string>> = {
  hoje: 'a página inicial',
  semana: 'a agenda da semana',
  calendario: 'o calendário do ano',
  escola: 'a escola em 3D',
  sala: 'a sala',
  mapa: 'o mapa de lugares',
  notas: 'a tabela de notas',
  resposta: 'a resposta que você desenhou',
  nuvem: 'os arquivos do professor',
  folha: 'o Laboratório, com a folha do que você escreve para a aula',
} satisfies Record<Tab, string>;
/** As many of the grades that wait as are told one by one. */
const WAITING = 40;
/** What the teacher may put right, before it is saved or right after, each by the class and the number. */
function waitingTold({ saved, label, part, marks, last }: Waiting): string {
  const refOf = (number: number) => `{${label}:${number}}`;
  const told = [...marks]
    .slice(0, WAITING)
    .map(
      ([number, mark]) =>
        `${refOf(number)} ${typeof mark === 'number' ? pointsText(mark) : (mark ?? 'apagar')}`,
    );
  const lately =
    last.length && last.length < marks.size
      ? ` As últimas ditas: ${last.map(refOf).join(', ')}.`
      : '';
  const what = saved
    ? `Notas que ele acabou de gravar, em ${part}`
    : `Notas que esperam o sim, em ${part} e ainda sem gravar`;
  return `${what}: ${told.join('; ')}.${lately}`;
}
/** What is in sight, and what waits there. */
export function sightOfPage(known: Known, page: string, part: Part | undefined): string[] {
  const { group, termOf, inSight } = known;
  const term = termOf(group.id);
  const seen = known.isYear ? `no ano inteiro; nota vai no ${term.name}` : `no ${term.name}`;
  const parts = [...term.parts, ...(term.parallel ? [term.parallel] : [])].map(({ name, max }) =>
    max === null ? name : `${name} (${pointsText(max)})`,
  );
  return [
    inSight
      ? `Na tela: ${PAGES[page]} do ${nameOf(group)}, ${seen}. Avaliações do ${term.name} (nome e valor): ${parts.join(', ') || 'nenhuma'}. O professor está em ${part?.name ?? 'nenhuma'}.`
      : `Na tela: ${PAGES[page]}, e nenhuma turma, ${seen}.`,
    ...(known.seen
      ? [
          `O aluno que está na tela, no ${known.seen.term.name}: ${studentLine(known.seen.group, known.seen.student, known, true)}. "Esse", "ele" e "essa nota" são dele.`,
        ]
      : []),
    ...(page === 'resposta' ? outlineNow() : []),
    ...(known.work ? [cardTold(known.work)] : []),
    ...(known.waiting ? [waitingTold(known.waiting)] : []),
    ...(known.sheet ? [known.sheet] : []),
  ];
}
/** The hour, the teacher's classes and bookings, and what is in sight. */
function nowLines(known: Known, page: string, part: Part | undefined): string[] {
  const { grades, now, booked } = known;
  const { date, weekday } = SCHOOL.today;
  const manyIn = (one: SchoolClass) => grades[one.id]!.length;
  const everyone = roomsOf(SCHOOL.classes).reduce((sum, one) => sum + manyIn(one), 0);
  const subjects = [...new Set(SCHOOL.classes.map(({ subject }) => subjectName(subject)))];
  const classes = SCHOOL.classes.map((one) => {
    const at = one.room ? `, sala ${one.room}` : '';
    const term = known.termOf(one.id);
    const below = grades[one.id]!.filter((student) => standingOf(student, term).level === 'below');
    const blank = stillToType(one, grades[one.id]!, term);
    return `${nameOf(one)} (${manyIn(one)}${at}, ${below.length} abaixo, ${blank} por lançar)`;
  });
  const held = booked
    .slice(0, 10)
    .map(
      ({ lesson, day, resource }) =>
        `${resource.name} em ${shortDay(day)}, ${clock(lesson.start)}, ${nameOf(lesson.group)}`,
    );
  const lent = SCHOOL.resources.map(({ id, name }) => `${id}, ${name}`);
  return [
    // In digits: "março" is also the name of a student.
    `Agora: ${DAY_NAMES[weekday]}, ${shortDay(isoOf(date))}/${date.getFullYear()}, ${clock(now)}.`,
    `Turmas do professor, de ${subjects.join(' e ')} (turma, quantos alunos, a sala da escola, quantos estão abaixo da média e quantas notas falta lançar no trimestre; ${everyone} alunos ao todo): ${classes.join(', ')}.`,
    `Reservas do professor: ${held.join('; ') || 'nenhuma'}. Recursos para reservar (id, nome): ${lent.join('; ') || 'nenhum'}.`,
    ...sightOfPage(known, page, part),
    ...(known.isAloud ? ['Voz alta: ligada. A página fala um resumo do que você responde.'] : []),
  ];
}

const written = (student: Student, { id, name }: Part) => {
  const mark = markOf(student, id);
  if (mark === null) return [];
  return [`${name} ${mark === 'NF' ? 'não fez' : pointsText(mark)}`];
};
/** A student in a line: each trimester, the absences and how the year ended and, one by one, the grades. */
function studentLine(group: SchoolClass, student: Student, known: Known, isWhole: boolean): string {
  const terms = SCHOOL.terms.map((term) => classTerm(term, group.parts));
  const sums = terms.map((term) => {
    const { sum } = standingOf(student, term);
    const grades = isWhole ? term.parts.flatMap((part) => written(student, part)) : [];
    const detail = grades.length ? ` (${grades.join(', ')})` : '';
    return `${term.id}º ${sum === null ? 'sem nota' : pointsText(sum)}${detail}`;
  });
  const year = isWhole ? sumOf(student, terms, 'year') : null;
  const least = pointsText(SCHOOL.points.minimumApprovalMilli / 1000);
  const missing = year && (year.missing ? `faltam ${pointsText(year.missing)}` : 'já tem');
  const whole = year
    ? `; no ano, soma ${pointsText(year.sum)}, ${missing} para o mínimo de ${least}`
    : '';
  const end = endOf(group, student, known);
  const ended = end ? `; fim do ano: ${endTold(end)}` : '';
  return `{${group.label}:${student.number}}: ${sums.join('; ')}${whole}; faltas no mês ${student.absences ?? 'sem dado'}${ended}`;
}
/** As many classes as go student by student. */
const FEW = 3;
/** What Claude asked to see: each class in the trimesters there are, and in the year once it ends, and, of a
 * few, its students; or only the students it named, grade by grade. */
export function numbersFor({ classes, who }: ActionV1<'study'>, known: Known): string[] {
  const named = who.flatMap((name) =>
    [...name.matchAll(REFS_V1)].flatMap(([, label, number]) => {
      const group = SCHOOL.classes.find((one) => one.label === label);
      const student = group && known.grades[group.id]!.find((one) => one.number === Number(number));
      return student ? [studentLine(group, student, known, true)] : [];
    }),
  );
  if (named.length) return named;
  const asked = classes.flatMap((name) => {
    const { group, isSaid } = classIn(name, known.group);
    return isSaid && group ? [group] : [];
  });
  const here = known.inSight && !classes.includes(ALL) ? [known.group] : SCHOOL.classes;
  const groups = asked.length ? asked : here;
  const periods = [
    ...begun().map(({ id }) => String(id) as Period),
    ...(isEnding() ? (['year'] as const) : []),
  ];
  return groups.flatMap((group) => [
    ...periods.map((period) => classTold(group, period, known)),
    ...(groups.length > FEW
      ? []
      : known.grades[group.id]!.map((student) => studentLine(group, student, known, false))),
  ]);
}

/** As much as the server takes of a request, as long as somebody may speak, and of a line of grades. */
export const LONGEST = 2000;
/** The request with what Claude needs to know what is wanted. */
export function askedOf(
  {
    text,
    isSpoken,
    maybe,
    refused,
    about,
  }: Pick<AssistantRequestV1, 'text' | 'isSpoken' | 'maybe' | 'refused'> & {
    about: SchoolClass | null;
  },
  { known, page, part }: { known: Known; page: string; part: Part | undefined },
  before: AssistantRequestV1['before'],
): Omit<AssistantRequestV1, 'touch' | 'seen'> {
  return {
    text: text.slice(0, LONGEST),
    isSpoken,
    maybe: maybe.map((one) => one.slice(0, LONGEST)),
    refused: refused.slice(0, LONGEST),
    before,
    school: schoolLines(),
    now: nowLines(known, page, part),
    about: about?.id ?? null,
  };
}

/** The same answer as the teacher reads it, with the names. */
export function withNames(line: string, grades: Grades): string {
  return line.replace(/\{(\w+):(\d+)\}/gu, (_, label: string, number: string) => {
    const group = SCHOOL.classes.find((one) => one.label === label);
    const students: readonly Student[] = group ? grades[group.id]! : [];
    const student = students.find((one) => one.number === Number(number));
    return student ? nameIn(student, students) : `o número ${number} do ${label}`;
  });
}
