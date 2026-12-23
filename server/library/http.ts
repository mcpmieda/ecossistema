import { z } from 'zod';
import {
  codeFromScan,
  copiesInput,
  inventoryInput,
  lendInput,
  nameInput,
  person,
  returnInput,
  STATUSES,
  titleInput,
} from '../../shared/library/library';
import { capabilitiesForSession, requireCapability } from '../auth/capabilities';
import { AuthorizationError } from '../auth/roles';
import { AuthenticationError, requireAuth } from '../auth/session';
import type { RuntimeEnv } from '../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedBytes,
  readBoundedJson,
  SECURITY_HEADERS,
} from '../http/security';
import * as catalog from './catalog';
import * as circulation from './circulation';
import { one, Refusal, withDb, type Db } from './db';
import * as people from './people';
import * as photos from './photos';
import { overview, report } from './reports';

type Context = {
  db: Db;
  env: RuntimeEnv;
  actor: string;
  url: URL;
  request: Request;
  params: string[];
  /** The request's JSON, checked against the schema. */
  body: <T extends z.ZodType>(schema: T) => Promise<z.output<T>>;
};
type Handler = (context: Context) => Promise<unknown>;

const ids = z.object({ titleIds: z.array(z.number().int().positive()).min(1).max(1000) }).strict();
const idParam = (context: Context, index = 0) => {
  const value = Number(context.params[index]);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Refusal(404, 'Não encontrado.');
  return value;
};
const query = (context: Context, name: string) => context.url.searchParams.get(name) ?? '';
const numberQuery = (context: Context, name: string) => Number(query(context, name)) || undefined;
const listName = (context: Context) => {
  const name = context.params[0] as catalog.ListName;
  if (!['places', 'subjects'].includes(name)) throw new Refusal(404, 'Não encontrado.');
  return name;
};

/** Who borrows: a student of any year, with a class or not, or a member of the PROFESSORES group. */
async function borrower(context: Context, ref: z.output<typeof person>) {
  if (ref.type === 'student') {
    // A lasting identity alone is not enough: some year must have the student.
    const known = await one(
      context.db,
      'SELECT 1 FROM gradebook.aluno WHERE student_uid = $1::uuid LIMIT 1',
      [ref.id],
    );
    if (!known) throw new Refusal(404, 'Aluno não encontrado.');
    return { studentUid: ref.id, teacherOid: null, teacherName: null };
  }
  const teacher = (await people.teachers(context.env))?.find((item) => item.id === ref.id);
  return { studentUid: null, teacherOid: ref.id, teacherName: teacher?.name ?? null };
}

