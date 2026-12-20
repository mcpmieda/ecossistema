// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useLiveCouncilBridgeV1,
  type RecordedV1,
} from '../../src/features/gradebook/council/live/council-live-bridge-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type { CouncilLiveRoomV1 } from '../../shared/gradebook-contracts/council/council-live-v1';
import type {
  RelationalCouncilStudentV3,
  RelationalCouncilWorkspaceV3,
} from '../../shared/gradebook-contracts/council/relational-council-v3';

type Tally = Partial<CouncilLiveRoomV1['tally']>;
const roomOf = (
  revision: number,
  tally: Tally = {},
  phase: CouncilLiveRoomV1['phase'] = 'running',
): CouncilLiveRoomV1 => ({
  code: 'ABC234',
  revision,
  phase,
  year: 2025,
  participants: [],
  card: {
    studentId: 7,
    classId: 3,
    year: 2025,
    classLabel: '8B',
    name: 'ALUNO SINTETICO',
    number: 1,
    situation: 'EM CONSELHO',
    photo: null,
    components: [],
    presence: null,
  },
  ballot: 'open',
  tally: {
    approve: 0,
    reject: 0,
    voted: 0,
    voters: 5,
    unknown: [],
    tiebreak: null,
    revealed: false,
    ...tally,
  },
  cleared: null,
});
/** The result shown: `approve` to `reject`. */
const shown = (revision: number, approve: number, reject: number) =>
  roomOf(revision, { approve, reject, voted: approve + reject, revealed: true });
const workspaceOf = (
  state: RelationalCouncilWorkspaceV3['session']['state'],
): RelationalCouncilWorkspaceV3 => ({
  context: { year: 2025 },
  classGroup: { id: 3, label: '8B', name: '8º ANO B' },
  session: { state },
  summary: {
    total: 1,
    decided: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    absence: 0,
    forInformation: 0,
  },
  students: [],
});
type Props = { live: CouncilLiveV1; workspace: RelationalCouncilWorkspaceV3 | null };
type SendV1 = (command: { operation: string }) => Promise<CouncilLiveRoomV1 | null>;
const liveOf = (room: CouncilLiveRoomV1, send = vi.fn<SendV1>(async () => room)) =>
  ({ room, send, leads: true }) as unknown as CouncilLiveV1;

let onVote: ReturnType<typeof vi.fn<(...args: unknown[]) => Promise<RecordedV1>>>;
let onOpen: ReturnType<typeof vi.fn<(...args: unknown[]) => Promise<boolean>>>;
let onCleared: ReturnType<typeof vi.fn<(...args: unknown[]) => Promise<void>>>;
function mount(props: Props, strict = false) {
  return renderHook(
    ({ live, workspace }: Props) =>
      useLiveCouncilBridgeV1({
        live,
        schoolYear: null,
        classIds: [],
        workspace,
        student: null,
        queue: [],
        situation: '',
        votable: true,
        votes: { approve: 0, reject: 0 },
        onVote,
        onOpen,
        onCleared,
      }),
    { initialProps: props, ...(strict ? { wrapper: StrictMode } : {}) },
  );
}
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  // The Ficha and the trimesters read ahead: nothing there.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  );
  onVote = vi.fn(async () => 'done' as RecordedV1);
  onOpen = vi.fn(async () => true);
  onCleared = vi.fn(async () => undefined);
});
/** The room with another student of the class on its card. */
const onCard = (room: CouncilLiveRoomV1, studentId: number): CouncilLiveRoomV1 => ({
  ...room,
  card: { ...room.card!, studentId },
});
const AT = { year: 2025, classId: 3 };
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('records nothing before the result is shown, then the result once, and tries a failed write again', async () => {
  onVote.mockResolvedValue('retry');
  const workspace = workspaceOf('open');
  const hook = mount({ live: liveOf(roomOf(1, { approve: 1, voted: 1 })), workspace });
  hook.rerender({ live: liveOf(roomOf(2, { approve: 2, reject: 1, voted: 3 })), workspace });
  await wait(5_000);
  // The phones' votes are not the Conselho's until the coordinator shows them.
  expect(onVote).not.toHaveBeenCalled();
  hook.rerender({ live: liveOf(shown(3, 2, 1)), workspace });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 1, { year: 2025, classId: 3 }, 'ABC234');
  // It failed on its way (the PC's network): tried again by itself, until it is recorded.
  onVote.mockResolvedValue('done');
  await wait(3_000);
  expect(onVote).toHaveBeenCalledTimes(2);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 1, { year: 2025, classId: 3 }, 'ABC234');
  await wait(60_000);
  expect(onVote).toHaveBeenCalledTimes(2);
});

