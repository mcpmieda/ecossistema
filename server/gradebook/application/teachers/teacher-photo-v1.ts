import type { RuntimeEnv } from '../../../env';
import { getGraphToken, GraphError } from '../../../graph/client';
import { graphDefaultsV1, graphFetchV1, graphUrlV1 } from '../../../graph/request-policy-v1';
import { readBoundedV1 } from '../../onedrive-sync/graph-drive-v1';
import type { GradebookPostgresWritePortV1 } from '../../persistence/postgres/postgres-database-v1';

const PHOTO_BYTES = 262_144;
/** What Graph sends the pictures as. */
const TYPES = [
  ['image/jpeg', '/9j/'],
  ['image/png', 'iVBORw0KGgo'],
] as const;
type PhotoV1 = { readonly base64: string; readonly type: string };
const photoOf = (base64: string | null): PhotoV1 | null => {
  const type = TYPES.find(([, start]) => base64?.startsWith(start))?.[0];
  return base64 !== null && type ? { base64, type } : null;
};

/** The picture the person has in the Microsoft account; null when there is none. */
async function askMicrosoftV1(env: RuntimeEnv, oid: string): Promise<string | null> {
  const correlationId = crypto.randomUUID();
  const token = await getGraphToken(env);
  try {
    const response = await graphFetchV1({
      url: graphUrlV1(`/users/${encodeURIComponent(oid)}/photos/240x240/$value`),
      init: {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}`, 'client-request-id': correlationId },
      },
      correlationId,
      dependencies: graphDefaultsV1,
      budgetMs: 8_000,
    });
    return Buffer.from(await readBoundedV1(response, PHOTO_BYTES)).toString('base64');
  } catch (cause) {
    if (cause instanceof GraphError && cause.status === 404) return null;
    throw cause;
  }
}

/**
 * The picture of an account of the PROFESSORES group: the one kept here, asked of Microsoft again
 * once a week. While Microsoft does not answer, the one kept goes on; without one, it fails, so that no
 * browser keeps for a day that there is none.
 */
export async function teacherPhotoV1(
  env: RuntimeEnv,
  database: GradebookPostgresWritePortV1,
  oid: string,
): Promise<PhotoV1 | null> {
  const [row] = await database.query<{ photo: string | null; recent: unknown }>(
    String.raw`SELECT translate(encode(foto,'base64'),E'\n','') AS photo,(foto_em>now()-interval '7 days')::int AS recent
    FROM gradebook.professor_conta WHERE oid=$1::uuid AND no_grupo`,
    [oid],
  );
  if (!row) return null;
  if (row.recent === 1) return photoOf(row.photo);
  try {
    const now = await askMicrosoftV1(env, oid);
    await database.executeNative(
      "UPDATE gradebook.professor_conta SET foto=decode($2,'base64'),foto_em=now() WHERE oid=$1::uuid",
      [oid, photoOf(now) && now],
    );
    return photoOf(now);
  } catch (cause) {
    const error = cause instanceof Error ? cause.name : 'unknown';
    console.warn(JSON.stringify({ event: 'teacher_photo_unavailable', error }));
    const kept = photoOf(row.photo);
    if (!kept) throw cause;
    return kept;
  }
}
