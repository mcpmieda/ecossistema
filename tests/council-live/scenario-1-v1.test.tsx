// @vitest-environment jsdom
// Cenário: "Zerar turma" no meio de uma votação (antes e depois de "Mostrar resultado"). A sala
// esquece primeiro, o banco zera, a turma reabre sozinha, os celulares voltam a votar, e nada é
// recusado, tentado de novo ou anunciado como "Operação não concluída".
import { render, screen, waitFor as waitForPhone, cleanup } from '@testing-library/react';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import { PhoneAppV1 } from '../../src/council-live/phone/phone-app-v1';
import { RelationalCouncilPageV3 } from '../../src/features/gradebook/council/relational-council-page-v3';
import { GradebookYearProvider } from '../../src/platform/gradebook-year-provider';
import type {
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import {
  relationalCouncilRecordedV3,
  relationalCouncilTallyV3,
  relationalCouncilVotableV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilWorkspaceV3,
} from '../../shared/gradebook-contracts/council/relational-council-v3';
import { adminSessionCookieV1, testEnv } from '../fixtures';

const ORIGIN = testEnv.OFFICIAL_ORIGIN;
const YEAR = 2026;
const LIVE_ROUTE = '/api/gradebook/council-live';
const COUNCIL_ROUTE = '/api/gradebook/council-workspace';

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

/** The Conselho's database, as the server keeps it for the one class of the scenario. */
let db: {
  session: RelationalCouncilWorkspaceV3['session']['state'];
  students: RelationalCouncilStudentV3[];
};
/** Every write to the Conselho and what it answered. */
let writes: { body: Record<string, unknown>; state: string }[];
function workspaceNow(): RelationalCouncilWorkspaceV3 {
  const votable = db.students.filter(relationalCouncilVotableV3);
  const decided = votable.filter((item) => item.decision !== null);
  return {
    context: { year: YEAR },
    classGroup: { id: 10, label: '6A', name: '6º ANO A' },
    session: { state: db.session },
    summary: {
      total: db.students.length,
      decided: decided.length,
      pending: votable.length - decided.length,
      approved: decided.filter((item) => item.decision?.code === 1).length,
      rejected: decided.filter((item) => item.decision?.code === 2).length,
      absence: 0,
      forInformation: 0,
    },
    students: db.students.map((item) => ({ ...item })),
  };
}
const answer = (value: unknown, status = 200) => Response.json(value, { status });
/** The Conselho's server, with its rule: a vote or reason only while the class's meeting is open. */
function council(body: Record<string, unknown>) {
  if (body.operation === 'classes') {
    const tally = relationalCouncilTallyV3(workspaceNow().summary);
    const recorded = relationalCouncilRecordedV3(workspaceNow());
    return answer({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: YEAR,
      classes: [{ id: 10, label: '6A', tally, ...(body.recorded === true ? { recorded } : {}) }],
    });
  }
  let state = 'ready';
  if (body.operation === 'open') db.session = 'open';
  if (body.operation === 'reset') {
    db.session = 'not-opened';
    db.students = db.students.map((item) => ({ ...item, decision: null, votes: null }));
  }
  if (body.operation === 'vote' || body.operation === 'reason') {
    if (db.session !== 'open') state = 'invalid-request';
    else
      db.students = db.students.map((item) => {
        if (item.id !== body.studentId) return item;
        if (body.operation === 'reason') return { ...item, decision: null, votes: null };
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
    workspace: workspaceNow(),
  });
}

/** The room in memory, through the Centro's own doors. */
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
    vote: async (studentId: number, choice: 'approve' | 'reject') =>
      (await liveCall('/api/council-live/vote', { classId: 10, studentId, choice }, seatCookie))
        .status,
  };
}

