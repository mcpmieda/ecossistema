// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { AcademicStudentReaderPostgresV1 } from '../../../server/student-portal/academic/academic-reader-v1';
import { readLatestSourceV2 } from '../../../server/student-portal/publication/scoped-source-v2';
import {
  openPortalV1,
  recordMarksV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
  seedStudentV1,
} from '../../support/school-database-v1';

/** A year typed in the teachers' portal: no sheet has a total. The student left the 6A for the 6B. It is
 * the year of yesterday: its last trimester can have closed then on any day the tests run. */
const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const STUDENT = Number(`${YEAR}0001`);
const NEW_CLASS = 900;
let school: PGlite;
/** What the family would be shown of the newest edition, before the rules of publication. */
const edition = () =>
  roleSqlV1(school, 'student_portal_app').begin(async (tx) => {
    const { payload_json: payload, ...row } = (await readLatestSourceV2(tx, STUDENT))!;
    const source = new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(
      { academicYear: YEAR, studentId: STUDENT },
      row.revision,
      {
        ...(payload as object),
        year_points: row.year_points,
        closed_terms: row.closed_terms,
        account_id: crypto.randomUUID(),
        data_version: row.revision,
      },
    )!;
    const [subject] = source.student.subjects;
    const readings = source.closings
      .get(subject!.subjectId)!
      .map(({ period, mode }) => [period, mode]);
    return { ...source, subject: subject!, profile: source.student.profile, readings };
  });
const grade = (offer: number, term: number, slot: number, value: number) =>
  school.exec(`INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
    SELECT id,${STUDENT},${value} FROM gradebook.instrumento
    WHERE oferta_id=${offer} AND trimestre=${term} AND slot=${slot}`);

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await seedStudentV1(school, 1, { [YEAR]: null });
  await school.exec(`UPDATE gradebook.ano_letivo SET notas_no_site=true;
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (${NEW_CLASS},${YEAR},'6B','6º ANO B',6,'MATUTINO');
    INSERT INTO gradebook.professor(id,ano,nome) VALUES (1,${YEAR},'DOCENTE INVENTADO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (1,${YEAR},'MATEMÁTICA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id)
      VALUES (1,${YEAR},${YEAR},1,1),(2,${YEAR},${NEW_CLASS},1,1);
    INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao)
      SELECT o,t,s,CASE s WHEN 1 THEN y.trimestre_avaliacao1[t] WHEN 11 THEN y.trimestre_qualitativo[t]
          WHEN 2 THEN y.trimestre_total[t]-y.trimestre_qualitativo[t]-y.trimestre_avaliacao1[t] END,
        CASE s WHEN 11 THEN 'CADERNO' END
      FROM gradebook.ano_letivo y,generate_series(1,2) o,generate_series(1,3) t,unnest(ARRAY[1,2,3,11]) s WHERE y.ano=${YEAR};`);
  await grade(1, 1, 1, 6000);
  await grade(1, 1, 11, 4000);
  await school.exec(`UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=${NEW_CLASS};
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
      VALUES (${YEAR},${NEW_CLASS},1,${STUDENT},7,${YEAR})`);
  await grade(2, 1, 1, 5000);
  await grade(2, 1, 2, 3000);
  await openPortalV1(school, YEAR);
  await recordMarksV1(school, YEAR);
}, 120_000);
afterAll(async () => {
  await school?.close();
});

it('has the total of each trimester from the calculation, with what came from the other class', async () => {
  const { subject, profile, finalAuthority, readings } = await edition();
  // 6 and 5 stop at the 8,5 of the 1ª avaliação; 3 of the 2ª; 4 of the activities of the 6A. While the
  // trimester goes on, no minimum judges it, nor is it said how it ended.
  expect(subject.periods[0]).toMatchObject({
    period: 'T1',
    final: { kind: 'score', valueMilli: 15_500, maximumMilli: 30_000, meetsMinimum: null },
  });
  expect(readings).toEqual([['T1', 'progress']]);
  expect(
    subject.periods[0]!.partials!.flatMap(({ label, mark }) =>
      mark.kind === 'score' ? [[label, mark.valueMilli]] : [],
    ),
  ).toEqual([
    ['Avaliação 1', 8500],
    ['Avaliação 2', 3000],
    ['Atividades do 6A', 4000],
  ]);
  // Nothing was graded yet in the 2º trimestre, and the year has no result while it goes on.
  expect(subject.periods[1]!.final).toEqual({ kind: 'absent' });
  expect(subject.officialAnnual).toEqual({ kind: 'absent' });
  expect(subject).not.toHaveProperty('annualSituation');
  expect(profile).toMatchObject({ result: 'in-progress' });
  expect(profile).not.toHaveProperty('annualSituation');
  expect(finalAuthority).toEqual({ global: false, subjectIds: [] });
});

it('shows ten activities, the parallel test and those of the class before, all of them', async () => {
  await school.exec(`INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao)
      SELECT 2,1,s,1000,'ATIVIDADE '||s FROM generate_series(12,20) s;
    INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) SELECT id,${STUDENT},500 FROM gradebook.instrumento
      WHERE oferta_id=2 AND trimestre=1 AND (slot=3 OR slot>10)`);
  await recordMarksV1(school, YEAR);
  expect((await edition()).subject.periods[0]!.partials).toHaveLength(14);
  await school.exec(`DELETE FROM gradebook.nota n USING gradebook.instrumento i WHERE i.id=n.instrumento_id
      AND i.oferta_id=2 AND i.trimestre=1 AND i.slot>2;
    DELETE FROM gradebook.instrumento WHERE oferta_id=2 AND trimestre=1 AND slot>11`);
  await recordMarksV1(school, YEAR);
});

it('judges a trimester once it closes, without a new edition', async () => {
  await school.exec(
    `INSERT INTO gradebook.prazo_lancamento VALUES (${YEAR},1,'${schoolDayV1(-1)}')`,
  );
  const { subject, profile, readings } = await edition();
  expect(subject.periods[0]!.final).toMatchObject({ valueMilli: 15_500, meetsMinimum: false });
  expect(readings).toEqual([
    ['T1', 'conclusion'],
    ['T1', 'progress'],
  ]);
  // The recoveries are of a year that ended.
  expect(subject.periods.map(({ period }) => period)).toEqual(['T1', 'T2', 'T3']);
  expect(profile).toMatchObject({ result: 'in-progress' });
});

it('has the result of the year once its last trimester closed, without a new edition', async () => {
  await school.exec(
    `INSERT INTO gradebook.prazo_lancamento VALUES (${YEAR},3,'${schoolDayV1(-1)}')`,
  );
  const waiting = await edition();
  expect(waiting.profile).toMatchObject({ result: 'in-progress', annualSituation: 'in-recovery' });
  expect(waiting.subject).toMatchObject({
    annualSituation: 'recovery-pending',
    officialAnnual: { kind: 'absent' },
  });
  expect(waiting.finalAuthority.global).toBe(false);

  for (const [term, slot, value] of [
    [2, 1, 8500],
    [2, 11, 16_500],
    [3, 1, 13_000],
    [3, 11, 22_000],
  ] as const)
    await grade(2, term, slot, value);
  await recordMarksV1(school, YEAR);
  const closed = await edition();
  // 15,5 + 25 + 35.
  expect(closed.subject.officialAnnual).toMatchObject({ kind: 'score', valueMilli: 75_500 });
  expect(closed.profile).toMatchObject({ result: 'approved', annualSituation: 'approved-direct' });
  expect(closed.finalAuthority).toEqual({ global: true, subjectIds: [closed.subject.subjectId] });
});
