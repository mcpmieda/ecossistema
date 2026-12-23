import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import type { PGlite } from '@electric-sql/pglite';
import type { Plugin, ViteDevServer } from 'vite';
import type { PortalCompositionEnvV1 } from '../server/student-portal/composition/config-v1';
import type { StudentPortalPostgresSqlV1 } from '../server/student-portal/persistence/postgres-persistence-v1';
import type {
  PortalAdminServiceBindingV1,
  TrustedAdminContextV1,
} from '../shared/student-portal-contracts/ports-v1';

/*
 * Local preview only (never part of a build): serves the Banco, the Painel do Aluno, the Conciliação
 * and the Biblioteca from the real route handlers, over a PGlite database with the school's whole
 * schema that starts with invented classes, students, marks and Portal accounts.
 * The database is kept in a git-ignored folder of this machine, so what is imported in the
 * preview is still there after a restart. Nothing leaves the machine. Deleting the folder, or
 * changing a migration or the seed, starts again from the invented data.
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const MIGRATIONS = path.join(ROOT, 'migrations');
/** The migrations in the order production got them, and the database under each application's role. */
const SCHOOL = 'tests/support/school-database-v1.ts';
type SchoolV1 = typeof import('../tests/support/school-database-v1');
const STORE = path.join(ROOT, 'node_modules/.cache/adm-preview-gradebook');
/** The database this process has open: a restarted server lets go of it before opening it again. */
const OPEN = Symbol.for('adm-preview-gradebook-open');
const ACTOR = '11111111-1111-4111-8111-111111111111';
/** The handlers' own address in the local environment (vite.admin-preview.config.ts). */
const ORIGIN = 'http://127.0.0.1:4175';