it('asks before the tab closes while a result shown is on its way to the Conselho', async () => {
  let recorded: (outcome: RecordedV1) => void = () => undefined;
  onVote.mockImplementation(() => new Promise<RecordedV1>((resolve) => (recorded = resolve)));
  const closing = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const hook = mount({ live: liveOf(roomOf(1)), workspace: null });
  expect(closing()).toBe(false);
  hook.rerender({ live: liveOf(shown(2, 4, 1)), workspace: null });
  await wait(10);
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(closing()).toBe(true);
  // Failed on its way: it waits to be tried again, and the tab still asks.
  await act(async () => recorded('retry'));
  expect(closing()).toBe(true);
  await wait(3_000);
  await act(async () => recorded('done'));
  expect(closing()).toBe(false);
});

it('opens the class once for a write refused, tries it once more, and then never again by itself', async () => {
  onVote.mockResolvedValue('refused');
  const hook = mount({ live: liveOf(shown(1, 3, 0)), workspace: null });
  await wait(300);
  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(onOpen).toHaveBeenLastCalledWith(AT);
  expect(onVote).toHaveBeenCalledTimes(2);
  await wait(120_000);
  expect(onVote).toHaveBeenCalledTimes(2);
  // The room's next view records it once more.
  onVote.mockResolvedValue('done');
  hook.rerender({ live: liveOf(shown(2, 3, 0)), workspace: null });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(3);
});

it('keeps every result shown while the class on screen opens, and records them all once it is open', async () => {
  const hook = mount({ live: liveOf(shown(1, 0, 2)), workspace: workspaceOf('not-opened') });
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  // The coordinator went on: another student shown too, the class still opening.
  hook.rerender({ live: liveOf(onCard(shown(2, 3, 1), 8)), workspace: workspaceOf('not-opened') });
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  // The class's meeting opens by itself while the room goes on.
  hook.rerender({ live: liveOf(onCard(shown(2, 3, 1), 8)), workspace: workspaceOf('open') });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(2);
  expect(onVote).toHaveBeenCalledWith(7, 0, 2, AT, 'ABC234');
  expect(onVote).toHaveBeenCalledWith(8, 3, 1, AT, 'ABC234');
});

it('keeps trying a failed write after another class is chosen and after the meeting ends', async () => {
  onVote.mockResolvedValue('retry');
  const hook = mount({ live: liveOf(shown(1, 2, 0)), workspace: workspaceOf('open') });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(1);
  // Another class on screen, then the meeting ended.
  const other = { ...workspaceOf('open'), classGroup: { id: 4, label: '8C', name: '8º ANO C' } };
  hook.rerender({ live: liveOf(shown(1, 2, 0)), workspace: other });
  await wait(3_000);
  expect(onVote).toHaveBeenCalledTimes(2);
  onVote.mockResolvedValue('done');
  // The meeting ended: what waits is sent at once.
  hook.rerender({ live: liveOf({ ...shown(2, 2, 0), phase: 'ended' }), workspace: other });
  await wait(10);
  expect(onVote).toHaveBeenCalledTimes(3);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 0, AT, 'ABC234');
  await wait(120_000);
  expect(onVote).toHaveBeenCalledTimes(3);
});

it('records the result again once a reason that did not land lets the student go', async () => {
  const workspace = workspaceOf('open');
  const hook = mount({ live: liveOf(roomOf(1)), workspace });
  act(() => hook.result.current.hold(AT, 7));
  hook.rerender({ live: liveOf(shown(2, 2, 0)), workspace });
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  act(() => hook.result.current.release(AT, 7));
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 0, AT, 'ABC234');
});

it('keeps the colour of each result shown in the room until its class is cleared', async () => {
  const workspace = workspaceOf('open');
  const hook = mount({ live: liveOf(shown(1, 2, 1)), workspace });
  expect(hook.result.current.outcomes.get('2025:3:7')).toBe('approved');
  // The next student: the result before keeps its colour; a tie not broken has none.
  hook.rerender({ live: liveOf(onCard(shown(2, 1, 1), 8)), workspace });
  expect([...hook.result.current.outcomes]).toEqual([
    ['2025:3:7', 'approved'],
    ['2025:3:8', 'none'],
  ]);
  await act(async () => {
    await hook.result.current.clear(AT);
  });
  expect(hook.result.current.outcomes.size).toBe(0);
});

