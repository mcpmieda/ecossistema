// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  useLiveCouncilBridgeV1,
  type RecordedV1,
} from '../../src/features/gradebook/council/live/council-live-bridge-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type { CouncilLiveRoomV1 } from '../../shared/gradebook-contracts/council/council-live-v1';
import type { RelationalCouncilWorkspaceV3 } from '../../shared/gradebook-contracts/council/relational-council-v3';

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
    absences: null,
  },
  ballot: 'open',
  tally: {
    approve: 0,
    reject: 0,
    voted: 0,
    voters: 5,
    hand: { approve: 0, reject: 0 },
    tiebreak: null,
    revealed: false,
    ...tally,
  },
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
  ({ room, send }) as unknown as CouncilLiveV1;

let onVote: ReturnType<typeof vi.fn<(...args: unknown[]) => Promise<RecordedV1>>>;
function mount(props: Props) {
  return renderHook(
    ({ live, workspace }: Props) =>
      useLiveCouncilBridgeV1({
        live,
        workspace,
        student: null,
        queue: [],
        situation: '',
        votable: true,
        votes: { approve: 0, reject: 0 },
        onVote,
      }),
    { initialProps: props },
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
});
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
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 1, { year: 2025, classId: 3 });
  // It failed on its way (the PC's network): tried again by itself, until it is recorded.
  onVote.mockResolvedValue('done');
  await wait(3_000);
  expect(onVote).toHaveBeenCalledTimes(2);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 1, { year: 2025, classId: 3 });
  await wait(60_000);
  expect(onVote).toHaveBeenCalledTimes(2);
});

it('never tries a refused write again by itself, and records it once more on the next change', async () => {
  onVote.mockResolvedValue('refused');
  const hook = mount({ live: liveOf(shown(1, 3, 0)), workspace: null });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(1);
  await wait(120_000);
  expect(onVote).toHaveBeenCalledTimes(1);
  onVote.mockResolvedValue('done');
  hook.rerender({ live: liveOf(shown(2, 3, 0)), workspace: null });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(2);
});

it('waits for the meeting of the class on screen to open before recording its result', async () => {
  const hook = mount({ live: liveOf(shown(1, 0, 2)), workspace: workspaceOf('not-opened') });
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  // The class's meeting opens by itself while the room goes on.
  hook.rerender({ live: liveOf(shown(1, 0, 2)), workspace: workspaceOf('open') });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(onVote).toHaveBeenLastCalledWith(7, 0, 2, { year: 2025, classId: 3 });
});

it('stops trying a failed write again once the meeting ends', async () => {
  onVote.mockResolvedValue('retry');
  const workspace = workspaceOf('open');
  const hook = mount({ live: liveOf(shown(1, 2, 0)), workspace });
  await wait(300);
  expect(onVote).toHaveBeenCalledTimes(1);
  hook.rerender({ live: liveOf({ ...shown(2, 2, 0), phase: 'ended' }), workspace });
  await wait(120_000);
  expect(onVote).toHaveBeenCalledTimes(1);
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

it("sends the coordinator's taps to the room as a change, and records nothing of them", async () => {
  const room = roomOf(1, { hand: { approve: 1, reject: 0 } });
  const live = liveOf(room);
  const hook = mount({ live, workspace: workspaceOf('open') });
  act(() => hook.result.current.hand(7, 2, 0));
  expect(live.send).toHaveBeenLastCalledWith({
    operation: 'hand',
    classId: 3,
    studentId: 7,
    change: { approve: 1, reject: 0 },
  });
  // Nothing below zero, and nothing once the result is shown.
  act(() => hook.result.current.hand(7, -1, 0));
  expect(live.send).toHaveBeenCalledTimes(1);
  await wait(5_000);
  expect(onVote).not.toHaveBeenCalled();
  const after = liveOf(shown(2, 1, 0));
  hook.rerender({ live: after, workspace: workspaceOf('open') });
  act(() => hook.result.current.hand(7, 2, 0));
  expect(after.send).not.toHaveBeenCalled();
});
