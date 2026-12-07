import { z } from 'zod';
import {
  councilLiveCardSchemaV1,
  councilLiveCodeV1,
  councilLiveCommandSchemaV1,
  councilLiveJoinSchemaV1,
  councilLiveVoteSchemaV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import {
  clearV1,
  createRoomV1,
  endV1,
  handV1,
  joinRoomV1,
  removeSeatV1,
  revealV1,
  roomViewV1,
  seatViewV1,
  showV1,
  startV1,
  voteV1,
  type RoomFailureV1,
  type RoomV1,
} from './room-state-v1';

/*
 * One sitting of the Conselho ao vivo (BN-DEC-062), named by its code. The host answers the
 * Centro's Functions only (phones never reach it but through them) and keeps the room (a few
 * kilobytes) where its context says: the Durable Object's own storage in the Worker
 * (room-object-v1.ts), memory in the local preview.
 */

export const attachmentV1 = z.union([
  z.object({ role: z.literal('coordinator') }).strict(),
  z.object({ role: z.literal('seat'), seat: z.string() }).strict(),
]);
export type AttachmentV1 = z.infer<typeof attachmentV1>;
/** Where the room lives and how its sockets are reached. */
export type RoomContextV1 = {
  load(): Promise<RoomV1 | null>;
  store(room: RoomV1): Promise<void>;
  clear(): Promise<void>;
  wakeAt(time: number): Promise<void>;
  /** The open sockets, each with what it was opened as. */
  sockets(): readonly WebSocket[];
  /** A new socket opened as `attachment`; null where sockets are not served (the preview). */
  accept(attachment: AttachmentV1): { response: Response; socket: WebSocket } | null;
};
/** A phone without a socket counts as present this long after its last request. */
const HEARD_V1 = 20_000;
/** After the end, the room's storage is cleared this long later. */
const CLEAR_AFTER_V1 = 3_600_000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
const FAILURE_STATUS_V1: Record<RoomFailureV1, number> = {
  'invalid-request': 409,
  'not-found': 404,
  full: 409,
  ended: 410,
};
const failed = (failure: RoomFailureV1) => json({ state: failure }, FAILURE_STATUS_V1[failure]);
/** 128 bits, URL-safe: the secret a phone's cookie proves its seat with. */
function randomTokenV1(bytes: number): string {
  const raw = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCodePoint(...raw))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}
/** Equal strings, compared in a time that does not tell where they differ. */
function sameV1(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++)
    difference |= (left.codePointAt(index) ?? 0) ^ (right.codePointAt(index) ?? 0);
  return difference === 0;
}

export class CouncilRoomHostV1 {
  private room: RoomV1 | null = null;
  private loaded = false;
  /** Seat id → last request, for phones without a socket; memory only. */
  private readonly heard = new Map<string, number>();

  constructor(private readonly ctx: RoomContextV1) {}

  private async ensureLoaded(): Promise<void> {
    if (this.loaded) return;
    // A room kept in an older shape (before revisions) is taken as gone; rooms live hours.
    const kept = await this.ctx.load();
    this.room = typeof kept?.revision === 'number' ? kept : null;
    this.loaded = true;
  }

  async fetch(request: Request): Promise<Response> {
    await this.ensureLoaded();
    const path = new URL(request.url).pathname;
    if (path === '/create') return this.create(await request.json().catch(() => null));
    const room = this.room;
    if (!room) return failed('not-found');
    // The coordinator's requests carry who sent them: only who opened the room commands it.
    const owner = request.headers.get('x-council-owner');
    if (owner !== null && owner !== room.owner) return json({ state: 'not-authorized' }, 403);
    if (path === '/command') {
      if (owner === null) return json({ state: 'not-authorized' }, 403);
      return this.command(room, await request.json().catch(() => null));
    }
    if (path === '/socket') return this.socket(room, request, owner !== null);
    if (path === '/join') return this.join(room, await request.json().catch(() => null));
    return this.phone(room, path, request);
  }