it('records nothing of a class cleared while its result waits, even when the clearing is broadcast before the room answers', async () => {
  onVote.mockResolvedValue('retry');
  const workspace = workspaceOf('open');
  let hook!: ReturnType<typeof mount>;
  const cleared = roomOf(5);
  const send = vi.fn<SendV1>(async (command) => {
    if (command.operation !== 'clear') return null;
    // The room broadcasts the clearing to the line before it answers the request.
    hook.rerender({ live: liveOf(cleared, send), workspace });
    return cleared;
  });
  hook = mount({ live: liveOf(shown(4, 2, 1), send), workspace });
  await wait(300);
  // The result went once and failed on its way; it waits to be tried again.
  expect(onVote).toHaveBeenCalledTimes(1);
  let go = false;
  await act(async () => {
    go = await hook.result.current.clear({ year: 2025, classId: 3 });
  });
  expect(go).toBe(true);
  // Zerar turma: the class's meeting goes back to not started.
  hook.rerender({ live: liveOf(cleared, send), workspace: workspaceOf('not-opened') });
  await wait(120_000);
  expect(onVote).toHaveBeenCalledTimes(1);
});

it("sends the Centro's votes and their removal to the room, and records nothing of them", async () => {
  const room = roomOf(1, { approve: 1, voted: 1, unknown: [{ n: 1, choice: 'approve' }] });
  const live = liveOf(room);
  const hook = mount({ live, workspace: workspaceOf('open') });
  act(() => hook.result.current.unknown(7, 'reject'));
  expect(live.send).toHaveBeenLastCalledWith({
    operation: 'unknown',
    classId: 3,
    studentId: 7,
    choice: 'reject',
  });
  act(() => hook.result.current.dropUnknown(7, 'approve'));
  expect(live.send).toHaveBeenLastCalledWith({
    operation: 'unknown-drop',
    classId: 3,
    studentId: 7,
    choice: 'approve',
  });
  // Only for the student on screen.
  act(() => hook.result.current.unknown(8, 'approve'));
  expect(live.send).toHaveBeenCalledTimes(2);
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  // After the result too: a vote of the Centro can still break a tie.
  const after = liveOf(shown(2, 1, 1));
  hook.rerender({ live: after, workspace: workspaceOf('open') });
  act(() => hook.result.current.unknown(7, 'approve'));
  expect(after.send).toHaveBeenCalledTimes(1);
});

