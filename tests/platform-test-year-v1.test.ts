// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../server/env';
import {
  askedSchemaV1,
  keepAfterV1,
  keepAskedV1,
} from '../server/gradebook/application/teachers/asked-v1';
import { readWayV1 } from '../server/gradebook/application/teachers/agenda-v1';
import { paidSqlV1, payAskV1 } from '../server/gradebook/application/teachers/asks-v1';
import { readImproveV1 } from '../server/gradebook/application/teachers/improve-v1';
import { forgetAskedV1 } from '../server/gradebook/application/teachers/papers-v1';
import { changeTeachersPortalV1 } from '../server/gradebook/application/teachers/portal-changes-v1';
import {
  readTeachersPortalV1,
  TeachersPortalClosedV1,
} from '../server/gradebook/application/teachers/portal-v1';
import type { GradebookPostgresDatabaseV1 } from '../server/gradebook/persistence/postgres/postgres-database-v1';
import { envAtV1 } from '../server/http/teachers-address-v1';
import { changeTestYearV1, readTestYearV1 } from '../server/platform/test-year-http-v1';
import {
  centroOnTestYearV1,
  markedV1,
  openSchoolSqlV1,
  portalOnTestYearV1,
  testYearSqlV1,
} from '../server/platform/test-year-v1';
import { PhotoStorageV1 } from '../server/student-photos/storage-v1';
import { TEST_YEAR_HEADER_V1 } from '../shared/test-year-v1';
import {
  applyMigrationV1,
  gradebookDatabaseV1,
  inYearSqlV1,
  schoolDatabaseV1,
  seedStudentV1,
  testYearDatabaseV1,
} from './support/school-database-v1';

const ADMIN = '00000000-0000-4000-8000-00000000aaaa';
const TEACHER = '00000000-0000-4000-8000-00000000bbbb';
const DATES = {
  yearStartsAt: '2026-02-23T03:00:00Z',
  t1EndsAt: '2026-05-16T03:00:00Z',
  t2StartsAt: '2026-05-18T03:00:00Z',
  t2EndsAt: '2026-09-01T03:00:00Z',
  t3StartsAt: '2026-09-01T03:00:00Z',
  t3EndsAt: '2026-12-16T03:00:00Z',
  yearEndsAt: '2026-12-23T03:00:00Z',
};
const SCHEMAS = ['gradebook', 'student_portal', 'attendance', 'student_photos', 'library'];

describe('a statement of the school on the copy', () => {
  it('has the names of the copy and its day, and leaves the words of the school alone', () => {
    expect(
      testYearSqlV1(
        `SELECT set_config('student_portal.audit_actor_id',$1,true) FROM gradebook.nota n WHERE domain='gradebook'
        AND nspname='attendance' AND day<(now() AT TIME ZONE 'America/Bahia')::date AND at<now()`,
      ),
    ).toBe(
      `SELECT set_config('teste_student_portal.audit_actor_id',$1,true) FROM teste_gradebook.nota n WHERE domain='gradebook'
        AND nspname='teste_attendance' AND day<((now()-ano_teste.atraso_v1()) AT TIME ZONE 'America/Bahia')::date AND at<now()`,
    );
  });
  it('is what goes through a marked connection, in a transaction too, and nothing else is', async () => {
    const seen: string[] = [];
    const statements = { unsafe: (text: string) => void seen.push(text) };
    const client = {
      ...statements,
      begin: (work: (tx: typeof statements) => unknown) => work(statements),
    };
    const open = vi.fn((_address: string) => client);
    for (const address of ['postgres://school', markedV1('postgres://school')]) {
      const sql = openSchoolSqlV1(address, open);
      sql.unsafe('SELECT 1 FROM library.copy');
      await sql.begin((tx) => tx.unsafe('SELECT 2 FROM library.copy'));
    }
    expect(open.mock.calls.flat()).toEqual(['postgres://school', 'postgres://school']);
    expect(seen).toEqual([
      'SELECT 1 FROM library.copy',
      'SELECT 2 FROM library.copy',
      'SELECT 1 FROM teste_library.copy',
      'SELECT 2 FROM teste_library.copy',
    ]);
  });
});

it('pays Claude on the account of the school, also in the test year: the key is one', async () => {
  const said: string[] = [paidSqlV1('AND paid.oid=$1::uuid')];
  const executeNative = vi.fn(async (sql: string) => void said.push(sql));
  await payAskV1({ executeNative } as never, ADMIN, 2600);
  expect(said).toHaveLength(2);
  expect(said.map(testYearSqlV1)).toEqual(said);
});

