/*
 * Everything here is invented: the teacher, the classes, the students, the grades and the dates.
 * It only fills the screens while their design is approved; the lesson times are the school's own.
 */
import {
  officialBells2026V1,
  type BellShiftV1,
} from '../../shared/student-portal-contracts/school-bells-v1';
import type { SubjectId } from './subjects';

/** Two invented teachers: six classes of three subjects, or (?turmas=15) two subjects in every one
 * of the school's fifteen classes, the most a person here could have. */
export const MANY = new URLSearchParams(location.search).get('turmas') === '15';
export const TEACHER = MANY
  ? { first: 'Marcos', initials: 'MV' }
  : { first: 'Helena', initials: 'HD' };

/** The marks of a trimester worth 30 points, as the school splits them. */
export const MARKS = [
  { id: 'atividades', name: 'Atividades', max: 16.5 },
  { id: 'avaliacao', name: '1ª avaliação', max: 8.5 },
  { id: 'simulado', name: 'Simulado', max: 5 },
] as const;
export type MarkId = (typeof MARKS)[number]['id'];

/** Nothing typed yet, "Não fez" or the grade itself. */
export type Mark = number | 'NF' | null;
export type Marks = Record<MarkId, Mark>;
export type Student = {
  id: string;
  number: number;
  name: string;
  /** As in the school's register. */
  sex: 'F' | 'M';
  absences: number;
  marks: Marks;
  /** Enrolled after the others: takes a free seat of the class's map. */
  newcomer?: boolean;
};
export type SchoolClass = {
  id: string;
  label: string;
  subject: SubjectId;
  shift: BellShiftV1;
  /** Which part of the subject's photo this class shows, so two of the same never look alike. */
  crop: number;
  /** The school's room it is in, once the Centro says so. */
  room?: number;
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
const byName = new Intl.Collator('pt-BR');
const half = (value: number) => Math.round(value * 2) / 2;

/** The same `seed` gives the same people; `salt` changes only their grades (another subject). */
function makeStudents(
  seed: number,
  count: number,
  typed: Record<MarkId, number>,
  salt = 0,
): Student[] {
  // In alphabetical order, as in every list of the Centro.
  const names = Array.from(
    { length: count },
    (_, index) => `${FIRST[index % FIRST.length]} ${LAST[(index * 7 + seed * 3) % LAST.length]}`,
  ).sort(byName.compare);
  return names.map((name, index) => {
    const at = seed * 100 + index;
    const graded = at + salt * 5000;
    const level = 0.42 + steady(graded) * 0.55;
    const mark = (id: MarkId, max: number, shift: number): Mark => {
      if (index >= Math.round(typed[id] * count)) return null;
      if (steady(graded + shift + 7) > 0.96) return 'NF';
      return half(Math.min(1, Math.max(0.1, level + (steady(graded + shift) - 0.5) * 0.3)) * max);
    };
    return {
      id: `${seed}-${index}`,
      number: index + 1,
      name,
      sex: /^(\S+a|Beatriz|Yasmin)\s/u.test(name) ? 'F' : 'M',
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

const withNewcomer = (students: Student[], first: string) =>
  students.map((student) =>
    student.name.startsWith(first) ? { ...student, newcomer: true } : student,
  );

/** The Centro will say which room each class is in. Until then only 6A's is settled; the others are
 * here to fill the school, one class in each of its eight rooms in the morning (A and B) and one in
 * the afternoon (C and D). */
const ROOMS: Record<string, number> = {
  '6A': 3,
  '6B': 5,
  '7A': 6,
  '7B': 1,
  '8A': 2,
  '8B': 8,
  '9A': 4,
  '9B': 7,
  '6C': 4,
  '6D': 1,
  '7C': 2,
  '7D': 7,
  '8C': 3,
  '8D': 5,
  '9C': 6,
};
/** The desks of each room, but the sheriff's: no class is larger than its own. */
const FITS = [0, 24, 24, 24, 35, 29, 29, 29, 29];
const SIX_CLASSES: SchoolClass[] = (
  [
    {
      id: 'eti-6c',
      label: '6C',
      subject: 'etica',
      shift: 'vespertino',
      crop: 0,
      students: makeStudents(6, 22, { atividades: 1, avaliacao: 1, simulado: 0 }),
    },
    {
      id: 'his-7c',
      label: '7C',
      subject: 'historia',
      shift: 'vespertino',
      crop: 0,
      students: makeStudents(4, 24, { atividades: 1, avaliacao: 1, simulado: 0 }),
    },
    {
      id: 'his-7d',
      label: '7D',
      subject: 'historia',
      shift: 'vespertino',
      crop: 1,
      students: makeStudents(5, 28, { atividades: 1, avaliacao: 0, simulado: 0 }),
    },
    {
      id: 'geo-8a',
      label: '8A',
      subject: 'geografia',
      shift: 'matutino',
      crop: 1,
      students: makeStudents(2, 24, { atividades: 1, avaliacao: 1, simulado: 0 }),
    },
    {
      id: 'geo-8b',
      label: '8B',
      subject: 'geografia',
      shift: 'matutino',
      crop: 0,
      students: withNewcomer(
        makeStudents(1, 29, { atividades: 1, avaliacao: 0.77, simulado: 0 }),
        'Igor',
      ),
    },
    {
      id: 'geo-9a',
      label: '9A',
      subject: 'geografia',
      shift: 'matutino',
      crop: 2,
      students: makeStudents(3, 34, { atividades: 1, avaliacao: 0.36, simulado: 0 }),
    },
  ] satisfies SchoolClass[]
).map((group) => ({ ...group, room: ROOMS[group.label] }));
/** 6A to 9C: A and B in the morning, C and D in the afternoon. */
const LABELS = ['6', '7', '8', '9'].flatMap((year) =>
  ['A', 'B', 'C', 'D'].map((letter) => year + letter),
);
const TYPED = [1, 0.8, 0.35, 0, 1, 0.55, 0];
/** Two students of 6A with the same first name, as any class has. */
const withTwoAnas = (label: string, students: Student[]) =>
  label === '6A'
    ? students.map((student, index) =>
        index < 2
          ? { ...student, name: student.name.replace(/^\S+/u, ['Ana Clara', 'Ana Luíza'][index]!) }
          : student,
      )
    : students;
const fifteen = (subject: SubjectId, salt: number): SchoolClass[] =>
  LABELS.slice(0, 15).map((label, index) => ({
    id: `${subject}-${label.toLowerCase()}`,
    label,
    subject,
    shift: 'AB'.includes(label.at(-1)!) ? 'matutino' : 'vespertino',
    crop: index % 6,
    room: ROOMS[label],
    students: withTwoAnas(
      label,
      makeStudents(
        20 + index,
        Math.min(FITS[ROOMS[label]!]!, 22 + ((index * 5) % 14)),
        { atividades: 1, avaliacao: TYPED[(index + salt * 3) % TYPED.length]!, simulado: 0 },
        salt,
      ),
    ),
  }));
export const CLASSES: SchoolClass[] = MANY
  ? [...fifteen('ingles', 0), ...fifteen('computacao', 1)]
  : SIX_CLASSES;
export const classOf = (id: string) => CLASSES.find((item) => item.id === id) ?? CLASSES[0]!;

/** The week's lessons: weekday (1 = Monday), shift, lesson number and class. */
type WeekLesson = readonly [1 | 2 | 3 | 4 | 5, BellShiftV1, number, string];
const SIX_WEEK: readonly WeekLesson[] = [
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

export type Term = {
  name: string;
  /** The points it is worth, and the least to pass. */
  max: number;
  min: number;
  weeks: number;
  /** The week it is in; none while it has not opened. */
  week: number | null;
  /** To the day the grades close, or to the day the trimester opens. */
  days: number;
  day: string;
};
export const TERMS: Term[] = [
  { name: '1º trimestre', max: 30, min: 18, weeks: 13, week: 9, days: 31, day: '14 de maio' },
  { name: '2º trimestre', max: 30, min: 18, weeks: 14, week: null, days: 34, day: '17 de maio' },
  {
    name: '3º trimestre',
    max: 40,
    min: 24,
    weeks: 14,
    week: null,
    days: 148,
    day: '8 de setembro',
  },
];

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
/** Each of the fifteen classes with English twice and Computing once, filling both shifts. */
const fullWeek = (): WeekLesson[] =>
  (['matutino', 'vespertino'] as const).flatMap((shift) => {
    const slots = ([1, 2, 3, 4, 5] as const).flatMap((weekday) =>
      bells[shift][weekday].flatMap((bell) =>
        bell.kind === 'aula' ? [[weekday, shift, bell.slot] as const] : [],
      ),
    );
    return ['ingles', 'computacao', 'ingles']
      .flatMap((subject) =>
        CLASSES.filter((group) => group.subject === subject && group.shift === shift),
      )
      .map((group, index) => [...slots[index]!, group.id] as const);
  });
export const LESSONS: Lesson[] = (MANY ? fullWeek() : SIX_WEEK).map(
  ([weekday, shift, slot, group]) => {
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
  },
);
export const lessonsOn = (weekday: number) => LESSONS.filter((item) => item.weekday === weekday);
export const weeklyLessons = (id: string) => LESSONS.filter((item) => item.group.id === id).length;

export const DEADLINES = [
  {
    id: 'a',
    day: '16',
    month: 'abr',
    title: '1ª avaliação',
    detail: MANY ? 'Inglês e Computação' : 'Lançar 8B, 9A e 7D',
  },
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
