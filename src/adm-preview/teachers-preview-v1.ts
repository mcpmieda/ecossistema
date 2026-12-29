import type {
  SchoolClassV1,
  TeachersPanelChangeV1,
  TeachersPanelV1,
} from '../../shared/teachers/panel-v1';

import { OFFICIAL_SUBJECTS_2026_V1 } from '../../shared/student-portal-contracts/official-subjects-v1';

/** A synthetic Painel dos Professores, in memory; no real person. */
const NAMES = [
  'Helena Duarte',
  'Marcos Tavares',
  'Lívia Nogueira',
  'Rafael Pimentel',
  'Cecília Barros',
  'Otávio Lacerda',
  'Renata Fontes',
  'Sérgio Amaral',
  'Beatriz Coutinho',
  'Paulo Vilela',
];
const ROOMS: Record<string, number> = {
  ...{ '6A': 3, '6B': 5, '7A': 6, '7B': 1, '8A': 2, '8B': 8, '9A': 4, '9B': 7 },
  ...{ '6C': 4, '6D': 1, '7C': 2, '7D': 7, '8C': 3, '8D': 5, '9C': 6 },
};
const code = (index: number) => `P${String(index + 1).padStart(2, '0')}`;
const dayFrom = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

const classes: SchoolClassV1[] = Object.keys(ROOMS)
  .sort()
  .map((label, at) => ({
    id: label,
    code: label,
    shift: 'AB'.includes(label[1]!) ? 'M' : 'T',
    // One class without a room and two in the same one, to be seen.
    room: label === '9C' ? null : label === '8D' ? 4 : ROOMS[label]!,
    offers: OFFICIAL_SUBJECTS_2026_V1.map((subject, order) => ({
      subject,
      teachers:
        label === '7D' && subject === 'ARTE'
          ? []
          : label === '6B' && subject === 'REDAÇÃO'
            ? [code(0), code(6)]
            : [code((order + (at % 2) * 5) % NAMES.length)],
    })),
  }));

let panel: TeachersPanelV1 = {
  year: 2027,
  open: false,
  source: 'portal',
  sourceLocked: false,
  teachers: [...NAMES.filter((_, at) => at !== 7), 'Tânia Moura'].map((name, at) => ({
    oid: `00000000-0000-4000-9000-${String(at + 1).padStart(12, '0')}`,
    name,
    email: `${name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^a-z ]/gu, '')
      .replace(' ', '.')}@escola.example`,
    access: at < 3,
    lastSeen: at < 2 ? new Date(Date.now() - (at + 1) * 5_400_000).toISOString() : null,
  })),
  smecel: [],
  classes,
  terms: [
    { id: 1, closesOn: dayFrom(9), total: 30, activities: 16.5, first: 8.5, second: 5 },
    { id: 2, closesOn: null, total: 30, activities: 16.5, first: 8.5, second: 5 },
    { id: 3, closesOn: null, total: 40, activities: 22, first: 13, second: 5 },
  ],
  missing: [
    { classId: '6B', subject: 'INGLÊS', term: 1, count: 24 },
    { classId: '7A', subject: 'MATEMÁTICA', term: 1, count: 11 },
    { classId: '9C', subject: 'HISTÓRIA', term: 1, count: 6 },
    { classId: '6A', subject: 'ARTE', term: 1, count: 2 },
  ],
  releases: [],
  resources: [
    { id: 'projetor-1', name: 'Projetor 1', kind: 'projetor', active: true },
    { id: 'projetor-2', name: 'Projetor 2', kind: 'projetor', active: true },
    { id: 'projetor-3', name: 'Projetor 3', kind: 'projetor', active: false },
    { id: 'video', name: 'Sala de vídeo', kind: 'sala', active: true },
  ],
  bookings: [],
  notices: [{ id: 'a1', text: 'Reunião pedagógica na sexta, às 17h30.', until: dayFrom(4) }],
  assistant: {
    on: false,
    grades: true,
    bookings: true,
    voice: false,
    perDay: 30,
    monthLimit: 100,
    spent: 0,
    used: [],
  },
};
panel = {
  ...panel,
  // The Smecel spells one of them in another way: that one waits for someone to say who it is.
  smecel: NAMES.map((name, at) => ({
    code: code(at),
    name: (at === 4 ? 'Cecilia de Barros Lima' : name).toUpperCase(),
    oid: at === 4 ? null : (panel.teachers.find((item) => item.name === name)?.oid ?? null),
  })),
  bookings: [
    ['projetor-1', 1, 'M', 2, '6A', 1],
    ['video', 1, 'M', 4, '8A', 0],
    ['projetor-2', 2, 'T', 1, '7C', 2],
    ['projetor-1', 3, 'T', 3, '9C', 1],
  ].map(([resource, days, shift, lesson, classId, who], at) => ({
    id: `b${at}`,
    resource: resource as string,
    day: dayFrom(days as number),
    shift: shift as 'M' | 'T',
    lesson: lesson as number,
    classId: classId as string,
    oid: panel.teachers[who as number]!.oid,
  })),
};

function apply(change: TeachersPanelChangeV1): Partial<TeachersPanelV1> {
  const { operation } = change;
  if (operation === 'open') return { open: change.open };
  if (operation === 'source') return { source: change.source };
  if (operation === 'access')
    return {
      teachers: panel.teachers.map((item) =>
        item.oid === change.oid ? { ...item, access: change.access } : item,
      ),
    };
  if (operation === 'link')
    return {
      smecel: panel.smecel.map((item) =>
        item.code === change.code ? { ...item, oid: change.oid } : item,
      ),
    };
  if (operation === 'room')
    return {
      classes: panel.classes.map((item) =>
        item.id === change.classId ? { ...item, room: change.room } : item,
      ),
    };
  if (operation === 'term')
    return {
      terms: panel.terms.map((item) =>
        item.id === change.term ? { ...item, closesOn: change.closesOn } : item,
      ),
    };
  if (operation === 'release' || operation === 'unrelease') {
    const rest = panel.releases.filter(
      (item) =>
        item.classId !== change.classId ||
        item.subject !== change.subject ||
        item.term !== change.term,
    );
    if (operation === 'unrelease') return { releases: rest };
    const { classId, subject, term, until } = change;
    return { releases: [...rest, { classId, subject, term, until }] };
  }
  if (operation === 'resource')
    return {
      resources: panel.resources.map((item) =>
        item.id === change.id ? { ...item, active: change.active } : item,
      ),
    };
  if (operation === 'unbook')
    return { bookings: panel.bookings.filter(({ id }) => id !== change.id) };
  if (operation === 'notice')
    return {
      notices: [
        ...panel.notices,
        { id: crypto.randomUUID(), text: change.text, until: change.until },
      ],
    };
  if (operation === 'unnotice')
    return { notices: panel.notices.filter(({ id }) => id !== change.id) };
  const { operation: _, ...rules } = change;
  return { assistant: { ...panel.assistant, ...rules } };
}

export function previewTeachersV1(year: number, body: unknown): TeachersPanelV1 {
  if (typeof body === 'string')
    panel = { ...panel, ...apply(JSON.parse(body) as TeachersPanelChangeV1) };
  return { ...panel, year };
}
