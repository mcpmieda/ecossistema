import { z } from 'zod';
import { connectLiveV1 } from '../live-line-v1';
import {
  councilLiveSeatSchemaV1,
  type CouncilLiveChoiceV1,
  type CouncilLiveFailureV1,
  type CouncilLiveSeatV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';

/** What a request gave: the seat, the server's refusal, or no answer at all (no network). */
export type PhoneResultV1 =
  | { readonly state: 'ready'; readonly seat: CouncilLiveSeatV1 }
  | { readonly state: CouncilLiveFailureV1 | 'offline' };

const responseSchema = z.union([
  z.object({ state: z.literal('ready'), seat: councilLiveSeatSchemaV1 }),
  z.object({
    state: z.enum([
      'invalid-request',
      'not-found',
      'not-authorized',
      'full',
      'ended',
      'unavailable',
    ]),
  }),
]);
const messageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('seat'), seat: councilLiveSeatSchemaV1 }),
  z.object({ type: z.literal('ended') }),
  z.object({ type: z.literal('removed') }),
]);

async function request(path: string, body?: unknown): Promise<PhoneResultV1> {
  let response: Response;
  try {
    response = await fetch(`/api/council-live/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      ...(body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    return { state: 'offline' };
  }
  // An answer that is not the contract (a proxy page, a cut body) counts as no service.
  const parsed = responseSchema.safeParse(await response.json().catch(() => null));
  return parsed.success ? parsed.data : { state: 'unavailable' };
}

export const fetchSeatV1 = () => request('seat');
export const joinV1 = (code: string, name: string, votes: boolean) =>
  request('join', { code, name, votes });
export const voteV1 = (studentId: number, choice: CouncilLiveChoiceV1) =>
  request('vote', { studentId, choice });
export const leaveV1 = () => request('leave', {});

/** The seat's live line (see `connectLiveV1`). */
export function connectSeatV1(on: {
  readonly seat: (seat: CouncilLiveSeatV1) => void;
  readonly ended: () => void;
  /** The coordinator took this seat out of the room. */
  readonly removed: () => void;
  readonly connected: (connected: boolean) => void;
  readonly poll: () => Promise<boolean>;
}): { reopen: () => void; close: () => void } {
  const line = connectLiveV1('/api/council-live/socket', {
    connected: on.connected,
    poll: on.poll,
    message: (data) => {
      const message = messageSchema.safeParse(data);
      if (!message.success) return;
      if (message.data.type === 'seat') return on.seat(message.data.seat);
      line.close();
      if (message.data.type === 'ended') on.ended();
      else on.removed();
    },
  });
  return line;
}
