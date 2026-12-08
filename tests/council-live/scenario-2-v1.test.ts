// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { seal } from '../../server/auth/sealed';
import { SESSION_COOKIE } from '../../server/auth/session';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import {
  useLiveCouncilBridgeV1,
  type RecordedV1,
} from '../../src/features/gradebook/council/live/council-live-bridge-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type {
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import type {
  RelationalCouncilStudentV3,
  RelationalCouncilWorkspaceV3,
} from '../../shared/gradebook-contracts/council/relational-council-v3';
import { testEnv } from '../fixtures';

/*
 * "Limpar votação" of one student after the result is shown and before it is, then a new vote
 * from the phones and by hand, shown again: the Conselho (the `vote` write) gets the new counts
 * once. The real room (in memory, through the Centro's doors) and the real bridge of the screen.
 */

const ORIGIN = testEnv.OFFICIAL_ORIGIN;
const AT = { year: 2026, classId: 10 };
type VotesV1 = { approve: number; reject: number };

const studentOf = (votes: VotesV1 | null): RelationalCouncilStudentV3 => ({
  id: 1,
  name: 'ALUNO SINTETICO 1',
  eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
  decision: null,
  votes,
  components: [],
});
const workspaceOf = (student: RelationalCouncilStudentV3): RelationalCouncilWorkspaceV3 =>
  ({
    context: { year: AT.year },
    classGroup: { id: AT.classId, label: '6A', name: '6º ANO A' },
    session: { state: 'open' },
    summary: {
      total: 1,
      decided: 0,
      pending: 1,
      approved: 0,
      rejected: 0,
      absence: 0,
      forInformation: 0,
    },
    students: [student],
  }) as unknown as RelationalCouncilWorkspaceV3;

