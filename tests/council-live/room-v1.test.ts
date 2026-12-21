import { describe, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { CouncilRoomHostV1 } from '../../server/gradebook/council-live/room-host-v1';
import {
  createRoomV1,
  joinRoomV1,
  removeSeatV1,
  type RoomV1,
} from '../../server/gradebook/council-live/room-state-v1';
import {
  councilLiveLedgerV1,
  handleCouncilLiveRequestV1,
} from '../../server/gradebook/http/council-live-routes-v1';
import {
  COUNCIL_LIVE_LIMITS_V1,
  type CouncilLiveCardV1,
  type CouncilLiveRoomV1,
  type CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import { adminSessionCookieV1, testEnv } from '../fixtures';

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
});

const sessionOf = async (oid: string) =>
  await adminSessionCookieV1({
    oid,
    name: 'Coordenação sintética',
    username: 'coordenacao@example.test',
    roles: ['ADMINISTRADOR'],
  });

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
  const unknown = (studentId: number, choice: 'approve' | 'reject') =>
    command({ operation: 'unknown', code, classId: 10, studentId, choice });
  const drop = (studentId: number, choice: 'approve' | 'reject') =>
    command({ operation: 'unknown-drop', code, classId: 10, studentId, choice });
  const reveal = () => command({ operation: 'reveal', code });
  const clear = (classId: number, studentId?: number) =>
    command({ operation: 'clear', code, classId, studentId });
  const idOf = async (name: string) =>
    (await room()).participants.find((person) => person.name === name)!.id;
  const voter = async (name: string, votes: boolean) =>
    command({ operation: 'voter', code, participantId: await idOf(name), votes });
  return {
    code,
    command,
    call,
    phone,
    room,
    show,
    unknown,
    drop,
    reveal,
    clear,
    idOf,
    voter,
    session,
  };
}

