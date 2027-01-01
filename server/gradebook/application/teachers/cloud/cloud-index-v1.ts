import type { CloudIndexV1, CloudItemV1 } from '../../../../../shared/teachers/cloud-v1';
import { GraphError, graphFailureLogV1 } from '../../../../graph/client';
import type { GradebookPostgresTransactionalPortV1 } from '../../../persistence/postgres/postgres-database-v1';
import { textOrNullV1, yesV1 } from '../agenda-v1';
import { cloudItemV1, type TeachersDriveV1 } from './drive-v1';
import type { CloudEntryV1 } from './folders-v1';

/*
 * What the OneDrive of the Secretaria shares with each account. Microsoft does not answer it to an application, so the
 * whole drive is read once, some thousands of things at a time, and then only what changed. This only says where to
 * look: whether something is shared is asked of Microsoft again in each request (`isWithV1`), and no name is kept.
 */
type DatabaseV1 = GradebookPostgresTransactionalPortV1;
type Row = Record<string, unknown>;

type WhoV1 = Pick<CloudEntryV1, 'env' | 'oid' | 'email'>;
/** As Microsoft may call the person: their account, the e-mail of it and the group of the teachers, which all who are in
 * the Nuvem are of. */
export const calledV1 = ({ env, oid, email }: WhoV1): string[] =>
  [oid, email, env.GROUP_PROFESSOR_ID].flatMap((one) => one?.toLowerCase() ?? []);
/** Whether one of these, as Microsoft told them, is the person. */
export const isWithV1 = (people: readonly string[] | null, who: WhoV1): boolean =>
  people !== null && calledV1(who).some((one) => people.includes(one));

export async function cloudIndexV1(database: DatabaseV1): Promise<CloudIndexV1> {
  const [row] = await database.query<Row>(
    `SELECT coalesce(max(lidos),0)::int AS lidos,count(*) FILTER(WHERE pronta_em IS NOT NULL AND NOT relendo)::int AS is_read,
      greatest(0,coalesce(ceil(extract(epoch FROM max(vez_ate)-now())),0))::int AS rest,
      (SELECT count(*) FROM gradebook.nuvem_indice WHERE perguntar)::int AS waiting,
      (SELECT count(*) FROM gradebook.nuvem_indice WHERE cardinality(contas)>0)::int AS shared
    FROM gradebook.nuvem_leitura`,
    [],
  );
  return {
    read: Number(row!.lidos),
    shared: Number(row!.shared),
    next: yesV1(row!.is_read) && Number(row!.waiting) === 0 ? null : Number(row!.rest),
  };
}

/** As many as may be shared one by one in folders that are shared. */
const NESTED = 600;
const NESTED_SQL = `gradebook.nuvem_indice i JOIN gradebook.nuvem_indice p ON p.item=i.pai AND p.partilhada
  WHERE i.perguntar`;
/** When everything in a shared folder came as shared too, what is in it says nothing of its own, and it would be a lot
 * to ask about. */
async function onlyOwnV1(tx: Parameters<Parameters<DatabaseV1['transaction']>[0]>[0]) {
  const [row] = await tx.query<Row>(`SELECT count(*)::int AS many FROM ${NESTED_SQL}`, []);
  if (Number(row!.many) <= NESTED) return;
  await tx.executeNative(
    `UPDATE gradebook.nuvem_indice SET contas='{}',perguntar=false WHERE item IN(SELECT i.item FROM ${NESTED_SQL})`,
    [],
  );
}

