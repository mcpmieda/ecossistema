import { DurableObject } from 'cloudflare:workers';
import { z } from 'zod';
import { scopeV1 } from '../../../shared/student-portal-contracts/core-v1';
import {
  livePublishEventV1,
  type LivePublishEventV1,
} from '../../../shared/student-portal-contracts/live-v1';
import type { PortalCompositionEnvV1 } from '../composition/config-v1';
import { PortalSignalBufferV1 } from '../observability/signal-buffer-v1';
import { answerLiveCloseV1, failLiveSocketV1 } from './live-close-v1';
import type { LiveStubV1 } from './live-connect-v1';

/** The student's security socket: the only live consumer (no admin or academic channel). */
const socketIdentityV1 = z
  .object({
    purpose: z.literal('security'),
    authorizedAt: z.number().optional(),
    invalidatedAt: z.number().optional(),
    connectionId: z.uuid().optional(),
    sessionId: z.uuid().optional(),
    audience: z.literal('student'),
    expiresAt: z.iso.datetime({ offset: true }),
    accountId: z.uuid(),
    studentId: z.number().int().positive().safe(),
    classId: z.number().int().positive().safe().nullable(),
  })
  .strict();
/** connectedAt orders an account's sockets; attachments accepted before it was kept have none. */
const socketAttachmentV1 = socketIdentityV1.extend({ connectedAt: z.number().optional() }).strict();
type SocketIdentityV1 = z.infer<typeof socketAttachmentV1>;
/** Sockets one account may keep open in the shared object, across its tabs and devices. */
const SOCKETS_PER_ACCOUNT_V1 = 10;
const securityRenewalV1 = z
  .object({
    connectionId: z.uuid(),
    sessionId: z.uuid(),
    accountId: z.uuid(),
    studentId: z.number().int().positive().safe(),
    classId: z.number().int().positive().safe().nullable(),
    verifiedAt: z.number().int().positive(),
    expiresAt: z.iso.datetime({ offset: true }),
  })
  .strict();

/** One SQLite-backed coordination atom per authenticated audience/year. Browser sockets never access it directly. */

/** The socket identity the authenticated HTTP composition put in the private headers. */
function socketIdentityInputV1(headers: Headers) {
  return {
    purpose: headers.get('x-live-purpose'),
    authorizedAt: Date.now(),
    ...(headers.has('x-live-connection-id')
      ? {
          connectionId: headers.get('x-live-connection-id'),
          sessionId: headers.get('x-live-session-id'),
        }
      : {}),
    audience: headers.get('x-live-audience'),
    expiresAt: headers.get('x-live-expires-at'),
    accountId: headers.get('x-live-account-id'),
    studentId: Number(headers.get('x-live-student-id')),
    classId: headers.get('x-live-class-id') ? Number(headers.get('x-live-class-id')) : null,
  };
}

function sendOrCloseV1(socket: WebSocket, message: string) {
  try {
    socket.send(message);
  } catch {
    socket.close(1011, 'delivery-failed');
  }
}

/** Invalidate presence immediately; a fresh authenticated verification restores it. */
function reauthorizeV1(socket: WebSocket, identity: SocketIdentityV1) {
  socket.serializeAttachment({ ...identity, authorizedAt: 0, invalidatedAt: Date.now() });
  sendOrCloseV1(socket, JSON.stringify({ contractVersion: 1, type: 'reauthorize' }));
}

