import type { z } from 'zod';
import {
  CLOUD_EDIT_BYTES_V1,
  CLOUD_MINE_V1,
  CLOUD_PART_BYTES_V1,
  CLOUD_PDF_BYTES_V1,
  TEACHERS_CLOUD_FILE_PATH_V1,
  TEACHERS_CLOUD_PANEL_PATH_V1,
  TEACHERS_CLOUD_PATH_V1,
  type CloudAnswerV1,
  type CloudClosedV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { graphFailureLogV1 } from '../../graph/client';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedBytes,
  readBoundedJson,
} from '../../http/security';
import {
  changeCloudV1,
  uploadPartV1,
  uploadV1,
  writeOverV1,
} from '../application/teachers/cloud/cloud-changes-v1';
import {
  CLOUD_VIEWS_V1,
  openFileV1,
  type CloudViewV1,
} from '../application/teachers/cloud/cloud-files-v1';
import { showLightV1 } from '../application/teachers/cloud/cloud-light-v1';
import {
  changeCloudPanelV1,
  openCloudPanelV1,
  pickFolderV1,
} from '../application/teachers/cloud/cloud-panel-v1';
import {
  askCloudRobotV1,
  cloudAskSchemaV1,
  cloudReviewSchemaV1,
  reviewFileV1,
} from '../application/teachers/cloud/cloud-robot-v1';
import {
  cloudClashSchemaV1,
  cloudIdSchemaV1,
  cloudPanelChangeSchemaV1,
  cloudRequestSchemaV1,
  cloudSearchSchemaV1,
  cloudTrailSchemaV1,
  cloudVersionSchemaV1,
} from '../application/teachers/cloud/cloud-request-v1';
import {
  picturesV1,
  readBinV1,
  readFolderV1,
  readSharedV1,
  openVersionV1,
  readVersionsV1,
  readWholeV1,
  searchV1,
} from '../application/teachers/cloud/cloud-v1';
import { enterCloudV1, type CloudEntryV1 } from '../application/teachers/cloud/folders-v1';
import { CloudRefusedV1 } from '../application/teachers/cloud/trail-v1';
import { TeachersPortalClosedV1 } from '../application/teachers/portal-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresWritePortV1,
} from '../persistence/postgres/postgres-database-v1';
import { personOf } from './teachers-portal-routes-v1';

const answer = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });
const databaseOf = (env: RuntimeEnv) =>
  requireTransactionDatabaseV1(env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1);
function formOf<Form extends z.ZodType>(form: Form, value: unknown): z.output<Form> {
  const parsed = form.safeParse(value);
  if (!parsed.success) throw new HttpError(400, 'Invalid request');
  return parsed.data;
}
/** The way down in an address: where it begins (`em`) and the ids (`trilha`), one after the other. */
const trailOf = (asked: URLSearchParams): CloudTrailV1 =>
  formOf(cloudTrailSchemaV1, {
    from: asked.get('em') ?? CLOUD_MINE_V1,
    ids: asked.get('trilha')?.split('/').filter(Boolean) ?? [],
  });

/** A folder or, when asked for, the bin, what was sent, how much there is in all of a folder, the versions of a file or
 * small pictures. */
async function readV1(entry: CloudEntryV1, asked: URLSearchParams): Promise<unknown> {
  if (asked.has('lixeira')) return readBinV1(entry);
  if (asked.has('enviados')) return readSharedV1(entry);
  const trail = trailOf(asked);
  if (asked.has('inteira')) return readWholeV1(entry, trail);
  if (asked.has('versoes')) return readVersionsV1(entry, trail);
  const pictures = asked.get('imagens');
  if (pictures !== null) {
    const files = pictures.split(',');
    if (files.length > PICTURES) throw new HttpError(400, 'Invalid request');
    return picturesV1(
      entry,
      trail,
      files.map((id) => formOf(cloudIdSchemaV1, id)),
    );
  }
  return readFolderV1(entry, trail);
}
/** As many pictures as come together. */
const PICTURES = 18;
/** Of a search, with how far it went, and of a request of the robot, with what is in a file. */
const LONG_BYTES = 512 * 1024;

const bytesOf = async (request: Request, maxBytes: number) =>
  new Uint8Array(
    await readBoundedBytes(request, {
      maxBytes,
      allowedContentTypes: ['application/octet-stream'],
      allowEmpty: true,
    }),
  );
