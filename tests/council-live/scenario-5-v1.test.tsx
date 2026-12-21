// @vitest-environment jsdom
// Cenário: a vida da tela da coordenação. "Abrir votação" entra na tela cheia no próprio clique,
// a sala de espera, "Iniciar com os presentes", sair da tela cheia sem encerrar, recarregar a página
// e voltar à mesma sala, o QR, "Encerrar votação" (que sai da tela cheia) — e o botão de sair da
// tela cheia sempre presente enquanto ela durar.
import { cleanup } from '@testing-library/react';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../../server/env';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import { RelationalCouncilPageV3 } from '../../src/features/gradebook/council/relational-council-page-v3';
import { GradebookYearProvider } from '../../src/platform/gradebook-year-provider';
import { LiveRefreshScopeV1 } from '../../src/shared/live-data/live-refresh-scope-v1';
import type { CouncilLiveRoomV1 } from '../../shared/gradebook-contracts/council/council-live-v1';
import {
  relationalCouncilRecordedV3,
  relationalCouncilTallyV3,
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
const student: RelationalCouncilStudentV3 = {
  id: 1,
  name: 'ALUNO SINTETICO UM',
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
};
let session: RelationalCouncilWorkspaceV3['session']['state'];
/** Whether the Conselho already has the student's decision (approved, 2 to 0). */
let decided: boolean;
/** Another class, with this many students still to decide; null: the school has one class. */
let elsewhere: number | null;
const workspaceNow = (): RelationalCouncilWorkspaceV3 => ({
  context: { year: YEAR },
  classGroup: { id: 10, label: '6A', name: '6º ANO A' },
  session: { state: session },
  summary: {
    total: 1,
    decided: decided ? 1 : 0,
    pending: decided ? 0 : 1,
    approved: decided ? 1 : 0,
    rejected: 0,
    absence: 0,
    forInformation: 0,
  },
  students: [
    {
      ...student,
      decision: decided ? { code: 1 } : null,
      votes: decided ? { approve: 2, reject: 0 } : null,
    },
  ],
});
const answer = (value: unknown) => Response.json(value);
function council(body: Record<string, unknown>) {
  if (body.operation === 'classes')
    return answer({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: YEAR,
      classes: [
        {
          id: 10,
          label: '6A',
          tally: relationalCouncilTallyV3(workspaceNow().summary),
          ...(body.recorded === true
            ? { recorded: relationalCouncilRecordedV3(workspaceNow()) }
            : {}),
        },
        ...(elsewhere === null
          ? []
          : [
              {
                id: 11,
                label: '7B',
                tally: { approved: 1, rejected: 0, pending: elsewhere, forInformation: 0 },
                ...(body.recorded === true ? { recorded: true } : {}),
              },
            ]),
      ],
    });
  if (body.operation === 'open') session = 'open';
  return answer({
    contractVersion: 3,
    state: 'ready',
    operation: body.operation,
    workspace: workspaceNow(),
  });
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
/** The account's room as the server keeps it (null when there is none). */
async function serverRoom() {
  const result = (await (await liveCall(LIVE_ROUTE, { operation: 'mine' })).json()) as {
    state: string;
    room?: CouncilLiveRoomV1;
  };
  return result.state === 'ready' ? (result.room ?? null) : null;
}

/** The browser's full screen: entered only by `requestFullscreen`, left by `exitFullscreen`. */
let fullElement: Element | null;
let fullscreenAsks: Element[];
function setFull(next: Element | null) {
  fullElement = next;
  document.dispatchEvent(new Event('fullscreenchange'));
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
const buttons = () => [...document.querySelectorAll('button')];
const buttonOf = (label: string) => buttons().find((item) => item.textContent?.trim() === label);
const labelled = (label: string) =>
  buttons().find((item) => item.getAttribute('aria-label') === label);
const exitControl = () =>
  labelled('Sair da tela cheia') ?? buttonOf('Sair da tela cheia') ?? undefined;
/** A press; `during` runs inside the same gesture, right after the click. */
async function press(target: HTMLElement | null | undefined, during?: () => void) {
  expect(target).toBeTruthy();
  await act(async () => {
    target!.click();
    during?.();
  });
  await settle();
}
async function openPage() {
  root = createRoot(host);
  await act(async () =>
    root!.render(
      createElement(GradebookYearProvider, null, createElement(RelationalCouncilPageV3)),
    ),
  );
}
/** A reload: the page goes away (and the full screen with it) and comes back. */
async function reload() {
  await act(async () => root!.unmount());
  setFull(null);
  await openPage();
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal(
    'WebSocket',
    class {
      static readonly OPEN = 1;
      readyState = 0;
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
  fullElement = null;
  fullscreenAsks = [];
  Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
  Object.defineProperty(document, 'fullscreenElement', {
    get: () => fullElement,
    configurable: true,
  });
  Object.defineProperty(document, 'exitFullscreen', {
    value: () => {
      setFull(null);
      return Promise.resolve();
    },
    configurable: true,
  });
  Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
    value(this: HTMLElement) {
      fullscreenAsks.push(this);
      // The browser enters a moment later, after the press.
      setTimeout(() => setFull(this), 0);
      return Promise.resolve();
    },
    configurable: true,
  });
  HTMLElement.prototype.scrollTo = () => undefined;
  sessionStorage.clear();
  session = 'not-opened';
  decided = false;
  elsewhere = null;
  env = { ...testEnv, COUNCIL_ROOM: memoryCouncilRoomsV1() } as RuntimeEnv;
  cookie = await adminSessionCookieV1({
    oid: '00000000-0000-4000-8000-000000000001',
    name: 'Coordenação sintética',
    username: 'coordenacao@example.test',
    roles: ['ADMINISTRADOR'],
  });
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
  for (const key of ['fullscreenEnabled', 'fullscreenElement', 'exitFullscreen'])
    Reflect.deleteProperty(document, key);
  Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen');
  vi.unstubAllGlobals();
});

/** The class chosen and "Abrir votação" pressed: full screen asked inside the press. */
async function startVote() {
  await openPage();
  // The classes are hidden under the room until the eye shows them.
  const eye = () =>
    [...host.querySelectorAll<HTMLButtonElement>('.council-room-start button')].find((item) =>
      item.textContent?.includes('Ver alunos'),
    ) ?? null;
  await until(() => eye() !== null);
  await press(eye());
  await until(() => host.querySelector('button.class-button') !== null);
  await press(host.querySelector<HTMLButtonElement>('button.class-button'));
  await until(() => buttonOf('Abrir votação') !== undefined);
  let askedInPress = 0;
  await press(buttonOf('Abrir votação'), () => (askedInPress = fullscreenAsks.length));
  expect(askedInPress).toBe(1);
  expect(fullscreenAsks[0]?.classList.contains('council-page')).toBe(true);
}

describe('A tela da coordenação do começo ao fim da votação', () => {
  it('starts in full screen, keeps the meeting out of it, finds it after a reload and leaves the full screen on ending', async () => {
    await startVote();
    // Lobby: the cover over the full screen, with the QR and the way on.
    await until(
      () => fullElement !== null && document.querySelector('.council-live-full') !== null,
    );
    expect((await serverRoom())?.phase).toBe('lobby');
    expect(document.querySelector('[aria-label="QR para entrar na votação"]')).not.toBeNull();
    expect(exitControl()).toBeTruthy();
    const joined = await liveCall(
      '/api/council-live/join',
      { code: (await serverRoom())!.code, name: 'Ana Lima', role: 'teacher' },
      '',
    );
    expect(joined.status).toBe(200);

    await press(buttonOf('Iniciar com os presentes'));
    await until(async () => (await serverRoom())?.phase === 'running');
    await until(() => document.querySelector('.council-live-full') === null);
    expect(fullElement).not.toBeNull();
    expect(exitControl()).toBeTruthy();

    // Leaving the full screen to look at something: the meeting goes on.
    await press(labelled('Sair da tela cheia'));
    expect(fullElement).toBeNull();
    expect((await serverRoom())?.phase).toBe('running');
    await until(() => buttonOf('Encerrar votação') !== undefined);
    expect(document.querySelector('.council-live-full')).toBeNull();
    expect(exitControl()).toBeUndefined();

    // A reload goes back to the same room.
    const code = (await serverRoom())!.code;
    await reload();
    await until(() => buttonOf('Encerrar votação') !== undefined);
    expect((await serverRoom())?.code).toBe(code);
    expect(host.textContent).toContain('1 na sala');

    // The QR: into the full screen in the press, the cover over it, back to the vote.
    let askedInPress = 0;
    const before = fullscreenAsks.length;
    await press(labelled('Mostrar o QR'), () => (askedInPress = fullscreenAsks.length - before));
    expect(askedInPress).toBe(1);
    await until(
      () => fullElement !== null && document.querySelector('.council-live-full') !== null,
    );
    expect(exitControl()).toBeTruthy();
    await press(buttonOf('Voltar à votação'));
    await until(() => document.querySelector('.council-live-full') === null);
    expect(fullElement).not.toBeNull();

    // Ending, in full screen: asked first, then ended; the full screen closes with the vote.
    await press(buttonOf('Encerrar votação'));
    await until(() => buttonOf('Encerrar') !== undefined);
    await press(buttonOf('Encerrar'));
    await until(async () => (await serverRoom()) === null);
    await until(() => buttonOf('Abrir votação') !== undefined);
    await until(() => fullElement === null);
    expect(exitControl()).toBeUndefined();
    // The vote went on: its summary opens, of the class it went through.
    const summary = () =>
      document.querySelector('[role="dialog"][aria-labelledby="council-end-title"]');
    await until(() => summary() !== null);
    expect(summary()?.querySelector('h2')?.textContent).toBe('Conselho encerrado');
  }, 30_000);

  it('shows the screen people join from at the press, and the QR in its place once the room answers', async () => {
    let answer!: () => void;
    const answered = new Promise<void>((resolve) => (answer = resolve));
    const server = globalThis.fetch;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as object) : {};
        if (url === LIVE_ROUTE && 'operation' in body && body.operation === 'open') await answered;
        return server(url, init);
      }),
    );
    await startVote();
    await until(
      () => fullElement !== null && document.querySelector('.council-live-full') !== null,
    );
    const qr = () => document.querySelector('[aria-label="QR para entrar na votação"]');
    expect(document.querySelector('.council-live-full__qr[data-waiting]')).not.toBeNull();
    expect(qr()).toBeNull();
    expect(buttonOf('Iniciar com os presentes')?.disabled).toBe(true);
    answer();
    await until(() => qr() !== null);
    expect(document.querySelector('.council-live-full__qr[data-waiting]')).toBeNull();
    expect(buttonOf('Iniciar com os presentes')?.disabled).toBe(false);
  }, 30_000);

  it('goes back to the first screen when the Conselho is left with the classes shown and no vote', async () => {
    const page = (active: boolean) =>
      createElement(
        GradebookYearProvider,
        null,
        createElement(LiveRefreshScopeV1, {
          active,
          children: createElement(RelationalCouncilPageV3),
        }),
      );
    const leaveAndReturn = async () => {
      await act(async () => root!.render(page(false)));
      await act(async () => root!.render(page(true)));
    };
    root = createRoot(host);
    await act(async () => root!.render(page(true)));
    await until(() => host.querySelector('.council-room-start') !== null);
    // The eye, then another tab of the Banco and back.
    await press(buttonOf('Ver alunos'));
    await until(() => host.querySelector('.council-side') !== null);
    await leaveAndReturn();
    await until(() => host.querySelector('.council-side') === null);
    expect(host.querySelector('.council-room-start')).not.toBeNull();
    // The eye, then the page closed.
    await press(buttonOf('Ver alunos'));
    await until(() => host.querySelector('.council-side') !== null);
    await act(async () => {
      window.dispatchEvent(new Event('pagehide'));
    });
    await until(() => host.querySelector('.council-side') === null);
    // With a room open, leaving the tab changes nothing.
    await press(buttonOf('Abrir votação'));
    await until(async () => (await serverRoom())?.phase === 'lobby');
    await until(() => host.querySelector('.council-side') !== null);
    await leaveAndReturn();
    await settle();
    expect(host.querySelector('.council-side')).not.toBeNull();
    expect((await serverRoom())?.phase).toBe('lobby');
  }, 30_000);

  it('opens no summary when the meeting is cancelled before it starts', async () => {
    await startVote();
    await until(async () => (await serverRoom())?.phase === 'lobby');
    await press(buttonOf('Cancelar'));
    await until(async () => (await serverRoom()) === null);
    await until(() => buttonOf('Abrir votação') !== undefined);
    await settle();
    expect(
      document.querySelector('[role="dialog"][aria-labelledby="council-end-title"]'),
    ).toBeNull();
  }, 30_000);

  it('goes back to the start, the classes hidden, when the meeting is cancelled before it starts', async () => {
    await openPage();
    await until(() => host.querySelector('.council-room-start') !== null);
    await press(buttonOf('Abrir votação'));
    await until(async () => (await serverRoom())?.phase === 'lobby');
    await until(() => buttonOf('Iniciar com os presentes')?.disabled === false);
    await press(buttonOf('Cancelar'));
    await until(async () => (await serverRoom()) === null);
    await until(() => host.querySelector('.council-side') === null);
    await settle();
    expect(
      document.querySelector('[role="dialog"][aria-labelledby="council-end-title"]'),
    ).toBeNull();
    expect(host.querySelector('.council-side')).toBeNull();
    expect(host.querySelector('.council-room-start')).not.toBeNull();
    expect(buttonOf('Ver alunos')).toBeDefined();
  }, 30_000);

  it('shows the room as it is, with who came in, until a class is chosen', async () => {
    await openPage();
    await until(() => host.querySelector('.council-room-start') !== null);
    await press(buttonOf('Abrir votação'));
    await until(async () => (await serverRoom())?.phase === 'lobby');
    await liveCall(
      '/api/council-live/join',
      { code: (await serverRoom())!.code, name: 'Ana Lima', role: 'teacher' },
      '',
    );
    await press(buttonOf('Iniciar com os presentes'));
    await until(async () => (await serverRoom())?.phase === 'running');
    const names = () =>
      [...host.querySelectorAll('.council-empty__room .ph-room__tag text')].map(
        (item) => item.textContent,
      );
    await until(() => names().includes('Ana'));
    expect(names()).toEqual(['Ana']);
    expect(host.textContent).toContain('Escolha uma turma para abrir a pauta');
  }, 30_000);

  it('asks to leave the full screen on ending a meeting found with no class chosen, and keeps the exit while the browser stays in it', async () => {
    // The meeting goes on from another computer (or the class remembered was lost): the Centro
    // finds the account's room before any class is chosen, and shows the class of the phones.
    await startVote();
    await until(async () => (await serverRoom())?.phase === 'lobby');
    await press(buttonOf('Iniciar com os presentes'));
    await until(async () => (await serverRoom())?.card != null);
    const before = (await serverRoom())!;
    sessionStorage.clear();
    await reload();
    await until(() => buttonOf('Encerrar votação') !== undefined);
    await until(() => host.querySelector('button.class-button[aria-pressed="true"]') !== null);
    await settle();
    // Following, it sent nothing: the phones stay on their student.
    const after = (await serverRoom())!;
    expect([after.card!.classId, after.card!.studentId, after.revision]).toEqual([
      before.card!.classId,
      before.card!.studentId,
      before.revision,
    ]);

    await press(labelled('Mostrar o QR'));
    await until(() => document.querySelector('.council-live-full') !== null);
    await press(buttonOf('Voltar à votação'));
    await until(() => document.querySelector('.council-live-full') === null);
    expect(fullElement).not.toBeNull();
    // A browser that does not leave the full screen when asked.
    let exitAsks = 0;
    Object.defineProperty(document, 'exitFullscreen', {
      value: () => {
        exitAsks++;
        return Promise.reject(new Error('refused'));
      },
      configurable: true,
    });
    await press(buttonOf('Encerrar votação'));
    await until(() => buttonOf('Encerrar') !== undefined);
    await press(buttonOf('Encerrar'));
    await until(async () => (await serverRoom()) === null);
    await settle();
    expect(exitAsks).toBe(1);
    // Still in full screen: the way out must be on the screen.
    expect(fullElement).not.toBeNull();
    expect(exitControl()).toBeTruthy();
    // The summary does not wait for a full screen that stays: it opens inside it a moment later.
    await until(
      () => document.querySelector('[role="dialog"][aria-labelledby="council-end-title"]') !== null,
    );
  }, 30_000);

  it('calls for ending the vote once every student of the school has a decision', async () => {
    elsewhere = 1;
    await startVote();
    await until(async () => (await serverRoom())?.phase === 'lobby');
    await press(buttonOf('Iniciar com os presentes'));
    await until(() => buttonOf('Encerrar votação') !== undefined);
    // A student still to decide: the button waits quietly.
    expect(buttonOf('Encerrar votação')!.hasAttribute('data-ready')).toBe(false);
    // The class on screen is done, another is not: still quiet.
    decided = true;
    await reload();
    // The classes known before (another test's) are read again.
    await until(() => host.querySelectorAll('.council-tally').length === 2);
    await until(() => host.querySelectorAll('.council-tally[data-done]').length === 1);
    expect(buttonOf('Encerrar votação')!.hasAttribute('data-ready')).toBe(false);
    // The school's last decision: the button calls.
    elsewhere = 0;
    await reload();
    await until(() => buttonOf('Encerrar votação')?.hasAttribute('data-ready') === true);
  }, 30_000);
});
