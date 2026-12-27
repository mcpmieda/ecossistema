/*
 * Everything here is invented: the teacher, the classes, the students, the grades and the dates.
 * It only fills the screens while their design is approved; the lesson times are the school's own.
 */
import {
  officialBells2026V1,
  type BellShiftV1,
} from '../../shared/student-portal-contracts/school-bells-v1';
import type { SubjectId } from './subjects';

export const TEACHER = { name: 'Helena Duarte', first: 'Helena', initials: 'HD' };

/** The marks of a trimester worth 30 points, as the school splits them. */
export const MARKS = [
  { id: 'atividades', name: 'Atividades', max: 16.5 },
  { id: 'avaliacao', name: '1ª avaliação', max: 8.5 },
  { id: 'simulado', name: 'Simulado', max: 5 },
] as const;
export type MarkId = (typeof MARKS)[number]['id'];
export const TERM_MAX = 30;
export const TERM_MIN = 18;
export const TERMS = ['1º trimestre', '2º trimestre', '3º trimestre'] as const;

/** Nothing typed yet, "Não fez" or the grade itself. */
export type Mark = number | 'NF' | null;
export type Marks = Record<MarkId, Mark>;
export type Student = { id: string; number: number; name: string; absences: number; marks: Marks };
export type SchoolClass = {
  id: string;
  label: string;
  subject: SubjectId;
  shift: BellShiftV1;
  /** Which part of the subject's photo this class shows, so two of the same never look alike. */
  crop: 0 | 1 | 2;
  students: Student[];
};

const FIRST =
  'Alana,Bernardo,Camila,Davi,Eduarda,Felipe,Giovana,Heitor,Isadora,João Pedro,Kauê,Larissa,Miguel,Natália,Otávio,Paula,Rafael,Sofia,Thiago,Vitória,Yasmin,Arthur,Beatriz,Caio,Débora,Enzo,Fernanda,Gustavo,Helena,Igor,Júlia,Lucas'.split(
    ',',
  );
const LAST =
  'Amaral,Barreto,Campelo,Dantas,Esteves,Figueira,Guimarães,Holanda,Junqueira,Lacerda,Macedo,Novaes,Peixoto,Queiroz,Rezende,Sampaio,Tavares,Valadares,Xavier'.split(
    ',',
  );

/** A steady number from 0 to 1 for each seed: the same screens on every visit. */
const steady = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const half = (value: number) => Math.round(value * 2) / 2;

function makeStudents(seed: number, count: number, typed: Record<MarkId, number>): Student[] {
  return Array.from({ length: count }, (_, index) => {
    const at = seed * 100 + index;
    const level = 0.42 + steady(at) * 0.55;
    const mark = (id: MarkId, max: number, shift: number): Mark => {
      if (index >= Math.round(typed[id] * count)) return null;
      if (steady(at + shift + 7) > 0.96) return 'NF';
      return half(Math.min(1, Math.max(0.1, level + (steady(at + shift) - 0.5) * 0.3)) * max);
    };
    return {
      id: `${seed}-${index}`,
      number: index + 1,
      name: `${FIRST[index % FIRST.length]} ${LAST[(index * 7 + seed * 3) % LAST.length]}`,
      absences:
        steady(at + 50) > 0.8
          ? 3 + Math.floor(steady(at + 51) * 5)
          : Math.floor(steady(at + 52) * 3),
      marks: {
        atividades: mark('atividades', 16.5, 1),
        avaliacao: mark('avaliacao', 8.5, 2),
        simulado: mark('simulado', 5, 3),
      },
    };
  });
}

export const CLASSES: SchoolClass[] = [
  {
    id: 'geo-8b',
    label: '8º B',
    subject: 'geografia',
    shift: 'matutino',
    crop: 0,
    students: makeStudents(1, 31, { atividades: 1, avaliacao: 0.77, simulado: 0 }),
  },
  {
    id: 'geo-8a',
    label: '8º A',
    subject: 'geografia',
    shift: 'matutino',
    crop: 1,
    students: makeStudents(2, 30, { atividades: 1, avaliacao: 1, simulado: 0 }),
  },
  {
    id: 'geo-9a',
    label: '9º A',
    subject: 'geografia',
    shift: 'matutino',
    crop: 2,
    students: makeStudents(3, 28, { atividades: 1, avaliacao: 0.36, simulado: 0 }),
  },
  {
    id: 'his-7c',
    label: '7º C',
    subject: 'historia',
    shift: 'vespertino',
    crop: 0,
    students: makeStudents(4, 29, { atividades: 1, avaliacao: 1, simulado: 0 }),
  },
  {
    id: 'his-7d',
    label: '7º D',
    subject: 'historia',
    shift: 'vespertino',
    crop: 1,
    students: makeStudents(5, 30, { atividades: 1, avaliacao: 0, simulado: 0 }),
  },
  {
    id: 'eti-6c',
    label: '6º C',
    subject: 'etica',
    shift: 'vespertino',
    crop: 0,
    students: makeStudents(6, 27, { atividades: 1, avaliacao: 1, simulado: 0 }),
  },
];
export const classOf = (id: string) => CLASSES.find((item) => item.id === id) ?? CLASSES[0]!;

