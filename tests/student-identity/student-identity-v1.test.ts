// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createGradebookImportService } from '../../server/gradebook/application/import/import-service';
import type { GradebookRelationImportRequestV9 } from '../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import {
  gradebookDatabaseV1,
  roleSqlV1,
  schoolDatabaseV1,
  seedYearV1,
} from '../support/school-database-v1';

/** The identity of a person (gradebook.student_identity) on the school's whole schema. */
let pg: PGlite;
const enrol = (id: number, year: number, name: string, uid: string | null = null) =>
  pg.query('INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES($1,$2,$3,$4)', [
    id,
    year,
    name,
    uid,
  ]);
const uidOf = async (id: number) =>
  (
    await pg.query<{ uid: string }>(
      'SELECT student_uid::text AS uid FROM gradebook.aluno WHERE id=$1',
      [id],
    )
  ).rows[0]!.uid;
const identities = async () =>
  (await pg.query<{ id: string }>('SELECT id::text FROM gradebook.student_identity')).rows.map(
    ({ id }) => id,
  );

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await seedYearV1(pg, 2026, null);
  await seedYearV1(pg, 2027, null);
  await enrol(101, 2026, 'SYNTHETIC HOMONYM');
  await enrol(102, 2026, 'SYNTHETIC HOMONYM');
}, 60_000);
afterAll(() => pg?.close());

it('keeps homonyms apart, and each identity through a corrected name or a repeated line', async () => {
  const uids = [await uidOf(101), await uidOf(102)];
  expect(new Set(uids).size).toBe(2);
  await pg.exec("UPDATE gradebook.aluno SET nome='SYNTHETIC CORRECTED' WHERE id=102");
  await pg.exec(`INSERT INTO gradebook.aluno(id,ano,nome) VALUES(102,2026,'SYNTHETIC CORRECTED')
    ON CONFLICT (id) DO UPDATE SET nome=EXCLUDED.nome`);
  expect([await uidOf(101), await uidOf(102)]).toEqual(uids);
  expect(await identities()).toHaveLength(2);
});

it('never moves from one student to another', async () => {
  await expect(
    pg.query('UPDATE gradebook.aluno SET student_uid=$1 WHERE id=101', [await uidOf(102)]),
  ).rejects.toThrow('student-identity-immutable');
});

it('has one student in each year, and is in another year only when it is said', async () => {
  const uid = await uidOf(102);
  await expect(enrol(201, 2026, 'SYNTHETIC DUPLICATE', uid)).rejects.toThrow(
    'aluno_student_uid_year_uk_v1',
  );
  await enrol(202, 2027, 'SYNTHETIC SAME PERSON', uid);
  expect(await uidOf(202)).toBe(uid);
  // The same name says nothing.
  await enrol(203, 2027, 'SYNTHETIC CORRECTED');
  expect(await uidOf(203)).not.toBe(uid);
});

it('stays when the student is removed, and a reused number does not inherit it', async () => {
  await enrol(110, 2026, 'SYNTHETIC REMOVED');
  const uid = await uidOf(110);
  await pg.exec('DELETE FROM gradebook.aluno WHERE id=110');
  expect(await identities()).toContain(uid);
  await enrol(110, 2026, 'SYNTHETIC REMOVED');
  expect(await uidOf(110)).not.toBe(uid);
});

it('is written only by the enrolment, which the Banco may do and nobody else', async () => {
  const { rows } = await pg.query(`SELECT
      (SELECT relrowsecurity FROM pg_class WHERE oid='gradebook.student_identity'::regclass) AS rls,
      (SELECT count(*)::integer FROM pg_roles r,unnest(ARRAY['INSERT','UPDATE','DELETE','TRUNCATE']) p
        WHERE r.rolname IN ('anon','authenticated','gradebook_app','student_portal_app')
          AND has_table_privilege(r.oid,'gradebook.student_identity',p)) AS writes,
      (SELECT count(*)::integer FROM pg_roles r
        WHERE r.rolname IN ('anon','authenticated','gradebook_app','student_portal_app')
          AND has_function_privilege(r.oid,'gradebook.assign_student_uid_v1()','EXECUTE')) AS calls`);
  expect(rows).toEqual([{ rls: true, writes: 0, calls: 0 }]);
  const enrolment = "INSERT INTO gradebook.aluno(id,ano,nome) VALUES(330,2026,'SYNTHETIC BACKEND')";
  await expect(roleSqlV1(pg, 'student_portal_app').unsafe(enrolment)).rejects.toThrow(
    'permission denied',
  );
  await roleSqlV1(pg, 'gradebook_app').unsafe(enrolment);
  expect(await identities()).toContain(await uidOf(330));
});

it('comes once with the import of the Relação, without a Portal account', async () => {
  const service = createGradebookImportService(gradebookDatabaseV1(pg));
  const request: GradebookRelationImportRequestV9 = {
    transportVersion: 9,
    operation: 'persist-relacao',
    ano: 2026,
    manifest: {
      fileName: 'SYNTHETIC IDENTITY.xlsb',
      sha256: 'a'.repeat(64),
      parserVersion: 'synthetic-identity-v1',
    },
    turmas: [
      {
        codigo: 'ID1114',
        nome: 'SYNTHETIC IDENTITY CLASS',
        etapa: 6,
        turno: 'MATUTINO',
        alunos: [[1, 'SYNTHETIC IMPORT IDENTITY', 0]],
      },
    ],
  };
  const before = await identities();
  expect(await service.execute(request)).toMatchObject({ state: 'applied' });
  const after = await identities();
  expect(after).toHaveLength(before.length + 1);
  expect(await service.execute(request)).toMatchObject({ state: 'no-changes' });
  expect(await identities()).toEqual(after);
  // The first card opens the account (qr-service-v1.ts).
  expect((await pg.query('SELECT 1 FROM student_portal.account')).rows).toEqual([]);
});