// Deterministic 0..999 per (instrument, student), so reloads show the same marks. Two of every
// three students do well in everything, so the charts also show students at or above the minimum.
const SPREAD = "(abs(hashtext(i.id::text || ':' || v.aluno_id::text)) % 1000)";
const SEED = `
  INSERT INTO gradebook.ano_letivo
    (ano,minimo_aprovacao,max_componentes_conselho,max_recuperacoes_regimento,bloquear_conselho_anterior)
    VALUES (2026,60000,2,18,true);
  INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno)
    SELECT row_number() OVER (ORDER BY g, l),2026,g || l,g || 'º ANO ' || l,g,
      CASE WHEN l IN ('A','C','E') THEN 'M' ELSE 'T' END
    FROM (VALUES (6,'A'),(6,'B'),(6,'C'),(6,'D'),(6,'E'),(7,'A'),(7,'B'),(7,'C'),(7,'D'),
                 (8,'A'),(8,'B'),(8,'C'),(8,'D'),(9,'A'),(9,'B'),(9,'C'),(9,'D')) classes(g, l);
  INSERT INTO gradebook.professor (id,ano,nome) VALUES
    (1,2026,'HELENA DUARTE'),(2,2026,'MARCOS TAVARES'),(3,2026,'LÍVIA NOGUEIRA'),
    (4,2026,'RAFAEL PIMENTEL'),(5,2026,'CECÍLIA BARROS'),(6,2026,'OTÁVIO LACERDA');
  INSERT INTO gradebook.disciplina (id,ano,nome) VALUES
    (1,2026,'PORTUGUÊS'),(2,2026,'MATEMÁTICA'),(3,2026,'HISTÓRIA'),(4,2026,'GEOGRAFIA'),
    (5,2026,'CIÊNCIAS'),(6,2026,'ARTE'),(7,2026,'RELIGIÃO'),(8,2026,'REDAÇÃO'),
    (9,2026,'ED. FÍSICA'),(10,2026,'ÉTICA'),(11,2026,'INGLÊS'),(12,2026,'COMPUTAÇÃO');
  INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id)
    SELECT t.id*100+d.id,2026,t.id,((t.id+d.id) % 6)+1,d.id
    FROM gradebook.turma t CROSS JOIN gradebook.disciplina d;
  INSERT INTO gradebook.aluno (id,ano,nome)
    SELECT t*100+n,2026,
      (ARRAY['ALICE','BERNARDO','CLARA','DAVI','ELISA','FELIPE','GABRIELA','HEITOR','ISABELA','JOÃO',
             'LARA','MIGUEL','NINA','OTTO','PIETRA','RAUL','SOFIA','THEO','VALENTINA','YURI','ZOÉ','CAIO'])[n]
      || ' ' ||
      (ARRAY['ANDRADE','BRAGA','CORDEIRO','DANTAS','ESTEVES'])[((t-1) % 5)+1]
      || ' ' ||
      (ARRAY['MONTE','PRADO','QUEIROZ','ROCHA','SALES','TELES','UCHOA','VIDAL','XAVIER','ZANETTI','LEAL'])[((n*7+t) % 11)+1]
    FROM generate_series(1,17) t CROSS JOIN generate_series(1,22) n;
  INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
    SELECT 2026,t,n,t*100+n,CASE WHEN n=21 THEN 2 ELSE NULL END,NULL
    FROM generate_series(1,17) t CROSS JOIN generate_series(1,22) n;
  INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao)
    SELECT o.id*100+tri*20+s,o.id,tri,s,
      CASE WHEN s=11 THEN CASE WHEN tri=3 THEN 22000 ELSE 16500 END ELSE CASE WHEN tri=3 THEN 9000 ELSE 6750 END END,
      CASE WHEN s=1 THEN 'TRABALHO' WHEN s=2 THEN 'ATIVIDADE' ELSE 'PROVA' END
    FROM gradebook.oferta o CROSS JOIN generate_series(1,3) tri CROSS JOIN (VALUES (1),(2),(11)) slots(s);
  INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
    SELECT i.id,v.aluno_id,(i.maximo * (CASE WHEN v.aluno_id % 3 <> 1 THEN 680 + ${SPREAD} * 32 / 100
      ELSE 350 + ${SPREAD} * 65 / 100 END) / 1000 / 250) * 250
    FROM gradebook.instrumento i
    JOIN gradebook.oferta o ON o.id=i.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id AND v.situacao IS NULL
    WHERE (i.trimestre < 3 OR i.slot = 1) AND ${SPREAD} % 37 <> 0;
  -- In every class a student the Conselho only takes notice of: N/C (19) recorded in the sheet's
  -- recovery of every term.
  INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec_nc_mask)
    SELECT o.id,v.aluno_id,7
    FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE v.numero = 19;
  -- And two students for BN-DEC-070, also only for notice: 20 loses three components after taking
  -- their recoveries (above the limit of 2); 18, approved by the previous Conselho, loses one.
  UPDATE gradebook.nota n SET valor=0
    FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
      AND ((v.numero=20 AND o.disciplina_id IN (1,2,3)) OR (v.numero=18 AND o.disciplina_id=1));
  INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask)
    SELECT o.id,v.aluno_id,0,0,0,0
    FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE (v.numero=20 AND o.disciplina_id IN (1,2,3)) OR (v.numero=18 AND o.disciplina_id=1);
  UPDATE gradebook.aluno a SET conselho_anterior=true,conselho_anterior_por='${ACTOR}'
    FROM gradebook.vinculo v WHERE v.aluno_id=a.id AND v.numero=18;
  -- And one whose recoveries have started to come: 17 recovered Português's 1º trimestre, kept the
  -- 2º above the minimum and still waits for the 3º's recovery.
  UPDATE gradebook.nota n SET valor=CASE WHEN i.trimestre=1 THEN 0 ELSE i.maximo END
    FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE n.instrumento_id=i.id AND n.aluno_id=v.aluno_id
      AND v.numero=17 AND o.disciplina_id=1 AND i.trimestre<3;
  INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec_nc_mask)
    SELECT o.id,v.aluno_id,20000,0
    FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
    WHERE v.numero=17 AND o.disciplina_id=1;
  -- And a component whose class has not started the 3º trimestre yet: 6D's Inglês.
  DELETE FROM gradebook.nota n USING gradebook.instrumento i, gradebook.oferta o, gradebook.turma t
    WHERE n.instrumento_id=i.id AND i.oferta_id=o.id AND o.turma_id=t.id
      AND t.codigo='6D' AND o.disciplina_id=11 AND i.trimestre=3;
  -- Everybody's registration in the Smecel, but the last of each class: it tells the year of birth,
  -- the first access's PIN (2015 for the 6º ano).
  SET session_replication_role=replica;
  INSERT INTO gradebook.student_reconciliation_scope_v1
    (academic_year,generation,revision,current_batch_id,name_source)
    VALUES (2026,gen_random_uuid(),1,md5('list')::uuid,'report');
  INSERT INTO gradebook.student_report_batch_v1(id,academic_year,generation,actor_id,source_evidence,
      normalization_version,digest,request_digest,idempotency_key,base_revision,base_academic_revision,
      state,expires_at,class_links,applied_revision)
    SELECT current_batch_id,academic_year,generation,'${ACTOR}','unknown',1,md5('list')||md5('list'),
      md5('list')||md5('list'),gen_random_uuid(),0,'',
      'applied',now()+interval '30 days','[]',1 FROM gradebook.student_reconciliation_scope_v1;
  INSERT INTO gradebook.student_report_class_v1
    (id,academic_year,label,class_key,shift,shift_key,stage_label,stage,gradebook_class_id)
    SELECT md5('class'||id)::uuid,ano,label,label,turno,turno,etapa||'º Ano',etapa,id
    FROM (SELECT *,codigo||' '||ano||' - '||CASE turno WHEN 'M' THEN 'MATUTINO' ELSE 'VESPERTINO' END AS label
      FROM gradebook.turma) t;
  INSERT INTO gradebook.student_source_record_v1
    (id,academic_year,current_observation_id,last_batch_id,review_required)
    SELECT md5('record'||aluno_id)::uuid,ano,md5('reading'||aluno_id)::uuid,md5('list')::uuid,false
    FROM gradebook.vinculo WHERE numero<22;
  INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,version,batch_id,
      report_class_id,name,name_key,birth_date,filiation1,filiation1_key,inep,inep_key,enrollment_hash,
      shift,shift_key,status,status_key)
    SELECT md5('reading'||a.id)::uuid,a.ano,md5('record'||a.id)::uuid,1,md5('list')::uuid,md5('class'||t.id)::uuid,
      a.nome,a.nome,make_date(2021-t.etapa,a.id%12+1,a.id%28+1),'RESPONSAVEL '||a.id,'RESPONSAVEL '||a.id,
      lpad(a.id::text,12,'0'),lpad(a.id::text,12,'0'),md5(a.id::text)||md5(a.id::text),
      t.turno,t.turno,'MATRICULADO','MATRICULADO'
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id
      JOIN gradebook.turma t ON t.id=v.turma_id WHERE v.numero<22;
  INSERT INTO gradebook.student_source_link_v1(academic_year,source_id,student_uid,version,decision_id)
    SELECT a.ano,md5('record'||a.id)::uuid,a.student_uid,1,gen_random_uuid()
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.numero<22;
  INSERT INTO gradebook.student_report_profile_v1(academic_year,student_uid,source_id,observation_id,version)
    SELECT a.ano,a.student_uid,md5('record'||a.id)::uuid,md5('reading'||a.id)::uuid,1
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.numero<22;
  SET session_replication_role=origin;
`;

