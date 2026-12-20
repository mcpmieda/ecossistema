import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  noStoreJsonV1,
  readBoundedJson,
} from '../../http/security';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import {
  COUNCIL_LIVE_ALPHABET_V1,
  COUNCIL_LIVE_LIMITS_V1,
  councilLiveChairSchemaV1,
  councilLiveCodeV1,
  councilLiveCommandSchemaV1,
  councilLiveJoinSchemaV1,
  councilLiveVoteSchemaV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import { COUNCIL_LIVE_EXTRAS_KEY_V1 } from '../../../shared/gradebook-contracts/council/council-live-basics-v1';

/*
 * The Conselho ao vivo's doors (BN-DEC-062). The coordinator's, signed in with Desempenho, drive
 * the room; the phones', without an account, carry only a seat cookie the room itself issued. Both
 * reach the room (a Durable Object of the Portal's Worker, bound here as COUNCIL_ROOM) and nothing
 * else: no database, no other student than the one the coordinator shows. The school has one room
 * at a time (BN-DEC-073): every coordinator, whatever the account, opens and drives that one, so
 * the votes are never split between rooms.
 */

export const COUNCIL_LIVE_PATH_V1 = '/api/gradebook/council-live';
export const COUNCIL_LIVE_SOCKET_PATH_V1 = '/api/gradebook/council-live/socket';
export const COUNCIL_LIVE_PHONE_PREFIX_V1 = '/api/council-live/';
const SEAT_COOKIE_V1 = '__Host-council_seat';
/** The owner every coordinator's request carries: the school's, not an account's. */
const SCHOOL_OWNER_V1 = 'school';
/** The object that keeps the code of the school's room (no room in it). */
const SCHOOL_POINTER_V1 = 'school';
/** Bodies: the coordinator's card carries a small photo; a phone's, a name or a vote. */
const COMMAND_BYTES_V1 = 96_000;
const PHONE_BYTES_V1 = 1024;

type RoomStubV1 = { fetch(input: string, init?: RequestInit): Promise<Response> };
type RoomNamespaceV1 = { idFromName(name: string): unknown; get(id: unknown): RoomStubV1 };

function roomOfV1(env: RuntimeEnv, code: string): RoomStubV1 {
  const rooms = env.COUNCIL_ROOM as RoomNamespaceV1 | undefined;
  if (typeof rooms?.idFromName !== 'function') throw new HttpError(503, 'Unavailable');
  return rooms.get(rooms.idFromName(`council-room:${code}`));
}
const post = (body: unknown, headers: Record<string, string> = {}): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: JSON.stringify(body),
});
/**
 * The live room's word on what the Conselho records and clears (BN-DEC-118): whether a room still
 * holds a result sent to be recorded (null when it could not say), and the school's room told first
 * of students the Conselho clears (false when it could not be told). None without live rooms.
 */
const LEDGER_MS_V1 = 3_000;
export function councilLiveLedgerV1(env: RuntimeEnv) {
  const rooms = env.COUNCIL_ROOM as RoomNamespaceV1 | undefined;
  if (typeof rooms?.idFromName !== 'function') return undefined;
  const owner = { 'x-council-owner': SCHOOL_OWNER_V1 };
  return {
    async holds(
      code: string,
      at: { classId: number; studentId: number; approve: number; reject: number },
    ): Promise<boolean | null> {
      try {
        const answer = await roomOfV1(env, code).fetch('https://room/recorded', {
          ...post(at, owner),
          signal: AbortSignal.timeout(LEDGER_MS_V1),
        });
        // A room erased (an hour after its end) or never made holds nothing.
        if (answer.status === 404) return false;
        if (!answer.ok) return null;
        return ((await answer.json()) as { holds?: unknown }).holds === true;
      } catch {
        return null;
      }
    },
    async forget(classIds: readonly number[], studentId?: number): Promise<boolean> {
      try {
        const pointer = await roomOfV1(env, SCHOOL_POINTER_V1).fetch('https://room/pointer', {
          signal: AbortSignal.timeout(LEDGER_MS_V1),
        });
        if (!pointer.ok) return false;
        const { code, recent } = (await pointer.json()) as { code?: unknown; recent?: unknown };
        const codes = [code, ...(Array.isArray(recent) ? recent : [])].filter(
          (item): item is string => typeof item === 'string',
        );
        const scope = studentId === undefined ? { classIds } : { classIds, studentId };
        // The school's room and the ones before it still kept, all at once: a room erased (or never
        // made, its opening failed) has nothing to forget.
        const answers = await Promise.all(
          codes.map((room) =>
            roomOfV1(env, room).fetch('https://room/forget', {
              ...post(scope, owner),
              signal: AbortSignal.timeout(LEDGER_MS_V1),
            }),
          ),
        );
        return answers.every((answer) => answer.ok || answer.status === 404);
      } catch {
        return false;
      }
    },
  };
}

