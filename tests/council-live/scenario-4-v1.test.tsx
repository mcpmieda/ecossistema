// @vitest-environment jsdom
// Cenário: trocar de turma com a votação em andamento. Na turma A um aluno tem o resultado
// mostrado; a turma B abre sozinha; um resultado mostrado na A enquanto a B ainda é lida vai para a
// A; de volta à A, a turma guardada aparece na hora, o aluno volta com o resultado e a cor, e o
// banco não recebe o mesmo voto duas vezes.
import { act, cleanup } from '@testing-library/react';
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { seal } from '../../server/auth/sealed';
import { SESSION_COOKIE } from '../../server/auth/session';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import { RelationalCouncilPageV3 } from '../../src/features/gradebook/council/relational-council-page-v3';
import { GradebookYearProvider } from '../../src/platform/gradebook-year-provider';
import type {
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import {
  relationalCouncilTallyV3,
  relationalCouncilVotableV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilWorkspaceV3,
} from '../../shared/gradebook-contracts/council/relational-council-v3';
import { testEnv } from '../fixtures';

const ORIGIN = testEnv.OFFICIAL_ORIGIN;
const YEAR = 2026;
const LIVE_ROUTE = '/api/gradebook/council-live';
const COUNCIL_ROUTE = '/api/gradebook/council-workspace';
const A = 10;
const B = 20;
const LABELS: Record<number, string> = { [A]: '6A', [B]: '6B' };

type Grade = RelationalCouncilStudentV3['components'][number]['annual'];
const below = (valueMilli: number): Grade => ({ valueMilli, state: 'complete', level: 'below' });
const none: Grade = { valueMilli: null, state: 'not-applicable', level: 'not-classified' };
const studentOf = (id: number, name: string): RelationalCouncilStudentV3 => ({
  id,
  name,
  eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
  decision: null,
  votes: null,
  components: [
    {
      offerId: 10,
      subject: 'MATEMATICA',
      terms: [below(10_000), below(12_000), below(15_000)],
      termRecoveries: [none, none, none],
      annual: below(37_000),
      recovery: below(45_000),
      result: 'not-approved',
    },
  ],
});

/** The Conselho's database: two classes, each with its own meeting. */
type ClassDb = {
  session: RelationalCouncilWorkspaceV3['session']['state'];
  students: RelationalCouncilStudentV3[];
};
let db: Record<number, ClassDb>;
let writes: { body: Record<string, unknown>; state: string }[];
/** Readings of a class held back by the test (the network slow), released by it. */
let gates: Map<number, Promise<void>>;
let reads: number[];
function workspaceOf(classId: number): RelationalCouncilWorkspaceV3 {
  const { session, students } = db[classId]!;
  const votable = students.filter(relationalCouncilVotableV3);
  const decided = votable.filter((item) => item.decision !== null);
  return {
    context: { year: YEAR },
    classGroup: { id: classId, label: LABELS[classId]!, name: `6º ANO ${LABELS[classId]!.at(-1)}` },
    session: { state: session },
    summary: {
      total: students.length,
      decided: decided.length,
      pending: votable.length - decided.length,
      approved: decided.filter((item) => item.decision?.code === 1).length,
      rejected: decided.filter((item) => item.decision?.code === 2).length,
      absence: 0,
      forInformation: 0,
    },
    students: students.map((item) => ({ ...item })),
  };
}
const answer = (value: unknown, status = 200) => Response.json(value, { status });
async function council(body: Record<string, unknown>) {
  if (body.operation === 'classes')
    return answer({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: YEAR,
      classes: [A, B].map((id) => ({
        id,
        label: LABELS[id],
        tally: relationalCouncilTallyV3(workspaceOf(id).summary),
      })),
    });
  const classId = Number(body.classId);
  const at = db[classId]!;
  if (body.operation === 'workspace') {
    reads.push(classId);
    await gates.get(classId);
  }
  let state = 'ready';
  if (body.operation === 'open') at.session = 'open';
  if (body.operation === 'vote') {
    if (at.session !== 'open') state = 'invalid-request';
    else
      at.students = at.students.map((item) => {
        if (item.id !== body.studentId) return item;
        const approve = Number(body.approve);
        const reject = Number(body.reject);
        let decision: RelationalCouncilStudentV3['decision'] = null;
        if (approve > reject) decision = { code: 1 };
        if (reject > approve) decision = { code: 2 };
        return { ...item, votes: approve + reject ? { approve, reject } : null, decision };
      });
  }
  if (body.operation !== 'workspace') writes.push({ body, state });
  if (state !== 'ready') return answer({ contractVersion: 3, state }, 409);
  return answer({
    contractVersion: 3,
    state: 'ready',
    operation: body.operation,
    workspace: workspaceOf(classId),
  });
}
/** Holds the next readings of a class until the function returned is called. */
function hold(classId: number) {
  let release!: () => void;
  gates.set(
    classId,
    new Promise<void>((resolve) => {
      release = resolve;
    }),
  );
  return () => {
    gates.delete(classId);
    release();
  };
}

let env: RuntimeEnv;
let cookie: string;
async function liveCall(path: string, body?: unknown, as = cookie) {
  return handleCouncilLiveRequestV1(
    new Request(`${ORIGIN}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: as },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
  ) as Promise<Response>;
}
let code: string;
const roomNow = async () =>
  (
    (await (await liveCall(LIVE_ROUTE, { operation: 'state', code })).json()) as {
      room: CouncilLiveRoomV1;
    }
  ).room;
async function phone(name: string) {
  const joined = await liveCall('/api/council-live/join', { code, name, role: 'teacher' }, '');
  const seatCookie = joined.headers.get('Set-Cookie')!.split(';')[0]!;
  return {
    seat: async () =>
      (
        (await (await liveCall('/api/council-live/seat', undefined, seatCookie)).json()) as {
          seat: CouncilLiveSeatV1;
        }
      ).seat,
    vote: async (classId: number, studentId: number, choice: 'approve' | 'reject') =>
      (await liveCall('/api/council-live/vote', { classId, studentId, choice }, seatCookie)).status,
  };
}

/** The coordinator's live line: the test plays the room's broadcast on it. */
let sockets: { onmessage?: (event: { data: string }) => void }[];
async function broadcast() {
  const room = await roomNow();
  await act(async () => {
    for (const socket of sockets)
      socket.onmessage?.({ data: JSON.stringify({ type: 'room', room }) });
  });
}

let host: HTMLDivElement;
let root: Root | null;
async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}
async function until(predicate: () => boolean | Promise<boolean>) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (await predicate()) return;
    await settle();
  }
  expect(await predicate()).toBe(true);
}
const buttonOf = (label: string) =>
  [...host.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
const classButton = (classId: number) =>
  [...host.querySelectorAll<HTMLButtonElement>('button.council-class')].find(
    (item) => item.querySelector('.council-class__label')?.textContent === LABELS[classId],
  );
const queueCard = (name: string) =>
  [...host.querySelectorAll<HTMLButtonElement>('button.council-queue-card')].find((item) =>
    item.textContent?.includes(name),
  );
/** The card on top of the pile on screen (not one leaving). */
const topCard = () =>
  host.querySelector<HTMLElement>(
    '.council-pile:not([data-motion="leave"]) > .council-deck__slot:not([data-leave]) .council-card',
  );
async function press(target: HTMLElement | null | undefined) {
  expect(target).toBeTruthy();
  await until(() => !(target as HTMLButtonElement).disabled);
  await act(async () => target!.click());
  await settle();
}
const sent = (operation: string, classId?: number) =>
  writes.filter(
    (item) =>
      item.body.operation === operation && (classId === undefined || item.body.classId === classId),
  );

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  sockets = [];
  vi.stubGlobal(
    'WebSocket',
    class {
      static readonly OPEN = 1;
      readyState = 0;
      onmessage?: (event: { data: string }) => void;
      constructor() {
        sockets.push(this);
      }
      send = vi.fn();
      close = vi.fn();
    },
  );
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: false,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  sessionStorage.clear();
  db = {
    [A]: {
      session: 'not-opened',
      students: [
        studentOf(1, 'ALUNO SINTETICO UM'),
        studentOf(2, 'ALUNA SINTETICA DOIS'),
        studentOf(5, 'ALUNO SINTETICO CINCO'),
      ],
    },
    [B]: {
      session: 'not-opened',
      students: [studentOf(3, 'ALUNO SINTETICO TRES'), studentOf(4, 'ALUNA SINTETICA QUATRO')],
    },
  };
  writes = [];
  gates = new Map();
  reads = [];
  env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
  cookie = `${SESSION_COOKIE}=${await seal(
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
  const opened = (await (await liveCall(LIVE_ROUTE, { operation: 'open', year: YEAR })).json()) as {
    room: CouncilLiveRoomV1;
  };
  code = opened.room.code;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const body =
        typeof init?.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
      if (body.operation === 'bootstrap')
        return answer({
          contractVersion: 2,
          state: 'ready',
          operation: 'bootstrap',
          years: [{ year: YEAR, minimumApprovalMilli: 60_000, maxCouncilComponents: 2 }],
        });
      if (url === LIVE_ROUTE) return liveCall(LIVE_ROUTE, body);
      if (url === COUNCIL_ROUTE) return council(body);
      // The Ficha, the trimesters and the photos: nothing there.
      return new Response(null, { status: 404 });
    }),
  );
  host = document.createElement('div');
  document.body.appendChild(host);
  root = null;
});
afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  root = null;
  host?.remove();
  cleanup();
  vi.unstubAllGlobals();
});

