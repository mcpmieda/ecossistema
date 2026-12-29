import type { MarkConflictV1, PortalRefusalV1 } from '../../../shared/teachers/portal-v1';
import type { Mark } from '../school';
import { PortalAwayError, type SaveChange } from '../server';

/** A grade typed and not saved yet: over which one, and what it becomes. */
export type Typed = { group: string; part: string; student: string; from: Mark; to: Mark };
export type KeeperState = {
  /** Everything saved, on its way, waiting for the internet to come back or, with the session over or
   * the portal closed, for the teacher to come in again. */
  kind: 'saved' | 'saving' | 'away' | 'out';
  /** The grades that only this page has. */
  waiting: number;
};

/** A pause in the typing sends what was typed; without one, it goes every few seconds. */
const PAUSE_MS = 1200;
const AT_MOST_MS = 8000;
/** Ever longer waits while the school does not answer. */
const RETRY_MS = [3000, 8000, 20_000, 45_000];
/** What the school takes in one request. */
const BATCH = 400;
/** What one grade alone may be refused for. */
const OF_ONE = new Set<PortalRefusalV1>(['not-yours', 'over-maximum']);
const keyOf = ({ group, part, student }: Pick<Typed, 'group' | 'part' | 'student'>) =>
  `${group} ${part} ${student}`;

/**
 * Sends the grades as they are typed, a class at a time and one request after the other. Nothing is
 * forgotten before the school says it has it: without internet the grades wait, also through a reload
 * of the page (`store`, which the browser drops with the tab).
 */
export function createKeeper({
  save,
  store,
  onState,
  onConflict,
  onRefused,
}: {
  save: SaveChange;
  store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  onState: (state: KeeperState) => void;
  /** Somebody else changed the grade meanwhile: it is what they say. */
  onConflict: (group: string, conflict: MarkConflictV1) => void;
  /** None of these was taken: they are again what they were. */
  onRefused: (typed: readonly Typed[], reason: PortalRefusalV1) => void;
}) {
  const waiting = new Map<string, Typed>();
  let sending = new Map<string, Typed>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let since = 0;
  let failures = 0;
  let isOut = false;
  /** How many go at once: the one the school does not take is looked for by halves, and the others
   * go in. */
  let size = BATCH;

  const all = () => [...new Map([...sending, ...waiting]).values()];
  const tell = () => {
    const typed = all();
    if (typed.length) store.setItem(STORED, JSON.stringify(typed));
    else store.removeItem(STORED);
    let kind: KeeperState['kind'] = typed.length ? 'saving' : 'saved';
    if (failures) kind = isOut ? 'out' : 'away';
    onState({ kind, waiting: typed.length });
  };
  const plan = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => void flush(), ms);
  };
  const putBack = () => {
    for (const [key, sent] of sending)
      waiting.set(key, { ...sent, to: (waiting.get(key) ?? sent).to });
    sending = new Map();
  };

  async function flush(leaving = false): Promise<void> {
    clearTimeout(timer);
    if (!waiting.size || sending.size) return;
    const [{ group }] = waiting.values() as unknown as [Typed];
    sending = new Map([...waiting].filter(([, typed]) => typed.group === group).slice(0, size));
    for (const key of sending.keys()) waiting.delete(key);
    since = 0;
    tell();
    const typed = [...sending.values()];
    try {
      const answer = await save(
        {
          operation: 'marks',
          id: group,
          marks: typed.map(({ part, student, from, to }) => ({ part, student, from, to })),
        },
        { leaving },
      );
      failures = 0;
      if (answer.state === 'refused' && typed.length > 1 && OF_ONE.has(answer.reason)) {
        size = Math.ceil(typed.length / 2);
        putBack();
      } else {
        size = BATCH;
        sending = new Map();
        if (answer.state === 'refused') onRefused(typed, answer.reason);
        else
          for (const conflict of answer.conflicts ?? []) {
            const later = waiting.get(keyOf({ group, ...conflict }));
            if (later) later.from = conflict.now;
            else onConflict(group, conflict);
          }
      }
    } catch (cause) {
      putBack();
      failures += 1;
      isOut = cause instanceof PortalAwayError && [401, 403].includes(cause.status);
    }
    tell();
    if (waiting.size) plan(failures ? RETRY_MS[Math.min(failures, RETRY_MS.length) - 1]! : 0);
  }

  return {
    /** A grade was typed over another. */
    put(typed: Typed) {
      const key = keyOf(typed);
      // Over what the school has or, with the last one on its way, over that one.
      const [later, sent] = [waiting.get(key), sending.get(key)];
      let { from } = typed;
      if (later) from = later.from;
      else if (sent) from = sent.to;
      // Back to what the school has: nothing to say.
      if (from === typed.to) waiting.delete(key);
      else waiting.set(key, { ...typed, from });
      since ||= Date.now();
      tell();
      if (waiting.size && !failures)
        plan(Math.max(0, Math.min(PAUSE_MS, since + AT_MOST_MS - Date.now())));
    },
    /** What a reload of the page found still waiting. */
    restore(): Typed[] {
      let typed: Typed[] = [];
      try {
        typed = JSON.parse(store.getItem(STORED) ?? '[]') as Typed[];
      } catch {
        store.removeItem(STORED);
      }
      for (const item of typed) waiting.set(keyOf(item), item);
      if (typed.length) {
        tell();
        plan(0);
      }
      return typed;
    },
    /** Now, without waiting for the pause: the page is closing, or the internet came back. */
    flush: (leaving = false) => {
      failures = 0;
      return flush(leaving);
    },
    isEmpty: () => waiting.size + sending.size === 0,
    stop: () => clearTimeout(timer),
  };
}
export type Keeper = ReturnType<typeof createKeeper>;
const STORED = 'portal-do-professor.notas';
