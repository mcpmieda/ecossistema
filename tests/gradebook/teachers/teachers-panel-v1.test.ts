import { readWayV1 } from '../../../server/gradebook/application/teachers/agenda-v1';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import {
  bringTeachersV1,
  changeTeachersPanelV1,
  openTeachersPanelV1,
} from '../../../server/gradebook/application/teachers/teachers-panel-v1';
import {
  holderOfV1,
  offersOfGridV1,
} from '../../../server/gradebook/application/teachers/school-grid-v1';
import type { TeachersPanelChangeV1 } from '../../../shared/teachers/panel-v1';
import {
  gradebookDatabaseV1,
  inYearSqlV1,
  schoolDatabaseV1,
  seedGridV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

const ACTOR = { oid: '11111111-1111-4111-8111-111111111111', name: 'Secretaria Inventada' };
const oid = (number: number) => `22222222-2222-4222-8222-${String(number).padStart(12, '0')}`;
const account = (number: number, name: string) => ({ id: oid(number), name, email: null });
const STAFF = [
  account(1, 'Helena Duarte'),
  account(2, 'Marcos Tavares'),
  account(3, 'Cecília Barros'),
];
const HELENA = { sourceId: '101', name: 'HELENA DUARTE' };
const MARCOS = { sourceId: '102', name: 'MARCOS TAVARES' };
/** The Smecel has another name for her: somebody says who it is. */
const CECILIA = { sourceId: '103', name: 'CECILIA DE BARROS LIMA' };

let school: PGlite;
/** What the Coletor read of the class of 2027. */
const readGrid = (lessons: Parameters<typeof seedGridV1>[2], teachers = true) =>
  seedGridV1(school, 2027, lessons, teachers);
const open = (staff: typeof STAFF | null = STAFF, year = 2027) =>
  openTeachersPanelV1(gradebookDatabaseV1(school), year, staff);
const change = (what: TeachersPanelChangeV1, year = 2027) =>
  changeTeachersPanelV1(gradebookDatabaseV1(school), year, what, ACTOR);
/** The subjects of the year in the gradebook, each with its teacher and what it is out of. */
const offers = async () =>
  (
    await school.query<{ subject: string; teacher: string; parts: string }>(
      `SELECT d.nome AS subject,p.nome AS teacher,
        string_agg(i.trimestre||'.'||i.slot||'='||COALESCE(i.maximo::text,'-'),' ' ORDER BY i.trimestre,i.slot) AS parts
      FROM gradebook.oferta o JOIN gradebook.disciplina d ON d.id=o.disciplina_id
      JOIN gradebook.professor p ON p.id=o.professor_id JOIN gradebook.instrumento i ON i.oferta_id=o.id
      WHERE o.ano=2027 GROUP BY o.id,d.nome,p.nome ORDER BY d.nome`,
    )
  ).rows;

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedYearV1(school, 2026, '2026-02-02');
  await seedYearV1(school, 2027, null);
  await seedStudentV1(school, 1, { 2027: null });
  await seedStudentV1(school, 2, { 2027: null });
  await readGrid([
    ['LÍNGUA PORTUGUESA', HELENA],
    ['MATEMÁTICA', MARCOS],
    ['ARTE', CECILIA],
    ['HISTÓRIA'],
  ]);
}, 60_000);

describe('the subjects of a class, from the grid of the Smecel', () => {
  it('has the official names, and who teaches each one', () => {
    const grid = {
      classId: 1,
      lessons: ['LÍNGUA PORTUGUESA', 'LÍNGUA PORTUGUESA', 'ARTES'].map((subject, at) => ({
        weekday: 1,
        slot: at + 1,
        subject,
      })),
      teachers: [
        { subject: 'LÍNGUA PORTUGUESA', ...MARCOS },
        { subject: 'LÍNGUA PORTUGUESA', ...HELENA },
      ],
    };
    expect(offersOfGridV1(grid)).toEqual([
      { subject: 'ARTE', codes: [] },
      { subject: 'PORTUGUÊS', codes: ['101', '102'] },
    ]);
  });
  it('stays with who already had it while the Smecel has two', () => {
    expect(holderOfV1(['101', '102'], '102')).toBe('102');
    expect(holderOfV1(['101', '102'], '900')).toBe('101');
    expect(holderOfV1([], '101')).toBeNull();
  });
});
// Each one is some 100 MB, kept until the file ends.
afterEach(() => school.close());