type PageV1 = NonNullable<Awaited<ReturnType<TeachersDriveV1['changes']>>>;
/** Keeps what one more page tells, and how far it went. */
async function keepV1(database: DatabaseV1, { items, next, isLast }: PageV1) {
  // The same one may come more than once: the last is how it is.
  const last = [...new Map(items.map((item) => [item.id, item])).values()];
  await database.transaction(async (tx) => {
    await tx.executeNative(
      `WITH x AS (SELECT * FROM jsonb_to_recordset($1::text::jsonb) AS x(id text,parent text,is_folder boolean,is_shared boolean,is_gone boolean)),
        gone AS (DELETE FROM gradebook.nuvem_indice WHERE item IN(SELECT id FROM x WHERE is_gone OR NOT(is_folder OR is_shared)))
      INSERT INTO gradebook.nuvem_indice AS i(item,pai,pasta,partilhada,perguntar)
        SELECT id,parent,is_folder,is_shared,is_shared FROM x WHERE NOT is_gone AND (is_folder OR is_shared)
      -- Who it was shared with still holds until Microsoft is asked again.
      ON CONFLICT(item) DO UPDATE SET pai=EXCLUDED.pai,pasta=EXCLUDED.pasta,partilhada=EXCLUDED.partilhada,
        contas=CASE WHEN EXCLUDED.partilhada THEN i.contas END,perguntar=EXCLUDED.partilhada,vista=true`,
      [
        JSON.stringify(
          last.map(({ id, parent, isFolder, isShared, isGone }) => ({
            id,
            parent,
            is_folder: isFolder,
            is_shared: isShared,
            is_gone: isGone,
          })),
        ),
      ],
    );
    if (isLast) {
      // What a new reading of everything did not see is not there any more.
      await tx.executeNative('DELETE FROM gradebook.nuvem_indice WHERE NOT vista', []);
      await onlyOwnV1(tx);
    }
    await tx.executeNative(
      `UPDATE gradebook.nuvem_leitura SET proximo=$1,lidos=lidos+$2::integer,
        pronta_em=CASE WHEN $3::integer::boolean THEN now() ELSE pronta_em END,
        relendo=relendo AND NOT $3::integer::boolean`,
      [next, last.length, Number(isLast)],
    );
  });
}

/*
 * Microsoft counts what the whole app asks in a minute, and the reading of the grades is the same app. With whom something
 * is shared is what costs the most: some at a time, with a rest between them, take less than half of it.
 */
const ASKED = 30;
const REST_S = 15;
/** And when it says that it is too much, longer. */
const BUSY_S = 60;
const isBusy = (status: number) => status === 429 || status >= 500;
/** Asks with whom some of those that wait are shared; for how long it rests after that. */
async function askV1(drive: TeachersDriveV1, database: DatabaseV1): Promise<number> {
  const [rows, domains] = await Promise.all([
    database.query<Row>(
      `SELECT item FROM gradebook.nuvem_indice WHERE perguntar LIMIT ${ASKED}`,
      [],
    ),
    database.query<Row>(
      `SELECT DISTINCT lower(split_part(email,'@',2)) AS name FROM gradebook.professor_conta WHERE email LIKE '%@%'`,
      [],
    ),
  ]);
  if (!rows.length) return 0;
  const items = rows.map(({ item }) => String(item));
  const told = await drive.sharedWith(items);
  // What was not told waits for the next time.
  if (told.some(({ status }) => isBusy(status))) return BUSY_S;
  const ours = new Set(domains.map(({ name }) => String(name)));
  // Of who is not of the school nothing is kept.
  const isOurs = (one: string) => !one.includes('@') || ours.has(one.split('@')[1]!);
  await database.executeNative(
    `UPDATE gradebook.nuvem_indice i SET contas=ARRAY(SELECT jsonb_array_elements_text(x.people)),perguntar=false
    FROM jsonb_to_recordset($1::text::jsonb) AS x(id text,people jsonb) WHERE i.item=x.id`,
    [
      JSON.stringify(
        items.map((id, index) => ({
          id,
          people: [...new Set((told[index]!.people ?? []).filter(isOurs))],
        })),
      ),
    ],
  );
  return items.length < ASKED ? 0 : REST_S;
}