const ROUTES: [string, RegExp, Handler][] = [
  ['GET', /^overview$/u, (c) => overview(c.db, c.env)],
  [
    'GET',
    /^search$/u,
    async (c) => {
      const code = codeFromScan(query(c, 'q'));
      return {
        titles: query(c, 'q').trim()
          ? (await catalog.listTitles(c.db, { q: query(c, 'q') })).slice(0, 20)
          : [],
        people: await people.searchPeople(c.db, c.env, query(c, 'q')),
        copy: code ? ((await catalog.copyRows(c.db, 'c.code = $1', [code]))[0] ?? null) : null,
      };
    },
  ],
  [
    'GET',
    /^titles$/u,
    (c) =>
      catalog.listTitles(c.db, {
        kind: query(c, 'kind') === 'did' ? 'did' : 'lit',
        q: query(c, 'q').trim() || undefined,
        place: numberQuery(c, 'place'),
        status: (STATUSES as readonly string[]).includes(query(c, 'status'))
          ? query(c, 'status')
          : undefined,
      }),
  ],
  ['GET', /^titles\/(\d+)$/u, (c) => catalog.getTitle(c.db, idParam(c))],
  [
    'POST',
    /^titles$/u,
    async (c) => ({ id: await catalog.createTitle(c.db, await c.body(titleInput)) }),
  ],
  [
    'PUT',
    /^titles\/(\d+)$/u,
    async (c) => catalog.updateTitle(c.db, idParam(c), await c.body(titleInput)),
  ],
  [
    'POST',
    /^titles\/(\d+)\/copies$/u,
    async (c) =>
      catalog.setCopyTotal(
        c.db,
        idParam(c),
        (await c.body(z.object({ total: z.number().int().min(1).max(1000) }).strict())).total,
      ),
  ],
  [
    'POST',
    /^titles\/delete$/u,
    async (c) =>
      photos.removeFiles(c.env, await catalog.deleteTitles(c.db, (await c.body(ids)).titleIds)),
  ],
  [
    'PATCH',
    /^titles$/u,
    async (c) =>
      catalog.updateTitles(
        c.db,
        await c.body(ids.extend({ placeId: z.number().int().positive().nullable() })),
      ),
  ],
  [
    'POST',
    /^labels$/u,
    async (c) => ({
      copies: await catalog.labelCopies(
        c.db,
        await c.body(
          z
            .object({
              titleIds: z.array(z.number().int().positive()).max(1000).optional(),
              copyIds: z.array(z.number().int().positive()).max(5000).optional(),
            })
            .strict(),
        ),
      ),
    }),
  ],
  [
    'POST',
    /^copies\/labels$/u,
    async (c) =>
      catalog.setLabelPrinted(
        c.db,
        await c.body(
          z
            .object({
              copyIds: z.array(z.number().int().positive()).min(1).max(5000),
              printed: z.boolean(),
            })
            .strict(),
        ),
      ),
  ],
  ['GET', /^copies\/([A-Za-z0-9-]{1,20})$/u, (c) => catalog.copyDetail(c.db, c.params[0]!)],
  ['PATCH', /^copies$/u, async (c) => catalog.updateCopies(c.db, await c.body(copiesInput))],
  [
    'POST',
    /^copies\/delete$/u,
    async (c) =>
      photos.removeFiles(
        c.env,
        await catalog.deleteCopies(
          c.db,
          (
            await c.body(
              z.object({ copyIds: z.array(z.number().int().positive()).min(1).max(1000) }).strict(),
            )
          ).copyIds,
        ),
      ),
  ],
  [
    'POST',
    /^copies\/status$/u,
    async (c) => ({
      changed: await circulation.setStatus(
        c.db,
        await c.body(
          z
            .object({
              copyIds: z.array(z.number().int().positive()).min(1).max(1000),
              status: z.enum(['perdido', 'sumiu', 'found']),
            })
            .strict(),
        ),
        c.actor,
      ),
    }),
  ],
  ['GET', /^inventory$/u, (c) => catalog.inventoryCopies(c.db, numberQuery(c, 'place') ?? null)],
  [
    'POST',
    /^inventory$/u,
    async (c) => circulation.applyInventory(c.db, await c.body(inventoryInput)),
  ],
  [
    'POST',
    /^lend$/u,
    async (c) => {
      const input = await c.body(lendInput);
      return circulation.lend(c.db, input, await borrower(c, input.person), c.actor);
    },
  ],
  [
    'POST',
    /^return$/u,
    async (c) => circulation.giveBack(c.db, await c.body(returnInput), c.actor),
  ],
  [
    'POST',
    /^loans\/(\d+)\/renew$/u,
    async (c) =>
      circulation.renew(
        c.db,
        idParam(c),
        (await c.body(z.object({ dueOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u) }).strict()))
          .dueOn,
      ),
  ],
  ['DELETE', /^loans\/(\d+)$/u, (c) => circulation.deleteLoan(c.db, idParam(c))],
  ['GET', /^people$/u, (c) => people.searchPeople(c.db, c.env, query(c, 'q'))],
  [
    'GET',
    /^people\/(student|teacher)\/([0-9a-f-]{36})$/u,
    (c) => people.readerDetail(c.db, c.env, person.parse({ type: c.params[0], id: c.params[1] })),
  ],
  ['GET', /^classes$/u, (c) => people.classes(c.db)],
  ['GET', /^classes\/(\d+)$/u, (c) => people.classDetail(c.db, idParam(c))],
  ['GET', /^lists$/u, (c) => catalog.lists(c.db)],
  [
    'POST',
    /^lists\/grades$/u,
    async (c) =>
      catalog.addGrade(
        c.db,
        (await c.body(z.object({ number: z.number().int().min(1).max(12) }).strict())).number,
      ),
  ],
  ['DELETE', /^lists\/grades\/(\d+)$/u, (c) => catalog.deleteGrade(c.db, idParam(c))],
  [
    'POST',
    /^lists\/(places|subjects)$/u,
    async (c) => catalog.saveListItem(c.db, listName(c), null, await c.body(nameInput)),
  ],
  [
    'PUT',
    /^lists\/(places|subjects)\/(\d+)$/u,
    async (c) => catalog.saveListItem(c.db, listName(c), idParam(c, 1), await c.body(nameInput)),
  ],
  [
    'DELETE',
    /^lists\/(places|subjects)\/(\d+)$/u,
    (c) => catalog.deleteListItem(c.db, listName(c), idParam(c, 1)),
  ],
  [
    'POST',
    /^photos$/u,
    async (c) => ({
      id: await photos.addPhoto(c.db, c.env, {
        titleId: numberQuery(c, 'title') ?? 0,
        copyId: numberQuery(c, 'copy') ?? null,
        loanId: numberQuery(c, 'loan') ?? null,
        cover: query(c, 'cover') === '1',
        bytes: await readBoundedBytes(c.request, {
          maxBytes: photos.PHOTO_MAX_BYTES,
          allowedContentTypes: ['image/webp'],
        }),
      }),
    }),
  ],
  ['GET', /^photos\/(\d+)$/u, (c) => photos.photoResponse(c.db, c.env, idParam(c))],
  ['PUT', /^photos\/(\d+)\/cover$/u, (c) => photos.setCover(c.db, idParam(c))],
  ['DELETE', /^photos\/(\d+)$/u, (c) => photos.deletePhoto(c.db, c.env, idParam(c))],
  ['GET', /^isbn\/([0-9X]{10,13})$/u, (c) => photos.isbnLookup(c.params[0]!)],
  [
    'GET',
    /^cover$/u,
    async (c) => {
      const isbn = query(c, 'isbn').toUpperCase();
      if (!/^(\d{9}[\dX]|\d{13})$/u.test(isbn)) throw new Refusal(400, 'ISBN inválido.');
      const cover = await photos.findCover(isbn);
      if (!cover) throw new Refusal(404, 'Capa não encontrada. Tire uma foto da capa.');
      return { cover };
    },
  ],
  [
    'GET',
    /^reports\/([a-z-]+)$/u,
    (c) =>
      report(c.db, c.params[0]!, query(c, 'from') || '1900-01-01', query(c, 'to') || '2999-12-31'),
  ],
];

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value ?? { ok: true }), {
    status,
    headers: {
      ...SECURITY_HEADERS,
      ...NO_STORE_HEADERS_V1,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });

