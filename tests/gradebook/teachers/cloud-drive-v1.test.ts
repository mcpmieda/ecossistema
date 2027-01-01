// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  graphDriveV1,
  type TeachersDriveV1,
} from '../../../server/gradebook/application/teachers/cloud/drive-v1';
import { getGraphToken } from '../../../server/graph/client';
import { testEnv } from '../../fixtures';

// The credential is not what is looked at here.
vi.mock('../../../server/graph/client', async (original) => {
  const real = await original<typeof import('../../../server/graph/client')>();
  const { graphFetchV1, graphUrlV1, graphDefaultsV1 } =
    await import('../../../server/graph/request-policy-v1');
  return {
    ...real,
    getGraphToken: vi.fn(async () => 'segredo'),
    graphRequest: async ({
      path,
      method = 'GET',
      body,
    }: {
      path: string;
      method?: string;
      body?: unknown;
    }) => {
      const response = await graphFetchV1({
        url: graphUrlV1(path),
        correlationId: 'teste',
        dependencies: graphDefaultsV1,
        init: {
          method,
          headers: { Authorization: 'Bearer segredo' },
          ...(body !== undefined && { body: JSON.stringify(body) }),
        },
      });
      return { data: await response.json(), etag: null, correlationId: 'teste' };
    },
  };
});

type Asked = {
  id: string;
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
};
type Told = { status: number; body?: unknown; headers?: Record<string, string> };
/** What Microsoft is asked, and what it answers to each request of a trip. */
const trips: Asked[][] = [];
let tell: (asked: Asked) => Told;
/** What is asked of its other addresses. */
const others: { url: string; init: RequestInit }[] = [];
let other: (url: string, init: RequestInit) => Response;
const item = (id: string, more: object = {}) => ({
  id,
  name: `${id}.docx`,
  size: 10,
  file: {},
  eTag: `"${id},1"`,
  cTag: `"c:${id},1"`,
  lastModifiedDateTime: '2027-01-01T12:00:00Z',
  lastModifiedBy: { user: { displayName: 'Helena' } },
  webUrl: 'https://escola.example/doc',
  parentReference: { id: 'PASTA0001', driveId: 'b!drive' },
  ...more,
});

let drive: TeachersDriveV1;
let sites = 0;
beforeEach(() => {
  trips.length = 0;
  others.length = 0;
  tell = ({ url }) => ({ status: 200, body: item(/items\/([^?/]+)/u.exec(url)![1]!) });
  other = () => new Response('conteúdo');
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    if (url.startsWith('https://graph.microsoft.com/v1.0/$batch')) {
      const { requests } = JSON.parse(init.body as string) as { requests: Asked[] };
      trips.push(requests);
      // In another order, as Microsoft does.
      const responses = requests.map((one) => ({ id: one.id, ...tell(one) })).reverse();
      return Response.json({ responses });
    }
    if (/\/sites\/[^/]+\/drive\?/u.test(url)) return Response.json({ id: 'b!drive' });
    others.push({ url, init });
    return other(url, init);
  });
  sites += 1;
  drive = graphDriveV1(testEnv, `escola-${sites}`);
});
afterEach(() => vi.unstubAllGlobals());