/** The week's lessons: weekday (1 = Monday), shift, lesson number and class. */
const WEEK: readonly (readonly [1 | 2 | 3 | 4 | 5, BellShiftV1, number, string])[] = [
  [1, 'matutino', 1, 'geo-8a'],
  [1, 'matutino', 2, 'geo-8b'],
  [1, 'matutino', 4, 'geo-9a'],
  [1, 'vespertino', 3, 'his-7c'],
  [2, 'matutino', 1, 'geo-9a'],
  [2, 'matutino', 3, 'geo-8b'],
  [2, 'matutino', 4, 'geo-8b'],
  [2, 'matutino', 5, 'geo-8a'],
  [2, 'vespertino', 1, 'his-7d'],
  [2, 'vespertino', 2, 'his-7c'],
  [2, 'vespertino', 5, 'eti-6c'],
  [3, 'matutino', 1, 'geo-8a'],
  [3, 'matutino', 3, 'geo-9a'],
  [3, 'vespertino', 2, 'his-7d'],
  [3, 'vespertino', 4, 'his-7c'],
  [4, 'matutino', 2, 'geo-8a'],
  [4, 'matutino', 3, 'geo-9a'],
  [4, 'vespertino', 1, 'eti-6c'],
  [4, 'vespertino', 4, 'his-7d'],
  [5, 'matutino', 1, 'geo-9a'],
  [5, 'matutino', 2, 'geo-8b'],
];

/** The invented "today": Tuesday, 13 April 2027. */
export const TODAY = { weekday: 2, date: new Date(2027, 3, 13) } as const;
export const DAY_NAMES = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];
export const TERM = { name: TERMS[0], week: 9, weeks: 13, daysLeft: 31, closes: '14 de maio' };

export type Lesson = {
  id: string;
  weekday: number;
  slot: number;
  shift: BellShiftV1;
  start: number;
  end: number;
  group: SchoolClass;
};
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const clock = (value: number) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(Math.floor(value % 60)).padStart(2, '0')}`;

const bells = officialBells2026V1();
export const LESSONS: Lesson[] = WEEK.map(([weekday, shift, slot, group]) => {
  const bell = bells[shift][weekday].find((item) => item.kind === 'aula' && item.slot === slot)!;
  return {
    id: `${weekday}-${shift}-${slot}`,
    weekday,
    slot,
    shift,
    start: minutes(bell.start),
    end: minutes(bell.end),
    group: classOf(group),
  };
});
export const lessonsOn = (weekday: number) => LESSONS.filter((item) => item.weekday === weekday);
export const weeklyLessons = (id: string) => LESSONS.filter((item) => item.group.id === id).length;

export const DEADLINES = [
  { id: 'a', day: '16', month: 'abr', title: '1ª avaliação', detail: 'Lançar 8º B, 9º A e 7º D' },
  { id: 'b', day: '28', month: 'abr', title: 'Simulado', detail: 'Todas as turmas' },
  {
    id: 'c',
    day: '14',
    month: 'mai',
    title: 'Fecha o 1º trimestre',
    detail: 'Último dia para notas',
  },
];
export const NOTICES = [
  {
    id: 'a',
    title: 'Simulado em 28 de abril',
    detail: 'Na 2ª e na 3ª aula, em todas as turmas.',
    when: 'Hoje',
  },
  {
    id: 'b',
    title: 'Reunião pedagógica',
    detail: 'Quinta-feira, às 18h30, na biblioteca.',
    when: 'Ontem',
  },
];

export const total = (marks: Marks) => {
  const typed = MARKS.map(({ id }) => marks[id]).filter((mark) => mark !== null);
  return typed.length
    ? typed.reduce<number>((sum, mark) => sum + (mark === 'NF' ? 0 : mark), 0)
    : null;
};
/** The share (0 to 100) of the points graded so far that the student earned. */
export const going = (marks: Marks) => {
  const typed = MARKS.filter(({ id }) => marks[id] !== null);
  const worth = typed.reduce((sum, { max }) => sum + max, 0);
  return worth ? ((total(marks) ?? 0) / worth) * 100 : null;
};
export const decimal = (value: number, digits = 1) =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const initials = (name: string) => {
  const words = name.split(' ');
  return `${words[0]![0]}${words.at(-1)![0]}`;
};