describe('the environment of a page', () => {
  const calls: unknown[] = [];
  const env = {
    PROD_DB: { connectionString: 'postgres://school' },
    COLLECTOR_DB: { connectionString: 'postgres://collector' },
    NOTAS_SYNC_SERVICE: {},
    PHOTO_STORAGE_SERVICE_KEY: 'k'.repeat(40),
    PORTAL_SERVICE: { query: (...what: unknown[]) => void calls.push(what) },
    COUNCIL_ROOM: { idFromName: (name: string) => name, get: (id: string) => id },
  } as unknown as RuntimeEnv;
  const at = (path: string, headers: Record<string, string> = { [TEST_YEAR_HEADER_V1]: '1' }) =>
    envAtV1(env, new Request(`https://admin.escolaieda.com${path}`, { headers }));

  it('is of the test year only when the page says so, and never for the Coletor, accounts or sessions', () => {
    expect(at('/api/gradebook/performance', { Cookie: `${TEST_YEAR_HEADER_V1}=1` })).toBe(env);
    for (const path of [
      '/api/frequency-collector/frequency',
      '/api/platform/accounts',
      '/api/platform/test-year',
      '/api/me',
      '/auth/login',
      // The teachers' files are the same.
      '/api/gradebook/teachers-cloud?em=minha',
      '/api/gradebook/teachers-cloud-file?em=minha',
      '/api/gradebook/teachers-cloud-panel',
    ])
      expect(at(path)).toBe(env);
    for (const path of [
      '/api/gradebook/performance',
      '/api/library/titles',
      '/api/student-photos/admin/save',
      '/api/student-portal/admin/command',
      '/api/student-reconciliation/v1',
    ])
      expect(at(path).PROD_DB).toEqual({ connectionString: markedV1('postgres://school') });
    // A file that opens in a tab of its own says it in its address.
    const file = '/api/gradebook/teachers-panel?ano=2026&arquivo=1';
    expect(at(file, {})).toBe(env);
    expect(at(`${file}&teste=15`, {})).not.toBe(env);
    expect(at('/api/frequency-collector/frequency?teste=15', {})).toBe(env);
  });
  it('tells the Portal where it is, has its own council room and leaves the workbooks alone', () => {
    const test = centroOnTestYearV1(env);
    (test.PORTAL_SERVICE as { query(...what: unknown[]): void }).query({ actorId: ADMIN }, 'asked');
    expect(calls).toEqual([[{ actorId: ADMIN, testYear: true }, 'asked']]);
    const rooms = test.COUNCIL_ROOM as { idFromName(name: string): string };
    expect(rooms.idFromName('council-room:school')).toBe('council-room:school-teste');
    // A phone comes by the code of the room alone.
    expect(rooms.idFromName('council-room:ABC234')).toBe('council-room:ABC234');
    expect(test.NOTAS_SYNC_SERVICE).toBeUndefined();
    expect(test.COLLECTOR_DB).toBe(env.COLLECTOR_DB);
  });
  it('gives the Portal do Aluno the copy and rooms of its own', () => {
    const { PORTAL_DB, PORTAL_LIVE } = portalOnTestYearV1({
      PORTAL_DB: { connectionString: 'postgres://portal' },
      PORTAL_LIVE: { idFromName: (name: string) => name, get: (id: string) => id },
    });
    expect(PORTAL_DB).toEqual({ connectionString: markedV1('postgres://portal') });
    expect(PORTAL_LIVE!.idFromName('student:2026')).toBe('student:2026:teste');
  });
  it('never lets a file of the school go', async () => {
    const send = vi.fn(async () => new Response('[]'));
    const paths = ['write/00000000-0000-4000-8000-000000000001/a/b.webp'];
    const forget = (key: string) =>
      new PhotoStorageV1(key, async () => undefined, send).removeForgotten(
        paths,
        AbortSignal.timeout(1000),
      );
    await forget(markedV1('k'.repeat(40)));
    expect(send).not.toHaveBeenCalled();
    await forget('k'.repeat(40));
    expect(send).toHaveBeenCalledOnce();
  });
});