/** The room's answer as the client's, without anything the room did not mean to send. */
async function relayV1(response: Response, extraHeaders: Record<string, string> = {}) {
  if (response.status === 101) return response;
  const body: unknown = await response.json().catch(() => ({ state: 'unavailable' }));
  const answer = noStoreJsonV1(body, response.status);
  for (const [name, value] of Object.entries(extraHeaders)) answer.headers.append(name, value);
  return answer;
}
function randomCodeV1(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  // 256 is not a multiple of the alphabet's 29: the bias is below 1 in 8, harmless for a code
  // that lives hours, with joins limited by address and the coordinator's × for a stranger.
  return [...bytes].map((byte) => COUNCIL_LIVE_ALPHABET_V1[byte % 29]).join('');
}

/** Work a request leaves going after its answer: the Worker's `waitUntil`; elsewhere (the local
 * preview, the tests) it just goes on. */
type LaterV1 = (work: Promise<unknown>) => void;
const goesOnV1: LaterV1 = (work) => void work.catch(() => undefined);

export async function handleCouncilLiveRequestV1(
  request: Request,
  env: RuntimeEnv,
  later: LaterV1 = goesOnV1,
): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (path === COUNCIL_LIVE_PATH_V1 || path === COUNCIL_LIVE_SOCKET_PATH_V1)
    return guardedV1(() => serveCoordinatorV1(request, env, path, later));
  if (path.startsWith(COUNCIL_LIVE_PHONE_PREFIX_V1))
    return guardedV1(() =>
      servePhoneV1(request, env, path.slice(COUNCIL_LIVE_PHONE_PREFIX_V1.length)),
    );
  return null;
}

async function guardedV1(serve: () => Promise<Response>): Promise<Response> {
  try {
    return await serve();
  } catch (cause) {
    const status = requestErrorStatusV1(cause, 503);
    const state = status === 401 || status === 403 ? 'not-authorized' : 'unavailable';
    return noStoreJsonV1(
      { state: status === 400 || status === 413 ? 'invalid-request' : state },
      status,
    );
  }
}

/** The coordinator: every command, and the socket the screen follows the room with. */
async function serveCoordinatorV1(request: Request, env: RuntimeEnv, path: string, later: LaterV1) {
  enforceOfficialOrigin(request, env);
  // A socket's handshake carries the page's origin too: another site cannot open it.
  enforceWriteOrigin(request, env);
  const session = await requireAuth(request, env);
  authorizeGradebookRuntimeV1(session, ['desempenho']);
  // The school's room takes the commands of any coordinator allowed in here.
  const owner = { 'x-council-owner': SCHOOL_OWNER_V1 };
  if (path === COUNCIL_LIVE_SOCKET_PATH_V1) {
    if (request.method !== 'GET' || request.headers.get('Upgrade') !== 'websocket')
      throw new HttpError(400, 'Bad request');
    const code = councilLiveCodeV1.safeParse(new URL(request.url).searchParams.get('code'));
    if (!code.success) throw new HttpError(400, 'Bad request');
    return roomOfV1(env, code.data).fetch('https://room/socket?role=coordinator', {
      headers: { ...owner, Upgrade: 'websocket' },
    });
  }
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  const command = councilLiveCommandSchemaV1.safeParse(
    await readBoundedJson(request, COMMAND_BYTES_V1),
  );
  if (!command.success) throw new HttpError(400, 'Bad request');
  const operation = command.data.operation;
  if (operation !== 'open' && operation !== 'mine')
    return relayV1(
      await roomOfV1(env, command.data.code).fetch(
        'https://room/command',
        post(command.data, owner),
      ),
    );
  return schoolRoomV1(
    env,
    command.data.operation === 'open' ? (command.data.year ?? null) : undefined,
    later,
  );
}

