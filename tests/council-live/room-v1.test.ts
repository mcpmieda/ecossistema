import { describe, expect, it } from 'vitest';
import { seal } from '../../server/auth/sealed';
import { SESSION_COOKIE } from '../../server/auth/session';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import type {
  CouncilLiveCardV1,
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import { testEnv } from '../fixtures';

const ORIGIN = testEnv.OFFICIAL_ORIGIN;
const NONE = { approve: 0, reject: 0 };
const card = (studentId: number, classId = 10): CouncilLiveCardV1 => ({
  studentId,
  classId,
  year: 2026,
  classLabel: '6A',
  name: `ALUNO SINTETICO ${studentId}`,
  number: studentId,
  situation: 'Em recuperação',
  photo: null,
  components: [{ subject: 'Matemática', mark: '55,5', below: true }],
  presence: '92,0%',
  absences: 88,
});

const sessionOf = async (oid: string) =>
  `${SESSION_COOKIE}=${await seal(
    {
      oid,
      name: 'Coordenação sintética',
      username: 'coordenacao@example.test',
      roles: ['ADMINISTRADOR'],
      exp: Math.floor(Date.now() / 1000) + 600,
    },
    testEnv.SESSION_SECRET,
    'admin-session',
  )}`;

/** A sitting of the Conselho through the Centro's doors, rooms in memory. */
async function sitting(extra: Partial<RuntimeEnv> = {}) {
  const env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1(), ...extra } as RuntimeEnv;
  const session = await sessionOf('00000000-0000-4000-8000-000000000001');
  const call = async (path: string, body?: unknown, cookie = '') => {
    const response = await handleCouncilLiveRequestV1(
      new Request(`${ORIGIN}${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookie },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    );
    return response!;
  };
  const command = async (body: Record<string, unknown>, as = session) => {
    const response = await call('/api/gradebook/council-live', body, as);
    return {
      status: response.status,
      body: (await response.json()) as { room: CouncilLiveRoomV1 },
    };
  };
  const opened = await command({ operation: 'open' });
  const code = opened.body.room.code;
  const phone = async (name: string, votes = true) => {
    const joined = await call('/api/council-live/join', { code, name, votes });
    const cookie = joined.headers.get('Set-Cookie')!.split(';')[0]!;
    const seat = async () =>
      (await (await call('/api/council-live/seat', undefined, cookie)).json()) as {
        state: string;
        seat: CouncilLiveSeatV1;
      };
    const vote = (studentId: number, choice: string) =>
      call('/api/council-live/vote', { studentId, choice }, cookie);
    return { joined, cookie, seat, vote };
  };
  const room = async () => (await command({ operation: 'state', code })).body.room;
  return { code, command, call, phone, room, session };
}

describe('Conselho ao vivo', () => {
  it('opens a room, lets teachers in, shows a student and counts the votes it never reveals', async () => {
    const live = await sitting();
    expect(live.code).toMatch(/^[A-Z2-9]{6}$/u);
    const ana = await live.phone('Ana Professora');
    const bia = await live.phone('Bia Professora');
    const caio = await live.phone('Caio Coordenação', false);
    expect(ana.joined.status).toBe(200);
    // The seat cookie is the phone's own and travels to this site only.
    expect(ana.joined.headers.get('Set-Cookie')).toMatch(
      /^__Host-council_seat=[A-Z2-9]{6}\.[\w-]+\.[\w-]+; Path=\/; Secure; HttpOnly; SameSite=Strict/u,
    );
    expect((await ana.seat()).seat).toMatchObject({
      phase: 'lobby',
      card: null,
      me: { votes: true },
    });

    await live.command({ operation: 'start', code: live.code });
    await live.command({ operation: 'show', code: live.code, card: card(1) });
    expect((await ana.seat()).seat).toMatchObject({
      phase: 'running',
      ballot: 'idle',
      card: { studentId: 1 },
    });
    // Before the ballot opens, no vote is taken.
    expect((await ana.vote(1, 'approve')).status).toBe(409);

    await live.command({ operation: 'ballot-open', code: live.code, counted: NONE });
    expect((await ana.vote(1, 'approve')).status).toBe(200);
    // The same vote again counts once; a change replaces it.
    await ana.vote(1, 'approve');
    await bia.vote(1, 'approve');
    await bia.vote(1, 'reject');
    // Who only follows does not vote, and a vote for another student is refused.
    expect((await caio.vote(1, 'approve')).status).toBe(409);
    expect((await ana.vote(2, 'reject')).status).toBe(409);
    // While open, the coordinator sees how many voted, never what.
    expect((await live.room()).tally).toEqual({ approve: 0, reject: 0, voted: 2, voters: 2 });

    const closed = await live.command({ operation: 'ballot-close', code: live.code });
    expect(closed.body.room).toMatchObject({
      ballot: 'closed',
      tally: { approve: 1, reject: 1, voted: 2, voters: 2 },
    });
    expect((await bia.seat()).seat).toMatchObject({
      mine: 'reject',
      result: { approve: 1, reject: 1 },
    });
    expect((await caio.seat()).seat).toMatchObject({ mine: null, me: { votes: false } });

    // Another student starts a new ballot.
    await live.command({ operation: 'show', code: live.code, card: card(2) });
    expect((await ana.seat()).seat).toMatchObject({ ballot: 'idle', mine: null, result: null });
  });

  it('keeps a late teacher waiting until let in, and lets the coordinator set who votes per class', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    const late = await live.phone('Davi Atrasado');
    await live.command({ operation: 'show', code: live.code, card: card(1) });
    expect((await late.seat()).seat).toMatchObject({ me: { waiting: true }, card: null });
    const davi = (await live.room()).participants.find((item) => item.name === 'Davi Atrasado')!;
    await live.command({ operation: 'admit', code: live.code, participantId: davi.id });
    expect((await late.seat()).seat).toMatchObject({
      me: { waiting: false },
      card: { studentId: 1 },
    });

    // Ana does not vote in 6A, but still does in 7A.
    const anaId = (await live.room()).participants.find(
      (item) => item.name === 'Ana Professora',
    )!.id;
    await live.command({ operation: 'voter', code: live.code, participantId: anaId, votes: false });
    expect((await ana.seat()).seat.me.votes).toBe(false);
    await live.command({ operation: 'show', code: live.code, card: card(5, 11) });
    expect((await ana.seat()).seat.me.votes).toBe(true);

    // Removed, the phone starts over: its cookie is cleared.
    await live.command({ operation: 'remove', code: live.code, participantId: davi.id });
    const removed = await live.call('/api/council-live/seat', undefined, late.cookie);
    expect(removed.status).toBe(401);
    expect(removed.headers.get('Set-Cookie')).toMatch(/Max-Age=0/u);
  });

  it('ends the room for everyone and refuses anything after it', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    await live.command({ operation: 'show', code: live.code, card: card(1) });
    expect((await live.command({ operation: 'end', code: live.code })).body.room).toMatchObject({
      phase: 'ended',
      card: null,
    });
    expect((await live.call('/api/council-live/seat', undefined, ana.cookie)).status).toBe(410);
    const again = await live.call('/api/council-live/join', {
      code: live.code,
      name: 'Outra Pessoa',
      votes: true,
    });
    expect(again.status).toBe(410);
  });

  it('guards its doors: a code nobody uses, a stranger site, no session, a forged seat', async () => {
    const live = await sitting();
    const wrong = await live.call('/api/council-live/join', {
      code: 'ZZZZZZ',
      name: 'Alguém',
      votes: true,
    });
    expect(wrong.status).toBe(404);
    // The coordinator's door needs the session.
    const anonymous = await live.call('/api/gradebook/council-live', { operation: 'open' });
    expect(anonymous.status).toBe(401);
    // Another site cannot join on a phone's behalf.
    const foreign = await handleCouncilLiveRequestV1(
      new Request(`${ORIGIN}/api/council-live/join`, {
        method: 'POST',
        headers: { Origin: 'https://example.invalid', 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: live.code, name: 'Intruso', votes: true }),
      }),
      { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv,
    );
    expect(foreign!.status).toBe(403);
    // A seat cookie with a made-up secret is nobody's.
    const ana = await live.phone('Ana Professora');
    const forged = ana.cookie.replace(/\.[\w-]+$/u, '.forjado');
    expect((await live.call('/api/council-live/seat', undefined, forged)).status).toBe(401);
    // A name with markup is refused.
    const markup = await live.call('/api/council-live/join', {
      code: live.code,
      name: '<script>',
      votes: true,
    });
    expect(markup.status).toBe(400);
  });

  it('adds the phones to the votes counted by hand, and counts nothing twice on a new round', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    const bia = await live.phone('Bia Professora');
    await live.command({ operation: 'start', code: live.code });
    await live.command({ operation: 'show', code: live.code, card: card(1) });
    // Two counted by hand before the phones (someone without one).
    await live.command({
      operation: 'ballot-open',
      code: live.code,
      counted: { approve: 2, reject: 0 },
    });
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    const first = await live.command({ operation: 'ballot-close', code: live.code });
    expect(first.body.room.tally).toMatchObject({ approve: 3, reject: 1 });
    expect((await ana.seat()).seat.result).toEqual({ approve: 3, reject: 1 });
    // The Conselho recorded 3 × 1 and one more by hand came meanwhile; voting again keeps the
    // phones' choices and counts them once.
    await live.command({
      operation: 'ballot-open',
      code: live.code,
      counted: { approve: 4, reject: 1 },
    });
    await bia.vote(1, 'approve');
    const second = await live.command({ operation: 'ballot-close', code: live.code });
    expect(second.body.room.tally).toMatchObject({ approve: 5, reject: 0 });
    // Another student and back (a reload of the coordinator's page shows the first of the queue):
    // the teachers vote afresh and their new votes replace the old ones.
    await live.command({ operation: 'show', code: live.code, card: card(2) });
    await live.command({ operation: 'show', code: live.code, card: card(1) });
    await live.command({
      operation: 'ballot-open',
      code: live.code,
      counted: { approve: 5, reject: 0 },
    });
    await ana.vote(1, 'reject');
    const third = await live.command({ operation: 'ballot-close', code: live.code });
    expect(third.body.room.tally).toMatchObject({ approve: 3, reject: 1 });
  });

  it('takes commands only from who opened the room, and limits joins from one address', async () => {
    let allowed = true;
    const live = await sitting({
      PORTAL_SERVICE: { limitCouncilJoin: async () => allowed },
    } as Partial<RuntimeEnv>);
    const other = await sessionOf('00000000-0000-4000-8000-000000000002');
    const refused = await live.command({ operation: 'start', code: live.code }, other);
    expect(refused.status).toBe(403);
    expect((await live.room()).phase).toBe('lobby');
    expect((await live.phone('Ana Professora')).joined.status).toBe(200);
    allowed = false;
    const limited = await live.call('/api/council-live/join', {
      code: live.code,
      name: 'Tentativa',
      votes: true,
    });
    expect(limited.status).toBe(429);
  });
});
