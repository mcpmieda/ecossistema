// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPerformanceAnalyticsV6 } from '../../../server/gradebook/application/read-models/performance/performance-analytics-v6';
import { createStudentRecordsV1 } from '../../../server/gradebook/application/records/student-records-v1';
import { createAssessmentNamesServiceV1 } from '../../../server/gradebook/application/settings/assessment-names-v1';
import { openAccountsV1 } from '../../../server/student-portal/auth/qr-service-v1';
import { portalStoreV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { ScopedPublicationServiceV2 } from '../../../server/student-portal/publication/scoped-publication-service-v2';
import { scopedSelfV2 } from '../../../server/student-portal/publication/scoped-self-v2';
import { publicationContextV1 } from '../../../server/student-portal/publication/self-projection-reader-v1';
import type { YearPointsV1 } from '../../../shared/gradebook-contracts/settings/year-points-v1';
import {
  gradebookDatabaseV1,
  openPortalV1,
  recordMarksV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';
import { OTHER_POINTS_V1, POINTS_V1 } from '../../support/year-points-v1';

/** 2026 has its grades in workbooks; those of 2027 are typed in the site. */
let school: PGlite;
let student: string;
const OFFICE = { oid: '11111111-1111-4111-8111-111111111111', name: 'Secretaria Inventada' };
const settings = (input: object) =>
  createAssessmentNamesServiceV1(gradebookDatabaseV1(school), OFFICE).execute({
    contractVersion: 1,
    ...input,
  });
const read = (year = 2027) => settings({ operation: 'read', year });
const save = (
  points: YearPointsV1,
  activities: object[] = [],
  year = 2027,
  assessmentsBySchool = true,
) => settings({ operation: 'save-points', year, points, assessmentsBySchool, activities });
/** The points of 2026 with other parts in the 1º trimestre. */
const firstTerm = (term: Partial<YearPointsV1['terms'][number]>): YearPointsV1 => ({
  ...POINTS_V1,
  terms: [{ ...POINTS_V1.terms[0], ...term }, POINTS_V1.terms[1], POINTS_V1.terms[2]],
});
const maxima = async () =>
  (
    await school.query<{ parts: string }>(
      `SELECT string_agg(trimestre||'.'||slot||'='||COALESCE(maximo::text,'-'),' ' ORDER BY trimestre,slot) AS parts
      FROM gradebook.instrumento WHERE oferta_id=2027 AND slot<11`,
    )
  ).rows[0]!.parts;
const revisions = async () =>
  (
    await school.query<{ n: number }>(
      `SELECT count(*)::integer AS n FROM student_portal.revision_event
      WHERE academic_year=2027 AND cause='academic-policy' AND affects_academic`,
    )
  ).rows[0]!.n;
/** The only grades of 2027: the assessments and an activity of the 1º trimestre, with its total. */
const grade = (first: number, second: number, activity: number) =>
  school.exec(`DELETE FROM gradebook.nota;
    INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
      SELECT i.id,20270001,CASE i.slot WHEN 1 THEN ${first} WHEN 2 THEN ${second} ELSE ${activity} END
      FROM gradebook.instrumento i WHERE i.oferta_id=2027 AND i.trimestre=1 AND i.slot IN (1,2,11);
    INSERT INTO gradebook.fechamento(oferta_id,aluno_id,am1_fonte) VALUES (2027,20270001,${first + second + activity})
      ON CONFLICT(oferta_id,aluno_id) DO UPDATE SET am1_fonte=EXCLUDED.am1_fonte;`);

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedYearV1(school, 2026, schoolDayV1(-300));
  await seedYearV1(school, 2027, schoolDayV1(-30));
  student = await seedStudentV1(school, 1, { 2027: null });
  await school.exec(`INSERT INTO gradebook.professor(id,ano,nome) VALUES (2027,2027,'DOCENTE INVENTADO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (2027,2027,'MATEMÁTICA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES (2027,2027,2027,2027,2027);
    INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo) SELECT 2027,t,s,
        CASE s WHEN 1 THEN y.trimestre_avaliacao1[t] WHEN 2 THEN y.trimestre_total[t]-y.trimestre_qualitativo[t]-y.trimestre_avaliacao1[t] END
      FROM gradebook.ano_letivo y,generate_series(1,3) t,generate_series(1,3) s WHERE y.ano=2027;`);
  await openPortalV1(school, 2027);
}, 120_000);
afterAll(async () => {
  await school?.close();
});

