import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { changeTeachersPortalV1 } from '../../../server/gradebook/application/teachers/portal-changes-v1';
import {
  readFinalsV1,
  readRecoveriesV1,
} from '../../../server/gradebook/application/teachers/recoveries-v1';
import { readYearAbsencesV1 } from '../../../server/gradebook/application/teachers/absences-v1';
import { teachesAllV1 } from '../../../server/gradebook/application/teachers/own-students-v1';
import { readMarkHistoryV1 } from '../../../server/gradebook/application/teachers/mark-history-v1';
import { readClassHistoryV1 } from '../../../server/gradebook/application/teachers/class-history-v1';
import { teachersPanelChangeSchemaV1 } from '../../../server/gradebook/application/teachers/teachers-panel-request-v1';
import {
  changeTeachersPanelV1,
  openTeachersPanelV1,
} from '../../../server/gradebook/application/teachers/teachers-panel-v1';
import { teachersPortalChangeSchemaV1 } from '../../../server/gradebook/application/teachers/portal-request-v1';
import {
  portalYearV1,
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
import {
  readSecondAssessmentV1,
  saveSecondAssessmentV1,
} from '../../../server/gradebook/application/teachers/second-assessment-v1';
import { placeStudentsV1 } from '../../../server/student-identity/reconciliation/roster-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import type {
  ActivityV1,
  MarkChangeV1,
  MarkV1,
  RecoveryMarkV1,
  TeachersPortalChangeV1,
} from '../../../shared/teachers/portal-v1';
import {
  gradebookDatabaseV1,
  inYearSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedGridV1,
  seedSchoolYearV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

/** In the first days of a year nothing of it closed some days ago: here they are of later in January, and for the
 * database too, which has the clock of whoever runs it. */
const DAYS_BACK = 10;
if (schoolDayV1(-DAYS_BACK).slice(0, 4) !== schoolDayV1(0).slice(0, 4)) {
  const now = Date.now;
  Date.now = () => now() + DAYS_BACK * 86_400_000;
}
const YEAR = Number(schoolDayV1(0).slice(0, 4));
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
/** The school chooses who arranges a class, by default the 6A. */
const choose = async (
  people: readonly { id: string }[],
  classId = String(YEAR),
  seen?: readonly { id: string }[],
) => {
  const { classes } = await openTeachersPanelV1(database(), YEAR, null);
  const before = seen?.map(({ id }) => id) ?? classes.find(({ id }) => id === classId)!.godparents;
  const oids = people.map(({ id }) => id);
  return changeTeachersPanelV1(
    database(),
    YEAR,
    { operation: 'godparents', classId, before, oids },
    OFFICE,
  );
};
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
    also: [],
    part: null,
    term: 1,
    name: 'Caderno',
    max: 5,
    from: day,
    to: null,
    ...activity,
  });
};

