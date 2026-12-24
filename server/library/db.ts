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
/** A text[] parameter: an array's elements take the quotes and escapes of JSON. */
export const textArray = (values: readonly string[]) =>
  `{${values.map((value) => JSON.stringify(value)).join(',')}}`;

/**
 * Every action locks its copies first, always in this order, and only a later statement reads who
 * has each one: read together with the lock, a loan that changed while it was awaited would show as
 * it was before.
 */
export const lockCopies = (db: Tx, where: string, value: Param) =>
  db.executeNative(`SELECT 1 FROM library.copy c WHERE ${where} ORDER BY c.id FOR UPDATE`, [value]);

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
/** The words typed in a search: each one is somewhere in the text ("ana lima": ANA MARIA DE LIMA). */
export const words = (typed: string) => foldText(typed).split(/\s+/u);
/** The same in SQL, for a folded text: `LIKE ALL($1::text[])`. */
export const likeWords = (typed: string) => textArray(words(typed).map((word) => `%${word}%`));

/** The Biblioteca's year: the newest one with classes, from the day its list of students is applied. */
export const YEAR = '(SELECT max(ano) FROM gradebook.turma)';

/** A class (`t`) by its name; one of an earlier year says which: 6º ANO A de 2026. */
export const CLASS_NAME = `t.nome || CASE WHEN t.ano < ${YEAR} THEN ' de ' || t.ano ELSE '' END`;

/**
 * Each student with the newest class they have (never the "foi para" line of a moved student), or
 * with none when no year has them in a class.
 * `left_school`: desistente, transferido or falecido there. `without_class_in`: the Biblioteca's
 * year, for who did not leave and has no class in it.
 */
export const STUDENTS = `students AS (
  SELECT DISTINCT ON (a.student_uid) a.student_uid AS uid, a.nome AS name, a.id AS aluno_id,
    a.ano AS year, t.id AS class_id, ${CLASS_NAME} AS class_name, t.etapa AS grade,
    coalesce(v.situacao, 0) IN (3, 4, 5) AS left_school,
    CASE WHEN v.situacao IN (3, 4, 5) OR t.ano = ${YEAR} THEN NULL ELSE ${YEAR} END AS without_class_in
  FROM gradebook.aluno a
  LEFT JOIN gradebook.vinculo v ON v.aluno_id = a.id AND v.ano = a.ano AND coalesce(v.situacao, 0) <> 6
  LEFT JOIN gradebook.turma t ON t.id = v.turma_id
  ORDER BY a.student_uid, t.id IS NULL, a.ano DESC
)`;

/** Who has or had a loan `l` joined to `students s`: the name, the class, "ANA LIMA (7º ANO A)". */
export const READER = "coalesce(s.name, l.teacher_name, 'SEM CADASTRO NA RELAÇÃO')";
export const READER_GROUP =
  "CASE WHEN l.teacher_oid IS NULL THEN s.class_name ELSE 'PROFESSOR' END";
export const READER_IN_FULL = `${READER} || coalesce(' (' || ${READER_GROUP} || ')', '')`;

/** Every place with its full path: BIBLIOTECA > ESTANTE 3. */
export const PLACES = `places AS (
  WITH RECURSIVE tree AS (
    SELECT id, parent_id, name::text AS path FROM library.place WHERE parent_id IS NULL
    UNION ALL
    SELECT p.id, p.parent_id, tree.path || ' > ' || p.name FROM library.place p JOIN tree ON p.parent_id = tree.id
  ) SELECT id, parent_id, path FROM tree
)`;
