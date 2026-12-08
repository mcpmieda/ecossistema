// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useLiveCouncilBridgeV1 } from '../../src/features/gradebook/council/live/council-live-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type { CouncilLiveRoomV1 } from '../../shared/gradebook-contracts/council/council-live-v1';

const roomOf = (approve: number, reject: number, revision: number): CouncilLiveRoomV1 => ({
  code: 'ABC234',
  revision,
  phase: 'running',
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
    approve,
    reject,
    voted: approve + reject,
    voters: 5,
    hand: { approve: 0, reject: 0 },
    tiebreak: null,
    revealed: false,
  },
});
const liveOf = (room: CouncilLiveRoomV1) =>
  ({ room, send: vi.fn(async () => room) }) as unknown as CouncilLiveV1;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('records the counts of the room once they settle, and tries again a write that failed', async () => {
  const onVote = vi.fn(async () => false);
  const hook = renderHook(
    ({ live }) =>
      useLiveCouncilBridgeV1({
        live,
        workspace: null,
        student: null,
        situation: '',
        votable: true,
        votes: { approve: 0, reject: 0 },
        onVote,
      }),
    { initialProps: { live: liveOf(roomOf(1, 0, 1)) } },
  );
  // Two quick changes make one write, of the last count.
  hook.rerender({ live: liveOf(roomOf(2, 1, 2)) });
  await act(async () => vi.advanceTimersByTimeAsync(800));
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 1, { year: 2025, classId: 3 });
  // It failed (the PC's network): tried again by itself, until it is recorded.
  onVote.mockResolvedValue(true);
  await act(async () => vi.advanceTimersByTimeAsync(3_000));
  expect(onVote).toHaveBeenCalledTimes(2);
  expect(onVote).toHaveBeenLastCalledWith(7, 2, 1, { year: 2025, classId: 3 });
  await act(async () => vi.advanceTimersByTimeAsync(10_000));
  expect(onVote).toHaveBeenCalledTimes(2);
});
