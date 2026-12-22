import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { IncomingMessage } from 'node:http';
import type { Plugin, ViteDevServer } from 'vite';

/*
 * Local preview only (never part of a build): serves /api/gradebook/* from the real route
 * handlers over a PGlite database that starts with invented classes, students and marks.
 * The database is kept in a git-ignored folder of this machine, so what is imported in the
 * preview is still there after a restart. Nothing leaves the machine. Deleting the folder, or
 * changing a migration or the seed, starts again from the invented data.
 */
const ROOT = path.resolve(import.meta.dirname, '..');
const MIGRATIONS = path.join(ROOT, 'migrations/gradebook-simplified');
const PORTAL_MIGRATIONS = path.join(ROOT, 'migrations/student-portal');
const LIBRARY_MIGRATIONS = path.join(ROOT, 'migrations/library');
const PREFERENCES_MIGRATIONS = path.join(ROOT, 'migrations/admin-preferences');
const LINEAGE = 'tests/student-portal/year-reset/schema-fixture.ts';
const STORE = path.join(ROOT, 'node_modules/.cache/adm-preview-gradebook');
/** The database this process has open: a restarted server lets go of it before opening it again. */
const OPEN = Symbol.for('adm-preview-gradebook-open');
const ACTOR = '11111111-1111-4111-8111-111111111111';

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
`;

type Row = Record<string, unknown>;
type Query = (text: string, values?: unknown[]) => Promise<{ rows: Row[]; affectedRows?: number }>;
type Handler = (
  request: Request,
  env: unknown,
  afterCommit: () => void,
) => Promise<Response | null>;

const ROUTES = [
  ['assessment-names-routes-v1', 'handleAssessmentNamesRequestV1'],
  ['registrations-routes-v1', 'handleRegistrationsRequestV1'],
  ['year-reset-routes-v1', 'handleYearResetRequestV1'],
  ['operational-workspace-routes-v1', 'handleOperationalWorkspaceRequestV1'],
  ['performance-routes-v1', 'handlePerformanceRequestV1'],
  ['council-routes-v1', 'handleCouncilWorkspaceRequestV1'],
  ['student-records-routes-v1', 'handleStudentRecordsRequestV1'],
  ['student-records-routes-v1', 'handleReportCardQrRequestV1'],
  ['student-records-routes-v1', 'handleReportCardSealsRequestV1'],
  ['student-records-routes-v1', 'handleReportCardNoticeRequestV1'],
  ['council-live-routes-v1', 'handleCouncilLiveRequestV1'],
] as const;

/** One folder per schema and seed: a change in a migration, in the Portal lineage or in the seed
 * starts a new database instead of reading one built for another schema. */
function storeKey(plan: readonly string[]): string {
  const hash = createHash('sha256').update(plan.join('|')).update(SEED);
  for (const folder of [MIGRATIONS, PORTAL_MIGRATIONS, LIBRARY_MIGRATIONS, PREFERENCES_MIGRATIONS])
    for (const file of readdirSync(folder).sort())
      hash.update(file).update(readFileSync(path.join(folder, file)));
  return hash
    .update(readFileSync(path.join(ROOT, LINEAGE)))
    .digest('hex')
    .slice(0, 16);
}

type PreviewDatabase = { exec(sql: string): Promise<unknown> };

/** The schema, the Portal lineage and the invented data, once for each new database. */
async function buildDatabase(
  pg: PreviewDatabase,
  plan: readonly string[],
  load: (file: string) => Promise<Record<string, unknown>>,
  skipped: string[],
): Promise<void> {
  await pg.exec(
    'CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE gradebook_app NOLOGIN NOSUPERUSER NOBYPASSRLS;',
  );
  for (const file of plan) {
    try {
      await pg.exec(readFileSync(path.join(MIGRATIONS, file), 'utf8'));
    } catch (error) {
      // Cross-schema objects need the Portal schema, which this preview does not create.
      await pg.exec('ROLLBACK').catch(() => undefined);
      skipped.push(`${file}: ${error instanceof Error ? error.message : 'erro'}`);
    }
  }
  // Desempenho, Conselho and Boletins read the student's display name from the reconciliation
  // view, and importing a Relação writes the shared student identity. Both need the Portal
  // lineage: the same private schema the tests install. Without it the preview shows the Relação
  // name and only the seeded year can be read.
  try {
    const lineage = await load(`/${LINEAGE}`);
    const install = (name: string) =>
      (lineage[name] as (database: PreviewDatabase) => Promise<void>)(pg);
    await install('installResetSchemaFixtureV1');
    await install('installReconciliationSchemaFixtureV1');
    // The school calendar, which tells the year in course.
    await pg.exec(
      readFileSync(path.join(PORTAL_MIGRATIONS, '0029_school_calendar_v1.sql'), 'utf8'),
    );
  } catch (error) {
    await pg.exec('ROLLBACK').catch(() => undefined);
    skipped.push(`linhagem do Portal: ${error instanceof Error ? error.message : 'erro'}`);
    await pg.exec(
      'CREATE VIEW gradebook.student_presentation_v1 AS SELECT a.id AS student_id,a.ano AS academic_year,a.nome AS name FROM gradebook.aluno a',
    );
  }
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
  // The Biblioteca: the students' lasting identity (from the Portal lineage when it installed) and
  // its schema.
  await pg.exec(`
    CREATE TABLE IF NOT EXISTS gradebook.student_identity (id uuid PRIMARY KEY);
    ALTER TABLE gradebook.aluno ADD COLUMN IF NOT EXISTS student_uid uuid;
    UPDATE gradebook.aluno SET student_uid = gen_random_uuid() WHERE student_uid IS NULL;
    INSERT INTO gradebook.student_identity SELECT student_uid FROM gradebook.aluno ON CONFLICT DO NOTHING;
  `);
  for (const file of readdirSync(LIBRARY_MIGRATIONS)
    .filter((name) => name.endsWith('.sql'))
    .sort())
    await pg.exec(readFileSync(path.join(LIBRARY_MIGRATIONS, file), 'utf8'));
  // The Centro's shared preferences: the report cards' notice.
  for (const file of readdirSync(PREFERENCES_MIGRATIONS)
    .filter((name) => name.endsWith('.sql'))
    .sort())
    await pg.exec(readFileSync(path.join(PREFERENCES_MIGRATIONS, file), 'utf8'));
}

async function createBackend(server: ViteDevServer) {
  const { PGlite } = await import('@electric-sql/pglite');
  const load = (file: string) => server.ssrLoadModule(file) as Promise<Record<string, unknown>>;
  const [schema, postgres, fixtures] = await Promise.all([
    load('/server/gradebook/recovery/current-gradebook-schema-v1.ts'),
    load('/server/gradebook/persistence/postgres/postgres-database-v1.ts'),
    load('/tests/fixtures.ts'),
  ]);
  const plan = schema.GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 as readonly string[];
  const folder = path.join(STORE, storeKey(plan));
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
  const skipped: string[] = [];
  if (fresh) await buildDatabase(pg, plan, load, skipped);
  if (fresh) writeFileSync(ready, '');
  const library = (await load('/server/library/http.ts')).serveLibrary as (
    request: Request,
    env: unknown,
  ) => Promise<Response>;
  const run = async (query: Query, text: string, values: readonly unknown[]) => {
    const result = await query(text, [...values]);
    return Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length });
  };
  const create = postgres.createGradebookPostgresDatabaseFromSqlV1 as (sql: unknown) => unknown;
  const database = create({
    unsafe: (text: string, values: readonly unknown[] = []) =>
      run((sql, args) => pg.query<Row>(sql, args), text, values),
    begin: (operation: (tx: unknown) => Promise<unknown>) =>
      pg.transaction((client) =>
        operation({
          unsafe: (text: string, values: readonly unknown[] = []) =>
            run((sql, args) => client.query<Row>(sql, args), text, values),
        }),
      ),
    end: async () => undefined,
  });
  const testEnv = fixtures.testEnv as Record<string, string>;
  const adminSessionCookie = fixtures.adminSessionCookieV1 as (identity: {
    oid: string;
    name: string;
    username: string;
    roles: ['ADMINISTRADOR'];
  }) => Promise<string>;
  const routes = await Promise.all(
    ROUTES.map(
      async ([file, name]) => (await load(`/server/gradebook/http/${file}.ts`))[name] as Handler,
    ),
  );
  // The import route itself, without the production database wrapper.
  const importRoute = await load('/functions/api/gradebook/import-persistence.ts');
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
    RUNTIME_ENVIRONMENT: 'local',
    // No Entra here: the Biblioteca lists no teachers instead of calling Graph.
    GROUP_PROFESSOR_ID: '',
    GRADEBOOK_STORAGE_PROVIDER: 'postgres',
    GRADEBOOK_DATABASE: database,
    // The Portal's report card QR, invented: a well-formed login that opens nothing; and the
    // selos brilhantes, invented from the student's id (none for some).
    PORTAL_SERVICE: {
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
      (await load('/server/gradebook/council-live/memory-rooms-v1.ts'))
        .memoryCouncilRoomsV1 as () => unknown
    )(),
  };
  return {
    skipped,
    async handle(
      pathname: string,
      search: string,
      method: string,
      body: Buffer,
      /** The page's own cookies (a phone's seat in the Conselho ao vivo). */
      cookies = '',
    ) {
      const cookie = await adminSessionCookie({
        oid: ACTOR,
        name: 'Preview Local',
        username: 'preview@example.invalid',
        roles: ['ADMINISTRADOR'],
      });
      const origin = testEnv.OFFICIAL_ORIGIN ?? '';
      const request = () =>
        new Request(origin + pathname + search, {
          method,
          headers: {
            Origin: origin,
            'Content-Type': 'application/json',
            Cookie: [cookie, cookies].filter(Boolean).join('; '),
          },
          body: method === 'GET' || method === 'HEAD' ? undefined : new Uint8Array(body),
        });
      if (pathname.startsWith('/api/library/')) return library(request(), env);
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
/** The sheets with an invented attendance where there is none: the preview has no attendance schema
 * to read it from. Lessons on weekdays from February to December, but July's recess; the absences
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

/** The disciplinary records, invented: the preview has no attendance schema to read them from. None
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
        if (!/^\/api\/(gradebook|library|council-live)\//u.test(url.pathname)) return next();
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
            backend ??= createBackend(server).then(
              (ready) => {
                if (ready.skipped.length)
                  server.config.logger.info(
                    `[adm-preview] migrações puladas: ${ready.skipped.join(' | ')}`,
                  );
                return ready;
              },
              (error: unknown) => {
                backend = undefined;
                throw error;
              },
            );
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
