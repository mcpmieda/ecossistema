import { describe, expect, it, vi } from 'vitest';
import {
  CouncilRoomHostV1,
  type AttachmentV1,
} from '../../server/gradebook/council-live/room-host-v1';
import type { RoomV1 } from '../../server/gradebook/council-live/room-state-v1';
import type { CouncilLiveCardV1 } from '../../shared/gradebook-contracts/council/council-live-v1';

const CODE = 'ABC234';
const NONE = { approve: 0, reject: 0 };
const OWNER = 'conta-sintetica';
const card: CouncilLiveCardV1 = {
  studentId: 1,
  classId: 10,
  year: 2026,
  classLabel: '6A',
  name: 'ALUNO SINTETICO',
  number: 1,
  situation: 'Em recuperação',
  photo: 'data:image/jpeg;base64,AAAA',
  components: [{ subject: 'Matemática', mark: '55,5', below: true }],
  presence: '92,0%',
};

/** A socket as the Durable Object hands it over: what it was opened as, and what it was sent. */
function fakeSocketV1(attachment: unknown) {
  let kept = attachment;
  const sent: unknown[] = [];
  const socket = {
    sent,
    closed: false,
    failing: false,
    deserializeAttachment: () => kept,
    serializeAttachment: (value: unknown) => {
      kept = value;
    },
    send(data: string) {
      if (socket.failing) throw new Error('closed');
      sent.push(JSON.parse(data));
    },
    close() {
      socket.closed = true;
    },
  };
  return socket;
}
type FakeSocketV1 = ReturnType<typeof fakeSocketV1>;
const asSocket = (socket: FakeSocketV1) => socket as unknown as WebSocket;
const voted = (socket: FakeSocketV1) =>
  socket.sent.filter((message) => (message as { type: string }).type === 'voted');

/** One room's host in memory, with the sockets the test opens. */
async function roomHost() {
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
    sockets: () => sockets.map(asSocket),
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
  const command = (body: Record<string, unknown>) =>
    post('/command', { code: CODE, ...body }, { 'x-council-owner': OWNER });
  expect((await post('/create', { code: CODE, owner: OWNER, year: 2026 })).status).toBe(201);
  /** A phone in the room and its socket (in the room's list of sockets). */
  const phone = async (name: string, role = 'teacher') => {
    const joined = (await (await post('/join', { name, role })).json()) as { token: string };
    const id = joined.token.split('.')[0]!;
    const socket = fakeSocketV1({ role: 'seat', seat: id } satisfies AttachmentV1);
    sockets.push(socket);
    return { id, socket };
  };
  const send = (socket: FakeSocketV1, data: unknown) =>
    host.message(asSocket(socket), typeof data === 'string' ? data : JSON.stringify(data));
  const state = async () =>
    ((await (await command({ operation: 'state' })).json()) as { room: { tally: object } }).room;
  return { host, command, phone, send, state };
}
const vote = (id: number, choice: 'approve' | 'reject', tiebreak?: true) => ({
  type: 'vote',
  id,
  vote: { classId: 10, studentId: 1, choice, ...(tiebreak ? { tiebreak } : {}) },
});