describe('opening the panel', () => {
  it('brings the accounts and says who each teacher of the Smecel is, when the names agree', async () => {
    const panel = await open();
    expect(panel.teachers.map(({ name, access }) => [name, access])).toEqual([
      ['Cecília Barros', false],
      ['Helena Duarte', false],
      ['Marcos Tavares', false],
    ]);
    expect(panel.smecel.map(({ code, oid: of }) => [code, of]).sort()).toEqual([
      ['101', oid(1)],
      ['102', oid(2)],
      ['103', null],
    ]);
    expect(panel).toMatchObject({ source: 'portal', sourceLocked: false, open: false });
  });
  it('gives the class its subjects, worth what the year says, and does it once', async () => {
    await open();
    const parts = '1.1=8500 1.2=5000 1.3=- 2.1=8500 2.2=5000 2.3=- 3.1=13000 3.2=5000 3.3=-';
    expect(await offers()).toEqual([
      { subject: 'ARTE', teacher: 'CECILIA DE BARROS LIMA', parts },
      { subject: 'HISTÓRIA', teacher: 'SEM PROFESSOR', parts },
      { subject: 'MATEMÁTICA', teacher: 'MARCOS TAVARES', parts },
      { subject: 'PORTUGUÊS', teacher: 'HELENA DUARTE', parts },
    ]);
    const ids = 'SELECT id FROM gradebook.oferta ORDER BY id';
    const before = (await school.query(ids)).rows;
    await open();
    expect((await school.query(ids)).rows).toEqual(before);
  });
  it('keeps the grades when the teacher changes, and drops only a subject without them', async () => {
    await open();
    await school.exec(
      inYearSqlV1(
        2027,
        `INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) SELECT i.id,20270001,7000 FROM gradebook.instrumento i
          JOIN gradebook.oferta o ON o.id=i.oferta_id JOIN gradebook.disciplina d ON d.id=o.disciplina_id
          WHERE o.ano=2027 AND i.trimestre=1 AND i.slot=1 AND d.nome IN ('PORTUGUÊS','ARTE');`,
      ),
    );
    await readGrid([['LÍNGUA PORTUGUESA', MARCOS]]);
    await open();
    expect((await offers()).map(({ subject, teacher }) => [subject, teacher])).toEqual([
      ['ARTE', 'CECILIA DE BARROS LIMA'],
      ['PORTUGUÊS', 'MARCOS TAVARES'],
    ]);
    const { rows } = await school.query('SELECT count(*)::int AS grades FROM gradebook.nota');
    expect(rows).toEqual([{ grades: 2 }]);
  });
  it('takes the name the Smecel corrected, and tells two of the same name apart', async () => {
    await open();
    const LUCIA = { sourceId: '104', name: 'Marcos Tavares ' };
    await readGrid([
      ['LÍNGUA PORTUGUESA', { ...HELENA, name: 'Helena Duarte Reis' }],
      ['MATEMÁTICA', MARCOS],
      ['ARTE', LUCIA],
    ]);
    const teachers = async () =>
      Object.fromEntries((await offers()).map(({ subject, teacher }) => [subject, teacher]));
    await open();
    expect(await teachers()).toEqual({
      ARTE: 'MARCOS TAVARES (104)',
      MATEMÁTICA: 'MARCOS TAVARES (102)',
      PORTUGUÊS: 'HELENA DUARTE REIS',
    });
    // Corrected there too, each one is alone with the name.
    await readGrid([
      ['LÍNGUA PORTUGUESA', { ...HELENA, name: 'Helena Duarte Reis' }],
      ['MATEMÁTICA', MARCOS],
      ['ARTE', { ...LUCIA, name: 'LÚCIA TAVARES' }],
    ]);
    await open();
    expect(await teachers()).toEqual({
      ARTE: 'LÚCIA TAVARES',
      MATEMÁTICA: 'MARCOS TAVARES',
      PORTUGUÊS: 'HELENA DUARTE REIS',
    });
  });
  it('has the Portal do Aluno prepared again for a new subject, and not for another teacher', async () => {
    const counter = async (name: 'academic' | 'roster') =>
      (
        await school.query<{ now: number }>(
          `SELECT ${name}_counter::int AS now FROM student_portal.academic_revision WHERE academic_year=2027`,
        )
      ).rows[0]!.now;
    const revision = () => counter('academic');
    await open();
    const first = await revision();
    const roster = await counter('roster');
    await readGrid([
      ['LÍNGUA PORTUGUESA', MARCOS],
      ['MATEMÁTICA', MARCOS],
      ['ARTE', CECILIA],
      ['HISTÓRIA'],
    ]);
    await bringTeachersV1(gradebookDatabaseV1(school), 2027);
    expect((await offers()).at(-1)!.teacher).toBe('MARCOS TAVARES');
    expect(await revision()).toBe(first);
    await readGrid([
      ['LÍNGUA PORTUGUESA', MARCOS],
      ['MATEMÁTICA', MARCOS],
      ['ARTE', CECILIA],
      ['HISTÓRIA'],
      ['CIÊNCIAS', MARCOS],
    ]);
    await bringTeachersV1(gradebookDatabaseV1(school), 2027);
    expect(await offers()).toHaveLength(5);
    expect(await revision()).toBeGreaterThan(first);
    // Only of who is in the class; and nothing decided about the list of students grows old.
    const { rows } = await school.query(
      `SELECT student_ids AS students FROM student_portal.revision_event WHERE academic_year=2027 AND affects_academic
      ORDER BY split_part(data_version,':',2)::numeric DESC LIMIT 1`,
    );
    expect(rows).toEqual([{ students: [20270001, 20270002] }]);
    expect(await counter('roster')).toBe(roster);
  });
  it('takes nothing away when the grid came without the teachers', async () => {
    await open();
    await readGrid([['MATEMÁTICA']], false);
    await open();
    expect(await offers()).toHaveLength(4);
  });
  it('takes the access of who left the group, and nobody’s when the group did not answer', async () => {
    await open();
    await change({ operation: 'access', oid: oid(1), access: true });
    expect((await open(null)).teachers.find((item) => item.oid === oid(1))?.access).toBe(true);
    const panel = await open([STAFF[1]!]);
    expect(panel.teachers.map(({ name }) => name)).toEqual(['Marcos Tavares']);
    // Back in the group, the access has to be given again.
    expect((await open()).teachers.find((item) => item.oid === oid(1))?.access).toBe(false);
  });
  it('has the teachers of the Smecel in a year of workbooks too, and creates nothing in it', async () => {
    await seedStudentV1(school, 3, { 2026: null });
    await seedMarksV1(school, 2026, 7);
    await seedGridV1(school, 2026, [['MATEMÁTICA', MARCOS], ['ARTES', CECILIA], ['HISTÓRIA']]);
    const lines = 'SELECT id,professor_id,disciplina_id FROM gradebook.oferta WHERE ano=2026';
    const before = (await school.query(lines)).rows;
    const panel = await open(STAFF, 2026);
    expect(panel).toMatchObject({ source: 'planilhas', sourceLocked: true, missing: [] });
    expect(panel.classes[0]!.offers).toEqual([
      { subject: 'ARTE', teachers: ['103'] },
      { subject: 'HISTÓRIA', teachers: [] },
      { subject: 'MATEMÁTICA', teachers: ['102'] },
    ]);
    expect(panel.smecel.map(({ code, oid: of }) => [code, of]).sort()).toEqual([
      ['102', oid(2)],
      ['103', null],
    ]);
    expect((await school.query(lines)).rows).toEqual(before);
    await expect(open(STAFF, 2030)).rejects.toMatchObject({ status: 404 });
  });
});