/** A whole file, one of the parts of a larger one or what goes over a file that is already there. */
async function takeV1(
  request: Request,
  entry: CloudEntryV1,
  asked: URLSearchParams,
): Promise<CloudAnswerV1> {
  const version = asked.get('versao');
  const bytes = await bytesOf(
    request,
    version === null ? CLOUD_PART_BYTES_V1 : CLOUD_EDIT_BYTES_V1,
  );
  const pass = request.headers.get(PASS_HEADER);
  if (pass) {
    const from = Number(asked.get('de'));
    if (!Number.isSafeInteger(from) || from < 0) throw new HttpError(400, 'Invalid request');
    return uploadPartV1(entry, { pass, from }, bytes);
  }
  const isRobot = asked.has('robo');
  const trail = trailOf(asked);
  if (version !== null) return writeOverV1(entry, { at: trail, version }, bytes, isRobot);
  const clash = formOf(cloudClashSchemaV1, asked.get('repetido') ?? 'fail');
  return uploadV1(entry, { into: trail, name: asked.get('nome') ?? '', clash }, bytes, isRobot);
}
/** Where the parts of a large file go, as the school sealed it. */
const PASS_HEADER = 'x-nuvem-envio';

function failureOfV1(cause: unknown): Response {
  if (cause instanceof TeachersPortalClosedV1)
    return answer({ state: 'closed', testWeeks: cause.testWeeks }, cause.status);
  if (cause instanceof CloudRefusedV1)
    return answer({ state: 'refused', reason: cause.reason } satisfies CloudAnswerV1, 409);
  const status = requestErrorStatusV1(cause, 503);
  // Never whose the file is, nor what it is called.
  if (status >= 500)
    console.error(
      JSON.stringify({
        event: 'teachers_cloud_failed',
        error: cause instanceof Error ? cause.name : 'unknown',
        ...graphFailureLogV1(cause),
      }),
    );
  return answer({ state: 'refused', reason: 'away' } satisfies CloudAnswerV1, status);
}

async function serveCloudV1(request: Request, env: RuntimeEnv, url: URL): Promise<Response> {
  const asked = url.searchParams;
  const person = personOf(await requireAuth(request, env), asked);
  const entry: CloudEntryV1 | CloudClosedV1 = await enterCloudV1(env, databaseOf(env), person);
  if ('state' in entry) return answer(entry, request.method === 'GET' ? 200 : 409);
  if (url.pathname === TEACHERS_CLOUD_FILE_PATH_V1) {
    if (request.method === 'PUT' && asked.get('como') === 'leve')
      return showLightV1(entry, trailOf(asked), await bytesOf(request, CLOUD_PDF_BYTES_V1));
    if (request.method === 'PUT') return answer(await takeV1(request, entry, asked));
    const version = asked.get('versao');
    if (version !== null)
      return openVersionV1(entry, trailOf(asked), formOf(cloudVersionSchemaV1, version));
    const how = CLOUD_VIEWS_V1.find((one) => one === asked.get('como')) ?? ('file' as CloudViewV1);
    return openFileV1(entry, trailOf(asked), how, request.headers.get('Range'));
  }
  if (request.method === 'GET') return answer(await readV1(entry, asked));
  if (asked.has('procura')) {
    const search = formOf(cloudSearchSchemaV1, await readBoundedJson(request, LONG_BYTES));
    return answer(await searchV1(entry, search));
  }
  if (asked.has('robo')) {
    const wanted = formOf(cloudAskSchemaV1, await readBoundedJson(request, LONG_BYTES));
    return answer(await askCloudRobotV1(entry, wanted));
  }
  if (asked.has('revisa')) {
    const file = formOf(cloudReviewSchemaV1, await readBoundedJson(request, LONG_BYTES));
    return answer(await reviewFileV1(entry, file));
  }
  const change = formOf(cloudRequestSchemaV1, await readBoundedJson(request, 65_536));
  return answer(await changeCloudV1(entry, change));
}

/** The teachers' own folders of the OneDrive, in their portal. */
export async function handleTeachersCloudRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== TEACHERS_CLOUD_PATH_V1 && url.pathname !== TEACHERS_CLOUD_FILE_PATH_V1)
    return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'GET') enforceWriteOrigin(request, env);
  try {
    return await serveCloudV1(request, env, url);
  } catch (cause) {
    return failureOfV1(cause);
  }
}

/** Painel dos Professores › OneDrive, in the Centro. */
export async function handleTeachersCloudPanelRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== TEACHERS_CLOUD_PANEL_PATH_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'GET') enforceWriteOrigin(request, env);
  try {
    const session = await requireAuth(request, env);
    authorizeGradebookRuntimeV1(session);
    const database = databaseOf(env);
    if (request.method === 'GET') {
      const inside = url.searchParams.get('pastas');
      if (inside !== null)
        return answer(await pickFolderV1(env, inside ? formOf(cloudIdSchemaV1, inside) : null));
      return answer(await openCloudPanelV1(env, database));
    }
    const change = formOf(cloudPanelChangeSchemaV1, await readBoundedJson(request));
    const actor = { oid: session.oid, name: session.name };
    return answer(await changeCloudPanelV1(env, database, change, actor));
  } catch (cause) {
    return failureOfV1(cause);
  }
}
