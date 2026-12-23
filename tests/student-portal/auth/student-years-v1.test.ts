// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  lastYearV1,
  portalYearsV1,
  readStudentYearsV1,
  schoolYearInCourseV1,
  type StudentYearV1,
} from '../../../server/student-portal/auth/student-years-v1';
import {
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

const year = (academicYear: number, extra: Partial<StudentYearV1> = {}): StudentYearV1 => ({
  academicYear,
  studentId: academicYear,
  name: 'ESTUDANTE INVENTADO',
  classId: academicYear,
  status: null,
  startsOn: `${academicYear}-02-10`,
  started: true,
  ...extra,
});
/** Enrolled for a year whose lessons are still to begin. */
const next = (academicYear: number, extra: Partial<StudentYearV1> = {}) =>
  year(academicYear, { started: false, ...extra });
const opened = (...years: StudentYearV1[]) => {
  const result = portalYearsV1(years);
  return result.state === 'open'
    ? [result.opens.academicYear, result.readable.map((item) => item.academicYear)]
    : result.state;
};

describe('the year the Portal opens', () => {
  it('is the newest whose lessons began, with the ones before still to read', () => {
    expect(opened(year(2026))).toEqual([2026, [2026]]);
    expect(opened(year(2026), year(2028), year(2027))).toEqual([2028, [2028, 2027, 2026]]);
    // Who finished the school goes on reading the last one.
    expect(opened(year(2026), year(2027, { classId: null }))).toEqual([2026, [2026]]);
  });

  it.each([1, 2, 7])('opens to who studies with the situation %s', (status) => {
    expect(opened(year(2026, { status }))).toEqual([2026, [2026]]);
  });

  it.each([3, 4, 5])(
    'closes to who left the school (situation %s), the years before too',
    (left) => {
      expect(opened(year(2026, { status: left }))).toBe('none');
      expect(opened(year(2026), year(2027, { status: left }))).toBe('none');
      // Who came back reads the years they studied, not the one they left.
      expect(opened(year(2026, { status: left }), year(2027))).toEqual([2027, [2027]]);
    },
  );

  it('does not tell of a year before its lessons begin while there is one to open', () => {
    expect(opened(year(2026), next(2027))).toEqual([2026, [2026]]);
    expect(opened(year(2026), next(2027, { startsOn: null }))).toEqual([2026, [2026]]);
  });

  it('makes who only has the next year wait for its first day, or for the calendar', () => {
    expect(portalYearsV1([next(2028), next(2027)])).toEqual({
      state: 'waiting',
      opens: next(2027),
      startsOn: '2027-02-10',
    });
    // Left in 2026 and enrolled again for 2027.
    expect(opened(year(2026, { status: 4 }), next(2027))).toBe('waiting');
    expect(opened(next(2027, { startsOn: null }))).toBe('unscheduled');
    expect(opened(next(2027, { status: 4 }))).toBe('none');
    expect(opened(next(2027, { classId: null }))).toBe('none');
    expect(opened()).toBe('none');
  });

  it('tells an event of who does not enter under the last year of the student that began', () => {
    expect(lastYearV1([year(2027), year(2026)])).toBe(2027);
    expect(lastYearV1([next(2027), year(2026)])).toBe(2026);
    expect(lastYearV1([next(2027)])).toBe(2027);
    expect(lastYearV1([])).toBe(2026);
  });
});

describe("a student's years in the database, under the Portal's own role", () => {
  let pg: PGlite;
  const portal = () => roleSqlV1(pg, 'student_portal_app');
  const read = (uid: string) => readStudentYearsV1(portal(), uid);
  let student: string;

  beforeAll(async () => {
    pg = await schoolDatabaseV1();
    await seedYearV1(pg, 2026, schoolDayV1(-200));
    await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
      VALUES (2,2026,'6B','6º ANO B',6,'VESPERTINO');`);
    student = await seedStudentV1(pg, 1, { 2026: null });
  }, 60_000);
  afterAll(async () => {
    await pg?.close();
  });

  it('has the class and the situation of now, never the class left behind', async () => {
    const own = { academicYear: 2026, studentId: 20260001, startsOn: schoolDayV1(-200) };
    expect(await read(student)).toMatchObject([{ ...own, classId: 2026, status: null }]);
    // "Foi para" (6) is history; "estava no" (7) is the class of now.
    await pg.exec(`UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=2;
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
        VALUES (2026,2,1,20260001,7,2026);`);
    expect(await read(student)).toMatchObject([{ ...own, classId: 2, status: 7 }]);
    await pg.exec(
      'UPDATE gradebook.vinculo SET situacao=4,turma_relacionada_id=NULL WHERE turma_id=2',
    );
    expect(await read(student)).toMatchObject([{ ...own, classId: 2, status: 4 }]);
    await pg.exec('DELETE FROM gradebook.vinculo WHERE turma_id=2');
    expect(await read(student)).toMatchObject([{ ...own, classId: null, status: null }]);
  });

  it('never takes a homonym, and follows the person from one year to the next', async () => {
    const homonym = await seedStudentV1(pg, 2, { 2026: null });
    await pg.exec(`SET session_replication_role=replica;
      UPDATE gradebook.student_source_observation_v1 SET name='HOMÔNIMO INVENTADO';
      SET session_replication_role=origin;`);
    expect((await read(student)).map((item) => [item.name, item.classId])).toEqual([
      ['HOMÔNIMO INVENTADO', null],
    ]);
    expect((await read(homonym)).map((item) => [item.name, item.classId])).toEqual([
      ['HOMÔNIMO INVENTADO', 2026],
    ]);
    expect(await read(crypto.randomUUID())).toEqual([]);
  });

  it('tells which year is in course by the first school day, never by the date alone', async () => {
    const started = async () => {
      const [only] = (await read(both)).filter((item) => item.academicYear === 2027);
      return [only!.started, await schoolYearInCourseV1(portal())];
    };
    await seedYearV1(pg, 2027, null);
    const both = await seedStudentV1(pg, 3, { 2026: null, 2027: null });
    expect(await started()).toEqual([false, 2026]);
    const starts = (day: string) =>
      pg.query(
        'UPDATE student_portal.school_calendar_v1 SET starts_on=$1 WHERE academic_year=2027',
        [day],
      );
    await starts(schoolDayV1(1));
    expect(await started()).toEqual([false, 2026]);
    await starts(schoolDayV1(0));
    expect(await started()).toEqual([true, 2027]);
  });
});