describe('Conselho ao vivo', () => {
  it('opens the vote on the student shown and keeps the counts from the phones until the coordinator shows them', async () => {
    const live = await sitting();
    expect(live.code).toMatch(/^[A-Z2-9]{6}$/u);
    const ana = await live.phone('Ana Lima');
    const bia = await live.phone('Bia Rocha');
    const caio = await live.phone('Caio Segue', 'observer');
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
    // A student the Conselho cannot decide on now: no vote, and no result to show.
    await live.show(1, NONE, false);
    expect((await ana.seat()).seat).toMatchObject({ ballot: 'idle', card: { studentId: 1 } });
    expect((await ana.vote(1, 'approve')).status).toBe(409);
    expect((await live.reveal()).status).toBe(409);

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
    // The room gives the coordinator the counts as they go; the phones only how many voted.
    expect((await live.room()).tally).toMatchObject({
      approve: 1,
      reject: 0,
      voted: 1,
      voters: 2,
      revealed: false,
    });
    expect((await caio.seat()).seat).toMatchObject({ voted: 1, voters: 2, result: null });

    // Everyone voted: still nothing shown until the coordinator says so.
    await bia.vote(1, 'reject');
    expect((await live.room()).tally).toMatchObject({
      approve: 1,
      reject: 1,
      voted: 2,
      revealed: false,
    });
    expect((await caio.seat()).seat.result).toBeNull();
    const shown = await live.reveal();
    expect(shown.status).toBe(200);
    expect(shown.body.room.tally).toMatchObject({ approve: 1, reject: 1, revealed: true });
    for (const phone of [ana, bia, caio])
      expect((await phone.seat()).seat).toMatchObject({
        result: { approve: 1, reject: 1 },
        tiebreak: null,
      });
    // Shown, the vote is closed to the phones: none changes its vote.
    expect((await ana.vote(1, 'reject')).status).toBe(409);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, unknown: [] });

    // Another student and back: it comes back shown and closed, nothing counted twice.
    await live.show(2);
    expect((await ana.seat()).seat).toMatchObject({ mine: null, voted: 0, result: null });
    expect((await live.room()).tally.revealed).toBe(false);
    await live.show(1, { approve: 1, reject: 1 });
    expect((await ana.seat()).seat).toMatchObject({
      mine: 'approve',
      voted: 2,
      result: { approve: 1, reject: 1 },
    });
    expect((await live.room()).tally).toMatchObject({
      approve: 1,
      reject: 1,
      unknown: [],
      revealed: true,
    });
    expect((await bia.vote(1, 'approve')).status).toBe(409);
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
    expect((await live.room()).tally).toMatchObject({ approve: 4, voted: 4, revealed: false });
  });

  it('shows the result only when asked, with a vote to show, and lets the director break a tie', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const bia = await live.phone('Bia Rocha');
    const davi = await live.phone('Davi Diretor', 'director');
    // One director in the room at a time: another hears who is there.
    const second = await live.call('/api/council-live/join', {
      code: live.code,
      name: 'Eva Diretora',
      role: 'director',
    });
    expect(second.status).toBe(409);
    expect(await second.json()).toEqual({ state: 'director-taken', director: 'Davi' });
    expect((await live.room()).participants).toHaveLength(3);
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    // Nothing to show yet.
    expect((await live.reveal()).status).toBe(409);
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    // The director did not vote: nobody sees the result yet, and there is no tie-break to give.
    expect((await davi.seat()).seat.result).toBeNull();
    expect((await davi.vote(1, 'approve', true)).status).toBe(409);
    // The coordinator shows it anyway.
    await live.reveal();
    expect((await ana.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 1 },
      tiebreak: 'wait',
    });
    expect((await davi.seat()).seat.tiebreak).toBe('ask');
    // The director's own vote is closed too; only the tie-break is open.
    expect((await davi.vote(1, 'approve')).status).toBe(409);
    // Only the director breaks it, and it counts beside the votes.
    expect((await ana.vote(1, 'approve', true)).status).toBe(409);
    expect((await davi.vote(1, 'reject', true)).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 2, tiebreak: 'reject' });
    expect((await ana.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 2 },
      tiebreak: 'reject',
      tiebreakMine: false,
    });
    // Given, the tie-break is final like the result: not even its director changes it.
    expect((await davi.seat()).seat).toMatchObject({ tiebreak: 'reject', tiebreakMine: true });
    expect((await davi.vote(1, 'approve', true)).status).toBe(409);
    expect((await davi.seat()).seat).toMatchObject({ tiebreak: 'reject', tiebreakMine: true });
    // Another student and back: the tie-break comes back as it was, never as a vote of the Centro.
    await live.show(2);
    await live.show(1, { approve: 1, reject: 2 });
    expect((await live.room()).tally).toMatchObject({
      approve: 1,
      reject: 2,
      unknown: [],
      tiebreak: 'reject',
      revealed: true,
    });
    // A director taken out after the result was shown changes nothing of it, and the one who comes
    // in after does not take the tie-break over.
    await live.command({
      operation: 'remove',
      code: live.code,
      participantId: await live.idOf('Davi Diretor'),
    });
    const eva = await live.phone('Eva Diretora', 'director');
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 2, tiebreak: 'reject' });
    expect((await eva.seat()).seat).toMatchObject({ tiebreak: 'reject', tiebreakMine: false });
    expect((await eva.vote(1, 'approve', true)).status).toBe(409);
    // Cleared, the vote opens again, and the director is asked again once shown even.
    await live.clear(10, 1);
    expect((await live.room()).tally).toMatchObject({
      approve: 0,
      reject: 0,
      voted: 0,
      tiebreak: null,
      revealed: false,
    });
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    expect((await eva.vote(1, 'approve', true)).status).toBe(409);
    await live.reveal();
    expect((await eva.seat()).seat).toMatchObject({ tiebreak: 'ask', tiebreakMine: false });
    expect((await eva.vote(1, 'approve', true)).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ approve: 2, reject: 1, tiebreak: 'approve' });
  });

  it("adds the Centro's votes to the phones', each one a vote, also after the result is shown", async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    expect((await live.unknown(1, 'approve')).status).toBe(200);
    expect((await live.unknown(1, 'approve')).status).toBe(200);
    await ana.vote(1, 'reject');
    // They count among who voted, for the phones too.
    expect((await live.room()).tally).toMatchObject({
      approve: 2,
      reject: 1,
      voted: 3,
      voters: 3,
      unknown: [
        { n: 1, choice: 'approve' },
        { n: 2, choice: 'approve' },
      ],
      revealed: false,
    });
    expect((await ana.seat()).seat).toMatchObject({ voted: 3, voters: 3, result: null });
    // Two quick taps are two votes.
    await Promise.all([live.unknown(1, 'approve'), live.unknown(1, 'approve')]);
    expect((await live.room()).tally).toMatchObject({ approve: 4, reject: 1 });
    // A vote for a student no longer shown is refused, not given to the one shown.
    expect((await live.unknown(2, 'approve')).status).toBe(409);
    // One given by mistake: the last of its side goes, one for each press, however quick; with none
    // left on that side it is no failure.
    expect((await live.unknown(1, 'approve')).status).toBe(200);
    await Promise.all([live.drop(1, 'approve'), live.drop(1, 'approve')]);
    expect((await live.drop(1, 'reject')).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ approve: 3, reject: 1, voted: 4 });
    await live.reveal();
    expect((await ana.seat()).seat.result).toEqual({ approve: 3, reject: 1 });
    // After the result too: someone without a phone, or a tie without a director.
    expect((await live.unknown(1, 'reject')).status).toBe(200);
    expect((await ana.seat()).seat.result).toEqual({ approve: 3, reject: 2 });
    await live.show(2);
    await live.show(1, { approve: 3, reject: 2 });
    expect((await live.room()).tally).toMatchObject({ approve: 3, reject: 2, revealed: true });
  });

  it('forgets what was cleared, opens again a result shown, and gives back what the Conselho missed', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.clear(10, 1);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0, voted: 0 });
    // The class's, while another student is shown: coming back brings nothing of before.
    await ana.vote(1, 'approve');
    await live.show(2);
    await live.clear(10);
    await live.show(1);
    expect((await ana.seat()).seat.mine).toBeNull();
    // A vote the Conselho never got (the PC offline, a session expired): the room has it, and
    // gives it back for the screen to record.
    await ana.vote(1, 'reject');
    await live.show(2);
    await live.show(1, NONE);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 1, voted: 1 });

    // A result shown and cleared: the vote opens again, with nothing of before.
    await live.reveal();
    expect((await ana.vote(1, 'approve')).status).toBe(409);
    await live.clear(10, 1);
    expect((await live.room()).tally).toMatchObject({
      approve: 0,
      reject: 0,
      voted: 0,
      unknown: [],
      revealed: false,
    });
    expect((await ana.seat()).seat).toMatchObject({ mine: null, result: null, ballot: 'open' });
    expect((await ana.vote(1, 'approve')).status).toBe(200);
    expect((await live.unknown(1, 'reject')).status).toBe(200);
    // The class's cleared on the student shown opens it again too.
    await live.reveal();
    await live.clear(10);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0, revealed: false });
    expect((await ana.vote(1, 'reject')).status).toBe(200);
    // A student shown before, cleared with its class, comes back open and empty.
    await live.reveal();
    await live.show(2);
    await live.clear(10);
    await live.show(1);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0, revealed: false });
    // The other screens of the Centro hear of the last clearing, each with a new number.
    expect((await live.room()).cleared).toEqual({ n: 5, classId: 10, studentId: null });
  });

  it('forgets the votes of every class at once, the student shown included', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    for (const studentId of [1, 2]) {
      await live.show(studentId);
      await ana.vote(studentId, 'approve');
      await live.reveal();
    }
    expect((await live.command({ operation: 'clear-all', code: live.code })).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ voted: 0, revealed: false });
    expect((await ana.seat()).seat).toMatchObject({
      mine: null,
      result: null,
      ballot: 'open',
    });
    expect((await live.room()).cleared).toEqual({ n: 1, classId: null, studentId: null });
    await live.show(1);
    expect((await live.room()).tally).toMatchObject({ voted: 0, revealed: false });
  });

  it('brings a student back shown: as the room left it, or with the counts the Conselho has', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.reveal();
    await live.show(2);
    // Counts the Conselho recorded for a student the room never had: shown and closed.
    await live.show(3, { approve: 2, reject: 1 });
    expect((await live.room()).tally).toMatchObject({
      approve: 2,
      reject: 1,
      unknown: [
        { n: 1, choice: 'approve' },
        { n: 2, choice: 'approve' },
        { n: 3, choice: 'reject' },
      ],
      revealed: true,
    });
    expect((await ana.seat()).seat.result).toEqual({ approve: 2, reject: 1 });
    expect((await ana.vote(3, 'reject')).status).toBe(409);
    // Only what the Conselho had is not kept: cleared there (another computer), it comes back open.
    await live.show(2);
    await live.show(3, NONE);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0, revealed: false });
    // Without counts, it comes in open.
    await live.show(4, NONE);
    expect((await live.room()).tally.revealed).toBe(false);
    expect((await ana.vote(4, 'reject')).status).toBe(200);
    // The room's own wins over what the Conselho says.
    await live.show(1, NONE);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 0, revealed: true });
    expect((await ana.seat()).seat).toMatchObject({
      mine: 'approve',
      result: { approve: 1, reject: 0 },
    });
  });

  it('keeps a result shown as it was when a voter leaves or is made to follow', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const bia = await live.phone('Bia Rocha');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    await live.reveal();
    await live.call('/api/council-live/leave', {}, ana.cookie);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, revealed: true });
    expect((await bia.seat()).seat.result).toEqual({ approve: 1, reject: 1 });
    await live.voter('Bia Rocha', false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, revealed: true });
    expect((await bia.seat()).seat.result).toEqual({ approve: 1, reject: 1 });
    // Back on a phone, Ana sees her vote and cannot change it.
    const back = await live.phone('Ana Lima');
    expect((await back.seat()).seat).toMatchObject({
      mine: 'approve',
      result: { approve: 1, reject: 1 },
    });
    expect((await back.vote(1, 'reject')).status).toBe(409);
    // Before it is shown, one who leaves takes the vote on the student shown with them.
    await live.show(2);
    await back.vote(2, 'approve');
    await live.call('/api/council-live/leave', {}, back.cookie);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0, voted: 0 });
  });

  it('gives a person back their votes on another phone, counted once', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.show(2);
    // Ana's phone dies; she leaves (or the coordinator takes the old seat out) and comes back.
    await live.call('/api/council-live/leave', {}, ana.cookie);
    const again = await live.phone('ana lima');
    await live.show(1, NONE);
    expect((await again.seat()).seat.mine).toBe('approve');
    await again.vote(1, 'approve');
    expect((await live.room()).tally).toMatchObject({ approve: 1, voted: 1 });
  });

  it('counts before the result only who votes in the room now: back under another name, once', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const bia = await live.phone('Bia Rocha');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    await live.show(2);
    await live.call('/api/council-live/leave', {}, ana.cookie);
    const again = await live.phone('Ana');
    await live.show(1, NONE);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 1, voted: 1 });
    await again.vote(1, 'approve');
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, voted: 2 });
    await live.call('/api/council-live/leave', {}, again.cookie);
    await live.reveal();
    // The full name back after the result: the result stays as it was shown.
    const full = await live.phone('Ana Lima');
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 1, revealed: true });
    expect((await full.seat()).seat.mine).toBeNull();
    // Made to follow, a vote on a student without result stops counting until it votes again.
    await live.show(3);
    await bia.vote(3, 'reject');
    await live.show(4);
    await live.voter('Bia Rocha', false);
    await live.show(3, NONE);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 0 });
    await live.voter('Bia Rocha', true);
    expect((await live.room()).tally).toMatchObject({ approve: 0, reject: 1, voted: 1 });
  });

  it('shows each phone the year and who is in the room, by first name only', async () => {
    const live = await sitting({}, 2025);
    const ana = await live.phone('Ana Maria Luz');
    await live.phone('Caio Coord', 'observer');
    expect((await ana.seat()).seat).toMatchObject({
      year: 2025,
      me: { name: 'Ana Maria Luz', look: 0 },
      people: [
        { name: 'Ana', role: 'teacher', look: 0, me: true },
        { name: 'Caio', role: 'observer', look: 1, me: false },
      ],
    });
    // A room opened without a year shows none.
    const plain = await sitting();
    expect((await (await plain.phone('Bia Rocha')).seat()).seat.year).toBeNull();
  });

  it('lets the coordinator say who votes, over the profile chosen on the phone', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const caio = await live.phone('Caio Segue', 'observer');
    const davi = await live.phone('Davi Diretor', 'director');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    // Only the teacher: the director comes in with the switch off, to break a tie.
    expect((await live.room()).tally.voters).toBe(1);
    expect((await live.room()).participants.map((person) => person.votes)).toEqual([
      true,
      false,
      false,
    ]);
    expect((await davi.seat()).seat.me).toMatchObject({ role: 'director', votes: false });
    expect((await davi.vote(1, 'reject')).status).toBe(409);

    // Someone who chose to follow is made a voter, and the phone is told.
    await live.voter('Caio Segue', true);
    expect((await caio.seat()).seat.me).toMatchObject({ role: 'observer', votes: true });
    expect((await caio.vote(1, 'approve')).status).toBe(200);
    // A teacher made to follow loses the vote on the student shown, and cannot vote again.
    await ana.vote(1, 'reject');
    await live.voter('Ana Lima', false);
    expect((await ana.seat()).seat.me.votes).toBe(false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 0, voters: 1 });
    expect((await ana.vote(1, 'reject')).status).toBe(409);
    // The director turned on votes as anyone, and turned off again loses that vote.
    await live.voter('Davi Diretor', true);
    expect((await davi.vote(1, 'reject')).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, voters: 2 });
    await live.voter('Davi Diretor', false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 0, voters: 1 });
    await live.voter('Ana Lima', true);
    await ana.vote(1, 'reject');
    expect((await ana.seat()).seat.result).toBeNull();
    await live.reveal();
    expect((await ana.seat()).seat).toMatchObject({
      result: { approve: 1, reject: 1 },
      tiebreak: 'wait',
    });
    // The tie asks the director by itself, though he does not vote.
    expect((await davi.seat()).seat).toMatchObject({ me: { votes: false }, tiebreak: 'ask' });
    // The same choice again keeps the vote.
    expect((await live.voter('Ana Lima', true)).status).toBe(200);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, voted: 2 });
    // Shown, making a voter follow keeps the result as it was.
    await live.voter('Caio Segue', false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 1, voters: 1 });
    expect((await ana.seat()).seat.result).toEqual({ approve: 1, reject: 1 });
    expect((await live.room()).year).toBeNull();
  });

  it('gives the director’s seat to the same person asked, and to nobody else', () => {
    const enter = (room: RoomV1, name: string, id: string, mine?: true, role = 'director') =>
      joinRoomV1(room, { name, role: role as 'director', mine }, { id, secret: `segredo-${id}` });
    const room = enter(createRoomV1('ABC234', 'school', 0), 'Davi Diretor', 'a') as RoomV1;
    // Another person waits, whatever they answer.
    expect(enter(room, 'Eva Diretora', 'b')).toBe('director-taken');
    expect(enter(room, 'Eva Diretora', 'b', true)).toBe('director-taken');
    // The same name is asked first, and gets that very seat; whatever it comes in as.
    expect(enter(room, 'davi  diretor', 'b')).toBe('name-taken');
    expect(enter(room, 'Davi Diretor', 'b', undefined, 'teacher')).toBe('name-taken');
    const same = enter(room, 'Davi Diretor', 'b', true) as RoomV1;
    expect(same.seats).toMatchObject([{ id: 'a', role: 'director', secret: 'segredo-b' }]);
    // Someone else in the room under that name does not open the place of its director.
    const two = enter(room, 'Eva Diretora', 'c', undefined, 'teacher') as RoomV1;
    expect(enter(two, 'Eva Diretora', 'd', true)).toBe('director-taken');
    // Taken out by the coordinator, the same person gets it back unasked.
    const back = enter(removeSeatV1(room, 'a'), 'Davi Diretor', 'b') as RoomV1;
    expect(back.seats).toMatchObject([{ id: 'a', role: 'director', secret: 'segredo-b' }]);
  });

  it('gives the same entry tried again the seat it made, never a second one', async () => {
    const live = await sitting();
    const join = (name: string, key: string, role = 'teacher') =>
      live.call('/api/council-live/join', { code: live.code, name, role, key });
    const first = await join('Ana Lima', 'chave-de-teste-0000000001');
    const again = await join('Ana Lima', 'chave-de-teste-0000000001');
    expect(again.status).toBe(200);
    expect(again.headers.get('Set-Cookie')).toBe(first.headers.get('Set-Cookie'));
    // The director's own entry again is not someone else taking the place.
    await join('Davi Diretor', 'chave-de-teste-0000000002', 'director');
    expect((await join('Davi Diretor', 'chave-de-teste-0000000002', 'director')).status).toBe(200);
    // Another name with the same mark is another person.
    expect((await join('Bia Rocha', 'chave-de-teste-0000000001')).status).toBe(200);
    expect((await live.room()).participants.map((person) => person.name)).toEqual([
      'Ana Lima',
      'Davi Diretor',
      'Bia Rocha',
    ]);
  });

  it('keeps who votes with the person: the director, a phone that leaves, a second phone', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const bia = await live.phone('Bia Rocha');
    const davi = await live.phone('Davi Diretor', 'director');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    // The director is asked for the tie-break, voting or not; shown, it stays whatever the switch
    // says.
    await live.voter('Davi Diretor', true);
    await ana.vote(1, 'approve');
    await bia.vote(1, 'reject');
    await davi.vote(1, 'approve');
    await live.unknown(1, 'reject');
    expect((await live.room()).tally).toMatchObject({ approve: 2, reject: 2, revealed: false });
    await live.reveal();
    expect((await davi.seat()).seat.tiebreak).toBe('ask');
    await davi.vote(1, 'approve', true);
    expect((await live.room()).tally).toMatchObject({ approve: 3, tiebreak: 'approve' });
    await live.voter('Davi Diretor', false);
    expect((await live.room()).tally).toMatchObject({
      approve: 3,
      reject: 2,
      tiebreak: 'approve',
    });

    // Another student, not shown yet. Made to follow, Bia loses the vote on it, leaves and joins
    // again: she still follows.
    await live.show(2);
    await ana.vote(2, 'approve');
    await bia.vote(2, 'reject');
    await live.voter('Bia Rocha', false);
    expect((await live.room()).tally).toMatchObject({ approve: 1, reject: 0 });
    await live.call('/api/council-live/leave', {}, bia.cookie);
    const back = await live.phone('Bia Rocha');
    expect((await back.seat()).seat.me.votes).toBe(false);
    // The student shown before comes back as it was shown.
    await live.show(1, NONE);
    expect((await live.room()).tally).toMatchObject({
      approve: 3,
      reject: 2,
      tiebreak: 'approve',
      revealed: true,
    });
  });

  it('asks whether the person of that name in the room is the one entering, and gives them that very seat', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const bia = await live.phone('Bia Rocha');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.voter('Bia Rocha', false);
    const enter = (name: string, mine?: true, role = 'teacher') =>
      live.call('/api/council-live/join', { code: live.code, name, role, mine });
    // The browser that had the seat is gone, and nobody left the room: never a second Ana.
    const asked = await enter('aná  lima');
    expect(asked.status).toBe(409);
    expect(await asked.json()).toEqual({ state: 'name-taken' });
    const before = await live.room();
    expect(before.participants).toHaveLength(2);
    // It is her: the same seat, vote and chair, on this phone only.
    const mine = await enter('Ana Lima', true);
    expect(mine.status).toBe(200);
    expect(((await mine.json()) as { seat: CouncilLiveSeatV1 }).seat.mine).toBe('approve');
    const [seat] = (await live.room()).participants;
    expect(seat).toEqual(before.participants[0]);
    expect((await live.room()).tally).toMatchObject({ approve: 1, voted: 1, voters: 1 });
    expect((await live.call('/api/council-live/seat', undefined, ana.cookie)).status).toBe(401);
    // Someone made to follow still follows, and the seat takes the profile chosen now.
    await enter('Bia Rocha', true, 'observer');
    expect((await live.room()).participants[1]).toMatchObject({
      id: before.participants[1]!.id,
      role: 'observer',
      votes: false,
    });
    expect((await live.call('/api/council-live/seat', undefined, bia.cookie)).status).toBe(401);
    // Nobody of that name in the room: a new person, `mine` or not.
    expect((await enter('Caio Reis', true)).status).toBe(200);
    expect((await live.room()).participants).toHaveLength(3);
  });

  it('keeps a room, and each seat in it, for a whole day of meeting', async () => {
    const lifetime = createRoomV1('ABC234', 'school', 0).endsAt;
    // Opened early in the morning, with its breaks, a Conselho of the whole school passes 8 h.
    expect(lifetime).toBeGreaterThanOrEqual(12 * 3_600_000);
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    const age = /Max-Age=(\d+)/u.exec(ana.joined.headers.get('Set-Cookie') ?? '')?.[1];
    expect(Number(age) * 1000).toBe(lifetime);
  });

  it('keeps a room in use alive: its hours count again from the students shown', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      let kept: RoomV1 | null = null;
      const wakes: number[] = [];
      const host = new CouncilRoomHostV1({
        load: async () => kept,
        store: async (room) => {
          kept = room;
        },
        clear: async () => undefined,
        loadStudents: async () => new Map(),
        storeStudent: async () => undefined,
        spent: async () => false,
        loadPointer: async () => null,
        storePointer: async () => undefined,
        loadNext: async () => null,
        storeNext: async () => undefined,
        wakeAt: async (time) => {
          wakes.push(time);
        },
        sockets: () => [],
        accept: () => null,
      });
      const ask = (path: string, body: Record<string, unknown>) =>
        host.fetch(
          new Request(`https://room${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-council-owner': 'school' },
            body: JSON.stringify(body),
          }),
        );
      const life = COUNCIL_LIVE_LIMITS_V1.hours * 3_600_000;
      const show = (studentId: number) =>
        ask('/command', {
          operation: 'show',
          code: 'ABC234',
          card: card(studentId),
          votable: true,
          counted: NONE,
        });
      await ask('/create', { code: 'ABC234', owner: 'school', year: 2026 });
      expect(wakes).toEqual([Date.now() + life]);
      // Opened the evening before and left there: the meeting starts in it the next morning.
      vi.setSystemTime(Date.now() + 10 * 3_600_000);
      await ask('/command', { operation: 'start', code: 'ABC234' });
      expect(wakes.at(-1)).toBe(Date.now() + life);
      // Its waking is not set again with each student, only an hour later.
      const set = wakes.length;
      vi.setSystemTime(Date.now() + 5 * 60_000);
      expect((await show(1)).status).toBe(200);
      expect(wakes).toHaveLength(set);
      vi.setSystemTime(Date.now() + 3_600_000);
      await show(2);
      expect(wakes.at(-1)).toBe(Date.now() + life);
      // Ended, it is erased an hour later and lives no longer.
      await ask('/command', { operation: 'end', code: 'ABC234' });
      expect(wakes.at(-1)).toBe(Date.now() + 3_600_000);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps a Centro's vote added to a student brought back with the Conselho's counts", async () => {
    const live = await sitting();
    await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1, { approve: 3, reject: 2 });
    await live.unknown(1, 'approve');
    expect((await live.room()).tally).toMatchObject({ approve: 4, reject: 2 });
    await live.show(2);
    // Back before the Conselho has 4:2 (its write still on the way, or failed).
    await live.show(1, { approve: 3, reject: 2 });
    expect((await live.room()).tally).toMatchObject({ approve: 4, reject: 2, revealed: true });
  });

  it('lets a late teacher straight in and takes a seat out, even one already gone', async () => {
    const live = await sitting();
    await live.phone('Ana Lima');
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

  it('gives the school its one room again, to any account, and a new one once it ended', async () => {
    const live = await sitting();
    expect((await live.command({ operation: 'mine' })).body.room.code).toBe(live.code);
    expect((await live.command({ operation: 'open' })).body.room.code).toBe(live.code);
    // Another coordinator, on another computer: the same room, never a second one (BN-DEC-073).
    const other = await sessionOf('00000000-0000-4000-8000-000000000002');
    expect((await live.command({ operation: 'mine' }, other)).body.room.code).toBe(live.code);
    expect((await live.command({ operation: 'open' }, other)).body.room.code).toBe(live.code);
    await live.command({ operation: 'end', code: live.code });
    expect((await live.command({ operation: 'mine' }, other)).status).toBe(404);
    const next = (await live.command({ operation: 'open' }, other)).body.room.code;
    expect(next).not.toBe(live.code);
    expect((await live.command({ operation: 'mine' })).body.room.code).toBe(next);
  });

  it('reaches the next room ahead and opens it in one request to its object', async () => {
    const rooms = memoryCouncilRoomsV1();
    /** Each request to an object: its name and the path. */
    const asked: string[] = [];
    const logged = {
      idFromName: rooms.idFromName,
      get: (id: unknown) => ({
        fetch: (input: string, init?: RequestInit) => {
          asked.push(`${String(id)} ${new URL(input).pathname}`);
          return rooms.get(id).fetch(input, init);
        },
      }),
    };
    const env = { ...testEnv, COUNCIL_ROOM: logged } as unknown as RuntimeEnv;
    const session = await sessionOf('00000000-0000-4000-8000-000000000001');
    const command = async (body: Record<string, unknown>) => {
      const after: Promise<unknown>[] = [];
      const response = await handleCouncilLiveRequestV1(
        new Request(`${ORIGIN}/api/gradebook/council-live`, {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: session },
          body: JSON.stringify(body),
        }),
        env,
        (work) => after.push(work),
      );
      await Promise.all(after);
      return {
        status: response!.status,
        body: (await response!.json()) as { room: CouncilLiveRoomV1 },
      };
    };
    const reached = () =>
      asked
        .filter((line) => line.endsWith(' /warm'))
        .map((line) => line.slice('council-room:'.length, line.indexOf(' ')));

    // The Conselho opened with no meeting: the next room's object is reached ahead.
    expect((await command({ operation: 'mine' })).status).toBe(404);
    expect(reached()).toHaveLength(1);
    const [ahead] = reached();
    asked.length = 0;
    // The vote started: that room, in one request to its object.
    const opened = await command({ operation: 'open', year: 2026 });
    expect(opened.status).toBe(201);
    expect(opened.body.room.code).toBe(ahead);
    expect(asked.filter((line) => line.startsWith(`council-room:${ahead} `))).toEqual([
      `council-room:${ahead} /create`,
    ]);
    // The one after it is reached too, for a meeting started again without leaving.
    const following = reached().find((code) => code !== ahead);
    expect(following).toBeDefined();
    await command({ operation: 'end', code: ahead });
    expect((await command({ operation: 'open', year: 2026 })).body.room.code).toBe(following);
  });

  it('never opens the next meeting under a code already used, even once its room was erased', async () => {
    // The rooms in memory, each host reachable: its alarm erases the room an hour after it ended.
    const hosts = new Map<string, CouncilRoomHostV1>();
    const hostOf = (name: string) => {
      let host = hosts.get(name);
      if (!host) {
        let kept: RoomV1 | null = null;
        let pointer: string | null = null;
        let next: string | null = null;
        let spent = false;
        host = new CouncilRoomHostV1({
          load: async () => kept,
          store: async (room) => {
            kept = room;
          },
          clear: async () => {
            kept = null;
            spent = true;
          },
          loadStudents: async () => new Map(),
          storeStudent: async () => undefined,
          spent: async () => spent,
          loadPointer: async () => pointer,
          storePointer: async (code) => {
            pointer = code;
          },
          loadNext: async () => next,
          storeNext: async (code) => {
            next = code;
          },
          wakeAt: async () => undefined,
          sockets: () => [],
          accept: () => null,
        });
        hosts.set(name, host);
      }
      return host;
    };
    const rooms = {
      idFromName: (name: string) => name,
      get: (name: unknown) => ({
        fetch: (input: string, init?: RequestInit) =>
          hostOf(String(name)).fetch(new Request(input, init)),
      }),
    };
    const school = await sessionOf('00000000-0000-4000-8000-000000000001');
    const env = { ...testEnv, COUNCIL_ROOM: rooms } as RuntimeEnv;
    const command = async (body: Record<string, unknown>) =>
      (await handleCouncilLiveRequestV1(
        new Request(`${ORIGIN}/api/gradebook/council-live`, {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: school },
          body: JSON.stringify(body),
        }),
        env,
      ))!;
    const first = (
      (await (await command({ operation: 'open', year: 2026 })).json()) as {
        room: CouncilLiveRoomV1;
      }
    ).room.code;
    // An hour after the meeting ends its room is erased: the school's pointer still holds the code.
    await command({ operation: 'end', code: first });
    await hostOf(`council-room:${first}`).alarm();
    const next = (
      (await (await command({ operation: 'open', year: 2026 })).json()) as {
        room: CouncilLiveRoomV1;
      }
    ).room.code;
    expect(next).not.toBe(first);
    // Whoever kept the old code, or its QR, finds nothing to enter.
    const join = await handleCouncilLiveRequestV1(
      new Request(`${ORIGIN}/api/council-live/join`, {
        method: 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: first, name: 'Ana Lima', role: 'teacher' }),
      }),
      env,
    );
    expect(join!.status).toBe(404);
  });

  it('puts every screen opening at once in one room, whatever the account', async () => {
    const env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
    const open = async (oid: string) => {
      const response = await handleCouncilLiveRequestV1(
        new Request(`${ORIGIN}/api/gradebook/council-live`, {
          method: 'POST',
          headers: {
            Origin: ORIGIN,
            'Content-Type': 'application/json',
            Cookie: await sessionOf(oid),
          },
          body: JSON.stringify({ operation: 'open', year: 2026 }),
        }),
        env,
      );
      return {
        status: response!.status,
        body: (await response!.json()) as { room: CouncilLiveRoomV1 },
      };
    };
    const opened = await Promise.all(
      [1, 2, 3, 4, 5].map((n) => open(`00000000-0000-4000-8000-00000000000${n}`)),
    );
    expect(opened.every((item) => item.status === 200 || item.status === 201)).toBe(true);
    expect(new Set(opened.map((item) => item.body.room.code)).size).toBe(1);
  });

  it('never opens a second room because the live one did not answer once', async () => {
    const rooms = memoryCouncilRoomsV1();
    let failNext = false;
    const flaky = {
      idFromName: rooms.idFromName,
      get: (id: unknown) => {
        const room = rooms.get(id);
        return {
          fetch: async (input: string, init?: RequestInit) => {
            if (failNext && String(id) !== 'council-room:school' && input.endsWith('/create')) {
              failNext = false;
              return new Response('{}', { status: 500 });
            }
            return room.fetch(input, init);
          },
        };
      },
    };
    const env = { ...testEnv, COUNCIL_ROOM: flaky } as unknown as RuntimeEnv;
    const open = async () => {
      const response = await handleCouncilLiveRequestV1(
        new Request(`${ORIGIN}/api/gradebook/council-live`, {
          method: 'POST',
          headers: {
            Origin: ORIGIN,
            'Content-Type': 'application/json',
            Cookie: await sessionOf('00000000-0000-4000-8000-000000000001'),
          },
          body: JSON.stringify({ operation: 'open', year: 2026 }),
        }),
        env,
      );
      return {
        status: response!.status,
        body: (await response!.json()) as { room?: CouncilLiveRoomV1 },
      };
    };
    const first = await open();
    failNext = true;
    expect((await open()).status).toBe(503);
    expect((await open()).body.room?.code).toBe(first.body.room?.code);
  });

  it('leaves an older room of one account alone and opens the school its own', async () => {
    const env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
    const rooms = env.COUNCIL_ROOM as ReturnType<typeof memoryCouncilRoomsV1>;
    const send = (name: string, path: string, body: unknown) =>
      rooms.get(rooms.idFromName(name)).fetch(`https://room${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    // A room of one account from before, under the code the school's object holds.
    const legacy = 'ABCDEF';
    await send(`council-room:${legacy}`, '/create', { code: legacy, owner: 'conta', year: 2026 });
    await send('council-room:school', '/claim', { candidate: legacy });
    const response = await handleCouncilLiveRequestV1(
      new Request(`${ORIGIN}/api/gradebook/council-live`, {
        method: 'POST',
        headers: {
          Origin: ORIGIN,
          'Content-Type': 'application/json',
          Cookie: await sessionOf('00000000-0000-4000-8000-000000000001'),
        },
        body: JSON.stringify({ operation: 'open', year: 2026 }),
      }),
      env,
    );
    const body = (await response!.json()) as { room: CouncilLiveRoomV1 };
    expect(body.room.code).not.toBe(legacy);
    // The older room was not driven: still waiting, as its account left it.
    const kept = await send(`council-room:${legacy}`, '/command', {
      operation: 'state',
      code: legacy,
    });
    expect(kept.status).toBe(403);
  });

  it('reveals only the student the screen asking shows, and keeps the room for a vote sent again', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    expect((await ana.vote(1, 'approve')).status).toBe(200);
    const once = (await live.room()).revision;
    // The same vote again (its answer lost on the way): no new revision, nothing sent.
    expect((await ana.vote(1, 'approve')).status).toBe(200);
    expect((await live.room()).revision).toBe(once);
    // A screen still on student 2 asks for its result while the room shows student 1: refused.
    const other = await live.command({
      operation: 'reveal',
      code: live.code,
      classId: 10,
      studentId: 2,
    });
    expect(other.status).toBe(409);
    expect((await live.room()).tally.revealed).toBe(false);
    const mine = await live.command({
      operation: 'reveal',
      code: live.code,
      classId: 10,
      studentId: 1,
    });
    expect(mine.status).toBe(200);
    expect(mine.body.room.tally).toMatchObject({ approve: 1, revealed: true });
  });

  it('refuses names with invisible or reversing characters', async () => {
    const live = await sitting();
    const join = (name: string) =>
      live.call('/api/council-live/join', { code: live.code, name, role: 'teacher' });
    expect((await join('An\u200Ba')).status).toBe(400);
    expect((await join('\u202EanA')).status).toBe(400);
    expect((await join('Ana Lima')).status).toBe(200);
  });

  it('tells the Conselho whether it holds a result, and forgets what the Conselho clears, also once ended', async () => {
    const rooms = memoryCouncilRoomsV1();
    const live = await sitting({ COUNCIL_ROOM: rooms });
    const ledger = councilLiveLedgerV1({ ...testEnv, COUNCIL_ROOM: rooms } as RuntimeEnv)!;
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    const one = { classId: 10, studentId: 1, approve: 1, reject: 0 };
    // Not shown yet: no result to record.
    expect(await ledger.holds(live.code, one)).toBe(false);
    await live.reveal();
    expect(await ledger.holds(live.code, one)).toBe(true);
    expect(await ledger.holds(live.code, { ...one, approve: 2 })).toBe(false);
    // Another student on screen: the one before is still held.
    await live.show(2);
    expect(await ledger.holds(live.code, one)).toBe(true);
    // The Conselho told of a clearing while the room goes on: the screen cleared the room first, so
    // the room keeps what it has (a vote given after that included).
    expect(await ledger.forget([10], 1)).toBe(true);
    expect(await ledger.holds(live.code, one)).toBe(true);
    await live.clear(10, 1);
    expect(await ledger.holds(live.code, one)).toBe(false);
    // Ended: its results are held for the writes on their way, until the Conselho clears them.
    await ana.vote(2, 'reject');
    await live.reveal();
    const two = { classId: 10, studentId: 2, approve: 0, reject: 1 };
    await live.command({ operation: 'end', code: live.code });
    expect(await ledger.holds(live.code, two)).toBe(true);
    expect(await ledger.forget([10])).toBe(true);
    expect(await ledger.holds(live.code, two)).toBe(false);
    // A room never made holds nothing.
    expect(await ledger.holds('GHJK22', two)).toBe(false);
  });

  it('holds no counts that came from the Conselho, but a tie-break given over them', async () => {
    const rooms = memoryCouncilRoomsV1();
    const live = await sitting({ COUNCIL_ROOM: rooms });
    const ledger = councilLiveLedgerV1({ ...testEnv, COUNCIL_ROOM: rooms } as RuntimeEnv)!;
    const davi = await live.phone('Davi Diretor', 'director');
    await live.command({ operation: 'start', code: live.code });
    // Shown again with the counts the Conselho has: nothing new to record.
    await live.show(1, { approve: 2, reject: 2 });
    expect((await live.room()).tally.revealed).toBe(true);
    expect(
      await ledger.holds(live.code, { classId: 10, studentId: 1, approve: 2, reject: 2 }),
    ).toBe(false);
    // The director breaks that tie: a new result.
    expect((await davi.vote(1, 'approve', true)).status).toBe(200);
    expect(
      await ledger.holds(live.code, { classId: 10, studentId: 1, approve: 3, reject: 2 }),
    ).toBe(true);
  });

  it('tells every room still kept of a clearing, past one never made', async () => {
    const rooms = memoryCouncilRoomsV1();
    const first = await sitting({ COUNCIL_ROOM: rooms }, 2026);
    const env = { ...testEnv, COUNCIL_ROOM: rooms } as RuntimeEnv;
    const ledger = councilLiveLedgerV1(env)!;
    const ana = await first.phone('Ana Lima');
    await first.command({ operation: 'start', code: first.code });
    await first.show(1);
    await ana.vote(1, 'approve');
    await first.reveal();
    await first.command({ operation: 'end', code: first.code });
    // The school's room moved to a code whose room was never made (its opening failed).
    const school = rooms.get(rooms.idFromName('council-room:school'));
    await school.fetch('https://room/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidate: 'GHJK22', replace: first.code }),
    });
    const one = { classId: 10, studentId: 1, approve: 1, reject: 0 };
    expect(await ledger.holds(first.code, one)).toBe(true);
    expect(await ledger.forget([10], 1)).toBe(true);
    expect(await ledger.holds(first.code, one)).toBe(false);
  });

  it('keeps a vote given after the screen cleared the room, when the Conselho clears after it', async () => {
    const rooms = memoryCouncilRoomsV1();
    const live = await sitting({ COUNCIL_ROOM: rooms });
    const ledger = councilLiveLedgerV1({ ...testEnv, COUNCIL_ROOM: rooms } as RuntimeEnv)!;
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    await live.reveal();
    // Limpar votação: the room first, a new vote at once, then the Conselho clears.
    await live.clear(10, 1);
    await ana.vote(1, 'reject');
    expect(await ledger.forget([10], 1)).toBe(true);
    expect((await live.room()).tally).toMatchObject({ reject: 1, voted: 1, revealed: false });
  });

  it("tells the rooms before the school's one of what the Conselho clears", async () => {
    const rooms = memoryCouncilRoomsV1();
    const first = await sitting({ COUNCIL_ROOM: rooms }, 2026);
    const ledger = councilLiveLedgerV1({ ...testEnv, COUNCIL_ROOM: rooms } as RuntimeEnv)!;
    const ana = await first.phone('Ana Lima');
    await first.command({ operation: 'start', code: first.code });
    await first.show(1);
    await ana.vote(1, 'approve');
    await first.reveal();
    await first.command({ operation: 'end', code: first.code });
    // A new meeting: the school's room is another one now.
    const next = await first.command({ operation: 'open', year: 2026 });
    expect(next.body.room.code).not.toBe(first.code);
    const one = { classId: 10, studentId: 1, approve: 1, reject: 0 };
    expect(await ledger.holds(first.code, one)).toBe(true);
    expect(await ledger.forget([10], 1)).toBe(true);
    expect(await ledger.holds(first.code, one)).toBe(false);
  });

  it('gives each change a new revision', async () => {
    const live = await sitting();
    const first = (await live.room()).revision;
    await live.command({ operation: 'start', code: live.code });
    expect((await live.room()).revision).toBeGreaterThan(first);
  });

  it('ends the room for everyone and refuses anything after it', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    await live.show(1);
    await ana.vote(1, 'approve');
    expect((await live.command({ operation: 'end', code: live.code })).body.room).toMatchObject({
      phase: 'ended',
      card: null,
      tally: { approve: 0, reject: 0, revealed: false },
    });
    expect((await live.reveal()).status).toBe(410);
    const again = await live.call('/api/council-live/join', {
      code: live.code,
      name: 'Outra Pessoa',
      role: 'teacher',
    });
    expect(again.status).toBe(410);
  });

  it('tells every phone and the Centro whom the meeting decided, whoever saw it', async () => {
    const live = await sitting();
    const ana = await live.phone('Ana Lima');
    await live.command({ operation: 'start', code: live.code });
    const decide = async (studentId: number, choice: string) => {
      await live.show(studentId);
      await ana.vote(studentId, choice);
      await live.reveal();
    };
    await decide(1, 'approve');
    await decide(2, 'reject');
    // Cleared, a result is no longer the meeting's; a student not shown to everyone never was.
    await decide(3, 'reject');
    await live.clear(10, 3);
    await live.show(4);
    await ana.vote(4, 'approve');
    // One shown before is on the way out of its class; Bia comes in only after all of them.
    const bia = await live.phone('Bia Rocha');
    await live.call('/api/council-live/leave', {}, ana.cookie);
    const back = await live.phone('Ana Lima');
    expect((await live.command({ operation: 'summary', code: live.code })).status).toBe(409);
    await live.command({ operation: 'end', code: live.code });
    const decided = [
      { studentId: 1, name: 'ALUNO SINTETICO 1', outcome: 'approved' },
      { studentId: 2, name: 'ALUNO SINTETICO 2', outcome: 'rejected' },
    ];
    for (const { cookie } of [bia, back]) {
      const seat = await live.call('/api/council-live/seat', undefined, cookie);
      expect(seat.status).toBe(410);
      const end = (await seat.json()) as { decided: unknown[] };
      expect(end).toMatchObject({ state: 'ended', code: live.code, decided });
      expect(end.decided).toHaveLength(2);
    }
    // Ana came in twice and is one person.
    expect((await live.command({ operation: 'summary', code: live.code })).body).toMatchObject({
      summary: { people: 2, decided },
    });
  });

  it('takes names typed of up to 13 characters', async () => {
    const live = await sitting();
    const join = (name: string) =>
      live.call('/api/council-live/join', { code: live.code, name, role: 'teacher' });
    expect((await join('Ana Exemplo13')).status).toBe(200);
    expect((await join('Ana Exemplo 14')).status).toBe(400);
    expect((await join('A')).status).toBe(400);
    // Spaces around do not count; spaces inside are made one.
    expect((await join('  Bia Exemplo  ')).status).toBe(200);
    expect((await join('Caio    Luz')).status).toBe(200);
    expect((await live.room()).participants.map((p) => p.name)).toEqual([
      'Ana Exemplo13',
      'Bia Exemplo',
      'Caio Luz',
    ]);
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
    const ana = await live.phone('Ana Lima');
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

  it('takes the commands of any coordinator of the school, and limits joins from one address', async () => {
    let allowed = true;
    const live = await sitting({
      PORTAL_SERVICE: { limitCouncilJoin: async () => allowed },
    } as Partial<RuntimeEnv>);
    const other = await sessionOf('00000000-0000-4000-8000-000000000002');
    const started = await live.command({ operation: 'start', code: live.code }, other);
    expect(started.status).toBe(200);
    expect((await live.room()).phase).toBe('running');
    expect((await live.phone('Ana Lima')).joined.status).toBe(200);
    allowed = false;
    const limited = await live.call('/api/council-live/join', {
      code: live.code,
      name: 'Tentativa',
      role: 'teacher',
    });
    expect(limited.status).toBe(429);
  });
});
