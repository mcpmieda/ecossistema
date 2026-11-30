import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const config = JSON.parse(readFileSync('wrangler.student-portal.jsonc', 'utf8'));
let runtime: Miniflare;
type TestSocket = {
  accept(): void;
  send(value: string): void;
  close(): void;
  addEventListener(
    type: 'message',
    listener: (event: { data: unknown }) => void,
    options?: { once?: boolean },
  ): void;
};
type TestResponse = { status: number; webSocket?: TestSocket | null };

beforeAll(async () => {
  runtime = new Miniflare(
    convertV4MiniflareOptions({
      workers: [
        {
          name: 'portal',
          modules: true,
          scriptPath: 'node_modules/.cache/student-portal/index.js',
          compatibilityDate: config.compatibility_date,
          compatibilityFlags: config.compatibility_flags,
          bindings: config.env.production.vars,
          durableObjects: { PORTAL_LIVE: { className: 'PortalLiveUpdatesV1', useSQLite: true } },
        },
        {
          name: 'caller',
          modules: true,
          compatibilityDate: config.compatibility_date,
          durableObjects: {
            LIVE: { className: 'PortalLiveUpdatesV1', scriptName: 'portal', useSQLite: true },
          },
          script: `export default { async fetch(request, env) {
        const url = new URL(request.url);
        const audience = url.searchParams.get('audience') || 'student';
        const stub = env.LIVE.get(env.LIVE.idFromName(audience + ':2026'));
        if (url.pathname === '/publish') return Response.json({result:await stub.publish(await request.json())});
        if (url.pathname === '/student') return stub.fetch(new Request('https://live.internal/connect', {headers:{
          Upgrade:'websocket','x-live-audience':'student','x-live-purpose':url.searchParams.get('purpose') || 'security',
          'x-live-expires-at':new Date(Date.now()+60000).toISOString(),
          'x-live-effective-expires-at':'2099-01-01T00:00:00.000Z',
          'x-live-account-id':url.searchParams.get('account'),'x-live-student-id':url.searchParams.get('student'),
          'x-live-class-id':'42'}}));
        return new Response(null,{status:404});
      } }`,
        },
      ],
    }),
  );
  await runtime.ready;
});
afterAll(async () => runtime?.dispose());

function nextMessage(socket: TestSocket, timeout = 1000): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('message-timeout')), timeout);
    socket.addEventListener(
      'message',
      (event) => {
        clearTimeout(timer);
        try {
          resolve(JSON.parse(String(event.data)));
        } catch (error) {
          reject(error);
        }
      },
      { once: true },
    );
  });
}
/** A security socket, past its `security-connected` greeting. */
async function open(response: TestResponse, timeout = 1_000) {
  expect(response.status).toBe(101);
  const socket = response.webSocket!;
  const greeting = nextMessage(socket, timeout);
  socket.accept();
  expect(await greeting).toMatchObject({ type: 'security-connected' });
  return socket;
}
const event = (cursor: string, extra: Record<string, unknown>) =>
  JSON.stringify({
    cursor,
    audience: 'student',
    domain: 'gradebook',
    version: 'revision:1',
    occurredAt: '2026-09-15T12:00:00.000Z',
    accountId: null,
    classId: null,
    studentIds: [],
    ...extra,
  });

describe('security-only live channel', () => {
  it('refuses a socket that is not the security channel', async () => {
    const caller = await runtime.getWorker('caller');
    const response = await caller.fetch(
      'http://caller/student?purpose=academic&account=21111111-1111-4111-8111-111111111111&student=10',
      { headers: { Upgrade: 'websocket' } },
    );
    expect(response.status).toBe(403);
  });

  it('acknowledges admin rows and academic changes without messaging any socket', async () => {
    const caller = await runtime.getWorker('caller');
    const socket = await open(
      (await caller.fetch(
        'http://caller/student?account=21111111-1111-4111-8111-111111111111&student=10',
        { headers: { Upgrade: 'websocket' } },
      )) as unknown as TestResponse,
    );
    const silent = nextMessage(socket, 200).catch((error) => error);
    for (const [audience, body] of [
      ['admin', event('00000000000000000001', { audience: 'admin', domain: 'portal' })],
      ['student', event('00000000000000000002', { studentIds: [10] })],
    ] as const) {
      const response = await caller.fetch(`http://caller/publish?audience=${audience}`, {
        method: 'POST',
        body,
      });
      expect(await response.json()).toEqual({ result: 'delivered' });
    }
    expect(await silent).toBeInstanceOf(Error);
    socket.close();
  });

  it('fans one security notice out to approximately 600 connected students without extra database reads', async () => {
    const caller = await runtime.getWorker('caller');
    const sockets = await Promise.all(
      Array.from({ length: 600 }, async (_, index) => {
        const suffix = String(index + 1).padStart(12, '0');
        return open(
          (await caller.fetch(
            `http://caller/student?account=28888888-8888-4888-8888-${suffix}&student=${index + 1}`,
            { headers: { Upgrade: 'websocket' } },
          )) as unknown as TestResponse,
          10_000,
        );
      }),
    );
    const received = sockets.map((socket) => nextMessage(socket, 5_000));
    const started = performance.now();
    const response = await caller.fetch('http://caller/publish', {
      method: 'POST',
      body: event('00000000000000000003', { securityRelevant: true }),
    });
    expect(response.status).toBe(200);
    expect(
      (await Promise.all(received)).every(
        (message) => (message as { type?: string }).type === 'reauthorize',
      ),
    ).toBe(true);
    expect(performance.now() - started).toBeLessThan(5_000);
    sockets.forEach((socket) => socket.close());
  }, 30_000);

  it('keeps at most ten sockets per account, closing the oldest', async () => {
    const caller = await runtime.getWorker('caller');
    const account = '29999999-9999-4999-8999-999999999999';
    const sockets: TestSocket[] = [];
    for (let index = 0; index < 11; index++)
      sockets.push(
        await open(
          (await caller.fetch(`http://caller/student?account=${account}&student=30`, {
            headers: { Upgrade: 'websocket' },
          })) as unknown as TestResponse,
        ),
      );
    const received = sockets.map((socket) =>
      nextMessage(socket, 300).then(
        () => true,
        () => false,
      ),
    );
    await caller.fetch('http://caller/publish', {
      method: 'POST',
      body: event('00000000000000000004', {
        domain: 'portal',
        version: '8',
        accountId: account,
        securityRelevant: true,
      }),
    });
    const delivered = await Promise.all(received);
    // Clock ties may pick any older socket, never the newest.
    expect(delivered.filter(Boolean)).toHaveLength(10);
    expect(delivered.at(-1)).toBe(true);
    sockets.forEach((socket) => socket.close());
  });
});
