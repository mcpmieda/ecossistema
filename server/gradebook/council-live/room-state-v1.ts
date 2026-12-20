import {
  COUNCIL_LIVE_CHAIRS_V1,
  COUNCIL_LIVE_LIMITS_V1,
  type CouncilLiveCardV1,
  type CouncilLiveChoiceV1,
  type CouncilLiveRoleV1,
  type CouncilLiveRoomV1,
  type CouncilLiveSeatV1,
  councilLiveFirstNameV1,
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
  /** The phone's mark of the entry that made it, and when: the same entry tried again soon after
   * gets it back (never sent). */
  readonly key?: string;
  readonly keyAt?: number;
  readonly name: string;
  readonly role: CouncilLiveRoleV1;
  /** The coordinator's choice of whether it votes; without it, only a teacher does. */
  readonly votes?: boolean;
  /** Which drawn figure it is on every screen (rooms opened before it: its place in the room). */
  readonly look?: number;
  /** The chair it sits on, the same on every screen; none once the chairs are all taken. */
  readonly chair?: number | null;
};
type VotesV1 = { readonly approve: number; readonly reject: number };
/** A vote given on the Centro for someone without a phone: `n` names it, so the coordinator can
 * take that one away. */
type UnknownVoteV1 = { readonly n: number; readonly choice: CouncilLiveChoiceV1 };
/** Everything on one student: seat id → choice, the director's tie-break (and whose) and the
 * Centro's votes. */
type BallotV1 = {
  readonly choices: Readonly<Record<string, CouncilLiveChoiceV1>>;
  readonly tiebreak: { readonly choice: CouncilLiveChoiceV1; readonly by: string } | null;
  /** Absent in a room kept from before the Centro voted one by one. */
  readonly unknown?: readonly UnknownVoteV1[];
  /** The coordinator showed the result: every screen sees it, and nobody votes again until it is
   * cleared (the director's tie-break aside). */
  readonly revealed?: boolean;
  /** Only what the Conselho already had (`counted`): not kept, so coming back reads the Conselho
   * again, a clearing made elsewhere included. */
  readonly recorded?: boolean;
};
export type RoomV1 = {
  readonly code: string;
  /** Who opened it (the Centro's account): only that person commands it. */
  readonly owner: string;
  readonly endsAt: number;
  /** The year the coordinator opened it in (null in rooms kept from before it was recorded). */
  readonly year?: number | null;
  readonly phase: 'lobby' | 'running' | 'ended';
  readonly seats: readonly SeatV1[];
  readonly card: CouncilLiveCardV1 | null;
  readonly ballot: 'idle' | 'open';
  /** The student shown; its votes never leave the room but as counts. */
  readonly votes: BallotV1;
  /** Each student shown before (class:student) as it was left: coming back shows each teacher's
   * vote and counts nothing twice. */
  readonly kept: Readonly<Record<string, BallotV1>>;
  /** Seats that left (role:name → id): the same person joining again takes back their votes. */
  readonly departed: Readonly<Record<string, string>>;
  /** The coordinator's choice of whether they vote, for people who left (role:name → votes): the
   * same person joining again gets it back. */
  readonly chosen?: Readonly<Record<string, boolean>>;
  /** The latest clearings (`n` grows with each), so a phone drops the results it saw of them. */
  readonly cleared?: readonly ClearedV1[];
  /** Once ended: the results it showed (class:student → "approve:reject"), numbers only, for the
   * Conselho's writes still on their way until the room is erased (BN-DEC-118). */
  readonly results?: Readonly<Record<string, string>>;
  readonly revision: number;
};
type ClearedV1 = {
  readonly n: number;
  readonly classId: number | null;
  readonly studentId: number | null;
};
/** Clearings remembered for the phones: more than any phone misses while reconnecting. */
const CLEARED_KEPT_V1 = 20;
const NO_BALLOT_V1: BallotV1 = { choices: {}, tiebreak: null, unknown: [] };
const unknownOfV1 = (votes: BallotV1) => votes.unknown ?? [];
const atMostV1 = (value: number) => Math.min(99, Math.max(0, value));
export type RoomFailureV1 = 'invalid-request' | 'not-found' | 'full' | 'director-taken' | 'ended';
type ChangeV1 = RoomV1 | RoomFailureV1;