type LoadV1 = <Module>(file: string) => Promise<Module>;
type Handler = (
  request: Request,
  env: unknown,
  afterCommit: () => void,
) => Promise<Response | null>;

const ROUTES = [
  ['assessment-names-routes-v1', 'handleAssessmentNamesRequestV1'],
  ['registrations-routes-v1', 'handleRegistrationsRequestV1'],
  ['school-year-routes-v1', 'handleSchoolYearRequestV1'],
  ['operational-workspace-routes-v1', 'handleOperationalWorkspaceRequestV1'],
  ['performance-routes-v1', 'handlePerformanceRequestV1'],
  ['council-routes-v1', 'handleCouncilWorkspaceRequestV1'],
  ['student-records-routes-v1', 'handleStudentRecordsRequestV1'],
  ['student-records-routes-v1', 'handleReportCardQrRequestV1'],
  ['student-records-routes-v1', 'handleReportCardSealsRequestV1'],
  ['student-records-routes-v1', 'handleReportCardNoticeRequestV1'],
  ['council-live-routes-v1', 'handleCouncilLiveRequestV1'],
] as const;
/** What this preview answers by itself; everything else is synthetic (src/adm-preview). */
const SERVED =
  /^\/api\/(?:gradebook|library|council-live|student-portal\/admin|student-reconciliation)\//u;

/** One folder per schema and seed: a change in a migration or in the seed starts a new database
 * instead of reading one built for another schema. */
