import { DurableObject } from 'cloudflare:workers';
import { CouncilRoomHostV1, type AttachmentV1 } from './room-host-v1';
import type { RoomV1 } from './room-state-v1';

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
      sockets: () => ctx.getWebSockets(),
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

  override webSocketClose(): Promise<void> {
    return this.host.closed();
  }

  override alarm(): Promise<void> {
    return this.host.alarm();
  }
}