type RoomStateV1 = { status: number; body: { room?: { phase?: string } } | null };
/** The room under a code as a coordinator sees it. */
async function roomStateV1(env: RuntimeEnv, code: string): Promise<RoomStateV1> {
  const answer = await roomOfV1(env, code).fetch(
    'https://room/command',
    post({ operation: 'state', code }, { 'x-council-owner': SCHOOL_OWNER_V1 }),
  );
  return {
    status: answer.status,
    body: (await answer.json().catch(() => null)) as RoomStateV1['body'],
  };
}
const liveV1 = (state: RoomStateV1) => state.status === 200 && state.body?.room?.phase !== 'ended';

/** The school's room as its object claims it (see `claim` in room-host-v1.ts). */
async function claimV1(env: RuntimeEnv, replace?: string): Promise<string> {
  const answer = await roomOfV1(env, SCHOOL_POINTER_V1).fetch(
    'https://room/claim',
    post({ candidate: randomCodeV1(), ...(replace ? { replace } : {}) }),
  );
  const code = councilLiveCodeV1.safeParse(
    ((await answer.json().catch(() => null)) as { code?: unknown } | null)?.code,
  );
  if (!code.success) throw new HttpError(503, 'Unavailable');
  return code.data;
}

/** The code of the school's next room, chosen now and its object reached (see `next` in
 * room-host-v1.ts): the next opening does not wait for Cloudflare to check the new name. A
 * failure only leaves the next opening as slow as before. */
async function reachNextRoomV1(env: RuntimeEnv): Promise<void> {
  try {
    const answer = await roomOfV1(env, SCHOOL_POINTER_V1).fetch(
      'https://room/next',
      post({ candidate: randomCodeV1() }),
    );
    const code = councilLiveCodeV1.safeParse(
      ((await answer.json().catch(() => null)) as { code?: unknown } | null)?.code,
    );
    if (code.success) await roomOfV1(env, code.data).fetch('https://room/warm');
  } catch {
    // Only the next opening's speed is at stake.
  }
}

/** The school's room still open, only looked for (`mine`); with none, the next one is reached
 * ahead, after the answer: the Conselho asks this when it opens, before its vote is started. */
async function keptRoomV1(env: RuntimeEnv, later: LaterV1): Promise<Response> {
  const pointer = await roomOfV1(env, SCHOOL_POINTER_V1).fetch('https://room/pointer');
  const kept = (await pointer.json()) as { code?: string | null };
  if (kept.code) {
    const current = await roomStateV1(env, kept.code);
    if (liveV1(current)) return noStoreJsonV1(current.body);
  }
  later(reachNextRoomV1(env));
  return noStoreJsonV1({ state: 'not-found' }, 404);
}

/** The room under a code claimed for the school, in one request to its object: the live one or a
 * new one made, or null when the code must give way (ended, already used, not the school's: an
 * older one of an account). Any other answer is a room not answering: never a second room. */
async function roomUnderV1(env: RuntimeEnv, code: string, year: number | null) {
  const answer = await roomOfV1(env, code).fetch(
    'https://room/create',
    post({ code, owner: SCHOOL_OWNER_V1, year }),
  );
  if (answer.status === 200 || answer.status === 201) return relayV1(answer);
  if (answer.status === 403 || answer.status === 410) return null;
  throw new HttpError(503, 'Unavailable');
}

/**
 * The school's one room: the Conselho opened again (a reload, the menu, another computer, another
 * account) finds it (`mine`), and opening while it lasts gives the same room instead of a second
 * one. Two screens opening at once meet in it: the school's object hands both the same code, and
 * the room made a moment ago by the other is the one this one gets.
 */
/** `year`: the year to open a new room in; `undefined` only looks for the room already open. A room
 * opened has the next one reached ahead too, for a meeting started again without leaving. */
async function schoolRoomV1(
  env: RuntimeEnv,
  year: number | null | undefined,
  later: LaterV1,
): Promise<Response> {
  if (year === undefined) return keptRoomV1(env, later);
  let replace: string | undefined;
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = await claimV1(env, replace);
    const room = await roomUnderV1(env, code, year);
    if (room) {
      later(reachNextRoomV1(env));
      return room;
    }
    // Ended, or the code of a room that is not the school's (an older one of an account): a new
    // code in its place, unless another screen has put one already.
    replace = code;
  }
  throw new HttpError(503, 'Unavailable');
}

