import {
  COUNCIL_LIVE_EXTRAS_KEY_V1,
  COUNCIL_LIVE_ROLES_V1,
} from '../../../shared/gradebook-contracts/council/council-live-basics-v1';
import { connectLiveV1 } from '../live-line-v1';
import type {
  CouncilLiveChoiceV1,
  CouncilLiveEndV1,
  CouncilLiveFailureV1,
  CouncilLiveRoleV1,
  CouncilLiveSeatV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';

/** What a request gave: the seat, the server's refusal, or no answer at all (no network). */
export type PhoneResultV1 =
  | { readonly state: 'ready'; readonly seat: CouncilLiveSeatV1 }
  | {
      readonly state: CouncilLiveFailureV1 | 'offline';
      /** With `director-taken`: who is in the room as the director. */
      readonly director?: string;
      /** With `ended`: the meeting this phone was in, as it ended. */
      readonly end?: CouncilLiveEndV1;
    };

const FAILURES_V1: ReadonlySet<string> = new Set<CouncilLiveFailureV1>([
  'invalid-request',
  'not-found',
  'not-authorized',
  'full',
  'director-taken',
  'name-taken',
  'ended',
  'unavailable',
]);
const PHASES_V1: ReadonlySet<unknown> = new Set(['lobby', 'running', 'ended']);
const BALLOTS_V1: ReadonlySet<unknown> = new Set(['idle', 'open']);
const ROLES_V1: ReadonlySet<unknown> = new Set(COUNCIL_LIVE_ROLES_V1);

type LooseV1 = Record<string, unknown> | undefined;
// shortcut: checks the seat's shape, not every field (the server builds it from the contract with
// zod; the phone page stays without zod to load at once). Check it all if the seat ever comes
// from anywhere else.
function isSeatV1(value: unknown): value is CouncilLiveSeatV1 {
  const seat = value as LooseV1;
  const me = seat?.me as LooseV1;
  return (
    typeof seat === 'object' &&
    seat !== null &&
    typeof seat.code === 'string' &&
    typeof seat.revision === 'number' &&
    PHASES_V1.has(seat.phase) &&
    BALLOTS_V1.has(seat.ballot) &&
    typeof me?.name === 'string' &&
    ROLES_V1.has(me.role) &&
    Array.isArray(seat.people) &&
    (seat.card === null || typeof seat.card === 'object')
  );
}

/** What the room says of its end to a phone that was in it (a room gone says nothing). */
function readEndV1(answer: NonNullable<LooseV1>): CouncilLiveEndV1 | undefined {
  const { code, me, decided } = answer;
  return typeof code === 'string' && typeof me === 'object' && me && Array.isArray(decided)
    ? { code, me: me as CouncilLiveEndV1['me'], decided: decided as CouncilLiveEndV1['decided'] }
    : undefined;
}

/** An answer that is not the room's (a proxy page, a cut body) counts as no service. */
function readAnswerV1(data: unknown): PhoneResultV1 {
  const answer = data as LooseV1;
  if (answer?.state === 'ready')
    return isSeatV1(answer.seat) ? { state: 'ready', seat: answer.seat } : { state: 'unavailable' };
  if (typeof answer?.state !== 'string' || !FAILURES_V1.has(answer.state))
    return { state: 'unavailable' };
  const state = answer.state as CouncilLiveFailureV1;
  if (state === 'ended') return { state, end: readEndV1(answer) };
  return typeof answer.director === 'string' ? { state, director: answer.director } : { state };
}

/** A request that hangs (a phone between networks) gives up instead of waiting for minutes: the
 * caller tries again, and a vote sent again counts once. Without `AbortSignal.timeout`, which
 * older phones lack (iOS 15). */
const TIMEOUT_MS_V1 = 6_000;
function timeoutV1() {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), TIMEOUT_MS_V1);
  return controller.signal;
}

/** The phone's own requests, always to this page's server. */
const PATHS_V1 = {
  seat: '/api/council-live/seat',
  join: '/api/council-live/join',
  vote: '/api/council-live/vote',
  chair: '/api/council-live/chair',
} as const;

