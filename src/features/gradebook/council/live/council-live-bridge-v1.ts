import { useEffect, useRef } from 'react';
import type {
  RelationalCouncilStudentV3,
  RelationalCouncilWorkspaceV3,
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
/** A count to record, with the room's revision it came from. */
type PendingV1 = {
  readonly studentId: number;
  readonly at: AtV1;
  readonly votes: VotesV1;
  readonly revision: number;
};
/** The counts of the room wait this long before they are recorded: a teacher changing their mind
 * twice, or many voting at once, make one write (the Centro limits writes per minute). */
const RECORD_AFTER_MS_V1 = 800;
/** A write that failed (the PC's network, the Centro's limit) is tried again 3 s after, then a
 * little later each time up to 30 s: about half an hour; the screen shows the failure meanwhile.
 * A student shown again later records what the room kept, whatever was missed. */
const RECORD_RETRY_MS_V1 = 3_000;
const RECORD_TRIES_V1 = 60;

/**
 * What ties the room to the Conselho on screen. The student shown goes to the phones (with the
 * number and attendance of the Ficha and the photo on the card), the vote open on it while the
 * Conselho can decide. The counts go to the Conselho's own `vote` as they change, for the card's
 * own class: the phones' votes added to what was counted by hand (someone without a phone) and
 * to the director's tie-break. Nothing is opened or closed by hand.
 */
export function useLiveCouncilBridgeV1({
  live,
  workspace,
  student,
  situation,
  votable,
  votes,
  onVote,
}: Readonly<{
  live: CouncilLiveV1;
  workspace: RelationalCouncilWorkspaceV3 | null;
  student: RelationalCouncilStudentV3 | null;
  situation: string;
  /** The Conselho can decide on the student now by votes. */
  votable: boolean;
  votes: VotesV1;
  /** Records a student's counts; true once the Conselho has them. */
  onVote: (studentId: number, approve: number, reject: number, at?: AtV1) => Promise<boolean>;
}>) {
  const latest = useRef({ live, votes, onVote, workspace });
  latest.current = { live, votes, onVote, workspace };
  const records = useRef(new Map<string, Promise<ReadonlyMap<number, LiveRecordV1>>>());
  const details = useRef(new Map<string, ReturnType<typeof readStudentDetailV1>>());
  /** The trimesters already read, so the card goes with them at once when shown again. */
  const detailsRead = useRef(new Map<string, Awaited<ReturnType<typeof readStudentDetailV1>>>());
  /** The counts last recorded of each student (year:class:student → "approve:reject"). */
  const written = useRef(new Map<string, string>());
  /** Students whose counts the room no longer records (a reason chosen), until votable again. */
  const held = useRef(new Set<string>());
  const pending = useRef(new Map<string, PendingV1>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const room = live.room;

  const tries = useRef(new Map<string, number>());
  const flush = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const due = [...pending.current];
    pending.current.clear();
    for (const [key, entry] of due)
      void latest.current
        .onVote(entry.studentId, entry.votes.approve, entry.votes.reject, entry.at)
        .then((done) => {
          const tried = (tries.current.get(key) ?? 0) + 1;
          if (done || tried >= RECORD_TRIES_V1) return tries.current.delete(key);
          // Not recorded: tried again in a while, unless a newer count is waiting or the votes were
          // cleared meanwhile (it is no longer the count to record).
          tries.current.set(key, tried);
          const latestCount = `${entry.votes.approve}:${entry.votes.reject}`;
          if (pending.current.has(key) || held.current.has(key)) return;
          if (written.current.get(key) !== latestCount) return;
          pending.current.set(key, entry);
          timer.current ??= setTimeout(flush, Math.min(30_000, RECORD_RETRY_MS_V1 * tried));
        });
  };
  // Whatever waits is recorded when the page goes.
  useEffect(() => flush, []);

  // A count that changed in the room (a phone's vote, the tie-break, a teacher removed) is
  // recorded; one the Conselho already has is not.
  useEffect(() => {
    const card = room?.card;
    if (room?.phase !== 'running' || room.ballot !== 'open' || !card) return;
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
  }, [room]);

  /** The coordinator's + and − on the student on screen: recorded at once and, while the room
   * shows the student, sent to it as a change (two quick taps are two votes). A − is not taken
   * from what the phones gave. */
  const hand = (studentId: number, approve: number, reject: number) => {
    const { live: current, votes: shown, onVote: record, workspace: on } = latest.current;
    const change = { approve: approve - shown.approve, reject: reject - shown.reject };
    const open = current.room;
    const inRoom = open?.phase === 'running' && on !== null;
    if (inRoom && open.card?.studentId === studentId && open.card.classId === on.classGroup.id) {
      const { hand: byHand } = open.tally;
      if (byHand.approve + change.approve < 0 || byHand.reject + change.reject < 0) return;
    }
    void record(studentId, approve, reject);
    if (!inRoom) return;
    const at = { year: on.context.year, classId: on.classGroup.id };
    written.current.set(`${at.year}:${at.classId}:${studentId}`, `${approve}:${reject}`);
    void current.send({ operation: 'hand', classId: at.classId, studentId, change });
  };
  /** Stops recording a student's counts: a reason was chosen. */
  const hold = (at: AtV1, studentId: number) => {
    const key = `${at.year}:${at.classId}:${studentId}`;
    pending.current.delete(key);
    held.current.add(key);
  };
  /** The room forgets a student's votes, or a class's, before the Conselho does; true when the
   * Conselho may go on (no room, or the room did it). */
  const clear = async (at: AtV1, studentId?: number) => {
    const current = latest.current.live;
    if (!current.room) return true;
    const card = current.room.card;
    const prefix = `${at.year}:${at.classId}:`;
    const inScope = (key: string) =>
      key.startsWith(prefix) && (studentId === undefined || key === `${prefix}${studentId}`);
    // Nothing counted before the clearing is recorded, or tried again, after it; a vote that
    // reached the room after it is.
    const forget = (before: number) => {
      for (const [key, entry] of pending.current)
        if (inScope(key) && entry.revision < before) pending.current.delete(key);
      for (const key of written.current.keys())
        if (inScope(key) && !pending.current.has(key)) written.current.delete(key);
    };
    forget(Number.POSITIVE_INFINITY);
    const room = await current.send({ operation: 'clear', classId: at.classId, studentId });
    if (!room) return false;
    forget(room.revision);
    const cardKey = card && `${card.year}:${card.classId}:${card.studentId}`;
    if (cardKey && inScope(cardKey) && !pending.current.has(cardKey))
      written.current.set(cardKey, '0:0');
    return true;
  };
  const reveal = () => void latest.current.live.send({ operation: 'reveal' });

  const running = room?.phase === 'running';
  const classId = workspace?.classGroup.id;
  const year = workspace?.context.year;
  const key =
    running && student && classId && year
      ? `${year}:${classId}:${student.id}:${situation}:${votable}`
      : null;
  useEffect(() => {
    if (!key || !student || !workspace) return;
    let cancelled = false;
    const at = workspace.context.year;
    const recordsKey = `${at}:${workspace.classGroup.id}`;
    let classRecords = records.current.get(recordsKey);
    // A read that failed (nothing back) is not kept: the next student or visit tries again.
    if (!classRecords) {
      classRecords = readClassRecordsV1(at, workspace.classGroup.id, new AbortController().signal);
      records.current.set(recordsKey, classRecords);
      void classRecords.then((read) => {
        if (!read.size) records.current.delete(recordsKey);
      });
    }
    const studentKey = `${at}:${workspace.classGroup.id}:${student.id}`;
    if (votable) held.current.delete(studentKey);
    // Each trimester in full, read once per student; the card goes without it until it arrives.
    let studentDetail = details.current.get(studentKey);
    if (!studentDetail) {
      studentDetail = readStudentDetailV1(at, workspace.classGroup.id, student.id);
      details.current.set(studentKey, studentDetail);
      void studentDetail.then((read) => {
        if (read.size) detailsRead.current.set(studentKey, read);
        else details.current.delete(studentKey);
      });
    }
    let detail = detailsRead.current.get(studentKey);
    let photo = screenPhotoV1(student.id);
    /** True once the room shows it. */
    const show = async () => {
      const record = (await classRecords).get(student.id);
      if (cancelled) return true;
      const { live: current, votes: counted } = latest.current;
      const shown = current.room?.card;
      // Another student starts from the Conselho's counts: they are what is recorded.
      if (shown?.studentId !== student.id || shown.classId !== workspace.classGroup.id)
        written.current.set(studentKey, `${counted.approve}:${counted.reject}`);
      const room = await current.send({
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
      return room !== null;
    };
    // A refused or lost show is sent again: the phones must not stay on the student before, nor
    // without the trimesters or the photo.
    const showUntilSent = async () => {
      for (let attempt = 0; !(await show()) && attempt < 5 && !cancelled; attempt++)
        await new Promise((resolve) => setTimeout(resolve, 2_000));
    };
    void (async () => {
      await showUntilSent();
      // The trimesters and the photo arrive after the card: the phones get each once it is there.
      void studentDetail.then((read) => {
        if (cancelled || !read.size || detail === read) return;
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