const LIFE_MS_V1 = COUNCIL_LIVE_LIMITS_V1.hours * 3_600_000;
/** A room in use lives on: its hours count again from the meeting's start and from each student
 * shown, so one opened the evening before never ends by itself in the middle of the meeting. An
 * hour apart at least: its waking is not set again with every student. */
export function inUseV1(room: RoomV1, now: number): RoomV1 {
  const endsAt = now + LIFE_MS_V1;
  return endsAt - room.endsAt < 3_600_000 ? room : { ...room, endsAt };
}

export function createRoomV1(
  code: string,
  owner: string,
  now: number,
  year: number | null = null,
): RoomV1 {
  return {
    code,
    owner,
    endsAt: now + LIFE_MS_V1,
    year,
    phase: 'lobby',
    seats: [],
    card: null,
    ballot: 'idle',
    votes: NO_BALLOT_V1,
    kept: {},
    departed: {},
    revision: 0,
  };
}
const keyV1 = (classId: number, studentId: number) => `${classId}:${studentId}`;
const personV1 = (seat: { readonly name: string; readonly role: CouncilLiveRoleV1 }) =>
  `${seat.role}:${seat.name.toLocaleLowerCase('pt-BR')}`;
/** Who votes: a teacher, or whoever the coordinator turned on (the director comes in turned off). */
const votesV1 = (seat: SeatV1) => seat.votes ?? seat.role === 'teacher';
/** The tie-break is the director's, voting or not. */
const breaksTieV1 = (seat: SeatV1) => seat.role === 'director';
/** The room's director: one at a time. */
export const directorV1 = (room: RoomV1) => room.seats.find(breaksTieV1);
const lookOfV1 = (room: RoomV1, seat: SeatV1) => seat.look ?? room.seats.indexOf(seat);
/** The first figure nobody in the room has. */
function freeLookV1(room: RoomV1): number {
  const taken = new Set(room.seats.map((seat) => lookOfV1(room, seat)));
  let look = 0;
  while (taken.has(look)) look += 1;
  return look;
}
/** The first chair nobody in the room sits on, in the order chairs are taken. */
function freeChairV1(room: RoomV1): number | null {
  const taken = new Set(room.seats.map((seat) => seat.chair));
  return COUNCIL_LIVE_CHAIRS_V1.find((chair) => !taken.has(chair)) ?? null;
}
const votersV1 = (room: RoomV1) => room.seats.filter(votesV1);
const onCardV1 = (room: RoomV1, classId: number, studentId: number) =>
  room.card?.classId === classId && room.card.studentId === studentId;

/** The counts of a student: the Centro's votes, every phone's choice, and the director's tie-break
 * while they are even. */
function totalV1(votes: BallotV1) {
  let approve = 0;
  let reject = 0;
  for (const choice of [
    ...Object.values(votes.choices),
    ...unknownOfV1(votes).map((v) => v.choice),
  ])
    if (choice === 'approve') approve += 1;
    else reject += 1;
  const even = approve > 0 && approve === reject;
  const tiebreak = even ? (votes.tiebreak?.choice ?? null) : null;
  return {
    approve: atMostV1(approve + (tiebreak === 'approve' ? 1 : 0)),
    reject: atMostV1(reject + (tiebreak === 'reject' ? 1 : 0)),
    even,
    tiebreak,
  };
}
/** A tie-break given while the votes were even goes once they are no longer: the director is
 * asked again if they ever are. */
function settledV1(votes: BallotV1): BallotV1 {
  return votes.tiebreak && !totalV1(votes).even ? { ...votes, tiebreak: null } : votes;
}

/** The votes that count on a student: the ones its result was shown with; before that, only those
 * of who votes in the room now. One who left counts again once back under the same name, and one
 * back under another name never twice. */
function countedV1(room: RoomV1, votes: BallotV1): BallotV1 {
  if (votes.revealed) return votes;
  const voters = new Set(votersV1(room).map((seat) => seat.id));
  const choices = Object.entries(votes.choices).filter(([id]) => voters.has(id));
  return { ...votes, choices: Object.fromEntries(choices) };
}

