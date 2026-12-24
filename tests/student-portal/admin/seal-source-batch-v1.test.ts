// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  saveSealCacheV1,
  type SealCacheWriteV1,
} from '../../../server/student-portal/admin/seal-cache-v1';
import { readSealsV1 } from '../../../server/student-portal/admin/seals-read-v1';
import {
  portalStoreV1,
  type StudentPortalPostgresQueryV1,
  type StudentPortalPostgresSqlV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { PolicyServiceV1 } from '../../../server/student-portal/policies/policy-service-v1';
import { scopedSelfV2 } from '../../../server/student-portal/publication/scoped-self-v2';
import { ScopedPublicationServiceV2 } from '../../../server/student-portal/publication/scoped-publication-service-v2';
import { publicationContextV1 } from '../../../server/student-portal/publication/self-projection-reader-v1';
import { brilliantSealCountV1 } from '../../../shared/student-portal-contracts/brilliant-seal-v1';
import type { ScopeV1 } from '../../../shared/student-portal-contracts/core-v1';
import type { EffectiveSettingsV1 } from '../../../shared/student-portal-contracts/policy-v1';
import {
  openPortalV1,
  recordMarksV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedMarksV1,
  seedYearV1,
} from '../../support/school-database-v1';

const ACTOR = '11111111-1111-4111-8111-111111111111';
const REQUEST = '75600000-0000-4000-8000-000000000001';
const CLASS = { kind: 'class', academicYear: 2026, classId: 2026 } as const;
/** The account of each student, by number: an id of its own, as the accounts of 2026 have. */
const accountId = (number: number) => `75600000-0000-4000-8000-${String(number).padStart(12, '0')}`;
const account = (number: number, academicYear = 2026) =>
  ({ kind: 'account', academicYear, accountId: accountId(number) }) as const;
let pg: PGlite;
let portal: StudentPortalPostgresSqlV1;
const statements: string[] = [];

/** The administrative read of the seals, in its own read-only snapshot. */
function read(scope: ScopeV1, accountIds?: string[], writes: SealCacheWriteV1[] = []) {
  statements.length = 0;
  return portal.begin(async (tx) => {
    await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
    const recorded: StudentPortalPostgresQueryV1 = {
      unsafe: (query, parameters) => {
        statements.push(query);
        return tx.unsafe(query, parameters);
      },
    };
    const result = await readSealsV1(
      recorded,
      {
        contractVersion: 2,
        operation: 'seals-read',
        page: { limit: 100 },
        scope,
        ...(accountIds ? { accountIds } : {}),
      },
      REQUEST,
      new Date(),
      writes,
    );
    if (result.state !== 'seals-read') throw new Error(result.state);
    return new Map(result.items.map((item) => [item.accountId, item.seals]));
  });
}
/** What the family counts in the Portal; null when it shows them no marks. */
const shown = (number: number, academicYear = 2026) =>
  portal.begin(async (tx) => {
    const context = await publicationContextV1(
      portal,
      tx,
      portalStoreV1(tx),
      accountId(number),
      academicYear,
    );
    const self = await scopedSelfV2(tx, context!, REQUEST);
    return self.state === 'ready' ? brilliantSealCountV1(self.subjects) : null;
  });
async function set(scope: ScopeV1, value: Partial<EffectiveSettingsV1['value']>) {
  const policy = new PolicyServiceV1(portal);
  await policy.mutate(ACTOR, {
    contractVersion: 1,
    operation: 'settings-set',
    scope,
    value,
    expectedVersion: (await policy.read(scope)).version,
    idempotencyKey: crypto.randomUUID(),
    acknowledgeImmediateEffect: true,
  });
}

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  portal = roleSqlV1(pg, 'student_portal_app');
  await seedYearV1(pg, 2026, schoolDayV1(-300));
  // Everybody but the last one has an account.
  await pg.exec(`INSERT INTO gradebook.aluno(id,ano,nome)
      SELECT 20260000+n,2026,'ESTUDANTE INVENTADO '||n FROM generate_series(1,200) n;
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id)
      SELECT 2026,2026,n,20260000+n FROM generate_series(1,200) n;
    INSERT INTO student_portal.account(id,student_uid,auth_state)
      SELECT ('75600000-0000-4000-8000-'||lpad((id-20260000)::text,12,'0'))::uuid,student_uid,'active'
      FROM gradebook.aluno WHERE id<20260200;
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (2,2026,'6B','6º ANO B',6,'MATUTINO');`);
  await openPortalV1(pg, 2026);
  await seedMarksV1(pg, 2026, 12);
  // Full marks in the 1st trimester: its own seal and the one of the AV1.
  await pg.exec(
    'UPDATE gradebook.nota SET valor=6750; UPDATE gradebook.fechamento SET am1_fonte=30000;',
  );
  await recordMarksV1(pg, 2026);
  const service = new ScopedPublicationServiceV2(portal);
  const school = { kind: 'school', academicYear: 2026 } as const;
  const { version, dataVersion } = await service.read(school);
  await service.command(ACTOR, {
    contractVersion: 1,
    operation: 'publish',
    scope: school,
    period: 'T1',
    targetDataVersion: dataVersion,
    expectedVersion: version,
    idempotencyKey: crypto.randomUUID(),
  });
}, 60_000);
afterAll(async () => {
  await pg?.close();
});