/** The coordinator's live line: the test plays the room's broadcast on it. */
let sockets: { onopen?: () => void; onmessage?: (event: { data: string }) => void }[];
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
  [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
async function press(target: HTMLElement | null | undefined) {
  expect(target).toBeTruthy();
  await act(async () => target!.click());
  await settle();
}
const sent = (operation: string) => writes.filter((item) => item.body.operation === operation);

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  sockets = [];
  vi.stubGlobal(
    'WebSocket',
    class {
      static readonly OPEN = 1;
      readyState = 0;
      onopen?: () => void;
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
    session: 'not-opened',
    students: [studentOf(1, 'ALUNO SINTETICO UM'), studentOf(2, 'ALUNA SINTETICA DOIS')],
  };
  writes = [];
  env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
  cookie = await adminSessionCookieV1({
    oid: '00000000-0000-4000-8000-000000000001',
    name: 'Coordenação sintética',
    username: 'coordenacao@example.test',
    roles: ['ADMINISTRADOR'],
  });
  // The coordinator started the vote before: the page goes back to the account's room.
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
  Reflect.deleteProperty(document, 'visibilityState');
  vi.unstubAllGlobals();
});

describe('Zerar turma no meio da votação', () => {
  it('clears the room first, resets the class, reopens it, gives the phones the ballot back and refuses nothing', async () => {
    const ana = await phone('Ana Lima');
    const bia = await phone('Bia Rocha');
    await liveCall(LIVE_ROUTE, { operation: 'start', code });
    root = createRoot(host);
    await act(async () =>
      root!.render(
        createElement(GradebookYearProvider, null, createElement(RelationalCouncilPageV3)),
      ),
    );
    await until(() => [...host.querySelectorAll('button.class-button')].length > 0);
    await press(host.querySelector<HTMLButtonElement>('button.class-button'));
    // The room goes on: the class's meeting opens by itself and the first student goes to the phones.
    await until(() => sent('open').length === 1 && db.session === 'open');
    await until(async () => (await roomNow()).card?.studentId === 1);

    // Student 1: both phones vote, the coordinator shows the result, the Conselho records it.
    expect(await ana.vote(1, 'approve')).toBe(200);
    expect(await bia.vote(1, 'approve')).toBe(200);
    await broadcast();
    await until(() => buttonOf('Mostrar resultado')?.disabled === false);
    await press(buttonOf('Mostrar resultado'));
    await until(() => sent('vote').length === 1);
    expect(sent('vote')[0]?.body).toMatchObject({ studentId: 1, approve: 2, reject: 0 });
    // Shown: the ballot is locked on the phones.
    expect((await ana.seat()).result).toEqual({ approve: 2, reject: 0 });
    expect(await ana.vote(1, 'reject')).toBe(409);

    // Zerar turma right after the result (student 1 revealed and recorded).
    await press(buttonOf('Zerar turma'));
    await until(() => buttonOf('Zerar') !== undefined);
    await press(buttonOf('Zerar'));
    await until(() => sent('reset').length === 1);
    const clearedBeforeReset = (await roomNow()).tally;
    expect(clearedBeforeReset).toMatchObject({ approve: 0, reject: 0, voted: 0, revealed: false });
    // The class, back to not started, opens again by itself; the room never ended.
    await until(() => sent('open').length === 2 && db.session === 'open');
    expect((await roomNow()).phase).toBe('running');
    // The phones have the ballot back on the same student, empty.
    for (const seat of [await ana.seat(), await bia.seat()])
      expect(seat).toMatchObject({
        phase: 'running',
        ballot: 'open',
        mine: null,
        voted: 0,
        result: null,
        card: { studentId: 1 },
      });
    expect(await ana.vote(1, 'reject')).toBe(200);

    // Student 2, before the result: phones vote, then Zerar turma again.
    await press(
      [...host.querySelectorAll<HTMLButtonElement>('.council-queue__student')].find((item) =>
        item.getAttribute('aria-label')?.startsWith('ALUNA SINTETICA DOIS'),
      ),
    );
    await until(async () => (await roomNow()).card?.studentId === 2);
    expect(await ana.vote(2, 'approve')).toBe(200);
    expect(await bia.vote(2, 'reject')).toBe(200);
    await broadcast();
    await until(() => buttonOf('Zerar turma')?.disabled === false);
    await press(buttonOf('Zerar turma'));
    await until(() => buttonOf('Zerar') !== undefined);
    await press(buttonOf('Zerar'));
    await until(() => sent('reset').length === 2);
    await until(() => sent('open').length === 3 && db.session === 'open');
    for (const seat of [await ana.seat(), await bia.seat()])
      expect(seat).toMatchObject({ ballot: 'open', mine: null, voted: 0, result: null });
    expect(await bia.vote(2, 'approve')).toBe(200);
    // Student 1 shown again comes back open and empty (the room forgot it with its class).
    await press(
      [...host.querySelectorAll<HTMLButtonElement>('.council-queue__student')].find((item) =>
        item.getAttribute('aria-label')?.startsWith('ALUNO SINTETICO UM'),
      ),
    );
    await until(async () => (await roomNow()).card?.studentId === 1);
    expect(await ana.seat()).toMatchObject({ ballot: 'open', mine: null, voted: 0, result: null });

    // Some time later: nothing was refused, nothing recorded again, nothing failed on screen.
    for (let wait = 0; wait < 10; wait++) await settle();
    expect(writes.filter((item) => item.state !== 'ready')).toEqual([]);
    expect(sent('vote')).toHaveLength(1);
    expect(db.students.every((item) => item.votes === null && item.decision === null)).toBe(true);
    expect(host.textContent).not.toContain('Operação não concluída');
  }, 30_000);

  it('drops from the phone the decisions of the class it saw before the class was cleared', async () => {
    // A phone saw student 8 rejected and student 7 approved in class 3; the coordinator then
    // pressed "Zerar turma" with student 7 on screen, and later ended the meeting.
    const card = (studentId: number, name: string): NonNullable<CouncilLiveSeatV1['card']> => ({
      studentId,
      classId: 3,
      year: YEAR,
      classLabel: '6A',
      name,
      number: studentId,
      situation: 'EM CONSELHO',
      photo: null,
      components: [{ subject: 'MATEMATICA', mark: '4,5', below: true }],
      presence: '92,0%',
    });
    const base: CouncilLiveSeatV1 = {
      code: 'ABC234',
      revision: 1,
      phase: 'running',
      me: { name: 'Mariana Souza', role: 'teacher', look: 5, votes: true },
      card: card(8, 'ALUNO SINTETICO OITO'),
      ballot: 'open',
      mine: null,
      voted: 4,
      voters: 4,
      year: YEAR,
      people: [{ name: 'Mariana', role: 'teacher', look: 5, chair: 3, me: true }],
      result: { approve: 1, reject: 3 },
      tiebreak: null,
      tiebreakMine: false,
      cleared: [],
    };
    let seat = base;
    let asked = 0;
    vi.stubGlobal('scrollTo', () => undefined);
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        asked++;
        return Response.json({ state: 'ready', seat });
      }),
    );
    render(<PhoneAppV1 />);
    expect(await screen.findByText('ALUNO SINTETICO OITO')).toBeTruthy();
    // Said again on each try: right after drawing the seat the page may not be listening yet.
    const wake = async (next: CouncilLiveSeatV1) => {
      seat = next;
      const before = asked;
      await waitForPhone(() => {
        document.dispatchEvent(new Event('visibilitychange'));
        expect(asked).toBeGreaterThan(before);
      });
    };
    await wake({
      ...base,
      revision: 2,
      card: card(7, 'ALUNO SINTETICO SETE'),
      result: { approve: 4, reject: 0 },
    });
    expect(await screen.findByText('ALUNO SINTETICO SETE')).toBeTruthy();
    // Zerar turma: the room clears the whole class; the phone sees student 7 open and empty.
    await wake({
      ...base,
      revision: 3,
      card: { ...card(7, 'ALUNO SINTETICO SETE'), pile: { before: [null], after: [] } },
      voted: 0,
      result: null,
      cleared: [{ n: 1, classId: 3, studentId: null }],
    });
    expect(await screen.findByRole('button', { name: 'Aprovar' })).toBeTruthy();
    // The class has no decision any more: the Centro's pile sends the student before (8) undecided,
    // behind at the left.
    const before = document.querySelector(
      '.ph-stage > .ph-deck:not([data-leaving]) > .ph-deck__behind[data-side="before"]',
    );
    expect(before).not.toBeNull();
    expect(before?.hasAttribute('data-outcome')).toBe(false);
    await wake({
      ...base,
      revision: 4,
      phase: 'ended',
      card: null,
      ballot: 'idle',
      voted: 0,
      result: null,
    });
    expect(await screen.findByText('Reunião encerrada')).toBeTruthy();
    // The report lists nothing of the class cleared.
    expect.soft(screen.queryByText('ALUNO SINTETICO OITO')).toBeNull();
  }, 15_000);
});