describe('what is cleared', () => {
  /** The room once a class, a student of it or (null) every class was cleared. */
  const after = (revision: number, classId: number | null, studentId: number | null) => ({
    ...roomOf(revision),
    cleared: { n: 1, classId, studentId },
  });

  it('lets go of what another screen cleared, and reads it again once the Conselho has it', async () => {
    onVote.mockResolvedValue('retry');
    const workspace = workspaceOf('open');
    const hook = mount({ live: liveOf(shown(3, 2, 1)), workspace });
    await wait(300);
    expect(onVote).toHaveBeenCalledTimes(1);
    expect(hook.result.current.outcomes.size).toBe(1);
    hook.rerender({ live: liveOf(after(4, null, null)), workspace });
    expect(hook.result.current.outcomes.size).toBe(0);
    expect(hook.result.current.touched.size).toBe(0);
    await wait(3_500);
    expect(onCleared).not.toHaveBeenCalled();
    await wait(1_000);
    expect(onCleared.mock.calls).toEqual([[null, true]]);
    // The write that was still being tried would bring the vote back.
    await wait(60_000);
    expect(onVote).toHaveBeenCalledTimes(1);
  });

  it('takes each clearing another screen makes, even one right after another', async () => {
    const workspace = workspaceOf('open');
    const hook = mount({ live: liveOf(roomOf(3)), workspace });
    await wait(10);
    const cleared = (revision: number, n: number, studentId: number) =>
      liveOf({ ...roomOf(revision), cleared: { n, classId: 3, studentId } });
    hook.rerender({ live: cleared(4, 1, 7), workspace });
    await wait(1_000);
    hook.rerender({ live: cleared(5, 2, 8), workspace });
    await wait(5_000);
    expect(onCleared.mock.calls).toEqual([
      [3, false],
      [3, false],
    ]);
  });

  it('says whether it was a class or one of its students, and nothing of a room just found', async () => {
    const workspace = workspaceOf('open');
    // Cleared before this screen saw the room: nothing kept is of before.
    const found = mount({ live: liveOf(after(4, 3, null)), workspace });
    await wait(10_000);
    expect(onCleared).not.toHaveBeenCalled();
    found.rerender({
      live: liveOf({ ...roomOf(5), cleared: { n: 2, classId: 3, studentId: 7 } }),
      workspace,
    });
    await wait(5_000);
    expect(onCleared.mock.calls).toEqual([[3, false]]);
  });

  it('does not take its own clearing for another screen’s', async () => {
    const send = vi.fn<SendV1>(async () => after(4, null, null));
    const workspace = workspaceOf('open');
    const hook = mount({ live: liveOf(shown(3, 2, 1), send), workspace });
    await wait(300);
    await act(async () => {
      expect(await hook.result.current.clear({ year: 2025 })).toBe(true);
      hook.rerender({ live: liveOf(after(4, null, null), send), workspace });
    });
    hook.result.current.settle({ year: 2025 });
    expect(send).toHaveBeenLastCalledWith({ operation: 'clear-all' });
    await wait(10_000);
    expect(onCleared).not.toHaveBeenCalled();
  });

  it('clears the votes of a meeting it did not know of, and nothing while the room does not answer', async () => {
    const send = vi.fn<SendV1>(async () => roomOf(5));
    const clearing = async (
      find: () => Promise<CouncilLiveRoomV1 | null | undefined>,
      classId?: number,
      classIds?: number[],
    ) => {
      const live = { room: null, send, find, leads: true } as unknown as CouncilLiveV1;
      const hook = mount({ live, workspace: null });
      let done: boolean | undefined;
      await act(async () => {
        done = await hook.result.current.clear({ year: 2025, classId, classIds });
      });
      return done;
    };
    expect(await clearing(async () => roomOf(4))).toBe(true);
    expect(send).toHaveBeenLastCalledWith({ operation: 'clear-all' });
    expect(await clearing(async () => undefined)).toBe(false);
    expect(await clearing(async () => null)).toBe(true);
    // A meeting of another year keeps its votes: only the cleared year's classes go, one by one.
    const other = { ...roomOf(4), card: { ...roomOf(4).card!, year: 2026 } };
    expect(await clearing(async () => other)).toBe(true);
    expect(send).toHaveBeenCalledTimes(1);
    expect(await clearing(async () => other, undefined, [3, 5])).toBe(true);
    expect(send.mock.calls.slice(1).map(([command]) => command)).toEqual([
      { operation: 'clear', classId: 3 },
      { operation: 'clear', classId: 5 },
    ]);
    // A class is of one year: its votes go whatever the meeting shows now.
    expect(await clearing(async () => other, 3)).toBe(true);
    expect(send).toHaveBeenLastCalledWith({ operation: 'clear', classId: 3, studentId: undefined });
  });
});

it('records a result shown also after React mounts the page twice (its development check)', async () => {
  const workspace = workspaceOf('open');
  const hook = mount({ live: liveOf(roomOf(1, { approve: 1, voted: 1 })), workspace }, true);
  hook.rerender({ live: liveOf(shown(2, 2, 1)), workspace });
  await wait(1_000);
  expect(onVote).toHaveBeenCalledWith(7, 2, 1, AT, 'ABC234');
});

it('never brings back the colour or records the result of a student held for a reason', async () => {
  const hook = mount({ live: liveOf(roomOf(1)), workspace: workspaceOf('open') });
  act(() => hook.result.current.hold(AT, 7));
  hook.rerender({ live: liveOf(shown(2, 2, 0)), workspace: workspaceOf('open') });
  hook.rerender({ live: liveOf(shown(3, 2, 0)), workspace: workspaceOf('open') });
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  expect(hook.result.current.outcomes.size).toBe(0);
});

it('opens the class itself for a result waiting on it, and sends it once the meeting ends', async () => {
  onVote.mockResolvedValueOnce('refused').mockResolvedValue('done');
  const workspace = workspaceOf('not-opened');
  const hook = mount({ live: liveOf(shown(1, 1, 2)), workspace });
  await wait(10);
  // The screen's own opening failed: the bridge asks again while the result waits.
  expect(onOpen).toHaveBeenCalledWith(AT);
  expect(onVote).not.toHaveBeenCalled();
  hook.rerender({ live: liveOf({ ...shown(2, 1, 2), phase: 'ended' }), workspace });
  await wait(10);
  // Refused (still not open), opened, and recorded.
  expect(onVote).toHaveBeenCalledTimes(2);
  expect(onVote).toHaveBeenLastCalledWith(7, 1, 2, AT, 'ABC234');
});