function seatCookieV1(request: Request): { code: string; token: string } | null {
  const raw = (request.headers.get('Cookie') ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SEAT_COOKIE_V1}=`))
    ?.slice(SEAT_COOKIE_V1.length + 1);
  const [code = '', id = '', secret = ''] = (raw ?? '').split('.');
  const parsed = councilLiveCodeV1.safeParse(code);
  return parsed.success && id && secret ? { code: parsed.data, token: `${id}.${secret}` } : null;
}
/** The seat lasts as long as a room may. */
const setSeatV1 = (value: string) =>
  `${SEAT_COOKIE_V1}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${COUNCIL_LIVE_LIMITS_V1.hours * 3600}`;
const clearSeatV1 = `${SEAT_COOKIE_V1}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;

type JoinLimitV1 = { limitCouncilJoin(peer: string): Promise<boolean> };
/** Joins from one address within a minute (the Portal's Worker counts them): enough for a whole
 * staff room behind the school's one address reading the QR at once and trying again, far too few
 * to guess a room's code. Without the Worker (the local preview, the tests) there is no limit. */
async function joinAllowedV1(request: Request, env: RuntimeEnv): Promise<boolean> {
  const service = env.PORTAL_SERVICE as Partial<JoinLimitV1> | undefined;
  if (typeof service?.limitCouncilJoin !== 'function') return true;
  const peer = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  return service.limitCouncilJoin(peer).catch(() => false);
}

/** A phone joining with the room's code: its seat comes back with the cookie that proves it. */
async function joinV1(request: Request, env: RuntimeEnv) {
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  if (!(await joinAllowedV1(request, env))) return noStoreJsonV1({ state: 'unavailable' }, 429);
  const join = councilLiveJoinSchemaV1.safeParse(await readBoundedJson(request, PHONE_BYTES_V1));
  if (!join.success) throw new HttpError(400, 'Bad request');
  const { code, ...person } = join.data;
  const answer = await roomOfV1(env, code).fetch('https://room/join', post(person));
  if (answer.status !== 200) return relayV1(answer);
  const body = (await answer.json()) as { token: string; seat: unknown };
  const response = noStoreJsonV1({ state: 'ready', seat: body.seat });
  response.headers.append('Set-Cookie', setSeatV1(`${code}.${body.token}`));
  return response;
}

/** A phone's seat, vote, change of chair or leaving, passed to its room. */
async function askSeatRoomV1(
  room: ReturnType<typeof roomOfV1>,
  request: Request,
  action: string,
  headers: Record<string, string>,
): Promise<Response> {
  if (action === 'seat' && request.method === 'GET') {
    // Which extras the phone has (their key), so the room does not send them again.
    const known = new URL(request.url).searchParams.get('known') ?? '';
    const query = COUNCIL_LIVE_EXTRAS_KEY_V1.test(known) ? `?known=${known}` : '';
    return room.fetch(`https://room/seat${query}`, { headers });
  }
  if (action === 'leave' && request.method === 'POST')
    return room.fetch('https://room/leave', post({}, headers));
  if ((action !== 'vote' && action !== 'chair') || request.method !== 'POST')
    throw new HttpError(404, 'Not found');
  const schema = action === 'vote' ? councilLiveVoteSchemaV1 : councilLiveChairSchemaV1;
  const body = schema.safeParse(await readBoundedJson(request, PHONE_BYTES_V1));
  if (!body.success) throw new HttpError(400, 'Bad request');
  return room.fetch(`https://room/${action}`, post(body.data, headers));
}

/** A phone: joining with the room's code, then its seat, its vote, its chair, leaving and its
 * socket. */
async function servePhoneV1(request: Request, env: RuntimeEnv, action: string) {
  enforceOfficialOrigin(request, env);
  if (request.method !== 'GET' || action === 'socket') enforceWriteOrigin(request, env);
  if (action === 'join') return joinV1(request, env);
  const seat = seatCookieV1(request);
  if (!seat) return noStoreJsonV1({ state: 'not-authorized' }, 401);
  const room = roomOfV1(env, seat.code);
  const headers = { 'x-council-seat': seat.token };
  if (action === 'socket' && request.headers.get('Upgrade') === 'websocket')
    return room.fetch('https://room/socket?role=seat', {
      headers: { ...headers, Upgrade: 'websocket' },
    });
  const answer = await askSeatRoomV1(room, request, action, headers);
  // A seat the room no longer knows (removed, or the room is gone), or one it let go: the phone
  // starts again. A leave the room did not answer keeps the seat, so the phone leaves again.
  const gone = answer.status === 401 || answer.status === 404 || (action === 'leave' && answer.ok);
  return relayV1(answer, gone ? { 'Set-Cookie': clearSeatV1 } : {});
}
