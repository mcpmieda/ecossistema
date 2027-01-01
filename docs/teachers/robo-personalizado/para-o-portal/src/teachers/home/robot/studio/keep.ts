import { deviceStore, keepIn } from '../../device';
import type { KeptLook } from '../wardrobe/look';

/*
 * Keeps each choice as it is touched, without a request for each touch. It is written on the device at
 * once; the server gets the last one when the teacher stops for a moment, or leaves. What did not get
 * there waits on the device, and goes the next time the portal is opened on it.
 */

export type KeepOptions = {
  /** Takes it to the server, in a request that goes on without the page (`keepalive`). `at` is when it
   * was chosen: the server does not put an older one over a newer. */
  send: (look: KeptLook, at: number) => Promise<unknown>;
  /** Whose it is, so that on a device of many nobody sends the robot of another. */
  who: string;
  store?: Storage | null;
};
type Unsent = { look: KeptLook; at: number };

/** How long it waits for another touch, and the most it waits while they go on. */
const QUIET = 900;
const MOST = 5000;
/** How long until it is tried again, each time a little more. */
const AGAIN = [2000, 5000, 15_000, 30_000];
const nameOf = (who: string) => `portal-do-professor-robo-por-enviar:${who}`;

function unsent(who: string, store: Storage | null): Unsent | null {
  try {
    const found = JSON.parse(store?.getItem(nameOf(who)) ?? 'null') as Unsent | null;
    return found?.look && Number.isFinite(found.at) ? found : null;
  } catch {
    return null;
  }
}

export function keeper({ send, who, store = deviceStore() }: KeepOptions) {
  const left = unsent(who, store);
  let next: Unsent | null = null;
  /** When the first one that waits was chosen. */
  let from = 0;
  let sending = 0;
  let failed = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waiting: (() => void)[] = [];

  const plan = (time: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => void go(), time);
  };
  async function go(isLeaving = false) {
    clearTimeout(timer);
    // One at a time; whoever leaves does not wait for its turn.
    if (!next || (sending && !isLeaving)) return;
    const mine = next;
    sending += 1;
    let isKept = true;
    try {
      await send(mine.look, mine.at);
    } catch {
      isKept = false;
    }
    sending -= 1;
    if (next !== mine) {
      if (next && !sending) plan(isKept ? QUIET : AGAIN[0]!);
      return;
    }
    if (!isKept) {
      plan(AGAIN[Math.min(failed, AGAIN.length - 1)]!);
      failed += 1;
      return;
    }
    failed = 0;
    next = null;
    if (unsent(who, store)?.at === mine.at) store?.removeItem(nameOf(who));
    const all = waiting;
    waiting = [];
    for (const done of all) done();
  }
  const hides = () => {
    if (document.hidden) void go(true);
  };
  const leaves = () => void go(true);
  const back = () => void go();
  document.addEventListener('visibilitychange', hides);
  addEventListener('pagehide', leaves);
  addEventListener('online', back);

  function put(one: Unsent) {
    if (!next) from = performance.now();
    next = one;
    keepIn(store, nameOf(who), JSON.stringify(one));
    if (!failed) plan(Math.max(0, Math.min(QUIET, from + MOST - performance.now())));
  }
  if (left) put(left);

  return {
    /** What was chosen on this device and had not got to the server: newer than what the server has. */
    left: left?.look ?? null,
    /** Ends when the server has it, or one chosen after it. */
    keep(look: KeptLook) {
      put({ look, at: Math.max(Date.now(), (next?.at ?? 0) + 1) });
      return new Promise<void>((done) => waiting.push(done));
    },
    /** Another teacher comes: what is left goes now, and nothing more is listened to. */
    end() {
      document.removeEventListener('visibilitychange', hides);
      removeEventListener('pagehide', leaves);
      removeEventListener('online', back);
      return go(true);
    },
  };
}
export type Keeper = ReturnType<typeof keeper>;
