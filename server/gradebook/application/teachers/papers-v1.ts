import { ASKED_DAYS_V1, type AskedV1 } from '../../../../shared/teachers/assistant-v1';
import { PAPER_TYPES_V1, type PaperEndV1 } from '../../../../shared/teachers/paper-v1';
import type { RuntimeEnv } from '../../../env';
import { HttpError, NO_STORE_HEADERS_V1 } from '../../../http/security';
import { storageKeyV1 } from '../../../platform/test-year-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { yesV1 } from './agenda-v1';
import { keepAskedV1 } from './asked-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * What the teachers send to the robot by the clip, for as long as the school keeps what was asked of it (BN-DEC-179):
 * in a private bucket of its own storage, and opened only in the Painel dos Professores.
 */
const STORAGE = 'https://knzzyqgafdkwzjmdrfea.supabase.co/storage/v1/object';
const BUCKET = 'teacher-papers';
/** As many old ones as go at once. */
const GOING = 100;

async function storageV1(
  { PHOTO_STORAGE_SERVICE_KEY }: RuntimeEnv,
  path: string,
  { headers, ...init }: { method?: string; headers?: Record<string, string>; body?: BodyInit } = {},
): Promise<Response> {
  if (!PHOTO_STORAGE_SERVICE_KEY) throw new HttpError(503, 'Unavailable');
  const { key } = storageKeyV1(PHOTO_STORAGE_SERVICE_KEY);
  const response = await fetch(`${STORAGE}/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, ...headers },
    redirect: 'manual',
  });
  if (response.ok) return response;
  await response.body?.cancel();
  throw new HttpError(502, `Paper storage: ${response.status}`);
}
/** What failed, and nothing of whose it is. */
const failedV1 = (what: 'stored' | 'removed', cause: unknown) =>
  console.error(JSON.stringify({ event: `teacher_paper_not_${what}`, error: String(cause) }));
async function removeV1(env: RuntimeEnv, paths: readonly string[]): Promise<void> {
  const response = await storageV1(env, BUCKET, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: paths }),
  });
  await response.body?.cancel();
}

/** What a file is, by how it begins, and what it may be called. */
const BEGINS: readonly (readonly [begins: RegExp, ends: readonly [PaperEndV1, ...PaperEndV1[]]])[] =
  [
    [/%PDF-/u, ['pdf']],
    [/^PK\p{Cc}{2}/u, ['xlsx', 'xlsm', 'xlsb', 'docx']],
    [/^ÐÏ\p{Cc}à/u, ['xls']],
    [/^ÿØÿ/u, ['jpg']],
    // A page of a system that calls itself a workbook, and that only Excel is to open.
    [/^(?:ï»¿)?\s*</u, ['xls']],
  ];
/** Where a PDF may still begin, after what some programs put before it. */
const HEAD = 1024;
/** How the name of a paper ends, or nothing when the file is none. */
function endOfV1(name: string, bytes: Uint8Array): PaperEndV1 | null {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, HEAD));
  const ends = BEGINS.find(([begins]) => begins.test(head))?.[1];
  const called = name.toLowerCase();
  return ends?.find((end) => called.endsWith(`.${end}`)) ?? ends?.[0] ?? null;
}

/** Keeps a paper with what came of it, unless the school keeps nothing. What came of it is worth keeping also when
 * the storage does not answer. */
export async function keepPaperV1(
  env: RuntimeEnv,
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  asked: AskedV1,
  bytes: Uint8Array<ArrayBuffer>,
): Promise<void> {
  const end = endOfV1(asked.text, bytes);
  if (!end) throw new HttpError(400, 'Invalid request');
  const isKept = await database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    const [row] = await tx.query<Record<string, unknown>>(
      'SELECT (assistente AND assistente_registro)::int AS keeps FROM gradebook.painel_professores',
      [],
    );
    return yesV1(row!.keeps);
  });
  if (!isKept) return;
  const path = `${person.oid}/${crypto.randomUUID()}.${end}`;
  try {
    const stored = await storageV1(env, `${BUCKET}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': PAPER_TYPES_V1[end], 'x-upsert': 'false' },
      body: bytes,
    });
    await stored.body?.cancel();
  } catch (cause) {
    failedV1('stored', cause);
    // It may have got there all the same, and nobody would ever find it.
    await removeV1(env, [path]).catch(() => undefined);
    await keepAskedV1(database, person, asked);
    return;
  }
  let isTold = false;
  try {
    isTold = (await keepAskedV1(database, person, asked, path)) !== null;
  } finally {
    if (!isTold) await removeV1(env, [path]);
  }
}

/** Lets go of what was asked as long ago as the school keeps it: what came of a paper goes only once the paper is
 * gone. What cannot go now goes with the next. */
export async function forgetAskedV1(
  env: RuntimeEnv,
  database: GradebookPostgresTransactionalPortV1,
): Promise<void> {
  const old = await database.query<{ id: string; path: string | null }>(
    `SELECT id::text AS id,arquivo AS path FROM gradebook.assistente_pedido
    WHERE em<now()-interval '${ASKED_DAYS_V1} days' ORDER BY em LIMIT ${GOING}`,
    [],
  );
  if (!old.length) return;
  const paths = old.flatMap(({ path }) => path ?? []);
  try {
    if (paths.length) await removeV1(env, paths);
  } catch (cause) {
    return failedV1('removed', cause);
  }
  await database.executeNative(
    'DELETE FROM gradebook.assistente_pedido WHERE id IN(SELECT jsonb_array_elements_text($1::text::jsonb)::bigint)',
    [JSON.stringify(old.map(({ id }) => id))],
  );
}

/** These the browser shows by itself; the others are for their own programs. */
const SHOWN: ReadonlySet<string> = new Set<PaperEndV1>(['pdf', 'jpg']);
/** The file of a request, as the teacher sent it. */
export async function openPaperV1(
  env: RuntimeEnv,
  database: GradebookPostgresTransactionalPortV1,
  id: string,
): Promise<Response> {
  const [kept] = await database.query<{ path: string; name: string }>(
    'SELECT arquivo AS path,texto AS name FROM gradebook.assistente_pedido WHERE id=$1::bigint AND arquivo IS NOT NULL',
    [id],
  );
  if (!kept) throw new HttpError(404, 'Not found');
  const end = kept.path.split('.').at(-1) as PaperEndV1;
  const name = kept.name.toLowerCase().endsWith(`.${end}`) ? kept.name : `${kept.name}.${end}`;
  // An apostrophe has a meaning there: "Notas d'Ávila.xlsx".
  const called = encodeURIComponent(name).replaceAll("'", '%27');
  const { body } = await storageV1(env, `authenticated/${BUCKET}/${kept.path}`);
  return new Response(body, {
    headers: {
      ...NO_STORE_HEADERS_V1,
      'Content-Type': PAPER_TYPES_V1[end],
      'Content-Disposition': `${SHOWN.has(end) ? 'inline' : 'attachment'}; filename*=UTF-8''${called}`,
    },
  });
}
