import {
  COUNCIL_LIVE_LIMITS_V1,
  type CouncilLiveCardV1,
  type CouncilLiveChoiceV1,
  type CouncilLiveRoomV1,
  type CouncilLiveSeatV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';

/*
 * The Conselho ao vivo's room as plain data (BN-DEC-062): who is in it, the student on the
 * coordinator's screen and the votes on that student. Every change is a pure function, so the
 * Durable Object around it only keeps, sends and wakes; nothing here touches the network.
 */

export type SeatV1 = {
  readonly id: string;
  /** What the phone's cookie proves; never sent to anyone. */
  readonly secret: string;
  readonly name: string;
  /** What the teacher said at the door: votes, or only follows. */
  readonly votes: boolean;
  /** What the coordinator changed for one class: class id → votes. */
  readonly classes: Readonly<Record<string, boolean>>;
  /** Asked to come in after the start and not let in yet. */
  readonly waiting: boolean;
};
export type RoomV1 = {
  readonly code: string;
  /** Who opened it (the Centro's account): only that person commands it. */
  readonly owner: string;
  readonly endsAt: number;
  readonly phase: 'lobby' | 'running' | 'ended';
  readonly seats: readonly SeatV1[];
  readonly card: CouncilLiveCardV1 | null;
  readonly ballot: 'idle' | 'open' | 'closed';
  /** Seat id → choice, on the card shown; it never leaves the room but as counts. */
  readonly choices: Readonly<Record<string, CouncilLiveChoiceV1>>;
  /** The Conselho's counts for the student shown: what was counted by hand (someone without a
   * phone), which every result adds the phones to, and the last result. */
  readonly byHand: VotesV1;
  readonly result: VotesV1 | null;
  /** What the phones gave each student the last time its ballot closed (class:student → counts,
   * never who): a new round replaces it instead of adding to it. */
  readonly phones: Readonly<Record<string, VotesV1>>;
};
type VotesV1 = { readonly approve: number; readonly reject: number };
const NO_VOTES_V1: VotesV1 = { approve: 0, reject: 0 };
const atMostV1 = (value: number) => Math.min(99, Math.max(0, value));
export type RoomFailureV1 = 'invalid-request' | 'not-found' | 'full' | 'ended';
type ChangeV1 = RoomV1 | RoomFailureV1;

export function createRoomV1(code: string, owner: string, now: number): RoomV1 {
  return {
    code,
    owner,
    endsAt: now + COUNCIL_LIVE_LIMITS_V1.hours * 3_600_000,
    phase: 'lobby',
    seats: [],
    card: null,
    ballot: 'idle',
    choices: {},
    byHand: NO_VOTES_V1,
    result: null,
    phones: {},
  };
}
const studentKeyV1 = (card: CouncilLiveCardV1) => `${card.classId}:${card.studentId}`;

/** Whether the seat votes on the class on screen (or at all, before any student is shown). */
export function seatVotesV1(room: RoomV1, seat: SeatV1): boolean {
  const override = room.card ? seat.classes[room.card.classId] : undefined;
  return override ?? seat.votes;
}
const votersV1 = (room: RoomV1) =>
  room.seats.filter((seat) => !seat.waiting && seatVotesV1(room, seat));

/** The counts of the voters of the class on screen; a seat removed or set to follow no longer
 * counts. */
export function tallyV1(room: RoomV1) {
  let approve = 0;
  let reject = 0;
  for (const seat of votersV1(room)) {
    const choice = room.choices[seat.id];
    if (choice === 'approve') approve += 1;
    else if (choice === 'reject') reject += 1;
  }
  return { approve, reject };
}

export function joinRoomV1(
  room: RoomV1,
  person: { readonly name: string; readonly votes: boolean },
  ids: { readonly id: string; readonly secret: string },
): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  if (room.seats.length >= COUNCIL_LIVE_LIMITS_V1.participants) return 'full';
  const seat: SeatV1 = {
    ...ids,
    name: person.name.replace(/\s+/gu, ' '),
    votes: person.votes,
    classes: {},
    // Before the start everyone present is in; after it, the coordinator lets each one in.
    waiting: room.phase === 'running',
  };
  return { ...room, seats: [...room.seats, seat] };
}

const withSeat = (room: RoomV1, id: string, change: (seat: SeatV1) => SeatV1): ChangeV1 =>
  room.seats.some((seat) => seat.id === id)
    ? { ...room, seats: room.seats.map((seat) => (seat.id === id ? change(seat) : seat)) }
    : 'not-found';

export const admitV1 = (room: RoomV1, id: string): ChangeV1 =>
  withSeat(room, id, (seat) => ({ ...seat, waiting: false }));

/** The coordinator sets whether a seat votes: on the class on screen, or at the door's answer
 * before any student is shown. */