describe('the copy', () => {
  let pg: PGlite;
  let school: GradebookPostgresDatabaseV1;
  let copy: GradebookPostgresDatabaseV1;
  const run = (operation: 'create' | 'continue' | 'remove') =>
    changeTestYearV1(school, operation, ADMIN, (work) => work(copy));
  const make = async () => {
    let made = await run('create');
    while (made && made.done < made.steps) made = await run('continue');
    return made;
  };
  const one = async <Row>(sql: string) => (await pg.query<Row>(sql)).rows[0]!;
  const teacher = { oid: TEACHER, name: 'PESSOA INVENTADA', admin: false };

  beforeAll(async () => {
    pg = await schoolDatabaseV1();
    school = gradebookDatabaseV1(pg);
    copy = testYearDatabaseV1(pg);
    await pg.exec(`INSERT INTO gradebook.ano_letivo(ano,max_componentes_conselho,notas_no_site) VALUES (2026,2,false);
      INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (1,2026,'6A','6º ANO A',6,'M');
      INSERT INTO gradebook.professor(ano,nome) VALUES (2026,'NOME NA PLANILHA');
      INSERT INTO gradebook.disciplina(ano,nome) VALUES (2026,'PORTUGUÊS');
      INSERT INTO gradebook.oferta(ano,turma_id,professor_id,disciplina_id) VALUES (2026,1,1,1);`);
    await seedStudentV1({ exec: (sql) => pg.exec(sql.replaceAll('(2026,2026,', '(2026,1,')) }, 1, {
      2026: null,
    });
    const days = Array.from({ length: 297 }, (_, day) =>
      new Date(Date.UTC(2026, 1, 23 + day)).toISOString().slice(0, 10),
    )
      .filter((date) => new Date(date).getUTCDay() % 6 > 0)
      .map((date) => ({ date, kind: 'letivo' }))
      .slice(0, 200);
    await pg.exec(
      inYearSqlV1(
        2026,
        `INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo)
          SELECT t*20+s,1,t,s,10000 FROM generate_series(1,3) t, unnest(ARRAY[1,2,11]) s;
        INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) SELECT id,20260001,7000 FROM gradebook.instrumento;
        INSERT INTO gradebook.fechamento(oferta_id,aluno_id,rec1,rec_nc_mask,u_fonte) VALUES (1,20260001,5000,4,70000);
        INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por) VALUES (20260001,1,'${ADMIN}');
        INSERT INTO gradebook.professor_conta(oid,nome,email,acesso)
          VALUES ('${TEACHER}','Pessoa Inventada','p@escola.example',false);
        UPDATE student_portal.school_calendar_v1 SET starts_on='2026-02-23',days_json='${JSON.stringify(days)}'
          WHERE academic_year=2026;
        INSERT INTO student_portal.setting(scope_key,field_key,scope_kind,academic_year,value_json,source_scope_json,version)
          VALUES ('school:2026','calendar','school',2026,'${JSON.stringify(DATES)}','{}',1);`,
      ),
    );
    // The week of the class, as the Coletor brings it.
    await pg.exec(`SET session_replication_role=replica;
      INSERT INTO attendance.schedule_version_v2(id,academic_year,class_id,source_version,source_class_id,source_class_label,
          content_hash,lessons_json,observed_at,actor_id,device_id)
        VALUES ('${ADMIN}',2026,1,'sha256:'||repeat('a',64),'1','1',repeat('a',43),
          '[{"weekday":1,"slot":1,"subject":"LÍNGUA PORTUGUESA"}]',now(),'${ADMIN}','${ADMIN}');
      INSERT INTO attendance.schedule_state_v2(academic_year,class_id,current_version_id,last_observed_at,last_received_at,teachers_json)
        VALUES (2026,1,'${ADMIN}',now(),now(),'[{"subject":"LÍNGUA PORTUGUESA","sourceId":"301","name":"PESSOA INVENTADA"}]');
      SET session_replication_role=origin;`);
  }, 60_000);
  afterAll(() => pg?.close());

  it('says the same of every function and view as the server does of a statement', async () => {
    const { rows } = await pg.query<{ text: string; renamed: string }>(
      `SELECT text,ano_teste.trocar_v1(text) AS renamed FROM (
        SELECT pg_get_functiondef(p.oid) AS text FROM pg_proc p WHERE pronamespace::regnamespace::text=ANY($1)
        UNION ALL SELECT pg_get_viewdef(c.oid) FROM pg_class c WHERE relkind='v' AND relnamespace::regnamespace::text=ANY($1)) x`,
      [SCHEMAS],
    );
    expect(rows.length).toBeGreaterThan(50);
    // Only a function says where it looks for a name written without its schema.
    const path = /search_path TO 'pg_catalog', 'teste_/u;
    for (const { text, renamed } of rows)
      expect(renamed.replace(path, "search_path TO 'pg_catalog', '")).toBe(testYearSqlV1(text));
  });

  it('is the school with the 3rd trimester still to give, and changing it changes nothing real', async () => {
    const made = await make();
    expect(made).toMatchObject({ year: 2026, done: made!.steps });
    expect(await readTestYearV1(school)).toEqual(made);
    // Everything the school has is in it, under the same names.
    const { rows } = await pg.query<{ kind: string; school: number; copy: number }>(
      `SELECT kind,count(*) FILTER (WHERE name=ANY($1))::int AS school,count(*) FILTER (WHERE name=ANY($2))::int AS copy FROM (
        SELECT 'relation '||relkind::text AS kind,relnamespace::regnamespace::text AS name FROM pg_class
        UNION ALL SELECT 'constraint '||contype::text,connamespace::regnamespace::text FROM pg_constraint
        UNION ALL SELECT 'function',pronamespace::regnamespace::text FROM pg_proc
        UNION ALL SELECT 'trigger',relnamespace::regnamespace::text FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid WHERE NOT tgisinternal
        UNION ALL SELECT 'policy',schemaname::text FROM pg_policies
        UNION ALL SELECT 'grant '||privilege_type,relnamespace::regnamespace::text FROM pg_class c, aclexplode(relacl) WHERE grantee NOT IN (10,relowner)
      ) x GROUP BY kind`,
      [SCHEMAS, SCHEMAS.map((name) => `teste_${name}`)],
    );
    for (const { kind, school: there, copy: here } of rows)
      expect([kind, here]).toEqual([kind, there]);

    const marks = (prefix: string) =>
      one<{ first: number; third: number; closing: unknown }>(
        `SELECT count(*) FILTER (WHERE trimestre<3)::int AS first,count(*) FILTER (WHERE trimestre=3)::int AS third,
          (SELECT json_build_array(rec1,rec_nc_mask,u_fonte) FROM ${prefix}gradebook.fechamento) AS closing
        FROM ${prefix}gradebook.nota n JOIN ${prefix}gradebook.instrumento i ON i.id=n.instrumento_id`,
      );
    expect(await marks('teste_')).toEqual({ first: 6, third: 0, closing: [null, 0, null] });
    expect(await marks('')).toEqual({ first: 6, third: 3, closing: [5000, 4, 70000] });

    // The teacher of the subject by the Smecel, whose portal is only open in the test.
    await pg.exec(`UPDATE teste_gradebook.professor_conta SET acesso=true;
      UPDATE teste_gradebook.painel_professores SET portal_aberto=true;`);
    await expect(readTeachersPortalV1(school, teacher)).rejects.toMatchObject({
      constructor: TeachersPortalClosedV1,
      testWeeks: made!.weeks,
    });
    const portal = await readTeachersPortalV1(copy, teacher);
    expect(portal).toMatchObject({ year: 2026, classes: [{ code: '6A', subject: 'PORTUGUÊS' }] });
    expect(portal.terms.map(({ state }) => state)).toEqual(['closed', 'closed', 'open']);
    const { today } = await one<{ today: string }>(
      `SELECT (now() AT TIME ZONE 'America/Bahia')::date::text AS today`,
    );
    expect(Date.parse(today) - Date.parse(portal.today)).toBe(made!.weeks * 7 * 86_400_000);
    const [offer] = portal.classes;
    const part = offer!.parts.find(({ term, kind }) => term === 3 && kind === 'primeira')!;
    expect(
      await changeTeachersPortalV1(copy, teacher, {
        operation: 'marks',
        id: offer!.id,
        marks: [{ part: part.id, student: '20260001', from: null, to: 5.5 }],
      }),
    ).toMatchObject({ state: 'saved' });
    const third = 'gradebook.nota WHERE instrumento_id=61';
    expect(await one(`SELECT valor FROM teste_${third}`)).toEqual({ valor: 5500 });
    expect(await one(`SELECT valor FROM ${third}`)).toEqual({ valor: 7000 });
  }, 60_000);

  it('takes what is around a request to the robot, which goes with it after its days', async () => {
    await make();
    // As it is for a copy that was there before the migration.
    for (const schema of ['gradebook', 'teste_gradebook'])
      await pg.exec(
        `ALTER TABLE ${schema}.assistente_pedido DROP COLUMN retrato, DROP COLUMN resolvido_em`,
      );
    await applyMigrationV1(pg, 'gradebook-simplified/0056_assistant_moment_v1.sql');
    await pg.exec(`UPDATE teste_gradebook.professor_conta SET acesso=true;
      UPDATE teste_gradebook.painel_professores SET portal_aberto=true,assistente=true`);
    const id = await keepAskedV1(
      copy,
      teacher,
      askedSchemaV1.parse({
        ...{ from: 'typed', text: 'abre a sala do porão', said: 'Não sei qual é.', by: 'claude' },
        ...{ did: null, where: '6A, notas', cost: 900, answered: 2100 },
        ...{ opened: null, spoken: null, written: null },
        moment: {
          v: 1,
          at: {
            ...{ page: 'notas', class: '6A', subject: 'Português', term: 3 },
            ...{ student: '6A:1', window: null, file: null, waits: null },
          },
          read: { as: null, extra: null, unknown: ['porão'], several: false },
          voice: null,
          device: { kind: 'phone', system: 'Android', browser: 'Chrome 143', version: 'abc12345' },
        },
      }),
    );
    const after = { did: 'closed', to: null, in: 4 } as const;
    await keepAfterV1(copy, teacher, { id: id!, after });
    const kept = `SELECT count(*)::int AS many,count(retrato->'after')::int AS told FROM`;
    expect(await one(`${kept} teste_gradebook.assistente_pedido`)).toEqual({ many: 1, told: 1 });
    expect(await one(`${kept} gradebook.assistente_pedido`)).toEqual({ many: 0, told: 0 });
    expect(await copy.transaction((tx) => readImproveV1(tx, 2026))).toMatchObject([
      { reason: 'unknown', words: ['porão'] },
    ]);
    await pg.exec(`UPDATE teste_gradebook.assistente_pedido SET em=now()-interval '91 days'`);
    await forgetAskedV1({} as RuntimeEnv, copy);
    expect(await one(`${kept} teste_gradebook.assistente_pedido`)).toEqual({ many: 0, told: 0 });
  }, 60_000);

  it('takes who understands the robot, with nothing else of it touched, and each year has its own', async () => {
    await make();
    for (const schema of ['gradebook', 'teste_gradebook'])
      await pg.exec(`ALTER TABLE ${schema}.painel_professores DROP COLUMN assistente_caminho`);
    await pg.exec(`UPDATE teste_gradebook.painel_professores SET assistente_ensino='Só do teste.'`);
    const all = async () =>
      (
        await pg.query<{ one: object; marks: number }>(
          `SELECT to_jsonb(p)-'assistente_caminho' AS one,(SELECT count(*)::int FROM teste_gradebook.nota) AS marks
          FROM teste_gradebook.painel_professores p`,
        )
      ).rows;
    const before = await all();
    const migration = 'gradebook-simplified/0057_assistant_way_v1.sql';
    // Half a copy stops it with nothing done.
    await pg.exec('UPDATE ano_teste.estado SET feitos=feitos-1');
    await expect(applyMigrationV1(pg, migration)).rejects.toThrow('ano-teste-em-andamento');
    await pg.exec('ROLLBACK; UPDATE ano_teste.estado SET feitos=passos');
    await applyMigrationV1(pg, migration);
    expect(await all()).toEqual(before);
    expect(await readWayV1(copy)).toBe('claude');
    await pg.exec(
      `SET ROLE gradebook_app; UPDATE teste_gradebook.painel_professores SET assistente_caminho='gratis-ia'; RESET ROLE`,
    );
    expect([await readWayV1(copy), await readWayV1(school)]).toEqual(['both', 'claude']);
  }, 60_000);

  it('starts over, and goes without leaving anything', async () => {
    await make();
    expect(await one('SELECT count(*)::int AS marks FROM teste_gradebook.nota')).toEqual({
      marks: 6,
    });
    expect(await run('remove')).toBeNull();
    expect(
      await one("SELECT count(*)::int AS left FROM pg_namespace WHERE nspname LIKE 'teste\\_%'"),
    ).toEqual({ left: 0 });
    expect(await one('SELECT count(*)::int AS marks FROM gradebook.nota')).toEqual({ marks: 9 });
    // Nobody is sent to a test that is not there.
    await expect(readTeachersPortalV1(school, teacher)).rejects.toMatchObject({ testWeeks: null });
  }, 60_000);

  it('is made and deleted by the Centro alone', async () => {
    await expect(
      pg.exec(
        `BEGIN; SET LOCAL ROLE student_portal_app; SELECT ano_teste.criar_v1('${ADMIN}'); COMMIT;`,
      ),
    ).rejects.toThrow(/permission denied/u);
    await pg.exec('ROLLBACK');
  });
});
