import type { CloudIndexV1, CloudItemV1 } from '../../../../../shared/teachers/cloud-v1';
import { graphFailureLogV1 } from '../../../../graph/client';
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

/** Whether one of these, as Microsoft told them, is the person. */
export const isWithV1 = (
  people: readonly string[] | null,
  { oid, email }: Pick<CloudEntryV1, 'oid' | 'email'>,
): boolean =>
  people !== null &&
  (people.includes(oid.toLowerCase()) || (email !== null && people.includes(email.toLowerCase())));

export async function cloudIndexV1(database: DatabaseV1): Promise<CloudIndexV1> {
  const [row] = await database.query<Row>(
    `SELECT coalesce(max(lidos),0)::int AS lidos,count(pronta_em)::int AS is_read,
      (SELECT count(*) FROM gradebook.nuvem_indice WHERE partilhada AND contas IS NULL)::int AS waiting,
      (SELECT count(*) FROM gradebook.nuvem_indice WHERE cardinality(contas)>0)::int AS shared
    FROM gradebook.nuvem_leitura`,
    [],
  );
  return {
    read: Number(row!.lidos),
    shared: Number(row!.shared),
    isDone: yesV1(row!.is_read) && Number(row!.waiting) === 0,
  };
}

type PageV1 = NonNullable<Awaited<ReturnType<TeachersDriveV1['changes']>>>;
/** Keeps what one more page tells, and how far it went. */
async function keepV1(database: DatabaseV1, { items, next, isLast, isExact }: PageV1) {
  // The same one may come more than once: the last is how it is.
  const last = [...new Map(items.map((item) => [item.id, item])).values()];
  await database.transaction(async (tx) => {
    await tx.executeNative(
      `WITH x AS (SELECT * FROM jsonb_to_recordset($1::text::jsonb) AS x(id text,parent text,is_folder boolean,is_shared boolean,is_gone boolean)),
        gone AS (DELETE FROM gradebook.nuvem_indice WHERE item IN(SELECT id FROM x WHERE is_gone OR NOT(is_folder OR is_shared)))
      INSERT INTO gradebook.nuvem_indice(item,pai,pasta,partilhada)
        SELECT id,parent,is_folder,is_shared FROM x WHERE NOT is_gone AND (is_folder OR is_shared)
      ON CONFLICT(item) DO UPDATE SET pai=EXCLUDED.pai,pasta=EXCLUDED.pasta,partilhada=EXCLUDED.partilhada,contas=NULL`,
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
    if (isLast && !isExact) {
      // Everything in a shared folder came as shared: what is under it says nothing of its own.
      await tx.executeNative(
        `DELETE FROM gradebook.nuvem_indice i USING gradebook.nuvem_indice p
        WHERE p.item=i.pai AND p.partilhada AND NOT i.pasta`,
        [],
      );
      await tx.executeNative(
        `UPDATE gradebook.nuvem_indice i SET contas='{}' FROM gradebook.nuvem_indice p
        WHERE p.item=i.pai AND p.partilhada AND i.partilhada AND i.contas IS NULL`,
        [],
      );
    }
    await tx.executeNative(
      `UPDATE gradebook.nuvem_leitura SET proximo=$1,lidos=lidos+$2::integer,
        pronta_em=CASE WHEN $3::integer::boolean THEN now() ELSE pronta_em END`,
      [next, last.length, Number(isLast)],
    );
  });
}

/** As many as Microsoft is asked about at once. */
const ASKED = 60;
/** Asks with whom some of those that wait are shared; whether there may be others. */
async function askV1(drive: TeachersDriveV1, database: DatabaseV1): Promise<boolean> {
  const [rows, domains] = await Promise.all([
    database.query<Row>(
      `SELECT item FROM gradebook.nuvem_indice WHERE partilhada AND contas IS NULL LIMIT ${ASKED}`,
      [],
    ),
    database.query<Row>(
      `SELECT DISTINCT lower(split_part(email,'@',2)) AS name FROM gradebook.professor_conta WHERE email LIKE '%@%'`,
      [],
    ),
  ]);
  if (!rows.length) return false;
  const items = rows.map(({ item }) => String(item));
  const told = await drive.sharedWith(items);
  // Busy: what was not told waits for the next time.
  if (told.some(({ status }) => status === 429 || status >= 500)) return false;
  const ours = new Set(domains.map(({ name }) => String(name)));
  // Of who is not of the school nothing is kept.
  const isOurs = (one: string) => !one.includes('@') || ours.has(one.split('@')[1]!);
  await database.executeNative(
    `UPDATE gradebook.nuvem_indice i SET contas=ARRAY(SELECT jsonb_array_elements_text(x.people))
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
  return items.length === ASKED;
}

/** Goes on with the reading for about this long, unless somebody else is at it. */
export async function readOnV1(
  drive: TeachersDriveV1,
  database: DatabaseV1,
  budgetMs: number,
): Promise<void> {
  const end = Date.now() + budgetMs;
  const { rows } = await database.executeNative<Row>(
    `INSERT INTO gradebook.nuvem_leitura AS l(vez_ate) VALUES(now()+interval '2 minutes')
    ON CONFLICT(unica) DO UPDATE SET vez_ate=EXCLUDED.vez_ate WHERE l.vez_ate IS NULL OR l.vez_ate<now()
    RETURNING proximo`,
    [],
  );
  if (!rows[0]) return;
  try {
    let from = textOrNullV1(rows[0].proximo);
    let isLast = false;
    while (!isLast && Date.now() < end) {
      const page = await drive.changes(from);
      if (!page) {
        // Microsoft does not know any more how far it went: from the beginning.
        await database.executeNative('DELETE FROM gradebook.nuvem_indice', []);
        await database.executeNative(
          'UPDATE gradebook.nuvem_leitura SET proximo=NULL,lidos=0,pronta_em=NULL',
          [],
        );
        return;
      }
      await keepV1(database, page);
      ({ next: from, isLast } = page);
    }
    while (isLast && Date.now() < end && (await askV1(drive, database)));
  } finally {
    await database.executeNative('UPDATE gradebook.nuvem_leitura SET vez_ate=NULL', []);
  }
}

/** What is shared with somebody is read again after this long, for a moment, as they look. */
const FRESH = '5 minutes';
const GLANCE_MS = 2_500;
const MOST = 60;
/** What the OneDrive shares with the teacher out of their own folder, as Microsoft says it now. */
export async function sharedOnDriveV1(entry: CloudEntryV1): Promise<CloudItemV1[]> {
  const { env, drive, database, oid, email, folder } = entry;
  if (env.TEACHERS_CLOUD_TEST) return [];
  const [reading] = await database.query<Row>(
    `SELECT (pronta_em<now()-interval '${FRESH}')::int AS is_old FROM gradebook.nuvem_leitura WHERE pronta_em IS NOT NULL`,
    [],
  );
  if (!reading) return [];
  if (yesV1(reading.is_old))
    // What is known already is better than nothing.
    await readOnV1(drive, database, GLANCE_MS).catch((cause: unknown) =>
      console.error(
        JSON.stringify({ event: 'teachers_cloud_index_failed', ...graphFailureLogV1(cause) }),
      ),
    );
  const rows = await database.query<Row>(
    `WITH RECURSIVE mine AS (SELECT item,pai FROM gradebook.nuvem_indice
        WHERE contas && ARRAY(SELECT jsonb_array_elements_text($1::text::jsonb)) AND item<>$2),
      above(item,id) AS (SELECT item,pai FROM mine UNION SELECT a.item,i.pai FROM above a JOIN gradebook.nuvem_indice i ON i.item=a.id)
    SELECT m.item FROM mine m WHERE NOT EXISTS(SELECT 1 FROM above a WHERE a.item=m.item AND (a.id=$2
      OR a.id IN(SELECT item FROM mine) OR a.id IN(SELECT lixeira FROM gradebook.nuvem_professor WHERE lixeira IS NOT NULL)))
    LIMIT ${MOST}`,
    [JSON.stringify([oid, email ?? oid].map((one) => one.toLowerCase())), folder],
  );
  if (!rows.length) return [];
  const ids = rows.map(({ item }) => String(item));
  const [{ items }, sharing] = await Promise.all([drive.look(ids), drive.sharedWith(ids)]);
  return items
    .flatMap((item, index) =>
      item && isWithV1(sharing[index]!.people, entry) ? cloudItemV1(item) : [],
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