describe('Conselho ao vivo: a phone votes over its socket', () => {
  it('counts as present only a phone whose socket is still open', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const room = await roomHost();
    const ana = await room.phone('Ana Lima');
    const bia = await room.phone('Bia Rocha');
    // Past the time a request alone keeps a phone present: only the sockets say it.
    vi.setSystemTime(Date.now() + 30_000);
    (bia.socket as { readyState?: number }).readyState = 2;
    const { participants } = (await room.state()) as unknown as {
      participants: { id: string; online: boolean }[];
    };
    expect(participants.map((person) => [person.id === ana.id, person.online])).toEqual([
      [true, true],
      [false, false],
    ]);
    vi.useRealTimers();
  });

  it('takes the vote and answers on the same socket, by its id, with the seat', async () => {
    const room = await roomHost();
    const ana = await room.phone('Ana Lima');
    await room.phone('Bia Rocha');
    await room.command({ operation: 'start' });
    await room.command({ operation: 'show', card, votable: true, counted: NONE });
    await room.send(ana.socket, vote(7, 'approve'));
    const [answer] = voted(ana.socket);
    expect(answer).toMatchObject({
      type: 'voted',
      id: 7,
      state: 'ready',
      seat: { mine: 'approve', voted: 1, voters: 2, result: null },
    });
    // The phone that votes has the student's photo already.
    expect((answer as { seat: { card: { photo: unknown } } }).seat.card.photo).toBeNull();
    expect(await room.state()).toMatchObject({ tally: { approve: 1, voted: 1, revealed: false } });
    // Shown, the vote is closed; the answer says so.
    await room.command({ operation: 'reveal' });
    await room.send(ana.socket, vote(8, 'reject'));
    expect(voted(ana.socket).at(-1)).toEqual({ type: 'voted', id: 8, state: 'invalid-request' });
    expect(await room.state()).toMatchObject({ tally: { approve: 1, reject: 0, revealed: true } });
  });

  it('answers a refusal: a seat the room does not know, a room ended, no room at all', async () => {
    const room = await roomHost();
    const ana = await room.phone('Ana Lima');
    await room.command({ operation: 'start' });
    await room.command({ operation: 'show', card, votable: true, counted: NONE });
    const stranger = fakeSocketV1({ role: 'seat', seat: 'desconhecido' });
    await room.send(stranger, vote(1, 'approve'));
    expect(stranger.sent).toEqual([{ type: 'voted', id: 1, state: 'not-authorized' }]);
    await room.command({ operation: 'end' });
    await room.send(ana.socket, vote(2, 'approve'));
    expect(voted(ana.socket)).toEqual([{ type: 'voted', id: 2, state: 'ended' }]);

    const empty = new CouncilRoomHostV1({
      load: async () => null,
      store: async () => undefined,
      clear: async () => undefined,
      loadStudents: async () => new Map(),
      storeStudent: async () => undefined,
      spent: async () => false,
      loadPointer: async () => null,
      storePointer: async () => undefined,
      loadNext: async () => null,
      storeNext: async () => undefined,
      wakeAt: async () => undefined,
      sockets: () => [],
      accept: () => null,
    });
    const lost = fakeSocketV1({ role: 'seat', seat: ana.id });
    await empty.message(asSocket(lost), JSON.stringify(vote(3, 'approve')));
    expect(lost.sent).toEqual([{ type: 'voted', id: 3, state: 'not-found' }]);
  });

  it('ignores what is not a phone’s vote: the coordinator’s socket, bad JSON, too long, other shapes', async () => {
    const room = await roomHost();
    const ana = await room.phone('Ana Lima');
    await room.command({ operation: 'start' });
    await room.command({ operation: 'show', card, votable: true, counted: NONE });
    const coordinator = fakeSocketV1({ role: 'coordinator' } satisfies AttachmentV1);
    await room.send(coordinator, vote(1, 'approve'));
    expect(coordinator.sent).toEqual([]);
    const unknown = fakeSocketV1({ role: 'intruso' });
    await room.send(unknown, vote(1, 'approve'));
    expect(unknown.sent).toEqual([]);
    await room.send(ana.socket, '{"type":"vote",');
    // A vote that parses, but longer than any vote.
    await room.send(ana.socket, `${JSON.stringify(vote(2, 'approve'))}${' '.repeat(1100)}`);
    await room.send(ana.socket, { ...vote(3, 'approve'), type: 'other' });
    await room.send(ana.socket, { ...vote(4, 'approve'), id: -1 });
    await room.send(ana.socket, { ...vote(5, 'approve'), extra: true });
    await room.host.message(asSocket(ana.socket), new TextEncoder().encode('x').buffer);
    expect(voted(ana.socket)).toEqual([]);
    expect(await room.state()).toMatchObject({ tally: { approve: 0, voted: 0 } });
  });

  it('keeps a vote taken when the socket closed before the answer', async () => {
    const room = await roomHost();
    const ana = await room.phone('Ana Lima');
    await room.command({ operation: 'start' });
    await room.command({ operation: 'show', card, votable: true, counted: NONE });
    ana.socket.failing = true;
    await expect(room.send(ana.socket, vote(1, 'reject'))).resolves.toBeUndefined();
    expect(await room.state()).toMatchObject({ tally: { reject: 1, voted: 1 } });
  });

  it('takes the director’s tie-break once the result is shown even', async () => {
    const room = await roomHost();
    const ana = await room.phone('Ana Lima');
    const bia = await room.phone('Bia Rocha');
    const davi = await room.phone('Davi Diretor', 'director');
    await room.command({ operation: 'start' });
    await room.command({ operation: 'show', card, votable: true, counted: NONE });
    await room.send(ana.socket, vote(1, 'approve'));
    await room.send(bia.socket, vote(1, 'reject'));
    await room.send(davi.socket, vote(1, 'approve', true));
    expect(voted(davi.socket).at(-1)).toMatchObject({ state: 'invalid-request' });
    await room.command({ operation: 'reveal' });
    await room.send(davi.socket, vote(2, 'reject', true));
    expect(voted(davi.socket).at(-1)).toMatchObject({
      id: 2,
      state: 'ready',
      seat: { result: { approve: 1, reject: 2 }, tiebreak: 'reject', tiebreakMine: true },
    });
  });
});
