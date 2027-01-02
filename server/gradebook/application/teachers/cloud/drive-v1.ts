import type {
  CloudClashV1,
  CloudItemV1,
  CloudRefusalV1,
  CloudVersionV1,
} from '../../../../../shared/teachers/cloud-v1';
import type { RuntimeEnv } from '../../../../env';
import { getGraphToken, GraphError, graphRequest } from '../../../../graph/client';
import { graphDefaultsV1, graphFetchV1, graphUrlV1 } from '../../../../graph/request-policy-v1';
import {
  graphDriveIdV1,
  readBoundedV1,
  type GraphAppEnvV1,
} from '../../../onedrive-sync/graph-drive-v1';

/*
 * The school's OneDrive, as the Nuvem of the teachers uses it. The app's permission reaches the whole of it, the
 * workbooks with the grades too: nothing here knows whose anything is. Whoever asks follows the way down first
 * (trail-v1.ts).
 */

/** Something in the drive, with what never leaves the server: the folder it is in, and which one was seen. Whose it
 * is the drive does not say. */
export type DriveItemV1 = Omit<CloudItemV1, 'canChange'> & {
  readonly parent: string | null;
  /** What changes it says which one it saw. */
  readonly tag: string;
};
export type DriveChangeV1 =
  | { readonly kind: 'folder'; into: string; name: string; clash: 'fail' | 'rename' }
  | { readonly kind: 'change'; id: string; tag: string; name?: string; into?: string }
  | { readonly kind: 'copy'; id: string; into: string }
  | { readonly kind: 'remove'; id: string; tag: string }
  /** Out of the drive at once, without going to any bin: only for what the portal itself made. */
  | { readonly kind: 'erase'; id: string }
  | { readonly kind: 'version'; id: string; version: string };
export type DriveResultV1 =
  | {
      readonly done: true;
      readonly item: DriveItemV1 | null;
      /** A copy goes on being made after the answer: where Microsoft tells of it. */
      readonly copying?: string;
    }
  | { readonly done: false; readonly reason: CloudRefusalV1 };
export type PicturedV1 = { readonly type: string; readonly bytes: ArrayBuffer };

export interface TeachersDriveV1 {
  /** Each of these, or null for what is not there, and what is in one of them, in one trip. */
  look(
    ids: readonly string[],
    inside?: string,
  ): Promise<{ items: (DriveItemV1 | null)[]; inside: DriveItemV1[]; isCut: boolean }>;
  /** What is in each of these folders, in one trip; nothing of one that is gone. */
  insideOf(ids: readonly string[]): Promise<DriveItemV1[][]>;
  /** By its name in a folder or, without one, at the beginning of the drive. */
  named(into: string | null, name: string): Promise<DriveItemV1 | null>;
  /** A folder with this name there, made when there is none. */
  ensure(into: string | null, name: string): Promise<DriveItemV1>;
  change(changes: readonly DriveChangeV1[]): Promise<DriveResultV1[]>;
  /** What a copy made, once it is ready, or null when it takes longer than is waited for. */
  copied(copying: string): Promise<string | null>;
  /** Where the parts of a content go: a file in a folder or, only while it is the one that was read, one that is
   * already there. */
  startUpload(
    of:
      | { readonly into: string; readonly name: string; readonly clash: CloudClashV1 }
      | { readonly id: string; readonly tag: string },
  ): Promise<{ to: string } | { reason: CloudRefusalV1 }>;
  /** One more part; null while there are others to come. */
  sendPart(to: string, from: number, total: number, bytes: Bytes): Promise<DriveResultV1 | null>;
  /** The content, or the part of it that `range` asks for. */
  open(item: DriveItemV1, range: string | null): Promise<Response>;
  asPdf(id: string): Promise<Response>;
  /** A picture of each of these, by its id, this large at most; nothing for what has none. */
  pictures(ids: readonly string[], size: 'small' | 'large'): Promise<Map<string, PicturedV1>>;
  versions(id: string): Promise<CloudVersionV1[]>;
  /** What was in it in one of before, and not in the last one. */
  openVersion(id: string, version: string): Promise<Response>;
  /** Who each of these is shared with. */
  sharedWith(ids: readonly string[]): Promise<SharingV1[]>;
  /** What there is in the whole drive or, from where it went last time, what changed since; null when Microsoft does not
   * know that place any more. */
  changes(from: string | null): Promise<{
    readonly items: readonly IndexedV1[];
    readonly next: string;
    readonly isLast: boolean;
  } | null>;
}
/** What is known of something of the drive without looking at it. */
export type IndexedV1 = {
  readonly id: string;
  readonly parent: string | null;
  readonly isFolder: boolean;
  readonly isShared: boolean;
  readonly isGone: boolean;
};
/** The accounts and the groups something is shared with, by their ids or, without one, the e-mail; null when Microsoft does not say, and what it
 * answered. */