const SECOND_CLASS = 900;
/** The 6B, where the teacher has the same subject. */
const openSecondClass = async (sourceId: string, name: string) => {
  await school.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
    VALUES (${SECOND_CLASS},${YEAR},'6B','6º ANO B',6,'MATUTINO')`);
  const lessons: Parameters<typeof seedGridV1>[2] = [['LÍNGUA PORTUGUESA', { sourceId, name }]];
  await seedGridV1(school, YEAR, lessons, true, SECOND_CLASS);
  await database().transaction(async (tx) => {
    await lockResetWriterV1(tx, YEAR);
    await writeOffersV1(tx, YEAR);
  });
};
/** Ana, out of the 6A and into the 6B today. */
const moveAna = () =>
  school.exec(`UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=${SECOND_CLASS} WHERE aluno_id=${ANA};
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
      VALUES (${YEAR},${SECOND_CLASS},1,${ANA},7,${YEAR});
    INSERT INTO gradebook.entrada_turma(aluno_id,turma_id,de_turma_id,em)
      VALUES (${ANA},${SECOND_CLASS},${YEAR},'${schoolDayV1(0)}')`);

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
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
  it('is told the days off and the Saturdays with lessons of the school calendar', async () => {
    expect(await read()).toMatchObject({ daysOff: [], saturdays: [] });
    await school.query(
      'UPDATE student_portal.school_calendar_v1 SET days_json=$2::jsonb WHERE academic_year=$1',
      [
        YEAR,
        JSON.stringify([
          { date: '2026-03-20', kind: 'letivo' },
          { date: '2026-03-21', kind: 'sabado-letivo' },
          { date: '2026-04-21', kind: 'feriado', note: 'Tiradentes' },
        ]),
      ],
    );
    expect(await read()).toMatchObject({
      daysOff: [{ day: '2026-04-21', kind: 'feriado', text: 'Tiradentes' }],
      saturdays: ['2026-03-21'],
    });
  });
  it('has the lessons of before a class changed its grid, by the day the new one was read', async () => {
    const before = await read();
    // What there was until the first one was read, today, was not kept.
    expect(before.lessonsBefore).toEqual([{ until: schoolDayV1(0), lessons: null }]);
    const [first] = before.lessons;
    await openSecondClass('101', 'HELENA DUARTE');
    const readOn = (day: string, place: string) =>
      school.exec(`SET session_replication_role=replica;
        UPDATE attendance.schedule_version_v2 SET observed_at='${day} 12:00-03',received_at='${day} 12:00-03'
          WHERE ${place};
        SET session_replication_role=origin;`);
    await readOn(schoolDayV1(-30), 'true');
    await seedGridV1(school, YEAR, [
      ['MATEMÁTICA', { sourceId: '102', name: 'MARCOS TAVARES' }],
      ['LÍNGUA PORTUGUESA', { sourceId: '101', name: 'HELENA DUARTE' }],
    ]);
    const changed = schoolDayV1(-10);
    await readOn(changed, `observed_at>now()-interval '1 day'`);
    const portal = await read();
    const other = portal.lessons.find(({ id }) => id !== first!.id)!;
    expect(portal.lessons).toEqual(expect.arrayContaining([{ ...first, lesson: 2 }, other]));
    expect(portal.lessonsBefore).toEqual([
      { until: schoolDayV1(-30), lessons: null },
      { until: changed, lessons: expect.arrayContaining([first, other]) as unknown },
    ]);
    expect(portal.lessonsBefore[1]!.lessons).toHaveLength(2);
    // Read after today, as all of it is in the test year for some weeks, it is of no day gone by.
    await readOn(schoolDayV1(3), 'true');
    expect((await read()).lessonsBefore).toEqual([]);
  });
  it('has the absences of the year only of a class of their own', async () => {
    const { id } = await portuguese();
    await expect(readYearAbsencesV1(database(), teacher(HELENA), id)).resolves.toEqual({});
    await expect(readYearAbsencesV1(database(), teacher(MARCOS), id)).rejects.toMatchObject({
      reason: 'not-yours',
    });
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
    expect(portal.points).toEqual(POINTS_V1);
    expect(portal.terms.map(({ state }) => state)).toEqual(['open', 'ahead', 'ahead']);
    expect(portal.lessons).toEqual([{ weekday: 1, shift: 'M', lesson: 1, id: subject!.id }]);
  });
});
// Each one is some 100 MB, kept until the file ends.
afterEach(() => school.close());

describe('the years', () => {
  const NEXT = YEAR + 1;
  /** Another year of the portal, going, that opens on a day; without one, on 2 January. */
  const openNext = async (
    since: string | null,
    { id, name } = { id: '101', name: 'HELENA DUARTE' },
  ) => {
    await seedYearV1(school, NEXT, schoolDayV1(-30));
    await seedStudentV1(school, 4, { [NEXT]: null });
    await seedGridV1(school, NEXT, [['LÍNGUA PORTUGUESA', { sourceId: id, name }]]);
    await database().transaction(async (tx) => {
      await lockResetWriterV1(tx, NEXT);
      await writeOffersV1(tx, NEXT);
    });
    await opensOn(since);
  };
  const opensOn = (day: string | null) =>
    school.exec(
      `UPDATE gradebook.ano_letivo SET portal_desde=${day === null ? 'NULL' : `'${day}'`} WHERE ano=${NEXT}`,
    );
  const helena = (year?: number) => ({ ...teacher(HELENA), year });
  const seesAna = () =>
    teachesAllV1(database(), teacher(HELENA), [
      { source: 'gradebook', academicYear: YEAR, studentIds: [Number(ANA)] },
    ]);

  it('turn by themselves on their day, and the ones before stay to be seen', async () => {
    await openNext(null);
    const before = { year: YEAR, years: [YEAR], current: YEAR };
    expect(await read()).toMatchObject(before);
    await opensOn(schoolDayV1(1));
    expect(await read()).toMatchObject(before);
    expect(await read(helena(NEXT))).toMatchObject(before);
    // The office has the one to come, to get it ready.
    const office = { ...OFFICE, as: HELENA.id, year: NEXT };
    expect(await read(office)).toMatchObject({ year: NEXT, years: [NEXT, YEAR], current: YEAR });
    await opensOn(schoolDayV1(0));
    const after = { years: [NEXT, YEAR], current: NEXT };
    expect(await read()).toMatchObject({ year: NEXT, ...after });
    const past = await read(helena(YEAR));
    expect(past).toMatchObject({ year: YEAR, ...after });
    expect(past.classes[0]!.students.map(({ id }) => id)).toEqual([ANA, BIA]);
    expect(await seesAna()).toBe(true);
    // Unless the school says no.
    await changeTeachersPanelV1(database(), NEXT, { operation: 'past-years', on: false }, OFFICE);
    expect(await read(helena(YEAR))).toMatchObject({ year: NEXT, years: [NEXT], current: NEXT });
    expect(await seesAna()).toBe(false);
  });
  it('wait for a teacher who has no class in the new one yet', async () => {
    await openNext(schoolDayV1(0), { id: '102', name: 'MARCOS TAVARES' });
    expect(await read()).toMatchObject({ year: YEAR, years: [YEAR], current: YEAR });
    expect(await read(teacher(MARCOS))).toMatchObject({ year: NEXT, years: [NEXT, YEAR] });
    // Also where the years before are not to be seen: each has one.
    await changeTeachersPanelV1(database(), NEXT, { operation: 'past-years', on: false }, OFFICE);
    expect(await read()).toMatchObject({ year: YEAR, years: [YEAR], current: YEAR });
    expect((await read()).classes).not.toHaveLength(0);
    expect(await read(teacher(MARCOS))).toMatchObject({ year: NEXT, years: [NEXT] });
  });
  it('have each its own grades, whichever the page is on', async () => {
    await openNext(schoolDayV1(0));
    const [subject] = (await read()).classes;
    const grade = {
      operation: 'marks' as const,
      id: subject!.id,
      marks: [{ part: subject!.parts[0]!.id, student: `${NEXT}0004`, from: null, to: 7 }],
    };
    expect(await change(grade, helena(YEAR))).toEqual({ state: 'saved' });
    expect(await kept()).toEqual([[`${NEXT}0004`, 7000]]);
    const [year] = (
      await school.query('SELECT ano FROM gradebook.oferta WHERE id=$1', [Number(subject!.id)])
    ).rows;
    expect(year).toEqual({ ano: NEXT });
  });
  it('close when they are over, but for what the school still has a day for', async () => {
    const LAST = YEAR - 1;
    await school.exec(`INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho,total_anual,
        trimestre_total,trimestre_qualitativo,trimestre_avaliacao1,notas_no_site)
      SELECT ${LAST},minimo_aprovacao,max_componentes_conselho,total_anual,trimestre_total,trimestre_qualitativo,
        trimestre_avaliacao1,true FROM gradebook.ano_letivo WHERE ano=${YEAR} ON CONFLICT(ano) DO UPDATE SET notas_no_site=true`);
    const states = async () => {
      const { terms, recovery } = await database().transaction((tx) => portalYearV1(tx, LAST));
      return [...terms.map(({ state }) => state), recovery.state];
    };
    expect(await states()).toEqual(['closed', 'closed', 'closed', 'closed']);
    await school.exec(`INSERT INTO gradebook.prazo_lancamento VALUES (${LAST},4,'${YEAR}-12-31')`);
    expect(await states()).toEqual(['closed', 'closed', 'closed', 'open']);
  });
  it('of workbooks are only looked at, with the classes the Smecel gives each teacher', async () => {
    await type(ANA, null, 7);
    const { id, part } = await portuguese();
    await openSecondClass('101', 'HELENA DUARTE');
    await moveAna();
    const inNew = async () =>
      (await read()).classes
        .find(({ code }) => code === '6B')!
        .students.find((one) => one.id === ANA)!;
    expect((await inNew()).elsewhere).toHaveLength(1);
    // Theirs are the names of the workbooks, and nobody's in the Smecel.
    await school.exec(`UPDATE gradebook.ano_letivo SET notas_no_site=false WHERE ano=${YEAR};
      UPDATE gradebook.professor SET smecel_codigo=NULL,nome='PROF '||id`);
    const portal = await read();
    expect(portal.classes.map(({ code, subject }) => `${code} ${subject}`)).toEqual([
      '6A PORTUGUÊS',
      '6B PORTUGUÊS',
    ]);
    expect([...portal.terms, portal.recovery].map(({ state }) => state)).toEqual(
      Array(4).fill('closed'),
    );
    // The new workbook has what came from the old one typed again.
    expect((await inNew()).elsewhere).toBeUndefined();
    const closed = { state: 'refused', reason: 'closed' };
    const marks = [{ part: part('primeira').id, student: BIA, from: null, to: 5 }];
    expect(await change({ operation: 'marks', id, marks })).toEqual(closed);
    expect(await create()).toEqual(closed);
    const release = { classId: String(YEAR), subject: 'PORTUGUÊS', term: 1, until: schoolDayV1(9) };
    await expect(
      changeTeachersPanelV1(
        database(),
        YEAR,
        { operation: 'release', ...release, term: 1 },
        OFFICE,
      ),
    ).rejects.toMatchObject({ status: 409 });
    // Who the Smecel gives no class has none.
    await school.exec('UPDATE gradebook.professor_smecel SET oid=NULL');
    expect((await read()).classes).toEqual([]);
  });
});

describe('the history of a class', () => {
  const history = async (person = teacher(HELENA)) => {
    const { id } = await portuguese();
    return readClassHistoryV1(database(), person, id);
  };
  const by = (name: string, as: string, oid: string | null) => ({
    by: { name, as, oid },
    at: expect.stringMatching(/Z$/u),
  });
  const helena = by('Helena Duarte', 'self', HELENA.id);
  const office = by('Secretaria Inventada', 'office', null);

  it('has every version of a grade, and who was signed in', async () => {
    await type(ANA, null, 7);
    await type(ANA, 7, 6.5, { ...OFFICE, as: HELENA.id });
    await type(ANA, 6.5, 'NF');
    await type(ANA, 'NF', null);
    const { part } = await portuguese();
    const line = {
      kind: 'mark',
      term: 1,
      student: ANA,
      name: expect.any(String),
      part: part('primeira').id,
      partName: 'Avaliação 1',
    };
    expect(await history()).toMatchObject([
      { ...line, ...helena, before: 'NF', after: null },
      { ...line, ...helena, before: 6.5, after: 'NF' },
      { ...line, ...office, before: 7, after: 6.5 },
      { ...line, ...helena, before: null, after: 7 },
    ]);
    // The office sees the same, by their names.
    expect((await history({ ...OFFICE, as: HELENA.id })).map((item) => item.by.as)).toEqual([
      'teacher',
      'teacher',
      'self',
      'teacher',
    ]);
  });
  it('has what changed in the class besides the grades', async () => {
    const { id, part } = await portuguese();
    const day = `${YEAR}-04-16`;
    const was = { name: 'Caderno', max: 5, from: day, to: day };
    await create();
    const activity = (await portuguese()).part('atividade');
    const caderno = { ...helena, kind: 'activity', part: activity.id };
    await create({ name: 'Cadernos', max: 4 });
    await change({
      operation: 'activity',
      id,
      also: [],
      part: activity.id,
      term: 1,
      name: 'Caderno',
      max: 6,
      from: day,
      to: null,
    });
    // The same once more changes nothing, and is not in the history.
    await change({
      operation: 'activity',
      id,
      also: [],
      part: activity.id,
      term: 1,
      name: 'Caderno',
      max: 6,
      from: day,
      to: null,
    });
    await change({ operation: 'drop-activity', id, part: activity.id });
    await choose([HELENA]);
    await change({ operation: 'seats', id, seats: [ANA, null, BIA] });
    await change({ operation: 'seats', id, seats: [ANA, null, BIA] });
    await change({ operation: 'seats', id, seats: [BIA, null, ANA] });
    const panel = (what: Parameters<typeof changeTeachersPanelV1>[2]) =>
      changeTeachersPanelV1(database(), YEAR, what, OFFICE);
    const release = { classId: String(YEAR), subject: 'PORTUGUÊS', term: 1 } as const;
    await panel({ operation: 'release', ...release, until: `${YEAR}-05-20` });
    await panel({ operation: 'unrelease', ...release });
    await panel({ operation: 'room', classId: String(YEAR), room: 6 });
    expect(await history()).toMatchObject([
      { ...office, kind: 'room', term: null, before: null, after: 6 },
      { ...office, kind: 'release', term: 1, before: `${YEAR}-05-20`, after: null },
      { ...office, kind: 'release', term: 1, before: null, after: `${YEAR}-05-20` },
      { ...helena, kind: 'seats', term: null, before: [ANA, null, BIA] },
      { ...helena, kind: 'seats', term: null, before: null },
      { ...office, kind: 'godparents', term: null, before: null, after: [HELENA.name] },
      { ...caderno, term: 1, before: { ...was, max: 6 }, after: null },
      { ...caderno, term: 1, before: was, after: { ...was, max: 6 } },
      {
        ...helena,
        kind: 'activity',
        part: expect.not.stringMatching(activity.id),
        before: null,
        after: { ...was, name: 'Cadernos', max: 4 },
      },
      { ...caderno, before: null, after: was },
    ]);
    // What is of the whole class is in every subject of it; what is of a subject, only there.
    const [mathematics] = (await read(teacher(MARCOS))).classes;
    const theirs = await readClassHistoryV1(database(), teacher(MARCOS), mathematics!.id);
    expect(theirs.map(({ kind }) => kind)).toEqual(['room', 'seats', 'seats', 'godparents']);
    expect(part('primeira').id).toBeTruthy();
  });
  it('has what the teacher says the assessments are worth', async () => {
    await school.exec('UPDATE gradebook.ano_letivo SET avaliacoes_da_escola=false');
    const { id } = await portuguese();
    await change({ operation: 'assessments', id, also: [], term: 1, first: 9 });
    expect(await history()).toMatchObject([
      {
        ...helena,
        kind: 'assessments',
        term: 1,
        before: { first: 8.5, second: 5 },
        after: { first: 9, second: 4.5 },
      },
    ]);
  });
  it('is of nobody else', async () => {
    await expect(history(teacher(MARCOS))).rejects.toThrow('not-yours');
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
  it('prepares the Portal do Aluno of its student alone, or of the class when the regimento changes', async () => {
    const { id, part } = await portuguese();
    const others = (await read(teacher(MARCOS))).classes[0]!;
    const third = part('primeira', 3).id;
    const save = (
      of: string,
      assessment: string,
      person: PortalPersonV1,
      from: MarkV1,
      to: MarkV1,
    ) =>
      change(
        {
          operation: 'marks',
          id: of,
          marks: [{ part: assessment, student: ANA, from, to }],
        },
        person,
      );
    const named = async () =>
      (
        await school.query<{ students: number[] }>(
          `SELECT student_ids AS students FROM student_portal.revision_event WHERE cause='marks'
          ORDER BY split_part(data_version,':',2)::numeric DESC LIMIT 1`,
        )
      ).rows[0]!.students.map(String);
    await type(ANA, null, 6);
    expect(await named()).toEqual([ANA]);
    await closeTerm(1, schoolDayV1(-1));
    await closeTerm(2, schoolDayV1(-1));
    // The first grade of a subject in the 3º, and the last one to go: who left the school has a page too.
    const everybody = [ANA, BIA, `${YEAR}0003`];
    expect(await save(id, third, teacher(HELENA), null, 'NF')).toMatchObject({ state: 'saved' });
    expect(await named()).toEqual([ANA]);
    await save(id, third, teacher(HELENA), 'NF', 6);
    expect(await named()).toEqual(everybody);
    await save(id, third, teacher(HELENA), 6, 7);
    expect(await named()).toEqual([ANA]);
    const ofMarcos = others.parts.find(({ kind, term }) => kind === 'primeira' && term === 3)!.id;
    await save(others.id, ofMarcos, teacher(MARCOS), null, 5);
    expect(await named()).toEqual(everybody);
    await save(id, third, teacher(HELENA), 7, null);
    expect(await named()).toEqual(everybody);
  });
  it('never writes over a grade the teacher did not see', async () => {
    await type(ANA, null, 8);
    await type(ANA, 8, 6, { ...OFFICE, as: HELENA.id });
    const { part } = await portuguese();
    expect(await type(ANA, 8, 5)).toEqual({
      state: 'saved',
      conflicts: [
        {
          part: part('primeira').id,
          student: ANA,
          now: 6,
          by: { name: 'Secretaria Inventada', as: 'office', at: expect.any(String) },
        },
      ],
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
  it('is made once when it is asked for again because the answer was lost', async () => {
    const first = await create({ max: 10 });
    expect(await create({ max: 10 })).toEqual(first);
    const [subject] = (await read()).classes;
    expect(subject!.parts.filter(({ kind }) => kind === 'atividade')).toHaveLength(1);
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
      change({ operation: 'activity', id, also: [], part: activity, ...edited, max });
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

describe('several classes at once', () => {
  /** The 6A and the 6B, both of Helena. */
  const twoClasses = async () => {
    await openSecondClass('101', 'HELENA DUARTE');
    return (await read()).classes.map(({ id }) => id) as [string, string];
  };
  const activity = (id: string, also: string[], max: number, part: string | null = null) =>
    change({
      operation: 'activity',
      id,
      also,
      part,
      term: 1,
      name: 'Mapa',
      max,
      from: `${YEAR}-04-16`,
      to: null,
    });
  const activities = async () =>
    (await read()).classes.map(({ parts }) =>
      parts.filter(({ kind }) => kind === 'atividade').map(({ max }) => max),
    );

  it('makes the same activity in all of them, or in none', async () => {
    const [first, second] = await twoClasses();
    const made = await activity(first, [second, first, second], 10);
    expect(made).toMatchObject({ state: 'saved' });
    expect(Object.keys((made as { parts: object }).parts)).toEqual([first, second]);
    expect(await activities()).toEqual([[10], [10]]);
    // Six more fit in the first and, with one more there already, not in the second.
    await activity(second, [], 3);
    expect(await activity(first, [second], 6)).toEqual({
      state: 'refused',
      reason: 'over-balance',
      at: second,
    });
    expect(await activities()).toEqual([[10], [10, 3]]);
    // Of another teacher, or to change the ones that exist: none.
    const [marcos] = (await read(teacher(MARCOS))).classes;
    expect(await activity(first, [marcos!.id], 1)).toMatchObject({ reason: 'not-yours' });
    const { part } = await portuguese();
    expect(await activity(first, [second], 1, part('atividade').id)).toMatchObject({
      reason: 'invalid',
    });
  });

  it('finds the activities the school left ready only in a class just given, in the trimesters still to close', async () => {
    await school.exec(`INSERT INTO gradebook.atividade_padrao(ano,trimestre,posicao,nome,maximo)
      SELECT ${YEAR},t,1,'Caderno',2000 FROM generate_series(1,3) t`);
    await closeTerm(1, schoolDayV1(-1));
    await twoClasses();
    const ready = (await read()).classes.map(({ code, parts }) => [
      code,
      parts.filter(({ kind }) => kind === 'atividade').map(({ term, name }) => `${term} ${name}`),
    ]);
    // In the one there already, the teacher may have taken them away.
    expect(ready).toEqual([
      ['6A', []],
      ['6B', ['2 Caderno', '3 Caderno']],
    ]);
  });
  it('says what the assessments are worth when the school leaves it to the teachers', async () => {
    const [first, second] = await twoClasses();
    const worth = (points: number, also: string[] = [], term: 1 | 2 = 1) =>
      change({ operation: 'assessments', id: first, also, term, first: points });
    expect(await worth(10)).toEqual({ state: 'refused', reason: 'by-school' });
    expect(await read()).toMatchObject({ assessmentsBySchool: true });
    await school.exec('UPDATE gradebook.ano_letivo SET avaliacoes_da_escola=false');
    expect(await read()).toMatchObject({ assessmentsBySchool: false });

    // Always what the school gives the two together, and the parallel test as much as they are worth.
    expect(await worth(10, [second])).toMatchObject({ state: 'saved' });
    const now = async () =>
      (await read()).classes.map(({ parts }) =>
        parts.filter(({ term }) => term === 1).map(({ max }) => max),
      );
    expect(await now()).toEqual([
      [10, 3.5, 13.5],
      [10, 3.5, 13.5],
    ]);
    expect(await worth(13.5)).toEqual({ state: 'refused', reason: 'invalid' });
    expect(await worth(8, [], 2)).toEqual({ state: 'refused', reason: 'not-started' });

    // Never under a grade already typed, in any of the classes.
    await seedStudentV1(school, 4, { [YEAR]: null });
    await school.exec(
      `UPDATE gradebook.vinculo SET turma_id=${SECOND_CLASS} WHERE aluno_id=${YEAR}0004`,
    );
    const there = (await read()).classes[1]!.parts.find(({ kind }) => kind === 'primeira')!.id;
    const marks = [{ part: there, student: `${YEAR}0004`, from: null, to: 9 }];
    expect(await change({ operation: 'marks', id: second, marks })).toEqual({ state: 'saved' });
    expect(await worth(8.5, [second])).toEqual({
      state: 'refused',
      reason: 'over-maximum',
      at: second,
    });
    expect(await now()).toEqual([
      [10, 3.5, 13.5],
      [10, 3.5, 13.5],
    ]);
  });
});

describe('the final recoveries', () => {
  const recoveries = async (person = teacher(HELENA)) =>
    readRecoveriesV1(database(), person, (await portuguese()).id);
  const recover = async (
    term: 1 | 2 | 3,
    from: RecoveryMarkV1,
    to: RecoveryMarkV1,
    person = teacher(HELENA),
  ) => {
    const { id } = await portuguese();
    return change(
      { operation: 'recoveries', id, marks: [{ student: ANA, term, from, to }] },
      person,
    );
  };
  /** Ana ends with 18 of 30, 10 of 30 and 20 of 40; Bia, with 60 of the 100. */
  const grade = async () => {
    const { id } = await portuguese();
    await school.exec(`INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao)
        VALUES (${id},1,11,16500,'CADERNO'),(${id},2,11,16500,'CADERNO'),(${id},3,11,22000,'CADERNO');
      INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
        SELECT i.id,x.student,x.value FROM gradebook.instrumento i JOIN (VALUES
          (${ANA},1,1,8500),(${ANA},1,2,5000),(${ANA},1,11,4500),(${ANA},2,1,5000),(${ANA},2,2,5000),
          (${ANA},3,1,13000),(${ANA},3,2,5000),(${ANA},3,11,2000),(${BIA},1,1,8500),(${BIA},1,2,5000),
          (${BIA},1,11,16500),(${BIA},2,1,8500),(${BIA},2,2,5000),(${BIA},2,11,16500)) x(student,term,slot,value)
          ON i.trimestre=x.term AND i.slot=x.slot WHERE i.oferta_id=${id}`);
  };
  const ana = {
    id: ANA,
    number: 1,
    name: 'ESTUDANTE INVENTADO 1',
    terms: [{ grade: 18 }, { grade: 10, recovery: null }, { grade: 20, recovery: null }],
    total: 48,
    after: null,
    result: 'to-come',
  };

  it('opens as the 3º trimestre closes, for who the Centro sends to it, only below the minimum', async () => {
    await grade();
    expect(await recoveries()).toEqual([]);
    expect(await recover(2, null, 20)).toEqual({ state: 'refused', reason: 'not-started' });
    await closeTerm(3, schoolDayV1(-1));
    expect((await read()).recovery).toEqual({ closesOn: null, state: 'open' });
    expect(await recoveries()).toEqual([ana]);
    expect(await recover(1, null, 20)).toEqual({ state: 'refused', reason: 'no-recovery' });
    expect(await recover(2, null, 30.5)).toEqual({ state: 'refused', reason: 'over-maximum' });
    await expect(
      readRecoveriesV1(database(), teacher(MARCOS), (await portuguese()).id),
    ).rejects.toThrow('not-yours');
  });

  it('takes the place of the trimester and says how the year ends, there and in the Centro', async () => {
    await grade();
    await closeTerm(3, schoolDayV1(-1));
    expect(await recover(2, null, 30)).toMatchObject({
      state: 'saved',
      recoveries: { students: [{ result: 'to-come', after: null }], conflicts: [] },
    });
    // 18 + 30 + 12.
    expect(await recover(3, null, 12)).toMatchObject({
      recoveries: { students: [{ result: 'passed', after: 60, total: 48 }] },
    });
    const centro = async () => {
      const answer = await readRelationalPerformanceV2(database(), {
        transportVersion: 2,
        operation: 'cell-detail',
        year: YEAR,
        classId: YEAR,
        studentId: Number(ANA),
        offerId: Number((await portuguese()).id),
        period: 'annual',
        mode: 'recovery',
        wholeYear: true,
      });
      return 'recoveryTotal' in answer ? answer.recoveryTotal : answer;
    };
    expect(await centro()).toMatchObject({ valueMilli: 60_000, level: 'at-or-above' });
    // Asked again it changes nothing; missed, it fails the year; and it may be taken back.
    expect(await recover(3, null, 12)).toMatchObject({ recoveries: { conflicts: [] } });
    expect(await recover(3, 12, 'NC')).toMatchObject({
      recoveries: { students: [{ result: 'missed', after: null }] },
    });
    expect(await centro()).toMatchObject({ state: 'no-show' });
    expect(await recover(3, 'NC', null)).toMatchObject({
      recoveries: { students: [{ result: 'to-come' }] },
    });
    const { rows } = await school.query(
      'SELECT trimestre,slot,antes,depois FROM gradebook.nota_mudanca ORDER BY id',
    );
    expect(rows).toEqual([
      { trimestre: 2, slot: 0, antes: null, depois: '30000' },
      { trimestre: 3, slot: 0, antes: null, depois: '12000' },
      { trimestre: 3, slot: 0, antes: '12000', depois: 'NC' },
      { trimestre: 3, slot: 0, antes: 'NC', depois: null },
    ]);
  });

  it('is known of everybody at once, by the same calculation, and only in their own classes', async () => {
    const finals = (person = teacher(HELENA)) => readFinalsV1(database(), person);
    await grade();
    expect(await finals()).toEqual({});
    await closeTerm(3, schoolDayV1(-1));
    const { classes } = await read();
    const { id } = await portuguese();
    const bia = { result: 'direct', total: 60 };
    const now = async () => (await finals())[id];
    expect(Object.keys(await finals()).sort()).toEqual(classes.map((one) => one.id).sort());
    const ana = (result: string, total: number, ...marks: RecoveryMarkV1[]) => ({
      [ANA]: { result, total, taken: marks.map((mark, at) => ({ term: at + 2, mark })) },
      [BIA]: bia,
    });
    expect(await now()).toEqual(ana('to-come', 48, null, null));
    await recover(2, null, 30);
    await recover(3, null, 12);
    expect(await now()).toEqual(ana('passed', 60, 30, 12));
    await recover(3, 12, 11.5);
    expect(await now()).toEqual(ana('failed', 59.5, 30, 11.5));
    await recover(3, 11.5, 'NC');
    expect(await now()).toEqual(ana('missed', 48, 30, 'NC'));
    expect(Object.keys(await finals(teacher(MARCOS)))).not.toContain(id);
    // Who is "Não reprova" passes with any grade, and an assisted student has no end by the grades.
    await school.exec(`UPDATE gradebook.vinculo SET situacao=1 WHERE aluno_id=${ANA}`);
    await school.exec(`UPDATE gradebook.vinculo SET situacao=2 WHERE aluno_id=${BIA}`);
    expect(await now()).toEqual({ [ANA]: { result: 'direct', total: 48 } });
    expect(await recoveries()).toEqual([]);
  });

  it('never writes over what somebody else typed, and stops on its own day', async () => {
    await grade();
    await closeTerm(3, schoolDayV1(-1));
    await recover(2, null, 25, { ...OFFICE, as: HELENA.id });
    expect(await recover(2, null, 30)).toMatchObject({
      recoveries: {
        conflicts: [{ part: '2', student: ANA, now: 25, by: { as: 'office' } }],
        students: [{ terms: [{ grade: 18 }, { recovery: 25 }, { recovery: null }] }],
      },
    });
    await closeTerm(4, schoolDayV1(-1));
    expect((await read()).recovery.state).toBe('closed');
    expect(await recover(2, 25, 30)).toEqual({ state: 'refused', reason: 'closed' });
    const { id } = await portuguese();
    await school.exec(
      `INSERT INTO gradebook.prazo_liberado SELECT ${id},4,'${schoolDayV1(0)}',gen_random_uuid()`,
    );
    expect(await recover(2, 25, 30)).toMatchObject({ state: 'saved' });
  });

  it('is not of who the regimento failed', async () => {
    await grade();
    await school.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=5');
    // The regimento counts once every subject has a grade of the 3º: her other one has none above it.
    const [other] = (await read(teacher(MARCOS))).classes;
    await school.exec(`INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
      SELECT id,${ANA},1000 FROM gradebook.instrumento WHERE oferta_id=${other!.id} AND trimestre=3 AND slot=1`);
    await closeTerm(3, schoolDayV1(-1));
    expect(await recoveries()).toEqual([
      { ...ana, terms: [{ grade: 18 }, { grade: 10 }, { grade: 20 }], result: 'regiment' },
    ]);
    const { id } = await portuguese();
    expect((await readFinalsV1(database(), teacher(HELENA)))[id]![ANA]).toEqual({
      result: 'regiment',
      total: 48,
    });
    expect(await recover(2, null, 20)).toEqual({ state: 'refused', reason: 'no-recovery' });
  });
});

describe('the second assessment of every class at once', () => {
  const list = (term: 1 | 2 | 3 = 1) =>
    database().transaction((tx) => readSecondAssessmentV1(tx, YEAR, term));
  const send = (marks: readonly MarkChangeV1[], term: 1 | 2 | 3 = 1) =>
    database().transaction(async (tx) => {
      await lockResetWriterV1(tx, YEAR);
      return saveSecondAssessmentV1(
        tx,
        YEAR,
        { operation: 'second-assessment', term, marks },
        OFFICE,
      );
    });
  const partOf = async (subject: string, code = '6A') =>
    (await list())
      .find((group) => group.code === code)!
      .subjects.find(({ name }) => name === subject)!.part;

  it('goes in for all of them, with who sent it, and only once', async () => {
    const [group] = await list();
    expect(group).toMatchObject({
      code: '6A',
      subjects: [
        { name: 'MATEMÁTICA', max: 5 },
        { name: 'PORTUGUÊS', max: 5 },
      ],
      students: [
        { id: ANA, number: 1, name: 'ESTUDANTE INVENTADO 1', marks: {} },
        { id: BIA, number: 2, marks: {} },
      ],
    });
    const [maths, portugueseOf] = group!.subjects.map(({ part }) => part) as [string, string];
    const marks: MarkChangeV1[] = [
      { part: maths, student: ANA, from: null, to: 4.5 },
      { part: portugueseOf, student: ANA, from: null, to: 3 },
      { part: portugueseOf, student: BIA, from: null, to: 'NF' },
    ];
    expect(await send(marks)).toBe(true);
    expect(await send(marks)).toBe(true);
    expect((await list())[0]!.students.map((student) => student.marks)).toEqual([
      { [maths]: { mark: 4.5 }, [portugueseOf]: { mark: 3 } },
      { [portugueseOf]: { mark: 'NF' } },
    ]);
    const history = await database().transaction((tx) =>
      readMarkHistoryV1(tx, YEAR, { classId: null, subject: null, teacher: null, before: null }),
    );
    expect(history).toHaveLength(3);
    expect(history[0]).toMatchObject({ by: OFFICE.name, office: true, part: 'Avaliação 2' });
    // The teacher has it, and may still correct it.
    const [subject] = (await read()).classes;
    expect(subject!.students.map(({ marks: own }) => own[portugueseOf])).toEqual([3, 'NF']);
  });

  it('saves nothing when one of them no longer fits', async () => {
    const part = await partOf('PORTUGUÊS');
    const good: MarkChangeV1 = { part, student: ANA, from: null, to: 4 };
    const { part: partOfPortal } = await portuguese();
    for (const bad of [
      { ...good, student: BIA, to: 5.5 }, // over what it is worth
      { ...good, student: BIA, from: 2 }, // another grade was seen
      { ...good, student: `${YEAR}0003` }, // transferred
      { ...good, student: BIA, part: partOfPortal('primeira').id }, // the first assessment
      { ...good, student: BIA, part: partOfPortal('segunda', 2).id }, // another trimester
    ] as MarkChangeV1[])
      expect(await send([good, bad])).toBe(false);
    expect(await send([{ ...good, part: partOfPortal('segunda', 2).id }], 2)).toBe(false);
    expect(await kept()).toEqual([]);
  });

  it('shows the grade that came from the class the student left', async () => {
    await send([{ part: await partOf('PORTUGUÊS'), student: ANA, from: null, to: 4 }]);
    await openSecondClass('102', 'MARCOS TAVARES');
    await moveAna();
    const classes = await list();
    expect(classes.map(({ code, students }) => [code, students.map(({ id }) => id)])).toEqual([
      ['6A', [BIA]],
      ['6B', [ANA]],
    ]);
    expect(classes[1]!.students[0]!.marks).toEqual({
      [classes[1]!.subjects[0]!.part]: { mark: 4, code: '6A' },
    });
  });
});

it('shows a teacher only the photos of the students of their own classes', async () => {
  const subject = (year: number, student: string) => ({
    source: 'gradebook' as const,
    academicYear: year,
    studentIds: [Number(student)],
  });
  const sees = (person: PortalPersonV1, ...subjects: ReturnType<typeof subject>[]) =>
    teachesAllV1(database(), person, subjects);
  await seedStudentV1(school, 4, { [YEAR]: null });
  await openSecondClass('102', 'MARCOS TAVARES');
  await school.exec(
    `UPDATE gradebook.vinculo SET turma_id=${SECOND_CLASS} WHERE aluno_id=${YEAR}0004`,
  );
  expect(await sees(teacher(HELENA), subject(YEAR, ANA), subject(YEAR, BIA))).toBe(true);
  // One of another class, of another year, or by an account of the Portal do Aluno: none.
  expect(await sees(teacher(HELENA), subject(YEAR, ANA), subject(YEAR, `${YEAR}0004`))).toBe(false);
  expect(await sees(teacher(MARCOS), subject(YEAR, `${YEAR}0004`))).toBe(true);
  expect(await sees(teacher(HELENA), subject(YEAR - 1, ANA))).toBe(false);
  await school.exec('UPDATE gradebook.painel_professores SET portal_aberto=false');
  await expect(sees(teacher(HELENA), subject(YEAR, ANA))).rejects.toThrow(TeachersPortalClosedV1);
});

describe('the godparents of a class (BN-DEC-196)', () => {
  const NOT_ONE = { state: 'refused', reason: 'not-godparent' };
  const sit = async (person = teacher(HELENA)) => {
    const [subject] = (await read(person)).classes;
    return change({ operation: 'seats', id: subject!.id, seats: [null, BIA, ANA] }, person);
  };
  const seats = async (person = teacher(MARCOS)) => (await read(person)).classes[0]!.seats;
  const chosen = async () => {
    const { classes } = await openTeachersPanelV1(database(), YEAR, null);
    return classes.find(({ code }) => code === '6A')!.godparents;
  };

  it('are the only ones who arrange it, also through the history and in their place', async () => {
    expect(await sit()).toEqual(NOT_ONE);
    await choose([HELENA]);
    expect(await sit(teacher(MARCOS))).toEqual(NOT_ONE);
    expect(await sit({ ...OFFICE, as: MARCOS.id })).toEqual(NOT_ONE);
    expect(await seats()).toEqual([]);
    expect(await sit()).toEqual({ state: 'saved' });
    // Everybody else sees it, and who it was.
    const [theirs] = (await read(teacher(MARCOS))).classes;
    expect(theirs).toMatchObject({
      seats: [null, BIA, ANA],
      godparents: [{ oid: HELENA.id, name: HELENA.name }],
    });
    await choose([MARCOS]);
    expect(await sit()).toEqual(NOT_ONE);
    expect(await sit({ ...OFFICE, as: MARCOS.id })).toEqual({ state: 'saved' });
    await choose([]);
    expect(await sit(teacher(MARCOS))).toEqual(NOT_ONE);
    expect(await seats()).toEqual([null, BIA, ANA]);
  });
  it('are of that class alone', async () => {
    await choose([HELENA]);
    await openSecondClass('101', 'HELENA DUARTE');
    const other = (await read()).classes.find(({ code }) => code === '6B')!;
    expect(other.godparents).toEqual([]);
    expect(await change({ operation: 'seats', id: other.id, seats: [] })).toEqual(NOT_ONE);
    // Nobody is one of a class they do not teach.
    await expect(choose([MARCOS], String(SECOND_CLASS))).rejects.toMatchObject({ status: 409 });
  });
  it('are changed only by who saw the ones there are, and that stays in the history of the class', async () => {
    await choose([HELENA]);
    await expect(choose([MARCOS], String(YEAR), [])).rejects.toMatchObject({ status: 409 });
    expect(await chosen()).toEqual([HELENA.id]);
    await choose([HELENA, MARCOS]);
    // Asked again, as when the answer is lost on the way, it is the same change.
    await choose([HELENA, MARCOS], String(YEAR), [HELENA]);
    const { id } = await portuguese();
    const told = (await readClassHistoryV1(database(), teacher(HELENA), id)).filter(
      ({ kind }) => kind === 'godparents',
    );
    expect(told).toMatchObject([
      { before: [HELENA.name], after: [HELENA.name, MARCOS.name] },
      { before: null, after: [HELENA.name] },
    ]);
  });
  it('are three at most, each once', async () => {
    const oids = (numbers: number[]) =>
      teachersPanelChangeSchemaV1.safeParse({
        operation: 'godparents',
        classId: String(YEAR),
        before: [],
        oids: numbers.map((number) => account(number, '').id),
      }).success;
    expect([oids([]), oids([1, 2, 3]), oids([1, 2, 3, 4]), oids([1, 1])]).toEqual([
      true,
      true,
      false,
      false,
    ]);
    // Not by the database either.
    const place = (at: number, { id }: typeof HELENA) =>
      school.exec(`INSERT INTO gradebook.padrinho VALUES (${YEAR},${at},'${id}','${OFFICE.oid}')`);
    await expect(place(4, HELENA)).rejects.toThrow(/padrinho_vaga_check/u);
    await place(1, HELENA);
    await expect(place(2, HELENA)).rejects.toThrow(/padrinho_turma_id_oid_key/u);
    await expect(place(1, MARCOS)).rejects.toThrow(/padrinho_pkey/u);
  });
  it('are no longer once they stop teaching it', async () => {
    await choose([MARCOS, HELENA]);
    expect(await chosen()).toEqual([MARCOS.id, HELENA.id]);
    const { id } = await portuguese();
    await seedGridV1(school, YEAR, [
      ['LÍNGUA PORTUGUESA', { sourceId: '102', name: 'MARCOS TAVARES' }],
      ['MATEMÁTICA', { sourceId: '102', name: 'MARCOS TAVARES' }],
    ]);
    expect(await chosen()).toEqual([MARCOS.id]);
    expect(await change({ operation: 'seats', id, seats: [ANA] })).toMatchObject({
      state: 'refused',
    });
  });
});

describe('the class and the school', () => {
  it('keeps one map for the class', async () => {
    const { id } = await portuguese();
    await choose([HELENA]);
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
    await openSecondClass('101', 'HELENA DUARTE');
    const other = (await read()).classes.find(({ code }) => code === '6B')!.id;
    const book = (lesson: number, of = id) =>
      change({ operation: 'book', id: of, resource: 'video', day: monday, lesson });
    expect(await book(2)).toEqual({ state: 'refused', reason: 'not-yours' });
    const booked = await book(1);
    expect(booked).toMatchObject({ state: 'saved' });
    // The same lesson asked again, its answer lost, is the same booking; another class finds it taken.
    expect(await book(1)).toEqual(booked);
    expect(await book(1, other)).toEqual({ state: 'refused', reason: 'taken' });
    const [booking] = (await read(teacher(MARCOS))).bookings;
    expect(booking).toMatchObject({
      day: monday,
      lesson: 1,
      teacher: 'Helena Duarte',
      code: '6A',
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

describe('a student who changes class', () => {
  const NEW_CLASS = SECOND_CLASS;
  const marcos = teacher(MARCOS);
  /** Ana, out of Helena's 6A and into the 6B, where Marcos teaches the same subject. */
  const move = async () => {
    await create();
    await type(ANA, null, 6);
    const { id, part } = await portuguese();
    const caderno = part('atividade').id;
    await change({
      operation: 'marks',
      id,
      marks: [{ part: caderno, student: ANA, from: null, to: 4 }],
    });
    await openSecondClass('102', 'MARCOS TAVARES');
    await moveAna();
  };
  const anaIn = async (person: PortalPersonV1, code: string) =>
    (await read(person)).classes
      .find((item) => item.code === code && item.subject === 'PORTUGUÊS')!
      .students.find(({ id }) => id === ANA);

  it('brings the grades to the new class, with who gave them', async () => {
    await move();
    const ana = await anaIn(marcos, '6B');
    expect(ana!.move).toEqual({
      way: 'from',
      code: '6A',
      teacher: 'HELENA DUARTE',
      day: schoolDayV1(0),
    });
    expect(ana!.elsewhere).toEqual(
      expect.arrayContaining([
        { term: 1, part: 'first', points: 6, worth: 8.5 },
        { term: 1, part: 'activities', points: 4, worth: 5 },
      ]),
    );
  });
  it('counts them in the Banco de Notas as part of the new class', async () => {
    await move();
    const { id, parts } = (await read(marcos)).classes.find(
      ({ code, subject }) => code === '6B' && subject === 'PORTUGUÊS',
    )!;
    const second = parts.find(({ kind, term }) => kind === 'segunda' && term === 1)!.id;
    const first = parts.find(({ kind, term }) => kind === 'primeira' && term === 1)!.id;
    await change(
      {
        operation: 'marks',
        id,
        marks: [
          { part: second, student: ANA, from: null, to: 3 },
          { part: first, student: ANA, from: null, to: 5 },
        ],
      },
      marcos,
    );
    const answer = await readRelationalPerformanceV2(database(), {
      transportVersion: 2,
      operation: 'student-detail',
      year: YEAR,
      classId: NEW_CLASS,
      studentId: Number(ANA),
      period: 1,
      mode: 'regular',
      detail: true,
    });
    if (answer.state !== 'ready' || answer.operation !== 'student-detail')
      throw new Error(answer.state);
    const [term] = answer.trajectory[0]!.detail!;
    // The 6 of the 6A and the 5 of the 6B stop at 8,5; 3 of the 2ª avaliação; 4 of activities.
    expect(term.regular.valueMilli).toBe(15_500);
    expect(term.instruments.filter(({ valueMilli }) => valueMilli !== null)).toEqual([
      { slot: 1, label: 'Avaliação 1', maximumMilli: 8500, valueMilli: 8500 },
      { slot: 2, label: 'Avaliação 2', maximumMilli: 5000, valueMilli: 3000 },
      { slot: 21, label: 'Atividades do 6A', maximumMilli: 5000, valueMilli: 4000 },
    ]);
  });
  it('leaves the student with the teacher of before for that trimester alone, until there is nothing left', async () => {
    await move();
    expect((await anaIn(teacher(HELENA), '6A'))!.move).toMatchObject({
      way: 'to',
      code: '6B',
      teacher: 'MARCOS TAVARES',
      term: 1,
    });
    const { id, part } = await portuguese();
    const say = (term: number, to: MarkV1) =>
      change({
        operation: 'marks',
        id,
        marks: [{ part: part('segunda', term).id, student: ANA, from: null, to }],
      });
    expect(await say(1, 4.5)).toEqual({ state: 'saved' });
    expect((await anaIn(marcos, '6B'))!.elsewhere).toContainEqual({
      term: 1,
      part: 'second',
      points: 4.5,
      worth: 5,
    });
    expect(await say(2, 4)).toEqual({ state: 'refused', reason: 'not-yours' });

    expect(await change({ operation: 'settle', id, student: ANA })).toEqual({ state: 'saved' });
    expect(await anaIn(teacher(HELENA), '6A')).toBeUndefined();
    expect(await type(ANA, 6, 7)).toEqual({ state: 'refused', reason: 'not-yours' });
    // What was typed there still counts.
    expect((await anaIn(marcos, '6B'))!.elsewhere).toHaveLength(3);

    // There was one after all.
    expect(await change({ operation: 'unsettle', id, student: ANA })).toEqual({ state: 'saved' });
    expect((await anaIn(teacher(HELENA), '6A'))!.move).toMatchObject({ way: 'to', code: '6B' });
    expect(await type(ANA, 6, 7)).toEqual({ state: 'saved' });
    const settled = (await readClassHistoryV1(database(), teacher(HELENA), id)).filter(
      ({ kind }) => kind === 'settled',
    );
    expect(settled).toMatchObject([
      { student: ANA, isBack: true },
      { student: ANA, isBack: false },
    ]);
    // Nobody was let go a second time, nor may be brought back after the trimester closed.
    const again = { operation: 'unsettle', id, student: ANA } as const;
    expect(await change(again)).toEqual({ state: 'refused', reason: 'not-yours' });
    await change({ operation: 'settle', id, student: ANA });
    await school.exec(`UPDATE gradebook.entrada_turma SET em='${schoolDayV1(-9)}'`);
    await closeTerm(1, schoolDayV1(-5));
    expect(await change(again)).toEqual({ state: 'refused', reason: 'closed' });
  });
  it('notes who changes class as the list of the Smecel says so, with the lessons going', async () => {
    const listed = (id: number) =>
      `'44444444-4444-4444-8444-${String(id).padStart(12, '0')}'::uuid`;
    const goesTo = (student: string, classId: number) =>
      school.exec(`SET session_replication_role=replica;
        UPDATE gradebook.student_source_observation_v1 SET report_class_id=${listed(classId)}
          WHERE source_id=md5('r${student}')::uuid; SET session_replication_role=origin`);
    const [FROM_OUTSIDE, FIRST_OF_THE_CLASS] = [`${YEAR}0004`, `${YEAR}0005`];
    await seedStudentV1(school, 4, { [YEAR]: null });
    await seedStudentV1(school, 5, { [YEAR]: null });
    await school.exec(`DELETE FROM gradebook.vinculo WHERE aluno_id IN (${FROM_OUTSIDE},${FIRST_OF_THE_CLASS});
      INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
        VALUES (${NEW_CLASS},${YEAR},'6B','6º ANO B',6,'MATUTINO');
      INSERT INTO gradebook.student_report_class_v1(id,academic_year,label,class_key,shift,shift_key,stage_label,stage,gradebook_class_id)
        SELECT v.id,${YEAR},v.code,v.code,'MATUTINO','MATUTINO','6º ANO',6,v.class_id
        FROM (VALUES (${listed(YEAR)},'6A',${YEAR}),(${listed(NEW_CLASS)},'6B',${NEW_CLASS})) v(id,code,class_id);`);
    for (const student of [ANA, BIA, `${YEAR}0003`, FROM_OUTSIDE]) await goesTo(student, YEAR);
    await goesTo(ANA, NEW_CLASS);
    await goesTo(FIRST_OF_THE_CLASS, NEW_CLASS);
    const place = () =>
      database().transaction(async (tx) => {
        await lockResetWriterV1(tx, YEAR);
        await placeStudentsV1(tx, YEAR);
      });
    const entries = async () =>
      (
        await school.query(
          `SELECT aluno_id::text AS student,turma_id AS "to",de_turma_id AS "from",em::text AS day
          FROM gradebook.entrada_turma ORDER BY aluno_id`,
        )
      ).rows;
    await place();
    const noted = [
      { student: ANA, to: NEW_CLASS, from: YEAR, day: schoolDayV1(0) },
      { student: FROM_OUTSIDE, to: YEAR, from: null, day: schoolDayV1(0) },
    ];
    expect(await entries()).toEqual(noted);
    // The same list again changes nothing.
    await school.exec(`UPDATE gradebook.entrada_turma SET em='${schoolDayV1(-1)}'`);
    await place();
    expect(await entries()).toEqual(noted.map((entry) => ({ ...entry, day: schoolDayV1(-1) })));
  });
  it('takes the student away from the class of before when the trimester closes', async () => {
    await move();
    await school.exec(`UPDATE gradebook.entrada_turma SET em='${schoolDayV1(-3)}'`);
    await closeTerm(1, schoolDayV1(-1));
    expect(await anaIn(teacher(HELENA), '6A')).toBeUndefined();
    expect(await anaIn(marcos, '6B')).toBeDefined();
    // Open again for the class, whoever left it is there again to have the grade that was missing.
    await school.exec(`INSERT INTO gradebook.prazo_liberado(oferta_id,trimestre,ate,por)
      SELECT id,1,'${schoolDayV1(1)}',gen_random_uuid() FROM gradebook.oferta WHERE turma_id=${YEAR}`);
    expect(await anaIn(teacher(HELENA), '6A')).toMatchObject({ move: { way: 'to', term: 1 } });
    expect(await type(ANA, 6, 7)).toEqual({ state: 'saved' });
  });
  it('is there once when the student left the same class twice, as of the last time', async () => {
    await move();
    await school.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
        VALUES (901,${YEAR},'6C','6º ANO C',6,'MATUTINO');
      UPDATE gradebook.entrada_turma SET em='${schoolDayV1(-2)}';
      UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=901 WHERE aluno_id=${ANA} AND turma_id=${NEW_CLASS};
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id) VALUES (${YEAR},901,1,${ANA},7,${YEAR});
      INSERT INTO gradebook.entrada_turma(aluno_id,turma_id,de_turma_id,em) VALUES (${ANA},901,${YEAR},'${schoolDayV1(0)}')`);
    const [subject] = (await read()).classes;
    expect(subject!.students.filter(({ id }) => id === ANA)).toMatchObject([
      { move: { way: 'to', code: '6C', day: schoolDayV1(0) } },
    ]);
  });
  it('shows whoever left what their activity of before came to be worth', async () => {
    await move();
    const { id, part } = await portuguese();
    const { id: caderno } = part('atividade');
    await change({
      operation: 'activity',
      id,
      also: [],
      part: caderno,
      term: 1,
      name: 'Caderno',
      max: 6,
      from: `${YEAR}-04-16`,
      to: null,
    });
    const { rows } = await school.query<{ brought: { slot: number; maximum: number }[] }>(
      `SELECT jsonb_path_query_first(payload_json,'$.offers[*].brought') AS brought FROM student_portal.publication_source_v2
      WHERE student_id=${ANA} ORDER BY revision DESC LIMIT 1`,
    );
    expect(rows[0]!.brought).toContainEqual(expect.objectContaining({ slot: 21, maximum: 6000 }));
  });
  it('lets the teacher type the closed trimesters of who came from outside the school', async () => {
    await closeTerm(1, schoolDayV1(-2));
    expect(await type(BIA, null, 5)).toEqual({ state: 'refused', reason: 'closed' });
    await school.exec(`INSERT INTO gradebook.entrada_turma(aluno_id,turma_id,em)
      VALUES (${BIA},${YEAR},'${schoolDayV1(-1)}')`);
    expect(await type(BIA, null, 5)).toEqual({ state: 'saved' });
    expect(await type(ANA, null, 5)).toEqual({ state: 'refused', reason: 'closed' });
    // The year is over with its last trimester.
    await closeTerm(3, schoolDayV1(-1));
    expect(await type(BIA, 5, 6)).toEqual({ state: 'refused', reason: 'closed' });
  });
});