export function setVoterV1(room: RoomV1, id: string, votes: boolean): ChangeV1 {
  const classId = room.card?.classId;
  return withSeat(room, id, (seat) =>
    classId === undefined
      ? { ...seat, votes }
      : { ...seat, classes: { ...seat.classes, [classId]: votes } },
  );
}

export function removeSeatV1(room: RoomV1, id: string): ChangeV1 {
  if (!room.seats.some((seat) => seat.id === id)) return 'not-found';
  const { [id]: _gone, ...choices } = room.choices;
  return { ...room, seats: room.seats.filter((seat) => seat.id !== id), choices };
}

export function startV1(room: RoomV1): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  return { ...room, phase: 'running' };
}

/** Another student on the screen starts a new ballot; the same one (a refresh of its card)
 * keeps the ballot as it is. */
export function showV1(room: RoomV1, card: CouncilLiveCardV1): ChangeV1 {
  if (room.phase !== 'running') return 'invalid-request';
  if (room.card?.studentId === card.studentId && room.card.classId === card.classId)
    return { ...room, card };
  return { ...room, card, ballot: 'idle', choices: {}, byHand: NO_VOTES_V1, result: null };
}

/** Opening the ballot with the Conselho's counts for the student as they are now (`counted`):
 * what was counted by hand is that, without what the phones gave the student last time (a vote
 * again on the same card keeps the votes already cast, and each teacher may change theirs). Kept
 * in the room, so a reload of the coordinator's page or a student shown again counts nothing
 * twice. */
export function openBallotV1(room: RoomV1, counted: VotesV1): ChangeV1 {
  if (room.phase !== 'running' || !room.card) return 'invalid-request';
  const phones = room.phones[studentKeyV1(room.card)] ?? NO_VOTES_V1;
  const byHand = {
    approve: atMostV1(counted.approve - phones.approve),
    reject: atMostV1(counted.reject - phones.reject),
  };
  return { ...room, ballot: 'open', byHand, result: null };
}

/** The result: the phones' votes added to the ones counted by hand. */
export function closeBallotV1(room: RoomV1): ChangeV1 {
  if (room.ballot !== 'open' || !room.card) return 'invalid-request';
  const phones = tallyV1(room);
  const result = {
    approve: atMostV1(room.byHand.approve + phones.approve),
    reject: atMostV1(room.byHand.reject + phones.reject),
  };
  return {
    ...room,
    ballot: 'closed',
    result,
    phones: { ...room.phones, [studentKeyV1(room.card)]: phones },
  };
}

/** A teacher's vote on the student shown: the same choice again changes nothing, another
 * replaces it. */
export function voteV1(
  room: RoomV1,
  id: string,
  studentId: number,
  choice: CouncilLiveChoiceV1,
): ChangeV1 {
  const seat = room.seats.find((item) => item.id === id);
  if (!seat) return 'not-found';
  if (
    room.ballot !== 'open' ||
    room.card?.studentId !== studentId ||
    seat.waiting ||
    !seatVotesV1(room, seat)
  )
    return 'invalid-request';
  return { ...room, choices: { ...room.choices, [id]: choice } };
}

/** The end: nothing of the student or the votes stays. */
export function endV1(room: RoomV1): RoomV1 {
  return {
    ...room,
    phase: 'ended',
    card: null,
    ballot: 'idle',
    choices: {},
    byHand: NO_VOTES_V1,
    result: null,
    phones: {},
  };
}

/** The coordinator's view; `online` is who the room hears now (a socket, or a recent request). */
export function roomViewV1(room: RoomV1, online: ReadonlySet<string>): CouncilLiveRoomV1 {
  const voters = votersV1(room);
  const counted = room.ballot === 'closed' ? room.result : null;
  return {
    code: room.code,
    phase: room.phase,
    participants: room.seats.map((seat) => ({
      id: seat.id,
      name: seat.name,
      waiting: seat.waiting,
      votes: seatVotesV1(room, seat),
      online: online.has(seat.id),
      voted: room.choices[seat.id] !== undefined,
    })),
    card: room.card,
    ballot: room.ballot,
    // While the ballot is open the coordinator sees how many voted, never what.
    tally: {
      approve: counted?.approve ?? 0,
      reject: counted?.reject ?? 0,
      voted: voters.filter((seat) => room.choices[seat.id] !== undefined).length,
      voters: voters.length,
    },
  };
}

export function seatViewV1(room: RoomV1, seat: SeatV1): CouncilLiveSeatV1 {
  const inside = room.phase === 'running' && !seat.waiting;
  return {
    phase: room.phase,
    me: { name: seat.name, waiting: seat.waiting, votes: seatVotesV1(room, seat) },
    card: inside ? room.card : null,
    ballot: inside ? room.ballot : 'idle',
    mine: inside ? (room.choices[seat.id] ?? null) : null,
    result: inside && room.ballot === 'closed' ? room.result : null,
  };
}