it('reads a whole way and the folder at the end of it in one trip, twenty at a time', async () => {
  tell = ({ url }) => {
    if (url.includes('/children'))
      return {
        status: 200,
        body: {
          value: [
            item('ARQUIVO01'),
            item('ATALHO001', { remoteItem: {} }),
            item('DEOUTRO01', { parentReference: { id: 'PASTA0001', driveId: 'b!outro' } }),
            item('CADERNO01', { file: undefined, package: { type: 'oneNote' } }),
          ],
        },
      };
    const id = /items\/([^?/]+)/u.exec(url)![1]!;
    if (id === 'SUMIU0001') return { status: 404 };
    return {
      status: 200,
      body: item(id, { '@microsoft.graph.downloadUrl': 'https://x.sharepoint.com/d' }),
    };
  };
  const { items, inside } = await drive.look(['PASTA0001', 'SUMIU0001'], 'PASTA0001');
  expect(trips).toHaveLength(1);
  expect(items.map((one) => one?.id)).toEqual(['PASTA0001', undefined]);
  // A shortcut leads to another drive.
  expect(inside.map(({ id, kind }) => [id, kind])).toEqual([
    ['ARQUIVO01', 'file'],
    ['CADERNO01', 'notebook'],
  ]);
  await drive.look(Array.from({ length: 41 }, (_, index) => `ITEM00${index}00`));
  expect(trips.slice(1).map(({ length }) => length)).toEqual([20, 20, 1]);
});

it('goes on through the pages of a large folder, and says when it was cut', async () => {
  tell = () => ({
    status: 200,
    body: {
      value: [item('PRIMEIRO1')],
      '@odata.nextLink': 'https://graph.microsoft.com/v1.0/drives/x/items/y/children?$skiptoken=1',
    },
  });
  other = () =>
    Response.json({
      value: [item('SEGUINTE1')],
      '@odata.nextLink': 'https://graph.microsoft.com/v1.0/drives/x/items/y/children?$skiptoken=2',
    });
  const { inside, isCut } = await drive.look([], 'PASTA0001');
  expect([inside.length, isCut]).toEqual([3, true]);
});

it('asks again only what reads and was told to wait, and never a change', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 500 });
  let times = 0;
  tell = ({ url }) => {
    times += 1;
    return times === 1
      ? { status: 429, headers: { 'Retry-After': '2' } }
      : { status: 200, body: item(/items\/([^?/]+)/u.exec(url)![1]!) };
  };
  expect((await drive.look(['ARQUIVO01', 'ARQUIVO02'])).items).toHaveLength(2);
  expect(trips.map(({ length }) => length)).toEqual([2, 1]);
  tell = () => ({ status: 503 });
  expect(await drive.change([{ kind: 'remove', id: 'ARQUIVO01', tag: '"1"' }])).toEqual([
    { done: false, reason: 'away' },
  ]);
  expect(trips).toHaveLength(3);
  await expect(drive.look(['ARQUIVO01'])).rejects.toThrow('Graph request failed');
  vi.useRealTimers();
});

it('changes each thing only while it is what was read, and says why one was not', async () => {
  const statuses = [200, 409, 412, 423, 404];
  tell = ({ id }) => ({ status: statuses[Number(id)]!, body: item('ARQUIVO01') });
  const results = await drive.change(
    statuses.map((_, index) => ({
      kind: 'change' as const,
      id: `ARQUIVO0${index}`,
      tag: `"${index}"`,
      name: 'novo.docx',
      into: 'DESTINO01',
    })),
  );
  expect(results.map((one) => (one.done ? 'done' : one.reason))).toEqual([
    'done',
    'taken',
    'changed',
    'locked',
    'gone',
  ]);
  const [first] = trips[0]!;
  expect(first).toMatchObject({
    method: 'PATCH',
    headers: { 'If-Match': '"0"', 'Content-Type': 'application/json' },
    body: { name: 'novo.docx', parentReference: { id: 'DESTINO01' } },
  });
  tell = () => ({ status: 202 });
  await drive.change([
    { kind: 'copy', id: 'ARQUIVO01', into: 'DESTINO01' },
    { kind: 'folder', into: 'DESTINO01', name: 'Nova', clash: 'fail' },
    { kind: 'version', id: 'ARQUIVO01', version: '2.0' },
    { kind: 'remove', id: 'ARQUIVO01', tag: '"1"' },
    { kind: 'erase', id: 'ARQUIVO01' },
  ]);
  expect(trips[1]!.map(({ method, url }) => `${method} ${url.replace(/^.*\/items/u, '')}`)).toEqual(
    [
      'POST /ARQUIVO01/copy?@microsoft.graph.conflictBehavior=rename',
      'POST /DESTINO01/children',
      'POST /ARQUIVO01/versions/2.0/restoreVersion',
      'DELETE /ARQUIVO01',
      'POST /ARQUIVO01/permanentDelete',
    ],
  );
});

