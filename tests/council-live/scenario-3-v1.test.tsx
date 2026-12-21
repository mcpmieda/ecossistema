// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  CouncilRoomHostV1,
  type AttachmentV1,
} from '../../server/gradebook/council-live/room-host-v1';
import type { RoomV1 } from '../../server/gradebook/council-live/room-state-v1';
import type {
  CouncilLiveCardV1,
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import { CouncilLiveBallotV1 } from '../../src/features/gradebook/council/live/council-live-v1';

/*
 * "Mostrar resultado" end to end in the room (BN-DEC-062): nothing to show without a vote, a
 * result of the Centro's votes only or before every phone voted, the ballot closed to the phones
 * after it (socket and request) and open to the Centro's votes, a tie with and without a director
 * who votes, and the director taken off the
 * vote after the result. The Centro's panel is drawn from the room's own view.
 */

afterEach(cleanup);

const CODE = 'ABC234';
const OWNER = 'conta-sintetica';
const NONE = { approve: 0, reject: 0 };
const card = (studentId: number): CouncilLiveCardV1 => ({
  studentId,
  classId: 10,
  year: 2026,
  classLabel: '6A',
  name: `ALUNO SINTETICO ${studentId}`,
  number: studentId,
  situation: 'Em conselho',
  photo: null,
  components: [{ subject: 'Matemática', mark: '55,5', below: true }],
  presence: '92,0%',
});

type SentV1 = { type: string; id?: number; state?: string; seat?: CouncilLiveSeatV1 };
function fakeSocketV1(attachment: unknown) {
  let kept = attachment;
  const sent: SentV1[] = [];
  return {
    sent,
    deserializeAttachment: () => kept,
    serializeAttachment: (value: unknown) => {
      kept = value;
    },
    send: (data: string) => void sent.push(JSON.parse(data) as SentV1),
    close: () => undefined,
  };
}
type FakeSocketV1 = ReturnType<typeof fakeSocketV1>;

async function sittingV1() {
  let kept: RoomV1 | null = null;
  const sockets: FakeSocketV1[] = [];
  const host = new CouncilRoomHostV1({
    load: async () => kept,
    store: async (room) => {
      kept = room;
    },
    clear: async () => {
      kept = null;
    },
    loadStudents: async () => new Map(),
    storeStudent: async () => undefined,
    spent: async () => false,
    loadPointer: async () => null,
    storePointer: async () => undefined,
    loadNext: async () => null,
    storeNext: async () => undefined,
    wakeAt: async () => undefined,
    sockets: () => sockets as unknown as WebSocket[],
    accept: () => null,
  });
  const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
    host.fetch(
      new Request(`https://room${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
      }),
    );
  const command = async (body: Record<string, unknown>) => {
    const response = await post('/command', { code: CODE, ...body }, { 'x-council-owner': OWNER });
    return {
      status: response.status,
      room: ((await response.json()) as { room?: CouncilLiveRoomV1 }).room,
    };
  };
  expect((await post('/create', { code: CODE, owner: OWNER, year: 2026 })).status).toBe(201);
  const centro = fakeSocketV1({ role: 'coordinator' } satisfies AttachmentV1);
  sockets.push(centro);
  let voteId = 0;
  const phone = async (name: string, role: 'teacher' | 'director' = 'teacher') => {
    const joined = (await (await post('/join', { name, role })).json()) as { token: string };
    const id = joined.token.split('.')[0]!;
    const socket = fakeSocketV1({ role: 'seat', seat: id } satisfies AttachmentV1);
    sockets.push(socket);
    const at = (studentId: number, choice: 'approve' | 'reject', tiebreak?: true) => ({
      classId: 10,
      studentId,
      choice,
      ...(tiebreak ? { tiebreak } : {}),
    });
    return {
      id,
      socket,
      /** A vote on the phone's socket: the room's answer to it. */
      bySocket: async (studentId: number, choice: 'approve' | 'reject', tiebreak?: true) => {
        const sent = ++voteId;
        await host.message(
          socket as unknown as WebSocket,
          JSON.stringify({ type: 'vote', id: sent, vote: at(studentId, choice, tiebreak) }),
        );
        return socket.sent.find((message) => message.type === 'voted' && message.id === sent)!;
      },
      /** The same vote by request (the phone without its socket): the status. */
      byRequest: async (studentId: number, choice: 'approve' | 'reject', tiebreak?: true) =>
        (await post('/vote', at(studentId, choice, tiebreak), { 'x-council-seat': joined.token }))
          .status,
      /** What the phone sees now, as the room last sent it on the socket. */
      seat: () => socket.sent.filter((message) => message.type === 'seat').at(-1)!.seat!,
    };
  };
  const state = async () => (await command({ operation: 'state' })).room!;
  const show = (studentId: number, votable = true) =>
    command({ operation: 'show', card: card(studentId), votable, counted: NONE });
  const unknown = (studentId: number, choice: 'approve' | 'reject') =>
    command({ operation: 'unknown', classId: 10, studentId, choice });
  const drop = (studentId: number, choice: 'approve' | 'reject') =>
    command({ operation: 'unknown-drop', classId: 10, studentId, choice });
  const reveal = () => command({ operation: 'reveal' });
  const lastRoom = () =>
    centro.sent.filter((message) => message.type === 'room').at(-1) as unknown as {
      room: CouncilLiveRoomV1;
    };
  return { command, phone, state, show, unknown, drop, reveal, lastRoom };
}

/** The Centro's panel as it draws the room's view. */
const panel = (room: CouncilLiveRoomV1) =>
  render(
    <CouncilLiveBallotV1
      room={room}
      phones
      manual={false}
      notice={null}
      steps={null}
      waiting={false}
      busy={false}
      onReveal={() => undefined}
      onVote={() => undefined}
      onDrop={() => undefined}
      onRemove={() => undefined}
    >
      {null}
    </CouncilLiveBallotV1>,
  );

it("refuses a result without a vote, shows one of the Centro's votes only, and closes the ballot to the phones", async () => {
  const live = await sittingV1();
  const ana = await live.phone('Ana Lima');
  await live.command({ operation: 'start' });
  // A student without a vote open: nothing to show, nor a vote of the Centro.
  await live.show(1, false);
  expect((await live.reveal()).status).toBe(409);
  expect((await live.unknown(1, 'approve')).status).toBe(409);
  await live.show(2);
  expect((await live.reveal()).status).toBe(409);
  // A vote of the Centro and its removal leave nothing to show.
  await live.unknown(2, 'approve');
  await live.drop(2, 'approve');
  expect((await live.reveal()).status).toBe(409);
  panel(await live.state());
  expect(screen.getByRole('button', { name: 'Mostrar resultado' }).hasAttribute('disabled')).toBe(
    true,
  );
  cleanup();

  // Only the Centro's, before the phone voted: they count among who voted, and the result goes to
  // the Centro and the phone in the same change.
  await live.unknown(2, 'approve');
  await live.unknown(2, 'approve');
  await live.unknown(2, 'reject');
  const shown = await live.reveal();
  expect(shown.status).toBe(200);
  expect(shown.room!.tally).toMatchObject({
    approve: 2,
    reject: 1,
    voted: 3,
    voters: 4,
    revealed: true,
  });
  expect(live.lastRoom().room.revision).toBe(shown.room!.revision);
  expect(ana.seat()).toMatchObject({
    revision: shown.room!.revision,
    result: { approve: 2, reject: 1 },
    mine: null,
    tiebreak: null,
  });

  // Closed to the phone, on its socket and by request; the Centro still votes, for whoever has no
  // phone.
  expect(await ana.bySocket(2, 'approve')).toMatchObject({ state: 'invalid-request' });
  expect(await ana.byRequest(2, 'reject')).toBe(409);
  expect((await live.unknown(2, 'reject')).status).toBe(200);
  expect((await live.state()).tally).toMatchObject({
    approve: 2,
    reject: 2,
    voted: 4,
    revealed: true,
  });
  expect(ana.seat().mine).toBeNull();
  panel(await live.state());
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.getAllByText('Manual')).toHaveLength(4);
});

it('shows a result before every phone voted; nobody votes after it, a changed mind neither', async () => {
  const live = await sittingV1();
  const ana = await live.phone('Ana Lima');
  const bia = await live.phone('Bia Rocha');
  const caio = await live.phone('Caio Melo');
  await live.command({ operation: 'start' });
  await live.show(3);
  expect(await ana.bySocket(3, 'reject')).toMatchObject({ state: 'ready', seat: { result: null } });
  expect(await bia.byRequest(3, 'reject')).toBe(200);
  // Before the result, no phone sees the counts, nor the Centro's panel the outcome.
  expect(caio.seat()).toMatchObject({ voted: 2, voters: 3, result: null });
  panel(await live.state());
  expect(screen.queryByText('Reprovado')).toBeNull();
  cleanup();

  const shown = await live.reveal();
  expect(shown.room!.tally).toMatchObject({
    approve: 0,
    reject: 2,
    voted: 2,
    voters: 3,
    revealed: true,
  });
  for (const phone of [ana, bia, caio])
    expect(phone.seat()).toMatchObject({ result: { approve: 0, reject: 2 }, tiebreak: null });

  expect(await caio.bySocket(3, 'approve')).toMatchObject({ state: 'invalid-request' });
  expect(await caio.byRequest(3, 'approve')).toBe(409);
  expect(await ana.bySocket(3, 'approve')).toMatchObject({ state: 'invalid-request' });
  expect(await bia.byRequest(3, 'approve')).toBe(409);
  // A teacher's try at a tie-break is no way around it either.
  expect(await ana.bySocket(3, 'approve', true)).toMatchObject({ state: 'invalid-request' });
  expect((await live.state()).tally).toMatchObject({
    approve: 0,
    reject: 2,
    voted: 2,
    revealed: true,
  });
  expect(caio.seat().mine).toBeNull();
});

it('leaves a tie without colour when there is no director, and asks the one in the room, who does not vote', async () => {
  const live = await sittingV1();
  const ana = await live.phone('Ana Lima');
  const bia = await live.phone('Bia Rocha');
  await live.command({ operation: 'start' });
  await live.show(4);
  await ana.bySocket(4, 'approve');
  await bia.bySocket(4, 'reject');
  await live.reveal();
  for (const phone of [ana, bia])
    expect(phone.seat()).toMatchObject({ result: { approve: 1, reject: 1 }, tiebreak: null });
  panel(await live.state());
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.queryByText('Aguardando o desempate do diretor')).toBeNull();
  cleanup();

  // The director comes in without a vote: asked once the tie is shown.
  const davi = await live.phone('Davi Diretor', 'director');
  await live.show(5);
  expect(await davi.bySocket(5, 'approve')).toMatchObject({ state: 'invalid-request' });
  await bia.bySocket(5, 'approve');
  await ana.bySocket(5, 'reject');
  // No tie-break before the result.
  expect(await davi.bySocket(5, 'reject', true)).toMatchObject({ state: 'invalid-request' });
  await live.reveal();
  expect(davi.seat()).toMatchObject({ tiebreak: 'ask', result: { approve: 1, reject: 1 } });
  expect(ana.seat().tiebreak).toBe('wait');
  expect(bia.seat().tiebreak).toBe('wait');
  panel(await live.state());
  expect(screen.getByText('Aguardando o desempate do diretor')).toBeTruthy();
  cleanup();
  // A vote of theirs stays closed; the tie-break is open, by request too.
  expect(await davi.bySocket(5, 'reject')).toMatchObject({ state: 'invalid-request' });
  expect(await davi.byRequest(5, 'reject', true)).toBe(200);
  expect((await live.state()).tally).toMatchObject({ approve: 1, reject: 2, tiebreak: 'reject' });
  expect(ana.seat()).toMatchObject({ result: { approve: 1, reject: 2 }, tiebreak: 'reject' });
  expect(davi.seat()).toMatchObject({ tiebreak: 'reject', tiebreakMine: true });
  panel(await live.state());
  expect(screen.getByText('Reprovado')).toBeTruthy();
  expect(screen.getByText('Desempate do diretor: Reprovar')).toBeTruthy();
});

it('asks the director whatever the switch says, and keeps what was shown', async () => {
  const live = await sittingV1();
  const ana = await live.phone('Ana Lima');
  const davi = await live.phone('Davi Diretor', 'director');
  // Turned on before the meeting: votes like anyone.
  await live.command({ operation: 'voter', participantId: davi.id, votes: true });
  await live.command({ operation: 'start' });
  await live.show(6);
  await ana.bySocket(6, 'approve');
  await davi.bySocket(6, 'reject');
  await live.reveal();
  expect(davi.seat().tiebreak).toBe('ask');

  // Off the vote: the result shown stays as it was (their vote in it), and they still break it.
  await live.command({ operation: 'voter', participantId: davi.id, votes: false });
  const off = await live.state();
  expect(off.tally).toMatchObject({
    approve: 1,
    reject: 1,
    voted: 1,
    voters: 1,
    revealed: true,
    tiebreak: null,
  });
  expect(ana.seat()).toMatchObject({ result: { approve: 1, reject: 1 }, tiebreak: 'wait' });
  expect(davi.seat()).toMatchObject({ me: { votes: false }, tiebreak: 'ask', tiebreakMine: false });
  panel(off);
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(screen.getByText('Aguardando o desempate do diretor')).toBeTruthy();
  cleanup();
  expect(await davi.bySocket(6, 'approve', true)).toMatchObject({ state: 'ready' });
  // Given, it stays as shown, and nobody changes it.
  expect((await live.state()).tally).toMatchObject({ approve: 2, reject: 1, tiebreak: 'approve' });
  expect(await davi.bySocket(6, 'reject', true)).toMatchObject({ state: 'invalid-request' });
  expect(ana.seat()).toMatchObject({ result: { approve: 2, reject: 1 }, tiebreak: 'approve' });
  // Cleared, the vote opens again for who votes: no longer the director.
  await live.command({ operation: 'clear', classId: 10, studentId: 6 });
  expect(ana.seat()).toMatchObject({ result: null, mine: null, tiebreak: null });
  expect(await ana.bySocket(6, 'reject')).toMatchObject({ state: 'ready' });
  expect(await davi.bySocket(6, 'reject')).toMatchObject({ state: 'invalid-request' });
});
