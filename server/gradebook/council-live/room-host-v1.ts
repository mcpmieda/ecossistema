import { z } from 'zod';
import { councilLiveExtrasKeyV1 as extrasKeyV1 } from '../../../shared/gradebook-contracts/council/council-live-basics-v1';
import {
  councilLiveCardSchemaV1,
  councilLiveChairSchemaV1,
  councilLiveCodeV1,
  councilLiveCommandSchemaV1,
  councilLiveFirstNameV1,
  councilLiveJoinSchemaV1,
  councilLiveVoteSchemaV1,
  type CouncilLiveEndV1,
  type CouncilLiveSummaryV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import {
  chairV1,
  clearV1,
  createRoomV1,
  decidedV1,
  directorV1,
  endV1,
  dropUnknownVoteV1,
  inUseV1,
  joinRoomV1,
  unknownVoteV1,
  removeSeatV1,
  voterV1,
  revealV1,
  roomViewV1,
  seatViewV1,
  showV1,
  startV1,
  studentDecidedV1,
  type StudentV1,
  voteV1,
  withoutExtrasV1,
  type RoomFailureV1,
  type RoomV1,
  forgetV1,
  holdsResultV1,
  seatOfEntryV1,
  sameSecretV1,
} from './room-state-v1';

/*
 * One sitting of the Conselho ao vivo (BN-DEC-062), named by its code. The host answers the
 * Centro's Functions only (phones never reach it but through them) and keeps the room where its
 * context says: the Durable Object's own storage in the Worker
 * (room-object-v1.ts), memory in the local preview.
 */

export const attachmentV1 = z.union([
  z.object({ role: z.literal('coordinator') }).strict(),
  // `extras`: the key of the extras this phone's socket has, kept with the socket so a hibernation
  // does not send them all again.
  z
    .object({ role: z.literal('seat'), seat: z.string(), extras: z.string().max(40).optional() })
    .strict(),
]);
export type AttachmentV1 = z.infer<typeof attachmentV1>;
/** Where the room lives and how its sockets are reached. */
export type RoomContextV1 = {
  load(): Promise<RoomV1 | null>;
  store(room: RoomV1): Promise<void>;
  /** The students the meeting decided (class:student), apart from the room, which is stored whole
   * with every vote: their photos weigh. For the screens of the end, erased with the room. */
  loadStudents(): Promise<ReadonlyMap<string, StudentV1>>;
  storeStudent(key: string, student: StudentV1): Promise<void>;
  /** Erases the room, keeping only that its code was used: a code serves one meeting. */
  clear(): Promise<void>;
  /** Whether a room under this code was erased already. */
  spent(): Promise<boolean>;
  /** In the school's own object (no room in it): the code of the school's room. */
  loadPointer(): Promise<string | null>;
  storePointer(code: string): Promise<void>;
  /** In the school's own object: the code of its next room, reached ahead (see `next`); null
   * takes it away. */
  loadNext(): Promise<string | null>;
  storeNext(code: string | null): Promise<void>;
  wakeAt(time: number): Promise<void>;
  /** In the school's own object: the codes of its rooms before the current one, newest first, told
   * of what the Conselho clears while they are kept (BN-DEC-118). */
  loadRecent?(): Promise<readonly RecentRoomV1[]>;
  storeRecent?(rooms: readonly RecentRoomV1[]): Promise<void>;
  /** The open sockets, each with what it was opened as. */
  sockets(): readonly WebSocket[];
  /** When a socket's last 'ping' was answered without waking the room; null before the first. */
  pingedAt?(socket: WebSocket): number | null;
  /** A new socket opened as `attachment`; null where sockets are not served (the preview). */
  accept(attachment: AttachmentV1): { response: Response; socket: WebSocket } | null;
};
/** A phone's vote over its socket, answered on it by the same id: no request through the Centro's
 * Functions, so the vote reaches the room sooner. */
const socketVoteV1 = z
  .object({
    type: z.literal('vote'),
    id: z.number().int().min(0).max(1_000_000_000),
    vote: councilLiveVoteSchemaV1,
  })
  .strict();
/** A result the Conselho is asked to record, and students it clears (BN-DEC-118). */
const recordedV1 = z
  .object({
    classId: z.number().int().min(1),
    studentId: z.number().int().min(1),
    approve: z.number().int().min(0).max(99),
    reject: z.number().int().min(0).max(99),
  })
  .strict();
const forgetV1Schema = z
  .object({
    classIds: z.array(z.number().int().min(1)).max(200),
    studentId: z.number().int().min(1).optional(),
  })
  .strict();
/** A room the school's replaced, and when: kept while the room may be (its storage goes an hour
 * after its end, which came before it was replaced). */
export type RecentRoomV1 = { readonly code: string; readonly at: number };
const keptRecentV1 = (recent: readonly RecentRoomV1[], now: number) =>
  recent.filter((item) => typeof item.at === 'number' && now - item.at < CLEAR_AFTER_V1 + 600_000);
/** A phone without a socket counts as present this long after its last request. */
const HEARD_V1 = 20_000;
/** A socket whose phone stopped asking whether the room still hears it (every 10 s; 25 s before
 * BN-DEC-116) is a phone gone, though the network has not closed it yet. */
const SILENT_V1 = 40_000;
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
  'director-taken': 409,
  'name-taken': 409,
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
export class CouncilRoomHostV1 {
  private room: RoomV1 | null = null;
  private loading: Promise<void> | null = null;
  /** Seat id → last request, for phones without a socket; memory only. */
  private readonly heard = new Map<string, number>();
  /** What each phone's socket was last sent, but its revision; memory only (after a
   * hibernation, each phone gets its seat once more, without the extras it has). */
  private readonly lastSeen = new WeakMap<WebSocket, string>();
  /** The student decided last stored, with or without its photo; memory only. */
  private storedStudent: string | null = null;
  /** The claims on the school's room, one after the other: two screens opening at once get the
   * same code. */
  private claims: Promise<unknown> = Promise.resolve();

  constructor(private readonly ctx: RoomContextV1) {}

  /** Read once, by the first request: two requests at once never load it twice (the second would
   * put back the room as it was before the first one's change). */
  private ensureLoaded(): Promise<void> {
    this.loading ??= this.ctx.load().then((kept) => {
      this.room = kept;
    });
    return this.loading;
  }

  async fetch(request: Request): Promise<Response> {
    // The body first, the room after: reading it may let another request in, and a change applied
    // to the room as it was before that would undo the other's (two votes at once).
    const body: unknown = request.method === 'POST' ? await request.json().catch(() => null) : null;
    const path = new URL(request.url).pathname;
    if (path === '/pointer')
      return json({
        code: await this.ctx.loadPointer(),
        recent: keptRecentV1((await this.ctx.loadRecent?.()) ?? [], Date.now()).map(
          (item) => item.code,
        ),
      });
    if (path === '/claim') return this.claim(body);
    if (path === '/next') return this.next(body);
    // Reached once ahead of its meeting: the object is there, nothing read or kept.
    if (path === '/warm') return new Response(null, { status: 204 });
    await this.ensureLoaded();
    if (path === '/create') return this.create(body);
    const room = this.room;
    if (!room) return failed('not-found');
    // The coordinator's requests carry the room they may command (the school's): any other one,
    // an older room of one account, is not theirs to drive.
    const owner = request.headers.get('x-council-owner');
    if (owner !== null && owner !== room.owner) return json({ state: 'not-authorized' }, 403);
    if (path === '/command' || path === '/recorded' || path === '/forget')
      return owner === null ? json({ state: 'not-authorized' }, 403) : this.owned(path, room, body);
    if (path === '/socket') return this.socket(room, request, owner !== null);
    if (path === '/join') return this.join(room, body);
    return this.phone(room, path, request, body);
  }

  /** Every other request is a phone's, proven by its seat token. */
  private async phone(
    room: RoomV1,
    path: string,
    request: Request,
    input: unknown,
  ): Promise<Response> {
    const seat = this.seatOf(room, request.headers.get('x-council-seat') ?? '');
    if (!seat) return json({ state: 'not-authorized' }, 401);
    this.heard.set(seat.id, Date.now());
    if (room.phase === 'ended') return this.over(room, path === '/seat' ? seat : null);
    if (path === '/seat') {
      // The phone says which extras it has (`known`): photo, trimesters and year are not sent again.
      const view = seatViewV1(room, seat);
      const known = new URL(request.url).searchParams.get('known');
      const has = known !== null && known === extrasKeyV1(room.card);
      return json({ state: 'ready', seat: has ? withoutExtrasV1(view) : view });
    }
    if (path === '/leave') return this.apply(removeSeatV1(room, seat.id), () => json({}));
    // The phone that votes, or moves, has the student's extras already.
    const ready = (next: RoomV1) =>
      json({ state: 'ready', seat: withoutExtrasV1(seatViewV1(next, seat)) });
    if (path === '/vote') {
      const body = councilLiveVoteSchemaV1.safeParse(input);
      if (!body.success) return failed('invalid-request');
      return this.apply(voteV1(room, seat.id, body.data), ready);
    }
    if (path === '/chair') {
      const body = councilLiveChairSchemaV1.safeParse(input);
      if (!body.success) return failed('invalid-request');
      return this.apply(chairV1(room, seat.id, body.data.chair), ready);
    }
    return failed('not-found');
  }

  /** The meeting over: whom it decided goes to whoever was still in the room, until it is erased. */
  private async over(room: RoomV1, seat: RoomV1['seats'][number] | null): Promise<Response> {
    if (!seat) return failed('ended');
    const { code, me } = seatViewV1(room, seat);
    const end: CouncilLiveEndV1 = {
      code,
      me,
      decided: decidedV1(room, await this.ctx.loadStudents()),
    };
    return json({ state: 'ended', ...end }, FAILURE_STATUS_V1.ended);
  }

  /** In the school's object, one after the other: two screens at once get one code. */
  private inTurn(work: () => Promise<string>): Promise<Response> {
    const turn = this.claims.then(work);
    this.claims = turn.catch(() => undefined);
    return turn.then((code) => json({ code }));
  }

  /**
   * The school's room, claimed: the code it has or, when it has none or in place of `replace` (a
   * room ended or never made), the next code reached ahead (see `next`), else the candidate. Claims
   * run one after the other, so screens opening at once (any account) all get one code and meet in
   * one room.
   */
  private claim(input: unknown): Promise<Response> {
    const parsed = z
      .object({ candidate: councilLiveCodeV1, replace: councilLiveCodeV1.optional() })
      .strict()
      .safeParse(input);
    if (!parsed.success) return Promise.resolve(failed('invalid-request'));
    const { candidate, replace } = parsed.data;
    return this.inTurn(async () => {
      const current = await this.ctx.loadPointer();
      if (current !== null && current !== replace) return current;
      // The room replaced is still told of clearings while it is kept (an hour after its end).
      if (current !== null && this.ctx.storeRecent) {
        const now = Date.now();
        const recent = keptRecentV1((await this.ctx.loadRecent?.()) ?? [], now);
        await this.ctx.storeRecent([
          { code: current, at: now },
          ...recent.filter((item) => item.code !== current),
        ]);
      }
      const next = await this.ctx.loadNext();
      const code = next ?? candidate;
      await this.ctx.storePointer(code);
      if (next) await this.ctx.storeNext(null);
      return code;
    });
  }

  /**
   * The code of the school's next room, chosen ahead (the candidate, when none is) so the Centro
   * reaches its object before the meeting: the first request to an object of a new name waits for
   * Cloudflare to check the whole world for it (some hundreds of milliseconds, measured at about
   * 0.5 s on 18/12/2026), and opening the vote should not.
   */
  private next(input: unknown): Promise<Response> {
    const parsed = z.object({ candidate: councilLiveCodeV1 }).strict().safeParse(input);
    if (!parsed.success) return Promise.resolve(failed('invalid-request'));
    return this.inTurn(async () => {
      const next = await this.ctx.loadNext();
      if (next) return next;
      await this.ctx.storeNext(parsed.data.candidate);
      return parsed.data.candidate;
    });
  }

  /**
   * The room under this code for `owner`, in one request: a new one made, or the live one (made a
   * moment ago by another screen, or the meeting going on). One of another owner (an older room of
   * one account) is not given, and one that ended or a code already used is refused, so the Centro
   * draws another code: a code serves one meeting, and whoever kept it, or its QR, never enters the
   * next one.
   */
  private async create(input: unknown): Promise<Response> {
    const parsed = z
      .object({
        code: councilLiveCodeV1,
        owner: z.string().min(1).max(200),
        year: z.number().int().min(2000).max(2100).nullable(),
      })
      .safeParse(input);
    if (!parsed.success) return failed('invalid-request');
    const { code, owner, year } = parsed.data;
    const kept = this.room;
    if (kept && kept.owner !== owner) return json({ state: 'not-authorized' }, 403);
    if (kept?.phase === 'ended') return failed('ended');
    if (kept) return json({ state: 'ready', room: this.roomView(kept) });
    if (await this.ctx.spent()) return failed('ended');
    const room = await this.save(createRoomV1(code, owner, Date.now(), year));
    return json({ state: 'ready', room: this.roomView(room) }, 201);
  }

  private async command(room: RoomV1, input: unknown): Promise<Response> {
    const parsed = councilLiveCommandSchemaV1.safeParse(input);
    if (!parsed.success || parsed.data.operation === 'open' || parsed.data.operation === 'mine')
      return failed('invalid-request');
    const command = parsed.data;
    if (command.operation === 'state') return json({ state: 'ready', room: this.roomView(room) });
    if (command.operation === 'summary') return this.summary(room);
    if (room.phase === 'ended') return failed('ended');
    const ready = (next: RoomV1) => json({ state: 'ready', room: this.roomView(next) });
    /** The meeting started, or a student shown: the room is in use (see `inUseV1`). */
    const inUse = (change: RoomV1 | RoomFailureV1) =>
      typeof change === 'string' ? change : inUseV1(change, Date.now());
    switch (command.operation) {
      case 'start':
        return this.apply(inUse(startV1(room)), ready);
      case 'show':
        return this.apply(
          inUse(
            showV1(
              room,
              councilLiveCardSchemaV1.parse(command.card),
              command.votable,
              command.counted,
            ),
          ),
          ready,
        );
      case 'unknown':
        return this.apply(unknownVoteV1(room, command, command.choice), ready);
      case 'unknown-drop':
        return this.apply(dropUnknownVoteV1(room, command, command.choice), ready);
      case 'reveal':
        return this.apply(revealV1(room, command), ready);
      case 'clear':
        return this.apply(clearV1(room, command.classId, command.studentId), ready);
      case 'clear-all':
        return this.apply(clearV1(room), ready);
      case 'remove':
        return this.apply(removeSeatV1(room, command.participantId), ready);
      case 'voter':
        return this.apply(voterV1(room, command.participantId, command.votes), ready);
      case 'end': {
        const ended = await this.save(endV1(room));
        await this.ctx.wakeAt(Date.now() + CLEAR_AFTER_V1);
        return ready(ended);
      }
    }
  }

  /** What the meeting came to, for the Centro's screen of the end (it has the photos already). */
  private async summary(room: RoomV1): Promise<Response> {
    if (room.phase !== 'ended') return failed('invalid-request');
    const decided = decidedV1(room, await this.ctx.loadStudents());
    const summary: CouncilLiveSummaryV1 = {
      people: room.came?.length ?? 0,
      decided: decided.map((student) => ({ ...student, photo: null })),
    };
    return json({ state: 'ready', summary });
  }

  private async join(room: RoomV1, input: unknown): Promise<Response> {
    const parsed = councilLiveJoinSchemaV1.omit({ code: true }).safeParse(input);
    if (!parsed.success) return failed('invalid-request');
    // The same entry again (its answer lost on the way): the seat it made, not a second one.
    const now = Date.now();
    const again = room.phase === 'ended' ? undefined : seatOfEntryV1(room, parsed.data, now);
    if (again) {
      this.heard.set(again.id, Date.now());
      return json({
        state: 'ready',
        token: `${again.id}.${again.secret}`,
        seat: seatViewV1(room, again),
      });
    }
    const ids = { id: randomTokenV1(12), secret: randomTokenV1(16) };
    const change = joinRoomV1(room, parsed.data, ids, now);
    // Told to whoever has the code, before entering: the first name, as the phones show people.
    if (change === 'director-taken') {
      const director = directorV1(room)?.name;
      return json(
        { state: change, director: director && councilLiveFirstNameV1(director) },
        FAILURE_STATUS_V1[change],
      );
    }
    if (typeof change === 'string') return failed(change);
    const seat = change.seats.find((item) => item.secret === ids.secret)!;
    // The same person's page before (a browser closed, another phone) lets go of the seat.
    this.dropSockets(seat.id, 'removed');
    // Present before the room is sent to the coordinator.
    this.heard.set(seat.id, now);
    return this.apply(change, (next) =>
      json({
        state: 'ready',
        token: `${seat.id}.${seat.secret}`,
        seat: seatViewV1(next, seat),
      }),
    );
  }

  /** Closes the sockets a seat has: `replaced` by a newer one of the same page, or `removed` with
   * the seat, which the page is told. */
  private dropSockets(seatId: string, reason: 'replaced' | 'removed'): void {
    for (const socket of this.ctx.sockets()) {
      const attached = attachmentV1.safeParse(socket.deserializeAttachment());
      if (!attached.success || attached.data.role !== 'seat' || attached.data.seat !== seatId)
        continue;
      try {
        if (reason === 'removed') socket.send(JSON.stringify({ type: 'removed' }));
        socket.close(1000, reason);
      } catch {
        // Closed already.
      }
    }
  }

  /** The coordinator's socket, or a phone's (proven by its seat token). */
  private socket(room: RoomV1, request: Request, owner: boolean): Response {
    if (request.headers.get('Upgrade') !== 'websocket') return failed('invalid-request');
    const role = new URL(request.url).searchParams.get('role');
    const seat =
      role === 'seat' ? this.seatOf(room, request.headers.get('x-council-seat') ?? '') : null;
    if (!(role === 'coordinator' && owner) && !seat) return json({ state: 'not-authorized' }, 401);
    // One socket for each seat: a new one (a reload, another tab) closes the ones before it.
    if (seat) this.dropSockets(seat.id, 'replaced');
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

  /** The coordinator's commands, and the Conselho's questions before recording a result of this
   * room or clearing students (BN-DEC-118). */
  private owned(path: string, room: RoomV1, body: unknown): Response | Promise<Response> {
    if (path === '/recorded') return this.recorded(room, body);
    if (path === '/forget') return this.forget(room, body);
    return this.command(room, body);
  }

  /** Whether the room holds a result as the Conselho is asked to record it. */
  private recorded(room: RoomV1, input: unknown): Response {
    const parsed = recordedV1.safeParse(input);
    if (!parsed.success) return failed('invalid-request');
    return json({ state: 'ready', holds: holdsResultV1(room, parsed.data) });
  }

  /** Students the Conselho clears: forgotten here first. */
  private forget(room: RoomV1, input: unknown): Promise<Response> {
    const parsed = forgetV1Schema.safeParse(input);
    if (!parsed.success) return Promise.resolve(failed('invalid-request'));
    const { classIds, studentId } = parsed.data;
    return this.apply(forgetV1(room, classIds, studentId), () => json({ state: 'ready' }));
  }

  /** A message on a phone's socket: its vote, answered on the same socket. */
  async message(socket: WebSocket, data: string | ArrayBuffer): Promise<void> {
    if (typeof data !== 'string' || data.length > 1024) return;
    const attached = attachmentV1.safeParse(socket.deserializeAttachment());
    if (!attached.success || attached.data.role !== 'seat') return;
    let input: unknown;
    try {
      input = JSON.parse(data);
    } catch {
      return;
    }
    const parsed = socketVoteV1.safeParse(input);
    if (!parsed.success) return;
    const { id, vote } = parsed.data;
    const answer = (state: string, seat?: unknown) => {
      try {
        socket.send(JSON.stringify({ type: 'voted', id, state, seat }));
      } catch {
        // The socket closed meanwhile: the phone sends the vote again by request.
      }
    };
    await this.ensureLoaded();
    const room = this.room;
    if (!room) return answer('not-found');
    const seatId = attached.data.seat;
    const seat = room.seats.find((item) => item.id === seatId);
    if (!seat) return answer('not-authorized');
    this.heard.set(seat.id, Date.now());
    if (room.phase === 'ended') return answer('ended');
    const change = voteV1(room, seat.id, vote);
    if (typeof change === 'string') return answer(change);
    const next = change === room ? room : await this.save(change);
    // The phone that votes has the student's extras already.
    answer('ready', withoutExtrasV1(seatViewV1(next, seat)));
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
    return seat && sameSecretV1(seat.secret, secret) ? seat : null;
  }

  /** A change kept and sent to everyone in the room, or the reason it was refused. */
  private async apply(
    change: RoomV1 | RoomFailureV1,
    answer: (room: RoomV1) => Response,
  ): Promise<Response> {
    if (typeof change === 'string') return failed(change);
    // Nothing changed (a vote sent again): no new revision, nothing stored nor sent.
    return answer(change === this.room ? change : await this.save(change));
  }

  /** Each change kept is a new revision: a screen drops a view older than the one it shows (an
   * answer overtaken by a later broadcast). A room that lives longer (a new one, or one in use) is
   * woken at its new end. */
  private async save(change: RoomV1): Promise<RoomV1> {
    const livesOn = change.phase !== 'ended' && change.endsAt !== this.room?.endsAt;
    const room = { ...change, revision: change.revision + 1 };
    this.room = room;
    await this.ctx.store(room);
    this.broadcast(room);
    await this.storeDecided(room);
    if (livesOn) await this.ctx.wakeAt(room.endsAt);
    return room;
  }

  /** Who the student just decided is, kept once (again when its photo arrives after the result). */
  private async storeDecided(room: RoomV1): Promise<void> {
    const decided = studentDecidedV1(room);
    if (!decided) return;
    const [key, student] = decided;
    const stored = `${key}:${student.photo !== null}`;
    if (this.storedStudent === stored) return;
    await this.ctx.storeStudent(key, student);
    this.storedStudent = stored;
  }

  private online(room: RoomV1): Set<string> {
    const now = Date.now();
    const present = new Set<string>();
    for (const socket of this.ctx.sockets()) {
      // A socket closing (its close being answered) is a phone that left.
      if (socket.readyState >= 2) continue;
      const pinged = this.ctx.pingedAt?.(socket) ?? null;
      if (pinged !== null && now - pinged > SILENT_V1) continue;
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
  private send(socket: WebSocket, room: RoomV1, extras = extrasKeyV1(room.card)): void {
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
      // A phone hears only what it sees changing: a change it cannot see (which way someone voted
      // before the result) sends nothing that would tell it happened.
      // The student's extras (photo, trimesters, year) go once to each phone, not with every vote.
      const view = seatViewV1(room, seat);
      const has = attached.data.extras === extras;
      const sent = has ? withoutExtrasV1(view) : view;
      const { revision: _revision, ...seen } = withoutExtrasV1(view);
      const shown = `${extras}|${JSON.stringify(seen)}`;
      if (this.lastSeen.get(socket) === shown) return;
      this.lastSeen.set(socket, shown);
      socket.send(JSON.stringify({ type: 'seat', seat: sent }));
      if (!has) socket.serializeAttachment({ ...attached.data, extras });
    } catch {
      // A socket closing meanwhile: the next change reaches the others.
    }
  }

  private broadcast(room: RoomV1, only?: 'coordinator'): void {
    // The extras key once for all the phones, not once a socket.
    const extras = extrasKeyV1(room.card);
    for (const socket of this.ctx.sockets()) {
      if (only) {
        const attached = attachmentV1.safeParse(socket.deserializeAttachment());
        if (!attached.success || attached.data.role !== only) continue;
      }
      this.send(socket, room, extras);
    }
  }
}