it('sends and brings a content with no account in the request, and only from Microsoft', async () => {
  const to = 'https://escola-my.sharepoint.com/envio?token=1';
  tell = () => ({ status: 200, body: { uploadUrl: to } });
  expect(
    await drive.startUpload({ into: 'DESTINO01', name: 'Lista do 6º A.txt', clash: 'fail' }),
  ).toEqual({ to });
  expect(trips[0]![0]!.url).toBe(
    '/drives/b!drive/items/DESTINO01:/Lista%20do%206%C2%BA%20A.txt:/createUploadSession',
  );
  await drive.startUpload({ id: 'ARQUIVO01', tag: '"7"' });
  expect(trips[1]![0]!.headers).toMatchObject({ 'If-Match': '"7"' });
  other = () => new Response(null, { status: 202 });
  const bytes = new Uint8Array(5);
  expect(await drive.sendPart(to, 0, 10, bytes)).toBeNull();
  other = () => Response.json(item('ARQUIVO09'), { status: 201 });
  expect(await drive.sendPart(to, 5, 10, bytes)).toMatchObject({
    done: true,
    item: { id: 'ARQUIVO09' },
  });
  expect(others.at(-1)!.init.headers).toEqual({ 'Content-Range': 'bytes 5-9/10' });
  for (const { init } of others)
    expect(JSON.stringify(init.headers ?? {})).not.toContain('segredo');
  // The content is asked of Graph, which answers with an address of it: the part is asked there.
  other = (url) =>
    url.includes('/content')
      ? new Response(null, {
          status: 302,
          headers: { Location: 'https://escola.sharepoint.com/c' },
        })
      : new Response('parte', { status: 206 });
  const file = { id: 'ARQUIVO01' } as never;
  expect((await drive.open(file, 'bytes=0-4')).status).toBe(206);
  expect(others.at(-1)!.init.headers).toEqual({ Range: 'bytes=0-4' });
  tell = () => ({ status: 200, body: { uploadUrl: 'https://outro.example/envio' } });
  await expect(
    drive.startUpload({ into: 'DESTINO01', name: 'a.txt', clash: 'fail' }),
  ).rejects.toThrow();
  await expect(drive.sendPart('http://escola.sharepoint.com/x', 0, 5, bytes)).rejects.toThrow();
  tell = () => ({ status: 409 });
  expect(await drive.startUpload({ into: 'DESTINO01', name: 'a', clash: 'fail' })).toEqual({
    reason: 'taken',
  });
});

it('follows the address of a PDF without taking the account there', async () => {
  other = (url) =>
    url.includes('/content?format=pdf')
      ? new Response(null, { status: 302, headers: { Location: 'https://eastus1.svc.ms/pdf' } })
      : new Response('%PDF');
  expect(await (await drive.asPdf('ARQUIVO01')).text()).toBe('%PDF');
  expect(others.map(({ init }) => (init.headers as Record<string, string>)?.Authorization)).toEqual(
    ['Bearer segredo', undefined],
  );
  expect(getGraphToken).toHaveBeenCalled();
});