describe('changing the panel', () => {
  beforeEach(async () => {
    await open();
  });
  it('links a teacher of the Smecel to an account, and takes the link back', async () => {
    const linked = await change({ operation: 'link', code: '103', oid: oid(3) });
    expect(linked.smecel.find(({ code }) => code === '103')?.oid).toBe(oid(3));
    const again = await change({ operation: 'link', code: '103', oid: null });
    expect(again.smecel.find(({ code }) => code === '103')?.oid).toBeNull();
    await expect(change({ operation: 'link', code: '999', oid: oid(3) })).rejects.toMatchObject({
      status: 409,
    });
  });
  it('says from which day the portal opens on each year, 2 January when nobody did', async () => {
    const { portalYears, pastYears } = await open();
    expect([portalYears, pastYears]).toEqual([
      [
        { year: 2027, since: '2027-01-02' },
        { year: 2026, since: '2026-01-02' },
      ],
      true,
    ]);
    const since = (day: string, year = 2027) =>
      change({ operation: 'since', year, since: day }, 2026);
    expect((await since('2026-12-20')).portalYears[0]).toEqual({ year: 2027, since: '2026-12-20' });
    for (const [day, year] of [
      ['2025-12-31', 2027],
      ['2028-01-01', 2027],
      ['2030-01-02', 2030],
    ] as const)
      await expect(since(day, year)).rejects.toMatchObject({ status: 409 });
    expect((await change({ operation: 'past-years', on: false })).pastYears).toBe(false);
  });
  it('gives the class a room of the school', async () => {
    const panel = await change({ operation: 'room', classId: '2027', room: 3 });
    expect(panel.classes[0]!.room).toBe(3);
    // Of another year, nothing.
    await expect(change({ operation: 'room', classId: '2026', room: 3 })).rejects.toMatchObject({
      status: 409,
    });
  });
  it('closes the trimesters in their order, within the school year', async () => {
    const day = (term: 1 | 2 | 3, closesOn: string | null) =>
      change({ operation: 'term', term, closesOn });
    await day(1, '2027-05-14');
    await day(3, '2027-12-10');
    expect((await day(2, '2027-09-03')).terms.map(({ closesOn }) => closesOn)).toEqual([
      '2027-05-14',
      '2027-09-03',
      '2027-12-10',
    ]);
    for (const wrong of ['2027-05-14', '2027-12-10', '2029-01-01'])
      await expect(day(2, wrong)).rejects.toMatchObject({ status: 409 });
    expect((await day(2, null)).terms[1]!.closesOn).toBeNull();
  });
  it('opens a subject again after the trimester closed, and closes it', async () => {
    const offer = { classId: '2027', subject: 'MATEMÁTICA', term: 1 } as const;
    const until = '2099-01-01';
    const panel = await change({ operation: 'release', ...offer, until });
    expect(panel.releases).toEqual([{ ...offer, until }]);
    expect((await change({ operation: 'unrelease', ...offer })).releases).toEqual([]);
    await expect(
      change({ operation: 'release', ...offer, subject: 'LATIM', until }),
    ).rejects.toMatchObject({ status: 409 });
  });
  it('goes to the workbooks and back while there is no grade, and not after the first', async () => {
    expect((await change({ operation: 'source', source: 'planilhas' })).source).toBe('planilhas');
    expect(await offers()).toEqual([]);
    expect((await change({ operation: 'source', source: 'portal' })).source).toBe('portal');
    expect(await offers()).toHaveLength(4);
    await school.exec(
      inYearSqlV1(
        2027,
        `INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
          SELECT min(i.id),20270001,NULL FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id WHERE o.ano=2027;`,
      ),
    );
    expect((await open()).sourceLocked).toBe(true);
    await expect(change({ operation: 'source', source: 'planilhas' })).rejects.toMatchObject({
      status: 409,
    });
    // The workbooks of 2026 stay as they are.
    await expect(change({ operation: 'source', source: 'portal' }, 2026)).rejects.toMatchObject({
      status: 409,
    });
  });
  it('sends no second assessment before its trimester, nor in a year of workbooks', async () => {
    // Before the classes of 2027: once the year is over, its trimesters are closed.
    vi.setSystemTime('2027-01-15T12:00:00-03:00');
    onTestFinished(() => void vi.useRealTimers());
    const panel = await open();
    expect(panel.terms.map(({ begun, secondName }) => [begun, secondName])).toEqual([
      [false, 'Avaliação 2'],
      [false, 'Avaliação 2'],
      [false, 'Avaliação 2'],
    ]);
    const { rows } = await school.query<{ id: number }>(
      'SELECT i.id FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id WHERE o.ano=2027 AND i.trimestre=1 AND i.slot=2',
    );
    const marks = [{ part: String(rows[0]!.id), student: '20270001', from: null, to: 4 }];
    for (const year of [2027, 2026])
      await expect(
        change({ operation: 'second-assessment', term: 1, marks }, year),
      ).rejects.toMatchObject({ status: 409 });
  });
  it('counts who still has no grade, only in a trimester already being graded', async () => {
    expect((await open()).missing).toEqual([]);
    await school.exec(
      inYearSqlV1(
        2027,
        `INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) SELECT i.id,20270001,7000 FROM gradebook.instrumento i
          JOIN gradebook.oferta o ON o.id=i.oferta_id JOIN gradebook.disciplina d ON d.id=o.disciplina_id
          WHERE o.ano=2027 AND i.trimestre=1 AND i.slot IN (1,2) AND d.nome='ARTE';`,
      ),
    );
    const { missing } = await open();
    expect(new Set(missing.map(({ term }) => term))).toEqual(new Set([1]));
    expect(missing.find(({ subject }) => subject === 'ARTE')?.count).toBe(2);
    expect(missing.find(({ subject }) => subject === 'MATEMÁTICA')?.count).toBe(4);
    // In another class now, the grade came along: only the subjects without one wait there.
    await school.exec(
      `INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (900,2027,'6B','6º ANO B',6,'MATUTINO')`,
    );
    await seedGridV1(
      school,
      2027,
      [
        ['MATEMÁTICA', MARCOS],
        ['ARTE', CECILIA],
      ],
      true,
      900,
    );
    await school.exec(`UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=900 WHERE aluno_id=20270001;
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id) VALUES (2027,900,1,20270001,7,2027)`);
    const waiting = (await open()).missing.filter(({ classId }) => classId === '900');
    expect(waiting.map(({ subject, count }) => [subject, count])).toEqual([['MATEMÁTICA', 2]]);
  });
  it('keeps what the portal lends, the notices and what the assistant may do', async () => {
    expect((await change({ operation: 'open', open: true })).open).toBe(true);
    const lent = await change({ operation: 'resource', id: 'projetor-2', active: false });
    expect(lent.resources.map(({ id, active }) => [id, active])).toEqual([
      ['projetor-1', true],
      ['projetor-2', false],
      ['projetor-3', true],
      ['video', true],
    ]);
    const { notices } = await change({ operation: 'notice', text: 'Reunião', until: '2099-01-01' });
    expect(notices).toMatchObject([{ text: 'Reunião', until: '2099-01-01' }]);
    expect((await change({ operation: 'unnotice', id: notices[0]!.id })).notices).toEqual([]);
    const { assistant } = await change({
      operation: 'assistant',
      on: true,
      voice: true,
      model: 'haiku',
      perDay: 50_000,
    });
    expect(assistant).toMatchObject({
      on: true,
      model: 'haiku',
      voice: true,
      grades: true,
      perDay: 50_000,
      monthLimit: 100,
      way: 'claude',
    });
    const way = () => readWayV1(gradebookDatabaseV1(school));
    expect((await change({ operation: 'assistant', way: 'both' })).assistant.way).toBe('both');
    expect(await way()).toBe('both');
    await change({ operation: 'assistant', way: 'claude' });
    expect(await way()).toBe('claude');
  });
});

