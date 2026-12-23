import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import type { ReconciliationContextV1 } from '../../../shared/student-identity/reconciliation-v1';
import {
  RECONCILIATION_ACTOR_V1,
  reconciliationSchoolV1,
  type ReconciliationSchoolV1,
} from './reconciliation-support-v1';

/** "Excluir aluno lançado por engano" (20/11/2026) on the real schema, with synthetic students. */
let school: ReconciliationSchoolV1;
let owner: ReconciliationSchoolV1['owner'];
const uids = new Map<number, string>();
const base = { contractVersion: 1 as const, academicYear: 2026 as const };
/** An account opened by the first card of each student (openAccountsV1). */
const openAccounts = (ids: number[], state = 'pending-activation') =>
  owner.unsafe(
    `INSERT INTO student_portal.account(id,student_uid,auth_state)
     SELECT student_uid,student_uid,$2 FROM gradebook.aluno WHERE id=ANY($1::integer[])`,
    [ids, state],
  );
/** Everything there is of a student in the year, and the account of the person. */
async function traces(id: number) {
  const [found] = await owner.unsafe(
    `SELECT (SELECT count(*)::integer FROM gradebook.aluno WHERE id=$1) AS student,
       (SELECT count(*)::integer FROM gradebook.vinculo WHERE aluno_id=$1) AS places,
       (SELECT count(*)::integer FROM student_portal.account WHERE student_uid=$2::uuid) AS accounts`,
    [id, uids.get(id)!],
  );
  return { ...found };
}
/** What the last write published to the Portal. */

beforeAll(async () => {
  school = await reconciliationSchoolV1();
  ({ owner } = school);
  // 720001, 720003, 720004 and 720005 were entered by mistake (nothing else); 720002 has a grade.
  await school.exec(`INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES(2026,60000,2);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(720001,2026,'6A','SYNTHETIC CLASS 6A',6,'MATUTINO');
    INSERT INTO gradebook.aluno(id,ano,nome) VALUES(720001,2026,'SYNTHETIC MISTAKE'),(720002,2026,'SYNTHETIC GRADED'),
      (720003,2026,'SYNTHETIC ACTIVE'),(720004,2026,'SYNTHETIC ENTERED ONCE'),(720005,2026,'SYNTHETIC BOTH YEARS');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,720001,720001,33,NULL),(2026,720001,720002,1,NULL);
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao,fora_da_relacao)
      SELECT 2026,720001,id,id-720000+40,NULL,true FROM gradebook.aluno WHERE id>720002;
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES(720001,2026,'SYNTHETIC SUBJECT');
    INSERT INTO gradebook.professor(id,ano,nome) VALUES(720001,2026,'SYNTHETIC TEACHER');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES(720001,2026,720001,720001,720001);
    INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao) VALUES(720001,720001,1,1,1000,'PROVA');
    INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES(720001,720002,500);`);
  await school.inYear(
    2027,
    `SELECT student_portal.open_school_year_v1(2027::smallint);
    INSERT INTO gradebook.aluno(id,ano,nome,student_uid) SELECT 730005,2027,nome,student_uid FROM gradebook.aluno WHERE id=720005;`,
  );
  for (const row of await owner.unsafe(
    'SELECT id,student_uid::text FROM gradebook.aluno WHERE ano=2026',
  ))
    uids.set(Number(row.id), String(row.student_uid));
}, 60_000);
afterAll(() => school?.drop());

let context: ReconciliationContextV1;
beforeEach(async () => {
  const response = await school.service.execute({ ...base, operation: 'catalog' });
  if (response.state !== 'ready' || response.operation !== 'catalog')
    throw new Error('catalog missing');
  context = response.context;
});
async function removable(id: number) {
  const response = await school.service.execute({
    ...base,
    operation: 'detail',
    studentUid: uids.get(id),
  });
  if (response.state !== 'ready' || response.operation !== 'detail') throw new Error('detail');
  return response.removable;
}
const removal = (id: number) => ({
  ...base,
  operation: 'remove-student' as const,
  generation: context.generation,
  expectedRevision: context.revision,
  idempotencyKey: crypto.randomUUID(),
  studentUid: uids.get(id)!,
});

it('only a student out of the Relação with nothing in the system is offered for removal', async () => {
  // Still in the Relação: the line has to be deleted there first.
  expect(await removable(720001)).toBe(false);
  // What the next Relação import does once both lines are deleted (relational-import-writer.ts).
  await owner.unsafe(
    'UPDATE gradebook.vinculo SET fora_da_relacao=true WHERE aluno_id IN (720001,720002)',
  );
  expect(await removable(720001)).toBe(true);
  expect(await removable(720002)).toBe(false);
});

