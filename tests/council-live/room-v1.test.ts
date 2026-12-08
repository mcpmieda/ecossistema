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
async function sitting(extra: Partial<RuntimeEnv> = {}, year?: number) {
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
  const opened = await command(year ? { operation: 'open', year } : { operation: 'open' });
  const code = opened.body.room.code;
  const phone = async (name: string, role = 'teacher') => {
    const joined = await call('/api/council-live/join', { code, name, role });
    const cookie = joined.headers.get('Set-Cookie')!.split(';')[0]!;
    const seat = async () =>
      (await (await call('/api/council-live/seat', undefined, cookie)).json()) as {
        state: string;
        seat: CouncilLiveSeatV1;
      };
    const vote = (studentId: number, choice: string, tiebreak?: true, classId = 10) =>
      call('/api/council-live/vote', { classId, studentId, choice, tiebreak }, cookie);
    return { joined, cookie, seat, vote };
  };
  const room = async () => (await command({ operation: 'state', code })).body.room;
  const show = (studentId: number, counted = NONE, votable = true) =>
    command({ operation: 'show', code, card: card(studentId), votable, counted });
  const hand = (studentId: number, change: { approve: number; reject: number }) =>
    command({ operation: 'hand', code, classId: 10, studentId, change });
  return { code, command, call, phone, room, show, hand, session };
}