it('takes what the robot is taught only from who saw the rules there are', async () => {
  const teach = async (before: string, lessons: string) =>
    (await change({ operation: 'lessons', before, lessons })).assistant.lessons;
  const [one, two] = ['AV1 é a Prova.', 'AV1 é a Prova.\nAV2 é o Simulado.'];
  expect(await teach('', one)).toBe(one);
  expect(await teach(one, two)).toBe(two);
  // The answer was lost on the way, and it is asked again.
  expect(await teach(one, two)).toBe(two);
  await expect(teach(one, 'Outra regra.')).rejects.toMatchObject({ status: 409 });
});

it('refuses points that do not add up, and gives a new year the ones of before', async () => {
  const set = (values: string, year = 2027) =>
    school.exec(`UPDATE gradebook.ano_letivo SET ${values} WHERE ano=${year}`);
  for (const wrong of [
    // A trimester worth the whole year.
    `trimestre_total='{100000,30000,40000}'`,
    `trimestre_total='{100000,0,0}'`,
    `trimestre_qualitativo='{25000,16500,22000}'`,
    `trimestre_avaliacao1='{8500,NULL,13000}'`,
    `trimestre_avaliacao1='{8500,8500}'`,
    `minimo_aprovacao=100001`,
    `total_anual=1000,trimestre_total='{300,300,400}'`,
  ])
    await expect(set(wrong)).rejects.toThrow('ano_letivo_pontos_ck');
  await set(
    `total_anual=200000,minimo_aprovacao=140000,trimestre_total='{60000,60000,80000}',trimestre_qualitativo='{30000,30000,40000}',
      avaliacoes_da_escola=false`,
  );
  await school.exec(`INSERT INTO gradebook.atividade_padrao(ano,trimestre,posicao,nome,maximo)
    VALUES (2027,1,1,'CADERNO',5000),(2027,1,2,NULL,3000)`);
  await expect(
    school.exec('INSERT INTO gradebook.atividade_padrao(ano,trimestre,posicao) VALUES (2027,1,3)'),
  ).rejects.toThrow('atividade_padrao');
  await seedYearV1(school, 2028, null);
  const ready = await school.query(
    'SELECT trimestre,posicao,nome,maximo FROM gradebook.atividade_padrao WHERE ano=2028 ORDER BY posicao',
  );
  expect(ready.rows).toEqual([
    { trimestre: 1, posicao: 1, nome: 'CADERNO', maximo: 5000 },
    { trimestre: 1, posicao: 2, nome: null, maximo: 3000 },
  ]);
  const { rows } = await school.query(
    `SELECT total_anual,minimo_aprovacao,trimestre_total::text,trimestre_qualitativo::text,trimestre_avaliacao1::text,notas_no_site,
      avaliacoes_da_escola FROM gradebook.ano_letivo WHERE ano=2028`,
  );
  expect(rows).toEqual([
    {
      total_anual: 200000,
      minimo_aprovacao: 140000,
      trimestre_total: '{60000,60000,80000}',
      trimestre_qualitativo: '{30000,30000,40000}',
      trimestre_avaliacao1: '{8500,8500,13000}',
      notas_no_site: true,
      avaliacoes_da_escola: false,
    },
  ]);
});