function storeKey(): string {
  const hash = createHash('sha256').update(SEED);
  hash.update(readFileSync(path.join(ROOT, SCHOOL)));
  for (const file of readdirSync(MIGRATIONS, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.sql'))
    .sort())
    hash.update(file).update(readFileSync(path.join(MIGRATIONS, file)));
  return hash.digest('hex').slice(0, 16);
}

/** The schema and the invented data, once for each new database. */
async function buildDatabase(pg: PGlite, school: SchoolV1): Promise<void> {
  await school.installSchoolSchemaV1(pg);
  await pg.exec(SEED);
  // The seed chose its own ids: move each counter past them, or a Relação imported in the preview
  // would be given an id the seed already took.
  await pg.exec(`DO $$ DECLARE c record; BEGIN
    FOR c IN SELECT table_name, column_name FROM information_schema.columns
              WHERE table_schema = 'gradebook' AND is_identity = 'YES' LOOP
      EXECUTE format(
        'SELECT setval(pg_get_serial_sequence(%L, %L), GREATEST((SELECT COALESCE(max(%I), 0) FROM gradebook.%I), 1))',
        'gradebook.' || c.table_name, c.column_name, c.column_name, c.table_name);
    END LOOP;
  END $$;`);
  await school.openPortalV1(pg, 2026);
}

/** The Painel do Aluno's service as the Portal's Worker composes it (composition/admin-v1.ts), with
 * invented keys, and a student's first access. */
async function createPortal(load: LoadV1, sql: StudentPortalPostgresSqlV1, tenantId: string) {
  const [{ PortalAdminApiV1 }, { AuthServiceV1 }, { portalKeysV1 }, { withAuditSqlV1 }] =
    await Promise.all([
      load<typeof import('../server/student-portal/admin/api-v1')>(
        '/server/student-portal/admin/api-v1.ts',
      ),
      load<typeof import('../server/student-portal/auth/auth-service-v1')>(
        '/server/student-portal/auth/auth-service-v1.ts',
      ),
      load<typeof import('../server/student-portal/composition/config-v1')>(
        '/server/student-portal/composition/config-v1.ts',
      ),
      load<typeof import('../server/student-portal/observability/audit-context-v1')>(
        '/server/student-portal/observability/audit-context-v1.ts',
      ),
    ]);
  const key = (byte: number) => JSON.stringify({ 1: Buffer.alloc(32, byte).toString('base64') });
  const keys = portalKeysV1({
    PASSWORD_PEPPER: key(1),
    QR_HMAC_KEYS: key(2),
  } as PortalCompositionEnvV1);
  const api = (audited: StudentPortalPostgresSqlV1) =>
    new PortalAdminApiV1(audited, { ...keys, tenantId, scopedPublication: true });
  const service: PortalAdminServiceBindingV1 = {
    query: async (context, query) =>
      query.operation === 'presence'
        ? {
            contractVersion: 1,
            requestId: context.requestId,
            state: 'presence',
            connectedStudents: 0,
            observedAt: new Date().toISOString(),
            windowSeconds: 60,
          }
        : api(sql).query(context, query),
    command: (context, command) =>
      api(withAuditSqlV1(sql, null, context)).command(context, command),
  };
  const auth = new AuthServiceV1(sql, keys.cryptoPort, keys.pepperVersion, {
    verify: async () => true,
  });
  const enter = async (qr: string, pin: string) => {
    const proof = await auth.challenge({ contractVersion: 1, qr, pin }, crypto.randomUUID());
    if (proof.state !== 'password-creation') throw new Error(`primeiro acesso: ${proof.state}`);
    const password = '482913';
    await auth.activate(
      {
        contractVersion: 1,
        challenge: proof.challenge,
        password,
        confirmation: password,
        keepConnected: true,
      },
      crypto.randomUUID(),
    );
  };
  return { service, enter };
}

/** Cards for every class but the last, and the first students of 6A already in the Portal. */
async function seedAccounts(
  { service, enter }: Awaited<ReturnType<typeof createPortal>>,
  tenantId: string,
): Promise<void> {
  const administrator = (): TrustedAdminContextV1 => ({
    actorId: ACTOR,
    actorName: 'Preview Local',
    tenantId,
    requestId: crypto.randomUUID(),
    capability: 'platform.settings.write',
    authenticatedAt: new Date().toISOString(),
    clientIp: null,
  });
  for (let classId = 1; classId < 17; classId++) {
    const list = await service.query(administrator(), {
      contractVersion: 2,
      operation: 'accounts-read',
      scope: { kind: 'class', academicYear: 2026, classId },
      page: { limit: 100 },
    });
    if (list.state !== 'accounts-read') throw new Error(`lista da turma: ${list.state}`);
    const printed = await service.command(administrator(), {
      contractVersion: 1,
      operation: 'qr-batch',
      academicYear: 2026,
      classId,
      accountIds: list.items
        .filter((item) => item.firstAccess.state !== 'birth-missing')
        .map((item) => item.accountId),
      mode: 'qr-name',
      expectedVersion: list.scopeVersion,
      idempotencyKey: crypto.randomUUID(),
      confirmed: true,
    });
    if (printed.state !== 'qr') throw new Error(`cartões da turma: ${printed.state}`);
    if (classId === 1) for (const card of printed.cards.slice(0, 8)) await enter(card.qr, '2015');
  }
}

async function createBackend(server: ViteDevServer) {
  const { PGlite } = await import('@electric-sql/pglite');
  const load: LoadV1 = <Module>(file: string) => server.ssrLoadModule(file) as Promise<Module>;
  const [school, { testEnv, adminSessionCookieV1 }] = await Promise.all([
    load<SchoolV1>(`/${SCHOOL}`),
    load<typeof import('../tests/fixtures')>('/tests/fixtures.ts'),
  ]);
  const folder = path.join(STORE, storeKey());
  const ready = path.join(folder, 'ready');
  const open = globalThis as { [OPEN]?: { close(): Promise<void> } };
  await open[OPEN]?.close().catch(() => undefined);
  const start = () => {
    rmSync(STORE, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    return new PGlite(path.join(folder, 'data'), { relaxedDurability: true });
  };
  let fresh = !existsSync(ready);
  let pg = fresh ? start() : new PGlite(path.join(folder, 'data'), { relaxedDurability: true });
  try {
    await pg.waitReady;
  } catch {
    // Left unreadable by a hard stop: the invented data again, and what was imported once more.
    await pg.close().catch(() => undefined);
    pg = start();
    fresh = true;
    await pg.waitReady;
  }
  open[OPEN] = pg;
  if (fresh) await buildDatabase(pg, school);
  const portal = await createPortal(
    load,
    school.roleSqlV1(pg, 'student_portal_app'),
    testEnv.TENANT_ID,
  );
  if (fresh) {
    await seedAccounts(portal, testEnv.TENANT_ID);
    writeFileSync(ready, '');
  }
  const { serveLibrary } = await load<{
    serveLibrary(request: Request, env: unknown): Promise<Response>;
  }>('/server/library/http.ts');
  const { servePortalAdminV1 } = await load<{
    servePortalAdminV1(
      request: Request,
      env: unknown,
      binding: PortalAdminServiceBindingV1,
    ): Promise<Response>;
  }>('/server/student-portal/http/admin/handler-v1.ts');
  const { handleStudentReconciliationRequestV1 } = await load<
    Record<'handleStudentReconciliationRequestV1', Handler>
  >('/server/student-identity/reconciliation/http-v1.ts');
  const routes = await Promise.all(
    ROUTES.map(
      async ([file, name]) =>
        (await load<Record<string, Handler>>(`/server/gradebook/http/${file}.ts`))[name]!,
    ),
  );
  // The import route itself, without the production database wrapper.
  const importRoute = await load<Record<string, unknown>>(
    '/functions/api/gradebook/import-persistence.ts',
  );
  const importHandler = importRoute.handleGradebookImportPersistenceV9 as (
    request: Request,
    env: unknown,
    afterCommit: () => void,
    observation: unknown,
  ) => Promise<Response>;
  const importObservation = importRoute.createImportObservationV1 as () => unknown;
  // Errors the route throws get the same V9 status and body as in production (onRequest).
  const importError = (error: unknown) => {
    const answer = (importRoute.importPersistenceErrorResponseV9 as (e: unknown) => Response)(
      error,
    );
    if (answer.status >= 500) server.config.logger.error(`[adm-preview] ${describeError(error)}`);
    return answer;
  };
  const env = {
    ...testEnv,
    OFFICIAL_ORIGIN: ORIGIN,
    RUNTIME_ENVIRONMENT: 'local',
    // No Entra here: the Biblioteca lists no teachers instead of calling Graph.
    GROUP_PROFESSOR_ID: '',
    GRADEBOOK_STORAGE_PROVIDER: 'postgres',
    GRADEBOOK_DATABASE: school.gradebookDatabaseV1(pg),
    // The report card's QR, invented: a well-formed login that opens nothing; and the selos
    // brilhantes, invented from the student's id (none for some).
    PORTAL_SERVICE: {
      ...portal.service,
      reportCardSeals: async (_context: unknown, input: { studentIds: number[] }) => ({
        contractVersion: 1,
        state: 'ready',
        seals: input.studentIds.map((studentId) => ({ studentId, seals: (studentId * 7) % 13 })),
      }),
      reportCardQrs: async (_context: unknown, input: { studentIds: number[] }) => ({
        contractVersion: 1,
        state: 'ready',
        cards: input.studentIds.map((studentId) => {
          const credential = ('previewboletim' + studentId).padEnd(40, '0');
          return {
            studentId,
            qr: `https://aluno.escolaieda.com/access#v1.${credential}.1.${'0'.repeat(43)}`,
          };
        }),
      }),
    },
    // The Conselho ao vivo's rooms in memory, without sockets: the screens ask for the room.
    COUNCIL_ROOM: (
      await load<Record<'memoryCouncilRoomsV1', () => unknown>>(
        '/server/gradebook/council-live/memory-rooms-v1.ts',
      )
    ).memoryCouncilRoomsV1(),
  };
  return {
    async handle(
      pathname: string,
      search: string,
      method: string,
      body: Buffer,
      /** The page's own cookies (a phone's seat in the Conselho ao vivo). */
      cookies = '',
    ) {
      const cookie = await adminSessionCookieV1({
        oid: ACTOR,
        name: 'Preview Local',
        username: 'preview@example.invalid',
        roles: ['ADMINISTRADOR'],
      });
      const request = () =>
        new Request(ORIGIN + pathname + search, {
          method,
          headers: {
            Origin: ORIGIN,
            'Content-Type': 'application/json',
            Cookie: [cookie, cookies].filter(Boolean).join('; '),
          },
          body: method === 'GET' || method === 'HEAD' ? undefined : new Uint8Array(body),
        });
      if (pathname.startsWith('/api/library/')) return serveLibrary(request(), env);
      if (pathname.startsWith('/api/student-portal/admin/'))
        return servePortalAdminV1(request(), env, portal.service);
      if (pathname === '/api/student-reconciliation/v1')
        return handleStudentReconciliationRequestV1(request(), env, () => undefined);
      if (pathname === '/api/gradebook/import-persistence')
        return importHandler(request(), env, () => undefined, importObservation()).catch(
          importError,
        );
      if (pathname === '/api/gradebook/student-records' && body.includes('"incidents"'))
        return inventedIncidentsV1(JSON.parse(body.toString('utf8')), async (classId) =>
          (
            await pg.query<{ id: number; numero: number }>(
              'SELECT aluno_id AS id,numero FROM gradebook.vinculo WHERE turma_id=$1 ORDER BY numero',
              [classId],
            )
          ).rows.map((row) => ({ id: row.id, count: row.numero % 4 })),
        );
      for (const route of routes) {
        const response = await route(request(), env, () => undefined);
        if (!response) continue;
        return pathname === '/api/gradebook/student-records'
          ? withInventedAttendanceV1(response)
          : response;
      }
      return null;
    },
  };
}

type InventedSheetsV1 = {
  readonly state?: string;
  readonly year?: number;
  readonly students?: readonly { readonly id: number; readonly frequency: unknown }[];
};
/** The sheets with an invented attendance where there is none: nothing was read from the Smecel in the
 * preview. Lessons on weekdays from February to December, but July's recess; the absences
 * by the student's number. */
async function withInventedAttendanceV1(response: Response): Promise<Response> {
  const body = (await response
    .clone()
    .json()
    .catch(() => null)) as InventedSheetsV1 | null;
  if (body?.state !== 'ready' || !body.students) return response;
  const first = `${body.year}-02-02`;
  const LESSONS = 5;
  /** The letter of an invented day and the lessons missed in it. */
  const dayOf = (draw: number, id: number): readonly [string, number] => {
    if (draw < id % 7) return ['a', LESSONS];
    if (draw < 8) return ['s', 2];
    return [draw < 10 ? 'j' : 'o', 0];
  };
  const invented = (id: number) => {
    const months = new Array<number>(12).fill(0);
    let days = '';
    let lessons = 0;
    for (let index = 0; index < 318; index++) {
      const date = new Date(Date.parse(`${first}T12:00:00Z`) + index * 86_400_000);
      const recess = date.getUTCMonth() === 6 && date.getUTCDate() < 20;
      if (recess || date.getUTCDay() % 6 === 0) {
        days += '-';
        continue;
      }
      const [letter, missed] = dayOf((index * 37 + id * 53) % 97, id);
      days += letter;
      months[date.getUTCMonth()]! += missed;
      lessons += LESSONS;
    }
    const sum = (from: number, to: number) => months.slice(from, to).reduce((a, b) => a + b, 0);
    return {
      days: { first, days },
      lessons,
      absences: sum(0, 12),
      months,
      terms: [sum(0, 5), sum(5, 8), sum(8, 12)],
      subjects: [],
    };
  };
  return Response.json({
    ...body,
    students: body.students.map((student) => ({
      ...student,
      frequency: student.frequency ?? invented(student.id),
    })),
  });
}

/** The disciplinary records, invented: nothing was read from the Smecel in the preview. None
 * to three for each student, by the number in the class. */
async function inventedIncidentsV1(
  asked: { year: number; classId: number },
  studentsOf: (classId: number) => Promise<readonly { id: number; count: number }[]>,
): Promise<Response> {
  const account =
    'Relato inventado para o preview: o estudante saiu da sala sem autorização durante a aula, foi chamado pela coordenação e a família foi avisada. Combinou-se que o fato não se repetiria e que a situação seria acompanhada nas semanas seguintes pela equipe da escola.';
  const invented = [
    { kind: 'SUSPENSÃO', date: '2026-10-21', days: 3, description: account },
    { kind: 'ADVERTÊNCIA', date: '2026-08-12', days: null, description: account },
    { kind: 'OUTRAS', date: '2026-04-07', days: null, description: 'Relato curto, inventado.' },
  ];
  const students = (await studentsOf(asked.classId)).filter((student) => student.count > 0);
  return Response.json({
    contractVersion: 1,
    state: 'incidents',
    year: asked.year,
    classId: asked.classId,
    students: students.map(({ id, count }) => ({ id, incidents: invented.slice(0, count) })),
  });
}

const describeError = (error: unknown) =>
  error instanceof Error ? (error.stack ?? error.message) : String(error);

const readBody = (request: IncomingMessage) =>
  new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });

