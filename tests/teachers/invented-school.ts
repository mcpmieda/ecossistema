import type { SchoolBellsDaysV1 } from '../../shared/student-portal-contracts/school-bells-v1';
import type {
  PartV1,
  PortalClassV1,
  PortalStudentV1,
  TeachersPortalV1,
} from '../../shared/teachers/portal-v1';
import { openSchool } from '../../src/teachers/school';
import { POINTS_V1 } from '../support/year-points-v1';

/*
 * An invented school, with nobody real in it, as the server answers it. It opens with this file, so it
 * goes before anything of the pages in a test: they read it as they load.
 */

/** Wednesday, in the third lesson of the morning (08:30 to 09:15). */
export const NOW = 8 * 60 + 52;
const times = ['07:00', '07:45', '08:30', '09:30', '10:15', '11:00'];
const ends = ['07:45', '08:30', '09:15', '10:15', '11:00', '11:45'];
const day = times.map((start, index) => ({
  kind: 'aula' as const,
  slot: index + 1,
  start,
  end: ends[index]!,
}));
const week = { 1: day, 2: day, 3: day, 4: day, 5: day };
const BELLS: SchoolBellsDaysV1 = {
  matutino: week,
  vespertino: { 1: [], 2: [], 3: [], 4: [], 5: [] },
};

const FIRST = ['ALANA', 'BRENO', 'CAMILA', 'DAVI', 'ELISA', 'FELIPE', 'GIOVANA', 'HEITOR'];
const LAST = ['BARRETO', 'DE MOURA', 'ESTEVES', 'FIGUEIRA'];
export const nameOf = (index: number) =>
  `${FIRST[index % FIRST.length]} ${LAST[Math.floor(index / FIRST.length) % LAST.length]} ${['PRADO', 'LIMA'][index % 2]}`;

/** What has a grade in a class: the numbers of a trimester begin with it. */
const partsOf = (id: number): PartV1[] =>
  ([1, 2, 3] as const).flatMap((term): PartV1[] => {
    const own = (kind: PartV1['kind'], name: string, max: number, at: number): PartV1 => ({
      id: `${id}${term}${at}`,
      term,
      kind,
      name,
      max,
      ...(kind === 'atividade'
        ? { from: '2027-03-01', to: '2027-03-05' }
        : { from: null, to: null }),
    });
    const first = POINTS_V1.terms[term - 1]!.firstAssessmentMilli / 1000;
    return [
      ...(term === 1 ? [own('atividade', 'Caderno', 5, 4)] : []),
      own('primeira', 'Prova', first, 1),
      own('segunda', 'Simulado', 5, 2),
      own('paralela', 'Paralela', first + 5, 3),
    ];
  });
/** The Caderno of everyone and the Prova of all but the last three; nobody has the Simulado. */
const studentsOf = (id: number, count: number): PortalStudentV1[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `${id}${String(index + 1).padStart(3, '0')}`,
    number: index + 1,
    name: nameOf(index),
    sex: index % 2 ? ('M' as const) : ('F' as const),
    marks: {
      [`${id}14`]: index % 7 === 3 ? ('NF' as const) : 4,
      ...(index < count - 3 && { [`${id}11`]: index % 4 ? 7 : 3 }),
    },
  }));
/** Of the portal, and the godparent of every class. */
const TEACHER = { oid: '22222222-2222-4222-8222-000000000001', name: 'HELENA DUARTE' };
const classOf = (
  id: number,
  code: string,
  room: number,
  count: number,
  subject = 'PORTUGUÊS',
): PortalClassV1 => ({
  id: String(id),
  classId: code,
  code,
  subject,
  shift: 'M',
  room,
  seats: [],
  godparents: [TEACHER],
  parts: partsOf(id),
  students: studentsOf(id, count),
});

export const invented = (change: Partial<TeachersPortalV1> = {}): TeachersPortalV1 => ({
  year: 2027,
  years: [2027],
  current: 2027,
  today: '2027-03-10',
  teacher: TEACHER,
  points: POINTS_V1,
  assessmentsBySchool: true,
  terms: [
    { id: 1, from: '2027-02-08', to: '2027-05-14', closesOn: '2027-05-14', state: 'open' },
    { id: 2, from: '2027-05-17', to: '2027-09-03', closesOn: null, state: 'ahead' },
    { id: 3, from: '2027-09-06', to: '2027-12-17', closesOn: null, state: 'ahead' },
  ],
  recovery: { closesOn: null, state: 'ahead' },
  classes: [classOf(1, '6A', 6, 28), classOf(2, '8A', 8, 24), classOf(3, '9A', 3, 29)],
  lessons: [
    ...[1, 3, 5].map((weekday) => ({ weekday, shift: 'M' as const, lesson: 3, id: '1' })),
    ...[2, 3].map((weekday) => ({ weekday, shift: 'M' as const, lesson: 5, id: '2' })),
    ...[2, 4].map((weekday) => ({ weekday, shift: 'M' as const, lesson: 1, id: '3' })),
  ],
  lessonsBefore: [],
  bells: BELLS,
  daysOff: [],
  saturdays: [],
  releases: [],
  resources: [
    { id: 'projetor-1', name: 'Projetor 1', kind: 'projetor', active: true },
    { id: 'projetor-2', name: 'Projetor 2', kind: 'projetor', active: true },
    { id: 'video', name: 'Sala de vídeo', kind: 'sala', active: true },
  ],
  bookings: [
    {
      id: 'a',
      resource: 'projetor-1',
      day: '2027-03-10',
      shift: 'M',
      lesson: 5,
      classId: '7B',
      code: '7B',
      oid: 'outro',
      teacher: 'Marcos Tavares',
    },
  ],
  notices: [],
  reminders: [],
  cloud: true,
  assistant: {
    on: true,
    grades: true,
    bookings: true,
    voice: true,
    keeps: true,
    way: 'both',
    ears: 'browser',
    pace: 100,
    brief: false,
  },
  ...change,
});

openSchool(invented());