function countsV1(room: RoomV1) {
  const total = totalV1(countedV1(room, room.votes));
  const voters = votersV1(room);
  const voted = voters.filter((seat) => room.votes.choices[seat.id] !== undefined).length;
  const unknown = unknownOfV1(room.votes).length;
  return {
    ...total,
    voted: voted + unknown,
    voters: voters.length + unknown,
    revealed: room.ballot === 'open' && room.votes.revealed === true,
  };
}

/** Equal strings, compared in a time that does not tell where they differ (the seats' secrets). */
export function sameSecretV1(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++)
    difference |= (left.codePointAt(index) ?? 0) ^ (right.codePointAt(index) ?? 0);
  return difference === 0;
}

/** How long an entry's mark gives back the seat it made: enough to try a lost answer again. */
const ENTRY_KEY_MS_V1 = 10 * 60_000;

/** The seat an entry made, for the same entry tried again soon after (its answer lost): none for
 * another person, nor once the mark is old. */
export function seatOfEntryV1(
  room: RoomV1,
  person: { readonly name: string; readonly role: CouncilLiveRoleV1; readonly key?: string },
  now: number,
): SeatV1 | undefined {
  const mark = person.key;
  if (!mark) return undefined;
  const key = personV1({ name: person.name.replace(/\s+/gu, ' '), role: person.role });
  return room.seats.find(
    (seat) =>
      seat.key !== undefined &&
      (seat.keyAt ?? 0) + ENTRY_KEY_MS_V1 > now &&
      sameSecretV1(seat.key, mark) &&
      personV1(seat) === key,
  );
}

/** A new seat; the same person who left (same name and role) gets their seat id back, and with it
 * their votes. The coordinator's choice of whether that person votes goes with them: the one kept
 * when they left, or the one of their phone still in the room. A second director waits for the
 * first to leave (or to be taken out), whatever the name. */
export function joinRoomV1(
  room: RoomV1,
  person: { readonly name: string; readonly role: CouncilLiveRoleV1; readonly key?: string },
  ids: { readonly id: string; readonly secret: string },
  now = 0,
): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  const name = person.name.replace(/\s+/gu, ' ');
  const key = personV1({ name, role: person.role });
  // One director at a time, whoever types the name: the coordinator takes the seat left behind
  // (a phone gone) out, and the same person entering again gets it and its votes back.
  if (person.role === 'director' && directorV1(room)) return 'director-taken';
  if (room.seats.length >= COUNCIL_LIVE_LIMITS_V1.participants) return 'full';
  const { [key]: back, ...departed } = room.departed;
  const { [key]: left, ...chosen } = room.chosen ?? {};
  const votes =
    left ?? room.seats.find((seat) => personV1(seat) === key && seat.votes !== undefined)?.votes;
  const id = back && !room.seats.some((seat) => seat.id === back) ? back : ids.id;
  const seat: SeatV1 = {
    id,
    secret: ids.secret,
    ...(person.key ? { key: person.key, keyAt: now } : {}),
    name,
    role: person.role,
    look: freeLookV1(room),
    chair: freeChairV1(room),
  };
  return {
    ...room,
    seats: [...room.seats, votes === undefined ? seat : { ...seat, votes }],
    departed,
    chosen,
  };
}

/** A person takes another chair, a free one, while the room waits for its first student (the phones
 * show no chairs after it). Who has none, the chairs having been all taken, takes one the same
 * way. */
export function chairV1(room: RoomV1, id: string, chair: number): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  if (!room.seats.some((seat) => seat.id === id)) return 'not-found';
  const taken = room.seats.some((seat) => seat.id !== id && seat.chair === chair);
  if (room.card || taken) return 'invalid-request';
  return {
    ...room,
    seats: room.seats.map((seat) => (seat.id === id ? { ...seat, chair } : seat)),
  };
}

/** Moves a seat's choice to another (`to`), or drops it (`to` null), with its tie-break. */
function handOverV1(votes: BallotV1, from: string, to: string | null): BallotV1 {
  const { [from]: choice, ...rest } = votes.choices;
  const choices: Record<string, CouncilLiveChoiceV1> = rest;
  if (choice !== undefined && to !== null && choices[to] === undefined) choices[to] = choice;
  let tiebreak = votes.tiebreak;
  if (tiebreak?.by === from) tiebreak = to === null ? null : { ...tiebreak, by: to };
  return settledV1({ ...votes, choices, tiebreak });
}

