import { DurableObject } from 'cloudflare:workers';
import { sendableCloseCodeV1 } from '../../student-portal/live/live-close-v1';
import { CouncilRoomHostV1, type AttachmentV1, type RecentRoomV1 } from './room-host-v1';
import type { RoomV1, StudentV1 } from './room-state-v1';

/** The students decided, each in a value of its own beside the room's. */
const STUDENT_V1 = 'student:';

/** The Conselho ao vivo's room as a Durable Object of the Portal's Worker (BN-DEC-062): its own
 * storage keeps the room, so a restart loses nothing; sockets hibernate between messages, so a
 * quiet room costs nothing, and 'ping' is answered without waking it. The object's input gate
 * keeps two changes (votes, the coordinator's commands) from crossing while the room is stored. */
export class CouncilRoomV1 extends DurableObject<unknown> {
  private readonly host: CouncilRoomHostV1;

  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.host = new CouncilRoomHostV1({
      load: async () => (await ctx.storage.get<RoomV1>('room')) ?? null,
      store: (room) => ctx.storage.put('room', room),
      loadStudents: async () => {
        const kept = await ctx.storage.list<StudentV1>({ prefix: STUDENT_V1 });
        return new Map([...kept].map(([key, student]) => [key.slice(STUDENT_V1.length), student]));
      },
      storeStudent: (key, student) => ctx.storage.put(`${STUDENT_V1}${key}`, student),
      clear: async () => {
        await ctx.storage.deleteAll();
        await ctx.storage.put('spent', true);
      },
      spent: async () => (await ctx.storage.get<boolean>('spent')) === true,
      loadPointer: async () => (await ctx.storage.get<string>('pointer')) ?? null,
      storePointer: (code) => ctx.storage.put('pointer', code),
      loadNext: async () => (await ctx.storage.get<string>('next')) ?? null,
      storeNext: async (code) => {
        if (code === null) await ctx.storage.delete('next');
        else await ctx.storage.put('next', code);
      },
      wakeAt: (time) => ctx.storage.setAlarm(time),
      loadRecent: async () => (await ctx.storage.get<RecentRoomV1[]>('recent')) ?? [],
      storeRecent: (rooms) => ctx.storage.put('recent', [...rooms]),
      sockets: () => ctx.getWebSockets(),
      pingedAt: (socket) => ctx.getWebSocketAutoResponseTimestamp(socket)?.getTime() ?? null,
      accept: (attachment: AttachmentV1) => {
        const [client, server] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
        ctx.acceptWebSocket(server);
        server.serializeAttachment(attachment);
        return { socket: server, response: new Response(null, { status: 101, webSocket: client }) };
      },
    });
  }

  override fetch(request: Request): Promise<Response> {
    return this.host.fetch(request);
  }

  override webSocketMessage(socket: WebSocket, message: string | ArrayBuffer): Promise<void> {
    return this.host.message(socket, message);
  }

  override webSocketClose(socket: WebSocket, code: number, reason: string): Promise<void> {
    // The phone's close answered, so its socket leaves the room's list now (who is present).
    try {
      if (sendableCloseCodeV1(code)) socket.close(code, reason);
      else socket.close(1000);
    } catch {
      // Closed already.
    }
    return this.host.closed();
  }

  override alarm(): Promise<void> {
    return this.host.alarm();
  }
}