async function request(
  action: keyof typeof PATHS_V1,
  body?: unknown,
  known = '',
): Promise<PhoneResultV1> {
  const url = new URL(PATHS_V1[action], location.origin);
  if (COUNCIL_LIVE_EXTRAS_KEY_V1.test(known)) url.searchParams.set('known', known);
  let response: Response;
  try {
    response = await fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: timeoutV1(),
      ...(body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    return { state: 'offline' };
  }
  return readAnswerV1(await response.json().catch(() => null));
}

/** The seat; `known` is the key of the extras this phone has (its photo, trimesters and year),
 * which the room does not send again. */
export const fetchSeatV1 = (known = '') => request('seat', undefined, known);
/** Entering; `key` marks this entry, so trying it again (an answer lost) gets back the seat it
 * made; `mine`, that the person of this name already in the room is this one. */
export const joinV1 = (
  code: string,
  name: string,
  role: CouncilLiveRoleV1,
  key: string,
  mine: boolean,
) => request('join', mine ? { code, name, role, key, mine } : { code, name, role, key });
/** Another chair of the waiting room; refused when someone took it first. */
export const chairV1 = (chair: number) => request('chair', { chair });
/** The seat's open line, to vote on; votes wait for their answer by id. */
let lineSendV1: ((text: string) => boolean) | null = null;
const answersV1 = new Map<number, (result: PhoneResultV1) => void>();
let voteIdV1 = 0;
/** A vote sent on the line and not answered in this time goes again by request (counted once). */
const LINE_ANSWER_MS_V1 = 2_500;

/** A vote: on the seat's line when it is open (sooner), by request otherwise or when the line does
 * not answer. */
export async function voteV1(
  classId: number,
  studentId: number,
  choice: CouncilLiveChoiceV1,
  tiebreak: boolean,
): Promise<PhoneResultV1> {
  const vote = tiebreak ? { classId, studentId, choice, tiebreak } : { classId, studentId, choice };
  const id = ++voteIdV1;
  const answered = new Promise<PhoneResultV1 | null>((resolve) => {
    answersV1.set(id, resolve);
    setTimeout(() => resolve(null), LINE_ANSWER_MS_V1);
  });
  const sent = lineSendV1?.(JSON.stringify({ type: 'vote', id, vote })) ?? false;
  const result = sent ? await answered : null;
  answersV1.delete(id);
  return result ?? request('vote', vote);
}
/** True once the room no longer holds this phone's seat (it left, or the seat or room is gone);
 * false when it may still hold it (no network, no service): the seat is left again before the next
 * entry. */
export async function leaveV1(): Promise<boolean> {
  try {
    const response = await fetch('/api/council-live/leave', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: timeoutV1(),
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    return response.ok || [401, 404, 410].includes(response.status);
  } catch {
    return false;
  }
}

/** The seat's live line (see `connectLiveV1`). */
export function connectSeatV1(on: {
  readonly seat: (seat: CouncilLiveSeatV1) => void;
  readonly ended: () => void;
  /** The coordinator took this seat out of the room. */
  readonly removed: () => void;
  readonly connected: (connected: boolean) => void;
  readonly poll: () => Promise<boolean>;
}): { reopen: () => void; close: () => void } {
  const line: ReturnType<typeof connectLiveV1> = connectLiveV1('/api/council-live/socket', {
    // A phone's tab out of sight waits to be shown before taking the line back: two tabs of one
    // phone would take it from each other.
    hiddenWaits: true,
    connected: on.connected,
    poll: on.poll,
    message: (data) => {
      const message = data as LooseV1;
      if (message?.type === 'seat') {
        if (isSeatV1(message.seat)) on.seat(message.seat);
        return;
      }
      if (message?.type === 'voted') {
        if (typeof message.id === 'number') answersV1.get(message.id)?.(readAnswerV1(message));
        return;
      }
      if (message?.type !== 'ended' && message?.type !== 'removed') return;
      line.close();
      if (message.type === 'ended') on.ended();
      else on.removed();
    },
  });
  lineSendV1 = line.send;
  return {
    reopen: line.reopen,
    close: () => {
      if (lineSendV1 === line.send) lineSendV1 = null;
      line.close();
    },
  };
}
