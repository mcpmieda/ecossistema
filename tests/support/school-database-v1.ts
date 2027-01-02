import { readdirSync, readFileSync } from 'node:fs';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../server/gradebook/persistence/postgres/postgres-database-v1';
import { markedV1, openSchoolSqlV1 } from '../../server/platform/test-year-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';
import { DEFAULT_RISK_V1 } from '../../shared/student-portal-contracts/policy-v1';
import type { StudentPortalPostgresSqlV1 } from '../../server/student-portal/persistence/postgres-persistence-v1';
import type { YearPointsV1 } from '../../shared/gradebook-contracts/settings/year-points-v1';
import { POINTS_V1 } from './year-points-v1';

type DatabaseV1 = { exec(sql: string): Promise<unknown> };

/** Every migration in the order production got them: folder, first and last number. */
const ORDER = [
  ['gradebook-simplified', '0001'],
  ['gradebook-simplified', '0003', '0008'],
  ['student-portal', '0001', '0008'],
  ['gradebook-simplified', '0009', '0011'],
  ['student-portal', '0009', '0024'],
  ['gradebook-simplified', '0012', '0014'],
  ['gradebook-simplified', '0017'],
  ['gradebook-simplified', '0019'],
  ['gradebook-simplified', '0015'],
  ['student-portal', '0025'],
  ['gradebook-simplified', '0016'],
  ['gradebook-simplified', '0018'],
  ['gradebook-simplified', '0020', '0021'],
  ['student-portal', '0026', '0044'],
  ['gradebook-simplified', '0022', '0029'],
  ['student-portal', '0045'],
  ['gradebook-simplified', '0030', '0031'],
  ['student-portal', '0046', '0048'],
  ['gradebook-simplified', '0032', '0033'],
  ['student-portal', '0049', '0052'],
  ['attendance', '0001', '0036'],
  ['student-photos', '0001', '0007'],
  ['library', '0001', '9999'],
  // Without 0006, which only schedules a cleanup in pg_cron: the test database has none.
  ['admin-access', '0001', '0005'],
  ['admin-access', '0007', '9999'],
  ['admin-preferences', '0001', '9999'],
  ['gradebook-simplified', '0034', '0035'],
  ['student-portal', '0053', '0056'],
  ['attendance', '0037'],
  ['student-photos', '0008'],
  ['student-portal', '0057'],
  ['attendance', '0038', '0041'],
  ['gradebook-simplified', '0036', '0037'],
  ['student-portal', '0058'],
  ['gradebook-simplified', '0038', '0041'],
  ['student-portal', '0059', '0061'],
  ['gradebook-simplified', '0042', '0058'],
] as const;

/** The numbered migrations of a folder, as `folder/file`. */
export const migrationsOfV1 = (folder: string): string[] =>
  readdirSync(`migrations/${folder}`)
    .filter((name) => /^\d{4}_.+\.sql$/u.test(name))
    .sort()
    .map((name) => `${folder}/${name}`);
/** Every migration file, in the order above. */
export const schoolMigrationsV1 = (): string[] =>
  ORDER.flatMap(([folder, first, last = first]) =>
    migrationsOfV1(folder).filter((path) => {
      const number = path.slice(folder.length + 1, folder.length + 5);
      return number >= first && number <= last;
    }),
  );

const read = (path: string) => readFileSync(`migrations/${path}`, 'utf8');
/** Applies one migration, given as `folder/file`. */
export const applyMigrationV1 = (database: DatabaseV1, path: string) =>
  database.exec(tolerantRolesV1(read(path)));
/** What the hosting creates before the first migration. */
const ROLES = `CREATE ROLE gradebook_app LOGIN NOSUPERUSER NOBYPASSRLS;
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE collector_runtime NOLOGIN;
CREATE ROLE frequency_bridge_v2 NOLOGIN NOINHERIT;`;
/** Roles are of the server, not of the database: on a PostgreSQL server the second one has them. */
const tolerantRolesV1 = (sql: string) =>
  sql.replace(
    /^CREATE ROLE [^;]+;/gmu,
    (statement) =>
      `DO $role$ BEGIN ${statement} EXCEPTION WHEN duplicate_object THEN NULL; END $role$;`,
  );

