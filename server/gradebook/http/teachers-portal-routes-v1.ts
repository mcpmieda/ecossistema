import type { z } from 'zod';
import { ALOUD_PATH_V1 } from '../../../shared/teachers/robot-voice-v1';
import { SPOKEN_PATH_V1 } from '../../../shared/teachers/assistant-v1';
import type { GrowingV1 } from '../../../shared/teachers/grows-v1';
import { FIGURES_PATH_V1 } from '../../../shared/teachers/figures-v1';
import { PAPER_BYTES_V1, PAPER_PATH_V1 } from '../../../shared/teachers/paper-v1';
import {
  TEACHER_PHOTO_PATH_V1,
  TEACHERS_PORTAL_PATH_V1,
  type TeachersPortalAnswerV1,
} from '../../../shared/teachers/portal-v1';
import { AuthorizationError } from '../../auth/roles';
import { requireAuth, type Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { asksTestYearV1 } from '../../platform/test-year-v1';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedBytes,
  readBoundedJson,
} from '../../http/security';
import { readAbsencesV1, readYearAbsencesV1 } from '../application/teachers/absences-v1';
import { aloudSchemaV1, sayAloudV1 } from '../application/teachers/aloud-v1';
import {
  afterSchemaV1,
  askedSchemaV1,
  keepAfterV1,
  keepAskedV1,
} from '../application/teachers/asked-v1';
import {
  ASKED_MOST_V1,
  askAssistantV1,
  assistantRequestSchemaV1,
  assistantStepSchemaV1,
  STEP_MOST_V1,
  stepAssistantV1,
  type TellGrowsV1,
} from '../application/teachers/assistant-v1';
import { readClassHistoryV1 } from '../application/teachers/class-history-v1';
import { DRAW_MOST_V1, drawAskSchemaV1, drawV1 } from '../application/teachers/drawing-v1';
import { figureV1, figureWordsSchemaV1, findFiguresV1 } from '../application/teachers/figures-v1';
import {
  paperPhotoSchemaV1,
  PHOTO_MOST_V1,
  readPhotoV1,
} from '../application/teachers/paper-photo-v1';
import { forgetAskedV1, keepPaperV1 } from '../application/teachers/papers-v1';
import { changeTeachersPortalV1 } from '../application/teachers/portal-changes-v1';
import {
  portalIdSchemaV1,
  teacherAccountSchemaV1,
  teachersPortalChangeSchemaV1,
} from '../application/teachers/portal-request-v1';
import {
  readTeachersPortalV1,
  TeachersPortalClosedV1,
  type PortalPersonV1,
} from '../application/teachers/portal-v1';
import { RefusedV1 } from '../application/teachers/portal-scope-v1';
import { readFinalsV1, readRecoveriesV1 } from '../application/teachers/recoveries-v1';
import {
  LESSON_MOST_V1,
  lessonAskSchemaV1,
  writeLessonV1,
  type LaterV1,
} from '../application/teachers/lesson-sheet-v1';
import { teacherPhotoV1 } from '../application/teachers/teacher-photo-v1';
import {
  SPOKEN_MOST_V1,
  spokenSchemaV1,
  writeDownV1,
  type EarV1,
} from '../application/teachers/voice-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresWritePortV1,
} from '../persistence/postgres/postgres-database-v1';

/** A picture, or that there is none, by who may see it: the panel shows two dozen of them. */
const KEPT_A_DAY = { 'Cache-Control': 'private, max-age=86400' };
const answer = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });

/** What is read of one class, and of all of them, by its name in the address. */
const OF_A_CLASS_V1 = {
  recuperacao: readRecoveriesV1,
  historico: readClassHistoryV1,
  'faltas-do-ano': readYearAbsencesV1,
};
const OF_ALL_V1 = { faltas: readAbsencesV1, finais: readFinalsV1 };

/** A teacher or, in the place of the one asked for (`professor`), an administrator, in the year asked for
 * (`ano`) or in the one the portal opens on. */
