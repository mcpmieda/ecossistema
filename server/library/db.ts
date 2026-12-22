import type { RuntimeEnv } from '../env';
import {
  createGradebookPostgresDatabaseV1,
  prodDbConnectionStringV1,
  type GradebookPostgresDatabaseV1,
  type GradebookPostgresWritePortV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import {
  postgresJsonTextV1,
  type GradebookPostgresValueV1,
} from '../gradebook/persistence/postgres/postgres-values-v1';
import { SCHOOL_YEAR_SQL_V1 } from '../gradebook/application/school-year-v1';
import { HttpError } from '../http/security';
import { schoolIsoDateV1 } from '../../shared/locale-format-v1';
/** A database value as text (Sonar S6551: never "[object Object]"). */
export { scalarTextV1 as text } from '../../shared/scalar-text-v1';

/** Reads and writes; a transaction's port cannot open another transaction. */
export type Tx = GradebookPostgresWritePortV1;
export type Db = Tx & Pick<GradebookPostgresDatabaseV1, 'transaction'>;
export type Param = GradebookPostgresValueV1;
export type Row = Record<string, unknown>;

/** A refusal the librarian reads as is: the page shows `message`. */
export class Refusal extends HttpError {
  constructor(
    status: number,
    message: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(status, message);
  }
}

/** The official database, or the one tests and the local preview put in GRADEBOOK_DATABASE. */
export async function withDb<T>(env: RuntimeEnv, run: (db: Db) => Promise<T>): Promise<T> {
  const injected = env.GRADEBOOK_DATABASE as Partial<Db> | undefined;
  if (typeof injected?.transaction === 'function') return run(injected as Db);
  const connection = prodDbConnectionStringV1(env);
  if (env.GRADEBOOK_STORAGE_PROVIDER !== 'postgres' || !connection)
    throw new HttpError(503, 'Unavailable');
  const db = await createGradebookPostgresDatabaseV1(connection, {
    maximumConnections: 1,
    connectTimeoutSeconds: 5,
    statementTimeoutMilliseconds: 10_000,
  });
  try {
    return await run(db);
  } finally {
    await db.close().catch(() => undefined);
  }
}

export const rows = async <T extends Row>(
  db: Pick<Db, 'executeNative'>,
  sql: string,
  params: Param[] = [],
) => (await db.executeNative(sql, params)).rows as T[];
export async function one<T extends Row>(
  db: Pick<Db, 'executeNative'>,
  sql: string,
  params: Param[] = [],
): Promise<T | undefined> {
  return (await rows<T>(db, sql, params))[0];
}

/**
 * A value for `$n::jsonb`. The production driver encodes a plain string parameter it sees as jsonb
 * a second time (a JSON string, not the list); this one goes as text, as the Notas send it.
 */
export const jsonParam = (value: unknown) => postgresJsonTextV1(JSON.stringify(value));

/** An int[] parameter: `= ANY($1::int[])`. */
export const intArray = (values: readonly number[]) => `{${values.map(Math.trunc).join(',')}}`;

/** Today at the school, as YYYY-MM-DD. */
export const today = () => schoolIsoDateV1();

/** Upper case without accents, for searches over names typed in any way. */
export const fold = (sql: string) =>
  `translate(upper(${sql}), 'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ', 'AAAAAEEEEIIIIOOOOOUUUUCN')`;
export const foldText = (value: string) =>
  value
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toUpperCase()
    .trim();

/**
 * Each student's row and class in the year in course (never the "foi para" row of a moved student).
 * Who is not in it: in the last year before or, someone new, in the next one, already open.
 * `left_school`: absent since the year in course, desistente, transferido or falecido.
 */
export const STUDENTS = `students AS (
  SELECT DISTINCT ON (a.student_uid) a.student_uid AS uid, a.nome AS name, t.nome AS class_name,
    a.id AS aluno_id, a.ano AS year,
    t.id AS class_id, t.etapa AS grade, v.numero AS number,
    (a.ano < ${SCHOOL_YEAR_SQL_V1} OR coalesce(v.situacao, 0) IN (3, 4, 5)) AS left_school
  FROM gradebook.aluno a
  JOIN gradebook.vinculo v ON v.aluno_id = a.id AND v.ano = a.ano AND coalesce(v.situacao, 0) <> 6
  JOIN gradebook.turma t ON t.id = v.turma_id
  ORDER BY a.student_uid, a.ano > ${SCHOOL_YEAR_SQL_V1}, a.ano DESC
)`;

/** Every place with its full path: BIBLIOTECA > ESTANTE 3. */
export const PLACES = `places AS (
  WITH RECURSIVE tree AS (
    SELECT id, parent_id, name::text AS path FROM library.place WHERE parent_id IS NULL
    UNION ALL
    SELECT p.id, p.parent_id, tree.path || ' > ' || p.name FROM library.place p JOIN tree ON p.parent_id = tree.id
  ) SELECT id, parent_id, path FROM tree
)`;