it('opening the photo editor does not keep the student; a saved or pending photo does', async () => {
  // What opening the editor of a student without a photo leaves behind (catalog-repository-v1.ts).
  await owner.unsafe('INSERT INTO student_photos.photo_family_v1(student_uid) VALUES($1::uuid)', [
    uids.get(720001)!,
  ]);
  const photo = (change: string) =>
    owner.unsafe(`UPDATE student_photos.photo_family_v1 SET ${change} WHERE student_uid=$1::uuid`, [
      uids.get(720001)!,
    ]);
  expect(await removable(720001)).toBe(true);
  await photo('pending_request=gen_random_uuid()');
  expect(await removable(720001)).toBe(false);
  await photo('pending_request=NULL,revision=gen_random_uuid()');
  expect(await removable(720001)).toBe(false);
  await photo('revision=NULL');
  expect(await removable(720001)).toBe(true);
});

it('a student marked approved by the previous Conselho stays; one marked not approved may go (BN-DEC-070)', async () => {
  const mark = (value: boolean | null) =>
    owner.unsafe(
      'UPDATE gradebook.aluno SET conselho_anterior=$1,conselho_anterior_por=CASE WHEN $1::boolean IS NULL THEN NULL ELSE $2::uuid END WHERE id=720001',
      [value, RECONCILIATION_ACTOR_V1],
    );
  try {
    await mark(false);
    expect(await removable(720001)).toBe(true);
    await mark(true);
    expect(await removable(720001)).toBe(false);
  } finally {
    await mark(null);
  }
  expect(await removable(720001)).toBe(true);
});

it('a student with a grade is never removed', async () => {
  expect(await school.service.execute(removal(720002))).toMatchObject({
    state: 'conflict',
    reason: 'O aluno tem dados no sistema e não pode ser excluído.',
  });
  expect(await traces(720002)).toEqual({ student: 1, places: 1, accounts: 0 });
});

it('an account somebody already used keeps the student, its place and the account', async () => {
  await openAccounts([720003], 'active');
  await openAccounts([720004]);
  // Reset by the school after the first access: pending again, but it is of a real student.
  await owner.unsafe(
    `INSERT INTO student_portal.audit_event(event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version)
     VALUES(gen_random_uuid(),now(),$1::uuid,$1::uuid,'{"kind":"account","academicYear":2026}','activated','success',gen_random_uuid(),1)`,
    [uids.get(720004)!],
  );
  for (const id of [720003, 720004]) {
    expect(await school.service.execute(removal(id))).toMatchObject({
      state: 'conflict',
      reason: 'A conta do Portal deste aluno já foi usada. Ele não pode ser excluído.',
    });
    expect(await traces(id)).toEqual({ student: 1, places: 1, accounts: 1 });
  }
});

it('removes at once the class place, the student and the card nobody used', async () => {
  await openAccounts([720001]);
  const versions = () =>
    owner.unsafe(
      `SELECT academic_year,(academic_counter+portal_link_counter
        +(SELECT sum(version) FROM student_portal.account))::integer AS version
      FROM student_portal.academic_revision ORDER BY academic_year`,
    );
  await owner.unsafe('UPDATE student_portal.account SET version=5 WHERE student_uid=$1::uuid', [
    uids.get(720001)!,
  ]);
  const before = await versions();
  const request = removal(720001);
  const removed = await school.service.execute(request);
  expect(removed.state).toBe('committed');
  if (removed.state !== 'committed') return;
  expect(await traces(720001)).toEqual({ student: 0, places: 0, accounts: 0 });
  // Only this student (and its former classmates, which the Portal derives) is prepared again.
  expect(await school.lastPublication()).toEqual({
    cause: 'relation',
    academic: true,
    ids: [720001],
  });
  // A list of accounts read before, of any year, is old now.
  for (const [index, { version }] of (await versions()).entries())
    expect(version).toBeGreaterThan(before[index]!.version);
  const [decision] = await owner.unsafe(
    `SELECT action,student_uid,actor_id::text,before_state FROM gradebook.student_reconciliation_decision_v1 WHERE id=$1::uuid`,
    [removed.operationId],
  );
  expect(decision).toEqual({
    action: 'remove-student',
    student_uid: null,
    actor_id: RECONCILIATION_ACTOR_V1,
    before_state: {
      name: 'SYNTHETIC MISTAKE',
      classLabel: '6A',
      number: 33,
      studentUid: uids.get(720001),
      academicStudentId: 720001,
    },
  });
  // The same request again: the same answer. Its key with another student: a conflict.
  expect(await school.service.execute(request)).toMatchObject({
    state: 'committed',
    operationId: removed.operationId,
  });
  expect(await school.service.execute({ ...request, studentUid: uids.get(720005) })).toMatchObject({
    state: 'conflict',
  });
  expect(await traces(720005)).toEqual({ student: 1, places: 1, accounts: 0 });
});

it('who is in another year loses only this one: the account and the other year stay', async () => {
  await openAccounts([720005]);
  expect(await school.service.execute(removal(720005))).toMatchObject({ state: 'committed' });
  expect(await traces(720005)).toEqual({ student: 0, places: 0, accounts: 1 });
  expect(await owner.unsafe('SELECT nome FROM gradebook.aluno WHERE id=730005')).toHaveLength(1);
});