  /** Every other request is a phone's, proven by its seat token. */
  private async phone(room: RoomV1, path: string, request: Request): Promise<Response> {
    const seat = this.seatOf(room, request.headers.get('x-council-seat') ?? '');
    if (!seat) return json({ state: 'not-authorized' }, 401);
    this.heard.set(seat.id, Date.now());
    if (room.phase === 'ended') return failed('ended');
    if (path === '/seat') return json({ state: 'ready', seat: seatViewV1(room, seat) });
    if (path === '/leave') return this.apply(removeSeatV1(room, seat.id), () => json({}));
    if (path === '/vote') {
      const body = councilLiveVoteSchemaV1.safeParse(await request.json().catch(() => null));
      if (!body.success) return failed('invalid-request');
      return this.apply(voteV1(room, seat.id, body.data), (next) =>
        json({ state: 'ready', seat: seatViewV1(next, seat) }),
      );
    }
    return failed('not-found');
  }

  /** A new room under this code; a code still in use is refused, so the Centro draws another. */
  private async create(input: unknown): Promise<Response> {
    const code = z
      .object({ code: councilLiveCodeV1, owner: z.string().min(1).max(200) })
      .safeParse(input);
    if (!code.success) return failed('invalid-request');
    if (this.room && this.room.phase !== 'ended') return json({ state: 'taken' }, 409);
    const room = await this.save(createRoomV1(code.data.code, code.data.owner, Date.now()));
    await this.ctx.wakeAt(room.endsAt);
    return json({ state: 'ready', room: this.roomView(room) }, 201);
  }

  private async command(room: RoomV1, input: unknown): Promise<Response> {
    const parsed = councilLiveCommandSchemaV1.safeParse(input);
    if (!parsed.success || parsed.data.operation === 'open') return failed('invalid-request');
    const command = parsed.data;
    if (command.operation === 'state') return json({ state: 'ready', room: this.roomView(room) });
    if (room.phase === 'ended') return failed('ended');
    const ready = (next: RoomV1) => json({ state: 'ready', room: this.roomView(next) });
    switch (command.operation) {
      case 'start':
        return this.apply(startV1(room), ready);
      case 'show':
        return this.apply(
          showV1(
            room,
            councilLiveCardSchemaV1.parse(command.card),
            command.votable,
            command.counted,
          ),
          ready,
        );
      case 'hand':
        return this.apply(handV1(room, command.hand), ready);
      case 'reveal':
        return this.apply(revealV1(room), ready);
      case 'clear':
        return this.apply(clearV1(room, command.classId, command.studentId), ready);
      case 'remove':
        return this.apply(removeSeatV1(room, command.participantId), ready);
      case 'end': {
        const ended = await this.save(endV1(room));
        await this.ctx.wakeAt(Date.now() + CLEAR_AFTER_V1);
        return ready(ended);
      }
    }
  }

  private async join(room: RoomV1, input: unknown): Promise<Response> {
    const parsed = councilLiveJoinSchemaV1.omit({ code: true }).safeParse(input);
    if (!parsed.success) return failed('invalid-request');
    const ids = { id: randomTokenV1(12), secret: randomTokenV1(16) };
    return this.apply(joinRoomV1(room, parsed.data, ids), (next) => {
      const seat = next.seats.at(-1)!;
      this.heard.set(seat.id, Date.now());
      return json({
        state: 'ready',
        token: `${ids.id}.${ids.secret}`,
        seat: seatViewV1(next, seat),
      });
    });
  }

  /** The coordinator's socket, or a phone's (proven by its seat token). */
  private socket(room: RoomV1, request: Request, owner: boolean): Response {
    if (request.headers.get('Upgrade') !== 'websocket') return failed('invalid-request');
    const role = new URL(request.url).searchParams.get('role');
    const seat =
      role === 'seat' ? this.seatOf(room, request.headers.get('x-council-seat') ?? '') : null;
    if (!(role === 'coordinator' && owner) && !seat) return json({ state: 'not-authorized' }, 401);
    // One socket for each seat: a new one (a reload, another tab) closes the ones before it.
    if (seat)
      for (const socket of this.ctx.sockets()) {
        const attached = attachmentV1.safeParse(socket.deserializeAttachment());
        if (attached.success && attached.data.role === 'seat' && attached.data.seat === seat.id)
          socket.close(1000, 'replaced');
      }
    const opened = this.ctx.accept(
      seat ? { role: 'seat', seat: seat.id } : { role: 'coordinator' },
    );
    // Without sockets (the local preview) the screens ask for the room instead.
    if (!opened) return json({ state: 'unavailable' }, 501);
    this.send(opened.socket, room);
    // Who is present changed: the coordinator sees it.
    if (seat) this.broadcast(room, 'coordinator');
    return opened.response;
  }

