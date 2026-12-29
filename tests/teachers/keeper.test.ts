import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createKeeper, type KeeperState, type Typed } from '../../src/teachers/home/keeper';
import type { Mark } from '../../src/teachers/school';
import { PortalAwayError, type SaveChange } from '../../src/teachers/server';
import type { MarkConflictV1 } from '../../shared/teachers/portal-v1';

const typed = (from: Mark, to: Mark, student = '1', group = '10'): Typed => ({
  group,
  part: '7',
  student,
  from,
  to,
});
/** What the school was asked to save: the class and, of each grade, over which one and which. */
const asked = (save: ReturnType<typeof vi.fn<SaveChange>>) =>
  save.mock.calls.map(([change]) => {
    if (change.operation !== 'marks') throw new Error(change.operation);
    return [change.id, ...change.marks.map(({ student, from, to }) => [student, from, to])];
  });

describe('the grades on their way to the school', () => {
  const kept = new Map<string, string>();
  const store = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
  const save = vi.fn<SaveChange>();
  const onConflict = vi.fn();
  const onRefused = vi.fn();
  let state: KeeperState;
  const open = () =>
    createKeeper({ save, store, onState: (now) => (state = now), onConflict, onRefused });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    kept.clear();
    save.mockResolvedValue({ state: 'saved' });
  });
  afterEach(() => vi.useRealTimers());

  it('sends a grade typed digit by digit once, over what the school had', async () => {
    const keeper = open();
    keeper.put(typed(null, 7));
    keeper.put(typed(7, 7.5));
    expect(state).toEqual({ kind: 'saving', waiting: 1 });
    await vi.runAllTimersAsync();
    expect(asked(save)).toEqual([['10', ['1', null, 7.5]]]);
    expect(state).toEqual({ kind: 'saved', waiting: 0 });
    expect(kept.size).toBe(0);
  });
  it('says nothing of a grade that went back to what it was', async () => {
    const keeper = open();
    keeper.put(typed(6, 8));
    keeper.put(typed(8, 6));
    await vi.runAllTimersAsync();
    expect(save).not.toHaveBeenCalled();
    expect(keeper.isEmpty()).toBe(true);
  });
  it('types over the grade that is on its way, and not over the one before it', async () => {
    let answer!: (value: { state: 'saved' }) => void;
    save.mockReturnValueOnce(new Promise((done) => (answer = done)));
    const keeper = open();
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(2000);
    keeper.put(typed(7, 9));
    answer({ state: 'saved' });
    await vi.runAllTimersAsync();
    expect(asked(save)).toEqual([
      ['10', ['1', null, 7]],
      ['10', ['1', 7, 9]],
    ]);
  });
  it('sends one class at a time', async () => {
    const keeper = open();
    keeper.put(typed(null, 7));
    keeper.put(typed(null, 5, '2', '20'));
    await vi.runAllTimersAsync();
    expect(asked(save).map(([group]) => group)).toEqual(['10', '20']);
  });
  it('keeps the grade while there is no internet, also through a reload, and sends it after', async () => {
    save.mockRejectedValueOnce(new TypeError('offline'));
    const first = open();
    first.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    expect(state).toEqual({ kind: 'away', waiting: 1 });
    first.stop();

    const second = open();
    expect(second.restore()).toEqual([typed(null, 7)]);
    await vi.runAllTimersAsync();
    expect(asked(save).at(-1)).toEqual(['10', ['1', null, 7]]);
    expect(state).toEqual({ kind: 'saved', waiting: 0 });
    expect(open().restore()).toEqual([]);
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
    expect(asked(save).at(-1)).toEqual(['10', ['1', 4, 9]]);
  });
  it('tells what somebody else typed, and what the school did not take', async () => {
    const conflict: MarkConflictV1 = { part: '7', student: '1', now: 6, by: null };
    save.mockResolvedValueOnce({ state: 'saved', conflicts: [conflict] });
    const keeper = open();
    keeper.put(typed(8, 9));
    await vi.runAllTimersAsync();
    expect(onConflict).toHaveBeenCalledWith('10', conflict);

    save.mockResolvedValueOnce({ state: 'refused', reason: 'closed' });
    keeper.put(typed(null, 9, '2'));
    await vi.runAllTimersAsync();
    expect(onRefused).toHaveBeenCalledWith([typed(null, 9, '2')], 'closed');
    expect(keeper.isEmpty()).toBe(true);
  });
  it('takes back only the grade the school does not take, and saves the others', async () => {
    const saved = new Set<string>();
    save.mockImplementation(async (change) => {
      if (change.operation !== 'marks') throw new Error(change.operation);
      const students = change.marks.map(({ student }) => student);
      if (students.includes('13')) return { state: 'refused', reason: 'not-yours' };
      for (const student of students) saved.add(student);
      return { state: 'saved' };
    });
    const keeper = open();
    for (let student = 1; student <= 30; student += 1) keeper.put(typed(null, 5, String(student)));
    await vi.runAllTimersAsync();
    expect(saved.size).toBe(29);
    expect(onRefused).toHaveBeenCalledTimes(1);
    expect(onRefused).toHaveBeenCalledWith([typed(null, 5, '13')], 'not-yours');
    expect(state).toEqual({ kind: 'saved', waiting: 0 });
  });
  it('takes all of them back at once when the trimester closed', async () => {
    save.mockResolvedValue({ state: 'refused', reason: 'closed' });
    const keeper = open();
    keeper.put(typed(null, 5, '1'));
    keeper.put(typed(null, 5, '2'));
    await vi.runAllTimersAsync();
    expect(save).toHaveBeenCalledTimes(1);
    expect(onRefused.mock.calls[0]![0]).toHaveLength(2);
  });
  it('waits for the teacher to come in again when the session is over, and loses nothing', async () => {
    save.mockRejectedValueOnce(new PortalAwayError(401));
    const keeper = open();
    keeper.put(typed(null, 7));
    await vi.advanceTimersByTimeAsync(1500);
    expect(state).toEqual({ kind: 'out', waiting: 1 });
    expect(open().restore()).toEqual([typed(null, 7)]);
  });
});