describe('school seal counts (owner decision 10/12/2026)', () => {
  it.each([2, 200])('uses two SQL statements for %i students, one when stored', async (size) => {
    const writes: SealCacheWriteV1[] = [];
    const ids = Array.from({ length: size }, (_, index) => accountId(index + 1));
    const seals = await read({ kind: 'school', academicYear: 2026 }, ids, writes);
    // The last student has no account, and so no count, stored or not.
    expect(seals.size).toBe(Math.min(size, 199));
    expect([...seals.values()].every((count) => count === 2)).toBe(true);
    expect(writes).toHaveLength(Math.min(size, 199));
    expect(statements).toHaveLength(2);
    await saveSealCacheV1(portal, writes);
    const again: SealCacheWriteV1[] = [];
    expect(await read({ kind: 'school', academicYear: 2026 }, ids, again)).toEqual(seals);
    expect(again).toEqual([]);
    expect(statements).toHaveLength(1);
    await pg.exec('DELETE FROM student_portal.seal_count_cache_v1');
  });

  it("equals the student's own Portal count when every mark is already shown", async () => {
    const seals = await read(CLASS);
    expect(seals.size).toBe(200);
    expect(await shown(1)).toBe(2);
    expect(seals.get(accountId(1))).toBe(2);
  });

  it('counts every prepared mark, whatever the family may see yet', async () => {
    const { calendar } = (await new PolicyServiceV1(portal).read(account(1))).value;
    await set(account(2), { accessEnabled: false });
    await set(account(3), { showPartials: false });
    if (calendar.disclosure.mode !== 'agenda') throw new Error('synthetic-agenda-required');
    const { periods } = calendar.disclosure;
    await set(account(4), {
      calendar: {
        ...calendar,
        disclosure: {
          mode: 'agenda',
          periods: { ...periods, T1: { enabled: false, schedule: [] } },
        },
      },
    });
    // The family's view hides or trims marks; the school's count stays the same for all of them.
    expect([await shown(2), await shown(3), await shown(4)]).toEqual([null, 1, null]);
    const seals = await read(CLASS);
    expect([2, 3, 4].map((number) => seals.get(accountId(number)))).toEqual([2, 2, 2]);
  });

  it('gives no count to who is blocked, left the school, changed class just now or has no account', async () => {
    await pg.exec(`UPDATE student_portal.account SET blocked=true WHERE id='${accountId(5)}';
      UPDATE gradebook.vinculo SET situacao=4 WHERE aluno_id=20260006;
      UPDATE gradebook.vinculo SET turma_id=2 WHERE aluno_id=20260007;`);
    const uid = (
      await pg.query<{ uid: string }>(
        'SELECT student_uid::text AS uid FROM gradebook.aluno WHERE id=20260200',
      )
    ).rows[0]!.uid;
    const ids = [accountId(1), accountId(5), accountId(6), accountId(7), uid];
    expect([...(await read({ kind: 'school', academicYear: 2026 }, ids))]).toEqual(
      expect.arrayContaining([
        [accountId(1), 2],
        [accountId(5), null],
        [accountId(6), null],
        [accountId(7), null],
        [uid, null],
      ]),
    );
  });

  it('keeps one total for each school year of the same account', async () => {
    await seedYearV1(pg, 2027, schoolDayV1(0));
    await pg.exec(`SET session_replication_role=replica;
      INSERT INTO gradebook.aluno(id,ano,nome,student_uid)
        SELECT 20270001,2027,nome,student_uid FROM gradebook.aluno WHERE id=20260001;
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2027,2027,1,20270001);
      SET session_replication_role=origin;`);
    await openPortalV1(pg, 2027);
    await seedMarksV1(pg, 2027, 12);
    const writes: SealCacheWriteV1[] = [];
    expect((await read(account(1), undefined, writes)).get(accountId(1))).toBe(2);
    expect((await read(account(1, 2027), undefined, writes)).get(accountId(1))).toBe(0);
    await saveSealCacheV1(portal, writes);
    expect(
      (
        await pg.query(
          'SELECT academic_year,seals FROM student_portal.seal_count_cache_v1 ORDER BY academic_year',
        )
      ).rows,
    ).toEqual([
      { academic_year: 2026, seals: 2 },
      { academic_year: 2027, seals: 0 },
    ]);
    // Both stored totals hold: nothing is counted again.
    for (const year of [2026, 2027]) {
      const again: SealCacheWriteV1[] = [];
      await read(account(1, year), undefined, again);
      expect(again).toEqual([]);
    }
  });
});