export type SharingV1 = { readonly people: readonly string[] | null; readonly status: number };
type Bytes = Uint8Array<ArrayBuffer>;

/** As many as Microsoft takes in one trip. */
const TRIP = 20;
/** As many pages as are read of one folder, a thousand things in each. */
const PAGES = 3;
const FIELDS =
  'id,name,size,file,folder,package,remoteItem,lastModifiedDateTime,lastModifiedBy,eTag,cTag,webUrl,webDavUrl,parentReference';
/** What is asked of the whole drive, a thousand things at a time: where each one is, and if it is shared. */
const INDEXED = 'id,folder,file,package,remoteItem,shared,deleted,root,parentReference';
const SCANNED = 1000;
/** Of a folder that is shared only itself comes as shared, and not all there is in it; and what was only shared, and not
 * changed, comes too. */
const SHARING_TOO =
  'hierarchicalsharing, deltashowremovedasdeleted, deltatraversepermissiongaps, deltashowsharingchanges';

type GraphItemV1 = {
  id?: string;
  name?: string;
  size?: number;
  file?: object;
  folder?: { childCount?: number };
  package?: object;
  remoteItem?: object;
  lastModifiedDateTime?: string;
  lastModifiedBy?: { user?: { displayName?: string } };
  eTag?: string;
  cTag?: string;
  webUrl?: string;
  webDavUrl?: string;
  parentReference?: { id?: string; driveId?: string };
  shared?: { scope?: string };
  deleted?: object;
  root?: object;
};
type PageV1 = {
  value?: GraphItemV1[];
  '@odata.nextLink'?: string;
  '@odata.deltaLink'?: string;
};
type AskV1 = { method?: string; url: string; headers?: Record<string, string>; body?: object };
type ToldV1<Body> = { status: number; headers?: Record<string, string>; body?: Body };

function kindOfV1({ folder, package: notebook, file }: GraphItemV1): DriveItemV1['kind'] | null {
  if (folder) return 'folder';
  if (notebook) return 'notebook';
  return file ? 'file' : null;
}
/** Null for what is not of this drive: a shortcut to the folder of another one. */
function driveItemV1(item: GraphItemV1 | null | undefined, drive: string): DriveItemV1 | null {
  if (!item?.id || !item.name || !item.eTag) return null;
  if (item.remoteItem || (item.parentReference?.driveId ?? drive) !== drive) return null;
  const kind = kindOfV1(item);
  if (!kind) return null;
  return {
    id: item.id,
    name: item.name,
    kind,
    children: item.folder?.childCount ?? null,
    size: item.size ?? 0,
    changedAt: item.lastModifiedDateTime ?? '',
    changedBy: item.lastModifiedBy?.user?.displayName ?? null,
    version: item.cTag ?? item.eTag,
    web: item.webUrl ?? null,
    program: item.webDavUrl ?? null,
    parent: item.parentReference?.id ?? null,
    tag: item.eTag,
  };
}
/** Null for what is no folder nor file of this drive. */
function indexedV1(item: GraphItemV1): IndexedV1 | null {
  if (!item.id || item.root || item.remoteItem) return null;
  return {
    id: item.id,
    parent: item.parentReference?.id ?? null,
    isFolder: item.folder !== undefined,
    isShared: item.shared?.scope !== undefined,
    isGone: item.deleted !== undefined,
  };
}
/** Without what never leaves the server and, when the account of the person does not open it at Microsoft, without
 * where it is there. */