export function personOf({ oid, name, roles }: Session, asked: URLSearchParams): PortalPersonV1 {
  const admin = roles.includes('ADMINISTRADOR');
  if (!admin && !roles.includes('PROFESSOR')) throw new AuthorizationError();
  const person = { oid, name, admin, year: Number(asked.get('ano')) };
  const teacher = asked.get('professor');
  if (teacher === null || teacher === oid) return person;
  if (!admin) throw new AuthorizationError();
  const as = teacherAccountSchemaV1.safeParse(teacher);
  if (!as.success) throw new HttpError(400, 'Invalid request');
  return { ...person, as: as.data };
}

type DatabaseV1 = ReturnType<typeof requireTransactionDatabaseV1>;
async function photoAnswerV1(
  env: RuntimeEnv,
  database: DatabaseV1,
  person: PortalPersonV1,
): Promise<Response> {
  const photo = await teacherPhotoV1(env, database, person.as ?? person.oid);
  if (!photo) return new Response(null, { status: 404, headers: KEPT_A_DAY });
  return new Response(Buffer.from(photo.base64, 'base64'), {
    headers: { ...KEPT_A_DAY, 'Content-Type': photo.type },
  });
}
/** What the internet has of something or, with the pass of one that was found, the picture itself, as it came or smaller:
 * nothing in the page runs it, whatever it is. */