it('keeps who changed each grade, from the newest, a page at a time', async () => {
  await type(ANA, null, 6);
  await type(ANA, 6, 'NF', { ...OFFICE, as: HELENA.id });
  await type(BIA, null, 7.5);
  await type(BIA, 7.5, null);
  const read = (asked: Partial<Parameters<typeof readMarkHistoryV1>[2]> = {}) =>
    database().transaction((tx) =>
      readMarkHistoryV1(tx, YEAR, {
        classId: null,
        subject: null,
        teacher: null,
        before: null,
        ...asked,
      }),
    );
  const all = await read();
  expect(
    all.map(({ by, office, student, before, after }) => [by, office, student, before, after]),
  ).toEqual([
    ['Helena Duarte', false, 'ESTUDANTE INVENTADO 2', 7.5, null],
    ['Helena Duarte', false, 'ESTUDANTE INVENTADO 2', null, 7.5],
    ['Secretaria Inventada', true, 'ESTUDANTE INVENTADO 1', 6, 'NF'],
    ['Helena Duarte', false, 'ESTUDANTE INVENTADO 1', null, 6],
  ]);
  expect(all[0]).toMatchObject({ code: '6A', subject: 'PORTUGUÊS', term: 1, part: 'Avaliação 1' });
  expect(await read({ before: all[2]!.id })).toEqual([all[3]]);
  expect(await read({ classId: YEAR, subject: 'MATEMÁTICA' })).toEqual([]);
  // What the administration did in her place is not hers.
  expect(await read({ teacher: HELENA.id })).toEqual([all[0], all[1], all[3]]);
});

it('keeps the teacher’s own notes, which nobody else sees nor changes', async () => {
  const reminders = [{ text: 'Levar os mapas', done: false }];
  expect(await change({ operation: 'reminders', reminders })).toEqual({ state: 'saved' });
  expect((await read()).reminders).toEqual(reminders);
  expect((await read(teacher(MARCOS))).reminders).toEqual([]);
  const inHerPlace = { ...OFFICE, as: HELENA.id };
  expect((await read(inHerPlace)).reminders).toEqual([]);
  expect(await change({ operation: 'reminders', reminders: [] }, inHerPlace)).toEqual({
    state: 'refused',
    reason: 'not-yours',
  });
  expect((await read()).reminders).toEqual(reminders);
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
