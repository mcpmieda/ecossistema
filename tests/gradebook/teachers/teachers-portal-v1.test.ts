import { beforeEach, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { changeTeachersPortalV1 } from '../../../server/gradebook/application/teachers/portal-changes-v1';
import { teachersPortalChangeSchemaV1 } from '../../../server/gradebook/application/teachers/portal-request-v1';
import {
  readTeachersPortalV1,
  TeachersPortalClosedV1,
  type PortalPersonV1,
} from '../../../server/gradebook/application/teachers/portal-v1';
import {
  syncAccountsV1,
  syncSmecelTeachersV1,
  classGridsV1,
  writeOffersV1,
} from '../../../server/gradebook/application/teachers/sync-teachers-v1';
import { readRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import type {
  ActivityV1,
  MarkV1,
  TeachersPortalChangeV1,
} from '../../../shared/teachers/portal-v1';
import {
  gradebookDatabaseV1,
  inYearSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedGridV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

/** Of yesterday: a trimester can have closed then on any day the tests run. */
const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const account = (number: number, name: string) => ({
  id: `22222222-2222-4222-8222-${String(number).padStart(12, '0')}`,
  name,
  email: null,
});
const HELENA = account(1, 'Helena Duarte');
const MARCOS = account(2, 'Marcos Tavares');
const teacher = ({ id, name }: typeof HELENA): PortalPersonV1 => ({ oid: id, name, admin: false });
const OFFICE: PortalPersonV1 = {
  oid: '11111111-1111-4111-8111-111111111111',
  name: 'Secretaria Inventada',
  admin: true,
};
const ANA = `${YEAR}0001`;
const BIA = `${YEAR}0002`;

let school: PGlite;
const database = () => gradebookDatabaseV1(school);
const read = (person = teacher(HELENA)) => readTeachersPortalV1(database(), person);
const change = (what: TeachersPortalChangeV1, person = teacher(HELENA)) =>
  changeTeachersPortalV1(database(), person, what);
/** Helena's class and its first assessment of the 1st trimester. */
const portuguese = async () => {
  const [subject] = (await read()).classes;
  const part = (kind: string, term = 1) =>
    subject!.parts.find((item) => item.kind === kind && item.term === term)!;
  return { id: subject!.id, part };
};
const type = async (student: string, from: MarkV1, to: MarkV1, person = teacher(HELENA)) => {
  const { id, part } = await portuguese();
  return change(
    { operation: 'marks', id, marks: [{ part: part('primeira').id, student, from, to }] },
    person,
  );
};
const kept = async () =>
  (
    await school.query<{ student: number; value: number | null }>(
      'SELECT aluno_id AS student,valor AS value FROM gradebook.nota ORDER BY aluno_id',
    )
  ).rows.map(({ student, value }) => [String(student), value]);
const closeTerm = (term: number, day: string) =>
  school.exec(
    `INSERT INTO gradebook.prazo_lancamento VALUES (${YEAR},${term},'${day}') ON CONFLICT(ano,trimestre) DO UPDATE SET fecha_em=EXCLUDED.fecha_em`,
  );
const create = async (activity: Partial<ActivityV1> = {}) => {
  const { id } = await portuguese();
  const day = `${YEAR}-04-16`;
  return change({
    operation: 'activity',
    id,
    part: null,
    term: 1,
    name: 'Caderno',
    max: 5,
    from: day,
    to: null,
    ...activity,
  });
};

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedYearV1(school, YEAR, schoolDayV1(-30));
  await seedStudentV1(school, 1, { [YEAR]: null });
  await seedStudentV1(school, 2, { [YEAR]: null });
  await seedStudentV1(school, 3, { [YEAR]: 4 });
  await seedGridV1(school, YEAR, [
    ['LÍNGUA PORTUGUESA', { sourceId: '101', name: 'HELENA DUARTE' }],
    ['MATEMÁTICA', { sourceId: '102', name: 'MARCOS TAVARES' }],
  ]);
  await database().transaction(async (tx) => {
    await lockResetWriterV1(tx, YEAR);
    await syncAccountsV1(tx, [HELENA, MARCOS]);
    await syncSmecelTeachersV1(tx, await classGridsV1(tx, YEAR));
    await writeOffersV1(tx, YEAR);
  });
  await school.exec(`UPDATE gradebook.ano_letivo SET notas_no_site=true;
    UPDATE gradebook.professor_conta SET acesso=true; UPDATE gradebook.painel_professores SET portal_aberto=true`);
}, 60_000);

describe('who comes in', () => {
  it('only a teacher with access, while the portal is open', async () => {
    await school.exec(`UPDATE gradebook.professor_conta SET acesso=false WHERE oid='${MARCOS.id}'`);
    await expect(read(teacher(MARCOS))).rejects.toThrow(TeachersPortalClosedV1);
    await expect(read(teacher(account(9, 'Pessoa de Fora')))).rejects.toThrow(
      TeachersPortalClosedV1,
    );
    await expect(read()).resolves.toMatchObject({ year: YEAR, teacher: { name: 'Helena Duarte' } });
    await school.exec('UPDATE gradebook.painel_professores SET portal_aberto=false');
    await expect(read()).rejects.toThrow(TeachersPortalClosedV1);
    // The office prepares it, and types in a teacher's place, before it opens.
    const asMarcos = await read({ ...OFFICE, as: MARCOS.id });
    expect(asMarcos.classes.map(({ subject }) => subject)).toEqual(['MATEMÁTICA']);
  });
  it('sees only the own classes, with who is in the classroom and what each part is worth', async () => {
    const portal = await read();
    expect(portal.classes).toHaveLength(1);
    const [subject] = portal.classes;
    expect(subject).toMatchObject({ code: '6A', subject: 'PORTUGUÊS', shift: 'M', seats: [] });
    expect(subject!.students.map(({ id, number }) => [id, number])).toEqual([
      [ANA, 1],
      [BIA, 2],
    ]);
    expect(subject!.parts.map(({ term, kind, max }) => [term, kind, max])).toEqual([
      [1, 'primeira', 8.5],
      [1, 'segunda', 5],
      [1, 'paralela', 13.5],
      [2, 'primeira', 8.5],
      [2, 'segunda', 5],
      [2, 'paralela', 13.5],
      [3, 'primeira', 13],
      [3, 'segunda', 5],
      [3, 'paralela', 18],
    ]);
    expect(portal.terms.map(({ minimum, state }) => [minimum, state])).toEqual([
      [18, 'open'],
      [18, 'ahead'],
      [24, 'ahead'],
    ]);
    expect(portal.lessons).toEqual([{ weekday: 1, shift: 'M', lesson: 1, id: subject!.id }]);
  });
});

describe('typing a grade', () => {
  it('keeps the grade where every screen reads it, and who changed it', async () => {
    expect(await type(ANA, null, 7.25)).toEqual({ state: 'saved' });
    expect(await type(BIA, null, 'NF')).toEqual({ state: 'saved' });
    expect(await kept()).toEqual([
      [ANA, 7250],
      [BIA, null],
    ]);
    const [subject] = (await read()).classes;
    const { id } = subject!.parts[0]!;
    expect(subject!.students.map(({ marks }) => marks[id])).toEqual([7.25, 'NF']);
    // The Centro reads the very same line, through its own calculation.
    const centro = await readRelationalPerformanceV2(database(), {
      transportVersion: 2,
      operation: 'cell-detail',
      year: YEAR,
      classId: YEAR,
      studentId: Number(ANA),
      offerId: Number(subject!.id),
      period: 1,
      mode: 'regular',
    });
    expect(JSON.stringify(centro)).toContain('"maximumMilli":8500,"valueMilli":7250');
    await type(ANA, 7.25, null);
    const { rows } = await school.query(
      `SELECT aluno_id,trimestre,slot,antes,depois,nome FROM gradebook.nota_mudanca ORDER BY id`,
    );
    const line = { trimestre: 1, slot: 1, nome: 'Helena Duarte' };
    expect(rows).toEqual([
      { ...line, aluno_id: Number(ANA), antes: null, depois: '7250' },
      { ...line, aluno_id: Number(BIA), antes: null, depois: 'NF' },
      { ...line, aluno_id: Number(ANA), antes: '7250', depois: null },
    ]);
    expect(await kept()).toEqual([[BIA, null]]);
  });
  it('writes nothing the second time the same request comes', async () => {
    await type(ANA, null, 8);
    expect(await type(ANA, null, 8)).toEqual({ state: 'saved' });
    const { rows } = await school.query(
      'SELECT count(*)::int AS changes FROM gradebook.nota_mudanca',
    );
    expect(rows).toEqual([{ changes: 1 }]);
  });
  it('never writes over a grade the teacher did not see', async () => {
    await type(ANA, null, 8);
    await type(ANA, 8, 6, { ...OFFICE, as: HELENA.id });
    const { part } = await portuguese();
    expect(await type(ANA, 8, 5)).toEqual({
      state: 'saved',
      conflicts: [{ part: part('primeira').id, student: ANA, now: 6, by: 'Secretaria Inventada' }],
    });
    expect(await kept()).toEqual([[ANA, 6000]]);
  });
  it('refuses more than it is worth, another class and who left', async () => {
    expect(await type(ANA, null, 8.75)).toEqual({ state: 'refused', reason: 'over-maximum' });
    expect(await type(`${YEAR}0003`, null, 5)).toEqual({ state: 'refused', reason: 'not-yours' });
    const { id, part } = await portuguese();
    const marks = [{ part: part('primeira').id, student: ANA, from: null, to: 5 }];
    expect(await change({ operation: 'marks', id, marks }, teacher(MARCOS))).toEqual({
      state: 'refused',
      reason: 'not-yours',
    });
    expect(await kept()).toEqual([]);
  });
  it('stops when the trimester closes, but for a class the school opened again', async () => {
    const { id, part } = await portuguese();
    const second = [{ part: part('primeira', 2).id, student: ANA, from: null, to: 5 }];
    expect(await change({ operation: 'marks', id, marks: second })).toEqual({
      state: 'refused',
      reason: 'not-started',
    });
    await closeTerm(1, schoolDayV1(-1));
    expect(await type(ANA, null, 5)).toEqual({ state: 'refused', reason: 'closed' });
    // The next one begins the day after.
    expect(await change({ operation: 'marks', id, marks: second })).toEqual({ state: 'saved' });
    await school.exec(
      `INSERT INTO gradebook.prazo_liberado SELECT ${id},1,'${schoolDayV1(0)}',gen_random_uuid()`,
    );
    expect(await type(ANA, null, 5)).toEqual({ state: 'saved' });
  });
});

describe('the activities the teacher makes', () => {
  it('has a name, a value and a period; one date alone is the whole of it', async () => {
    const day = `${YEAR}-04-16`;
    const made = await create();
    const last = `${YEAR}-05-02`;
    await create({ name: 'Mapa', max: 6.5, from: day, to: last });
    await create({ name: 'Seminário', max: 1, from: null, to: last });
    const parts = (await read()).classes[0]!.parts.filter(({ kind }) => kind === 'atividade');
    expect(parts.map(({ name, max, from, to }) => [name, max, from, to])).toEqual([
      ['Caderno', 5, day, day],
      ['Mapa', 6.5, day, last],
      ['Seminário', 1, last, last],
    ]);
    expect(made).toMatchObject({ state: 'saved' });
    expect(await create({ from: null })).toEqual({ state: 'refused', reason: 'invalid' });
    expect(await create({ from: last, to: day })).toEqual({ state: 'refused', reason: 'invalid' });
  });
  it('never gives more points than the activities of the trimester have', async () => {
    await create({ max: 10 });
    expect(await create({ max: 6.75 })).toEqual({ state: 'refused', reason: 'over-balance' });
    expect(await create({ max: 6.5 })).toMatchObject({ state: 'saved' });
  });
  it('changes without going under a grade already typed, and only leaves without grades', async () => {
    await create();
    const { id, part } = await portuguese();
    const activity = part('atividade').id;
    const marks = (from: MarkV1, to: MarkV1) =>
      change({ operation: 'marks', id, marks: [{ part: activity, student: ANA, from, to }] });
    await marks(null, 4);
    const day = `${YEAR}-04-20`;
    const edited = { term: 1, name: 'Caderno de campo', from: day, to: day } as const;
    const edit = (max: number) =>
      change({ operation: 'activity', id, part: activity, ...edited, max });
    expect(await edit(3)).toEqual({ state: 'refused', reason: 'over-maximum' });
    expect(await edit(4)).toMatchObject({ state: 'saved' });
    const drop = () => change({ operation: 'drop-activity', id, part: activity });
    expect(await drop()).toEqual({ state: 'refused', reason: 'has-grades' });
    await marks(4, null);
    expect(await drop()).toMatchObject({ state: 'saved' });
    // The two assessments are the school's.
    expect(await change({ operation: 'drop-activity', id, part: part('primeira').id })).toEqual({
      state: 'refused',
      reason: 'not-yours',
    });
  });
});

describe('the class and the school', () => {
  it('keeps one map for the class', async () => {
    const { id } = await portuguese();
    expect(await change({ operation: 'seats', id, seats: [null, BIA, ANA] })).toEqual({
      state: 'saved',
    });
    expect((await read(teacher(MARCOS))).classes[0]!.seats).toEqual([null, BIA, ANA]);
    expect(await change({ operation: 'seats', id, seats: [ANA, ANA] })).toMatchObject({
      state: 'refused',
    });
  });
  it('lends a thing once, for a lesson of the teacher, and only its teacher gives it back', async () => {
    const { id } = await portuguese();
    const monday = Array.from({ length: 7 }, (_, day) => schoolDayV1(day)).find(
      (day) => new Date(`${day}T12:00:00Z`).getUTCDay() === 1,
    )!;
    const book = (lesson: number, person = teacher(HELENA)) =>
      change({ operation: 'book', id, resource: 'video', day: monday, lesson }, person);
    expect(await book(2)).toEqual({ state: 'refused', reason: 'not-yours' });
    const booked = await book(1);
    expect(booked).toMatchObject({ state: 'saved' });
    expect(await book(1)).toEqual({ state: 'refused', reason: 'taken' });
    const [booking] = (await read(teacher(MARCOS))).bookings;
    expect(booking).toMatchObject({
      ...{ day: monday, lesson: 1, teacher: 'Helena Duarte', code: '6A' },
      id: (booked as { booking: string }).booking,
    });
    const unbook = { operation: 'unbook', booking: booking!.id } as const;
    expect(await change(unbook, teacher(MARCOS))).toEqual({
      state: 'refused',
      reason: 'not-yours',
    });
    expect(await change(unbook)).toEqual({ state: 'saved' });
  });
});

it('keeps the teacher’s own notes', async () => {
  const reminders = [{ text: 'Levar os mapas', done: false }];
  expect(await change({ operation: 'reminders', reminders })).toEqual({ state: 'saved' });
  expect((await read()).reminders).toEqual(reminders);
  expect((await read(teacher(MARCOS))).reminders).toEqual([]);
});

it('a grade changed after the vote leaves the previous Conselho for the school to say', async () => {
  await type(ANA, null, 5);
  const uid = '00000000-0000-4000-8000-000000000001';
  await school.exec(`INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
    VALUES (${ANA},1,gen_random_uuid(),now()+interval '1 minute')`);
  await seedYearV1(school, YEAR + 1, null);
  await school.exec(
    inYearSqlV1(
      YEAR + 1,
      `INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES (77,${YEAR + 1},'ESTUDANTE INVENTADO 1','${uid}');`,
    ),
  );
  const approved = async () =>
    (await school.query('SELECT approved FROM gradebook.previous_council_v1 WHERE student_id=77'))
      .rows;
  expect(await approved()).toEqual([{ approved: YEAR + 1 >= 2027 ? true : null }]);
  await school.exec("UPDATE gradebook.conselho_decisao SET registrado_em=now()-interval '1 day'");
  expect(await approved()).toEqual([{ approved: null }]);
});

it('takes a grade with two decimals at most, and each grade once', () => {
  const marks = (to: unknown, times = 1) =>
    teachersPortalChangeSchemaV1.safeParse({
      operation: 'marks',
      id: '1',
      marks: Array.from({ length: times }, () => ({ part: '1', student: '1', from: null, to })),
    }).success;
  expect([marks(8.25), marks(0), marks('NF'), marks(null)]).toEqual([true, true, true, true]);
  expect([marks(8.255), marks(-1), marks('8'), marks(8, 2)]).toEqual([false, false, false, false]);
});