describe('Conselho ao vivo', () => {
  it('opens the vote on the student shown and hides the counts from the phones until everyone voted', async () => {
    const live = await sitting();
    expect(live.code).toMatch(/^[A-Z2-9]{6}$/u);
    const ana = await live.phone('Ana Professora');
    const bia = await live.phone('Bia Professora');
    const caio = await live.phone('Caio Coordenação', 'observer');
    expect(ana.joined.status).toBe(200);
    // The seat cookie is the phone's own and travels to this site only.
    expect(ana.joined.headers.get('Set-Cookie')).toMatch(
      /^__Host-council_seat=[A-Z2-9]{6}\.[\w-]+\.[\w-]+; Path=\/; Secure; HttpOnly; SameSite=Strict/u,
    );
    expect((await ana.seat()).seat).toMatchObject({
      code: live.code,
      phase: 'lobby',
      card: null,
      me: { role: 'teacher' },
    });

    await live.command({ operation: 'start', code: live.code });
    // A student the Conselho cannot decide on now: no vote.
    await live.show(1, NONE, false);
    expect((await ana.seat()).seat).toMatchObject({ ballot: 'idle', card: { studentId: 1 } });
    expect((await ana.vote(1, 'approve')).status).toBe(409);

    // Open at once when it can.
    await live.show(1, NONE, true);
    expect((await ana.vote(1, 'approve')).status).toBe(200);
    // The same vote again counts once.
    await ana.vote(1, 'approve');
    // Who only follows does not vote; a vote for another student, or the same one of another
    // class, is refused.
    expect((await caio.vote(1, 'approve')).status).toBe(409);
    expect((await ana.vote(2, 'reject')).status).toBe(409);
    expect((await ana.vote(1, 'reject', undefined, 11)).status).toBe(409);
    // The coordinator sees the counts as they go; the phones only how many voted.
    expect((await live.room()).tally).toMatchObject({
      approve: 1,
      reject: 0,
      voted: 1,
      voters: 2,
      revealed: false,
    });
    expect((await caio.seat()).seat).toMatchObject({ voted: 1, voters: 2, result: null });

    await bia.vote(1, 'reject');
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, revealed: true });
    expect((await caio.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 1 },
      tiebreak: null,
    });

    // Another student and back: the votes of each are kept, nothing counted twice.
    await live.show(2);
    expect((await ana.seat()).seat).toMatchObject({ mine: null, voted: 0, result: null });
    await live.show(1, { approve: 1, reject: 1 });
    expect((await ana.seat()).seat).toMatchObject({ mine: 'approve', voted: 2 });
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, hand: NONE });
  });

  it('takes votes and joins arriving at once, none lost', async () => {
    const live = await sitting();
    const people = await Promise.all(
      ['Ana', 'Bia', 'Caio', 'Davi'].map((name) => live.phone(name)),
    );
    expect((await live.room()).participants).toHaveLength(4);
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await Promise.all(people.map((person) => person.vote(1, 'approve')));
    expect((await live.room()).tally).toMatchObject({ approve: 4, voted: 4 });
  });

  it('shows the result before everyone voted when asked, and lets the director break a tie', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    const bia = await live.phone('Bia Professora');
    const davi = await live.phone('Davi Diretor', 'director');
    const eva = await live.phone('Eva Diretora', 'director');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    // The directors do not vote: nobody sees the result yet, and there is no tie-break to give.
    expect((await davi.seat()).seat.result).toBeNull();
    expect((await davi.vote(1, 'approve', true)).status).toBe(409);
    // The coordinator shows it anyway.
    await live.command({ operation: 'reveal', code: live.code });
    expect((await ana.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 1 },
      tiebreak: 'wait',
    });
    expect((await davi.seat()).seat.tiebreak).toBe('ask');
    // Only a director breaks it, the first one only, and it counts beside the votes.
    expect((await ana.vote(1, 'approve', true)).status).toBe(409);
    expect((await davi.vote(1, 'reject', true)).status).toBe(200);
    expect((await eva.vote(1, 'approve', true)).status).toBe(409);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 2, tiebreak: 'reject' });
    expect((await ana.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 2 },
      tiebreak: 'reject',
      tiebreakMine: false,
    });
    // The director who gave it corrects it; the other director still cannot.
    expect((await davi.seat()).seat).toMatchObject({ tiebreak: 'reject', tiebreakMine: true });
    expect((await davi.vote(1, 'approve', true)).status).toBe(200);
    expect((await davi.seat()).seat).toMatchObject({ tiebreak: 'approve', tiebreakMine: true });
    expect((await eva.seat()).seat.tiebreakMine).toBe(false);
    await davi.vote(1, 'reject', true);
    // Another student and back: the tie-break comes back as it was, never as a vote by hand.
    await live.show(2);
    await live.show(1, { approve: 1, reject: 2 });
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 2, hand: NONE });
    // No longer even: the tie-break goes, and is not given back if they are even again.
    await bia.vote(1, 'approve');
    expect((await live.room()).tally).toMatchObject({ approve: 2, reject: 0, tiebreak: null });
    await bia.vote(1, 'reject');
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, tiebreak: null });
    await live.command({ operation: 'reveal', code: live.code });
    expect((await davi.seat()).seat.tiebreak).toBe('ask');
    // A director taken out takes their tie-break with them.
    await davi.vote(1, 'approve', true);
    const daviId = (await live.room()).participants.find((p) => p.name === 'Davi Diretor')!.id;
    await live.command({ operation: 'remove', code: live.code, participantId: daviId });
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, tiebreak: null });
  });

  it('adds the coordinator’s taps to the phones, each tap one vote', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    // Two counted by hand before the phones (someone without one).
    await live.show(1, { approve: 2, reject: 0 });
    await ana.vote(1, 'reject');
    expect((await live.room()).tally).toMatchObject({
      approve: 2,
      reject: 1,
      hand: { approve: 2, reject: 0 },
    });
    // Two quick taps are two votes, whatever the screen knew when it sent them.
    await Promise.all([
      live.hand(1, { approve: 1, reject: 0 }),
      live.hand(1, { approve: 1, reject: 0 }),
    ]);
    expect((await ana.seat()).seat.result).toEqual({ approve: 4, reject: 1 });
    // A tap for a student no longer shown is refused, not given to the one shown.
    expect((await live.hand(2, { approve: 1, reject: 0 })).status).toBe(409);
    // Near the top, coming back gives the same counts.
    await live.hand(1, { approve: 94, reject: 0 });
    expect((await live.room()).tally).toMatchObject({ approve: 98, reject: 1 });
    await live.show(2);
    await live.show(1, { approve: 98, reject: 1 });
    expect((await live.room()).tally).toMatchObject({ approve: 98, reject: 1 });
  });

  it('forgets what was cleared, and gives back what the Conselho missed', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.command({ operation: 'clear', code: live.code, classId: 10, studentId: 1 });
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0, voted: 0 });
    // The class's, while another student is shown: coming back brings nothing of before.
    await ana.vote(1, 'approve');
    await live.show(2);
    await live.command({ operation: 'clear', code: live.code, classId: 10 });
    await live.show(1);
    expect((await ana.seat()).seat.mine).toBeNull();
    // A vote the Conselho never got (the PC offline, a session expired): the room has it, and
    // gives it back for the screen to record.
    await ana.vote(1, 'reject');
    await live.show(2);
    await live.show(1, NONE);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 1, voted: 1 });
  });

  it('gives a person back their votes on another phone, counted once', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.show(2);
    // Ana's phone dies; she leaves (or the coordinator takes the old seat out) and comes back.
    await live.call('/api/council-live/leave', {}, ana.cookie);
    const again = await live.phone('ana professora');
    await live.show(1, { approve: 1, reject: 0 });
    expect((await again.seat()).seat.mine).toBe('approve');
    await again.vote(1, 'approve');
    expect((await live.room()).tally).toMatchObject({ approve: 1, voted: 1 });

    // Back on a new phone before the old seat is taken out: the old one's votes pass to it.
    const bia = await live.phone('Bia Professora');
    await bia.vote(1, 'reject');
    await live.show(3);
    const bia2 = await live.phone('Bia Professora');
    const old = (await live.room()).participants.find((p) => p.name === 'Bia Professora')!;
    await live.command({ operation: 'remove', code: live.code, participantId: old.id });
    await live.show(1, { approve: 1, reject: 1 });
    expect((await bia2.seat()).seat.mine).toBe('reject');
    await bia2.vote(1, 'reject');
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1 });
  });

  it('shows each phone the year and who is in the room, by first name only', async () => {
    const live = await sitting({}, 2025);
    const ana = await live.phone('Ana Maria Professora');
    await live.phone('Caio Coordenação', 'observer');
    expect((await ana.seat()).seat).toMatchObject({
      year: 2025,
      people: [
        { name: 'Ana', role: 'teacher', me: true },
        { name: 'Caio', role: 'observer', me: false },
      ],
    });
    // A room opened without a year shows none.
    const plain = await sitting();
    expect((await (await plain.phone('Bia Professora')).seat()).seat.year).toBeNull();
  });

  it('lets the coordinator say who votes, over the profile chosen on the phone', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    const caio = await live.phone('Caio Acompanha', 'observer');
    const davi = await live.phone('Davi Diretor', 'director');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    const idOf = async (name: string) =>
      (await live.room()).participants.find((person) => person.name === name)!.id;
    const voter = async (name: string, votes: boolean) =>
      live.command({ operation: 'voter', code: live.code, participantId: await idOf(name), votes });
    expect((await live.room()).tally.voters).toBe(2);

    // Someone who chose to follow is made a voter, and the phone is told.
    await voter('Caio Acompanha', true);
    expect((await caio.seat()).seat.me).toMatchObject({ role: 'observer', votes: true });
    expect((await caio.vote(1, 'approve')).status).toBe(200);
    // A teacher made to follow loses the vote on the student shown, and cannot vote again.
    await ana.vote(1, 'reject');
    await voter('Ana Professora', false);
    expect((await ana.seat()).seat.me.votes).toBe(false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 0, voters: 2 });
    expect((await ana.vote(1, 'reject')).status).toBe(409);
    // A director who does not vote is not asked for the tie-break.
    await davi.vote(1, 'reject');
    await voter('Davi Diretor', false);
    await voter('Ana Professora', true);
    await ana.vote(1, 'reject');
    expect((await ana.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 1 },
      tiebreak: null,
    });
    expect((await davi.vote(1, 'approve', true)).status).toBe(409);
    // The same choice again keeps the vote.
    expect((await voter('Ana Professora', true)).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, voted: 2 });
    expect((await live.room()).year).toBeNull();
  });

  it('keeps who votes with the person: another director, a phone that leaves, a second phone', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    const bia = await live.phone('Bia Professora');
    const davi = await live.phone('Davi Diretor', 'director');
    const engano = await live.phone('Edu Engano', 'director');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    const idOf = async (name: string) =>
      (await live.room()).participants.find((person) => person.name === name)!.id;
    const voter = async (name: string, votes: boolean) =>
      live.command({ operation: 'voter', code: live.code, participantId: await idOf(name), votes });
    // Only the director who votes is asked for the tie-break, and loses it when made to follow.
    await voter('Edu Engano', false);
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    await davi.vote(1, 'approve');
    await live.hand(1, { approve: 0, reject: 1 });
    expect((await live.room()).tally).toMatchObject({ approve: 2, reject: 2, revealed: true });
    expect((await engano.seat()).seat.tiebreak).toBe('wait');
    expect((await davi.seat()).seat.tiebreak).toBe('ask');
    await davi.vote(1, 'approve', true);
    expect((await live.room()).tally).toMatchObject({ approve: 3, tiebreak: 'approve' });
    await voter('Davi Diretor', false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 2, tiebreak: null });

    // Made to follow, Bia leaves and joins again: she still follows.
    await voter('Bia Professora', false);
    await live.call('/api/council-live/leave', {}, bia.cookie);
    const back = await live.phone('Bia Professora');
    expect((await back.seat()).seat.me.votes).toBe(false);
    // Ana on a second phone made to follow: the first leaving does not hand its vote to it.
    await live.phone('Ana Professora');
    const [first, second] = (await live.room()).participants.filter(
      (person) => person.name === 'Ana Professora',
    );
    await live.command({
      operation: 'voter',
      code: live.code,
      participantId: second!.id,
      votes: false,
    });
    await live.command({ operation: 'remove', code: live.code, participantId: first!.id });
    const left = (await live.room()).participants.filter((p) => p.name === 'Ana Professora');
    expect(left).toMatchObject([{ id: second!.id, votes: false }]);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 1 });
  });

  it('lets a late teacher straight in and takes a seat out, even one already gone', async () => {
    const live = await sitting();
    await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    const late = await live.phone('Davi Atrasado');
    await live.show(1);
    expect((await late.seat()).seat).toMatchObject({ card: { studentId: 1 } });

    const davi = (await live.room()).participants.find((item) => item.name === 'Davi Atrasado')!;
    expect(davi.role).toBe('teacher');
    // Removed, the phone starts over: its cookie is cleared.
    await live.command({ operation: 'remove', code: live.code, participantId: davi.id });
    const removed = await live.call('/api/council-live/seat', undefined, late.cookie);
    expect(removed.status).toBe(401);
    expect(removed.headers.get('Set-Cookie')).toMatch(/Max-Age=0/u);
    // Removing it again is no failure: the room stays on the coordinator's screen.
    const again = await live.command({
      operation: 'remove',
      code: live.code,
      participantId: davi.id,
    });
    expect(again.status).toBe(200);
  });

  it('gives the account its room again instead of a second code, and a new one once it ended', async () => {
    const live = await sitting();
    expect((await live.command({ operation: 'mine' })).body.room.code).toBe(live.code);
    expect((await live.command({ operation: 'open' })).body.room.code).toBe(live.code);
    const other = await sessionOf('00000000-0000-4000-8000-000000000002');
    expect((await live.command({ operation: 'mine' }, other)).status).toBe(404);
    await live.command({ operation: 'end', code: live.code });
    expect((await live.command({ operation: 'mine' })).status).toBe(404);
    expect((await live.command({ operation: 'open' })).body.room.code).not.toBe(live.code);
  });

  it('gives each change a new revision', async () => {
    const live = await sitting();
    const first = (await live.room()).revision;
    await live.command({ operation: 'start', code: live.code });
    expect((await live.room()).revision).toBeGreaterThan(first);
  });

  it('ends the room for everyone and refuses anything after it', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Professora');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    expect((await live.command({ operation: 'end', code: live.code })).body.room).toMatchObject({
      phase: 'ended',
      card: null,
    });
    expect((await live.call('/api/council-live/seat', undefined, ana.cookie)).status).toBe(410);
    const again = await live.call('/api/council-live/join', {
      code: live.code,
      name: 'Outra Pessoa',
      role: 'teacher',
    });
    expect(again.status).toBe(410);
  });

  it('guards its doors: a code nobody uses, a stranger site, no session, a forged seat', async () => {
    const live = await sitting();
    const wrong = await live.call('/api/council-live/join', {
      code: 'ZZZZZZ',
      name: 'Alguém',
      role: 'teacher',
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
        body: JSON.stringify({ code: live.code, name: 'Intruso', role: 'teacher' }),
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
      role: 'teacher',
    });
    expect(markup.status).toBe(400);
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
      role: 'teacher',
    });
    expect(limited.status).toBe(429);
  });
});