/** A result already shown keeps its counts: a seat leaving passes its choice to the same person's
 * other phone only when that one has none (so it shows as theirs), else the choice stays as given. */
function frozenV1(votes: BallotV1, id: string, twin: SeatV1 | undefined): BallotV1 {
  return twin && votes.choices[twin.id] === undefined ? handOverV1(votes, id, twin.id) : votes;
}

/** Before its result is shown, the vote on the student shown passes only to a seat that votes. */
function leavingV1(votes: BallotV1, id: string, twin: SeatV1 | undefined): BallotV1 {
  return handOverV1(votes, id, twin && votesV1(twin) ? twin.id : null);
}

/**
 * A seat leaves (on its own, or taken out). Its vote and tie-break on the student shown go with it
 * (someone who should not be there), and the ones it gave before stay, counted only once it is back
 * (`countedV1`) or where their result was shown. When the same person is in
 * the room again (another phone), everything it gave passes to that seat, with the coordinator's
 * choice of whether it votes; otherwise the seat and that choice are remembered, so the same
 * person joining later takes them back. A seat already gone is no failure.
 */
export function removeSeatV1(room: RoomV1, id: string): RoomV1 {
  const seat = room.seats.find((item) => item.id === id);
  if (!seat) return room;
  const found = room.seats.find((item) => item.id !== id && personV1(item) === personV1(seat));
  const twin =
    found && found.votes === undefined && seat.votes !== undefined
      ? { ...found, votes: seat.votes }
      : found;
  const kept = twin
    ? Object.fromEntries(
        Object.entries(room.kept).map(([key, votes]) => [
          key,
          votes.revealed ? frozenV1(votes, id, twin) : handOverV1(votes, id, twin.id),
        ]),
      )
    : room.kept;
  // shortcut: the last 200 people who left are remembered; a room holds 60 at a time.
  const departed = twin
    ? room.departed
    : Object.fromEntries([...Object.entries(room.departed).slice(-199), [personV1(seat), id]]);
  const chosen =
    twin || seat.votes === undefined
      ? room.chosen
      : Object.fromEntries([
          ...Object.entries(room.chosen ?? {}).slice(-199),
          [personV1(seat), seat.votes],
        ]);
  let votes = room.votes.revealed
    ? frozenV1(room.votes, id, twin)
    : leavingV1(room.votes, id, twin);
  // The other phone takes the choice of not voting: before the result, its vote on the student
  // shown goes too, as with `voterV1`.
  if (twin && !votesV1(twin) && !room.votes.revealed) votes = handOverV1(votes, twin.id, null);
  return {
    ...room,
    seats: room.seats.flatMap((item) => {
      if (item.id === id) return [];
      return item.id === twin?.id ? [twin] : [item];
    }),
    votes,
    kept,
    departed,
    chosen,
  };
}

/** The coordinator says whether a seat votes, whatever profile it chose. One that stops voting
 * loses its vote on the student shown, unless its result was shown already; the ones it gave before
 * stay, counted once it votes again. A director's tie-break does not depend on it. */
export function voterV1(room: RoomV1, id: string, votes: boolean): RoomV1 {
  const seat = room.seats.find((item) => item.id === id);
  if (!seat || votesV1(seat) === votes) return room;
  return {
    ...room,
    seats: room.seats.map((item) => (item.id === id ? { ...item, votes } : item)),
    votes: votes || room.votes.revealed ? room.votes : handOverV1(room.votes, id, null),
  };
}

export function startV1(room: RoomV1): ChangeV1 {
  if (room.phase === 'ended') return 'ended';
  return { ...room, phase: 'running' };
}

/** The room is kept whole in one value of the Durable Object's storage (2 MB): the votes of this
 * many students are a few hundred kilobytes at most. shortcut: past this, the oldest go, and
 * coming back to one of them takes its phones' votes as the Centro's (a teacher voting on it
 * again would count twice); keep them apart if a sitting ever shows more students. */