export const cloudItemV1 = (
  { parent: _, tag: __, ...item }: DriveItemV1,
  { canChange = true, opens = true }: { canChange?: boolean; opens?: boolean } = {},
): CloudItemV1 => ({ ...item, ...(!opens && { web: null, program: null }), canChange });

const REFUSALS: Readonly<Record<number, CloudRefusalV1>> = {
  400: 'name',
  404: 'gone',
  409: 'taken',
  412: 'changed',
  423: 'locked',
  507: 'full',
};
const refusedV1 = (status: number): DriveResultV1 => ({
  done: false,
  reason: REFUSALS[status] ?? 'away',
});
const isBusy = (status: number) => status === 429 || status >= 500;
/** The address Microsoft gives to a content or to an upload opens it without an account: it is asked only of
 * Microsoft, and never leaves the server. */
function ownAddressV1(raw: string): string {
  const { protocol, hostname, href } = new URL(raw);
  if (protocol !== 'https:' || !/\.(?:sharepoint\.com|svc\.ms|microsoft\.com)$/u.test(hostname))
    throw new GraphError(502, crypto.randomUUID());
  return href;
}
async function dropBody(response: Response): Promise<void> {
  await response.body?.cancel().catch(() => undefined);
}
const PICTURE_BYTES = 6 * 1024 * 1024;
const PART_MS = 90_000;
/** How long the beginning of a content is waited for; it then comes at the pace of whoever reads it. */
const OPENING_MS = 30_000;
/** How long a copy is waited for, asked about after each of these. */
const COPY_MS = [400, 800, 1_500, 2_500, 4_000, 6_000];

/** What was read, or null when there is nothing with that id. */
function foundV1<Body>({ status, body }: ToldV1<Body>): Body | null {
  if (status === 200 && body) return body;
  if (status === 404 || status === 400) return null;
  throw new GraphError(status, crypto.randomUUID());
}
/** Straight to Microsoft's own address of something: with no account in the request. */
async function atAddressV1(address: string, init: RequestInit, wait: number): Promise<Response> {
  // Only the beginning is waited for: a large content takes as long as whoever reads it.
  const late = new AbortController();
  const timer = setTimeout(() => late.abort(), wait);
  try {
    return await fetch(ownAddressV1(address), {
      ...init,
      redirect: 'manual',
      signal: late.signal,
    });
  } catch {
    throw new GraphError(503, crypto.randomUUID());
  } finally {
    clearTimeout(timer);
  }
}

/** The content at one of those addresses, or the part of it that is asked for. */
async function contentV1(address: string, range: string | null): Promise<Response> {
  const response = await atAddressV1(
    address,
    { headers: range ? { Range: range } : {} },
    OPENING_MS,
  );
  if (response.ok || response.status === 416) return response;
  await dropBody(response);
  throw new GraphError(response.status, crypto.randomUUID());
}

/** Which drive the site has does not change. */
const drives = new Map<string, string>();

