import type {
  MarkConflictV1,
  PortalRefusalV1,
  RecoveryMarkV1,
  RecoveryStudentV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
} from '../../../shared/teachers/portal-v1';
import type { TermIdV1 } from '../../../shared/teachers/panel-v1';
import type { Mark } from '../school';
import { PortalAwayError, type SaveChange } from '../server';

/** A grade or, of a final recovery, that the student missed it. */
export type Value = Mark | 'NC';
/** Whose grade it is, and of what: the class's subject, the student and the assessment or, for a final
 * recovery, the trimester it stands for (`recoveryPart`). */
export type Place = { group: string; part: string; student: string };
/** A grade typed and not saved yet: over which one, and what it becomes. */
export type Typed = Place & {
  from: Value;
  to: Value;
  /** When it was typed. */
  at: number;
  /** What was sent of it and had no answer: the school may have any of these. */
  tried?: readonly Value[];
};
/** A grade typed that did not go in: what the school has, and who typed that or why it is so. It waits
 * for the teacher to say which one stays. */
export type Stuck = Typed & { now: Value; why: PortalRefusalV1 | MarkConflictV1['by'] };
export type KeeperState = {
  /** Everything saved; on its way; waiting for the internet to come back or, with the session over or
   * the portal closed, for the teacher to come in again; or with something for the teacher to decide. */
  kind: 'saved' | 'saving' | 'away' | 'out' | 'stuck';
  /** The grades that only this device has. */
  waiting: number;
  /** Whether they stay on it with the page closed. */
  isKept: boolean;
  stuck: readonly Stuck[];
  /** By its place (`keyOf`): when the school said it has a grade typed here, and the ones it could not be
   * told of or did not take, for as long as that lasts. */
  saved: ReadonlyMap<string, number>;
  failed: ReadonlySet<string>;
};

export const recoveryPart = (term: TermIdV1) => `rec${term}`;
export const recoveryName = (term: number) => `Recuperação do ${term}º trimestre`;
/** The trimester of a final recovery; null for the grade of an assessment. */
export const recoveryTerm = (part: string) =>
  part.startsWith('rec') ? (Number(part.at(-1)) as TermIdV1) : null;

/** A pause in the typing sends what was typed; without one, it goes every few seconds. */
const PAUSE_MS = 1200;
const AT_MOST_MS = 8000;
/** Ever longer waits while the school does not answer. */
const RETRY_MS = [3000, 8000, 20_000, 45_000];
/** What the school takes in one request. */
const BATCH = 150;
/** What one grade alone may be refused for. */
const OF_ONE = new Set<PortalRefusalV1>(['not-yours', 'over-maximum', 'no-recovery']);
/** The same one each time, for who shows them to know that there is still nothing. */
const NONE: readonly Stuck[] = [];
export const keyOf = ({ group, part, student }: Place) => `${group} ${part} ${student}`;

const changeOf = (typed: readonly Typed[]): TeachersPortalChangeV1 => {
  const { group: id, part: first } = typed[0]!;
  if (recoveryTerm(first) === null)
    return {
      operation: 'marks',
      id,
      marks: typed.map(({ part, student, from, to }) => ({
        part,
        student,
        from: from as Mark,
        to: to as Mark,
      })),
    };
  return {
    operation: 'recoveries',
    id,
    marks: typed.map(({ part, student, from, to }) => ({
      student,
      term: recoveryTerm(part)!,
      from: from as RecoveryMarkV1,
      to: to as RecoveryMarkV1,
    })),
  };
};
const conflictsOf = ({
  conflicts = [],
  recoveries,
}: Extract<TeachersPortalAnswerV1, { state: 'saved' }>): readonly MarkConflictV1<Value>[] =>
  recoveries?.conflicts.map((conflict) => ({ ...conflict, part: `rec${conflict.part}` })) ??
  conflicts;