const column = (part: keyof YearPointsV1['terms'][number]) =>
  `'{${POINTS_V1.terms.map((term) => term[part]).join(',')}}'`;
/** What an invented year is graded with when the test does not say it: each column and its value.
 * Production has no default: a year takes the points of the one before. */
const INVENTED_POINTS = [
  ['total_anual integer', POINTS_V1.annualMaximumMilli],
  ['trimestre_total integer[]', column('maximumMilli')],
  ['trimestre_qualitativo integer[]', column('qualitativeMilli')],
  ['trimestre_avaliacao1 integer[]', column('firstAssessmentMilli')],
] as const;
const INVENTED_POINTS_SQL = `ALTER TABLE gradebook.ano_letivo
  ALTER COLUMN minimo_aprovacao SET DEFAULT ${POINTS_V1.minimumApprovalMilli},
  ${INVENTED_POINTS.map(([name, value]) => `ALTER COLUMN ${name.split(' ')[0]} SET DEFAULT ${value}`).join(',')};`;
/** The same on a database with the first migrations alone, whose years are of workbooks: none of their
 * trimesters closes. */
export const YEAR_POINTS_COLUMNS_SQL_V1 = `ALTER TABLE gradebook.ano_letivo
  ADD COLUMN notas_no_site boolean NOT NULL DEFAULT false,
  ADD COLUMN avaliacoes_da_escola boolean NOT NULL DEFAULT true,
  ${INVENTED_POINTS.map(([name, value]) => `ADD COLUMN ${name} NOT NULL DEFAULT ${value}`).join(',')};
  CREATE TABLE gradebook.prazo_lancamento(ano smallint,trimestre smallint,fecha_em date);`;

/** The school's schema on an empty disposable database, as production has it: the whole, or as it
 * was before the later migrations. */
export async function installSchoolSchemaV1(
  database: DatabaseV1,
  migrations: readonly string[] = schoolMigrationsV1(),
): Promise<void> {
  await database.exec(tolerantRolesV1(ROLES));
  for (const path of migrations) {
    // Production turned the scoped publication on before dropping the projection it replaced.
    if (path === 'student-portal/0019_remove_legacy_projection_v1.sql')
      await database.exec('UPDATE student_portal.publication_control_v2 SET enabled=true');
    await applyMigrationV1(database, path);
    if (path === 'gradebook-simplified/0001_current_schema.sql')
      await database.exec(read('gradebook-simplified/application_role_grants.sql'));
    if (path === 'gradebook-simplified/0038_teachers_panel_v1.sql')
      await database.exec(INVENTED_POINTS_SQL);
  }
}

let schema: Promise<Blob> | undefined;
/** An empty school in memory. The first of a test file applies the migrations; the next copy it. */
export async function schoolDatabaseV1(): Promise<PGlite> {
  if (schema) return new PGlite({ loadDataDir: await schema });
  const database = new PGlite();
  await installSchoolSchemaV1(database);
  schema = database.dumpDataDir('none') as Promise<Blob>;
  await schema;
  return database;
}

/** The database as one of the applications has it: every statement under the application's own role. */
export function roleSqlV1(
  database: PGlite,
  role: 'student_portal_app' | 'gradebook_app',
): StudentPortalPostgresSqlV1 {
  const port = (tx: Transaction): Pick<StudentPortalPostgresSqlV1, 'unsafe'> => ({
    unsafe: async <R extends Record<string, unknown>>(
      query: string,
      parameters: readonly unknown[] = [],
    ) => {
      const { rows, affectedRows } = await tx.query<R>(query, [...parameters]);
      return Object.assign(rows, { count: affectedRows ?? rows.length });
    },
  });
  const begin: StudentPortalPostgresSqlV1['begin'] = (operation) =>
    database.transaction(async (tx) => {
      await tx.exec(`SET LOCAL ROLE ${role}`);
      return operation(port(tx));
    });
  return {
    begin,
    unsafe: (query, parameters) => begin(async (tx) => tx.unsafe(query, parameters)),
  };
}