it('keeps a result shown in class A across a trip to class B, opens B by itself and writes each count once, to its own class', async () => {
  const ana = await phone('Ana Lima');
  const bia = await phone('Bia Rocha');
  await liveCall(LIVE_ROUTE, { operation: 'start', code });
  root = createRoot(host);
  await act(async () =>
    root!.render(
      createElement(GradebookYearProvider, null, createElement(RelationalCouncilPageV3)),
    ),
  );
  await until(() => classButton(A) !== undefined);

  // Class A: its meeting opens by itself, student 1 goes to the phones, the result is shown.
  await press(classButton(A));
  await until(() => sent('open', A).length === 1 && db[A]!.session === 'open');
  await until(async () => (await roomNow()).card?.studentId === 1);
  expect(await ana.vote(A, 1, 'approve')).toBe(200);
  expect(await bia.vote(A, 1, 'approve')).toBe(200);
  await broadcast();
  await press(buttonOf('Mostrar resultado'));
  await until(() => sent('vote', A).length === 1);
  await broadcast();
  await until(() => topCard()?.dataset.outcome === 'approved');

  // Student 2 of A: the phones vote, nothing shown yet.
  await press(queueCard('ALUNA SINTETICA DOIS'));
  await until(async () => (await roomNow()).card?.studentId === 2);
  expect(await ana.vote(A, 2, 'reject')).toBe(200);
  expect(await bia.vote(A, 2, 'reject')).toBe(200);
  await broadcast();

  // Class B chosen, its first reading slow: A stays on screen meanwhile, and the result of A's
  // student 2, shown now, is A's.
  const releaseB = hold(B);
  await press(classButton(B));
  // The pile waits for B (a white card); the room's ballot is still A's student 2.
  expect((await roomNow()).card).toMatchObject({ classId: A, studentId: 2 });
  await press(buttonOf('Mostrar resultado'));
  await until(() => sent('vote').length === 2);
  expect(sent('vote')[1]?.body).toMatchObject({ classId: A, studentId: 2, approve: 0, reject: 2 });
  releaseB();
  // B arrives: its meeting opens by itself (the room covers every class), its first student goes
  // to the phones with an empty, open ballot, and A blinks: begun and left unfinished.
  await until(() => sent('open', B).length === 1 && db[B]!.session === 'open');
  await until(async () => (await roomNow()).card?.studentId === 3);
  expect(await ana.seat()).toMatchObject({ ballot: 'open', mine: null, voted: 0, result: null });
  await broadcast();
  await until(() => topCard()?.dataset.studentId === '3');
  expect(topCard()?.dataset.outcome).toBeUndefined();
  await until(() => classButton(A)?.dataset.unfinished === 'true');

  // Back to A, its reading slow again: the class read before is on screen at once (no skeleton)
  // and its first student still to decide goes to the phones.
  const readsBefore = reads.length;
  const releaseA = hold(A);
  await press(classButton(A));
  await until(() => reads.length > readsBefore);
  expect(queueCard('ALUNO SINTETICO UM')).toBeTruthy();
  expect(host.querySelector('.council-kpi-group')?.getAttribute('aria-busy')).toBe('false');
  await until(async () => (await roomNow()).card?.studentId === 5);
  // The students shown before come back as the room kept them: shown, coloured, locked.
  for (const [id, name, outcome, result] of [
    [1, 'ALUNO SINTETICO UM', 'approved', { approve: 2, reject: 0 }],
    [2, 'ALUNA SINTETICA DOIS', 'rejected', { approve: 0, reject: 2 }],
  ] as const) {
    await press(queueCard(name));
    await until(async () => (await roomNow()).card?.studentId === id);
    expect((await roomNow()).tally).toMatchObject({ revealed: true, ...result });
    await broadcast();
    await until(() => topCard()?.dataset.studentId === String(id));
    expect(topCard()?.dataset.outcome).toBe(outcome);
    expect((await ana.seat()).result).toEqual(result);
    expect(await bia.vote(A, id, 'approve')).toBe(409);
  }
  releaseA();
  await settle();
  expect(topCard()?.dataset.outcome).toBe('rejected');

  // Some time later: each count was written once, to its own class; nothing refused or failed.
  for (let wait = 0; wait < 10; wait++) await settle();
  expect(sent('vote').map((item) => item.body)).toEqual([
    expect.objectContaining({ classId: A, studentId: 1, approve: 2, reject: 0 }),
    expect.objectContaining({ classId: A, studentId: 2, approve: 0, reject: 2 }),
  ]);
  expect(sent('open').map((item) => item.body.classId)).toEqual([A, B]);
  expect(writes.filter((item) => item.state !== 'ready')).toEqual([]);
  expect(host.textContent).not.toContain('Operação não concluída');
}, 30_000);