/** The next reading is of everything. What is known goes on being used until it ends. */
async function beginV1(database: DatabaseV1): Promise<void> {
  await database.executeNative('UPDATE gradebook.nuvem_indice SET vista=false', []);
  await database.executeNative(
    'UPDATE gradebook.nuvem_leitura SET proximo=NULL,lidos=0,relendo=true',
    [],
  );
}
/** Goes on with the reading for about this long, unless somebody else is at it or it rests. */
export async function readOnV1(
  drive: TeachersDriveV1,
  database: DatabaseV1,
  budgetMs: number,
  isAgain = false,
): Promise<void> {
  const end = Date.now() + budgetMs;
  const { rows } = await database.executeNative<Row>(
    `INSERT INTO gradebook.nuvem_leitura AS l(vez_ate) VALUES(now()+interval '2 minutes')
    ON CONFLICT(unica) DO UPDATE SET vez_ate=EXCLUDED.vez_ate WHERE l.vez_ate IS NULL OR l.vez_ate<now()
    RETURNING proximo`,
    [],
  );
  if (!rows[0]) return;
  let rest = 0;
  try {
    if (isAgain) await beginV1(database);
    let from = isAgain ? null : textOrNullV1(rows[0].proximo);
    let isLast = false;
    while (!isLast && Date.now() < end) {
      const page = await drive.changes(from);
      // Microsoft does not know any more how far it went.
      if (!page) return await beginV1(database);
      await keepV1(database, page);
      ({ next: from, isLast } = page);
    }
    if (isLast) rest = await askV1(drive, database);
  } catch (cause) {
    if (!(cause instanceof GraphError) || !isBusy(cause.status)) throw cause;
    rest = BUSY_S;
  } finally {
    await database.executeNative(
      `UPDATE gradebook.nuvem_leitura SET vez_ate=CASE WHEN $1::integer>0 THEN now()+$1::integer*interval '1 second' END`,
      [rest],
    );
  }
}

/** What is shared with somebody is read again after this long, for a moment, as they look. */
const FRESH = '5 minutes';
const GLANCE_MS = 2_500;
const MOST = 30;
const NOTHING = { items: [], isCut: false };
/** What the OneDrive shares with the teacher out of their own folder and of the ones the school shows to all, as
 * Microsoft says it now. */
export async function sharedOnDriveV1(
  entry: CloudEntryV1,
): Promise<{ items: CloudItemV1[]; isCut: boolean }> {
  const { drive, database, folder } = entry;
  const [reading] = await database.query<Row>(
    `SELECT (pronta_em<now()-interval '${FRESH}')::int AS is_old FROM gradebook.nuvem_leitura WHERE pronta_em IS NOT NULL`,
    [],
  );
  if (!reading) return NOTHING;
  if (yesV1(reading.is_old))
    // What is known already is better than nothing.
    await readOnV1(drive, database, GLANCE_MS).catch((cause: unknown) =>
      console.error(
        JSON.stringify({ event: 'teachers_cloud_index_failed', ...graphFailureLogV1(cause) }),
      ),
    );
  const rows = await database.query<Row>(
    `WITH RECURSIVE known AS (SELECT $2::text AS item UNION SELECT item FROM gradebook.nuvem_envio WHERE de IS NULL),
      mine AS (SELECT item,pai FROM gradebook.nuvem_indice
        WHERE contas && ARRAY(SELECT jsonb_array_elements_text($1::text::jsonb)) AND item NOT IN(SELECT item FROM known)),
      above(item,id) AS (SELECT item,pai FROM mine UNION SELECT a.item,i.pai FROM above a JOIN gradebook.nuvem_indice i ON i.item=a.id)
    SELECT m.item FROM mine m WHERE NOT EXISTS(SELECT 1 FROM above a WHERE a.item=m.item AND (a.id IN(SELECT item FROM known)
      OR a.id IN(SELECT item FROM mine) OR a.id IN(SELECT lixeira FROM gradebook.nuvem_professor WHERE lixeira IS NOT NULL)))
    LIMIT ${MOST + 1}`,
    [JSON.stringify(calledV1(entry)), folder],
  );
  if (!rows.length) return NOTHING;
  const ids = rows.slice(0, MOST).map(({ item }) => String(item));
  const [{ items }, sharing] = await Promise.all([drive.look(ids), drive.sharedWith(ids)]);
  return {
    items: items
      .flatMap((item, index) =>
        item && isWithV1(sharing[index]!.people, entry)
          ? cloudItemV1(item, { canChange: false })
          : [],
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    isCut: rows.length > MOST,
  };
}