export function admPreviewGradebookV1(): Plugin {
  return {
    name: 'adm-preview-gradebook',
    apply: 'serve',
    configureServer(server) {
      let backend: ReturnType<typeof createBackend> | undefined;
      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url ?? '/', 'http://127.0.0.1');
        if (!SERVED.test(url.pathname)) return next();
        const fail = (status: number, detail: string) => {
          response.writeHead(status, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          });
          response.end(JSON.stringify({ state: 'unavailable', preview: detail }));
        };
        void (async () => {
          try {
            // Only a failed start is retried: a failed request keeps the data already imported.
            backend ??= createBackend(server).catch((error: unknown) => {
              backend = undefined;
              throw error;
            });
            const ready = await backend;
            const result = await ready.handle(
              url.pathname,
              url.search,
              request.method ?? 'GET',
              await readBody(request),
              request.headers.cookie ?? '',
            );
            if (!result) return fail(503, 'sem manipulador sintético');
            // Set-Cookie may come more than once; the plain object would keep only one.
            const headers = Object.fromEntries(result.headers);
            const cookiesOut = result.headers.getSetCookie();
            response.writeHead(
              result.status,
              cookiesOut.length ? { ...headers, 'set-cookie': cookiesOut } : headers,
            );
            response.end(Buffer.from(await result.arrayBuffer()));
          } catch (error) {
            server.config.logger.error(`[adm-preview] ${describeError(error)}`);
            fail(500, error instanceof Error ? error.message : 'erro');
          }
        })();
      });
    },
  };
}
