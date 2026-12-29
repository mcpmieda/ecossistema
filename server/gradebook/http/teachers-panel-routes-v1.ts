import { TEACHERS_PANEL_PATH_V1 } from '../../../shared/teachers/panel-v1';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedJson,
} from '../../http/security';
import { teachersGroupV1 } from '../../platform/groups/teachers-group-v1';
import { readMarkHistoryV1 } from '../application/teachers/mark-history-v1';
import { readSecondAssessmentV1 } from '../application/teachers/second-assessment-v1';
import {
  markHistorySchemaV1,
  secondAssessmentSchemaV1,
  teachersPanelChangeSchemaV1,
  teachersPanelYearSchemaV1,
} from '../application/teachers/teachers-panel-request-v1';
import {
  changeTeachersPanelV1,
  openTeachersPanelV1,
  TeachersPanelRefusalV1,
} from '../application/teachers/teachers-panel-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresWritePortV1,
} from '../persistence/postgres/postgres-database-v1';
import type { GradebookAfterCommitV1 } from './live-after-commit-v1';

const answer = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });

/** The Painel dos Professores: only of the administrator. */
export async function handleTeachersPanelRequestV1(
  request: Request,
  env: RuntimeEnv,
  afterCommit?: GradebookAfterCommitV1,
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== TEACHERS_PANEL_PATH_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'GET' && request.method !== 'POST')
    throw new HttpError(405, 'Method not allowed');
  if (request.method === 'POST') enforceWriteOrigin(request, env);
  try {
    const session = await requireAuth(request, env);
    authorizeGradebookRuntimeV1(session);
    const year = teachersPanelYearSchemaV1.safeParse(url.searchParams.get('ano'));
    if (!year.success) return answer({ state: 'invalid-request' }, 400);
    const database = requireTransactionDatabaseV1(
      env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
    );
    if (request.method === 'GET' && url.searchParams.has('historico')) {
      const [classId, subject, before] = ['turma', 'materia', 'antes'].map((name) =>
        url.searchParams.get(name),
      );
      const asked = markHistorySchemaV1.safeParse({ classId, subject, before });
      if (!asked.success) return answer({ state: 'invalid-request' }, 400);
      return answer(
        await database.transaction((tx) => readMarkHistoryV1(tx, year.data, asked.data)),
      );
    }
    if (request.method === 'GET' && url.searchParams.has('segunda')) {
      const term = secondAssessmentSchemaV1.safeParse(url.searchParams.get('segunda'));
      if (!term.success) return answer({ state: 'invalid-request' }, 400);
      return answer(
        await database.transaction((tx) => readSecondAssessmentV1(tx, year.data, term.data)),
      );
    }
    if (request.method === 'GET')
      return answer(await openTeachersPanelV1(database, year.data, await teachersGroupV1(env)));
    // The second assessment of the whole school comes at once; anything else is a line.
    const change = teachersPanelChangeSchemaV1.safeParse(await readBoundedJson(request, 1_500_000));
    if (!change.success) return answer({ state: 'invalid-request' }, 400);
    const panel = await changeTeachersPanelV1(database, year.data, change.data, session);
    // Only these reach the other screens of the gradebook.
    if (change.data.operation === 'source' || change.data.operation === 'second-assessment')
      afterCommit?.(session);
    return answer(panel);
  } catch (cause) {
    const status =
      cause instanceof TeachersPanelRefusalV1 ? cause.status : requestErrorStatusV1(cause, 503);
    return answer({ state: 'refused' }, status);
  }
}
