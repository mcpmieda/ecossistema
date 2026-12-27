import { z } from 'zod';
import type { RuntimeEnv } from '../env';
import { seal, unseal } from '../auth/sealed';
import { readBoundedJson } from '../http/security';

/**
 * "Coletar agora" (BN-DEC-148): the notice that a reading was asked for lives in Cloudflare, in the
 * coordinator of the grades' sync (the school's one Durable Object), so that a Coletor asks for it
 * every minute without a single query to the database (owner decision 26/12/2026: this must not
 * spend the database's monthly traffic). The request itself is a row of the database, which every
 * full status brings: with the notice lost, the Coletor finds it within its quiet refresh (9 min).
 */
type CollectionNoticeBindingV1 = {
  collectionNotice?(): Promise<boolean>;
  setCollectionNotice?(waiting: boolean): Promise<void>;
};
const bindingOf = (env: RuntimeEnv) =>
  env.NOTAS_SYNC_SERVICE as CollectionNoticeBindingV1 | undefined;

export async function setCollectionNoticeV1(env: RuntimeEnv, waiting: boolean): Promise<void> {
  try {
    await bindingOf(env)?.setCollectionNotice?.(waiting);
  } catch (cause) {
    console.warn(
      JSON.stringify({
        message: 'collection_notice_failed',
        error: cause instanceof Error ? cause.name : 'unknown',
      }),
    );
  }
}

/** Given with each full status, whose proof of the device needs the database, and renewed by the
 * next one: longer than the Coletor's quiet refresh, short for a computer that was revoked. All it
 * opens is a yes or no. */
const TICKET_MS_V1 = 20 * 60_000;
const ticketSchema = z
  .object({ device: z.uuid(), exp: z.number().int().positive() })
  .strict()
  .nullable();
const requestSchema = z.object({ ticket: z.string().min(1).max(1024) }).strict();

export const collectionNoticeTicketV1 = (env: RuntimeEnv, deviceId: string) =>
  seal(
    { device: deviceId, exp: Date.now() + TICKET_MS_V1 },
    env.SESSION_SECRET,
    'collector-notice',
  );

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store, private' } });

/** `POST /api/frequency-collector/pending`: whether a reading waits for a computer. */
export async function handleCollectionNoticeRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response> {
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  let ticket: z.infer<typeof ticketSchema>;
  try {
    const input = requestSchema.parse(await readBoundedJson(request, 2048));
    ticket = ticketSchema.parse(await unseal(input.ticket, env.SESSION_SECRET, 'collector-notice'));
  } catch {
    return reply({ error: 'Invalid request' }, 400);
  }
  if (!ticket || ticket.exp <= Date.now())
    return reply({ error: 'Collector access denied', code: 'ACCESS_REQUIRED' }, 403);
  try {
    const pending = await bindingOf(env)?.collectionNotice?.();
    if (typeof pending === 'boolean') return reply({ contractVersion: 2, state: 'ready', pending });
  } catch {
    // The Coletor goes on with its own times.
  }
  return reply({ contractVersion: 2, state: 'unavailable' }, 503);
}
