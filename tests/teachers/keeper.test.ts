import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createKeeper, type KeeperState, type Value } from '../../src/teachers/home/keeper';
import { PortalAwayError, type SaveChange } from '../../src/teachers/server';
import type { MarkConflictV1, TeachersPortalAnswerV1 } from '../../shared/teachers/portal-v1';
import { inventedStore } from './invented-server';

const place = (student = '1', group = '10') => ({ group, part: '7', student });
const typed = (from: Value, to: Value, student?: string, group?: string) => ({
  ...place(student, group),
  from,
  to,
});
const conflict = (now: number, as: 'self' | 'office' = 'office', student = '1') => ({
  part: '7',
  student,
  now,
  by: { name: 'Alguém', as, at: '2027-03-10T12:00:00Z' },
});
const saved = (...conflicts: MarkConflictV1[]): TeachersPortalAnswerV1 => ({
  state: 'saved',
  ...(conflicts.length && { conflicts }),
});

describe('the grades on their way to the school', () => {
  let store = inventedStore();
  const save = vi.fn<SaveChange>();
  const onNow = vi.fn();
  let state: KeeperState;
  const open = (kept: Storage | null = store) => {
    const keeper = createKeeper({
      save,
      store: kept,
      owner: 'helena',
      termOf: ({ part }) => (part === '8' ? 2 : 1),
      onNow,
      onState: (now) => (state = now),
      onRecoveries: () => undefined,
    });
    keeper.restore();
    return keeper;
  };
  /** What the school was asked to save: the class and, of each grade, over which one and which. */
  const asked = () =>
    save.mock.calls.map(([change]) => {
      if (change.operation !== 'marks') throw new Error(change.operation);
      return [change.id, ...change.marks.map(({ student, from, to }) => [student, from, to])];
    });
  const SAVED = { kind: 'saved', waiting: 0, isKept: true, stuck: [] };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetAllMocks();
    store = inventedStore();
    save.mockResolvedValue(saved());
  });
  afterEach(() => vi.useRealTimers());

  it('sends each trimester apart, so that a closed one takes none of the other with it', async () => {
    const keeper = open();
    save.mockImplementation(async (change) =>
      change.operation === 'marks' && change.marks.some(({ part }) => part === '8')
        ? { state: 'refused', reason: 'closed' }
        : saved(),
    );
    keeper.put({ ...typed(null, 5), part: '8' });
    keeper.put(typed(null, 7));
    keeper.put(typed(null, 6, '2'));
    await vi.runAllTimersAsync();
    expect(asked()).toEqual([
      ['10', ['1', null, 5]],
      ['10', ['1', null, 7], ['2', null, 6]],
    ]);
    expect(state.stuck).toMatchObject([{ part: '8', to: 5, why: 'closed' }]);
  });
  it('sends what was typed after a request that has no answer yet, as the page closes', async () => {
    const keeper = open();
    let answer!: (now: TeachersPortalAnswerV1) => void;
    save.mockReturnValueOnce(new Promise((done) => (answer = done)));
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    keeper.put(typed(null, 6, '2'));
    void keeper.flush(true);
    expect(asked()).toEqual([
      ['10', ['1', null, 7]],
      ['10', ['2', null, 6]],
    ]);
    expect(save).toHaveBeenLastCalledWith(expect.anything(), { leaving: true });
    // The page stayed, and a digit more came: over the one that got there without a word.
    keeper.put(typed(6, 6.5, '2'));
    answer(saved());
    save.mockResolvedValueOnce(saved(conflict(6, 'self', '2')));
    await vi.runAllTimersAsync();
    expect(asked().slice(2)).toEqual([
      ['10', ['2', null, 6.5]],
      ['10', ['2', 6, 6.5]],
    ]);
    expect(state).toMatchObject(SAVED);
  });
  it('sends a grade typed digit by digit once, over what the school had', async () => {
    const keeper = open();
    keeper.put(typed(null, 7));
    keeper.put(typed(7, 7.5));
    expect(state).toMatchObject({ ...SAVED, kind: 'saving', waiting: 1 });
    expect(store).toHaveLength(1);
    await vi.runAllTimersAsync();
    expect(asked()).toEqual([['10', ['1', null, 7.5]]]);
    expect(state).toMatchObject(SAVED);
    expect(store).toHaveLength(0);
  });
  it('has a tick for what the school has, and a cross for what it was not told of or did not take', async () => {
    const [ANA, BIA] = ['10 7 1', '10 7 2'];
    const keeper = open();
    const signs = () => ({ saved: [...state.saved.keys()], failed: [...state.failed] });
    save.mockRejectedValueOnce(new TypeError('offline'));
    keeper.put(typed(null, 7));
    keeper.put(typed(null, 5, '2'));
    expect(signs()).toEqual({ saved: [], failed: [] });
    await vi.advanceTimersByTimeAsync(1500);
    expect(signs()).toEqual({ saved: [], failed: [ANA, BIA] });
    save.mockResolvedValueOnce(saved(conflict(9, 'office', '2')));
    await vi.runAllTimersAsync();
    expect(signs()).toEqual({ saved: [ANA], failed: [BIA] });
    // Typed again, the tick was of another grade.
    keeper.put(typed(7, 8));
    keeper.decide(place('2'), false);
    expect(signs()).toEqual({ saved: [], failed: [] });
    await vi.runAllTimersAsync();
    expect(signs()).toEqual({ saved: [ANA], failed: [] });
  });
  it('has no tick for a grade the school has while another is typed in its place', async () => {
    let answer!: (value: TeachersPortalAnswerV1) => void;
    save.mockReturnValueOnce(new Promise((done) => (answer = done)));
    const keeper = open();
    keeper.put(typed(null, 1));
    await vi.advanceTimersByTimeAsync(2000);
    keeper.put(typed(1, 10));
    answer(saved());
    save.mockReturnValueOnce(new Promise((done) => (answer = done)));
    await vi.runAllTimersAsync();
    expect(asked()).toHaveLength(2);
    expect(state.saved.size).toBe(0);
    answer(saved());
    await vi.runAllTimersAsync();
    expect(state.saved.size).toBe(1);
  });
  it('asks the school also of a grade that went back to what it was: it may have another by now', async () => {
    const keeper = open();
    keeper.put(typed(6, 8));
    keeper.put(typed(8, 6));
    save.mockResolvedValueOnce(saved(conflict(9)));
    await vi.runAllTimersAsync();
    expect(asked()).toEqual([['10', ['1', 6, 6]]]);
    expect(state.stuck).toMatchObject([{ now: 9, to: 6 }]);
  });
  it('types over the grade that is on its way, and not over the one before it', async () => {
    let answer!: (value: TeachersPortalAnswerV1) => void;
    save.mockReturnValueOnce(new Promise((done) => (answer = done)));
    const keeper = open();
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(2000);
    keeper.put(typed(7, 9));
    answer(saved());
    await vi.runAllTimersAsync();
    expect(asked()).toEqual([
      ['10', ['1', null, 7]],
      ['10', ['1', 7, 9]],
    ]);
  });
  it('sends one class at a time', async () => {
    const keeper = open();
    keeper.put(typed(null, 7));
    keeper.put(typed(null, 5, '2', '20'));
    await vi.runAllTimersAsync();
    expect(asked().map(([group]) => group)).toEqual(['10', '20']);
  });
  it('keeps the grade while there is no internet, also through a reload, and sends it after', async () => {
    save.mockRejectedValueOnce(new TypeError('offline'));
    const first = open();
    first.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    expect(state).toMatchObject({ ...SAVED, kind: 'away', waiting: 1 });
    first.stop();

    const second = open();
    expect(second.pending()).toMatchObject([typed(null, 7)]);
    await vi.runAllTimersAsync();
    expect(asked().at(-1)).toEqual(['10', ['1', null, 7]]);
    expect(state).toMatchObject(SAVED);
    expect(open().pending()).toEqual([]);
  });
  it('still sends the grade typed while the one before it failed, over what the school has', async () => {
    let fail!: (cause: Error) => void;
    save.mockReturnValueOnce(new Promise((_, refuse) => (fail = refuse)));
    const keeper = open();
    keeper.put(typed(4, 7));
    await vi.advanceTimersByTimeAsync(2000);
    keeper.put(typed(7, 9));
    fail(new TypeError('offline'));
    await vi.runAllTimersAsync();
    expect(asked().at(-1)).toEqual(['10', ['1', 4, 9]]);
  });
  it('knows its own grade again when it got there and only the answer was lost', async () => {
    save.mockRejectedValueOnce(new TypeError('the answer did not come'));
    const keeper = open();
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    keeper.put(typed(7, 9));
    save.mockResolvedValueOnce(saved(conflict(7, 'self')));
    await vi.runAllTimersAsync();
    expect(asked().slice(1)).toEqual([
      ['10', ['1', null, 9]],
      ['10', ['1', 7, 9]],
    ]);
    expect(state).toMatchObject(SAVED);
  });

  describe('a grade that did not go in', () => {
    const stop = async () => {
      const keeper = open();
      keeper.put(typed(8, 9));
      save.mockResolvedValueOnce(saved(conflict(6)));
      await vi.runAllTimersAsync();
      save.mockClear();
      return keeper;
    };

    it('is never dropped: the page has the other one, and the teacher is asked', async () => {
      await stop();
      expect(onNow).toHaveBeenLastCalledWith(expect.objectContaining(place()), 6);
      expect(state).toMatchObject({
        kind: 'stuck',
        stuck: [{ now: 6, to: 9, why: { as: 'office' } }],
      });
      // Also with the page closed and open again.
      expect(open().stuck()).toMatchObject([{ now: 6, to: 9 }]);
    });
    it('goes over the other one only when the teacher says so', async () => {
      const keeper = await stop();
      keeper.decide(place(), true);
      await vi.runAllTimersAsync();
      expect(asked()).toEqual([['10', ['1', 6, 9]]]);
      expect(onNow).toHaveBeenLastCalledWith(place(), 9);
      expect(state).toMatchObject(SAVED);
    });
    it('goes away when the teacher stays with the other one', async () => {
      const keeper = await stop();
      keeper.decide(place(), false);
      await vi.runAllTimersAsync();
      expect(save).not.toHaveBeenCalled();
      expect(onNow).toHaveBeenLastCalledWith(place(), 6);
      expect(state).toMatchObject(SAVED);
      expect(store).toHaveLength(0);
    });
    it('waits with the question when it is typed again before the answer', async () => {
      const keeper = await stop();
      keeper.put(typed(6, 7));
      await vi.runAllTimersAsync();
      expect(save).not.toHaveBeenCalled();
      expect(state.stuck).toMatchObject([{ now: 6, to: 7 }]);
    });
    it('is nothing to decide when the school, read again, has it', async () => {
      const keeper = await stop();
      keeper.found(place(), 5);
      expect(state.stuck).toMatchObject([{ now: 5, to: 9, why: null }]);
      keeper.found(place(), 9);
      expect(state).toMatchObject(SAVED);
    });
  });

  it('holds only the grade the school does not take, and saves the others', async () => {
    const kept = new Set<string>();
    save.mockImplementation(async (change) => {
      if (change.operation !== 'marks') throw new Error(change.operation);
      const students = change.marks.map(({ student }) => student);
      if (students.includes('13')) return { state: 'refused', reason: 'not-yours' };
      for (const student of students) kept.add(student);
      return saved();
    });
    const keeper = open();
    for (let student = 1; student <= 30; student += 1) keeper.put(typed(null, 5, String(student)));
    await vi.runAllTimersAsync();
    expect(kept.size).toBe(29);
    expect(state).toMatchObject({ waiting: 0, stuck: [{ student: '13', why: 'not-yours' }] });
  });
  it('holds all of them at once when the trimester closed', async () => {
    save.mockResolvedValue({ state: 'refused', reason: 'closed' });
    const keeper = open();
    keeper.put(typed(null, 5, '1'));
    keeper.put(typed(null, 5, '2'));
    await vi.runAllTimersAsync();
    expect(save).toHaveBeenCalledTimes(1);
    expect(state.stuck).toHaveLength(2);
  });
  it('waits for the teacher to come in again when the session is over, and loses nothing', async () => {
    save.mockRejectedValueOnce(new PortalAwayError(401));
    const keeper = open();
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    expect(state).toMatchObject({ ...SAVED, kind: 'out', waiting: 1 });
    expect(open().pending()).toMatchObject([typed(null, 7)]);
  });
  it('says when the browser keeps nothing, and then is not safe to close', async () => {
    save.mockRejectedValueOnce(new TypeError('offline'));
    const keeper = open(null);
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    expect(state).toMatchObject({ ...SAVED, kind: 'away', waiting: 1, isKept: false });
    expect(keeper.isSafe()).toBe(false);
    await vi.runAllTimersAsync();
    expect(keeper.isSafe()).toBe(true);
  });
  it('sends all that waits before the teacher signs out, and says when it could not', async () => {
    const keeper = open();
    keeper.put(typed(null, 7));
    keeper.put(typed(null, 5, '2', '20'));
    expect(await keeper.finish()).toBe(true);
    expect(asked()).toHaveLength(2);
    keeper.put(typed(7, 8));
    save.mockRejectedValueOnce(new TypeError('offline'));
    expect(await keeper.finish()).toBe(false);
  });
});
