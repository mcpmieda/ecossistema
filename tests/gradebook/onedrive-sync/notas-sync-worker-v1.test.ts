// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  newLinkFileV1,
  type LinkFileV1,
} from '../../../server/gradebook/onedrive-sync/links/link-rules-v1';
import type { LinkRefreshResultV1 } from '../../../server/gradebook/onedrive-sync/links/run-link-refresh-v1';
import {
  acknowledgedLinkWriteV1,
  DEFAULT_SYNC_SETTINGS_V1,
  newSyncFileV1,
  observeFileV1,
  type SyncFileV1,
} from '../../../server/gradebook/onedrive-sync/sync-rules-v1';

const graph = vi.hoisted(() => ({
  graphDriveIdV1: vi.fn(),
  graphFolderChildrenV1: vi.fn(),
  graphFolderWorkbooksV1: vi.fn(),
  graphCreateDriveSubscriptionV1: vi.fn(),
  graphDeleteSubscriptionV1: vi.fn(),
}));
vi.mock('../../../server/gradebook/onedrive-sync/graph-drive-v1', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  ...graph,
}));

vi.mock('cloudflare:workers', () => {
  class Base {
    constructor(
      protected ctx: unknown,
      protected env: unknown,
    ) {}
  }
  return { WorkerEntrypoint: Base, DurableObject: Base };
});

const {
  default: worker,
  handleAdminV1,
  handleNotificationV1,
  handleReadRequestV1,
  handlePortalScheduledRequestV1,
  emptyBinsV1,
  runPortalScheduledV1,
  sameSecretV1,
} = await import('../../../workers/notas-onedrive-sync/index');
const { NotasSyncCoordinatorV1, maxWorkbookBytesV1, readFileV1, runsOlderCodeV1 } =
  await import('../../../server/gradebook/onedrive-sync/sync-coordinator-v1');
type Env = Parameters<typeof handleNotificationV1>[1];

function coordinatorMock() {
  const status = {
    settings: { enabled: false, paused: false, maxParallel: 6 },
    activeYear: null,
    sources: [],
    parallelCeiling: 6,
    breakerUntil: null,
    webhook: { active: false, expiresAt: null },
    lastDeltaAt: null,
    files: [],
    links: { enabled: false, targets: [], files: [] },
    events: [],
  };
  const stub = {
    notify: vi.fn(async () => undefined),
    tick: vi.fn(async () => undefined),
    status: vi.fn(async () => status),
    control: vi.fn(async () => status),
  };
  const namespace = { idFromName: vi.fn(() => 'id'), get: vi.fn(() => stub) };
  return { stub, namespace };
}

function envV1(extra: Partial<Env> = {}): Env {
  return {
    TENANT_ID: '00000000-0000-4000-8000-000000000001',
    GRAPH_CLIENT_ID: '00000000-0000-4000-8000-000000000002',
    NOTAS_SITE_ID: 'synthetic-site',
    NOTAS_SYNC_CLIENT_STATE: 'synthetic-client-state',
    ...extra,
  };
}
const origin = 'https://notas-onedrive-sync.example.test';
const context = () => {
  const work: Promise<unknown>[] = [];
  return {
    work,
    ctx: {
      waitUntil: (promise: Promise<unknown>) => work.push(promise),
    } as unknown as ExecutionContext,
  };
};
const call = (request: Request, env: Env, ctx = context().ctx) =>
  worker.fetch(request as Request<unknown, IncomingRequestCfProperties>, env, ctx);
const admin = { id: '00000000-0000-4000-8000-000000000003', name: 'Administração Sintética' };