describe('the points of a school year', () => {
  it('starts with the points of the year before, still without a grade', async () => {
    expect(await read()).toMatchObject({
      state: 'ready',
      points: POINTS_V1,
      assessmentsBySchool: true,
      activities: [],
      gradesOnSite: true,
      graded: false,
    });
  });

  it('refuses what does not add up, or no school would have', async () => {
    const whole = { maximumMilli: 100_000, qualitativeMilli: 16_500, firstAssessmentMilli: 8_500 };
    for (const wrong of [
      // A trimester worth the whole year, and parts that pass what it is worth.
      firstTerm(whole),
      firstTerm({ qualitativeMilli: 25_000 }),
      { ...POINTS_V1, minimumApprovalMilli: 100_000 },
      { ...POINTS_V1, minimumApprovalMilli: 5_000 },
      { ...POINTS_V1, annualMaximumMilli: 90_000 },
    ])
      expect(await save(wrong)).toEqual({ contractVersion: 1, state: 'invalid-request' });
    // Activities worth more than the trimester has for them, two in one place, and an empty one.
    const activity = { term: 1, position: 1, name: 'CADERNO', maximumMilli: 10_000 };
    for (const wrong of [
      [activity, { ...activity, position: 2 }],
      [activity, { ...activity, maximumMilli: null }],
      [{ ...activity, name: null, maximumMilli: null }],
    ])
      expect(await save(POINTS_V1, wrong)).toMatchObject({ state: 'invalid-request' });
    expect(await read()).toMatchObject({ points: POINTS_V1, activities: [] });
  });

  it('keeps the points of a year of workbooks as they are', async () => {
    expect(await read(2026)).toMatchObject({ gradesOnSite: false, points: POINTS_V1 });
    expect(await save(OTHER_POINTS_V1, [], 2026)).toMatchObject({ state: 'invalid-request' });
    expect(await read(2026)).toMatchObject({ points: POINTS_V1 });
  });

  const made = async () =>
    (
      await school.query<{ part: string }>(
        `SELECT trimestre||'.'||slot||' '||COALESCE(descricao,'-')||' '||COALESCE(maximo::text,'-') AS part
        FROM gradebook.instrumento WHERE oferta_id=2027 AND slot>10 ORDER BY trimestre,slot`,
      )
    ).rows.map(({ part }) => part);
  const inHistory = async (kind: string) =>
    (
      await school.query<{ line: string }>(
        `SELECT trimestre||': '||COALESCE(antes::text,'-')||' > '||COALESCE(depois::text,'-')||' '||nome AS line
        FROM gradebook.turma_mudanca WHERE oferta_id=2027 AND tipo=$1 ORDER BY em,trimestre,id`,
        [kind],
      )
    ).rows.map(({ line }) => line);
  it('leaves the activities ready in their places, in the subjects that already exist too', async () => {
    const activities = [
      { term: 1, position: 1, name: null, maximumMilli: 3_000 },
      { term: 1, position: 2, name: 'CADERNO', maximumMilli: null },
      { term: 3, position: 1, name: 'PROJETO', maximumMilli: 22_000 },
    ];
    expect(await save(POINTS_V1, activities)).toMatchObject({ state: 'ready', activities });
    expect(await read()).toMatchObject({ activities });
    expect(await made()).toEqual(['1.11 - 3000', '1.12 CADERNO -', '3.11 PROJETO 22000']);
    // What the teacher gave a value and what already has a grade stay; the rest follows the school.
    await school.exec(`UPDATE gradebook.instrumento SET maximo=5000,inicio='2027-03-01',fim='2027-03-01'
        WHERE oferta_id=2027 AND slot=12;
      INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
        SELECT id,20270001,1000 FROM gradebook.instrumento WHERE oferta_id=2027 AND trimestre=1 AND slot=11;`);
    const next = [
      { term: 1, position: 3, name: 'SEMINÁRIO', maximumMilli: 8_000 },
      { term: 2, position: 1, name: 'SEMINÁRIO', maximumMilli: 8_000 },
    ];
    expect(await save(POINTS_V1, next)).toMatchObject({ state: 'ready' });
    expect(await made()).toEqual([
      '1.11 - 3000',
      '1.12 CADERNO 5000',
      '1.13 SEMINÁRIO 8000',
      '2.11 SEMINÁRIO 8000',
    ]);
    // No points left for another in the 1º trimestre, and the 2º already closed (on a day that is not
    // of 2027 yet when the tests run before it).
    await school.exec(`ALTER TABLE gradebook.prazo_lancamento DROP CONSTRAINT prazo_lancamento_check;
      INSERT INTO gradebook.prazo_lancamento VALUES (2027,2,'${schoolDayV1(-1)}')`);
    const more = [
      ...next,
      { term: 1, position: 4, name: 'JORNAL', maximumMilli: 1_000 },
      { term: 2, position: 2, name: 'JORNAL', maximumMilli: 1_000 },
      { term: 3, position: 1, name: 'JORNAL', maximumMilli: 1_000 },
    ];
    expect(await save(POINTS_V1, more)).toMatchObject({ state: 'ready' });
    expect((await made()).slice(3)).toEqual(['2.11 SEMINÁRIO 8000', '3.11 JORNAL 1000']);
    await school.exec(`DELETE FROM gradebook.prazo_lancamento WHERE ano=2027;
      DELETE FROM gradebook.nota; DELETE FROM gradebook.instrumento WHERE oferta_id=2027 AND slot>10;`);
    const before = await revisions();
    expect(await save(POINTS_V1, activities.slice(0, 1))).toMatchObject({ state: 'ready' });
    expect(await save(POINTS_V1, activities.slice(0, 1))).toMatchObject({ state: 'ready' });
    expect(await revisions()).toBe(before + 1);
    await school.exec('DELETE FROM gradebook.instrumento WHERE oferta_id=2027 AND slot>10');
  });

  const listed = (...list: [name: string, maximumMilli: number][]) =>
    list.map(([name, maximumMilli], at) => ({ term: 1, position: at + 1, name, maximumMilli }));
  it('changes what a ready activity is worth, and does not bring back what a teacher took away', async () => {
    await save(POINTS_V1, []);
    await school.exec('DELETE FROM gradebook.turma_mudanca');
    await save(POINTS_V1, listed(['CADERNO', 5_000], ['JORNAL', 2_000]));
    await school.exec(
      'DELETE FROM gradebook.instrumento WHERE oferta_id=2027 AND trimestre=1 AND slot=12',
    );
    await save(POINTS_V1, listed(['CADERNO', 6_000], ['JORNAL', 2_000]));
    expect(await made()).toEqual(['1.11 CADERNO 6000']);
    // Each class has it in its history, and who did it.
    const kept = (nome: string, valor: number) =>
      `{"fim": null, "nome": "${nome}", "valor": ${valor}, "inicio": null}`;
    expect(await inHistory('atividade')).toEqual([
      `1: - > ${kept('CADERNO', 5000)} Secretaria Inventada`,
      `1: - > ${kept('JORNAL', 2000)} Secretaria Inventada`,
      `1: ${kept('CADERNO', 5000)} > ${kept('CADERNO', 6000)} Secretaria Inventada`,
    ]);
    await save(POINTS_V1, []);
  });

  it('knows a ready activity by its name, whatever its place in the list', async () => {
    const idOf = async (name: string) =>
      (
        await school.query<{ id: number }>(
          'SELECT id FROM gradebook.instrumento WHERE oferta_id=2027 AND trimestre=1 AND descricao=$1',
          [name],
        )
      ).rows[0]!.id;
    const [caderno, trabalho, comportamento] = ['CADERNO', 'TRABALHO', 'COMPORTAMENTO'];
    await save(POINTS_V1, listed([caderno, 5_000], [trabalho, 5_000], [comportamento, 5_000]));
    const [work, conduct] = [await idOf(trabalho), await idOf(comportamento)];
    // With the first one out, the others go up a place and are still the same ones: a page open since
    // before types in the activity it shows.
    await save(POINTS_V1, listed([trabalho, 5_000], [comportamento, 5_000]));
    expect(await made()).toEqual(['1.11 TRABALHO 5000', '1.12 COMPORTAMENTO 5000']);
    expect([await idOf(trabalho), await idOf(comportamento)]).toEqual([work, conduct]);
    // In another order, and spelled otherwise.
    await save(POINTS_V1, listed([comportamento, 5_000], ['Trabalho', 5_000]));
    expect(await made()).toEqual(['1.11 COMPORTAMENTO 5000', '1.12 Trabalho 5000']);
    expect([await idOf('Trabalho'), await idOf(comportamento)]).toEqual([work, conduct]);
    // Under another name it is another one.
    await save(POINTS_V1, listed([comportamento, 5_000], ['SEMINÁRIO', 5_000]));
    expect(await made()).toEqual(['1.11 COMPORTAMENTO 5000', '1.12 SEMINÁRIO 5000']);
    expect(await idOf('SEMINÁRIO')).not.toBe(work);
    // Where it already has a grade it stays, and the class has the school's others all the same.
    await school.query(
      'INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES ($1,20270001,3000)',
      [conduct],
    );
    await save(POINTS_V1, listed(['SEMINÁRIO', 5_000], [caderno, 5_000]));
    expect(await made()).toEqual([
      '1.11 COMPORTAMENTO 5000',
      '1.12 SEMINÁRIO 5000',
      '1.13 CADERNO 5000',
    ]);
    await school.exec(`DELETE FROM gradebook.nota;
      DELETE FROM gradebook.instrumento WHERE oferta_id=2027 AND slot>10`);
    await save(POINTS_V1, []);
  });

  it('takes less points and less activities, or more of both, in one saving', async () => {
    const all = (maximumMilli: number) => [{ term: 1, position: 1, name: 'CADERNO', maximumMilli }];
    const less = firstTerm({ qualitativeMilli: 10_000 });
    expect(await save(POINTS_V1, all(16_500))).toMatchObject({ state: 'ready' });
    expect(await save(less, all(10_000))).toMatchObject({ state: 'ready' });
    expect(await made()).toEqual(['1.11 CADERNO 10000']);
    expect(await save(POINTS_V1, all(16_500))).toMatchObject({ state: 'ready' });
    expect(await made()).toEqual(['1.11 CADERNO 16500']);
    // A teacher made one of their own: there it does not grow over what the trimester has, and no
    // school is stopped by one class.
    await save(POINTS_V1, all(5_000));
    await school.exec(`INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao,inicio,fim)
      VALUES (2027,1,15,10000,'DO PROFESSOR','2027-03-01','2027-03-01')`);
    expect(await save(POINTS_V1, all(9_000))).toMatchObject({ state: 'ready' });
    expect(await made()).toEqual(['1.11 CADERNO 5000', '1.15 DO PROFESSOR 10000']);
    expect(await save(less, [])).toMatchObject({ state: 'ready' });
    expect(await made()).toEqual(['1.15 DO PROFESSOR 10000']);
    const lesser = firstTerm({ qualitativeMilli: 9_000 });
    expect(await save(lesser, [])).toMatchObject({ state: 'conflict', term: 1 });
    await school.exec('DELETE FROM gradebook.instrumento WHERE oferta_id=2027 AND slot>10');
    await save(POINTS_V1, []);
  });

  it('leaves what each assessment is worth to the teachers, and takes it back', async () => {
    const toTeachers = (points: YearPointsV1) => save(points, [], 2027, false);
    const school1 = '1.1=8500 1.2=5000 1.3=-';
    const others = '2.1=8500 2.2=5000 2.3=- 3.1=13000 3.2=5000 3.3=-';
    // Nothing changes by itself, nor is anything calculated again.
    const before = await revisions();
    expect(await toTeachers(POINTS_V1)).toMatchObject({ state: 'ready' });
    expect(await read()).toMatchObject({ assessmentsBySchool: false, points: POINTS_V1 });
    expect(await maxima()).toBe(`${school1} ${others}`);
    expect(await revisions()).toBe(before);
    // What a teacher said stays with another percent, and with other parts in another trimester.
    await school.exec(`UPDATE gradebook.instrumento SET maximo=CASE slot WHEN 1 THEN 7000 ELSE 6500 END
      WHERE oferta_id=2027 AND trimestre=2 AND slot<3`);
    const teachers = '2.1=7000 2.2=6500 2.3=- 3.1=13000 3.2=5000 3.3=-';
    expect(await toTeachers({ ...POINTS_V1, minimumApprovalMilli: 50_000 })).toMatchObject({
      state: 'ready',
    });
    expect(await maxima()).toBe(`${school1} ${teachers}`);
    // With 12 for the two in place of 13,5 they begin again from the school's.
    const less = firstTerm({ qualitativeMilli: 18_000, firstAssessmentMilli: 7_500 });
    expect(await toTeachers(less)).toMatchObject({ state: 'ready' });
    expect(await maxima()).toBe(`1.1=7500 1.2=4500 1.3=- ${teachers}`);
    // Taken back, every class has the school's, but never under a grade already there.
    await school.exec(`INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
      SELECT id,20270001,6000 FROM gradebook.instrumento WHERE oferta_id=2027 AND trimestre=2 AND slot=2`);
    expect(await save(less)).toMatchObject({ state: 'conflict', term: 2 });
    expect(await read()).toMatchObject({ assessmentsBySchool: false });
    await school.exec('DELETE FROM gradebook.nota');
    expect(await save(POINTS_V1)).toMatchObject({ state: 'ready', assessmentsBySchool: true });
    expect(await maxima()).toBe(`${school1} ${others}`);
  });

  it('never leaves what is already launched above what it would be worth', async () => {
    await school.exec(`INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao,inicio,fim)
      VALUES (2027,1,11,9000,'CADERNO','2027-03-01','2027-03-01'),(2027,2,11,16000,'PROJETO','2027-06-01','2027-06-01')`);
    await grade(8_000, 4_000, 9_000);
    expect(await read()).toMatchObject({ graded: true });
    const conflict = (term: number) => ({ contractVersion: 1, state: 'conflict', term });
    // A grade of 8 in an assessment that would be worth 7, and of 4 in the other, worth 3,5.
    expect(await save(firstTerm({ firstAssessmentMilli: 7_000 }))).toEqual(conflict(1));
    expect(await save(firstTerm({ firstAssessmentMilli: 10_000 }))).toEqual(conflict(1));
    // The activity of 16 a teacher made in the 2º.
    const [first, second, third] = POINTS_V1.terms;
    const lessActivities = {
      ...POINTS_V1,
      terms: [first, { ...second, qualitativeMilli: 15_000 }, third],
    } as YearPointsV1;
    expect(await save(lessActivities)).toEqual(conflict(2));
    // A recovery of the 3º above what it would be worth.
    await school.exec('UPDATE gradebook.fechamento SET rec3=39000 WHERE oferta_id=2027');
    const lessThird = {
      ...POINTS_V1,
      terms: [
        first,
        { ...second, maximumMilli: 35_000 },
        { ...third, maximumMilli: 35_000, firstAssessmentMilli: 12_000 },
      ],
    } as YearPointsV1;
    expect(await save(lessThird)).toEqual(conflict(3));
    expect(await read()).toMatchObject({ points: POINTS_V1 });
    expect(await maxima()).toBe(
      '1.1=8500 1.2=5000 1.3=- 2.1=8500 2.2=5000 2.3=- 3.1=13000 3.2=5000 3.3=-',
    );
    await school.exec('UPDATE gradebook.fechamento SET rec3=NULL WHERE oferta_id=2027');
  });

  it('takes the new points to the assessments, once', async () => {
    const before = await revisions();
    await school.exec('DELETE FROM gradebook.turma_mudanca');
    expect(await save(OTHER_POINTS_V1)).toMatchObject({ state: 'ready', points: OTHER_POINTS_V1 });
    const worth = (first: number, second: number) => `{"segunda": ${second}, "primeira": ${first}}`;
    expect(await inHistory('avaliacoes')).toEqual([
      `1: ${worth(8500, 5000)} > ${worth(20000, 10000)} Secretaria Inventada`,
      `2: ${worth(8500, 5000)} > ${worth(20000, 10000)} Secretaria Inventada`,
      `3: ${worth(13000, 5000)} > ${worth(30000, 10000)} Secretaria Inventada`,
    ]);
    expect(await maxima()).toBe(
      '1.1=20000 1.2=10000 1.3=- 2.1=20000 2.2=10000 2.3=- 3.1=30000 3.2=10000 3.3=-',
    );
    expect(await save(OTHER_POINTS_V1)).toMatchObject({ state: 'ready' });
    expect(await revisions()).toBe(before + 1);
  });

  it('grades the Desempenho and the Ficha with them', async () => {
    // 41,5 of 60: above 60%, but below the 70% of this year. The results of the year begin with the
    // class's first grade of the 3º trimestre.
    await grade(18_000, 8_500, 15_000);
    await school.exec(`INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
      SELECT id,20270001,1000 FROM gradebook.instrumento WHERE oferta_id=2027 AND trimestre=3 AND slot=1`);
    const analytics = await createPerformanceAnalyticsV6(gradebookDatabaseV1(school)).execute({
      transportVersion: 6,
      operation: 'analytics',
      year: 2027,
      classId: 2027,
      period: 1,
      includeLearning: true,
      includeStudentDimensions: true,
    });
    expect(analytics).toMatchObject({ state: 'ready', minimumPercent: 70 });
    const cell = 'students' in analytics ? analytics.students[0]!.cells[0]! : null;
    expect(cell).toMatchObject({
      gapMilli: 500,
      result: { valueMilli: 41_500, maximumMilli: 60_000, level: 'below' },
    });
    const sheets = await createStudentRecordsV1(gradebookDatabaseV1(school)).execute({
      contractVersion: 1,
      year: 2027,
      classId: 2027,
    });
    expect(sheets).toMatchObject({
      state: 'ready',
      regime: [
        { maximumMilli: 60_000, minimumMilli: 42_000 },
        { maximumMilli: 60_000, minimumMilli: 42_000 },
        { maximumMilli: 80_000, minimumMilli: 56_000 },
      ],
    });
  });
});