const KEPT_STUDENTS_V1 = 600;
/** The student leaving the screen, kept while it has votes or its result was shown. */
function keepV1(room: RoomV1, card: CouncilLiveCardV1): RoomV1['kept'] {
  const key = keyV1(card.classId, card.studentId);
  const { [key]: _before, ...others } = room.kept;
  const { choices, revealed, recorded, tiebreak } = room.votes;
  const empty = !Object.keys(choices).length && !unknownOfV1(room.votes).length && !revealed;
  if (empty || (recorded && !Object.keys(choices).length && !tiebreak)) return others;
  const entries = Object.entries(others).slice(-(KEPT_STUDENTS_V1 - 1));
  return Object.fromEntries([...entries, [key, room.votes]]);
}

/** What a student comes back with: as the room left it, when it has the student (the room is the
 * count's owner: a write to the Conselho that failed meanwhile, a session that expired, a PC
 * offline, is made good once the screen records it again; clearing the votes always goes through
 * the room first); otherwise the Conselho's counts (`counted`), as the Centro's votes and shown:
 * the Conselho records only results shown. */
function comingBackV1(entry: BallotV1 | undefined, counted: VotesV1): BallotV1 {
  if (entry) return entry;
  const choices = [
    ...new Array<CouncilLiveChoiceV1>(atMostV1(counted.approve)).fill('approve'),
    ...new Array<CouncilLiveChoiceV1>(atMostV1(counted.reject)).fill('reject'),
  ];
  const unknown = choices.map((choice, index) => ({ n: index + 1, choice }));
  return unknown.length
    ? { ...NO_BALLOT_V1, unknown, revealed: true, recorded: true }
    : NO_BALLOT_V1;
}

/** The student on screen, the vote open on it when the Conselho can decide. The same student
 * again (a refresh of its card) changes only the card and whether the vote is open. */
export function showV1(
  room: RoomV1,
  card: CouncilLiveCardV1,
  votable: boolean,
  counted: VotesV1,
): ChangeV1 {
  if (room.phase !== 'running') return 'invalid-request';
  const ballot = votable ? 'open' : 'idle';
  if (room.card && onCardV1(room, card.classId, card.studentId)) return { ...room, card, ballot };
  const kept = room.card ? keepV1(room, room.card) : room.kept;
  return {
    ...room,
    card,
    ballot,
    votes: comingBackV1(kept[keyV1(card.classId, card.studentId)], counted),
    kept,
  };
}

type AtV1 = { readonly classId: number; readonly studentId: number };
/** The Centro's votes on the student shown, changed: open while the Conselho can decide on it,
 * after its result is shown too (someone without a phone, the tie without a director). */
function withUnknownV1(
  room: RoomV1,
  at: AtV1,
  change: (unknown: readonly UnknownVoteV1[]) => readonly UnknownVoteV1[] | null,
): ChangeV1 {
  if (
    room.phase !== 'running' ||
    room.ballot !== 'open' ||
    !onCardV1(room, at.classId, at.studentId)
  )
    return 'invalid-request';
  const unknown = change(unknownOfV1(room.votes));
  if (!unknown) return 'invalid-request';
  // No longer only what the Conselho had: kept when the student leaves the screen.
  const { recorded: _recorded, ...votes } = room.votes;
  return { ...room, votes: settledV1({ ...votes, unknown }) };
}

/** A vote of the Centro ("Manual"): each is its own, so a quick second tap is a second vote. */
export function unknownVoteV1(room: RoomV1, at: AtV1, choice: CouncilLiveChoiceV1): ChangeV1 {
  return withUnknownV1(room, at, (unknown) => {
    if (unknown.length >= 99) return null;
    const n = unknown.reduce((last, vote) => Math.max(last, vote.n), 0) + 1;
    return [...unknown, { n, choice }];
  });
}

/** The last of the Centro's votes for one side taken away; none left to take is no failure. */
export function dropUnknownVoteV1(room: RoomV1, at: AtV1, choice: CouncilLiveChoiceV1): ChangeV1 {
  return withUnknownV1(room, at, (unknown) => {
    const last = Math.max(...unknown.map((vote) => (vote.choice === choice ? vote.n : 0)));
    return unknown.filter((vote) => vote.n !== last);
  });
}

/** The result of the student shown, on every screen at once, with the votes that count then; there
 * must be a vote to show, on the student the screen asking shows when it says which. */