/**
 * /api/library/*: the Biblioteca's API. Every route needs a signed-in person with the Biblioteca
 * area (the administrator has every area); writes also need the Centro's own origin.
 */
export async function serveLibrary(request: Request, env: RuntimeEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/library\//u, '');
  try {
    enforceOfficialOrigin(request, env);
    const route = ROUTES.find(
      ([method, pattern]) => method === request.method && pattern.test(path),
    );
    if (!route) throw new Refusal(404, 'Não encontrado.');
    const session = await requireAuth(request, env);
    requireCapability(capabilitiesForSession(session), 'area.biblioteca');
    if (request.method !== 'GET') enforceWriteOrigin(request, env);
    const [, pattern, handler] = route;
    const result = await withDb(env, (db) =>
      handler({
        db,
        env,
        actor: session.name.toUpperCase().slice(0, 200),
        url,
        request,
        params: pattern.exec(path)!.slice(1),
        body: async (schema) => {
          const parsed = schema.safeParse(await readBoundedJson(request, 256 * 1024));
          if (!parsed.success) throw new Refusal(400, 'Dados inválidos. Confira o formulário.');
          return parsed.data;
        },
      }),
    );
    return result instanceof Response ? result : json(result);
  } catch (error) {
    if (error instanceof Refusal)
      return json({ message: error.message, ...error.extra }, error.status);
    if (error instanceof AuthenticationError) return json({ message: 'Entre de novo.' }, 401);
    if (error instanceof AuthorizationError)
      return json({ message: 'Sem acesso à Biblioteca.' }, 403);
    if (error instanceof HttpError && error.status < 500)
      return json({ message: error.message }, error.status);
    console.error(
      JSON.stringify({
        event: 'library_request_failed',
        path: path.replaceAll(/\d+/gu, ':n').slice(0, 80),
        error: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
      }),
    );
    return json({ message: 'A Biblioteca não respondeu. Tente de novo em instantes.' }, 503);
  }
}
