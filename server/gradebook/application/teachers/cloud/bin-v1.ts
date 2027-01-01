import { CLOUD_BIN_DAYS_V1 } from '../../../../../shared/teachers/cloud-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../../persistence/postgres/postgres-database-v1';
import type { DriveItemV1, TeachersDriveV1 } from './drive-v1';

/*
 * The bin of the portal. What was deleted in it waits at the beginning of the drive, in a folder of each teacher: out
 * of any folder shared with one, and in that of the test in the test year. The name of this one is in the OneDrive of
 * the school.
 */
export const CLOUD_BIN_V1 = 'LIXEIRA DO PORTAL DO PROFESSOR';

type DatabaseV1 = GradebookPostgresTransactionalPortV1;
type Row = Record<string, unknown>;

/** What is not in the bin any more. */
export async function forgetDroppedV1(database: DatabaseV1, ids: readonly string[]): Promise<void> {
  if (!ids.length) return;
  await database.executeNative(
    'DELETE FROM gradebook.nuvem_lixeira WHERE item IN(SELECT jsonb_array_elements_text($1::text::jsonb))',
    [JSON.stringify(ids)],
  );
}

/** As many as leave in one night. */
const A_NIGHT = 400;
/**
 * What has waited long enough goes to the bin of Microsoft, which the Secretaria still opens for some months. Only what
 * is in the bin of the portal now: what somebody took out of it stays where it was put. How many went.
 */
export async function emptyOldBinsV1(
  drive: TeachersDriveV1,
  database: DatabaseV1,
  /** Who the history says it was: the application. */
  by: string,
): Promise<number> {
  const rows = await database.query<Row>(
    `SELECT l.item,l.nome,n.oid::text FROM gradebook.nuvem_lixeira l LEFT JOIN gradebook.nuvem_professor n ON n.pasta=l.pasta
    WHERE l.em<now()-interval '${CLOUD_BIN_DAYS_V1} days' ORDER BY l.em LIMIT ${A_NIGHT}`,
    [],
  );
  const bin = rows.length ? await drive.named(null, CLOUD_BIN_V1) : null;
  if (!bin) return 0;
  const { items } = await drive.look(rows.map(({ item }) => String(item)));
  const places = [...new Set(items.flatMap((item) => item?.parent ?? []))];
  const own = new Set(
    (await drive.look(places)).items.flatMap((place) => (place?.parent === bin.id ? place.id : [])),
  );
  const isOld = (item: DriveItemV1 | null): item is DriveItemV1 => own.has(item?.parent ?? '');
  const old = items.filter(isOld);
  const results = await drive.change(old.map(({ id, tag }) => ({ kind: 'remove', id, tag })));
  const gone = new Set(old.filter((_, index) => results[index]!.done).map(({ id }) => id));
  const told = rows.filter(({ item }) => gone.has(String(item)));
  await database.executeNative(
    `INSERT INTO gradebook.nuvem_mudanca(oid,por,quem,tipo,nome) SELECT x.oid,$2::uuid,'Portal','erase',x.nome
    FROM jsonb_to_recordset($1::text::jsonb) AS x(oid uuid,nome text)`,
    [JSON.stringify(told.map(({ oid, nome }) => ({ oid, nome }))), by],
  );
  // What could not go tonight, as what somebody has open, goes in another.
  const stays = new Set(old.map(({ id }) => id).filter((id) => !gone.has(id)));
  await forgetDroppedV1(
    database,
    rows.map(({ item }) => String(item)).filter((id) => !stays.has(id)),
  );
  return gone.size;
}
