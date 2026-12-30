// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createPerformanceAnalyticsV6 } from '../../../server/gradebook/application/read-models/performance/performance-analytics-v6';
import { createRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import { createStudentRecordsV1 } from '../../../server/gradebook/application/records/student-records-v1';
import type { PerformancePeriodV2 } from '../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
  seedStudentV1,
} from '../../support/school-database-v1';

/** A year typed in the teachers' portal, of yesterday: a trimester can have closed then on any day the
 * tests run. Two students of the 6A and two subjects; the 6B has one of each. */
const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const [ANA, BIA, CAIO] = [1, 2, 3].map((number) => YEAR * 10_000 + number) as [
  number,
  number,
  number,
];
const OTHER_CLASS = 900;
let school: PGlite;
const database = () => gradebookDatabaseV1(school);
const matrix = async (
  period: PerformancePeriodV2,
  mode: 'regular' | 'recovery' = 'regular',
  classId = YEAR,
) => {
  const answer = await createRelationalPerformanceV2(database()).execute({
    transportVersion: 2,
    operation: 'matrix',
    year: YEAR,
    classId,
    period,
    mode,
    statuses: [null],
  });
  if (answer.state !== 'ready' || answer.operation !== 'matrix') throw new Error(answer.state);
  return answer;
};
/** Each student's cells of a period as [value, state, level], and the year's result. */
const read = async (period: PerformancePeriodV2, classId = YEAR) =>
  (await matrix(period, 'regular', classId)).rows.map(({ cells, calculatedAnnual }) => ({
    cells: cells.map(({ valueMilli, state, level }) => [valueMilli, state, level]),
    result: calculatedAnnual!.label,
  }));
const summary = async (period: PerformancePeriodV2) => {
  const answer = await createPerformanceAnalyticsV6(database()).execute({
    transportVersion: 6,
    operation: 'analytics',
    year: YEAR,
    classId: YEAR,
    period,
    includeLearning: true,
    includeStudentDimensions: true,
  });
  if (answer.state !== 'ready') throw new Error(answer.state);
  return answer;
};
const type = (student: number, offer: number, term: number, slot: number, value: number | null) =>
  school.exec(`INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
    SELECT id,${student},${value} FROM gradebook.instrumento
    WHERE oferta_id=${offer} AND trimestre=${term} AND slot=${slot}`);
const close = (term: number) =>
  school.exec(
    `INSERT INTO gradebook.prazo_lancamento VALUES (${YEAR},${term},'${schoolDayV1(-1)}')`,
  );
const NONE = [null, 'not-recorded', 'not-classified'];

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  for (const number of [1, 2, 3]) await seedStudentV1(school, number, { [YEAR]: null });
  await school.exec(`UPDATE gradebook.ano_letivo SET notas_no_site=true,max_recuperacoes_regimento=6;
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (${OTHER_CLASS},${YEAR},'6B','6º ANO B',6,'MATUTINO');
    UPDATE gradebook.vinculo SET turma_id=${OTHER_CLASS} WHERE aluno_id=${CAIO};
    INSERT INTO gradebook.professor(id,ano,nome) VALUES (1,${YEAR},'DOCENTE INVENTADO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (1,${YEAR},'PORTUGUÊS'),(2,${YEAR},'MATEMÁTICA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id)
      VALUES (1,${YEAR},${YEAR},1,1),(2,${YEAR},${YEAR},1,2),(3,${YEAR},${OTHER_CLASS},1,1);
    INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao)
      SELECT o,t,s,CASE s WHEN 1 THEN y.trimestre_avaliacao1[t] WHEN 11 THEN y.trimestre_qualitativo[t]
          WHEN 2 THEN y.trimestre_total[t]-y.trimestre_qualitativo[t]-y.trimestre_avaliacao1[t] END,
        CASE s WHEN 11 THEN 'PARTICIPAÇÃO' END
      FROM gradebook.ano_letivo y,generate_series(1,3) o,generate_series(1,3) t,unnest(ARRAY[1,2,3,11]) s WHERE y.ano=${YEAR};`);
  // Ana: 2 of the 8,5 and 8 of the 16,5 in Português. Bia: only what she did not do.
  await type(ANA, 1, 1, 1, 2000);
  await type(ANA, 1, 1, 11, 8000);
  await type(BIA, 1, 1, 1, null);
  await type(CAIO, 3, 1, 1, 4000);
}, 120_000);
afterAll(async () => {
  await school?.close();
});

