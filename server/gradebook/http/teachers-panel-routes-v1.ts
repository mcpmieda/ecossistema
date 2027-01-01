import { TEACHERS_PANEL_PATH_V1, type TeachersPanelV1 } from '../../../shared/teachers/panel-v1';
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
import { readyAloudV1, robotVoiceSchemaV1, sampleAloudV1 } from '../application/teachers/aloud-v1';
import { askedIdSchemaV1, askedOfSchemaV1, readAskedV1 } from '../application/teachers/asked-v1';
import { readImproveV1 } from '../application/teachers/improve-v1';
import { readMarkHistoryV1 } from '../application/teachers/mark-history-v1';
import { forgetAskedV1, openPaperV1 } from '../application/teachers/papers-v1';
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

/** The panel, also with whether the robot can ask Claude, and Google for a voice. */
const panelAnswer = (env: RuntimeEnv, panel: TeachersPanelV1) =>
  answer({
    ...panel,
    assistant: {
      ...panel.assistant,
      ready: Boolean(env.ANTHROPIC_API_KEY),
      sounds: Boolean(env.GOOGLE_TTS_API_KEY),
    },
  });

type DatabaseV1 = ReturnType<typeof requireTransactionDatabaseV1>;
/** What is read of the robot: what a teacher asked of it, what to make better in it, a file sent to it or how a voice
 * sounds; null when none is asked for. */
async function readOfRobotV1(
  env: RuntimeEnv,
  database: DatabaseV1,
  year: number,
  asked: URLSearchParams,
): Promise<Response | null> {
  if (asked.has('pedidos')) {
    const [oid, before, by] = ['pedidos', 'antes', 'quem'].map((name) => asked.get(name));
    const of = askedOfSchemaV1.safeParse({ oid, before, by });
    if (!of.success) return answer({ state: 'invalid-request' }, 400);
    return answer(await database.transaction((tx) => readAskedV1(tx, of.data)));
  }
  if (asked.has('melhorar'))
    return answer(await database.transaction((tx) => readImproveV1(tx, year)));
  if (asked.has('arquivo')) {
    const id = askedIdSchemaV1.safeParse(asked.get('arquivo'));
    if (!id.success) return answer({ state: 'invalid-request' }, 400);
    return openPaperV1(env, database, id.data);
  }
  if (asked.has('ouvir')) {
    const voice = robotVoiceSchemaV1.safeParse({
      speaker: asked.get('ouvir'),
      pace: Number(asked.get('ritmo')),
      brief: asked.has('curta'),
    });
    if (!voice.success) return answer({ state: 'invalid-request' }, 400);
    return answer(await sampleAloudV1(database, env.GOOGLE_TTS_API_KEY, voice.data));
  }
  return null;
}
/** What is read of a year: the history of the grades, the second assessment of a trimester, something of the robot or,
 * when none is asked for, the panel itself. */
async function readOfV1(
  env: RuntimeEnv,
  database: DatabaseV1,
  year: number,
  asked: URLSearchParams,
): Promise<Response> {
  if (asked.has('historico')) {
    const [classId, subject, teacher, before] = ['turma', 'materia', 'professor', 'antes'].map(
      (name) => asked.get(name),
    );
    const history = markHistorySchemaV1.safeParse({ classId, subject, teacher, before });
    if (!history.success) return answer({ state: 'invalid-request' }, 400);
    return answer(await database.transaction((tx) => readMarkHistoryV1(tx, year, history.data)));
  }
  if (asked.has('segunda')) {
    const term = secondAssessmentSchemaV1.safeParse(asked.get('segunda'));
    if (!term.success) return answer({ state: 'invalid-request' }, 400);
    return answer(await database.transaction((tx) => readSecondAssessmentV1(tx, year, term.data)));
  }
  const ofRobot = await readOfRobotV1(env, database, year, asked);
  if (ofRobot) return ofRobot;
  // Also while nobody asks the robot for anything, as in the holidays, what is old goes.
  const [group] = await Promise.all([teachersGroupV1(env), forgetAskedV1(env, database)]);
  return panelAnswer(env, await openTeachersPanelV1(database, year, group));
}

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
    if (request.method === 'GET') return await readOfV1(env, database, year.data, url.searchParams);
    // What the robot says the most is made, some at a time: nothing of the school changes.
    if (url.searchParams.has('frases'))
      return answer(await readyAloudV1(database, env.GOOGLE_TTS_API_KEY));
    // The second assessment of the whole school comes at once; anything else is a line.
    const change = teachersPanelChangeSchemaV1.safeParse(await readBoundedJson(request, 1_500_000));
    if (!change.success) return answer({ state: 'invalid-request' }, 400);
    const panel = await changeTeachersPanelV1(database, year.data, change.data, session);
    // Only these reach the other screens of the gradebook.
    if (change.data.operation === 'source' || change.data.operation === 'second-assessment')
      afterCommit?.(session);
    return panelAnswer(env, panel);
  } catch (cause) {
    const status =
      cause instanceof TeachersPanelRefusalV1 ? cause.status : requestErrorStatusV1(cause, 503);
    return answer({ state: 'refused' }, status);
  }
}