export function revealV1(
  room: RoomV1,
  at?: { readonly classId?: number; readonly studentId?: number },
): ChangeV1 {
  const votes = countedV1(room, room.votes);
  const { approve, reject } = totalV1(votes);
  if (room.ballot !== 'open' || approve + reject === 0) return 'invalid-request';
  if (at?.classId !== undefined && !onCardV1(room, at.classId, at.studentId ?? -1))
    return 'invalid-request';
  return { ...room, votes: { ...votes, revealed: true } };
}

/** The Conselho clears a student's votes, a whole class's or, with no class, every one's: the room
 * forgets them first. */
const clearsV1 = (classId?: number, studentId?: number) => (key: string) => {
  if (classId === undefined) return true;
  return studentId === undefined
    ? key.startsWith(`${classId}:`)
    : key === keyV1(classId, studentId);
};
export function clearV1(room: RoomV1, classId?: number, studentId?: number): RoomV1 {
  const clears = clearsV1(classId, studentId);
  const kept = Object.fromEntries(Object.entries(room.kept).filter(([key]) => !clears(key)));
  const onCard = room.card !== null && clears(keyV1(room.card.classId, room.card.studentId));
  const before = room.cleared ?? [];
  const cleared = [
    ...before.slice(-(CLEARED_KEPT_V1 - 1)),
    {
      n: (before.at(-1)?.n ?? 0) + 1,
      classId: classId ?? null,
      studentId: studentId ?? null,
    },
  ];
  return onCard ? { ...room, kept, cleared, votes: NO_BALLOT_V1 } : { ...room, kept, cleared };
}

/** A vote on the student shown, until its result is shown: the same choice again changes nothing,
 * another replaces it. A director's tie-break counts only while the votes shown are even, and once
 * given it is final like the result (Limpar votação reopens). */
export function voteV1(
  room: RoomV1,
  id: string,
  vote: {
    readonly classId: number;
    readonly studentId: number;
    readonly choice: CouncilLiveChoiceV1;
    readonly tiebreak?: true;
  },
): ChangeV1 {
  const seat = room.seats.find((item) => item.id === id);
  if (!seat) return 'not-found';
  if (room.ballot !== 'open' || !onCardV1(room, vote.classId, vote.studentId))
    return 'invalid-request';
  if (!vote.tiebreak && (room.votes.revealed || !votesV1(seat))) return 'invalid-request';
  // The same choice again (sent again after an answer lost) keeps the room as it is.
  if (!vote.tiebreak && room.votes.choices[id] === vote.choice) return room;
  if (!vote.tiebreak)
    return {
      ...room,
      votes: settledV1({
        ...room.votes,
        choices: { ...room.votes.choices, [id]: vote.choice },
      }),
    };
  const counts = countsV1(room);
  if (!breaksTieV1(seat) || !counts.even || !counts.revealed || room.votes.tiebreak)
    return 'invalid-request';
  // A tie-break over the Conselho's own counts is a new result to record.
  const { recorded: _recorded, ...votes } = room.votes;
  return { ...room, votes: { ...votes, tiebreak: { choice: vote.choice, by: id } } };
}

/** The counts of a result shown, as the Centro records them. */
const resultOfV1 = (votes: BallotV1) => {
  const { approve, reject } = totalV1(votes);
  return `${approve}:${reject}`;
};

/** Whether the room holds this result of a student, shown and not cleared since: what the Conselho
 * asks before recording it (BN-DEC-118). */
export function holdsResultV1(
  room: RoomV1,
  at: {
    readonly classId: number;
    readonly studentId: number;
    readonly approve: number;
    readonly reject: number;
  },
): boolean {
  const key = keyV1(at.classId, at.studentId);
  const result = `${at.approve}:${at.reject}`;
  if (room.phase === 'ended') return room.results?.[key] === result;
  const votes = onCardV1(room, at.classId, at.studentId) ? room.votes : room.kept[key];
  // The counts the Conselho itself had (a student shown again) are nothing new to record.
  return votes?.revealed === true && votes.recorded !== true && resultOfV1(votes) === result;
}

/** The Conselho cleared these students (`classIds`, or one of them): an ended room forgets the
 * results it kept of them, so a write of one still on its way is refused (BN-DEC-118). A room
 * still going was cleared by the Centro's screen before the Conselho was asked (a vote or a result
 * given after that stays), so nothing changes in it. */
