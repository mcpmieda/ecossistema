import {
  TEST_YEAR_PATH_V1,
  type TestYearAnswerV1,
  type TestYearOperationV1,
  type TestYearV1,
} from '../../shared/test-year-v1';
import { requireAuth } from '../auth/session';
import type { RuntimeEnv } from '../env';
import { authorizeGradebookRuntimeV1 } from '../gradebook/authorization-v1';
import { bringTeachersV1 } from '../gradebook/application/teachers/teachers-panel-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresReadPortV1,
  type GradebookPostgresTransactionalPortV1,
  type GradebookPostgresWritePortV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import { withOfficialGradebookDatabaseV1 } from '../gradebook/persistence/postgres/official-gradebook-database-v1';
import { enforceWriteOrigin, HttpError, noStoreJsonV1, readBoundedJson } from '../http/security';
import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../student-portal/integration/year-reset/writer-v1';
import { centroOnTestYearV1 } from './test-year-v1';

type RowV1 = { ano: number; semanas: number; feitos: number; passos: number };
/** The copy there is; null without one. */
export async function readTestYearV1(db: GradebookPostgresReadPortV1): Promise<TestYearV1 | null> {
  const [row] = await db.query<RowV1>('SELECT ano,semanas,feitos,passos FROM ano_teste.estado', []);
  return row ? { year: row.ano, weeks: row.semanas, done: row.feitos, steps: row.passos } : null;
}

/** The last step, on the copy itself: each subject with who teaches it, as the Painel dos Professores brings them,
 * and the Portal do Aluno told that the year is another. */
async function finishV1(copy: GradebookPostgresTransactionalPortV1, year: number): Promise<void> {
  await bringTeachersV1(copy, year);
  await copy.transaction(async (tx) => {
    await lockResetWriterV1(tx, year);
    await recordResetWriteV1(tx, year, 'academic-policy', { changed: true });
  });
}

/** Makes the copy, some steps at a time, or deletes it. `onCopy` runs something on it. */
export async function changeTestYearV1(
  db: GradebookPostgresWritePortV1,
  operation: TestYearOperationV1,
  actor: string,
  onCopy: (work: (copy: GradebookPostgresTransactionalPortV1) => Promise<void>) => Promise<void>,
): Promise<TestYearV1 | null> {
  if (operation === 'remove') await db.executeNative('SELECT ano_teste.apagar_v1()', []);
  if (operation === 'create')
    await db.executeNative('SELECT ano_teste.criar_v1($1::uuid)', [actor]);
  if (operation === 'continue') {
    await db.executeNative('SELECT ano_teste.continuar_v1()', []);
    const now = await readTestYearV1(db);
    const left = now ? now.steps - now.done : 0;
    if (left === 1) {
      await onCopy((copy) => finishV1(copy, now!.year));
      await db.executeNative('SELECT ano_teste.concluir_v1()', []);
    }
  }
  return readTestYearV1(db);
}

const OPERATIONS = new Set<unknown>(['create', 'continue', 'remove']);
/** The school year of test: anybody signed in is told of it; an administrator makes it and deletes it. */
export async function handleTestYearRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== TEST_YEAR_PATH_V1) return null;
  const isRead = request.method === 'GET';
  if (!isRead && request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  if (!isRead) enforceWriteOrigin(request, env);
  const session = await requireAuth(request, env);
  if (!isRead) authorizeGradebookRuntimeV1(session);
  const operation = isRead
    ? null
    : ((await readBoundedJson(request, 256)) as { operation?: unknown }).operation;
  if (!isRead && !OPERATIONS.has(operation)) throw new HttpError(400, 'Invalid request');
  return withOfficialGradebookDatabaseV1(env, async ({ GRADEBOOK_DATABASE }) => {
    const db = requireTransactionDatabaseV1(GRADEBOOK_DATABASE as GradebookPostgresWritePortV1);
    const testYear = isRead
      ? await readTestYearV1(db)
      : await changeTestYearV1(db, operation as TestYearOperationV1, session.oid, async (work) => {
          await withOfficialGradebookDatabaseV1(centroOnTestYearV1(env), async (there) => {
            await work(
              requireTransactionDatabaseV1(
                there.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
              ),
            );
            return null;
          });
        });
    return noStoreJsonV1({ testYear } satisfies TestYearAnswerV1);
  });
}