/** The Banco de Notas and the Conciliação, as the Centro opens them. */
export const gradebookDatabaseV1 = (database: PGlite): GradebookPostgresDatabaseV1 =>
  createGradebookPostgresDatabaseFromSqlV1({
    ...roleSqlV1(database, 'gradebook_app'),
    end: async () => undefined,
  });
/** The same on the copy of the test year. */
export const testYearDatabaseV1 = (database: PGlite): GradebookPostgresDatabaseV1 =>
  createGradebookPostgresDatabaseFromSqlV1(
    openSchoolSqlV1(markedV1(''), () => roleSqlV1(database, 'gradebook_app')),
  );

const DAY = 86_400_000;
/** The school's day, so many days from today. */
export const schoolDayV1 = (days: number) =>
  new Date(Date.now() - 3 * 3_600_000 + days * DAY).toISOString().slice(0, 10);

/** What the Banco writes in a year, under the year's lock. */
export const inYearSqlV1 = (year: number, statements: string) =>
  `BEGIN; SELECT pg_advisory_xact_lock_shared(613,0); SELECT pg_advisory_xact_lock(613,${year});
    ${statements} COMMIT;`;

/** A school year with one class (id = year); `startsOn` completes the calendar. The first year is of
 * before the Centro opened years by itself. */
export async function seedYearV1(
  database: PGlite,
  year: number,
  startsOn: string | null,
): Promise<void> {
  const { rows } = await database.query('SELECT 1 FROM gradebook.ano_letivo');
  await database.exec(
    inYearSqlV1(
      year,
      `${
        rows.length === 0
          ? `INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES (${year},${POINTS_V1.minimumApprovalMilli},2);`
          : `SELECT student_portal.open_school_year_v1(${year}::smallint);`
      }
      INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
        VALUES (${year},${year},'6A','6º ANO A',6,'MATUTINO');
      INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by,starts_on)
        VALUES (${year},'[]',1,gen_random_uuid(),${startsOn === null ? 'NULL' : `'${startsOn}'`})
        ON CONFLICT (academic_year) DO UPDATE SET starts_on=EXCLUDED.starts_on;
      -- As in production, 2026 has its grades in workbooks. Before 0038 no year says where they are.
      DO $where$ BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='gradebook'
          AND table_name='ano_letivo' AND column_name='notas_no_site') THEN
          UPDATE gradebook.ano_letivo SET notas_no_site=${year > 2026} WHERE ano=${year};
        END IF;
      END $where$;`,
    ),
  );
}

/** A year of the Portal by itself, whichever it is: the Portal's first is 2026, and it opens each of
 * the others from the one before. */
export async function seedSchoolYearV1(
  database: PGlite,
  year: number,
  startsOn: string | null,
): Promise<void> {
  for (let before = 2026; before < year; before += 1) await seedYearV1(database, before, null);
  await seedYearV1(database, year, startsOn);
}

/**
 * An invented student enrolled in each year (its class has the year as id; `situation` is the class
 * roll's), with the Smecel registration that tells the year of birth. The student's id in a year is
 * the year followed by the number.
 */