  /** A socket closed: who is present changed (the room is read again after a hibernation). */
  async closed(): Promise<void> {
    await this.ensureLoaded();
    if (this.room) this.broadcast(this.room, 'coordinator');
  }

  async alarm(): Promise<void> {
    await this.ensureLoaded();
    const room = this.room;
    if (!room) return;
    if (room.phase !== 'ended') {
      // Past its hours the room ends by itself; its storage goes an hour later.
      await this.save(endV1(room));
      await this.ctx.wakeAt(Date.now() + CLEAR_AFTER_V1);
      return;
    }
    for (const socket of this.ctx.sockets()) socket.close(1000, 'ended');
    await this.ctx.clear();
    this.room = null;
  }

  private seatOf(room: RoomV1, token: string) {
    const [id = '', secret = ''] = token.split('.');
    const seat = room.seats.find((item) => item.id === id);
    return seat && sameV1(seat.secret, secret) ? seat : null;
  }

  /** A change kept and sent to everyone in the room, or the reason it was refused. */
  private async apply(
    change: RoomV1 | RoomFailureV1,
    answer: (room: RoomV1) => Response,
  ): Promise<Response> {
    if (typeof change === 'string') return failed(change);
    return answer(await this.save(change));
  }

  /** Each change kept is a new revision: a screen drops a view older than the one it shows (an
   * answer overtaken by a later broadcast). */
  private async save(change: RoomV1): Promise<RoomV1> {
    const room = { ...change, revision: change.revision + 1 };
    this.room = room;
    await this.ctx.store(room);
    this.broadcast(room);
    return room;
  }

  private online(room: RoomV1): Set<string> {
    const now = Date.now();
    const present = new Set<string>();
    for (const socket of this.ctx.sockets()) {
      const attached = attachmentV1.safeParse(socket.deserializeAttachment());
      if (attached.success && attached.data.role === 'seat') present.add(attached.data.seat);
    }
    for (const seat of room.seats)
      if (now - (this.heard.get(seat.id) ?? 0) < HEARD_V1) present.add(seat.id);
    return present;
  }

  private roomView(room: RoomV1) {
    return roomViewV1(room, this.online(room));
  }

  /** Each socket gets its own view: the coordinator the room, a phone its seat. A phone whose seat
   * was removed, or a room that ended, is told so and closed. */
  private send(socket: WebSocket, room: RoomV1): void {
    const attached = attachmentV1.safeParse(socket.deserializeAttachment());
    if (!attached.success) return socket.close(1008, 'unknown');
    try {
      if (room.phase === 'ended') {
        socket.send(JSON.stringify({ type: 'ended' }));
        return socket.close(1000, 'ended');
      }
      if (attached.data.role === 'coordinator') {
        socket.send(JSON.stringify({ type: 'room', room: this.roomView(room) }));
        return;
      }
      const seatId = attached.data.seat;
      const seat = room.seats.find((item) => item.id === seatId);
      if (!seat) {
        socket.send(JSON.stringify({ type: 'removed' }));
        return socket.close(1000, 'removed');
      }
      socket.send(JSON.stringify({ type: 'seat', seat: seatViewV1(room, seat) }));
    } catch {
      // A socket closing meanwhile: the next change reaches the others.
    }
  }

  private broadcast(room: RoomV1, only?: 'coordinator'): void {
    for (const socket of this.ctx.sockets()) {
      if (only) {
        const attached = attachmentV1.safeParse(socket.deserializeAttachment());
        if (!attached.success || attached.data.role !== only) continue;
      }
      this.send(socket, room);
    }
  }
}
