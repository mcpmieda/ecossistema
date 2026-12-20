import { useEffect, useReducer, useRef, useState } from 'react';
import {
  relationalCouncilVotableV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../../../shared/gradebook-contracts/council/relational-council-v3';
import {
  liveCardV1,
  readClassRecordsV1,
  readStudentDetailV1,
  screenPhotoV1,
  type LiveRecordV1,
} from './council-live-client-v1';
import type { CouncilLiveV1 } from './use-council-live-v1';
import { pileBehindV1 } from '../../shared/card-pile-v1';
import { behindOutcomeV3 } from '../council-deck-v3';
import { readTogetherV1 } from '../../../../shared/live-data/kept-reads-v1';

type VotesV1 = { readonly approve: number; readonly reject: number };

const atMostV1 = (value: number) => Math.min(99, Math.max(0, value));

type AtV1 = { readonly year: number; readonly classId: number };
/** What is cleared: a class or, without one, every class of the year; and it as a scope of keys. */
/** What is cleared: a class, or a year (with its classes, for a room that shows another year). */
type ClearedAtV1 = {
  readonly year: number;
  readonly classId?: number;
  readonly classIds?: readonly number[];
};
const scopeV1 = ({ year, classId }: ClearedAtV1, studentId?: number) =>
  classId === undefined ? `${year}:` : `${year}:${classId}:${studentId ?? ''}`;
/** Whether a student (year:class:student) is in what was cleared. */
const inScopeV1 = (scope: string) => (key: string) =>
  key === scope || (scope.endsWith(':') && key.startsWith(scope));
/** The Conselho erases right after the room does: another screen's clearing is read back from it
 * this much later. shortcut: a Conselho slower than this is read as it was; ask it for a mark of the
 * clearing if that is ever seen. */
const CLEARED_READ_MS_V1 = 4_000;
/** The clearings this tab made or heard of, in order with the results queued (`stepV1`): a result
 * queued before one of them is never sent after it, also by a page of the Conselho left and still
 * trying (its own records do not hear of clearings made after it went). */
const CLEARINGS_V1: { readonly scope: string; readonly step: number }[] = [];
let stepV1 = 0;
const clearedV1 = (scope: string) => {
  CLEARINGS_V1.push({ scope, step: ++stepV1 });
  if (CLEARINGS_V1.length > 100) CLEARINGS_V1.shift();
};
const clearedSinceV1 = (key: string, queued: number) =>
  CLEARINGS_V1.some((clearing) => clearing.step > queued && inScopeV1(clearing.scope)(key));
/** What recording a count came to: recorded, to try again (it failed on its way) or refused (the
 * class's meeting not open, a student no longer there: trying again changes nothing). */
export type RecordedV1 = 'done' | 'retry' | 'refused';
/** A result to record, with the room's revision it came from; `opened` once its class's meeting
 * was opened for it after a refusal. */
type PendingV1 = {
  readonly studentId: number;
  readonly at: AtV1;
  readonly votes: VotesV1;
  readonly revision: number;
  /** The room that showed it: the Conselho asks it before recording (BN-DEC-118). */
  readonly code: string;
  /** Its place among the clearings: one after it takes it away (`clearedSinceV1`). */
  readonly queued: number;
  readonly opened?: boolean;
  /** Times it waited for its class's meeting to open. */
  readonly waits?: number;
};
/** The colour of a result shown in the room: none for a tie the director has not broken. */
type LiveOutcomeV1 = 'approved' | 'rejected' | 'none';
type TallyV1 = NonNullable<CouncilLiveV1['room']>['tally'];
/** The colour the room's result gives a card: none until it is shown. */
export function liveOutcomeV1(tally: TallyV1): LiveOutcomeV1 {
  if (!tally.revealed) return 'none';
  if (tally.approve > tally.reject || tally.tiebreak === 'approve') return 'approved';
  if (tally.reject > tally.approve || tally.tiebreak === 'reject') return 'rejected';
  return 'none';
}
/** A reading kept for the meeting: the request while it goes, what it read once it is in, and the
 * student's own data it was read for. */
type KeptV1<T> = { readonly promise: Promise<T>; read?: T; readonly data?: string };
type DetailV1 = Awaited<ReturnType<typeof readStudentDetailV1>>;
type RecordsV1 = ReadonlyMap<number, LiveRecordV1>;

/** A write that failed on its way (the PC's network, the Centro's limit) is tried again 3 s after,
 * then a little later each time up to 30 s, about half an hour, whatever class is on screen, after
 * the meeting ends and after the Conselho's page is left (the browser tab still open): the room
 * showed it, so it must reach the Conselho. A result is sent as soon as it is shown. */
const RECORD_RETRY_MS_V1 = 3_000;
const RECORD_TRIES_V1 = 60;
/** Trimester readings of a class at a time, read ahead while the meeting goes on. */
const READ_AHEAD_V1 = 3;

/** What a student's trimesters are read for: its own marks. A mark changed during the meeting
 * changes it, and the trimesters are read again. */
const studentDataV1 = (student: RelationalCouncilStudentV3) => JSON.stringify(student.components);

/**
 * What ties the room to the Conselho on screen. The student shown goes to the phones at once with
 * what is ready (the number and attendance of the Ficha, the trimesters, the photo), and again as
 * the rest arrives; the class's Ficha and its students' trimesters are read ahead while the meeting
 * goes on. The vote is open on the student while the Conselho can decide. A result goes to the
 * Conselho's own `vote` only once the coordinator shows it (and again if the director's tie-break
 * changes it), for the card's own class. Nothing of other students goes to the room.
 */
export function useLiveCouncilBridgeV1({
  live,
  schoolYear,
  classIds,
  workspace,
  student,
  queue,
  situation,
  notice,
  votable,
  votes,
  onVote,
  onOpen,
  onCleared,
}: Readonly<{
  live: CouncilLiveV1;
  /** The Conselho's year and its classes, whose Ficha is read ahead from the room's opening. */
  schoolYear: number | null;
  classIds: readonly number[];
  workspace: RelationalCouncilWorkspaceV3 | null;
  student: RelationalCouncilStudentV3 | null;
  /** The class's students in the queue's order, for reading ahead. */
  queue: readonly RelationalCouncilStudentV3[];
  situation: string;
  /** Why the student is shown only for information; none for one the Conselho votes on. */
  notice?: string;
  /** The Conselho can decide on the student now by votes. */
  votable: boolean;
  /** The counts the Conselho has recorded for the student. */
  votes: VotesV1;
  onVote: (
    studentId: number,
    approve: number,
    reject: number,
    at: AtV1,
    /** The live room the result was shown in. */
    code: string,
  ) => Promise<RecordedV1>;
  /** Opens a class's meeting: a result refused because it was not open is tried once more after. */
  onOpen: (at: AtV1) => Promise<unknown>;
  /** Another screen cleared a class (`whole`), a student of it or (null) all of them: what is kept of
   * them is read again. */
  onCleared: (classId: number | null, whole: boolean) => Promise<unknown>;
}>) {
  const latest = useRef({ live, votes, onVote, onOpen, onCleared, workspace, student, queue });
  latest.current = { live, votes, onVote, onOpen, onCleared, workspace, student, queue };
  const records = useRef(new Map<string, KeptV1<RecordsV1>>());
  const details = useRef(new Map<string, KeptV1<DetailV1>>());
  /** The counts last recorded of each student (year:class:student → "approve:reject"). */
  const written = useRef(new Map<string, string>());
  /** Students whose counts the room no longer records (a reason chosen), until votable again. */
  const held = useRef(new Set<string>());
  /** Whether each student was votable when last sent, for `held`. */
  const heldShown = useRef(new Map<string, boolean>());
  const pending = useRef(new Map<string, PendingV1>());
  const tries = useRef(new Map<string, number>());
  /** Writes sent and not answered yet. */
  const sending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** The page went: nothing is tried again. */
  const left = useRef(false);
  /** The results shown in the room in this visit (year:class:student), so the pile keeps their
   * colour before the Conselho has them; a clearing takes them away. */
  const [outcomes, setOutcomes] = useState<ReadonlyMap<string, LiveOutcomeV1>>(new Map());
  const forgetOutcomes = (inScope: (key: string) => boolean) =>
    setOutcomes((current) => {
      const kept = [...current].filter(([key]) => !inScope(key));
      return kept.length === current.size ? current : new Map(kept);
    });
  /** The students with votes in the room (cast, by the Centro or shown), so the class has
   * something to clear; a clearing takes them away. */
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  /** A student let go (a reason that did not land) is recorded again on the room's next view. */
  const [released, setReleased] = useState(0);
  /** What was cleared in the room and not yet in the Conselho (year:, year:class: or
   * year:class:student): a student shown meanwhile starts from nothing, not from the counts being
   * erased. */
  const settling = useRef(new Set<string>());
  /** A class's Ficha arrived: the student on screen shows it. */
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  /** Sends the student on screen to the room again, unless it is being sent. */
  const resend = useRef<(() => void) | undefined>(undefined);
  /** The student the room last showed from this screen (year:class:student): what changes of them
   * later (a mark, the situation) goes to the phones only while they are still on that student. */
  const sentStudent = useRef<string | null>(null);
  /** The student this screen last asked the room to show, answered or not. */
  const askedStudent = useRef<string | null>(null);
  const room = live.room;

  /** The class's Ficha, read once for the meeting; a reading that failed is tried again later. */
  const recordsOf = (year: number, classId: number) => {
    const key = `${year}:${classId}`;
    const kept = records.current.get(key);
    if (kept) return kept;
    const entry: KeptV1<RecordsV1> = { promise: readClassRecordsV1(year, classId) };
    records.current.set(key, entry);
    void entry.promise.then((read) => {
      if (!read.size) {
        if (records.current.get(key) === entry) records.current.delete(key);
        return;
      }
      entry.read = read;
      redraw();
    });
    return entry;
  };
  /** A student's trimesters in full, read once for its marks as they are. */
  const detailOf = (year: number, classId: number, of: RelationalCouncilStudentV3) => {
    const key = `${year}:${classId}:${of.id}`;
    const data = studentDataV1(of);
    const kept = details.current.get(key);
    if (kept?.data === data) return kept;
    const entry: KeptV1<DetailV1> = {
      promise: readStudentDetailV1(year, classId, of.id),
      data,
    };
    details.current.set(key, entry);
    void entry.promise.then((read) => {
      if (read.size) entry.read = read;
      else if (details.current.get(key) === entry) details.current.delete(key);
    });
    return entry;
  };

  /** The class on screen whose meeting is still opening (it opens by itself while the room
   * runs): its results wait for it instead of being refused. */
  const opening = (at: AtV1) => {
    const { live: current, workspace: on } = latest.current;
    return (
      current.room?.phase === 'running' &&
      on?.context.year === at.year &&
      on.classGroup.id === at.classId &&
      on.session.state !== 'open'
    );
  };
  const later = (ms: number) => {
    timer.current ??= setTimeout(flush, ms);
  };
  /** Each result waiting is sent. One that failed on its way is tried again until it is
   * recorded; one refused because its class's meeting was not open is tried once more after
   * opening it; one refused again, cleared, held for a reason or replaced by a newer count is
   * not. */
  function flush() {
    clearTimeout(timer.current);
    timer.current = undefined;
    const due = [...pending.current];
    pending.current.clear();
    for (const [key, entry] of due) {
      if (clearedSinceV1(key, entry.queued)) {
        tries.current.delete(key);
        continue;
      }
      // Waiting for its class's meeting: opened from here too (the screen's own opening may have
      // failed), and looked at again in a while; once the meeting ends, the class leaves the
      // screen or the page goes, it is sent.
      if (!left.current && opening(entry.at)) {
        const waits = (entry.waits ?? 0) + 1;
        pending.current.set(key, { ...entry, waits });
        void latest.current.onOpen(entry.at).catch(() => undefined);
        later(Math.min(30_000, RECORD_RETRY_MS_V1 * waits));
        continue;
      }
      const count = `${entry.votes.approve}:${entry.votes.reject}`;
      const current = () =>
        !pending.current.has(key) && !held.current.has(key) && written.current.get(key) === count;
      sending.current += 1;
      void latest.current
        .onVote(entry.studentId, entry.votes.approve, entry.votes.reject, entry.at, entry.code)
        .finally(() => {
          sending.current -= 1;
        })
        .then(async (outcome) => {
          const tried = (tries.current.get(key) ?? 0) + 1;
          if (outcome === 'done') return tries.current.delete(key);
          if (outcome === 'refused' && !entry.opened && current()) {
            await latest.current.onOpen(entry.at).catch(() => undefined);
            if (!current()) return;
            pending.current.set(key, { ...entry, opened: true });
            return flush();
          }
          if (outcome === 'refused' || tried >= RECORD_TRIES_V1 || !current()) {
            tries.current.delete(key);
            // Given up: the student shown again records what the room kept.
            if (written.current.get(key) === count && !pending.current.has(key))
              written.current.delete(key);
            return;
          }
          tries.current.set(key, tried);
          pending.current.set(key, entry);
          later(Math.min(30_000, RECORD_RETRY_MS_V1 * tried));
        });
    }
  }
  // Whatever waits is sent when the page goes (and tried again while the tab is open). Closing the
  // tab while a result shown has not reached the Conselho asks first (the browser's own question).
  // shortcut: asks only while the Conselho is on screen; a write still waiting after the page went
  // is lost if the tab closes. Keep the question for the tab if that is ever seen.
  useEffect(() => {
    // Mounted again (React's development check mounts twice): recording goes on.
    left.current = false;
    const unsaved = (event: BeforeUnloadEvent) => {
      if (sending.current || pending.current.size) event.preventDefault();
    };
    window.addEventListener('beforeunload', unsaved);
    return () => {
      window.removeEventListener('beforeunload', unsaved);
      left.current = true;
      flush();
    };
  }, []);

  // A result shown in the room is recorded; one the Conselho already has is not. Nothing is
  // recorded before the result is shown (a phone's vote, a clearing). The pile keeps each result's
  // colour from the moment it is shown.
  useEffect(() => {
    const card = room?.card;
    if (room?.phase !== 'running' || room.ballot !== 'open' || !card) return;
    const key = `${card.year}:${card.classId}:${card.studentId}`;
    // A reason on its way: neither its colour nor its counts.
    if (held.current.has(key)) return forgetOutcomes((item) => item === key);
    if (room.tally.voted > 0)
      setTouched((current) => (current.has(key) ? current : new Set(current).add(key)));
    const outcome = room.tally.revealed ? liveOutcomeV1(room.tally) : undefined;
    setOutcomes((current) => {
      if (current.get(key) === outcome) return current;
      const next = new Map(current);
      if (outcome) next.set(key, outcome);
      else next.delete(key);
      return next;
    });
    if (!room.tally.revealed) return;
    const { approve, reject } = room.tally;
    if (written.current.get(key) === `${approve}:${reject}`) return;
    written.current.set(key, `${approve}:${reject}`);
    pending.current.set(key, {
      studentId: card.studentId,
      at: { year: card.year, classId: card.classId },
      votes: { approve, reject },
      revision: room.revision,
      code: room.code,
      queued: ++stepV1,
    });
    flush();
  }, [room, released]);
  // The class on screen opened, or the meeting ended: what waited for it goes.
  const session = workspace?.session.state;
  const running = room?.phase === 'running';
  useEffect(() => {
    if ((session === 'open' || !running) && pending.current.size) flush();
  }, [session, running]);

  /** The student on screen as the room has it, for a vote of the Centro on it. */
  const onScreen = (studentId: number) => {
    const { live: current, workspace: on } = latest.current;
    const card = current.room?.card;
    return current.room?.phase === 'running' &&
      current.room.ballot === 'open' &&
      card &&
      on?.classGroup.id === card.classId &&
      card.studentId === studentId
      ? { send: current.send, classId: card.classId }
      : null;
  };
  /** A manual vote of the Centro on the student shown, for someone without a phone, after the
   * result too. The Conselho records the result, not each vote. */
  const unknown = (studentId: number, choice: 'approve' | 'reject') => {
    const at = onScreen(studentId);
    if (at) void at.send({ operation: 'unknown', classId: at.classId, studentId, choice });
  };
  /** The last of the Centro's votes for one side taken away (given by mistake). */
  const dropUnknown = (studentId: number, choice: 'approve' | 'reject') => {
    const at = onScreen(studentId);
    if (at) void at.send({ operation: 'unknown-drop', classId: at.classId, studentId, choice });
  };
  /** Stops recording a student's counts: a reason was chosen. */
  const hold = (at: AtV1, studentId: number) => {
    const key = `${at.year}:${at.classId}:${studentId}`;
    pending.current.delete(key);
    tries.current.delete(key);
    held.current.add(key);
    forgetOutcomes((item) => item === key);
  };
  /** The reason did not land: the student's result is recorded again, the one already shown
   * included. */
  const release = (at: AtV1, studentId: number) => {
    const key = `${at.year}:${at.classId}:${studentId}`;
    held.current.delete(key);
    written.current.delete(key);
    setReleased((value) => value + 1);
  };
  /** What this screen has of cleared votes goes: nothing counted up to this revision of the room is
   * recorded or tried again, nor coloured. */
  const forget = (inScope: (key: string) => boolean, upTo: number) => {
    for (const [key, entry] of pending.current)
      if (inScope(key) && entry.revision <= upTo) pending.current.delete(key);
    for (const key of tries.current.keys())
      if (inScope(key) && !pending.current.has(key)) tries.current.delete(key);
    for (const key of written.current.keys())
      if (inScope(key) && !pending.current.has(key)) written.current.delete(key);
    for (const key of held.current) if (inScope(key)) held.current.delete(key);
    forgetOutcomes(inScope);
    setTouched((keys) =>
      [...keys].some(inScope) ? new Set([...keys].filter((key) => !inScope(key))) : keys,
    );
  };
  /** The room forgets a student's votes, a class's or (no class) the school's, before the Conselho
   * does; true when the Conselho may go on (no room, or the room did it). Nothing counted up to the
   * room's answer is recorded or tried again after it (the room broadcasts the clearing before it
   * answers); a vote that reached the room after it is. */
  const clear = async (at: ClearedAtV1, studentId?: number) => {
    const current = latest.current.live;
    const scope = scopeV1(at, studentId);
    const inScope = inScopeV1(scope);
    settling.current.add(scope);
    clearedV1(scope);
    forget(inScope, Number.POSITIVE_INFINITY);
    // A meeting this screen does not know of (opened after it, on another) forgets them too, or it
    // would give them back; with no answer about it, nothing is cleared.
    const on = current.room ?? (await current.find());
    if (on === undefined) return false;
    if (!on) return true;
    // A year: all of it in a room of that year; in a room that shows another, class by class (a
    // class is of one year), so the votes of the year shown stay and the cleared year's go.
    const sameYear = (on.card?.year ?? on.year ?? at.year) === at.year;
    let commands: Parameters<CouncilLiveV1['send']>[0][];
    if (at.classId !== undefined)
      commands = [{ operation: 'clear', classId: at.classId, studentId }];
    else if (sameYear) commands = [{ operation: 'clear-all' }];
    else commands = (at.classIds ?? []).map((classId) => ({ operation: 'clear', classId }));
    let answer: Awaited<ReturnType<typeof current.send>> = null;
    for (const command of commands) {
      answer = await current.send(command);
      if (!answer) return false;
    }
    if (!answer) return true;
    forget(inScope, answer.revision);
    const cardKey = on.card && `${on.card.year}:${on.card.classId}:${on.card.studentId}`;
    if (cardKey && inScope(cardKey) && !pending.current.has(cardKey))
      written.current.set(cardKey, '0:0');
    return true;
  };
  /** The Conselho has the clearing (or it did not happen): the students shown start from its
   * counts again. */
  const settle = (at: ClearedAtV1, studentId?: number) => {
    settling.current.delete(scopeV1(at, studentId));
  };
  /** The result of the student on this screen: refused if another screen showed another meanwhile. */
  const reveal = () => {
    const { live: current, workspace: on, student: shown } = latest.current;
    void current.send(
      on && shown
        ? { operation: 'reveal', classId: on.classGroup.id, studentId: shown.id }
        : { operation: 'reveal' },
    );
  };

  // Votes another screen cleared: what this one keeps of them is of before, and would bring them back
  // (a remembered class shown again). It goes at once, the students count as erased meanwhile, and
  // the Conselho is read again.
  const cleared = room?.cleared ?? null;
  const clearedSeen = useRef<{ code: string; n: number } | null>(null);
  useEffect(() => {
    if (!room) return;
    const before = clearedSeen.current;
    clearedSeen.current = { code: room.code, n: cleared?.n ?? 0 };
    const on = latest.current.workspace?.context.year ?? room.card?.year ?? room.year;
    // The first view of a room brings nothing new; nor does this screen's own clearing.
    if (!cleared || !on || before?.code !== room.code || cleared.n <= before.n) return;
    const scope = scopeV1(
      { year: on, classId: cleared.classId ?? undefined },
      cleared.studentId ?? undefined,
    );
    if (settling.current.has(scope)) return;
    settling.current.add(scope);
    clearedV1(scope);
    forget(inScopeV1(scope), room.revision);
    setTimeout(() => {
      if (left.current) return;
      void latest.current
        .onCleared(cleared.classId, cleared.studentId === null)
        .finally(() => settling.current.delete(scope));
    }, CLEARED_READ_MS_V1);
  }, [room?.code, cleared?.n]);

  // While the meeting is on, the class on screen is read ahead: its Ficha and the trimesters of the
  // students it deliberates on, from the one on screen on, a few at a time. Only for this
  // screen: nothing of them goes to the room until each one is shown.
  const meeting = room?.phase === 'lobby' || room?.phase === 'running';
  /** The students still to read ahead, and how many readings of them are on their way: a class
   * read again reorders what waits, never more than a few at once. */
  const ahead = useRef<{ order: (() => KeptV1<DetailV1> | null)[]; running: number }>({
    order: [],
    running: 0,
  });
  const readAhead = () => {
    const state = ahead.current;
    while (state.running < READ_AHEAD_V1 && state.order.length) {
      const entry = state.order.shift()!();
      if (!entry) continue;
      state.running += 1;
      void entry.promise.finally(() => {
        state.running -= 1;
        if (!left.current) readAhead();
      });
    }
  };
  useEffect(() => {
    if (!meeting || !workspace) return;
    const at = workspace.context.year;
    const classId = workspace.classGroup.id;
    recordsOf(at, classId);
    const { queue: students, student: shown } = latest.current;
    const from = Math.max(
      0,
      students.findIndex((item) => item.id === shown?.id),
    );
    // Only a student not read yet, nor being read, takes a place.
    ahead.current.order = [...students.slice(from), ...students.slice(0, from)]
      .filter(relationalCouncilVotableV3)
      .map((item) => () => {
        const kept = details.current.get(`${at}:${classId}:${item.id}`);
        return kept?.data === studentDataV1(item) ? null : detailOf(at, classId, item);
      });
    readAhead();
    return () => {
      ahead.current.order = [];
    };
    // A new reading of the class (a mark changed) reads again only what changed.
  }, [meeting, workspace]);

  // From the room's opening, while everyone comes in, every class's Ficha is read too, a class at a
  // time (its sheets take turns with the rest of the page): the first student of whichever class
  // is opened goes to the phones with the attendance already.
  const classList = classIds.join();
  useEffect(() => {
    if (!meeting || !live.leads || schoolYear === null || !classList) return;
    let stopped = false;
    void readTogetherV1(
      classList.split(',').map(Number),
      1,
      (id) => recordsOf(schoolYear, id).promise,
      () => stopped || left.current,
    );
    return () => {
      stopped = true;
    };
  }, [meeting, live.leads, schoolYear, classList]);

  const classId = workspace?.classGroup.id;
  const year = workspace?.context.year;
  // The cards behind it on the Centro's pile, for the phones' (sent again when one is decided).
  const position = student ? queue.findIndex((item) => item.id === student.id) : -1;
  const behind = position >= 0 ? pileBehindV1(queue, position) : null;
  const behindOf = (item: (typeof queue)[number]) =>
    behindOutcomeV3(item, outcomes.get(`${year}:${classId}:${item.id}`)) ?? null;
  const pile = behind && {
    before: behind.before.map(behindOf),
    after: behind.after.map(behindOf),
  };
  const pileKey = pile ? JSON.stringify(pile) : '';
  // Only a screen that leads sends its student (see `leads` in use-council-live-v1.ts).
  const key =
    running && live.leads && student && classId && year
      ? `${year}:${classId}:${student.id}:${situation}:${notice}:${votable}:${studentDataV1(student)}:${pileKey}`
      : null;
  useEffect(() => {
    if (!key || !student || !workspace) return;
    let cancelled = false;
    const at = workspace.context.year;
    const studentKey = `${at}:${workspace.classGroup.id}:${student.id}`;
    // Votable again (its reason taken away): its counts are recorded again. Shown again while the
    // reason is on its way (another student and back) it is still held: its votes would replace it.
    if (votable && heldShown.current.get(studentKey) === false) held.current.delete(studentKey);
    heldShown.current.set(studentKey, votable);
    const classRecords = recordsOf(at, workspace.classGroup.id);
    const studentDetail = detailOf(at, workspace.classGroup.id, student);
    // The card goes at once with what is ready; the rest follows as it arrives.
    let record = classRecords.read?.get(student.id);
    let detail = studentDetail.read;
    let photo = screenPhotoV1(student.id);
    // The same student, read again, while the phones moved to another screen's: the last one shown
    // stays theirs (choosing the student again, `take`, sends it).
    const shownNow = latest.current.live.room?.card;
    // Not while this screen's own request for another student is still on its way (next and back at
    // once): the room showing that one is this screen's doing, and the student goes again.
    const movedOn =
      sentStudent.current === studentKey &&
      askedStudent.current === studentKey &&
      shownNow != null &&
      (shownNow.studentId !== student.id || shownNow.classId !== workspace.classGroup.id);
    /** True once the room shows it. */
    const show = async () => {
      const { live: current } = latest.current;
      const erased = [...settling.current].some((scope) => inScopeV1(scope)(studentKey));
      const counted = erased ? { approve: 0, reject: 0 } : latest.current.votes;
      const shown = current.room?.card;
      // Another student starts from the Conselho's counts: they are what is recorded.
      if (shown?.studentId !== student.id || shown.classId !== workspace.classGroup.id)
        written.current.set(studentKey, `${counted.approve}:${counted.reject}`);
      askedStudent.current = studentKey;
      const answer = await current.send({
        operation: 'show',
        card: liveCardV1({
          student,
          year: at,
          classId: workspace.classGroup.id,
          classLabel: workspace.classGroup.name,
          situation,
          notice,
          record,
          photo,
          detail,
          pile: pile ?? undefined,
        }),
        votable,
        counted: { approve: atMostV1(counted.approve), reject: atMostV1(counted.reject) },
      });
      if (answer?.card?.studentId === student.id && answer.card.classId === workspace.classGroup.id)
        sentStudent.current = studentKey;
      return answer !== null;
    };
    // A refused or lost show is sent again, a little later each time, for as long as the student
    // is on screen: the phones must not stay on the student before (the PC offline for a while),
    // nor without what arrived after it.
    let sending = 0;
    const showUntilSent = async () => {
      sending += 1;
      let attempt = 0;
      while (!cancelled && !(await show())) {
        attempt += 1;
        await new Promise((resolve) => setTimeout(resolve, Math.min(10_000, 2_000 * attempt)));
      }
      sending -= 1;
    };
    resend.current = () => {
      if (!sending && !cancelled) void showUntilSent();
    };
    void (async () => {
      if (movedOn) return;
      await showUntilSent();
      // Sent again only for what it adds.
      void classRecords.promise.then((read) => {
        const found = read.get(student.id);
        if (cancelled || !found || record) return;
        record = found;
        void showUntilSent();
      });
      void studentDetail.promise.then((read) => {
        if (cancelled || !read.size || detail) return;
        detail = read;
        void showUntilSent();
      });
      // The photo as soon as it is on screen, for as long as the student is (a slow network).
      for (let attempt = 0; !photo && attempt < 60 && !cancelled; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        photo = cancelled ? null : screenPhotoV1(student.id);
        if (photo) await showUntilSent();
      }
    })();
    return () => {
      cancelled = true;
      resend.current = undefined;
    };
    // The key holds all the effect reads of the student and class on screen.
  }, [key]);
  // A room without a student (made again, restored) gets the one on screen again. A student
  // another screen showed stays: the last one shown is the phones', and two screens taking it back
  // would switch the phones between their students without end.
  // Another meeting: nothing this screen showed is on its phones.
  useEffect(() => {
    sentStudent.current = null;
  }, [room?.code]);
  const empty = !room?.card;
  useEffect(() => {
    if (running && empty) resend.current?.();
  }, [room, live.connected]);

  /** The student on screen to the phones again: chosen once more after another screen showed its
   * own. */
  const take = () => resend.current?.();

  /** What the Ficha says of the student on screen, as the phones have it. */
  const record = student
    ? records.current.get(`${year}:${classId}`)?.read?.get(student.id)
    : undefined;

  return {
    record,
    unknown,
    dropUnknown,
    hold,
    release,
    clear,
    settle,
    reveal,
    take,
    outcomes,
    touched,
  };
}