export function forgetV1(room: RoomV1, classIds: readonly number[], studentId?: number): RoomV1 {
  if (room.phase !== 'ended') return room;
  const results = Object.entries(room.results ?? {});
  const left = results.filter(([key]) => !classIds.some((id) => clearsV1(id, studentId)(key)));
  return left.length === results.length ? room : { ...room, results: Object.fromEntries(left) };
}

/** The end: nothing of the students, the votes or the people stays, but the results shown, as
 * numbers, for the Conselho's writes still on their way. */
export function endV1(room: RoomV1): RoomV1 {
  const results: Record<string, string> = {};
  for (const [key, votes] of Object.entries(room.kept))
    if (votes.revealed && !votes.recorded) results[key] = resultOfV1(votes);
  if (room.card && room.votes.revealed && !room.votes.recorded)
    results[keyV1(room.card.classId, room.card.studentId)] = resultOfV1(room.votes);
  return {
    ...room,
    results,
    phase: 'ended',
    card: null,
    ballot: 'idle',
    votes: NO_BALLOT_V1,
    kept: {},
    departed: {},
    chosen: {},
    cleared: [],
  };
}

/** The student's card without what weighs (its photo, each trimester, the year day by day, the
 * disciplinary records): for who has it already (or never shows it). */
export function withoutExtrasV1<T extends { readonly card: CouncilLiveCardV1 | null }>(view: T): T {
  const card = view.card;
  if (!card) return view;
  return {
    ...view,
    card: {
      ...card,
      photo: null,
      attendance: undefined,
      incidents: undefined,
      components: card.components.map(({ terms: _terms, ...component }) => component),
    },
  };
}
/** The coordinator's view; `online` is who the room hears now (a socket, or a recent request).
 * Without the photo: the coordinator's screen has it already. */
export function roomViewV1(room: RoomV1, online: ReadonlySet<string>): CouncilLiveRoomV1 {
  const counts = countsV1(room);
  return {
    code: room.code,
    revision: room.revision,
    phase: room.phase,
    year: room.year ?? null,
    participants: room.seats.map((seat) => ({
      id: seat.id,
      name: seat.name,
      role: seat.role,
      look: lookOfV1(room, seat),
      chair: seat.chair ?? null,
      online: online.has(seat.id),
      votes: votesV1(seat),
      voted: room.votes.choices[seat.id] !== undefined,
    })),
    card: room.card && withoutExtrasV1({ card: room.card }).card,
    ballot: room.ballot,
    tally: {
      approve: counts.approve,
      reject: counts.reject,
      voted: counts.voted,
      voters: counts.voters,
      unknown: [...unknownOfV1(room.votes)],
      tiebreak: counts.tiebreak,
      revealed: counts.revealed,
    },
    cleared: room.cleared?.at(-1) ?? null,
  };
}

/** A phone sees how many voted, and the counts only once the coordinator shows them: nobody votes
 * following the others. */
export function seatViewV1(room: RoomV1, seat: SeatV1): CouncilLiveSeatV1 {
  const inside = room.phase === 'running';
  const counts = countsV1(room);
  const shown = inside && counts.revealed;
  let tiebreak: CouncilLiveSeatV1['tiebreak'] = null;
  if (shown && counts.even) tiebreak = counts.tiebreak;
  if (shown && counts.even && !tiebreak && room.seats.some(breaksTieV1))
    tiebreak = breaksTieV1(seat) ? 'ask' : 'wait';
  return {
    code: room.code,
    revision: room.revision,
    phase: room.phase,
    me: { name: seat.name, role: seat.role, look: lookOfV1(room, seat), votes: votesV1(seat) },
    card: inside ? room.card : null,
    ballot: inside ? room.ballot : 'idle',
    mine: inside ? (room.votes.choices[seat.id] ?? null) : null,
    voted: counts.voted,
    voters: counts.voters,
    year: room.year ?? null,
    people: room.seats.map((item) => ({
      name: councilLiveFirstNameV1(item.name),
      role: item.role,
      look: lookOfV1(room, item),
      chair: item.chair ?? null,
      me: item.id === seat.id,
    })),
    result: shown ? { approve: counts.approve, reject: counts.reject } : null,
    tiebreak,
    cleared: [...(room.cleared ?? [])],
    tiebreakMine:
      tiebreak !== null && tiebreak === counts.tiebreak && room.votes.tiebreak?.by === seat.id,
  };
}
