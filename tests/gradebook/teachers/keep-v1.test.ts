// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleTeachersKeepRequestV1 } from '../../../server/gradebook/http/teachers-keep-routes-v1';
import {
  KEPT_BYTES_V1,
  KEPT_PICTURE_BYTES_V1,
  KEPT_ROOM_BYTES_V1,
  TEACHERS_KEEP_PATH_V1,
  type KeepAnswerV1,
  type KeptHeadV1,
  type KeptListV1,
  type KeptOneV1,
  type KeptPictureV1,
} from '../../../shared/teachers/keep-v1';
import { TEST_YEAR_HEADER_V1 } from '../../../shared/test-year-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const ID = (number: number) => `22222222-2222-4222-8222-00000000000${number}`;
const [HELENA, PAULO] = [ID(1), ID(2)];
type Who = Parameters<typeof adminSessionCookieV1>[0];
const IS = {
  helena: { oid: HELENA, name: 'Helena Duarte', roles: ['PROFESSOR'] },
  paulo: { oid: PAULO, name: 'Paulo Nunes', roles: ['PROFESSOR'] },
  office: {
    oid: '11111111-1111-4111-8111-111111111111',
    name: 'Secretaria Inventada',
    roles: ['ADMINISTRADOR'],
  },
} satisfies Record<string, Who>;
const BOARD = '33333333-3333-4333-8333-333333333333';
const uuid = () => crypto.randomUUID();
const headOf = (title: string, more: Partial<KeptHeadV1> = {}): KeptHeadV1 => ({
  title,
  state: 'open',
  pieces: 1,
  for: '6º ano',
  style: 'giz',
  binned: null,
  ...more,
});