it('brings the pictures there are, and who each folder is shared with', async () => {
  tell = ({ url }) =>
    url.includes('SEMFOTO01')
      ? { status: 404 }
      : { status: 200, body: { medium: { url: 'https://eastus1.svc.ms/foto' } } };
  other = () => new Response('foto', { headers: { 'Content-Type': 'image/jpeg' } });
  const pictures = await drive.pictures(['ARQUIVO01', 'SEMFOTO01'], 'small');
  expect([...pictures.keys()]).toEqual(['ARQUIVO01']);
  tell = ({ id }) =>
    [
      {
        status: 200,
        body: {
          value: [
            { roles: ['owner'], grantedToV2: { user: { id: 'OID-SECRETARIA' } } },
            {
              roles: ['write'],
              grantedToV2: { user: { id: 'OID-1', email: 'Helena@Escola.example' } },
            },
            { grantedToIdentitiesV2: [{ user: { email: 'paulo@escola.example' } }] },
            { roles: ['read'], grantedToV2: { group: { id: 'GRUPO-1' } } },
          ],
        },
      },
      { status: 200, body: { value: [] } },
      { status: 403 },
      { status: 200, body: { value: [{ roles: ['owner'], grantedToV2: { user: { id: 'S' } } }] } },
    ][Number(id)]!;
  // The drive is of the Secretaria, and that is no sharing: with them alone it is of nobody. Who may not see it is told
  // nothing, and nothing is not "nobody".
  expect(await drive.sharedWith(['PASTA0001', 'PASTA0002', 'PASTA0003', 'PASTA0004'])).toEqual([
    { people: ['oid-1', 'paulo@escola.example', 'grupo-1'], status: 200 },
    { people: null, status: 200 },
    { people: null, status: 403 },
    { people: [], status: 200 },
  ]);
});

it('reads what there is in the whole drive, and then what changed, with what is shared', async () => {
  const pages: { body: object }[] = [
    {
      body: {
        value: [
          { id: 'RAIZ00001', root: {}, folder: {} },
          {
            id: 'PASTA0001',
            folder: {},
            shared: { scope: 'users' },
            parentReference: { id: 'RAIZ' },
          },
          { id: 'PASTA0002', folder: {}, shared: {}, parentReference: { id: 'PASTA0001' } },
          { id: 'ATALHO001', remoteItem: {}, folder: {} },
          { id: 'ARQUIVO01', deleted: {} },
        ],
        '@odata.nextLink': 'https://graph.microsoft.com/v1.0/drives/b!drive/root/delta?token=2',
      },
    },
    {
      body: {
        value: [],
        '@odata.deltaLink': 'https://graph.microsoft.com/v1.0/drives/b!drive/root/delta?token=3',
      },
    },
  ];
  other = () => {
    const page = pages.shift();
    return page ? Response.json(page.body) : new Response(null, { status: 410 });
  };
  const first = (await drive.changes(null))!;
  const item = { isFolder: true, isShared: false, isGone: false };
  expect(first.items).toEqual([
    { ...item, id: 'PASTA0001', parent: 'RAIZ', isShared: true },
    { ...item, id: 'PASTA0002', parent: 'PASTA0001' },
    { ...item, id: 'ARQUIVO01', parent: null, isFolder: false, isGone: true },
  ]);
  expect(first.isLast).toBe(false);
  const last = (await drive.changes(first.next))!;
  expect([last.isLast, last.next.endsWith('token=3')]).toEqual([true, true]);
  // It does not know any more how far it went.
  expect(await drive.changes(last.next)).toBeNull();
  // Too much was asked: it stops there, and waits for nothing.
  other = () => new Response(null, { status: 429, headers: { 'Retry-After': '1' } });
  await expect(drive.changes(last.next)).rejects.toMatchObject({ status: 429 });
  expect(others.map(({ url }) => /token=\d|top=\d+/u.exec(url)![0])).toEqual([
    'top=1000',
    'token=2',
    'token=3',
    'token=3',
  ]);
  // Refused with what it prefers, it is asked as anybody may ask.
  other = (_, init) =>
    'Prefer' in (init.headers as object)
      ? new Response(null, { status: 403 })
      : Response.json({ value: [], '@odata.deltaLink': 'https://graph.microsoft.com/v1.0/x' });
  expect(await drive.changes(null)).toEqual({
    items: [],
    next: 'https://graph.microsoft.com/v1.0/x',
    isLast: true,
  });
});