async function sitting() {
  const env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
  const session = `${SESSION_COOKIE}=${await seal(
    {
      oid: '00000000-0000-4000-8000-000000000001',
      name: 'Coordenação sintética',
      username: 'coordenacao@example.test',
      roles: ['ADMINISTRADOR'],
      exp: Math.floor(Date.now() / 1000) + 600,
    },
    testEnv.SESSION_SECRET,
    'admin-session',
  )}`;
  const call = async (path: string, body?: unknown, cookie = session) =>
    (await handleCouncilLiveRequestV1(
      new Request(`${ORIGIN}${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookie },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    ))!;
  const command = async (body: Record<string, unknown>) => {
    const response = await call('/api/gradebook/council-live', body);
    return response.ok ? ((await response.json()) as { room: CouncilLiveRoomV1 }).room : null;
  };
  const code = (await command({ operation: 'open', year: AT.year }))!.code;
  const phone = async (name: string) => {
    const joined = await call('/api/council-live/join', { code, name, role: 'teacher' }, '');
    const cookie = joined.headers.get('Set-Cookie')!.split(';')[0]!;
    return {
      vote: async (choice: 'approve' | 'reject') =>
        (
          await call(
            '/api/council-live/vote',
            { classId: AT.classId, studentId: 1, choice },
            cookie,
          )
        ).status,
      seat: async () =>
        (
          (await (await call('/api/council-live/seat', undefined, cookie)).json()) as {
            seat: CouncilLiveSeatV1;
          }
        ).seat,
    };
  };
  return { code, command, phone };
}

beforeEach(() => {
  // The Ficha and the trimesters read ahead: nothing there.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('clears a student after and before the result, votes again and records the new counts once', async () => {
  const live = await sitting();
  const ana = await live.phone('Ana Lima');
  const bia = await live.phone('Bia Rocha');
  await live.command({ operation: 'start', code: live.code });

  // The Conselho's own record of the student (the DB), written only through `onVote`.
  let recorded: VotesV1 | null = null;
  const onVote = vi.fn(async (_id: number, approve: number, reject: number) => {
    recorded = approve + reject ? { approve, reject } : null;
    return 'done' as RecordedV1;
  });
  // The screen's line to the room: every answer, and every broadcast, is the room on screen.
  let room = (await live.command({ operation: 'state', code: live.code }))!;
  const send = async (command: { operation: string }) => {
    const answer = await live.command({ ...command, code: live.code });
    if (answer) room = answer;
    return answer;
  };
  const props = () => {
    const student = studentOf(recorded);
    return {
      live: { room, send } as unknown as CouncilLiveV1,
      workspace: workspaceOf(student),
      student,
      // What the Conselho's reading of the student says (it changes once a result is recorded).
      situation: recorded ? 'Decidido' : 'Em conselho',
    };
  };
  const hook = renderHook(
    ({ live: line, workspace, student, situation }: ReturnType<typeof props>) =>
      useLiveCouncilBridgeV1({
        live: line,
        workspace,
        student,
        queue: [student],
        situation,
        votable: true,
        votes: student.votes ?? { approve: 0, reject: 0 },
        onVote,
        onOpen: async () => true,
      }),
    { initialProps: props() },
  );
  /** The room's latest broadcast reaches the screen, and the record its write. */
  const sync = async (ms = 50) => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      room = (await live.command({ operation: 'state', code: live.code }))!;
      hook.rerender(props());
    });
  };
  await sync();
  expect(room.card?.studentId).toBe(1);
  expect(room.ballot).toBe('open');

  const voteRound = async (a: 'approve' | 'reject', b: 'approve' | 'reject', hand: VotesV1) => {
    expect(await ana.vote(a)).toBe(200);
    expect(await bia.vote(b)).toBe(200);
    await sync();
    act(() => hook.result.current.hand(1, hand.approve, hand.reject));
    await sync();
  };
  const reveal = async () => {
    act(() => hook.result.current.reveal());
    // Shown, and long enough for the write (300 ms after it).
    await sync(100);
    await sync(500);
  };
  const clear = async () => {
    let go = false;
    await act(async () => {
      go = await hook.result.current.clear(AT, 1);
    });
    expect(go).toBe(true);
    // The page clears the Conselho's record of the student after the room did.
    recorded = null;
    await sync();
  };

  // 1. Two phones and one tap by hand, shown: recorded once.
  await voteRound('approve', 'reject', { approve: 1, reject: 0 });
  expect(onVote).not.toHaveBeenCalled();
  await reveal();
  expect(room.tally).toMatchObject({ approve: 2, reject: 1, revealed: true });
  expect(onVote).toHaveBeenCalledTimes(1);
  expect(onVote).toHaveBeenLastCalledWith(1, 2, 1, AT);
  expect(await ana.vote('reject')).toBe(409);

  // 2. Limpar votação after the result: the phones vote again, nothing recorded meanwhile.
  await clear();
  expect(room.tally).toMatchObject({ approve: 0, reject: 0, voted: 0, revealed: false });
  expect(room.tally.hand).toEqual({ approve: 0, reject: 0 });
  expect(await ana.seat()).toMatchObject({ ballot: 'open', mine: null, result: null });
  await voteRound('reject', 'reject', { approve: 1, reject: 0 });
  await sync(500);
  expect(room.tally).toMatchObject({ approve: 1, reject: 2, revealed: false });
  expect(onVote).toHaveBeenCalledTimes(1);

  // 3. Limpar votação before the result: nothing recorded, the vote open and empty.
  await clear();
  expect(room.tally).toMatchObject({ approve: 0, reject: 0, voted: 0, revealed: false });
  expect(await bia.seat()).toMatchObject({ ballot: 'open', mine: null, result: null });
  await sync(500);
  expect(onVote).toHaveBeenCalledTimes(1);

  // 4. The same counts as the first time, shown again: recorded once more, and only once.
  await voteRound('approve', 'approve', { approve: 0, reject: 1 });
  await reveal();
  expect(room.tally).toMatchObject({ approve: 2, reject: 1, revealed: true });
  expect(onVote).toHaveBeenCalledTimes(2);
  expect(onVote).toHaveBeenLastCalledWith(1, 2, 1, AT);
  expect(recorded).toEqual({ approve: 2, reject: 1 });
  expect(await ana.seat()).toMatchObject({ result: { approve: 2, reject: 1 } });
  await sync(1_000);
  expect(onVote).toHaveBeenCalledTimes(2);
});