async function figuresOfV1(
  request: Request,
  env: RuntimeEnv,
  person: PortalPersonV1,
): Promise<Response> {
  if (request.method === 'POST') {
    const words = await sentV1(request, figureWordsSchemaV1, 1024);
    return answer(await findFiguresV1(databaseOf(env), env, person, words));
  }
  const { searchParams: asked } = new URL(request.url);
  const isSmall = asked.get('como') === 'pequena';
  const figure = await figureV1(env.SESSION_SECRET, person, asked.get('passe') ?? '', isSmall);
  if (!figure) return new Response(null, { status: 404, headers: NO_STORE_HEADERS_V1 });
  return new Response(figure.bytes, {
    headers: {
      'Cache-Control': 'private, max-age=3600',
      'Content-Type': figure.type,
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
/** What Claude writes, or draws, for the sheet of a lesson, and the figures of it; null when it is another thing. */
async function lessonOfV1(
  request: Request,
  env: RuntimeEnv,
  person: PortalPersonV1,
  later: LaterV1<RuntimeEnv>,
): Promise<Response | null> {
  const { pathname, searchParams } = new URL(request.url);
  if (pathname === FIGURES_PATH_V1) return figuresOfV1(request, env, person);
  if (pathname !== TEACHERS_PORTAL_PATH_V1 || request.method !== 'POST') return null;
  const key = env.ANTHROPIC_API_KEY;
  if (searchParams.has('desenho')) {
    const asked = await sentV1(request, drawAskSchemaV1, DRAW_MOST_V1);
    return answer(await drawV1(databaseOf(env), key, person, asked));
  }
  if (!searchParams.has('folha')) return null;
  const asked = await sentV1(request, lessonAskSchemaV1, LESSON_MOST_V1);
  const sheet = await writeLessonV1(databaseOf(env), key, person, asked, (work) =>
    later((open) => work(databaseOf(open))),
  );
  return new Response(sheet, {
    headers: { ...NO_STORE_HEADERS_V1, 'Content-Type': 'application/x-ndjson; charset=utf-8' },
  });
}
/** Something of one class or of all of them or, when neither is asked for, the portal. */
async function readOfV1(
  database: DatabaseV1,
  person: PortalPersonV1,
  asked: URLSearchParams,
  { BRAVE_SEARCH_API_KEY: key }: RuntimeEnv,
): Promise<unknown> {
  for (const [name, readOf] of Object.entries(OF_A_CLASS_V1)) {
    if (!asked.has(name)) continue;
    const id = portalIdSchemaV1.safeParse(asked.get(name));
    if (!id.success) throw new HttpError(400, 'Invalid request');
    return readOf(database, person, id.data);
  }
  const all = Object.entries(OF_ALL_V1).find(([name]) => asked.has(name));
  if (all) return all[1](database, person);
  return { ...(await readTeachersPortalV1(database, person)), figures: Boolean(key) };
}
/** What was sent, in the form it has to have. */
async function sentV1<Form extends z.ZodType>(
  request: Request,
  form: Form,
  most = 65_536,
): Promise<z.output<Form>> {
  const sent = form.safeParse(await readBoundedJson(request, most));
  if (!sent.success) throw new HttpError(400, 'Invalid request');
  return sent.data;
}
/** A paper and what came of it, in one form. */
async function paperOfV1(request: Request) {
  const type = 'multipart/form-data';
  const body = await readBoundedBytes(request, {
    maxBytes: PAPER_BYTES_V1 + 65_536,
    allowedContentTypes: [type],
  });
  try {
    const headers = { 'Content-Type': request.headers.get('Content-Type') ?? type };
    const form = await new Response(new Uint8Array(body), { headers }).formData();
    const paper = form.get('arquivo') as Blob;
    return {
      asked: askedSchemaV1.parse(JSON.parse(form.get('pedido') as string)),
      bytes: new Uint8Array(await paper.arrayBuffer()),
    };
  } catch {
    throw new HttpError(400, 'Invalid request');
  }
}
/** Keeps what came of a request of the robot, for the school to train it with, and the paper it was about; or, with the
 * number it was kept by, what the teacher did after it. */
async function keepOfV1(
  request: Request,
  env: RuntimeEnv,
  database: DatabaseV1,
  person: PortalPersonV1,
): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  if (searchParams.has('depois')) {
    await keepAfterV1(database, person, await sentV1(request, afterSchemaV1));
    return answer({ state: 'kept' });
  }
  let id: string | null = null;
  if (pathname === PAPER_PATH_V1) {
    const { asked, bytes } = await paperOfV1(request);
    await keepPaperV1(env, database, person, asked, bytes);
  } else id = await keepAskedV1(database, person, await sentV1(request, askedSchemaV1));
  await forgetAskedV1(env, database);
  return answer({ state: 'kept', id });
}
function failureOfV1(cause: unknown): Response {
  if (cause instanceof TeachersPortalClosedV1)
    return answer({ state: 'closed', testWeeks: cause.testWeeks }, cause.status);
  if (cause instanceof RefusedV1)
    return answer({ state: 'refused', reason: cause.reason } satisfies TeachersPortalAnswerV1, 409);
  return answer({ state: 'unavailable' }, requestErrorStatusV1(cause, 503));
}

const PATHS_V1 = new Set<string>([
  TEACHERS_PORTAL_PATH_V1,
  TEACHER_PHOTO_PATH_V1,
  SPOKEN_PATH_V1,
  ALOUD_PATH_V1,
  PAPER_PATH_V1,
  FIGURES_PATH_V1,
]);
const databaseOf = (env: RuntimeEnv) =>
  requireTransactionDatabaseV1(env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1);
type WorkV1<Answer> = (open: ReturnType<typeof databaseOf>, tell?: TellGrowsV1) => Promise<Answer>;
/** An answer with what Claude writes of a page told before it, a line of JSON each. When it cannot be given there is no
 * last line, and the page knows that it did not come. */
function growingV1<Answer>(later: LaterV1<RuntimeEnv>, work: WorkV1<Answer>): Response {
  const encoder = new TextEncoder();
  let isGone = false;
  const lines = new ReadableStream<Uint8Array>({
    start(control) {
      const send = (line: GrowingV1<Answer>) => {
        if (!isGone) control.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      };
      later(async (open) => {
        try {
          send({ answer: await work(databaseOf(open), (grows) => send({ grows })) });
        } catch (cause) {
          // What failed, and nothing of the request.
          console.error('assistant-broken', (cause as Error).name);
        } finally {
          if (!isGone) control.close();
        }
      });
    },
    // The page went: what was asked is still paid, and nobody reads it.
    cancel() {
      isGone = true;
    },
  });
  return new Response(lines, {
    headers: { ...NO_STORE_HEADERS_V1, 'Content-Type': 'application/x-ndjson; charset=utf-8' },
  });
}
/** The teachers' portal: what a teacher sees and saves of their own classes. What goes on after the answer began is of
 * `later`, where the database closes with the request. */
export async function handleTeachersPortalRequestV1(
  request: Request,
  env: RuntimeEnv,
  later: LaterV1<RuntimeEnv> = (work) => void work(env),
): Promise<Response | null> {
  const url = new URL(request.url);
  if (!PATHS_V1.has(url.pathname)) return null;
  enforceOfficialOrigin(request, env);
  if (request.method === 'POST') enforceWriteOrigin(request, env);
  try {
    const person = personOf(await requireAuth(request, env), url.searchParams);
    // Asked by a page that is open: whoever gets here is still in, also with the database out of reach.
    if (url.searchParams.has('presente')) return answer({ state: 'in' });
    const lesson = await lessonOfV1(request, env, person, later);
    if (lesson) return lesson;
    const database = databaseOf(env);
    if (url.searchParams.has('registro')) return await keepOfV1(request, env, database, person);
    if (url.pathname === TEACHER_PHOTO_PATH_V1) return await photoAnswerV1(env, database, person);
    if (url.pathname === SPOKEN_PATH_V1) {
      const spoken = await sentV1(request, spokenSchemaV1, SPOKEN_MOST_V1);
      return answer(await writeDownV1(database, env.AI as EarV1 | undefined, person, spoken));
    }
    if (url.pathname === ALOUD_PATH_V1) {
      const phrase = await sentV1(request, aloudSchemaV1);
      return answer(
        await sayAloudV1(database, env.GOOGLE_TTS_API_KEY, person, phrase, env.SESSION_SECRET),
      );
    }
    if (url.pathname === PAPER_PATH_V1) {
      const photo = await sentV1(request, paperPhotoSchemaV1, PHOTO_MOST_V1);
      return answer(await readPhotoV1(database, env.ANTHROPIC_API_KEY, person, photo));
    }
    if (request.method === 'GET')
      return answer(await readOfV1(database, person, url.searchParams, env));
    // What is begun by somebody in a year only goes on there, with them.
    const of = JSON.stringify([person, asksTestYearV1(request)]);
    /** Little by little, when the page knows how to read it so. */
    const answers = async <Answer>(work: WorkV1<Answer>) =>
      url.searchParams.has('partes') ? growingV1(later, work) : answer(await work(database));
    const { ANTHROPIC_API_KEY: key, SESSION_SECRET: secret } = env;
    // A request of the robot: it changes nothing.
    if (url.searchParams.has('pedido')) {
      const asked = await sentV1(request, assistantRequestSchemaV1, ASKED_MOST_V1);
      return await answers((open, tell) =>
        askAssistantV1(open, key, person, of, asked, secret, tell),
      );
    }
    if (url.searchParams.has('passo')) {
      const step = await sentV1(request, assistantStepSchemaV1, STEP_MOST_V1);
      return await answers((open, tell) =>
        stepAssistantV1(open, key, person, of, step, secret, tell),
      );
    }
    const change = teachersPortalChangeSchemaV1.safeParse(await readBoundedJson(request, 65_536));
    if (!change.success)
      return answer({ state: 'refused', reason: 'invalid' } satisfies TeachersPortalAnswerV1, 400);
    const result = await changeTeachersPortalV1(database, person, change.data);
    return answer(result, result.state === 'refused' ? 409 : 200);
  } catch (cause) {
    return failureOfV1(cause);
  }
}