describe('the Portal with the points of the year', () => {
  const portal = () => roleSqlV1(school, 'student_portal_app');
  const page = () =>
    portal().begin(async (tx) => {
      const context = await publicationContextV1(portal(), tx, portalStoreV1(tx), student, 2027);
      return scopedSelfV2(tx, context!, crypto.randomUUID());
    });
  const autoUpdate = (on: boolean) =>
    school.query(
      `UPDATE student_portal.setting SET value_json=$1::jsonb WHERE academic_year=2027 AND field_key='autoUpdate'`,
      [String(on)],
    );

  it('reads each mark with the points it was published with, until the next publication', async () => {
    await portal().begin((tx) => openAccountsV1(tx, 2027, [student]));
    await recordMarksV1(school, 2027);
    const service = new ScopedPublicationServiceV2(portal());
    const scope = { kind: 'school', academicYear: 2027 } as const;
    const { version, dataVersion } = await service.read(scope);
    await service.command('11111111-1111-4111-8111-111111111111', {
      contractVersion: 1,
      operation: 'publish',
      scope,
      period: 'T1',
      targetDataVersion: dataVersion,
      expectedVersion: version,
      idempotencyKey: crypto.randomUUID(),
    });
    const published = await page();
    // The trimester is still open: no minimum judges its total yet.
    expect(published.subjects[0]!.periods[0]!.final).toEqual({
      kind: 'score',
      value: 41.5,
      maximum: 60,
      minimum: 42,
      meetsMinimum: null,
    });
    expect(published.points).toEqual({
      maximum: 200,
      minimum: 140,
      T1: { maximum: 60, minimum: 42 },
      T2: { maximum: 60, minimum: 42 },
      T3: { maximum: 80, minimum: 56 },
    });

    // The school asks less to pass. With the publication by hand, the family sees it when it is made.
    await autoUpdate(false);
    const easier = { ...OTHER_POINTS_V1, minimumApprovalMilli: 100_000 };
    expect(await save(easier)).toMatchObject({ state: 'ready' });
    expect((await page()).subjects).toEqual(published.subjects);
    await autoUpdate(true);
    const after = await page();
    expect(after.subjects[0]!.periods[0]!.final).toMatchObject({ value: 41.5, minimum: 30 });
    expect(after.points).toMatchObject({ minimum: 100, T3: { minimum: 40 } });
  });
});