it('counts the votes the room has for a student, until its class is cleared', async () => {
  const hook = mount({
    live: liveOf(roomOf(1, { voted: 2, approve: 2 })),
    workspace: workspaceOf('open'),
  });
  expect([...hook.result.current.touched]).toEqual(['2025:3:7']);
  await act(async () => {
    await hook.result.current.clear(AT);
  });
  expect(hook.result.current.touched.size).toBe(0);
});

describe('the student on screen', () => {
  const student = {
    id: 9,
    name: 'ALUNA EXEMPLO',
    eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
    decision: { code: 1 },
    votes: { approve: 3, reject: 1 },
    components: [],
  } as unknown as RelationalCouncilStudentV3;
  type StudentProps = Props & { votes: { approve: number; reject: number }; situation?: string };
  const show = (send: ReturnType<typeof vi.fn<SendV1>>) =>
    send.mock.calls
      .map(([command]) => command as { operation: string; counted?: unknown })
      .filter((command) => command.operation === 'show');
  function mountStudent(props: StudentProps) {
    return renderHook(
      ({ live, workspace, votes, situation = 'Aprovado pelo Conselho' }: StudentProps) =>
        useLiveCouncilBridgeV1({
          live,
          schoolYear: null,
          classIds: [],
          workspace,
          student,
          queue: [student],
          situation,
          votable: true,
          votes,
          onVote,
          onOpen,
          onCleared,
        }),
      { initialProps: props },
    );
  }

  it('starts from nothing while a clearing of its class is on its way to the Conselho', async () => {
    const send = vi.fn<SendV1>(async () => roomOf(2));
    const live = liveOf(roomOf(1), send);
    const hook = mountStudent({ live, workspace: null, votes: { approve: 3, reject: 1 } });
    await act(async () => {
      await hook.result.current.clear(AT);
    });
    // The class shown after the clearing, before the Conselho answers it: still 3:1 there.
    hook.rerender({ live, workspace: workspaceOf('open'), votes: { approve: 3, reject: 1 } });
    await wait(10);
    expect(show(send).at(-1)?.counted).toEqual({ approve: 0, reject: 0 });
  });

  it('leaves the phones on the student another screen showed, and fills a room without one', async () => {
    const send = vi.fn<SendV1>(async () => onCard(roomOf(2), 9));
    const props = { workspace: workspaceOf('open'), votes: { approve: 0, reject: 0 } };
    const hook = mountStudent({ live: liveOf(onCard(roomOf(1), 9), send), ...props });
    await wait(10);
    const sent = show(send).length;
    // A second tab, or another coordinator, shows its own student: taking it back would switch the
    // phones between the two without end.
    hook.rerender({ live: liveOf(onCard(roomOf(3), 7), send), ...props });
    await wait(10_000);
    expect(show(send)).toHaveLength(sent);
    hook.rerender({ live: liveOf({ ...roomOf(4), card: null }, send), ...props });
    await wait(10);
    expect(show(send)).toHaveLength(sent + 1);
  });

  it('shows its student again when the person goes to the next one and straight back', async () => {
    const send = vi.fn<SendV1>(async () => onCard(roomOf(2), 9));
    const props = { workspace: workspaceOf('open'), votes: { approve: 0, reject: 0 } };
    const next = { ...student, id: 7 };
    const hook = renderHook(
      ({ live, shown }: { live: CouncilLiveV1; shown: typeof student }) =>
        useLiveCouncilBridgeV1({
          live,
          schoolYear: null,
          classIds: [],
          student: shown,
          queue: [student, next],
          situation: 'Aprovado pelo Conselho',
          votable: true,
          onVote,
          onOpen,
          onCleared,
          ...props,
        }),
      { initialProps: { live: liveOf(onCard(roomOf(1), 9), send), shown: student } },
    );
    await wait(10);
    // The next student: its request is still on its way when the room tells of it, and the person
    // is back on the first one already.
    let answer: (room: CouncilLiveRoomV1) => void = () => undefined;
    send.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    hook.rerender({ live: liveOf(onCard(roomOf(2), 9), send), shown: next });
    await wait(10);
    hook.rerender({ live: liveOf(onCard(roomOf(3), 7), send), shown: student });
    await wait(10);
    answer(onCard(roomOf(3), 7));
    await wait(10);
    const last = show(send).at(-1) as { card?: { studentId: number } } | undefined;
    expect(last?.card?.studentId).toBe(9);
  });

  it('does not take the phones back for a change of its student while another screen shows its own', async () => {
    const send = vi.fn<SendV1>(async () => onCard(roomOf(2), 9));
    const props = { workspace: workspaceOf('open'), votes: { approve: 0, reject: 0 } };
    const hook = mountStudent({ live: liveOf(onCard(roomOf(1), 9), send), ...props });
    await wait(10);
    const sent = show(send).length;
    // Another screen shows its own student, then a mark of this one arrives (its situation changes).
    hook.rerender({
      live: liveOf(onCard(roomOf(3), 7), send),
      ...props,
      situation: 'Em recuperação',
    });
    await wait(10_000);
    expect(show(send)).toHaveLength(sent);
  });

  it('sends its student again for a change that comes before the room answered it', async () => {
    let answer!: (room: CouncilLiveRoomV1) => void;
    const send = vi.fn<SendV1>(() => new Promise((done) => (answer = done)));
    const props = { workspace: workspaceOf('open'), votes: { approve: 0, reject: 0 } };
    // Chosen while the phones are on another screen's student; a mark of it arrives meanwhile.
    const hook = mountStudent({ live: liveOf(onCard(roomOf(1), 7), send), ...props });
    await wait(10);
    hook.rerender({
      live: liveOf(onCard(roomOf(1), 7), send),
      ...props,
      situation: 'Em recuperação',
    });
    await wait(10);
    await act(async () => answer(onCard(roomOf(2), 9)));
    const cards = send.mock.calls
      .map(([command]) => command as { operation: string; card?: { situation: string } })
      .filter((command) => command.operation === 'show');
    expect(cards.at(-1)?.card?.situation).toBe('Em recuperação');
  });

  it('sends nothing while the screen only follows the room, and its student once it leads', async () => {
    const send = vi.fn<SendV1>(async () => onCard(roomOf(2), 9));
    const props = { workspace: workspaceOf('open'), votes: { approve: 0, reject: 0 } };
    const following = (room: CouncilLiveRoomV1) =>
      ({ room, send, leads: false }) as unknown as CouncilLiveV1;
    // Opened during the meeting (another computer, a second tab): the phones stay where they are,
    // an empty room too.
    const hook = mountStudent({ live: following(onCard(roomOf(1), 7)), ...props });
    await wait(10_000);
    hook.rerender({ live: following({ ...roomOf(3), card: null }), ...props });
    await wait(10);
    expect(show(send)).toHaveLength(0);
    // A student chosen on it: its own goes to the phones.
    hook.rerender({ live: liveOf(onCard(roomOf(4), 7), send), ...props });
    await wait(10);
    expect(show(send)).toHaveLength(1);
  });

  it('sends the card again until the room has it, the PC offline for a while', async () => {
    let online = false;
    const send = vi.fn<SendV1>(async () => (online ? roomOf(5) : null));
    const live = liveOf(roomOf(1), send);
    mountStudent({ live, workspace: workspaceOf('open'), votes: { approve: 0, reject: 0 } });
    await wait(30_000);
    const tried = show(send).length;
    expect(tried).toBeGreaterThan(5);
    online = true;
    await wait(10_000);
    expect(show(send).length).toBeGreaterThan(tried);
    const sent = show(send).length;
    await wait(60_000);
    expect(show(send)).toHaveLength(sent);
  });
});

it('never brings back a result cleared after the page that was trying to record it was left', async () => {
  onVote.mockResolvedValue('retry');
  const before = mount({ live: liveOf(shown(2, 2, 1)), workspace: workspaceOf('open') });
  await wait(0);
  expect(onVote).toHaveBeenCalledTimes(1);
  // The Conselho's page left while the write fails; back on it, the student is cleared.
  before.unmount();
  const after = mount({ live: liveOf(roomOf(3)), workspace: workspaceOf('open') });
  await act(async () => {
    await after.result.current.clear({ year: 2025, classId: 3 }, 7);
  });
  onVote.mockResolvedValue('done');
  const tried = onVote.mock.calls.length;
  await wait(120_000);
  expect(onVote).toHaveBeenCalledTimes(tried);
  after.unmount();
});