export function graphDriveV1(app: GraphAppEnvV1, siteId: string): TeachersDriveV1 {
  // The requests of Graph take of it only what is of the application.
  const env = app as RuntimeEnv;
  const driveV1 = async () => {
    const known = drives.get(siteId);
    if (known) return known;
    const id = await graphDriveIdV1(env, siteId);
    drives.set(siteId, id);
    return id;
  };
  const itemsV1 = async () => `/drives/${encodeURIComponent(await driveV1())}/items`;
  const atV1 = async (into: string | null) =>
    into === null
      ? `/drives/${encodeURIComponent(await driveV1())}/root`
      : `${await itemsV1()}/${encodeURIComponent(into)}`;

  /** Several requests in as few trips as they fit in, each with its own answer. */
  async function ask<Body>(asks: readonly AskV1[]): Promise<ToldV1<Body>[]> {
    const told = new Map<number, ToldV1<Body>>();
    const trip = async (part: readonly number[]) => {
      const { data } = await graphRequest<{ responses: (ToldV1<Body> & { id: string })[] }>({
        env,
        method: 'POST',
        path: '/$batch',
        body: {
          requests: part.map((index) => {
            const { method = 'GET', url, headers, body } = asks[index]!;
            return {
              id: String(index),
              method,
              url,
              ...(body && { body }),
              ...((body || headers) && {
                headers: { ...(body && { 'Content-Type': 'application/json' }), ...headers },
              }),
            };
          }),
        },
      });
      for (const answer of data.responses) told.set(Number(answer.id), answer);
    };
    const all = asks.map((_, index) => index);
    const trips = (left: readonly number[]) =>
      Promise.all(
        Array.from({ length: Math.ceil(left.length / TRIP) }, (_, at) =>
          trip(left.slice(at * TRIP, (at + 1) * TRIP)),
        ),
      );
    await trips(all);
    // Each one of them may be told to wait: what only reads is asked once more.
    const again = all.filter(
      (index) => !asks[index]!.method && isBusy(told.get(index)?.status ?? 503),
    );
    if (again.length) {
      const waits = again.map((index) => Number(told.get(index)?.headers?.['Retry-After'] ?? 1));
      await graphDefaultsV1.sleep(Math.min(5, Math.max(...waits)) * 1000);
      await trips(again);
    }
    return all.map((index) => told.get(index) ?? { status: 503 });
  }
  async function restOfV1(first: PageV1 | null): Promise<{ items: DriveItemV1[]; isCut: boolean }> {
    const items: DriveItemV1[] = [];
    const id = await driveV1();
    let page = first;
    let read = 0;
    while (page) {
      read += 1;
      items.push(...(page.value ?? []).flatMap((item) => driveItemV1(item, id) ?? []));
      const next = page['@odata.nextLink'];
      if (!next) break;
      if (read === PAGES) return { items, isCut: true };
      page = (await graphRequest<PageV1>({ env, path: next })).data;
    }
    return { items, isCut: false };
  }
  const insideV1 = async (id: string): Promise<AskV1> => ({
    url: `${await atV1(id)}/children?$select=${FIELDS}&$top=1000`,
  });
  /** What a request of Graph answers with an address to: the content itself. */
  async function throughV1(path: string, range: string | null = null): Promise<Response> {
    const token = await getGraphToken(env);
    const first = await fetch(graphUrlV1(path), {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'manual',
      signal: AbortSignal.timeout(OPENING_MS),
    });
    await dropBody(first);
    const address = first.headers.get('Location');
    if (first.status !== 302 || !address) throw new GraphError(first.status, crypto.randomUUID());
    return contentV1(address, range);
  }
  async function uploadAnswerV1(response: Response): Promise<DriveResultV1 | null> {
    if (response.status === 202) {
      await dropBody(response);
      return null;
    }
    if (!response.ok) {
      await dropBody(response);
      return refusedV1(response.status);
    }
    return { done: true, item: driveItemV1(await response.json(), await driveV1()) };
  }
  const namedPathV1 = async (into: string | null, name: string) =>
    `${await atV1(into)}:/${encodeURIComponent(name)}`;

  const drive: TeachersDriveV1 = {
    async look(ids, inside) {
      const items = await itemsV1();
      const asks = ids.map((id) => ({
        url: `${items}/${encodeURIComponent(id)}?$select=${FIELDS}`,
      }));
      const told = await ask<GraphItemV1 & PageV1>([
        ...asks,
        ...(inside ? [await insideV1(inside)] : []),
      ]);
      const id = await driveV1();
      const within = inside ? await restOfV1(foundV1(told.at(-1)!)) : { items: [], isCut: false };
      return {
        items: told.slice(0, ids.length).map((one) => driveItemV1(foundV1(one), id)),
        inside: within.items,
        isCut: within.isCut,
      };
    },
    async insideOf(ids) {
      const told = await ask<PageV1>(await Promise.all(ids.map(insideV1)));
      return Promise.all(told.map(async (one) => (await restOfV1(foundV1(one))).items));
    },
    async named(into, name) {
      const [told] = await ask<GraphItemV1>([
        { url: `${await namedPathV1(into, name)}?$select=${FIELDS}` },
      ]);
      return driveItemV1(foundV1(told!), await driveV1());
    },
    async ensure(into, name) {
      const there = await drive.named(into, name);
      if (there?.kind === 'folder') return there;
      const [made] = await ask<GraphItemV1>([
        {
          method: 'POST',
          url: `${await atV1(into)}/children`,
          body: { name, folder: {}, '@microsoft.graph.conflictBehavior': 'fail' },
        },
      ]);
      // Another request made it meanwhile.
      const item =
        made!.status === 409
          ? await drive.named(into, name)
          : driveItemV1(made!.body, await driveV1());
      if (!item) throw new GraphError(made!.status, crypto.randomUUID());
      return item;
    },
    async change(changes) {
      const items = await itemsV1();
      const to = (id: string) => `${items}/${encodeURIComponent(id)}`;
      const told = await ask<GraphItemV1>(
        changes.map((change): AskV1 => {
          switch (change.kind) {
            case 'folder':
              return {
                method: 'POST',
                url: `${to(change.into)}/children`,
                body: {
                  name: change.name,
                  folder: {},
                  '@microsoft.graph.conflictBehavior': change.clash,
                },
              };
            case 'change':
              return {
                method: 'PATCH',
                url: `${to(change.id)}?$select=${FIELDS}`,
                headers: { 'If-Match': change.tag },
                body: {
                  ...(change.name !== undefined && { name: change.name }),
                  ...(change.into !== undefined && { parentReference: { id: change.into } }),
                },
              };
            case 'copy':
              return {
                method: 'POST',
                url: `${to(change.id)}/copy?@microsoft.graph.conflictBehavior=rename`,
                body: { parentReference: { id: change.into } },
              };
            case 'remove':
              return {
                method: 'DELETE',
                url: to(change.id),
                headers: { 'If-Match': change.tag },
              };
            case 'erase':
              return { method: 'POST', url: `${to(change.id)}/permanentDelete` };
            case 'version':
              return {
                method: 'POST',
                url: `${to(change.id)}/versions/${encodeURIComponent(change.version)}/restoreVersion`,
              };
          }
        }),
      );
      const id = await driveV1();
      return told.map(({ status, headers, body }) =>
        status >= 200 && status < 300
          ? { done: true, item: driveItemV1(body, id), copying: headers?.Location }
          : refusedV1(status),
      );
    },
    async copied(copying) {
      for (const wait of COPY_MS) {
        await graphDefaultsV1.sleep(wait);
        const response = await atAddressV1(copying, {}, OPENING_MS);
        const told = (await response.json().catch(() => null)) as {
          status?: string;
          resourceId?: string;
        } | null;
        if (told?.resourceId) return told.resourceId;
        if (told?.status === 'failed') return null;
      }
      return null;
    },
    async startUpload(of) {
      const [told] = await ask<{ uploadUrl?: string }>([
        'id' in of
          ? {
              method: 'POST',
              url: `${await atV1(of.id)}/createUploadSession`,
              headers: { 'If-Match': of.tag },
              body: { item: { '@microsoft.graph.conflictBehavior': 'replace' } },
            }
          : {
              method: 'POST',
              url: `${await namedPathV1(of.into, of.name)}:/createUploadSession`,
              body: { item: { '@microsoft.graph.conflictBehavior': of.clash } },
            },
      ]);
      const to = told!.body?.uploadUrl;
      return to ? { to: ownAddressV1(to) } : { reason: REFUSALS[told!.status] ?? 'away' };
    },
    async sendPart(to, from, total, bytes) {
      const range = `bytes ${from}-${from + bytes.length - 1}/${total}`;
      return uploadAnswerV1(
        await atAddressV1(
          to,
          { method: 'PUT', headers: { 'Content-Range': range }, body: bytes },
          PART_MS,
        ),
      );
    },
    async open(item, range) {
      return throughV1(`${await atV1(item.id)}/content`, range);
    },
    openVersion: async (id, version) =>
      throughV1(`${await atV1(id)}/versions/${encodeURIComponent(version)}/content`),
    asPdf: async (id) => throughV1(`${await atV1(id)}/content?format=pdf`),
    async pictures(ids, size) {
      const wanted = size === 'small' ? 'medium' : 'c1600x1600';
      const items = await itemsV1();
      const told = await ask<Record<string, { url?: string }>>(
        ids.map((id) => ({
          url: `${items}/${encodeURIComponent(id)}/thumbnails/0?$select=${wanted}`,
        })),
      );
      const found = new Map<string, PicturedV1>();
      await Promise.all(
        told.map(async ({ body }, index) => {
          const address = body?.[wanted]?.url;
          if (!address) return;
          try {
            const response = await atAddressV1(address, {}, OPENING_MS);
            const type = response.headers.get('Content-Type') ?? '';
            if (response.ok && /^image\/(?:jpeg|png|webp|gif)/u.test(type))
              found.set(ids[index]!, { type, bytes: await readBoundedV1(response, PICTURE_BYTES) });
            else await dropBody(response);
          } catch {
            // A file without its picture is still shown, with the one of its kind.
          }
        }),
      );
      return found;
    },
    async versions(id) {
      const { data } = await graphRequest<{
        value: (Pick<GraphItemV1, 'lastModifiedDateTime' | 'lastModifiedBy' | 'size'> & {
          id: string;
        })[];
      }>({ env, path: `${await atV1(id)}/versions` });
      return data.value.map((version, index) => ({
        id: version.id,
        at: version.lastModifiedDateTime ?? '',
        by: version.lastModifiedBy?.user?.displayName ?? null,
        size: version.size ?? 0,
        isNow: index === 0,
      }));
    },
    async changes(from) {
      const first = `/drives/${encodeURIComponent(await driveV1())}/root/delta?$select=${INDEXED}&$top=${SCANNED}`;
      const correlationId = crypto.randomUUID();
      const token = await getGraphToken(env);
      const read = (prefer: string | null): Promise<Response | null> =>
        graphFetchV1({
          url: graphUrlV1(from ?? first),
          correlationId,
          // It never waits for its turn: the reading of the grades is under the same limit.
          dependencies: {
            ...graphDefaultsV1,
            sleep: async () => {
              throw new GraphError(429, correlationId);
            },
          },
          init: {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/json',
              ...(prefer && { Prefer: prefer }),
            },
          },
        }).catch((cause: unknown) => {
          if (cause instanceof GraphError && cause.status === 410) return null;
          // Without the permission for it, it may be refused instead of left out.
          if (prefer && cause instanceof GraphError && [400, 403].includes(cause.status))
            return read(null);
          throw cause;
        });
      const response = await read(SHARING_TOO);
      if (!response) return null;
      const page = (await response.json()) as PageV1;
      const next = page['@odata.nextLink'] ?? page['@odata.deltaLink'];
      if (!next) throw new GraphError(502, correlationId);
      return {
        items: (page.value ?? []).flatMap((item) => indexedV1(item) ?? []),
        next,
        isLast: page['@odata.nextLink'] === undefined,
      };
    },
    async sharedWith(ids) {
      type Shared = { user?: { id?: string; email?: string }; group?: { id?: string } };
      const items = await itemsV1();
      const told = await ask<{
        value?: { roles?: string[]; grantedToV2?: Shared; grantedToIdentitiesV2?: Shared[] }[];
      }>(ids.map((id) => ({ url: `${items}/${encodeURIComponent(id)}/permissions` })));
      return told.map(({ status, body }) => {
        // The Secretaria is in every one of them, because the drive is theirs: with nobody at all in the answer, who
        // asked may not see it.
        if (status !== 200 || !body?.value?.length) return { people: null, status };
        const people = body.value
          .filter(({ roles }) => !roles?.includes('owner'))
          .flatMap((one) => [one.grantedToV2, ...(one.grantedToIdentitiesV2 ?? [])])
          // An account is its id. The e-mail is only for when there is none: it may pass to somebody else.
          .flatMap((one) => one?.user?.id ?? one?.group?.id ?? one?.user?.email ?? [])
          .map((one) => one.toLowerCase());
        return { people, status };
      });
    },
  };
  return drive;
}
