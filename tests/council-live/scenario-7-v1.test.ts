// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import type {
  CouncilComponentV3,
  CouncilGradeV3,
} from '../../src/features/gradebook/council/council-marks-v3';
import {
  useLiveCouncilBridgeV1,
  type RecordedV1,
} from '../../src/features/gradebook/council/live/council-live-bridge-v1';
import { readClassRecordsV1 } from '../../src/features/gradebook/council/live/council-live-client-v1';
import type { CouncilLiveV1 } from '../../src/features/gradebook/council/live/use-council-live-v1';
import type {
  CouncilLiveCardV1,
  CouncilLiveRoomV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import type {
  RelationalCouncilStudentV3,
  RelationalCouncilWorkspaceV3,
} from '../../shared/gradebook-contracts/council/relational-council-v3';
import { adminSessionCookieV1, testEnv } from '../fixtures';

/*
 * A grade changed in the middle of the meeting: the workspace's live refresh brings the student
 * on screen with other marks; its trimesters are read again and its card goes to the room again,
 * with the new marks. The class's trimesters are read ahead at most 3 at a time, and nothing of
 * another student ever goes to the room. The real room (in memory, through the Centro's doors),
 * the real bridge of the screen and the real card; only the readings are held by the test.
 */

const ORIGIN = testEnv.OFFICIAL_ORIGIN;
const AT = { year: 2026, classId: 10 };
const IDS = [1, 2, 3, 4, 5, 6, 7, 8];

type DetailMap = ReadonlyMap<number, unknown>;
const reads = vi.hoisted(() => ({
  inFlight: [] as { studentId: number; resolve: (value: DetailMap) => void }[],
  most: 0,
  calls: [] as number[],
}));
vi.mock(
  '../../src/features/gradebook/council/live/council-live-client-v1',
  async (original: () => Promise<Record<string, unknown>>) => ({
    ...(await original()),
    readClassRecordsV1: vi.fn(
      async () =>
        new Map(
          [1, 2, 3, 4, 5, 6, 7, 8].map((id) => [
            id,
            { number: id, presence: null, attendance: null },
          ]),
        ),
    ),
    readStudentDetailV1: vi.fn(
      (_year: number, _classId: number, studentId: number) =>
        new Promise<DetailMap>((resolve) => {
          reads.calls.push(studentId);
          const entry = {
            studentId,
            resolve: (value: DetailMap) => {
              reads.inFlight.splice(reads.inFlight.indexOf(entry), 1);
              resolve(value);
            },
          };
          reads.inFlight.push(entry);
          reads.most = Math.max(reads.most, reads.inFlight.length);
        }),
    ),
    screenPhotoV1: () => null,
  }),
);

const grade = (valueMilli: number, level: CouncilGradeV3['level'] = 'at-or-above') =>
  ({ valueMilli, state: 'complete', level }) as CouncilGradeV3;
const none = {
  valueMilli: null,
  state: 'not-applicable',
  level: 'not-classified',
} as CouncilGradeV3;
/** MATEMÁTICA with the first trimester at `first` and the year at `annual`. */
const componentOf = (first: number, annual: number): CouncilComponentV3 => ({
  offerId: 11,
  subject: 'MATEMÁTICA',
  terms: [grade(first, first < 18_000 ? 'below' : 'at-or-above'), grade(20_000), grade(21_000)],
  termRecoveries: [none, none, none],
  annual: grade(annual),
  recovery: none,
  result: 'approved-direct',
});
const studentOf = (id: number, component = componentOf(8000, 49_000)) =>
  ({
    id,
    name: `ALUNO SINTETICO ${id}`,
    eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
    decision: null,
    votes: null,
    components: [component],
  }) as unknown as RelationalCouncilStudentV3;
/** The trimesters as read: the first assessment of each one at `value`. */
const detailOf = (value: number): DetailMap =>
  new Map([
    [
      11,
      [1, 2, 3].map((term) => ({
        term,
        regular: { maximumMilli: 30_000 },
        showParallel: false,
        instruments: [{ slot: 1, label: 'Prova', maximumMilli: 10_000, valueMilli: value }],
      })),
    ],
  ]);
const workspaceOf = (students: RelationalCouncilStudentV3[]) =>
  ({
    context: { year: AT.year },
    classGroup: { id: AT.classId, label: '6A', name: '6º ANO A' },
    session: { state: 'open' },
    summary: {
      total: students.length,
      decided: 0,
      pending: students.length,
      approved: 0,
      rejected: 0,
      absence: 0,
      forInformation: 0,
    },
    students,
  }) as unknown as RelationalCouncilWorkspaceV3;

async function runningRoom() {
  const env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
  const cookie = await adminSessionCookieV1({
    oid: '00000000-0000-4000-8000-000000000001',
    name: 'Coordenação sintética',
    username: 'coordenacao@example.test',
    roles: ['ADMINISTRADOR'],
  });
  const call = async (path: string, body?: unknown, as = cookie) =>
    (await handleCouncilLiveRequestV1(
      new Request(`${ORIGIN}${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: as },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      env,
    ))!;
  const command = async (body: Record<string, unknown>) => {
    const response = await call('/api/gradebook/council-live', body);
    return response.ok ? ((await response.json()) as { room: CouncilLiveRoomV1 }).room : null;
  };
  const code = (await command({ operation: 'open', year: AT.year }))!.code;
  // A teacher's phone: it sees the card whole (the coordinator's view has no trimesters).
  const joined = await call(
    '/api/council-live/join',
    { code, name: 'Ana Lima', role: 'teacher' },
    '',
  );
  const phone = joined.headers.get('Set-Cookie')!.split(';')[0]!;
  await command({ operation: 'start', code });
  const phoneCard = async () =>
    (
      (await (await call('/api/council-live/seat', undefined, phone)).json()) as {
        seat: { card: CouncilLiveCardV1 | null };
      }
    ).seat.card;
  return { code, command, phoneCard };
}

beforeEach(() => {
  reads.inFlight.length = 0;
  reads.calls.length = 0;
  reads.most = 0;
});
afterEach(() => cleanup());

/** The Centro's screen in a running meeting: the real bridge, its line to the real room. */
async function screen() {
  const live = await runningRoom();
  let room = (await live.command({ operation: 'state', code: live.code }))!;
  /** Every card sent to the room, with the student on screen when it was sent. */
  const sent: { card: CouncilLiveCardV1; onScreen: number }[] = [];
  const on = {
    students: IDS.map((id) => studentOf(id)),
    workspace: null as RelationalCouncilWorkspaceV3 | null,
    selected: null as RelationalCouncilStudentV3 | null,
  };
  on.workspace = workspaceOf(on.students);
  on.selected = on.students[0]!;
  const send = async (command: { operation: string; card?: CouncilLiveCardV1 }) => {
    if (command.operation === 'show') sent.push({ card: command.card!, onScreen: on.selected!.id });
    const answer = await live.command({ ...command, code: live.code });
    if (answer) room = answer;
    return answer;
  };
  const props = () => ({
    live: { room, send, leads: true } as unknown as CouncilLiveV1,
    workspace: on.workspace!,
    student: on.selected!,
  });
  const hook = renderHook(
    ({ live: line, workspace, student }: ReturnType<typeof props>) =>
      useLiveCouncilBridgeV1({
        live: line,
        schoolYear: null,
        classIds: [],
        workspace,
        student,
        queue: workspace.students,
        situation: 'Em conselho',
        votable: true,
        votes: { approve: 0, reject: 0 },
        onVote: async () => 'done' as RecordedV1,
        onOpen: async () => true,
        onCleared: async () => undefined,
      }),
    { initialProps: props() },
  );
  /** What changed on screen reaches the bridge, then the room's answer reaches the screen. */
  const sync = async (ms = 50) => {
    act(() => hook.rerender(props()));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      room = (await live.command({ operation: 'state', code: live.code }))!;
      hook.rerender(props());
    });
  };
  /** A reading of a student's trimesters comes in. */
  const answer = async (studentId: number, value: number) => {
    const read = reads.inFlight.find((entry) => entry.studentId === studentId);
    expect(read, `a reading of student ${studentId} in flight`).toBeDefined();
    await act(async () => read!.resolve(detailOf(value)));
    await sync();
  };
  const phoneCard = () => live.phoneCard();
  await sync();
  return { on, sent, sync, answer, phoneCard, room: () => room };
}

it('reads again and sends again the card of the student shown when a grade of it changes, and nothing of another student', async () => {
  const at = await screen();
  expect(at.room()?.card?.studentId).toBe(1);
  await at.answer(1, 4000);
  expect((await at.phoneCard())?.components[0]?.terms?.[0]?.items?.[0]?.value).toBe('4,0');
  // Every reading comes in with the marks as they were.
  for (let guard = 0; reads.inFlight.length && guard < 20; guard++)
    await at.answer(reads.inFlight[0]!.studentId, 4000);
  const before = reads.calls.length;
  const shows = at.sent.length;

  // A grade of student 1 changed: the live refresh brings the class with its new marks.
  at.on.students = at.on.students.map((student) =>
    student.id === 1 ? studentOf(1, componentOf(20_000, 61_000)) : student,
  );
  at.on.workspace = workspaceOf(at.on.students);
  at.on.selected = at.on.students[0]!;
  await at.sync();
  // Read again only for the student that changed; its card went again at once with its new marks.
  expect(reads.calls.slice(before)).toEqual([1]);
  expect(at.sent.length).toBeGreaterThan(shows);
  expect(at.room()?.card).toMatchObject({ studentId: 1 });
  expect(at.room()?.card?.components[0]?.mark).toBe('61,0');
  // And once more with the trimesters read again.
  await at.answer(1, 9000);
  const card = await at.phoneCard();
  expect(card?.studentId).toBe(1);
  expect(card?.components[0]?.terms?.[0]).toMatchObject({ mark: '20,0' });
  expect(card?.components[0]?.terms?.[0]?.items?.[0]?.value).toBe('9,0');

  // A grade of another student changed: read again for this screen, nothing sent to the room.
  const quiet = at.sent.length;
  at.on.students = at.on.students.map((student) =>
    student.id === 5 ? studentOf(5, componentOf(19_000, 55_000)) : student,
  );
  at.on.workspace = workspaceOf(at.on.students);
  at.on.selected = at.on.students[0]!;
  await at.sync();
  await at.answer(5, 7000);
  expect(at.sent).toHaveLength(quiet);
  expect(at.room()?.card?.studentId).toBe(1);

  for (const { card: each, onScreen } of at.sent) {
    expect(each.studentId).toBe(onScreen);
    expect(each.name).toBe(`ALUNO SINTETICO ${onScreen}`);
  }
});

it('reads the class ahead at most 3 at a time, also when the class is read again mid-meeting', async () => {
  const at = await screen();
  expect(reads.inFlight.map((entry) => entry.studentId)).toEqual([1, 2, 3]);
  await at.answer(1, 4000);
  // The coordinator moves on to student 6 while 2, 3 and 4 are still being read.
  at.on.selected = at.on.students[5]!;
  await at.sync();
  expect(at.room()?.card?.studentId).toBe(6);
  // A quiet refresh of the class (a result recorded, another PC's change; no mark changed).
  at.on.workspace = workspaceOf([...at.on.students]);
  await at.sync();
  const ahead = reads.inFlight.filter((entry) => entry.studentId !== 6).map((e) => e.studentId);
  expect(ahead.length, `read ahead at once: ${ahead}`).toBeLessThanOrEqual(3);
});

it("reads every class's Ficha from the room's opening, a class at a time, with no class on screen yet", async () => {
  const records = vi.mocked(readClassRecordsV1);
  const kept = records.getMockImplementation()!;
  const waiting: (() => void)[] = [];
  records.mockClear();
  records.mockImplementation(
    () => new Promise((resolve) => waiting.push(() => resolve(new Map()))),
  );
  try {
    const live = {
      room: { code: 'ABCDEF', phase: 'lobby' },
      leads: true,
    } as unknown as CouncilLiveV1;
    renderHook(() =>
      useLiveCouncilBridgeV1({
        live,
        schoolYear: AT.year,
        classIds: [10, 11, 12],
        workspace: null,
        student: null,
        queue: [],
        situation: '',
        votable: false,
        votes: { approve: 0, reject: 0 },
        onVote: async () => 'done' as RecordedV1,
        onOpen: async () => true,
        onCleared: async () => undefined,
      }),
    );
    const read = () => records.mock.calls.map(([year, classId]) => `${year}:${classId}`);
    for (const [index, classId] of [10, 11, 12].entries()) {
      await act(async () => undefined);
      expect(read()).toEqual([10, 11, 12].slice(0, index + 1).map((id) => `${AT.year}:${id}`));
      expect(read().at(-1)).toBe(`${AT.year}:${classId}`);
      await act(async () => waiting.shift()!());
    }
  } finally {
    records.mockImplementation(kept);
  }
});