type Stop = Pick<Stuck, 'now' | 'why'>;
/** What the school did not take of the ones sent, by their places: what is there, and why. */
const stopsOf = (
  answer: TeachersPortalAnswerV1,
  sent: readonly (readonly [key: string, item: Typed])[],
): ReadonlyMap<string, Stop> => {
  if (answer.state === 'refused')
    return new Map(sent.map(([key, { from }]) => [key, { now: from, why: answer.reason }]));
  const { group } = sent[0]![1];
  return new Map(
    conflictsOf(answer).map(({ part, student, now, by }) => [
      keyOf({ group, part, student }),
      { now, why: by },
    ]),
  );
};

/**
 * Sends the grades as they are typed, a class at a time and one request after the other. A grade is
 * never let go before the school says it has it: each one stays on this device by itself (`store`),
 * through a page that closes, a session that ends or days without internet. One that did not go in,
 * because somebody else had changed it or the school refused it, is never dropped either: the teacher
 * decides (`stuck`).
 */
export function createKeeper({
  save,
  store,
  owner,
  termOf,
  onState,
  onNow,
  onRecoveries,
}: {
  save: SaveChange;
  /** Null where the browser keeps nothing. */
  store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'> | null;
  /** Whose grades these are: another teacher on the same device has none of them. */
  owner: string;
  /** The trimester of an assessment; none for one that is not there any more. */
  termOf: (place: Place) => number | undefined;
  onState: (state: KeeperState) => void;
  /** The grade the page is to have in a place: one that was typed there did not go in, or the teacher
   * said which one stays. */
  onNow: (place: Place, now: Value) => void;
  /** How the year ends for who recovers in a class, after what was saved. */
  onRecoveries: (group: string, students: readonly RecoveryStudentV1[]) => void;
}) {
  const waiting = new Map<string, Typed>();
  const stuck = new Map<string, Stuck>();
  const saved = new Map<string, number>();
  let sending = new Map<string, Typed>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let since = 0;
  let failures = 0;
  let isOut = false;
  let isKept = store !== null;
  /** How many go at once: the one the school does not take is looked for by halves, and the others
   * go in. */
  let size = BATCH;
  const prefix = `portal-do-professor ${owner} `;

  /** One that is on its way may or may not get there: whatever was typed since goes over either. */
  const pending = (key: string): Typed | undefined => {
    const [sent, later] = [sending.get(key), waiting.get(key)];
    if (!sent) return later;
    const { to, at } = later ?? sent;
    return { ...sent, to, at, tried: [...new Set([...(sent.tried ?? []), sent.to])] };
  };
  /** When each one was last typed in this page: a newer one, of another page of the same teacher, is
   * not touched. */
  const times = new Map<string, number>();
  const keep = (key: string) => {
    const item = pending(key) ?? stuck.get(key);
    const name = prefix + key;
    try {
      const there = JSON.parse(store?.getItem(name) ?? 'null') as Typed | null;
      if (there && there.at > times.get(key)!) return;
      if (item) store?.setItem(name, JSON.stringify(item));
      else store?.removeItem(name);
    } catch {
      // No room on the device: the grade is still on the page, and on its way.
      isKept = false;
    }
  };
  const tell = () => {
    const here = [...waiting.keys(), ...sending.keys()];
    const many = new Set(here).size;
    let kind: KeeperState['kind'] = stuck.size ? 'stuck' : 'saved';
    if (many) kind = 'saving';
    if (many && failures) kind = isOut ? 'out' : 'away';
    onState({
      kind,
      waiting: many,
      isKept,
      stuck: stuck.size ? [...stuck.values()] : NONE,
      saved: new Map(saved),
      failed: new Set([...stuck.keys(), ...(failures ? here : [])]),
    });
  };
  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  const plan = (ms: number) => {
    stop();
    timer = setTimeout(() => void flush(), ms);
  };
  /** There is always a next time while a grade waits. */
  const schedule = (pause: number) => {
    if (sending.size) return;
    if (!waiting.size) {
      failures = 0;
      stop();
    } else if (!failures) plan(pause);
    else if (timer === undefined) plan(RETRY_MS[Math.min(failures, RETRY_MS.length) - 1]!);
  };

  /** One the school did not take, now that it has `now` there: it goes again by itself or waits for the
   * teacher, who is told what is there (true). */
  const stopOne = (key: string, item: Typed, { now, why }: Stop): boolean => {
    waiting.delete(key);
    const isRefused = typeof why === 'string';
    const isSame = now === item.to;
    if (isRefused && isSame) return false;
    // What stopped it is this very typing, which got there without an answer; or it is the grade that
    // was typed since. It goes again, over that one.
    const isOwn = !isRefused && why?.as !== 'office' && why?.as !== 'teacher';
    if (isSame || (isOwn && item.tried?.includes(now))) {
      waiting.set(key, { ...item, from: now, tried: undefined });
      return false;
    }
    stuck.set(key, { ...item, now, why });
    return true;
  };
  /** What the school answered of the ones that were sent. */
  const settle = (answer: TeachersPortalAnswerV1) => {
    const sent = [...sending].map(([key, item]) => {
      const { to, at } = waiting.get(key) ?? item;
      return [key, { ...item, to, at }] as const;
    });
    if (answer.state === 'refused' && sent.length > 1 && OF_ONE.has(answer.reason)) {
      size = Math.ceil(sent.length / 2);
      sending = new Map();
      for (const [key, item] of sent) waiting.set(key, item);
      return;
    }
    const stops = stopsOf(answer, sent);
    size = BATCH;
    sending = new Map();
    const stopped = sent.flatMap(([key, item]) => {
      const stop = stops.get(key);
      return stop && stopOne(key, item, stop) ? [{ ...item, now: stop.now }] : [];
    });
    for (const [key] of sent) {
      keep(key);
      // With another grade typed there since, the answer is not of the one on the page.
      if (answer.state === 'saved' && !stuck.has(key) && !waiting.has(key))
        saved.set(key, Date.now());
    }
    for (const { now, ...place } of stopped) onNow(place, now);
    if (answer.state === 'saved' && answer.recoveries)
      onRecoveries(sent[0]![1].group, answer.recoveries.students);
  };

  /** What goes together: the grades of one trimester of a class, which the school takes or, closed,
   * refuses whole. */
  const batchOf = (place: Place) =>
    `${place.group} ${recoveryTerm(place.part) === null ? termOf(place) : 'rec'}`;
  /** The next to go, from the one that was typed first. */
  const nextOf = (list: ReadonlyMap<string, Typed>) => {
    const [first] = [...list.values()].map(batchOf);
    return new Map([...list].filter(([, typed]) => batchOf(typed) === first).slice(0, size));
  };

  async function send(leaving: boolean): Promise<void> {
    stop();
    if (!waiting.size) return;
    sending = nextOf(waiting);
    for (const key of sending.keys()) {
      waiting.delete(key);
      keep(key);
    }
    since = 0;
    tell();
    try {
      const answer = await save(changeOf([...sending.values()]), { leaving });
      failures = 0;
      settle(answer);
    } catch (cause) {
      const back = [...sending.keys()].map((key) => [key, pending(key)!] as const);
      sending = new Map();
      for (const [key, item] of back) waiting.set(key, item);
      failures += 1;
      isOut = cause instanceof PortalAwayError && [401, 403].includes(cause.status);
    }
    tell();
  }
  let flight: Promise<void> | null = null;
  /** One request at a time. */
  const flush = (leaving = false): Promise<void> =>
    (flight ??= send(leaving).finally(() => {
      flight = null;
      schedule(0);
    }));

  /** With a request on its way, the page may be gone before the next one: what was typed since goes beside
   * it. If the page stays, it goes again as if it had not (`tried`). */
  const sendBeside = () => {
    let left = new Map([...waiting].filter(([key]) => !sending.has(key)));
    while (left.size) {
      const batch = nextOf(left);
      for (const [key, item] of batch) {
        left.delete(key);
        waiting.set(key, { ...item, tried: [...new Set([...(item.tried ?? []), item.to])] });
        keep(key);
      }
      void save(changeOf([...batch.values()]), { leaving: true }).catch(() => undefined);
    }
  };

  /** A grade was typed over another. */
  const put = ({ group, part, student, from, to }: Place & Pick<Typed, 'from' | 'to'>) => {
    const typed: Typed = { group, part, student, from, to, at: Date.now() };
    const key = keyOf(typed);
    times.set(key, typed.at);
    saved.delete(key);
    const held = stuck.get(key);
    if (held && typeof held.why !== 'string' && held.now !== to) {
      // Over somebody else's grade it does not go by itself: it waits with the question.
      stuck.set(key, { ...held, to, at: typed.at });
      keep(key);
      return tell();
    }
    const [later, sent] = [waiting.get(key), sending.get(key)];
    // Over what the school has or, with the last one on its way, over that one. Back to the one that
    // was there, it goes all the same: the school may have another by now.
    let next = typed;
    if (later) next = { ...later, to, at: typed.at };
    else if (sent) next = { ...typed, from: sent.to };
    waiting.set(key, next);
    stuck.delete(key);
    keep(key);
    since ||= Date.now();
    schedule(Math.max(0, Math.min(PAUSE_MS, since + AT_MOST_MS - Date.now())));
    tell();
  };

  /** Whether the page may close: the school has everything, and what is still to be decided is on this
   * device. */
  const isSafe = () => waiting.size + sending.size === 0 && (isKept || !stuck.size);

  return {
    put,
    /** The teacher said which one stays: theirs, over the one they were told of, or that one. */
    decide(place: Place, isMine: boolean) {
      const key = keyOf(place);
      const { now, to } = stuck.get(key) ?? {};
      if (now === undefined || to === undefined) return;
      stuck.delete(key);
      onNow(place, isMine ? to : now);
      if (isMine) return put({ ...place, from: now, to });
      keep(key);
      tell();
    },
    /** What this device still had of this teacher, from before the page opened. */
    restore() {
      const names = Array.from({ length: store?.length ?? 0 }, (_, index) => store!.key(index)!);
      for (const name of names.filter((one) => one.startsWith(prefix))) {
        const item = JSON.parse(store!.getItem(name)!) as Typed | Stuck;
        times.set(keyOf(item), item.at);
        if ('now' in item) stuck.set(keyOf(item), item);
        else waiting.set(keyOf(item), item);
      }
      tell();
      schedule(0);
    },
    /** What did not go in, still to be decided. */
    stuck: () => [...stuck.values()],
    /** What the school, read again, has where a grade did not go in: with that very one there, nothing is
     * left to decide. */
    found(place: Place, now: Value) {
      const key = keyOf(place);
      const held = stuck.get(key);
      if (!held || held.now === now) return;
      if (held.to === now) stuck.delete(key);
      else stuck.set(key, { ...held, now, why: typeof held.why === 'string' ? held.why : null });
      keep(key);
      tell();
    },
    /** The grades that only this device has, each as it was typed last. */
    pending: () => [...new Set([...sending.keys(), ...waiting.keys()])].map((key) => pending(key)!),
    /** Now, without waiting for the pause: the page is closing, or the internet came back. */
    flush: (leaving = false) => {
      failures = 0;
      if (leaving && flight) sendBeside();
      return flush(leaving);
    },
    /** All that waits, one request after the other; whether everything went. */
    async finish(): Promise<boolean> {
      failures = 0;
      while (waiting.size + sending.size && !failures) await flush();
      return isSafe();
    },
    isSafe,
    isKept: () => isKept,
    stop,
  };
}
