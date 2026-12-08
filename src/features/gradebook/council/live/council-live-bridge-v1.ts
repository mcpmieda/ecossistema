import { useEffect, useRef } from 'react';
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

type VotesV1 = { readonly approve: number; readonly reject: number };

const atMostV1 = (value: number) => Math.min(99, Math.max(0, value));

type AtV1 = { readonly year: number; readonly classId: number };
/** What recording a count came to: recorded, to try again (it failed on its way) or refused (the
 * class's meeting not open, a student no longer there: trying again changes nothing). */
export type RecordedV1 = 'done' | 'retry' | 'refused';
/** A result to record, with the room's revision it came from. */
type PendingV1 = {
  readonly studentId: number;
  readonly at: AtV1;
  readonly votes: VotesV1;
  readonly revision: number;
};
/** A reading kept for the meeting: the request while it goes, what it read once it is in, and the
 * student's own data it was read for. */
type KeptV1<T> = { readonly promise: Promise<T>; read?: T; readonly data?: string };
type DetailV1 = Awaited<ReturnType<typeof readStudentDetailV1>>;
type RecordsV1 = ReadonlyMap<number, LiveRecordV1>;

/** A result waits this long before it is recorded: a director's tie-break right after it makes one
 * write. */
const RECORD_AFTER_MS_V1 = 300;
/** A write that failed on its way (the PC's network, the Centro's limit) is tried again 3 s after,
 * then a little later each time up to 30 s, while the meeting goes on and the class is on screen;
 * the screen shows the failure meanwhile. A student shown again later records what the room kept. */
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
  workspace,
  student,
  queue,
  situation,
  votable,
  votes,
  onVote,
}: Readonly<{
  live: CouncilLiveV1;
  workspace: RelationalCouncilWorkspaceV3 | null;
  student: RelationalCouncilStudentV3 | null;
  /** The class's students in the queue's order, for reading ahead. */
  queue: readonly RelationalCouncilStudentV3[];
  situation: string;
  /** The Conselho can decide on the student now by votes. */
  votable: boolean;
  /** The counts the Conselho has recorded for the student. */
  votes: VotesV1;
  onVote: (studentId: number, approve: number, reject: number, at?: AtV1) => Promise<RecordedV1>;
}>) {
  const latest = useRef({ live, votes, onVote, workspace, student, queue });
  latest.current = { live, votes, onVote, workspace, student, queue };
  const records = useRef(new Map<string, KeptV1<RecordsV1>>());
  const details = useRef(new Map<string, KeptV1<DetailV1>>());
  /** The counts last recorded of each student (year:class:student → "approve:reject"). */
  const written = useRef(new Map<string, string>());
  /** Students whose counts the room no longer records (a reason chosen), until votable again. */
  const held = useRef(new Set<string>());
  const pending = useRef(new Map<string, PendingV1>());
  const tries = useRef(new Map<string, number>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** The page went: nothing is tried again. */
  const left = useRef(false);
  const room = live.room;

  /** The class's Ficha, read once for the meeting; a reading that failed is tried again later. */
  const recordsOf = (year: number, classId: number) => {
    const key = `${year}:${classId}`;
    const kept = records.current.get(key);
    if (kept) return kept;
    const entry: KeptV1<RecordsV1> = {
      promise: readClassRecordsV1(year, classId, new AbortController().signal),
    };
    records.current.set(key, entry);
    void entry.promise.then((read) => {
      if (read.size) entry.read = read;
      else if (records.current.get(key) === entry) records.current.delete(key);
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

  /** A failed write is tried again only while the meeting goes on with its class on screen. */
  const stillHere = (at: AtV1) => {
    const { live: current, workspace: on } = latest.current;
    return (
      !left.current &&
      current.room?.phase === 'running' &&
      on?.context.year === at.year &&
      on.classGroup.id === at.classId
    );
  };
  const flush = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const due = [...pending.current];
    pending.current.clear();
    for (const [key, entry] of due) {
      if (tries.current.has(key) && !stillHere(entry.at)) {
        tries.current.delete(key);
        continue;
      }
      const count = `${entry.votes.approve}:${entry.votes.reject}`;
      void latest.current
        .onVote(entry.studentId, entry.votes.approve, entry.votes.reject, entry.at)
        .then((outcome) => {
          const tried = (tries.current.get(key) ?? 0) + 1;
          if (outcome !== 'retry' || tried >= RECORD_TRIES_V1) {
            tries.current.delete(key);
            // Refused: never tried again by itself. The room records it once more on its next
            // change (the class's meeting opening by itself, for one).
            if (outcome === 'refused' && written.current.get(key) === count)
              written.current.delete(key);
            return;
          }
          // Not recorded: tried again in a while, unless a newer count is waiting, the votes were
          // cleared meanwhile (it is no longer the count to record), or the meeting or the class
          // left the screen.
          if (pending.current.has(key) || held.current.has(key)) return;
          if (written.current.get(key) !== count || !stillHere(entry.at)) {
            tries.current.delete(key);
            return;
          }
          tries.current.set(key, tried);
          pending.current.set(key, entry);
          timer.current ??= setTimeout(flush, Math.min(30_000, RECORD_RETRY_MS_V1 * tried));
        });
    }
  };
  // Whatever waits is recorded when the page goes, and nothing is tried again after it.
  useEffect(
    () => () => {
      left.current = true;
      flush();
    },
    [],
  );

  // A result shown in the room is recorded; one the Conselho already has is not. Nothing is
  // recorded before the result is shown (a phone's vote, a clearing). The class on screen waits for
  // its meeting to be open (it opens by itself): a write before would be refused.
  const session = workspace
    ? `${workspace.context.year}:${workspace.classGroup.id}:${workspace.session.state}`
    : '';
  useEffect(() => {
    const card = room?.card;
    if (room?.phase !== 'running' || room.ballot !== 'open' || !card || !room.tally.revealed)
      return;
    const on = latest.current.workspace;
    if (
      on?.context.year === card.year &&
      on.classGroup.id === card.classId &&
      on.session.state !== 'open'
    )
      return;
    const { approve, reject } = room.tally;
    const key = `${card.year}:${card.classId}:${card.studentId}`;
    if (held.current.has(key) || written.current.get(key) === `${approve}:${reject}`) return;
    written.current.set(key, `${approve}:${reject}`);
    pending.current.set(key, {
      studentId: card.studentId,
      at: { year: card.year, classId: card.classId },
      votes: { approve, reject },
      revision: room.revision,
    });
    timer.current ??= setTimeout(flush, RECORD_AFTER_MS_V1);
  }, [room, session]);

  /** The coordinator's + and − on the student shown, for someone without a phone: sent to the room
   * as a change (two quick taps are two votes), until the result is shown. The Conselho records
   * the result, not the taps. */
  const hand = (studentId: number, approve: number, reject: number) => {
    const { live: current, workspace: on } = latest.current;
    const open = current.room;
    const card = open?.card;
    if (
      open?.phase !== 'running' ||
      !card ||
      on?.classGroup.id !== card.classId ||
      card.studentId !== studentId ||
      open.tally.revealed ||
      approve < 0 ||
      reject < 0
    )
      return;
    const { hand: byHand } = open.tally;
    const change = { approve: approve - byHand.approve, reject: reject - byHand.reject };
    void current.send({ operation: 'hand', classId: card.classId, studentId, change });
  };
  /** Stops recording a student's counts: a reason was chosen. */
  const hold = (at: AtV1, studentId: number) => {
    const key = `${at.year}:${at.classId}:${studentId}`;
    pending.current.delete(key);
    tries.current.delete(key);
    held.current.add(key);
  };
  /** The room forgets a student's votes, or a class's, before the Conselho does; true when the
   * Conselho may go on (no room, or the room did it). Nothing counted up to the room's answer is
   * recorded or tried again after it (the room broadcasts the clearing before it answers); a vote
   * that reached the room after it is. */
  const clear = async (at: AtV1, studentId?: number) => {
    const current = latest.current.live;
    const prefix = `${at.year}:${at.classId}:`;
    const inScope = (key: string) =>
      key.startsWith(prefix) && (studentId === undefined || key === `${prefix}${studentId}`);
    const forget = (upTo: number) => {
      for (const [key, entry] of pending.current)
        if (inScope(key) && entry.revision <= upTo) pending.current.delete(key);
      for (const key of [...tries.current.keys()])
        if (inScope(key) && !pending.current.has(key)) tries.current.delete(key);
      for (const key of [...written.current.keys()])
        if (inScope(key) && !pending.current.has(key)) written.current.delete(key);
    };
    forget(Number.POSITIVE_INFINITY);
    if (!current.room) return true;
    const card = current.room.card;
    const answer = await current.send({ operation: 'clear', classId: at.classId, studentId });
    if (!answer) return false;
    forget(answer.revision);
    const cardKey = card && `${card.year}:${card.classId}:${card.studentId}`;
    if (cardKey && inScope(cardKey) && !pending.current.has(cardKey))
      written.current.set(cardKey, '0:0');
    return true;
  };
  const reveal = () => void latest.current.live.send({ operation: 'reveal' });

  // While the meeting is on, the class on screen is read ahead: its Ficha and the trimesters of the
  // students it deliberates on, from the one on screen on, a few at a time. Only for this
  // screen: nothing of them goes to the room until each one is shown.
  const meeting = room?.phase === 'lobby' || room?.phase === 'running';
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
    const order = [...students.slice(from), ...students.slice(0, from)].filter(
      relationalCouncilVotableV3,
    );
    let stopped = false;
    const reader = async () => {
      for (let next = order.shift(); next && !stopped; next = order.shift())
        await detailOf(at, classId, next).promise;
    };
    for (let slot = 0; slot < READ_AHEAD_V1; slot++) void reader();
    return () => {
      stopped = true;
    };
    // A new reading of the class (a mark changed) reads again only what changed.
  }, [meeting, workspace]);

  const running = room?.phase === 'running';
  const classId = workspace?.classGroup.id;
  const year = workspace?.context.year;
  const key =
    running && student && classId && year
      ? `${year}:${classId}:${student.id}:${situation}:${votable}:${studentDataV1(student)}`
      : null;
  useEffect(() => {
    if (!key || !student || !workspace) return;
    let cancelled = false;
    const at = workspace.context.year;
    const studentKey = `${at}:${workspace.classGroup.id}:${student.id}`;
    if (votable) held.current.delete(studentKey);
    const classRecords = recordsOf(at, workspace.classGroup.id);
    const studentDetail = detailOf(at, workspace.classGroup.id, student);
    // The card goes at once with what is ready; the rest follows as it arrives.
    let record = classRecords.read?.get(student.id);
    let detail = studentDetail.read;
    let photo = screenPhotoV1(student.id);
    /** True once the room shows it. */
    const show = async () => {
      const { live: current, votes: counted } = latest.current;
      const shown = current.room?.card;
      // Another student starts from the Conselho's counts: they are what is recorded.
      if (shown?.studentId !== student.id || shown.classId !== workspace.classGroup.id)
        written.current.set(studentKey, `${counted.approve}:${counted.reject}`);
      const answer = await current.send({
        operation: 'show',
        card: liveCardV1({
          student,
          year: at,
          classId: workspace.classGroup.id,
          classLabel: workspace.classGroup.name,
          situation,
          record,
          photo,
          detail,
        }),
        votable,
        counted: { approve: atMostV1(counted.approve), reject: atMostV1(counted.reject) },
      });
      return answer !== null;
    };
    // A refused or lost show is sent again: the phones must not stay on the student before, nor
    // without what arrived after it.
    const showUntilSent = async () => {
      for (let attempt = 0; !cancelled && !(await show()) && attempt < 5; attempt++)
        await new Promise((resolve) => setTimeout(resolve, 2_000));
    };
    void (async () => {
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
      for (let attempt = 0; !photo && attempt < 10 && !cancelled; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        photo = cancelled ? null : screenPhotoV1(student.id);
        if (photo) await showUntilSent();
      }
    })();
    return () => {
      cancelled = true;
    };
    // The key holds all the effect reads of the student and class on screen.
  }, [key]);

  return { hand, hold, clear, reveal };
}