export async function seedStudentV1(
  database: DatabaseV1,
  number: number,
  years: Readonly<Record<number, number | null>>,
  birthYear: number | null = 2001,
): Promise<string> {
  const uid = `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
  const name = `ESTUDANTE INVENTADO ${number}`;
  await database.exec(`INSERT INTO gradebook.student_identity(id) VALUES ('${uid}');`);
  for (const [year, situation] of Object.entries(years)) {
    const student = `${year}${String(number).padStart(4, '0')}`;
    await database.exec(`SET session_replication_role=replica;
      INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES (${student},${year},'${name}','${uid}');
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao)
        VALUES (${year},${year},${number},${student},${situation ?? 'NULL'});
      SET session_replication_role=origin;`);
  }
  await registerStudentsV1(database, birthYear);
  return uid;
}

/** Students of a class of 2020, which the school of the test does not have otherwise. */
export async function seedFormerStudentsV1(
  database: DatabaseV1,
  names: readonly string[],
): Promise<void> {
  const students = names
    .map((name, at) => `(${20200001 + at},2020,'${name}',gen_random_uuid())`)
    .join();
  await database.exec(`SET session_replication_role=replica;
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (2020,2020,'6A','6º A',6,'M');
    INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES ${students};
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id)
      SELECT 2020,2020,id-20200000,id FROM gradebook.aluno WHERE ano=2020;
    SET session_replication_role=origin;`);
}

/** The Smecel registration of every student of the Banco that has none; without `birthYear`, one that
 * does not tell when the student was born. */
export async function registerStudentsV1(
  database: DatabaseV1,
  birthYear: number | null = 2001,
): Promise<void> {
  const students = `FROM gradebook.aluno a WHERE NOT EXISTS(SELECT 1 FROM gradebook.student_source_link_v1 l
    WHERE l.academic_year=a.ano AND l.student_uid=a.student_uid)`;
  await database.exec(`SET session_replication_role=replica;
    INSERT INTO gradebook.student_reconciliation_scope_v1(academic_year,generation,revision,name_source)
      SELECT a.ano,gen_random_uuid(),1,'report' ${students} GROUP BY a.ano ON CONFLICT DO NOTHING;
    INSERT INTO gradebook.student_source_record_v1(id,academic_year,current_observation_id,last_batch_id,review_required)
      SELECT md5('r'||a.id)::uuid,a.ano,md5('o'||a.id)::uuid,gen_random_uuid(),false ${students};
    ${
      birthYear === null
        ? ''
        : `INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,version,batch_id,
        report_class_id,name,name_key,birth_date,enrollment_hash,shift,shift_key,status,status_key)
      SELECT md5('o'||a.id)::uuid,a.ano,md5('r'||a.id)::uuid,1,gen_random_uuid(),gen_random_uuid(),
        a.nome,a.nome,'${birthYear}-05-10',md5(a.id::text)||md5(a.id::text),'MATUTINO','MATUTINO',
        'MATRICULADO','MATRICULADO' ${students};
    INSERT INTO gradebook.student_report_profile_v1(academic_year,student_uid,source_id,observation_id,version)
      SELECT a.ano,a.student_uid,md5('r'||a.id)::uuid,md5('o'||a.id)::uuid,1 ${students};`
    }
    INSERT INTO gradebook.student_source_link_v1(academic_year,source_id,student_uid,version,decision_id)
      SELECT a.ano,md5('r'||a.id)::uuid,a.student_uid,1,gen_random_uuid() ${students};
    SET session_replication_role=origin;`);
}

/**
 * What the Coletor read of a student in a year (seedStudentV1): two lessons on March 2nd with an
 * absence in the first, the class's timetable and an occurrence, each one telling its year. The
 * reading is paused in it.
 */
export async function seedAttendanceV1(database: DatabaseV1, uid: string, year: number) {
  const id = (digit: string) => `'${digit.repeat(8)}-0000-4000-8000-${year}${uid.slice(-8)}'::uuid`;
  const [batch, mark, grid, incident, version] = ['b', 'a', 'd', 'c', 'e'].map(id);
  const evidence = `(SELECT jsonb_build_array(o.source_id) FROM seen o),(SELECT jsonb_build_array(o.id) FROM seen o)`;
  await database.exec(`SET session_replication_role=replica;
    CREATE TEMP TABLE seen AS SELECT o.* FROM gradebook.student_source_observation_v1 o
      JOIN gradebook.student_source_link_v1 l ON l.source_id=o.source_id
      WHERE o.academic_year=${year} AND l.student_uid='${uid}';
    INSERT INTO gradebook.student_report_class_v1(id,academic_year,label,class_key,shift,shift_key,stage_label,stage,gradebook_class_id)
      SELECT report_class_id,${year},'6A','6A','MATUTINO','MATUTINO','6º ANO',6,${year} FROM seen;
    INSERT INTO attendance.school_state_v2(academic_year,tenant_id,paused) VALUES (${year},gen_random_uuid(),true);
    INSERT INTO attendance.receipt_v2(academic_year,generation,request_id,actor_id,payload_hash,result_json)
      VALUES (${year},gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),'synthetic','{}');
    INSERT INTO attendance.batch_v2(id,academic_year,generation,class_id,source_class_id,source_class_label,shift,
        source_version,content_hash,evidence_hash,observed_at,roster_complete,actor_id,device_id)
      VALUES (${batch},${year},gen_random_uuid(),${year},'1','6A de ${year} - MATUTINO','MATUTINO','synthetic','synthetic','synthetic',
        '${year}-03-02 12:00-03',true,gen_random_uuid(),gen_random_uuid());
    INSERT INTO attendance.class_state_v2(academic_year,class_id,last_batch_id,last_observed_at,last_received_at)
      VALUES (${year},${year},${batch},'${year}-03-02 12:00-03','${year}-03-02 12:00-03');
    INSERT INTO attendance.source_row_v2(batch_id,record_key,original_name,original_class,resolution,student_uid,
        decision_version,eligibility_json,source_ids_json,observation_ids_json)
      SELECT ${batch},'r1','ESTUDANTE','6A','resolved','${uid}',1,'[]',${evidence};
    INSERT INTO attendance.coverage_v2(batch_id,record_key,date,slots_json,complete)
      VALUES (${batch},'r1','${year}-03-02','[1,2]',true);
    INSERT INTO attendance.occurrence_v2(id,academic_year,student_uid,date,shift,slot,mark)
      VALUES (${mark},${year},'${uid}','${year}-03-02','MATUTINO',1,'X');
    INSERT INTO attendance.origin_v2(occurrence_id,batch_id,record_key,mark) VALUES (${mark},${batch},'r1','X');
    INSERT INTO attendance.schedule_version_v2(id,academic_year,class_id,source_version,source_class_id,source_class_label,
        content_hash,lessons_json,observed_at,actor_id,device_id)
      VALUES (${grid},${year},${year},'sha256:'||repeat('a',64),'1','6A de ${year} - MATUTINO',repeat('a',43),
        '[{"weekday":1,"slot":1,"subject":"MATEMATICA"}]','${year}-03-02 12:00-03',gen_random_uuid(),gen_random_uuid());
    INSERT INTO attendance.schedule_state_v2 VALUES (${year},${year},${grid},'${year}-03-02 12:00-03','${year}-03-02 12:00-03');
    INSERT INTO attendance.incident_version_v2(id,academic_year,incident_id,content_hash,kind,occurred_on,source_class_label,
        description,observed_at,actor_id,device_id)
      VALUES (${version},${year},${incident},repeat('a',43),'ADVERTÊNCIA','${year}-03-02','6A',
        'Ocorrência inventada de ${year}.','${year}-03-02 12:00-03',gen_random_uuid(),gen_random_uuid());
    INSERT INTO attendance.incident_v2(id,academic_year,source_incident_id,source_student_id,student_uid,class_id,
        current_version_id,source_ids_json,observation_ids_json)
      SELECT ${incident},${year},'1','1','${uid}',${year},${version},${evidence};
    DROP TABLE seen;
    SET session_replication_role=origin;`);
}

type GridLessonV1 = readonly [
  subject: string,
  ...teachers: readonly { readonly sourceId: string; readonly name: string }[],
];
let gridsRead = 0;
/** The week of the year's class (or of another one) as the Coletor read it from the Smecel: a lesson of
 * each subject on Monday, in the order given; without `teachers`, a reading that did not bring them. */
export function seedGridV1(
  database: DatabaseV1,
  year: number,
  lessons: readonly GridLessonV1[],
  teachers = true,
  classId = year,
) {
  gridsRead += 1;
  const id = `'33333333-3333-4333-8333-${String(gridsRead).padStart(12, '0')}'`;
  const grid = JSON.stringify(
    lessons.map(([subject], slot) => ({ weekday: 1, slot: slot + 1, subject })),
  );
  const people = JSON.stringify(
    lessons.flatMap(([subject, ...list]) => list.map((person) => ({ subject, ...person }))),
  );
  return database.exec(`SET session_replication_role=replica;
    INSERT INTO attendance.schedule_version_v2(id,academic_year,class_id,source_version,source_class_id,source_class_label,
        content_hash,lessons_json,observed_at,actor_id,device_id)
      VALUES (${id},${year},${classId},'sha256:'||repeat('a',64),'${classId}','6A',lpad('${gridsRead}',43,'a'),'${grid}',now(),
        gen_random_uuid(),gen_random_uuid());
    INSERT INTO attendance.schedule_state_v2(academic_year,class_id,current_version_id,last_observed_at,last_received_at,teachers_json)
      VALUES (${year},${classId},${id},now(),now(),${teachers ? `'${people}'` : 'NULL'})
      ON CONFLICT(academic_year,class_id) DO UPDATE SET current_version_id=EXCLUDED.current_version_id,
        teachers_json=EXCLUDED.teachers_json;
    SET session_replication_role=origin;`);
}

/** One subject in the year's class, with everybody's total (in points) in the 1st trimester. */
export async function seedMarksV1(database: DatabaseV1, year: number, points: number) {
  await database.exec(`INSERT INTO gradebook.professor(id,ano,nome) VALUES (${year},${year},'DOCENTE INVENTADO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (${year},${year},'MATEMÁTICA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id)
      VALUES (${year},${year},${year},${year},${year});
    INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo)
      SELECT ${year}*100+t*10+s,${year},t,s,CASE WHEN t=3 THEN 9000 ELSE 6750 END
      FROM generate_series(1,3) t,generate_series(1,2) s;
    INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
      SELECT ${year}*100+11,aluno_id,${points * 500} FROM gradebook.vinculo WHERE ano=${year};
    INSERT INTO gradebook.fechamento(oferta_id,aluno_id,am1_fonte)
      SELECT ${year},aluno_id,${points * 1000} FROM gradebook.vinculo WHERE ano=${year};`);
  await recordMarksV1(database, year);
}

/** The year's marks changed, recorded as the Banco does: the Portal prepares the new editions. */
export const recordMarksV1 = (database: DatabaseV1, year: number) =>
  database.exec(
    inYearSqlV1(
      year,
      `SELECT student_portal.record_gradebook_change_v1(gen_random_uuid(),${year}::smallint,'marks',true,
        ARRAY[]::integer[],statement_timestamp());`,
    ),
  );

/** The Portal open in a year, with the 1st trimester shown once it is released. */
export async function openPortalV1(database: DatabaseV1, year: number): Promise<void> {
  const agenda = { enabled: false, schedule: [] };
  const periods = {
    ...Object.fromEntries(['T2', 'T3', 'REC1', 'REC2', 'REC3'].map((period) => [period, agenda])),
    T1: { enabled: true, schedule: [] },
  };
  const values = {
    accessEnabled: true,
    accessSchedule: [],
    showPartials: true,
    autoUpdate: true,
    showFinalResult: false,
    showTermClosing: false,
    termClosingConclusive: true,
    showFrequency: true,
    showSchedule: true,
    showIncidents: true,
    allowedPeriods: [],
    risk: DEFAULT_RISK_V1,
    calendar: {
      timezone: SCHOOL_TIME_ZONE_V1,
      enrollmentStartsAt: null,
      yearStartsAt: null,
      t1EndsAt: null,
      t2StartsAt: null,
      t2EndsAt: null,
      t3StartsAt: null,
      t3EndsAt: null,
      recoveriesStartAt: null,
      yearEndsAt: null,
      finalDisclosureAt: null,
      finalAgenda: agenda,
      finalWithT3: false,
      disclosure: { mode: 'agenda', periods },
    },
  };
  const scope = JSON.stringify({ kind: 'school', academicYear: year });
  await database.exec(`DELETE FROM student_portal.setting WHERE academic_year=${year};
    INSERT INTO student_portal.setting(scope_key,field_key,scope_kind,academic_year,value_json,source_scope_json,version)
      SELECT 'school:${year}',key,'school',${year},value,'${scope}',1 FROM jsonb_each('${JSON.stringify(values)}');
    UPDATE student_portal.publication_control_v2 SET enabled=true WHERE academic_year=${year};`);
}
