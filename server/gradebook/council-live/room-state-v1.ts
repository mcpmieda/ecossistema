import {
  COUNCIL_LIVE_LIMITS_V1,
  type CouncilLiveCardV1,
  type CouncilLiveChoiceV1,
  type CouncilLiveRoleV1,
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
  readonly role: CouncilLiveRoleV1;
};
type VotesV1 = { readonly approve: number; readonly reject: number };
/** The phones' votes on one student: seat id → choice, and the director's tie-break. */
type BallotV1 = {
  readonly choices: Readonly<Record<string, CouncilLiveChoiceV1>>;
  readonly tiebreak: CouncilLiveChoiceV1 | null;
};
export type RoomV1 = {
  readonly code: string;
  /** Who opened it (the Centro's account): only that person commands it. */
  readonly owner: string;
  readonly endsAt: number;
  readonly phase: 'lobby' | 'running' | 'ended';
  readonly seats: readonly SeatV1[];
  readonly card: CouncilLiveCardV1 | null;
  readonly ballot: 'idle' | 'open';
  /** The votes on the student shown; they never leave the room but as counts. */
  readonly votes: BallotV1;
  /** What was counted by hand on the student shown (someone without a phone). */
  readonly byHand: VotesV1;
  /** The coordinator showed the result to the phones before everyone voted. */
  readonly revealed: boolean;
  /** The phones' votes on each student shown before (class:student), so that coming back to one
   * shows each teacher's vote and counts nothing twice. */
  readonly kept: Readonly<Record<string, BallotV1>>;
  readonly revision: number;
};
const NO_VOTES_V1: VotesV1 = { approve: 0, reject: 0 };
const NO_BALLOT_V1: BallotV1 = { choices: {}, tiebreak: null };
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
    votes: NO_BALLOT_V1,
    byHand: NO_VOTES_V1,
    revealed: false,
    kept: {},
    revision: 0,
  };
}
const keyV1 = (classId: number, studentId: number) => `${classId}:${studentId}`;
const votersV1 = (room: RoomV1) => room.seats.filter((seat) => seat.role !== 'observer');

/** The phones' votes of who is still in the room. */
function phonesV1(room: RoomV1, votes: BallotV1 = room.votes): VotesV1 {
  let approve = 0;
  let reject = 0;
  for (const seat of votersV1(room)) {
    const choice = votes.choices[seat.id];
    if (choice === 'approve') approve += 1;
    else if (choice === 'reject') reject += 1;
  }
  return { approve, reject };
}

/** Everything on the student shown: hand and phones, and the director's tie-break when they are
 * even (it stops counting once they are no longer). */
function countsV1(room: RoomV1) {
  const phones = phonesV1(room);
  const approve = atMostV1(room.byHand.approve + phones.approve);
  const reject = atMostV1(room.byHand.reject + phones.reject);
  const even = approve > 0 && approve === reject;
  const tiebreak = even ? room.votes.tiebreak : null;
  const voters = votersV1(room);
  const voted = voters.filter((seat) => room.votes.choices[seat.id] !== undefined).length;
  return {
    approve: atMostV1(approve + (tiebreak === 'approve' ? 1 : 0)),
    reject: atMostV1(reject + (tiebreak === 'reject' ? 1 : 0)),
    even,
    tiebreak,
    voted,
    voters: voters.length,
    revealed:
      room.ballot === 'open' && (room.revealed || (voters.length > 0 && voted === voters.length)),
  };
}

export function joinRoomV1(
  room: RoomV1,
  person: { readonly name: string; readonly role: CouncilLiveRoleV1 },
  ids: { readonly id: string; readonly secret: string },
): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  if (room.seats.length >= COUNCIL_LIVE_LIMITS_V1.participants) return 'full';
  const seat: SeatV1 = { ...ids, name: person.name.replace(/\s+/gu, ' '), role: person.role };
  return { ...room, seats: [...room.seats, seat] };
}

/** A seat already gone (it left on its own meanwhile) is no failure: the room is as asked. */
export function removeSeatV1(room: RoomV1, id: string): RoomV1 {
  const { [id]: _gone, ...choices } = room.votes.choices;
  return {
    ...room,
    seats: room.seats.filter((seat) => seat.id !== id),
    votes: { ...room.votes, choices },
  };
}

export function startV1(room: RoomV1): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  return { ...room, phase: 'running' };
}

/** The room is kept whole in one value of the Durable Object's storage (2 MB): the votes of this
 * many students are a few hundred kilobytes at most. shortcut: past this, the oldest go (coming
 * back to one of them counts its phones' votes as counted by hand); keep them apart if a sitting
 * ever shows more students. */
const KEPT_STUDENTS_V1 = 600;
/** The votes of the student leaving the screen, kept while it has any. */
function keepV1(kept: RoomV1['kept'], card: CouncilLiveCardV1, votes: BallotV1): RoomV1['kept'] {
  const key = keyV1(card.classId, card.studentId);
  const { [key]: _before, ...others } = kept;
  if (!Object.keys(votes.choices).length && !votes.tiebreak) return others;
  const entries = Object.entries(others);
  return Object.fromEntries([...entries.slice(-(KEPT_STUDENTS_V1 - 1)), [key, votes]]);
}

/** The student on screen, the vote open on it when the Conselho can decide. Another student keeps
 * the votes of the one before (coming back shows them) and takes its own, if the Conselho still
 * has them (`counted` holds at least what the phones gave: nothing was cleared meanwhile); what of
 * `counted` the phones did not give was counted by hand. The same student again (a refresh of its
 * card) changes only the card and whether the vote is open. */