let school: PGlite;
let runtime: Miniflare;
let store: R2Bucket;
beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await school.exec(`INSERT INTO gradebook.professor_conta(oid,nome,email,acesso) VALUES
    ('${HELENA}','Helena Duarte','helena@example.invalid',true),('${PAULO}','Paulo Nunes','paulo@example.invalid',true)`);
  runtime = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      // Puts many at once, which one by one from here would take a minute.
      script: `export default { async fetch(request, { ACERVO }) {
        const { prefix, all } = await request.json();
        await Promise.all(all.map((head) =>
          ACERVO.put(prefix + crypto.randomUUID(), '{}', { customMetadata: { mark: 'x', head } })));
        return new Response(null);
      } }`,
      compatibilityDate: '2026-08-24',
      r2Buckets: ['ACERVO'],
    }),
  );
  store = (await runtime.getR2Bucket('ACERVO')) as unknown as R2Bucket;
}, 90_000);
afterAll(async () => {
  await runtime.dispose();
  await school.close();
});
beforeEach(async () => {
  await school.exec('UPDATE gradebook.painel_professores SET portal_aberto=true');
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(async () => {
  vi.restoreAllMocks();
  for (let page = await store.list(); page.objects.length; page = await store.list())
    await store.delete(page.objects.map(({ key }) => key));
});

/** The same store, whose list says something else of each. */
const listedAs = (told: (one: R2Object) => object) =>
  new Proxy(store, {
    get(target, name) {
      const own = (target as never as Record<string | symbol, (...given: never[]) => unknown>)[
        name
      ]!;
      if (name !== 'list') return (...given: never[]) => own(...given);
      return async (options: R2ListOptions) => {
        const page = await target.list(options);
        return { ...page, objects: page.objects.map(told) };
      };
    },
  });
async function ask(
  who: Who,
  query: string,
  init: RequestInit = {},
  bucket: R2Bucket = store,
): Promise<Response> {
  const cookie = await adminSessionCookieV1(who);
  const request = new Request(`${testEnv.OFFICIAL_ORIGIN}${TEACHERS_KEEP_PATH_V1}?${query}`, {
    ...init,
    headers: { cookie, Origin: testEnv.OFFICIAL_ORIGIN, ...init.headers },
  });
  const env = { ...testEnv, ACERVO: bucket, GRADEBOOK_DATABASE: gradebookDatabaseV1(school) };
  return (await handleTeachersKeepRequestV1(request, env as never))!;
}
const json = async <Answer>(response: Response | Promise<Response>) =>
  (await (await response).json()) as Answer;
const put = (body: unknown, headers = {}): RequestInit => ({
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
type Save = { id?: string; over?: string; mark?: string; head?: KeptHeadV1; piece?: unknown };
const save = (
  who: Who,
  { id = BOARD, over, mark = uuid(), head = headOf('Frações'), piece = { screens: [] } }: Save,
  more = '',
  headers = {},
  bucket?: R2Bucket,
) =>
  json<KeepAnswerV1>(
    ask(
      who,
      `de=quadros&id=${id}${over ? `&marca=${over}` : ''}${more}`,
      put({ head, piece, mark }, headers),
      bucket,
    ),
  );
const list = async (who: Who, more = '', headers = {}) =>
  (await json<KeptListV1>(ask(who, `de=quadros${more}`, { headers }))).all;
const open = (who: Who, id = BOARD, more = '', headers = {}) =>
  json<KeptOneV1>(ask(who, `de=quadros&id=${id}${more}`, { headers }));
const drop = (who: Who, mark: string, id = BOARD) =>
  json(ask(who, `de=quadros&id=${id}&marca=${mark}`, { method: 'DELETE' }));

describe('the keep of a teacher', () => {
  it('keeps one whole, lists it by its head and opens it again', async () => {
    const mark = uuid();
    const piece = { screens: [{ drawn: '<svg>½ de pizza</svg>' }] };
    const head = headOf('Frações');
    expect(await save(IS.helena, { mark, piece, head })).toMatchObject({ state: 'kept', mark });
    const [one] = await list(IS.helena);
    expect(one).toMatchObject({ ...head, id: BOARD, mark, picture: null });
    expect(Date.now() - Date.parse(one!.changed)).toBeLessThan(60_000);
    expect(await open(IS.helena)).toMatchObject({
      state: 'here',
      piece,
      kept: { ...head, id: BOARD, mark },
    });
    const experiments = await json<KeptListV1>(ask(IS.helena, 'de=experimentos'));
    expect(experiments.all).toEqual([]);
  });

  it('is of whoever is signed in: nobody reaches what is of another teacher', async () => {
    const mark = uuid();
    await save(IS.paulo, { mark });
    expect(await open(IS.helena)).toEqual({ state: 'none' });
    expect(await list(IS.helena)).toEqual([]);
    for (const asked of [`professor=${PAULO}`, `professor=${PAULO}&ano=2027`])
      expect((await ask(IS.helena, `de=quadros&id=${BOARD}&${asked}`)).status).toBe(403);
    for (const id of [`../${PAULO}/${BOARD}`, `${PAULO}%2F${BOARD}`, ''])
      expect((await ask(IS.helena, `de=quadros&id=${id}`)).status).toBe(400);
    expect((await ask(IS.helena, `de=miniaturas&id=${BOARD}`)).status).toBe(400);
    // Under the same number each has their own, and the one of the other stays as it was.
    expect(await save(IS.helena, { piece: 'dela' })).toMatchObject({ state: 'kept' });
    expect(await drop(IS.helena, mark)).toMatchObject({ state: 'changed-elsewhere' });
    expect(await open(IS.paulo)).toMatchObject({ state: 'here', kept: { mark } });
    const picture = { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: 'x' };
    const other = uuid();
    await save(IS.paulo, { id: other });
    expect(await json(ask(IS.helena, `de=quadros&id=${other}&miniatura=1`, picture))).toEqual({
      state: 'none',
    });
    expect((await ask({ ...IS.helena, roles: ['ALUNO'] }, 'de=quadros')).status).toBe(403);
  });

  it('opens to the administration in the place of a teacher, and to no teacher with the portal closed', async () => {
    await save(IS.helena, { piece: 'da Helena' });
    await school.exec('UPDATE gradebook.painel_professores SET portal_aberto=false');
    const closed = await ask(IS.helena, 'de=quadros');
    expect([closed.status, await closed.json()]).toEqual([
      403,
      { state: 'closed', testWeeks: null },
    ]);
    expect((await ask(IS.helena, `de=quadros&id=${BOARD}`, put({}))).status).toBe(403);
    const inPlace = `&professor=${HELENA}`;
    const there = await open(IS.office, BOARD, inPlace);
    expect(there).toMatchObject({ state: 'here', piece: 'da Helena' });
    const over = (there as { kept: { mark: string } }).kept.mark;
    expect(await save(IS.office, { over, piece: 'do Centro' }, inPlace)).toMatchObject({
      state: 'kept',
    });
    expect(await open(IS.office)).toEqual({ state: 'none' });
  });

  it('keeps the test year apart from the school', async () => {
    const test = { [TEST_YEAR_HEADER_V1]: '1' };
    await save(IS.helena, { piece: 'da escola' });
    expect(await list(IS.helena, '', test)).toEqual([]);
    expect(await save(IS.helena, { piece: 'do teste' }, '', test)).toMatchObject({ state: 'kept' });
    expect(await open(IS.helena)).toMatchObject({ piece: 'da escola' });
    expect(await open(IS.helena, BOARD, '', test)).toMatchObject({ piece: 'do teste' });
    const { objects } = await store.list();
    expect(objects.map(({ key }) => key).sort()).toEqual([
      `escola/quadros/${HELENA}/${BOARD}`,
      `teste/quadros/${HELENA}/${BOARD}`,
    ]);
  });
});

describe('two devices', () => {
  it('never write one over the other', async () => {
    const [first, phone, computer] = [uuid(), uuid(), uuid()];
    await save(IS.helena, { mark: first });
    expect(await save(IS.helena, { over: first, mark: phone, piece: 'celular' })).toMatchObject({
      state: 'kept',
    });
    expect(await save(IS.helena, { over: first, mark: computer, piece: 'computador' })).toEqual({
      state: 'changed-elsewhere',
      mark: phone,
    });
    // One that the page takes for new, and is there.
    expect(await save(IS.helena, {})).toEqual({ state: 'changed-elsewhere', mark: phone });
    expect(await open(IS.helena)).toMatchObject({ piece: 'celular', kept: { mark: phone } });
  });

  it('only one of many at the same instant goes in, also over nothing', async () => {
    for (const over of [undefined, uuid()]) {
      const id = uuid();
      if (over) await save(IS.helena, { id, mark: over });
      const marks = Array.from({ length: 8 }, uuid);
      const answers = await Promise.all(
        marks.map((mark) => save(IS.helena, { id, over, mark, piece: mark })),
      );
      const kept = answers.filter(({ state }) => state === 'kept') as { mark: string }[];
      expect(kept).toHaveLength(1);
      expect(await open(IS.helena, id)).toMatchObject({ piece: kept[0]!.mark });
    }
  });

  it('a change of the name alone is a change too', async () => {
    const [first, named] = [uuid(), uuid()];
    await save(IS.helena, { mark: first });
    const renamed = { over: first, mark: named, head: headOf('Frações 2') };
    // Between the look of the other device at what is there and its save.
    const between = new Proxy(store, {
      get(target, name) {
        if (name !== 'put') return (target as never as Record<string | symbol, unknown>)[name];
        return async (...given: Parameters<R2Bucket['put']>) => {
          await save(IS.helena, renamed);
          return target.put(...given);
        };
      },
    });
    expect(await save(IS.helena, { over: first }, '', {}, between)).toEqual({
      state: 'changed-elsewhere',
      mark: named,
    });
    expect((await list(IS.helena))[0]).toMatchObject({ title: 'Frações 2' });
  });

  it('the same save, come again without its answer, is taken once', async () => {
    const mark = uuid();
    const first = await save(IS.helena, { mark });
    expect(await save(IS.helena, { mark })).toEqual(first);
    // With another over it meanwhile, it is the other that stays.
    const other = uuid();
    await save(IS.helena, { over: mark, mark: other, piece: 'outro aparelho' });
    expect(await save(IS.helena, { mark })).toEqual({ state: 'changed-elsewhere', mark: other });
    expect(await open(IS.helena)).toMatchObject({ piece: 'outro aparelho' });
  });

  it('one is deleted for good only as it is known, and says so when it is gone', async () => {
    const [mark, next] = [uuid(), uuid()];
    await save(IS.helena, { mark });
    await save(IS.helena, { over: mark, mark: next });
    expect(await drop(IS.helena, mark)).toEqual({ state: 'changed-elsewhere', mark: next });
    expect(await drop(IS.helena, next)).toEqual({ state: 'gone' });
    expect(await drop(IS.helena, next)).toEqual({ state: 'gone' });
    expect(await save(IS.helena, { over: next })).toEqual({
      state: 'changed-elsewhere',
      mark: null,
    });
  });
});

describe('the list', () => {
  it('goes past the thousand that the store gives at once', async () => {
    const all = Array.from({ length: 1050 }, (_, index) =>
      JSON.stringify(headOf(`Quadro ${index}`)),
    );
    const prefix = `escola/quadros/${HELENA}/`;
    await runtime.dispatchFetch('http://acervo.test', {
      method: 'POST',
      body: JSON.stringify({ prefix, all }),
    });
    expect((await store.list({ prefix })).truncated).toBe(true);
    const listed = await list(IS.helena);
    expect(new Set(listed.map(({ title }) => title)).size).toBe(1050);
  }, 60_000);

  it('has the longest title there is, with accents and drawings, and cuts a longer one', async () => {
    const title = 'Ação, coração e avó: ½ de π 🍕 '.repeat(20);
    await save(IS.helena, { head: headOf(title, { for: title, style: title }) });
    const [one] = await list(IS.helena);
    expect([one!.title, one!.for.length, one!.style.length]).toEqual([title.slice(0, 200), 80, 80]);
    await save(IS.helena, { id: uuid(), head: headOf('\u0001"\\\n'.repeat(60)) });
    expect(await list(IS.helena)).toHaveLength(2);
  });

  it('lets go of what is in the bin for thirty days, by the clock of the school', async () => {
    const [old, out] = [uuid(), uuid()];
    // A computer whose clock is years behind.
    const binned = '2019-01-01T00:00:00.000Z';
    await save(IS.helena, { id: old, head: headOf('Velho', { binned }) });
    await save(IS.helena, { id: out });
    const picture = { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: 'x' };
    await ask(IS.helena, `de=quadros&id=${old}&miniatura=1`, picture);
    const after = (days: number) =>
      listedAs((one) => ({ ...one, uploaded: new Date(Date.now() - days * 86_400_000) }));
    const left = async (days: number) =>
      (await json<KeptListV1>(ask(IS.helena, 'de=quadros', {}, after(days)))).all.map(
        ({ id }) => id,
      );
    expect((await left(29)).sort()).toEqual([old, out].sort());
    expect(await left(31)).toEqual([out]);
    const { objects } = await store.list();
    expect(objects.some(({ key }) => key.endsWith(old))).toBe(false);
  });
});

describe('what does not go in', () => {
  it('a body too large, one that is not JSON, or not of a piece', async () => {
    const to = `de=quadros&id=${BOARD}`;
    const whole = { head: headOf('a'), piece: 'x'.repeat(KEPT_BYTES_V1), mark: uuid() };
    const status = async (init: RequestInit, query = to) =>
      (await ask(IS.helena, query, init)).status;
    expect(await status(put(whole))).toBe(413);
    expect(await status(put('{"head":'))).toBe(400);
    expect(await status(put('não é JSON'))).toBe(400);
    expect(await status(put({ head: headOf('a'), mark: uuid() }))).toBe(400);
    expect(await status(put({ ...whole, piece: 1, mark: 'qualquer' }))).toBe(400);
    expect(await status(put({ ...whole, piece: 1 }, { 'Content-Type': 'text/plain' }))).toBe(415);
    expect(await status(put({ ...whole, piece: 1 }), `${to}&marca=outra`)).toBe(400);
    expect(
      await status(put({ ...whole, piece: 1 }, { Origin: 'https://example.invalid' })).catch(
        (cause: { status: number }) => cause.status,
      ),
    ).toBe(403);
    expect(await list(IS.helena)).toEqual([]);
  });

  it('what passes the room of the teacher, which may still bin what is there', async () => {
    const mark = uuid();
    await save(IS.helena, { mark, piece: 'x'.repeat(1000) });
    const heavy = `escola/experimentos/${HELENA}/${uuid()}`;
    await store.put(heavy, '{}');
    const almost = listedAs((one) =>
      one.key === heavy ? { ...one, size: KEPT_ROOM_BYTES_V1 - 1500 } : one,
    );
    const into = (who: Who, one: Save) => save(who, one, '', {}, almost);
    expect(await into(IS.helena, { id: uuid(), piece: 'y'.repeat(1000) })).toEqual({
      state: 'full',
    });
    expect(await into(IS.helena, { over: mark, piece: 'x'.repeat(2000) })).toEqual({
      state: 'full',
    });
    const binned = { over: mark, head: headOf('a', { binned: '2027' }), piece: 'x'.repeat(900) };
    expect(await into(IS.helena, binned)).toMatchObject({ state: 'kept' });
    expect(await into(IS.paulo, { piece: 'y'.repeat(1000) })).toMatchObject({ state: 'kept' });
  });

  it('anything at all without the store, and it says no more than that', async () => {
    const response = await ask(IS.helena, 'de=quadros', {}, null as never);
    expect([response.status, await response.json()]).toEqual([503, { state: 'away' }]);
  });
});

describe('the small picture', () => {
  const to = `de=quadros&id=${BOARD}&miniatura=1`;
  const picture = (bytes: number, type = 'image/webp'): RequestInit => ({
    method: 'PUT',
    headers: { 'Content-Type': type },
    body: new Uint8Array(bytes),
  });
  it('goes beside the piece, and away with it', async () => {
    const mark = uuid();
    await save(IS.helena, { mark });
    expect((await ask(IS.helena, to)).status).toBe(404);
    const kept = await json<KeptPictureV1>(ask(IS.helena, to, picture(900)));
    expect((await list(IS.helena))[0]!.picture).toBe((kept as { picture: string }).picture);
    const shown = await ask(IS.helena, to);
    expect((await shown.arrayBuffer()).byteLength).toBe(900);
    expect(shown.headers.get('Content-Type')).toBe('image/webp');
    expect(shown.headers.get('Cache-Control')).toMatch(/^private, .*immutable/u);
    expect(await drop(IS.helena, mark)).toEqual({ state: 'gone' });
    expect((await ask(IS.helena, to)).status).toBe(404);
  });
  it('is only a picture, and a small one', async () => {
    await save(IS.helena, {});
    expect((await ask(IS.helena, to, picture(KEPT_PICTURE_BYTES_V1 + 1))).status).toBe(413);
    for (const type of ['image/svg+xml', 'text/html'])
      expect((await ask(IS.helena, to, picture(10, type))).status).toBe(415);
  });
});