describe('Notas OneDrive sync Worker', () => {
  it('answers the Graph validation handshake with the token as plain text', async () => {
    const response = await handleNotificationV1(
      new Request(`${origin}/graph/notificacoes?validationToken=abc%20123`, { method: 'POST' }),
      envV1(),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('text/plain');
    expect(await response.text()).toBe('abc 123');
  });

  it('echoes only a short printable token and refuses oversized notifications (issue #1426, 23)', async () => {
    const long = await call(
      new Request(`${origin}/graph/notificacoes?validationToken=${'a'.repeat(1025)}`, {
        method: 'POST',
      }),
      envV1(),
    );
    expect(long.status).toBe(400);
    const echoed = await call(
      new Request(`${origin}/graph/notificacoes?validationToken=ok`, { method: 'POST' }),
      envV1(),
    );
    expect(echoed.headers.get('X-Content-Type-Options')).toBe('nosniff');
    const { stub, namespace } = coordinatorMock();
    const big = await call(
      new Request(`${origin}/graph/notificacoes`, {
        method: 'POST',
        body: JSON.stringify({
          value: [{ clientState: 'synthetic-client-state', pad: 'x'.repeat(70_000) }],
        }),
      }),
      envV1({ NOTAS_SYNC: namespace as never }),
    );
    expect(big.status).toBe(413);
    expect(stub.notify).not.toHaveBeenCalled();
  });

  it('wakes the coordinator only for notifications with the right client state', async () => {
    for (const [clientState, wakes] of [
      ['synthetic-client-state', true],
      ['forged', false],
    ] as const) {
      const { stub, namespace } = coordinatorMock();
      const { ctx, work } = context();
      const response = await call(
        new Request(`${origin}/graph/notificacoes`, {
          method: 'POST',
          body: JSON.stringify({ value: [{ clientState, subscriptionId: 's' }] }),
        }),
        envV1({ NOTAS_SYNC: namespace as never }),
        ctx,
      );
      await Promise.all(work);
      expect(response.status).toBe(202);
      expect(stub.notify).toHaveBeenCalledTimes(wakes ? 1 : 0);
    }
  });

  it('has no public route to operate the sync', async () => {
    for (const [method, path] of [
      ['POST', '/sonda'],
      ['GET', '/status'],
      ['POST', '/controle'],
      ['GET', '/'],
    ] as const) {
      expect(
        (await call(new Request(`${origin}${path}`, { method }), envV1())).status,
        `${method} ${path}`,
      ).toBe(404);
    }
  });

  it('admin entry: validates the request and records who changed what', async () => {
    const { stub, namespace } = coordinatorMock();
    const env = envV1({ NOTAS_SYNC: namespace as never });
    expect(await handleAdminV1(env, admin, { action: 'status' })).toMatchObject({
      state: 'status',
    });
    expect(await handleAdminV1(env, admin, { action: 'pause' })).toMatchObject({ state: 'status' });
    expect(stub.control).toHaveBeenCalledWith({ action: 'pause' }, admin);
    expect(await handleAdminV1(env, admin, { action: 'drop' })).toMatchObject({
      state: 'invalid-request',
    });
    expect(await handleAdminV1(env, admin, { action: 'set-wait', seconds: 5 })).toMatchObject({
      state: 'invalid-request',
    });
    expect(await handleAdminV1(env, { id: '', name: '' }, { action: 'status' })).toMatchObject({
      state: 'invalid-request',
    });
  });

  it('admin entry: a coordinator failure is reported as unavailable, and logged', async () => {
    const { stub, namespace } = coordinatorMock();
    stub.status.mockRejectedValueOnce(new Error('down'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      expect(
        await handleAdminV1(envV1({ NOTAS_SYNC: namespace as never }), admin, { action: 'status' }),
      ).toMatchObject({ state: 'unavailable' });
      expect(error).toHaveBeenCalledWith(
        expect.stringContaining('"event":"notas-sync-admin-failed"'),
      );
      expect(error).toHaveBeenCalledWith(expect.stringContaining('"action":"status"'));
    } finally {
      error.mockRestore();
    }
  });

  it('admin entry: the folder picker lists a folder once (sub-folders and workbooks)', async () => {
    graph.graphDriveIdV1.mockResolvedValueOnce('d');
    graph.graphFolderChildrenV1.mockResolvedValueOnce({
      folders: [{ id: 'f1', name: 'PASTA SINTÉTICA', childFolders: 0 }],
      workbooks: [{ id: 'w1', name: 'SINTETICO.xlsb', size: 10 }],
    });
    expect(await handleAdminV1(envV1(), admin, { action: 'folders', parentId: null })).toEqual({
      contractVersion: 1,
      state: 'folders',
      parentId: null,
      folders: [{ id: 'f1', name: 'PASTA SINTÉTICA', childFolders: 0 }],
      files: [{ id: 'w1', name: 'SINTETICO.xlsb', size: 10 }],
    });
    expect(graph.graphFolderChildrenV1).toHaveBeenCalledWith(expect.anything(), 'd', null);
  });

  const cronAt = (time: string) =>
    ({
      scheduledTime: Date.parse(`2026-12-24T${time}:00-03:00`),
    }) as ScheduledController;

  it('asks for the copy of the school on the cron, once a day', async () => {
    const { ctx, work } = context();
    const list = vi.fn(async () => ({
      objects: [{ key: 'banco/2026-12-24.zip', size: 1, uploaded: new Date() }],
      truncated: false,
    }));
    const env = envV1({ COPIA: { list, put: vi.fn(), delete: vi.fn() } });
    await worker.scheduled(cronAt('03:11'), env, ctx);
    await Promise.all(work);
    expect(list).not.toHaveBeenCalled();
    await worker.scheduled(cronAt('03:10'), env, ctx);
    await Promise.all(work);
    expect(list).toHaveBeenCalledOnce();
    expect(env.COPIA!.put).not.toHaveBeenCalled();
  });

  it('looks at the bin of the teachers once a night, and waits for the next when it cannot', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const at = (time: string) => emptyBinsV1(envV1(), cronAt(time).scheduledTime);
    expect([await at('03:49'), await at('03:51'), await at('15:50')]).toEqual([
      'not-now',
      'not-now',
      'not-now',
    ]);
    expect(log).not.toHaveBeenCalled();
    // Without the database.
    expect(await at('03:50')).toBe('failed');
    expect(log.mock.calls[0]![0]).toContain('teachers-cloud-bins-failed');
    log.mockRestore();
  });

  it('runs the coordinator tick on the cron', async () => {
    const { stub, namespace } = coordinatorMock();
    const { ctx, work } = context();
    await worker.scheduled(cronAt('03:11'), envV1({ NOTAS_SYNC: namespace as never }), ctx);
    await Promise.all(work);
    expect(stub.tick).toHaveBeenCalledOnce();
  });

  it('the cron tells the coordinator its own code version', async () => {
    const { stub, namespace } = coordinatorMock();
    const { ctx, work } = context();
    const version = { id: 'v2', tag: '', timestamp: '2026-11-14T16:00:00Z' };
    await worker.scheduled(
      cronAt('03:11'),
      envV1({ NOTAS_SYNC: namespace as never, CF_VERSION_METADATA: version }),
      ctx,
    );
    await Promise.all(work);
    expect(stub.tick).toHaveBeenCalledWith({ id: 'v2', timestamp: '2026-11-14T16:00:00Z' });
  });

  it('compares secrets without accepting an empty expected value', () => {
    expect(sameSecretV1('a', 'a')).toBe(true);
    expect(sameSecretV1('a', 'b')).toBe(false);
    expect(sameSecretV1('ab', 'a')).toBe(false);
    expect(sameSecretV1('', '')).toBe(false);
  });
});

describe('read through the public address (next to the database)', () => {
  const token = 'r'.repeat(40);
  const input = {
    driveId: 'd',
    itemId: 'i',
    name: 'synthetic.xlsb',
    hash: null,
    modifiedAt: '2026-11-14T10:00:00Z',
    maxBytes: 1,
    expectedYear: 2026,
  };
  const result = {
    outcome: 'applied',
    code: null,
    readHash: null,
    readMs: 1,
    savedToWrittenMs: 1,
  } as const;
  const post = (auth: string | null, body: unknown = input) =>
    new Request(`${origin}/ler`, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: auth === null ? {} : { Authorization: `Bearer ${auth}` },
    });

  it('refuses without the secret, with a wrong one or when the Worker has none', async () => {
    const read = vi.fn(async () => result);
    expect(
      (await handleReadRequestV1(post(null), envV1({ NOTAS_SYNC_READ_TOKEN: token }), read)).status,
    ).toBe(401);
    expect(
      (
        await handleReadRequestV1(
          post('x'.repeat(40)),
          envV1({ NOTAS_SYNC_READ_TOKEN: token }),
          read,
        )
      ).status,
    ).toBe(401);
    expect((await handleReadRequestV1(post(''), envV1(), read)).status).toBe(401);
    expect(
      (await handleReadRequestV1(post('short'), envV1({ NOTAS_SYNC_READ_TOKEN: 'short' }), read))
        .status,
    ).toBe(401);
    expect(
      (
        await handleReadRequestV1(
          post(token, { name: 1 }),
          envV1({ NOTAS_SYNC_READ_TOKEN: token }),
          read,
        )
      ).status,
    ).toBe(400);
    expect(read).not.toHaveBeenCalled();
  });

  it('reads with the secret', async () => {
    const read = vi.fn(async () => result);
    const response = await handleReadRequestV1(
      post(token),
      envV1({ NOTAS_SYNC_READ_TOKEN: token }),
      read,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(result);
    expect(read).toHaveBeenCalledWith(input);
  });

  const self = () => ({ fetch: vi.fn(async () => Response.json({ ...result, code: 'SELF' })) });
  const env = (reader: ReturnType<typeof self>) => ({
    SELF: reader,
    NOTAS_SYNC_PUBLIC_URL: origin,
    NOTAS_SYNC_READ_TOKEN: token,
  });

  it('the coordinator reads through the public address when it can', async () => {
    const reader = self();
    const publicFetch = vi.fn(async () => Response.json(result));
    expect(await readFileV1(env(reader), input, publicFetch as unknown as typeof fetch)).toEqual(
      result,
    );
    expect(publicFetch).toHaveBeenCalledWith(
      `${origin}/ler`,
      expect.objectContaining({ method: 'POST' }),
    );
    expect(reader.fetch).not.toHaveBeenCalled();
  });

  it('falls back to SELF only when the public read was refused before reading', async () => {
    const reader = self();
    const refused = vi.fn(async () => new Response(null, { status: 401 }));
    expect((await readFileV1(env(reader), input, refused as unknown as typeof fetch)).code).toBe(
      'SELF',
    );
    const failed = vi.fn(async () => new Response(null, { status: 500 }));
    await expect(readFileV1(env(self()), input, failed as unknown as typeof fetch)).rejects.toThrow(
      'http-500',
    );
    const noToken = self();
    expect(
      (await readFileV1({ SELF: noToken }, input, refused as unknown as typeof fetch)).code,
    ).toBe('SELF');
  });
});

describe('Student Portal minute of work, next to the database', () => {
  const token = 'p'.repeat(40);
  const scheduler = (ok = true) => ({
    run: vi.fn(async () => ok),
    backupTables: async () => [],
    backupPhotos: async () => [],
  });
  const env = (portal: ReturnType<typeof scheduler> | undefined, extra: Partial<Env> = {}) =>
    envV1({
      NOTAS_SYNC_PUBLIC_URL: origin,
      NOTAS_SYNC_READ_TOKEN: token,
      PORTAL_SCHEDULER: portal,
      ...extra,
    });
  const answer = (status: number) => vi.fn(async () => new Response(null, { status }));

  it('asks its own address first; the Portal is not called from here', async () => {
    const portal = scheduler();
    const publicFetch = answer(204);
    expect(
      await runPortalScheduledV1(env(portal), 60_000, publicFetch as unknown as typeof fetch),
    ).toBe('nearby');
    const [url, init] = publicFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${origin}/portal-agendado`);
    expect(init.body).toBe(JSON.stringify({ scheduledTime: 60_000 }));
    expect(portal.run).not.toHaveBeenCalled();
  });

  it('runs it from here when the address refuses before working or there is no secret', async () => {
    for (const status of [401, 404, 405]) {
      const portal = scheduler();
      expect(
        await runPortalScheduledV1(env(portal), 1, answer(status) as unknown as typeof fetch),
      ).toBe('here');
      expect(portal.run).toHaveBeenCalledWith(1);
    }
    const portal = scheduler();
    expect(
      await runPortalScheduledV1(
        env(portal, { NOTAS_SYNC_READ_TOKEN: undefined }),
        2,
        answer(204) as unknown as typeof fetch,
      ),
    ).toBe('here');
    expect(
      await runPortalScheduledV1(env(undefined), 2, answer(204) as unknown as typeof fetch),
    ).toBe('off');
  });

  it('does not repeat a minute that may have started', async () => {
    const portal = scheduler();
    expect(await runPortalScheduledV1(env(portal), 1, answer(500) as unknown as typeof fetch)).toBe(
      'failed',
    );
    const thrown = vi.fn(async () => {
      throw new Error('timeout');
    });
    expect(await runPortalScheduledV1(env(portal), 1, thrown as unknown as typeof fetch)).toBe(
      'failed',
    );
    expect(portal.run).not.toHaveBeenCalled();
  });

  it('the route needs the secret and a finite time', async () => {
    const post = (auth: string, body: unknown) =>
      new Request(`${origin}/portal-agendado`, {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { Authorization: `Bearer ${auth}` },
      });
    const portal = scheduler();
    expect(
      (
        await handlePortalScheduledRequestV1(
          post('x'.repeat(40), { scheduledTime: 1 }),
          env(portal),
        )
      ).status,
    ).toBe(401);
    expect(
      (await handlePortalScheduledRequestV1(post(token, { scheduledTime: 'x' }), env(portal)))
        .status,
    ).toBe(400);
    expect(portal.run).not.toHaveBeenCalled();
    expect(
      (await handlePortalScheduledRequestV1(post(token, { scheduledTime: 120_000 }), env(portal)))
        .status,
    ).toBe(204);
    expect(portal.run).toHaveBeenCalledWith(120_000);
  });
});

it('takes the notice of the tests with the clock ahead by POST, and only from GitHub', async () => {
  const ask = (method: string) =>
    worker.fetch(
      new Request(`${origin}/bateria-falhou`, { method }) as Parameters<typeof worker.fetch>[0],
      envV1(),
      context().ctx,
    );
  expect((await ask('POST')).status).toBe(401);
  expect((await ask('GET')).status).toBe(404);
});

describe('a coordinator left on older code after a deploy', () => {
  const older = { id: 'v1', timestamp: '2026-11-14T14:00:00Z' };
  const newer = { id: 'v2', timestamp: '2026-11-14T16:00:00Z' };
  it('restarts only when the caller runs a later deploy', () => {
    expect(runsOlderCodeV1(older, newer)).toBe(true);
    expect(runsOlderCodeV1(newer, older)).toBe(false);
    expect(runsOlderCodeV1(newer, newer)).toBe(false);
  });
  it('never restarts without both versions', () => {
    expect(runsOlderCodeV1(undefined, newer)).toBe(false);
    expect(runsOlderCodeV1(older, undefined)).toBe(false);
    expect(runsOlderCodeV1({ id: 'x', timestamp: 'bad' }, newer)).toBe(false);
  });
});

/** A real coordinator over a storage that only records the first word of each statement. */
function coordinatorV1() {
  const statements: string[] = [];
  const exec = (query: string) => {
    statements.push(query.trim().split(/\s/u)[0]!);
    return { toArray: () => [] };
  };
  const coordinator = new NotasSyncCoordinatorV1(
    { storage: { sql: { exec } } } as unknown as DurableObjectState,
    {} as ConstructorParameters<typeof NotasSyncCoordinatorV1>[1],
  );
  statements.length = 0;
  return { coordinator, statements };
}

it('keeps the notice of "Coletar agora" only while a request can wait', () => {
  const meta = new Map<string, unknown>();
  const exec = (query: string, key: string, value: unknown) => {
    if (query.startsWith('INSERT INTO meta')) meta.set(key, value);
    return {
      toArray: () =>
        query.startsWith('SELECT value') && meta.has(key) ? [{ value: meta.get(key) }] : [],
    };
  };
  const coordinator = new NotasSyncCoordinatorV1(
    { storage: { sql: { exec } } } as unknown as DurableObjectState,
    {} as ConstructorParameters<typeof NotasSyncCoordinatorV1>[1],
  );
  vi.useFakeTimers();
  try {
    expect(coordinator.collectionNotice()).toBe(false);
    coordinator.setCollectionNotice(true);
    expect(coordinator.collectionNotice()).toBe(true);
    coordinator.setCollectionNotice(false);
    expect(coordinator.collectionNotice()).toBe(false);
    coordinator.setCollectionNotice(true);
    vi.advanceTimersByTime(15 * 60_000);
    expect(coordinator.collectionNotice()).toBe(false);
  } finally {
    vi.useRealTimers();
  }
});

describe('database write line of the coordinator (issue #1426, 30)', () => {
  const line = () => coordinatorV1().coordinator;

  it('hands the turn in order and nobody cuts in between', async () => {
    const coordinator = line();
    const first = await coordinator.beginWrite();
    const order: string[] = [];
    const second = coordinator.beginWrite().then((token) => {
      order.push('second');
      return token;
    });
    const third = coordinator.beginWrite().then((token) => {
      order.push('third');
      return token;
    });
    coordinator.endWrite(first);
    coordinator.endWrite(await second);
    await third;
    expect(order).toEqual(['second', 'third']);
  });

  it('a turn never given back passes to the first waiting, and the late return is ignored', async () => {
    vi.useFakeTimers();
    try {
      const coordinator = line();
      const dead = await coordinator.beginWrite();
      let taken: string | null = null;
      void coordinator.beginWrite().then((token) => {
        taken = token;
      });
      // The turn is taken over after 45 s without being given back (issue #1450, 4; was 120 s).
      await vi.advanceTimersByTimeAsync(46_000);
      expect(taken).not.toBeNull();
      coordinator.endWrite(dead);
      let next: string | null = null;
      void coordinator.beginWrite().then((token) => {
        next = token;
      });
      await vi.advanceTimersByTimeAsync(0);
      expect(next).toBeNull();
      coordinator.endWrite(taken!);
      await vi.advanceTimersByTimeAsync(0);
      expect(next).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('a teacher workbook written by the links refresh (#1541)', () => {
  const written = (writtenHash: string | null): LinkRefreshResultV1 => ({
    outcome: 'written',
    code: null,
    sources: [],
    sourceHashes: {},
    unavailableLinks: 0,
    changedCells: 2,
    seen: { name: 'NOTAS SINTETICAS.xlsb', hash: 'h1', modifiedAt: 't1' },
    written: { hash: writtenHash, modifiedAt: 't2' },
    ms: 1,
  });
  const observed = {
    id: 'w1',
    name: 'NOTAS SINTETICAS.xlsb',
    size: 10,
    modifiedAt: 't1',
    hash: 'h1',
    deleted: false,
  };
  const read = (extra: Partial<SyncFileV1> = {}): SyncFileV1 => ({
    ...newSyncFileV1(observed),
    processedHash: 'h1',
    ...extra,
  });

  it('is not read again when its grades were already read at the version written over', () => {
    const saved = acknowledgedLinkWriteV1(read(), written('h2'));
    expect(saved).toMatchObject({
      hash: 'h2',
      processedHash: 'h2',
      modifiedAt: 't2',
      state: 'idle',
    });
    // The save OneDrive then reports is the one already accounted for.
    const after = { ...observed, modifiedAt: 't2', hash: 'h2' };
    expect(observeFileV1(saved!, after, 0)).toMatchObject({ state: 'idle' });
  });

  it('is read as usual in any other case', () => {
    for (const file of [
      read({ processedHash: 'h0' }),
      read({ state: 'pending' }),
      read({ removed: true }),
      null,
    ])
      expect(acknowledgedLinkWriteV1(file, written('h2'))).toBeNull();
    expect(acknowledgedLinkWriteV1(read(), written(null))).toBeNull();
  });

  it('is read again when the refresh recalculated cells the grades are read from', () => {
    const recalc = (cells: number) => ({ cells, skipped: 0, mismatches: 0, note: null });
    expect(acknowledgedLinkWriteV1(read(), { ...written('h2'), recalc: recalc(40) })).toBeNull();
    // Recalculation on, but nothing to write: the save is still the links' own.
    expect(acknowledgedLinkWriteV1(read(), { ...written('h2'), recalc: recalc(0) })).toMatchObject({
      processedHash: 'h2',
    });
  });
});

describe('records of workbooks with links that left (audit BD-013)', () => {
  const coordinator = () => {
    const { coordinator, statements } = coordinatorV1();
    const save = (file: LinkFileV1) => coordinator['saveLinkFile'](file);
    return { save, statements };
  };
  const link = newLinkFileV1(
    { id: 'w1', name: 'NOTAS SINTETICAS.xlsb', hash: 'h1', modifiedAt: 't1' },
    'folder',
    0,
  );

  it('a removed workbook leaves the storage once no refresh of it runs', () => {
    const { save, statements } = coordinator();
    save(link);
    save({ ...link, removed: true, state: 'working' });
    save({ ...link, removed: true, state: 'idle' });
    save({ ...link, removed: true, state: 'pending' });
    expect(statements).toEqual(['INSERT', 'INSERT', 'DELETE', 'DELETE']);
  });
});

describe('preview of a folder: the Graph notice test', () => {
  const preview = (extra: Partial<Env> = {}) =>
    handleAdminV1(envV1({ NOTAS_SYNC_PUBLIC_URL: origin, ...extra }), admin, {
      action: 'preview',
      folderId: 'x',
      testWebhook: true,
    });
  const accepted = async (answer: Promise<unknown>) =>
    ((await answer) as { preview: { webhook: { accepted: boolean | null } } }).preview.webhook
      .accepted;

  it('a subscription Graph accepted is "aceito" even when deleting it fails, and that is logged', async () => {
    graph.graphDriveIdV1.mockResolvedValue('d');
    graph.graphFolderWorkbooksV1.mockResolvedValue([]);
    graph.graphCreateDriveSubscriptionV1.mockResolvedValueOnce({
      id: 's',
      expirationDateTime: '2026-11-30T12:00:00Z',
    });
    graph.graphDeleteSubscriptionV1.mockRejectedValueOnce(new Error('Graph request failed (500)'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      expect(await accepted(preview())).toBe(true);
      expect(graph.graphDeleteSubscriptionV1).toHaveBeenCalledWith(expect.anything(), 's');
      expect(error).toHaveBeenCalledWith(
        expect.stringContaining('notas-sync-webhook-test-delete-failed'),
      );
    } finally {
      error.mockRestore();
    }
  });

  it('a subscription Graph refused is "recusado"; without the public address it is not tested', async () => {
    graph.graphDriveIdV1.mockResolvedValue('d');
    graph.graphFolderWorkbooksV1.mockResolvedValue([]);
    graph.graphCreateDriveSubscriptionV1.mockRejectedValueOnce(
      new Error('Graph request failed (400)'),
    );
    expect(await accepted(preview())).toBe(false);
    expect(await accepted(preview({ NOTAS_SYNC_PUBLIC_URL: undefined }))).toBeNull();
  });
});

describe('workbook size limit (NOTAS_MAX_WORKBOOK_BYTES)', () => {
  it('the preview and the coordinator read it the same way: a positive whole number, else 8 MiB', () => {
    expect(maxWorkbookBytesV1('8388608')).toBe(8_388_608);
    expect(maxWorkbookBytesV1('1e3')).toBe(1000);
    for (const value of ['-1', '0', '0.5', 'abc', '', undefined])
      expect(maxWorkbookBytesV1(value), String(value)).toBe(8 * 1024 * 1024);
  });
});

describe('"Ler agora" on a workbook that left its folder (audit BUG-012)', () => {
  it('is not put back in line: nothing would ever read it', async () => {
    const removed: SyncFileV1 = {
      ...newSyncFileV1({
        id: 'w1',
        name: 'NOTAS SINTETICAS.xlsb',
        size: 10,
        modifiedAt: 't1',
        hash: 'h1',
        deleted: false,
      }),
      removed: true,
    };
    const saveFile = vi.fn();
    const proto = NotasSyncCoordinatorV1.prototype as unknown as Record<string, unknown>;
    const self = {
      settings: () => DEFAULT_SYNC_SETTINGS_V1,
      file: () => removed,
      saveFile,
      event: vi.fn(),
      wakeAt: vi.fn(async () => undefined),
      status: () => ({}),
    };
    const control = (proto.control as (...args: unknown[]) => Promise<unknown>).bind(self);
    await control({ action: 'read-now', fileId: 'w1' }, admin);
    expect(saveFile).not.toHaveBeenCalled();
    self.file = () => ({ ...removed, removed: false });
    await control({ action: 'read-now', fileId: 'w1' }, admin);
    expect(saveFile).toHaveBeenCalledWith(
      expect.objectContaining({ state: 'pending', processedHash: null }),
    );
  });
});

describe('a coordinator that never kept its drive (the first panel kept it only in `location`)', () => {
  /** The coordinator over an in-memory copy of its SQLite tables and alarm. */
  function coordinatorWithoutDrive(read: (url: string, init: RequestInit) => Promise<Response>) {
    const tables: Record<string, Map<string, string>> = {
      meta: new Map(),
      files: new Map(),
      links: new Map(),
    };
    const events: string[] = [];
    const exec = (query: string, ...args: unknown[]) => {
      const table = /(?:FROM|INTO) (\w+)/.exec(query)![1]!;
      let rows: { value: string; data: string }[] = [];
      if (table === 'events') {
        if (query.startsWith('INSERT')) events.push(String(args[1]));
      } else if (query.startsWith('INSERT')) tables[table]!.set(String(args[0]), String(args[1]));
      else if (query.startsWith('DELETE')) tables[table]!.delete(String(args[0]));
      else {
        const values = args.length > 0 ? [tables[table]!.get(String(args[0]))] : [];
        rows = (args.length > 0 ? values : [...tables[table]!.values()])
          .filter((value): value is string => value !== undefined)
          .map((value) => ({ value, data: value }));
      }
      return { toArray: () => rows };
    };
    const storage = {
      alarm: null as number | null,
      sql: { exec },
      getAlarm: async () => storage.alarm,
      setAlarm: async (at: number) => {
        storage.alarm = at;
      },
    };
    const coordinator = Object.assign(Object.create(NotasSyncCoordinatorV1.prototype) as object, {
      ctx: { storage },
      env: envV1({ SELF: { fetch: read } } as unknown as Partial<Env>),
      inflight: new Set(),
      writer: null,
      writeQueue: [],
    }) as unknown as { alarm(): Promise<void> };
    const now = Date.now();
    const meta = (key: string, value: unknown) => tables.meta!.set(key, JSON.stringify(value));
    meta('settings', { enabled: true, paused: false });
    meta('sources', {
      s1: { itemId: 's1', kind: 'folder', path: '/Notas', year: 2026, setBy: admin.name, setAt: 0 },
    });
    meta('location', { driveId: 'd-old' });
    meta('deltaLink', 'https://graph.example.test/delta?token=1');
    meta('lastDeltaAt', now);
    const due: SyncFileV1 = {
      ...newSyncFileV1({
        id: 'w1',
        name: 'NOTAS SINTETICAS.xlsb',
        size: 10,
        modifiedAt: 't1',
        hash: 'h1',
        deleted: false,
      }),
      sourceId: 's1',
      year: 2026,
      state: 'pending',
      dueAt: now - 1,
    };
    tables.files!.set(due.id, JSON.stringify(due));
    const file = () => JSON.parse(tables.files!.get(due.id)!) as SyncFileV1;
    return { coordinator, storage, events, file, now };
  }

  it('waits for the drive (after the Graph wait) instead of waking again at once, then reads', async () => {
    const read = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
      Response.json({
        outcome: 'no-changes',
        code: null,
        readHash: 'h1',
        readMs: 1,
        savedToWrittenMs: null,
      }),
    );
    const { coordinator, storage, events, file, now } = coordinatorWithoutDrive(read);
    graph.graphDriveIdV1.mockClear();
    graph.graphDriveIdV1.mockRejectedValueOnce(
      Object.assign(new Error('Graph request failed (503)'), { status: 503 }),
    );
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.useFakeTimers({ toFake: ['Date'], now });
    try {
      await coordinator.alarm();
      const retryAt = storage.alarm!;
      expect(retryAt).toBeGreaterThanOrEqual(now + 60_000);
      expect(events).toContain('graph-error');
      // Woken early anyway (a command, the cron): still no alarm before the Graph wait ends.
      storage.alarm = null;
      await coordinator.alarm();
      expect(storage.alarm).toBe(retryAt);
      expect(graph.graphDriveIdV1).toHaveBeenCalledTimes(1);
      expect(read).not.toHaveBeenCalled();
      expect(file().state).toBe('pending');

      vi.setSystemTime(retryAt);
      graph.graphDriveIdV1.mockResolvedValueOnce('d1');
      storage.alarm = null;
      await coordinator.alarm();
      expect(read).toHaveBeenCalledTimes(1);
      expect(JSON.parse(String(read.mock.calls[0]![1].body))).toMatchObject({
        driveId: 'd1',
        itemId: 'w1',
      });
      expect(file()).toMatchObject({ state: 'idle', lastOutcome: 'no-changes' });
      expect(storage.alarm).toBeNull();
    } finally {
      vi.useRealTimers();
      log.mockRestore();
    }
  });
});

describe('e-mail to the school when the OneDrive stops being read', () => {
  /** A real coordinator over an in-memory `meta` table; events only keep their kind. */
  const coordinator = (email: { send: ReturnType<typeof vi.fn> }) => {
    const meta = new Map<string, string>();
    const events: string[] = [];
    const exec = (query: string, ...args: unknown[]) => {
      const rows: Array<{ value: string }> = [];
      if (query.startsWith('SELECT value FROM meta')) {
        const value = meta.get(String(args[0]));
        if (value !== undefined) rows.push({ value });
      } else if (query.startsWith('INSERT INTO meta')) meta.set(String(args[0]), String(args[1]));
      else if (query.startsWith('INSERT INTO events')) events.push(String(args[1]));
      return { toArray: () => rows };
    };
    const instance = new NotasSyncCoordinatorV1(
      { storage: { sql: { exec } } } as unknown as DurableObjectState,
      { ALERT_EMAIL: email } as unknown as ConstructorParameters<typeof NotasSyncCoordinatorV1>[1],
    );
    const set = (key: string, value: unknown) => meta.set(key, JSON.stringify(value));
    set('settings', { enabled: true, paused: false });
    set('sources', { s: { itemId: 's', kind: 'folder', path: 'Sintética', year: 2026 } });
    const notice = (now: number) =>
      (instance as unknown as { noticeStale(now: number): Promise<void> }).noticeStale(now);
    return { notice, set, events, meta };
  };
  const hour = 60 * 60_000;
  const start = Date.UTC(2026, 11, 20, 12, 0);

  it('sends one notice after 6 hours without reading, none more, and one when it reads again', async () => {
    const email = { send: vi.fn(async (_message: unknown) => ({ messageId: 'synthetic' })) };
    const { notice, set, events } = coordinator(email);
    set('lastDeltaAt', start);
    await notice(start + 5 * hour);
    expect(email.send).not.toHaveBeenCalled();
    await notice(start + 7 * hour);
    await notice(start + 7 * hour + 60_000);
    await notice(start + 20 * hour);
    expect(email.send).toHaveBeenCalledTimes(1);
    expect(email.send.mock.calls[0]![0]).toMatchObject({
      to: 'secretaria@escolaieda.com',
      subject: 'Aviso do sistema: as planilhas de notas não estão sendo lidas',
    });
    set('lastDeltaAt', start + 21 * hour);
    await notice(start + 21 * hour);
    await notice(start + 21 * hour + 60_000);
    expect(email.send).toHaveBeenCalledTimes(2);
    expect(email.send.mock.calls[1]![0]).toMatchObject({
      subject: 'Aviso do sistema: as planilhas de notas voltaram a ser lidas',
    });
    expect(events).toEqual(['stale-notice', 'stale-notice-back']);
  });

  it('after a failed send, waits an hour before trying again instead of every minute', async () => {
    const email = {
      send: vi.fn(async (_message: unknown) => Promise.reject(new Error('synthetic'))),
    };
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const { notice, set } = coordinator(email);
      set('lastDeltaAt', start);
      await notice(start + 7 * hour);
      await notice(start + 7 * hour + 30 * 60_000);
      expect(email.send).toHaveBeenCalledTimes(1);
      await notice(start + 8 * hour + 60_000);
      expect(email.send).toHaveBeenCalledTimes(2);
    } finally {
      error.mockRestore();
    }
  });
});