export function showV1(
  room: RoomV1,
  card: CouncilLiveCardV1,
  votable: boolean,
  counted: VotesV1,
): ChangeV1 {
  if (room.phase !== 'running') return 'invalid-request';
  const ballot = votable ? 'open' : 'idle';
  if (room.card?.studentId === card.studentId && room.card.classId === card.classId)
    return { ...room, card, ballot };
  const kept = room.card ? keepV1(room.kept, room.card, room.votes) : room.kept;
  const before = kept[keyV1(card.classId, card.studentId)] ?? NO_BALLOT_V1;
  const phones = phonesV1(room, before);
  const still = counted.approve >= phones.approve && counted.reject >= phones.reject;
  const votes = still ? before : NO_BALLOT_V1;
  const given = still ? phones : NO_VOTES_V1;
  return {
    ...room,
    card,
    ballot,
    votes,
    byHand: {
      approve: atMostV1(counted.approve - given.approve),
      reject: atMostV1(counted.reject - given.reject),
    },
    revealed: false,
    kept,
  };
}

export function handV1(room: RoomV1, hand: VotesV1): ChangeV1 {
  if (room.ballot !== 'open') return 'invalid-request';
  return { ...room, byHand: { approve: atMostV1(hand.approve), reject: atMostV1(hand.reject) } };
}

export function revealV1(room: RoomV1): ChangeV1 {
  if (room.ballot !== 'open') return 'invalid-request';
  return { ...room, revealed: true };
}

/** The Conselho cleared a student's votes, or a whole class's: the room forgets them. */
export function clearV1(room: RoomV1, classId: number, studentId?: number): RoomV1 {
  const prefix = studentId === undefined ? `${classId}:` : keyV1(classId, studentId);
  const kept = Object.fromEntries(
    Object.entries(room.kept).filter(([key]) =>
      studentId === undefined ? !key.startsWith(prefix) : key !== prefix,
    ),
  );
  const onCard =
    room.card?.classId === classId &&
    (studentId === undefined || room.card.studentId === studentId);
  return onCard
    ? { ...room, kept, votes: NO_BALLOT_V1, byHand: NO_VOTES_V1, revealed: false }
    : { ...room, kept };
}

/** A vote on the student shown: the same choice again changes nothing, another replaces it. A
 * director's tie-break counts only while the votes are even and everyone sees them. */
export function voteV1(
  room: RoomV1,
  id: string,
  vote: {
    readonly studentId: number;
    readonly choice: CouncilLiveChoiceV1;
    readonly tiebreak?: true;
  },
): ChangeV1 {
  const seat = room.seats.find((item) => item.id === id);
  if (!seat) return 'not-found';
  if (room.ballot !== 'open' || room.card?.studentId !== vote.studentId || seat.role === 'observer')
    return 'invalid-request';
  if (!vote.tiebreak)
    return {
      ...room,
      votes: { ...room.votes, choices: { ...room.votes.choices, [id]: vote.choice } },
    };
  const counts = countsV1(room);
  if (seat.role !== 'director' || !counts.even || !counts.revealed) return 'invalid-request';
  return { ...room, votes: { ...room.votes, tiebreak: vote.choice } };
}

/** The end: nothing of the students or the votes stays. */
export function endV1(room: RoomV1): RoomV1 {
  return {
    ...room,
    phase: 'ended',
    card: null,
    ballot: 'idle',
    votes: NO_BALLOT_V1,
    byHand: NO_VOTES_V1,
    revealed: false,
    kept: {},
  };
}

/** The coordinator's view; `online` is who the room hears now (a socket, or a recent request). */
export function roomViewV1(room: RoomV1, online: ReadonlySet<string>): CouncilLiveRoomV1 {
  const counts = countsV1(room);
  return {
    code: room.code,
    revision: room.revision,
    phase: room.phase,
    participants: room.seats.map((seat) => ({
      id: seat.id,
      name: seat.name,
      role: seat.role,
      online: online.has(seat.id),
      voted: room.votes.choices[seat.id] !== undefined,
    })),
    card: room.card,
    ballot: room.ballot,
    tally: {
      approve: counts.approve,
      reject: counts.reject,
      voted: counts.voted,
      voters: counts.voters,
      hand: room.byHand,
      revealed: counts.revealed,
    },
  };
}

/** A phone sees how many voted, and the counts only once everyone voted (or the coordinator showed
 * them): nobody votes following the others. */
export function seatViewV1(room: RoomV1, seat: SeatV1): CouncilLiveSeatV1 {
  const inside = room.phase === 'running';
  const counts = countsV1(room);
  const shown = inside && counts.revealed;
  const director = room.seats.some((item) => item.role === 'director');
  let tiebreak: CouncilLiveSeatV1['tiebreak'] = null;
  if (shown && counts.even && director)
    tiebreak = counts.tiebreak ?? (seat.role === 'director' ? 'ask' : 'wait');
  return {
    code: room.code,
    revision: room.revision,
    phase: room.phase,
    me: { name: seat.name, role: seat.role },
    card: inside ? room.card : null,
    ballot: inside ? room.ballot : 'idle',
    mine: inside ? (room.votes.choices[seat.id] ?? null) : null,
    voted: counts.voted,
    voters: counts.voters,
    result: shown ? { approve: counts.approve, reject: counts.reject } : null,
    tiebreak,
  };
}
