import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  createKeeper,
  keyOf,
  type KeeperState,
  type Stuck,
  type Value,
} from '../../src/teachers/home/keeper';
import { PortalAwayError, type SaveChange } from '../../src/teachers/server';
import { InventedServer, inventedStore, luck, placeOf } from './invented-server';

/*
 * A teacher types at random, in two classes, while the internet comes and goes, answers get lost, the
 * page is closed and opened again, the office changes the same grades and students leave the class.
 * Whatever happens, no grade may be in a place where it was not typed, none may disappear, nobody's
 * grade may be written over without having been seen, and only what the school has may have its tick.
 * `NOTAS_RODADAS` runs more of them than the few of every day.
 */
const RUNS = Number(process.env.NOTAS_RODADAS ?? 250);
const STEPS = 70;
const GROUPS = ['1', '2'];
const PARTS = ['11', '12'];
const STUDENTS = ['101', '102', '103', '104'];

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

async function run(seed: number) {
  const random = luck(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const server = new InventedServer();
  const store = inventedStore();
  /** Everything typed in each place, over what and when; and what the teacher, asked, let go. */
  const typed = new Map<string, { from: Value; value: Value; already: boolean; since: number }[]>();
  const left = new Map<string, Value[]>();
  let internet: 'ok' | 'down' | 'lost' | 'out' = 'ok';
  /** The requests get there in the order they went, and each answer when it can. */
  let line = Promise.resolve();
  const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

  /** A page of the portal, as `useGrades` has it. Closed, nothing of it runs any more. */
  const open = () => {
    let isClosed = false;
    let state!: KeeperState;
    const shown = new Map<string, Value>(server.values);
    const save: SaveChange = async (change) => {
      const how = internet;
      const alive = async <V>(value: V): Promise<V> =>
        isClosed ? new Promise<V>(() => undefined) : value;
      if (how === 'down') {
        await alive(await wait(50 + random() * 400));
        throw new TypeError('offline');
      }
      if (how === 'out') throw new PortalAwayError(401);
      const arrives = line.then(() => wait(120)).then(() => server.take(change));
      line = arrives.then(() => undefined);
      const answer = await arrives;
      await alive(await wait(random() * 1500));
      if (how === 'lost') throw new TypeError('the answer did not come');
      return answer;
    };
    const keeper = createKeeper({
      save,
      store,
      owner: 'helena',
      termOf: ({ part }) => Number(part) % 2,
      onState: (now) => {
        state = now;
        for (const place of now.saved.keys()) {
          expect(server.had(place, shown.get(place) ?? null), `seed ${seed}: ${place}`).toBe(true);
          expect(now.failed.has(place), `seed ${seed}: ${place}`).toBe(false);
        }
        for (const item of now.stuck) expect(now.failed.has(keyOf(item))).toBe(true);
      },
      onNow: ({ group, part, student }, now) => shown.set(placeOf(group, part, student), now),
      onRecoveries: () => undefined,
    });
    keeper.restore();
    for (const { group, part, student, to } of keeper.pending())
      shown.set(placeOf(group, part, student), to);
    const note = (place: string, from: Value, value: Value) => {
      const one = { from, value, already: server.at(place) === value, since: server.writes.length };
      typed.set(place, [...(typed.get(place) ?? []), one]);
    };
    const type = (place: string, to: Value) => {
      const [group, part, student] = place.split(' ') as [string, string, string];
      const from = shown.get(place) ?? null;
      if (from === to) return;
      note(place, from, to);
      shown.set(place, to);
      keeper.put({ group, part, student, from, to });
    };
    return {
      keeper,
      type,
      state: () => state,
      decide: (item: Stuck, isMine: boolean) => {
        const place = placeOf(item.group, item.part, item.student);
        if (isMine) note(place, item.now, item.to);
        else left.set(place, [...(left.get(place) ?? []), item.to]);
        keeper.decide(item, isMine);
      },
      close: () => {
        isClosed = true;
        keeper.stop();
      },
    };
  };
  let pages = [open()];
  const somewhere = () => placeOf(pick(GROUPS), pick(PARTS), pick(STUDENTS));
  const grade = (): Value => pick([null, 'NF', 0, 1, 2.5, 5, 6, 7.5, 8, 10]);

  for (let step = 0; step < STEPS; step += 1) {
    // Nobody presses two keys in the same instant.
    await vi.advanceTimersByTimeAsync(20);
    const act = random();
    const page = pick(pages);
    const { stuck } = page.state();
    if (act < 0.45) page.type(somewhere(), grade());
    else if (act < 0.55) {
      // Digit by digit: 1, and then 10.
      const place = somewhere();
      page.type(place, 1);
      await vi.advanceTimersByTimeAsync(random() * 1600);
      page.type(place, 10);
    } else if (act < 0.75) await vi.advanceTimersByTimeAsync(random() * 4000);
    else if (act < 0.83) internet = pick(['ok', 'ok', 'down', 'lost', 'out']);
    else if (act < 0.88) server.write(somewhere(), grade(), 'office');
    else if (act < 0.91) {
      page.close();
      pages = [...pages.filter((one) => one !== page), open()];
    } else if (act < 0.92 && pages.length < 2) pages.push(open());
    else if (act < 0.94) void page.keeper.flush(true);
    else if (act < 0.95) server.gone.add(pick(STUDENTS));
    else if (stuck.length) page.decide(pick(stuck), random() < 0.5);
  }
  internet = 'ok';
  const isQuiet = () =>
    pages.every(({ keeper, state }) => !keeper.pending().length && !state().stuck.length);
  for (let round = 0; !isQuiet(); round += 1) {
    if (round > 60) throw new Error(`seed ${seed}: it never ends`);
    await vi.advanceTimersByTimeAsync(60_000);
    // Of who left the class there is only leaving it as it is.
    for (const page of pages)
      for (const item of page.state().stuck)
        page.decide(item, typeof item.why !== 'string' && random() < 0.5);
  }

  const told = `seed ${seed}`;
  for (const { state } of pages) {
    expect(state(), told).toMatchObject({ kind: 'saved', waiting: 0, isKept: true, stuck: [] });
    expect(state().failed.size, told).toBe(0);
  }
  expect(store, told).toHaveLength(0);
  let saved = 0;
  for (const { place, by, before, after } of server.writes) {
    if (by !== 'self') continue;
    saved += 1;
    const what = `${told}: ${String(after)} over ${String(before)} in ${place}`;
    const here = typed.get(place) ?? [];
    // Never in a place where it was not typed, nor over one that was not on the page as it was typed.
    expect(
      here.map(({ value }) => value),
      what,
    ).toContain(after);
    expect(
      here.flatMap(({ from, value }) => [from, value]),
      what,
    ).toContain(before);
  }
  for (const [place, all] of typed) {
    // Whatever was typed last in a place got there, even if somebody changed it after; or the teacher
    // left the other one, having been asked; or it was not taken, and was the grade already there.
    const { value, already, since } = all.at(-1)!;
    const gotThere = server.writes
      .slice(since)
      .some((item) => item.place === place && item.after === value);
    const wasLeft = left.get(place)?.includes(value) ?? false;
    const wasThere = server.refused.get(place)?.includes(value) ?? false;
    expect(
      already || gotThere || wasLeft || wasThere,
      `${told}: ${String(value)} of ${place} is gone`,
    ).toBe(true);
  }
  return { typed: [...typed.values()].reduce((sum, list) => sum + list.length, 0), saved };
}

it(
  'never puts a grade where it was not typed, never loses one, and never writes over another unseen',
  async () => {
    const all = { typed: 0, saved: 0 };
    const first = Number(process.env.NOTAS_DESDE ?? 1);
    for (let seed = first; seed < first + RUNS; seed += 1) {
      const one = await run(seed);
      all.typed += one.typed;
      all.saved += one.saved;
    }
    if (process.env.NOTAS_RODADAS) console.info(JSON.stringify({ rodadas: RUNS, ...all }));
    expect(all.saved).toBeGreaterThan(RUNS * 5);
  },
  Math.max(60_000, RUNS * 200),
);