export class PortalLiveUpdatesV1
  extends DurableObject<PortalCompositionEnvV1>
  implements LiveStubV1
{
  private signals: PortalSignalBufferV1 | undefined;
  constructor(ctx: DurableObjectState, env: PortalCompositionEnvV1) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair('security-ping', 'security-pong'),
    );
  }
  private signalBuffer(): PortalSignalBufferV1 {
    if (this.signals) return this.signals;
    const sql = this.ctx.storage.sql;
    sql.exec(
      'CREATE TABLE IF NOT EXISTS operational_signal_checkpoint_v1 (singleton INTEGER PRIMARY KEY CHECK(singleton=1), payload TEXT NOT NULL)',
    );
    this.signals = new PortalSignalBufferV1({
      read: () => {
        const row = sql
          .exec<{ payload: string }>(
            'SELECT payload FROM operational_signal_checkpoint_v1 WHERE singleton=1',
          )
          .toArray()[0];
        try {
          return row ? (JSON.parse(row.payload) as unknown) : null;
        } catch {
          return null;
        }
      },
      write: (value) => {
        sql.exec(
          'INSERT INTO operational_signal_checkpoint_v1(singleton,payload) VALUES(1,?) ON CONFLICT(singleton) DO UPDATE SET payload=excluded.payload',
          JSON.stringify(value),
        );
      },
    });
    return this.signals;
  }
  async recordOperationalSignal(input: unknown): Promise<boolean> {
    return this.signalBuffer().record(input);
  }
  async operationalSignals() {
    return this.signalBuffer().snapshot();
  }

  override async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET' || request.headers.get('upgrade')?.toLowerCase() !== 'websocket')
      return new Response(null, { status: 404 });
    const parsed = socketIdentityV1.safeParse(socketIdentityInputV1(request.headers));
    if (!parsed.success || Date.parse(parsed.data.expiresAt) <= Date.now())
      return new Response(null, { status: 403 });
    const effectiveHeader = request.headers.get('x-live-effective-expires-at');
    const effectiveExpiry = z.iso
      .datetime({ offset: true })
      .safeParse(effectiveHeader ?? parsed.data.expiresAt);
    if (
      !effectiveExpiry.success ||
      Date.parse(effectiveExpiry.data) < Date.parse(parsed.data.expiresAt)
    )
      return new Response(null, { status: 403 });
    const effectiveExpiresAt = effectiveExpiry.data;
    parsed.data.expiresAt = new Date(
      Math.min(Date.parse(parsed.data.expiresAt), Date.now() + 60_000),
    ).toISOString();
    this.makeRoomForAccount(parsed.data.accountId);
    const pair = new WebSocketPair();
    const client = pair[0],
      server = pair[1];
    this.ctx.acceptWebSocket(server, [
      parsed.data.audience,
      ...(parsed.data.connectionId ? ['connection:' + parsed.data.connectionId] : []),
      'account:' + parsed.data.accountId,
    ]);
    server.serializeAttachment({
      ...parsed.data,
      connectedAt: Date.now(),
    } satisfies SocketIdentityV1);
    server.send(
      JSON.stringify({
        contractVersion: 1,
        type: 'security-connected',
        ...(parsed.data.connectionId && parsed.data.sessionId ? { renewable: true } : {}),
        // Older callers provide only the short lease, not the session expiry.
        ...(effectiveHeader === null ? {} : { expiresAt: effectiveExpiresAt }),
      }),
    );
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Closes the account's expired sockets and, at the limit, its oldest ones, before one more. */
  private makeRoomForAccount(accountId: string) {
    const now = Date.now();
    const open: { socket: WebSocket; connectedAt: number }[] = [];
    for (const socket of this.ctx.getWebSockets('account:' + accountId)) {
      if (socket.readyState !== 1) continue;
      const parsed = socketAttachmentV1.safeParse(socket.deserializeAttachment());
      if (!parsed.success || Date.parse(parsed.data.expiresAt) <= now)
        socket.close(4401, 'authorization-expired');
      else open.push({ socket, connectedAt: parsed.data.connectedAt ?? 0 });
    }
    open.sort((left, right) => left.connectedAt - right.connectedAt);
    for (const { socket } of open.slice(0, Math.max(0, open.length - SOCKETS_PER_ACCOUNT_V1 + 1)))
      socket.close(4409, 'too-many-connections');
  }

  /** Private RPC: only the HTTP composition supplies freshly cookie-authorized identities. */
  async renewSecurity(input: unknown): Promise<boolean> {
    const renewal = securityRenewalV1.parse(input);
    const now = Date.now();
    const end = Math.min(Date.parse(renewal.expiresAt), renewal.verifiedAt + 60_000);
    if (renewal.verifiedAt > now || end <= now) return false;
    for (const socket of this.ctx.getWebSockets('connection:' + renewal.connectionId)) {
      const parsed = socketAttachmentV1.safeParse(socket.deserializeAttachment());
      if (!parsed.success || socket.readyState !== 1) continue;
      const identity = parsed.data;
      if (
        identity.connectionId !== renewal.connectionId ||
        identity.sessionId !== renewal.sessionId ||
        identity.accountId !== renewal.accountId
      )
        continue;
      // A verification started before an intervening security notice or a newer result cannot
      // restore presence. Use server timestamps, never a browser-provided authorization time.
      if (
        renewal.verifiedAt <= (identity.invalidatedAt ?? 0) ||
        renewal.verifiedAt <= (identity.authorizedAt ?? 0)
      )
        return false;
      socket.serializeAttachment({
        ...identity,
        authorizedAt: renewal.verifiedAt,
        expiresAt: new Date(end).toISOString(),
        studentId: renewal.studentId,
        classId: renewal.classId,
      });
      return true;
    }
    return false;
  }

  /** Only a security notice reaches a socket: it invalidates presence and asks to reauthorize.
   * Any other event (admin rows, academic changes) has no receiver and is acknowledged as is.
   * Returning acknowledges the event; only a thrown error leaves it for another attempt. */
  async publish(input: unknown): Promise<void> {
    const event = livePublishEventV1.parse(input);
    if (event.audience !== 'student' || !event.securityRelevant) return;
    const now = Date.now();
    for (const socket of this.ctx.getWebSockets('student')) {
      const identity = socketAttachmentV1.safeParse(socket.deserializeAttachment());
      if (!identity.success || Date.parse(identity.data.expiresAt) <= now) {
        socket.close(4401, 'authorization-expired');
        continue;
      }
      if (this.matches(identity.data, event)) reauthorizeV1(socket, identity.data);
    }
  }

  private matches(identity: z.infer<typeof socketIdentityV1>, event: LivePublishEventV1): boolean {
    if (event.accountId) return identity.accountId === event.accountId;
    if (event.classId) return identity.classId === event.classId;
    return event.studentIds.length === 0 || event.studentIds.includes(identity.studentId);
  }

  /** Named internal RPC only. No identities leave this aggregate. */
  async presence(input: unknown) {
    const scope = scopeV1.parse(input);
    const now = Date.now();
    const students = new Set<number>();
    for (const socket of this.ctx.getWebSockets('student')) {
      const parsed = socketAttachmentV1.safeParse(socket.deserializeAttachment());
      if (!parsed.success || socket.readyState !== 1) continue;
      const identity = parsed.data;
      // A hibernated security socket sends nothing, so publish alone would rarely close it.
      if (Date.parse(identity.expiresAt) <= now) {
        socket.close(4401, 'authorization-expired');
        continue;
      }
      if (!identity.authorizedAt || now - identity.authorizedAt >= 60_000) continue;
      const observed =
        this.ctx.getWebSocketAutoResponseTimestamp(socket)?.getTime() ?? identity.authorizedAt;
      if (now - observed >= 60_000) continue;
      if (scope.kind === 'class' && scope.classId !== identity.classId) continue;
      if (scope.kind === 'account' && scope.accountId.toLowerCase() !== identity.accountId)
        continue;
      students.add(identity.studentId);
    }
    return {
      connectedStudents: students.size,
      observedAt: new Date(now).toISOString(),
      windowSeconds: 60,
    };
  }

  /** The browser only sends the auto-answered 'security-ping'; anything else is refused. */
  override webSocketMessage(socket: WebSocket): void {
    const identity = socketAttachmentV1.safeParse(socket.deserializeAttachment());
    if (!identity.success || Date.parse(identity.data.expiresAt) <= Date.now()) {
      socket.close(4401, 'authorization-expired');
      return;
    }
    socket.close(1003, 'invalid-message');
  }

  override webSocketClose(socket: WebSocket, code: number, reason: string): void {
    answerLiveCloseV1(socket, code, reason);
  }
  override webSocketError(socket: WebSocket): void {
    failLiveSocketV1(socket);
  }
}