it('judges no total while the trimester goes on, nor sends anybody to recovery', async () => {
  const soFar = [
    { cells: [[10_000, 'complete', 'not-classified'], NONE], result: 'EM CURSO' },
    { cells: [[0, 'complete', 'not-classified'], NONE], result: 'EM CURSO' },
  ];
  expect(await read(1)).toEqual(soFar);
  expect(await read('annual')).toEqual(soFar);
  expect((await read(2)).map(({ cells }) => cells)).toEqual([
    [NONE, NONE],
    [NONE, NONE],
  ]);
  for (const period of [1, 'annual'] as const)
    expect((await matrix(period, 'recovery')).rows).toEqual([]);

  // No indicator counts it, but for each assessment by itself.
  const { summary: all, components, students, learning } = await summary(1);
  expect(all).toMatchObject({
    readings: 4,
    complete: 0,
    missing: 4,
    below: 0,
    studentsBelow: 0,
    studentsPending: 2,
    result: { n: 0 },
    quantitative: { n: 0 },
    qualitative: { n: 0 },
    recovery: { applicable: 0, unknown: 0 },
    parallel: { applicable: 0 },
  });
  expect(students[0]!.cells[0]).toMatchObject({ percent: null, gapMilli: null });
  expect(components[0]!.instruments[0]).toMatchObject({ slot: 1, below: 1, stats: { n: 1 } });
  // 8 of 16,5 of who was graded: the blank one of the others is still to come.
  expect(learning.participation).toMatchObject({ recorded: 1, expected: 1 });

  const records = await createStudentRecordsV1(database()).execute({
    contractVersion: 1,
    year: YEAR,
    classId: YEAR,
  });
  expect(records).toMatchObject({
    state: 'ready',
    students: [
      {
        situation: 'EM CURSO',
        components: [
          { result: 'in-progress', termRecoveries: [{ state: 'not-applicable' }, {}, {}] },
          { result: 'in-progress' },
        ],
      },
      {},
    ],
  });
});

it('gives the parallel exam once the two assessments of the student are known', async () => {
  const applicable = async () => (await summary(1)).summary.parallel.applicable;
  await type(BIA, 1, 1, 2, 1000);
  expect(await applicable()).toBe(1);
});

it('has the results of a trimester once it closes, and the year goes on', async () => {
  await close(1);
  expect(await read(1)).toEqual([
    {
      cells: [
        [10_000, 'partial', 'below'],
        [0, 'partial', 'below'],
      ],
      result: 'EM CURSO',
    },
    {
      cells: [
        [1000, 'partial', 'below'],
        [0, 'partial', 'below'],
      ],
      result: 'EM CURSO',
    },
  ]);
  expect((await matrix(1, 'recovery')).rows).toEqual([]);
  expect((await summary(1)).summary).toMatchObject({ complete: 4, below: 4, studentsBelow: 2 });
  expect((await summary('annual')).summary).toMatchObject({ complete: 0, studentsBelow: 0 });
});

it('judges nothing of the 2º trimestre before the day it closes, even with a grade in the 3º', async () => {
  await type(BIA, 2, 3, 1, 13_000);
  await school.exec(
    `INSERT INTO gradebook.prazo_lancamento VALUES (${YEAR},2,'${schoolDayV1(5)}')`,
  );
  expect((await read('annual')).map(({ result }) => result)).toEqual(['EM CURSO', 'EM CURSO']);
  expect((await read(2))[0]!.cells).toEqual([NONE, NONE]);
  expect((await read(1))[0]!.cells[0]).toEqual([10_000, 'partial', 'below']);
  await school.exec('DELETE FROM gradebook.prazo_lancamento WHERE trimestre=2');
});

it("has the results of the year from the class's first grade of the 3º trimestre on", async () => {
  for (const { cells, result } of await read('annual')) {
    expect(cells.map(([, , level]) => level)).toEqual(['below', 'below']);
    expect(result).toBe('EM RECUPERAÇÃO');
  }
  expect((await read(2))[0]!.cells[0]).toEqual([0, 'partial', 'below']);
  expect((await matrix('annual', 'recovery')).rows).toHaveLength(2);
  // Of that class alone: the other is still at its 2º trimestre.
  expect(await read('annual', OTHER_CLASS)).toEqual([
    { cells: [[4000, 'complete', 'not-classified']], result: 'EM CURSO' },
  ]);
});

it('fails by the regimento only after the 3º trimestre closes', async () => {
  await type(ANA, 1, 3, 1, 1000);
  const results = async () => (await read('annual')).map(({ result }) => result);
  expect(await results()).toEqual(['EM RECUPERAÇÃO', 'EM RECUPERAÇÃO']);
  await close(3);
  // Six recoveries of Ana; the 13 of the 40 of Bia leave her with the same six.
  expect(await results()).toEqual(['REPROVADO PELO REGIMENTO', 'REPROVADO PELO REGIMENTO']);
});
