// @vitest-environment jsdom
import { act, createElement, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RelationalCouncilPageV3 } from '../../../src/features/gradebook/council/relational-council-page-v3';
import { requestRelationalCouncilV3 } from '../../../src/features/gradebook/council/relational-council-client-v3';
import { useGradebookYear } from '../../../src/platform/gradebook-year-context';
import { GradebookYearProvider } from '../../../src/platform/gradebook-year-provider';
import type { CouncilLiveRoomV1 } from '../../../shared/gradebook-contracts/council/council-live-v1';
import {
  relationalCouncilInformedV3,
  relationalCouncilRecordedV3,
  relationalCouncilTallyV3,
  relationalCouncilVotableV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilTallyV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../shared/gradebook-contracts/council/relational-council-v3';

const COUNCIL_ROUTE = '/api/gradebook/council-workspace';
const LIVE_ROUTE = '/api/gradebook/council-live';
type Component = RelationalCouncilStudentV3['components'][number];
type Grade = Component['annual'];
type Code = RelationalCouncilStudentV3['eligibility']['code'];
const grade = (
  valueMilli: number | null,
  level: Grade['level'] = 'below',
  state: Grade['state'] = 'complete',
): Grade => ({ valueMilli, state, level });
/** A mark with no value: a REC that does not apply, unless another state is given. */
const none = (state: Grade['state'] = 'not-applicable'): Grade =>
  grade(null, 'not-classified', state);
const reached = (valueMilli: number) => grade(valueMilli, 'at-or-above');
// Recovered in two terms and still below the minimum of the year.
const mathematics: Component = {
  offerId: 10,
  subject: 'MATEMATICA',
  terms: [grade(10_000), reached(18_000), grade(6_750)],
  termRecoveries: [grade(12_000), none(), grade(15_000)],
  annual: grade(34_750),
  recovery: grade(45_000),
  result: 'not-approved',
};
const portuguese: Component = {
  offerId: 11,
  subject: 'PORTUGUES',
  terms: [reached(20_000), reached(25_000), reached(30_000)],
  termRecoveries: [none(), none(), none()],
  annual: reached(75_000),
  recovery: none(),
  result: 'approved-direct',
};
const student: RelationalCouncilStudentV3 = {
  id: 1,
  name: 'ALUNO SINTETICO',
  eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
  decision: null,
  votes: null,
  components: [mathematics, portuguese],
};
/** Another student before the Conselho, by the case of its eligibility. */
const cased = (
  id: number,
  name: string,
  code: Code,
  extra: Partial<RelationalCouncilStudentV3> = {},
): RelationalCouncilStudentV3 => ({
  ...student,
  id,
  name,
  eligibility: {
    eligible: code === 'eligible',
    code,
    failedComponentCount: 1,
    ...(code === 'failed-repeat' ? { regiment: { count: 18, limit: 18 } } : {}),
    ...(code === 'above-limit' ? { aboveLimit: { count: 3, limit: 2 } } : {}),
  },
  ...extra,
});
// Missed the recovery of the first term (N/C in the sheet).
const noShow = cased(4, 'ALUNA AUSENTE', 'failed-no-show', {
  components: [
    {
      ...mathematics,
      termRecoveries: [none('no-show'), none(), grade(15_000)],
      recovery: none('no-show'),
      result: 'failed-no-show',
    },
    portuguese,
  ],
});
// Failed by the regimento: R/R in each trimester recovery it counted.
const repeat = cased(5, 'ALUNO DO REGIMENTO', 'failed-repeat', {
  eligibility: {
    eligible: false,
    code: 'failed-repeat',
    failedComponentCount: 1,
    regiment: { count: 21, limit: 18 },
  },
  components: [
    {
      ...mathematics,
      termRecoveries: [grade(null, 'below', 'repeat-failure'), none(), none()],
      recovery: grade(null, 'below', 'repeat-failure'),
      result: 'failed-repeat',
    },
    portuguese,
  ],
});
// Owes a recovery the sheet has not brought yet.
const recoveryPending = cased(6, 'ALUNA COM RECUPERACAO', 'recovery-pending', {
  components: [
    {
      ...mathematics,
      termRecoveries: [none('recovery-pending'), none(), none('recovery-pending')],
      recovery: none('recovery-pending'),
      result: 'recovery-pending',
    },
    portuguese,
  ],
});
// Above the year's limit of components below the minimum (BN-DEC-070).
const aboveLimit = cased(7, 'ALUNO ACIMA DO LIMITE', 'above-limit', {
  eligibility: {
    eligible: false,
    code: 'above-limit',
    failedComponentCount: 3,
    aboveLimit: { count: 3, limit: 2 },
  },
});
// Approved by the previous year's Conselho, with one component lost and with only a recovery blank.
const previousCouncil = cased(8, 'ALUNA DO CONSELHO ANTERIOR', 'previous-council');
const previousPending = cased(9, 'ALUNO DO CONSELHO ANTERIOR', 'recovery-pending', {
  eligibility: {
    eligible: false,
    code: 'recovery-pending',
    failedComponentCount: 0,
    previousCouncil: true,
  },
  components: recoveryPending.components,
});
// The hook keeps the classes of each year while its module lives: every test reads years of its own.
let year = 2024;
/** The class of the journey, with its summary counted from the students before the Conselho and
 * from the classmates who are not sent (approved, transferred and so on). */
function workspace(
  students: readonly RelationalCouncilStudentV3[] = [student],
  state: RelationalCouncilWorkspaceV3['session']['state'] = 'not-opened',
  classmates = 1,
): RelationalCouncilWorkspaceV3 {
  const votable = students.filter(relationalCouncilVotableV3);
  const decided = votable.filter((item) => item.decision !== null);
  return {
    context: { year },
    classGroup: { id: 10, label: '6A', name: '6º ANO A' },
    session: { state },
    summary: {
      total: students.length + classmates,
      decided: decided.length,
      pending: votable.length - decided.length,
      approved: decided.filter((item) => item.decision?.code === 1).length,
      rejected: decided.filter((item) => item.decision?.code === 2).length,
      absence: decided.filter((item) => item.decision?.code === 3).length,
      forInformation: students.filter(relationalCouncilInformedV3).length,
    },
    students: [...students],
  };
}
/** A class of the answer; without `tally` it is a class the server could not read. The class of
 * the journey (id 10) is always counted from its own students. */
type ListedClass = { id: number; label: string; tally?: RelationalCouncilTallyV3 };
const counts = (
  approvedCount: number,
  rejected: number,
  pending: number,
  forInformation = 0,
): RelationalCouncilTallyV3 => ({ approved: approvedCount, rejected, pending, forInformation });
const RETIRED_TEXT =
  /Revisar fechamento|Confirmar fechamento|Versão institucional|leitura segura|Sessão (?:aberta|fechada|da turma)|Reunião (?:aberta|reaberta|fechada)\.|Nenhum aluno elegível nesta turma|Nenhuma turma com alunos elegíveis|Não elegíveis|Decisão humana|Contagem opcional|Em curso|Elegível ao Conselho|decisão explícita/u;

let host: HTMLDivElement;
let root: Root | null;
let current = workspace();
let listed: ListedClass[];
/** The class of the journey as the classes bring it whole, when they do. */
let brought: RelationalCouncilWorkspaceV3 | null;
let years: number[];
// Each one holds its reading until released; the failure flags refuse it.
let classesGate: Promise<void> | null;
let workspaceGate: Promise<void> | null;
let classesFail: false | 'unavailable' | 'scope-too-large';
let workspaceFails: boolean;
let openFails: boolean;
/** The Conselho no longer takes the live room's result (cleared or changed there since). */
let liveSuperseded: boolean;
/** The Conselho cannot ask the live room now. */
let liveUnavailable: boolean;
/** What was asked of the Conselho, in order. */
let requests: Record<string, unknown>[];
/** The room of the phones this account left open, if any, and what was asked of it. */
let liveRoom: CouncilLiveRoomV1 | null;
let liveRequests: Record<string, unknown>[];
let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;
const reply = (value: unknown, status = 200) => Response.json(value, { status });
const unavailable = () => reply({ contractVersion: 3, state: 'unavailable' }, 503);
function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
/** What the server keeps for a student after its votes or its reason. */
function recorded(
  item: RelationalCouncilStudentV3,
  body: Record<string, unknown>,
): RelationalCouncilStudentV3 {
  if (body.operation === 'reason') {
    const code = ({ absence: 3, 'no-show': 4 } as const)[body.reason as 'absence' | 'no-show'];
    return { ...item, votes: null, decision: code ? { code } : null };
  }
  const approve = Number(body.approve);
  const reject = Number(body.reject);
  let decision: RelationalCouncilStudentV3['decision'] = null;
  if (approve > reject) decision = { code: 1 };
  if (reject > approve) decision = { code: 2 };
  return { ...item, votes: approve + reject ? { approve, reject } : null, decision };
}
/** The answer of the Conselho to one request. */
async function council(body: Record<string, unknown>) {
  if (body.operation === 'classes') {
    await classesGate;
    if (classesFail === 'scope-too-large')
      return reply({ contractVersion: 3, state: 'scope-too-large' }, 422);
    if (classesFail) return unavailable();
    return reply({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: Number(body.year),
      classes: listed.map((item) => {
        const journey = item.id === current.classGroup.id;
        const tally = journey ? relationalCouncilTallyV3(current.summary) : item.tally;
        // Asked, a class with its count says whether the Conselho recorded something in it.
        const recorded = journey ? relationalCouncilRecordedV3(current) : false;
        return {
          id: item.id,
          label: item.label,
          ...(tally ? { tally } : {}),
          ...(tally && body.recorded === true ? { recorded } : {}),
          ...(journey && brought && body.whole === true ? { workspace: brought } : {}),
        };
      }),
    });
  }
  if (body.operation === 'workspace') {
    await workspaceGate;
    if (workspaceFails) return unavailable();
  }
  if (body.operation === 'vote' && body.live && liveSuperseded)
    return reply({ contractVersion: 3, state: 'superseded' }, 409);
  if (body.operation === 'vote' && body.live && liveUnavailable) return unavailable();
  if (body.operation === 'open') {
    if (openFails) return unavailable();
    current = workspace(current.students, 'open', current.summary.total - current.students.length);
  }
  if (body.operation === 'reset')
    current = workspace(
      current.students.map((item) => ({ ...item, decision: null, votes: null })),
      'not-opened',
      current.summary.total - current.students.length,
    );
  if (body.operation === 'vote' || body.operation === 'reason')
    current = workspace(
      current.students.map((item) => (item.id === body.studentId ? recorded(item, body) : item)),
      current.session.state,
      current.summary.total - current.students.length,
    );
  return reply({
    contractVersion: 3,
    state: 'ready',
    operation: body.operation,
    workspace: current,
  });
}

/** A room going on, with nobody in it yet. */
function runningRoom(): CouncilLiveRoomV1 {
  return {
    code: 'ABC234',
    revision: 1,
    phase: 'running',
    year,
    participants: [],
    card: null,
    ballot: 'idle',
    tally: {
      approve: 0,
      reject: 0,
      voted: 0,
      voters: 0,
      unknown: [],
      tiebreak: null,
      revealed: false,
    },
    cleared: null,
  };
}
const NO_TALLY = runningRoom().tally;
/** The room's answer to a command of the coordinator, as the room changes itself. */
function liveCommand(body: Record<string, unknown>) {
  if (!liveRoom) return reply({ state: 'not-found' });
  const room: CouncilLiveRoomV1 = { ...liveRoom, revision: liveRoom.revision + 1 };
  const tally = room.tally;
  if (body.operation === 'show') {
    const card = body.card as NonNullable<CouncilLiveRoomV1['card']>;
    const counted = body.counted as { approve: number; reject: number };
    const same = room.card?.studentId === card.studentId && room.card.classId === card.classId;
    room.card = card;
    room.ballot = body.votable ? 'open' : 'idle';
    // The Conselho's counts come back as the Centro's votes, as the room does.
    if (!same) {
      const unknown = [
        ...Array.from({ length: counted.approve }, () => 'approve' as const),
        ...Array.from({ length: counted.reject }, () => 'reject' as const),
      ].map((choice, index) => ({ n: index + 1, choice }));
      room.tally = {
        ...NO_TALLY,
        ...counted,
        voted: unknown.length,
        voters: unknown.length,
        unknown,
        revealed: unknown.length > 0,
      };
    }
  }
  if (body.operation === 'unknown') {
    const choice = body.choice as 'approve' | 'reject';
    const n = tally.unknown.reduce((last, vote) => Math.max(last, vote.n), 0) + 1;
    room.tally = {
      ...tally,
      unknown: [...tally.unknown, { n, choice }],
      [choice]: tally[choice] + 1,
      voted: tally.voted + 1,
      voters: tally.voters + 1,
    };
  }
  if (body.operation === 'reveal') room.tally = { ...tally, revealed: true };
  if (body.operation === 'clear') room.tally = NO_TALLY;
  liveRoom = room;
  return reply({ state: 'ready', room });
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  // The room's live line never opens here: the screen follows the room by its answers.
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
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: () => true,
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  // No class comes back selected from the test before.
  sessionStorage.clear();
  // Two years for each test: the one in use and one to change to.
  year += 2;
  years = [year];
  current = workspace();
  listed = [{ id: 10, label: '6A' }];
  brought = null;
  classesGate = null;
  workspaceGate = null;
  classesFail = false;
  workspaceFails = false;
  openFails = false;
  liveSuperseded = false;
  liveUnavailable = false;
  requests = [];
  liveRoom = null;
  liveRequests = [];
  fetchMock = vi.fn<typeof fetch>(async (url, init) => {
    const body =
      typeof init?.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {};
    if (body.operation === 'bootstrap')
      return reply({
        contractVersion: 2,
        state: 'ready',
        operation: 'bootstrap',
        years: years.map((item) => ({
          year: item,
          minimumApprovalMilli: 60_000,
          maxCouncilComponents: 2,
        })),
        currentYear: years[0] ?? null,
      });
    if (url === LIVE_ROUTE) {
      liveRequests.push(body);
      return liveCommand(body);
    }
    // The photos of the cards and anything else the page asks for: nothing there.
    if (url !== COUNCIL_ROUTE) return new Response(null, { status: 404 });
    requests.push(body);
    return council(body);
  });
  vi.stubGlobal('fetch', fetchMock);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = null;
});
async function unmount() {
  if (root) await act(async () => root!.unmount());
  root = null;
}
afterEach(async () => {
  await unmount();
  host.remove();
  vi.unstubAllGlobals();
});
async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}
async function waitFor(predicate: () => boolean) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (predicate()) return;
    await settle();
  }
  expect(predicate()).toBe(true);
}
const sent = (operation: string) => requests.filter((request) => request.operation === operation);
/** What the tab kept of the Conselho before a reload. */
const keepView = (view: { year: number; classId: number }) =>
  sessionStorage.setItem('ecossistema-view-v1:gradebook-council-view', JSON.stringify(view));
/** Mounts the tab and waits until it asks for the classes. */
async function mount(beside: ReactNode = null) {
  const before = sent('classes').length;
  root = createRoot(host);
  await act(async () =>
    root!.render(
      createElement(GradebookYearProvider, null, beside, createElement(RelationalCouncilPageV3)),
    ),
  );
  await waitFor(() => sent('classes').length > before);
}
const all = <T extends Element = HTMLElement>(selector: string) => [
  ...host.querySelectorAll<T>(selector),
];
const group = () => host.querySelector('fieldset[aria-label="Turmas do Conselho"]');
const classButtons = () => all<HTMLButtonElement>('button.class-button');
// The label is the first thing in the button; the tally comes after it.
const labelOf = (item: HTMLButtonElement) => item.firstChild?.textContent;
const classButton = (label: string) => classButtons().find((item) => labelOf(item) === label);
const tally = (label: string) => classButton(label)?.querySelector('.council-tally') ?? null;
/** The coordinator's + for approving, under the card: there with nobody voting by phone. */
const more = () =>
  host.querySelector<HTMLButtonElement>('button[aria-label="Um voto manual para aprovar"]');
/** The meeting's block: starting the vote on the phones, the room, clearing the class. */
const meeting = () => host.querySelector('.council-meeting');
/** The school's counts, under its classes. */
const summary = () => host.querySelector('[aria-label="Totais da escola no Conselho"]');
/** The queue of the class open. */
const queue = () => host.querySelector('.council-board');
const kpis = () => all('.council-kpi').map((item) => item.textContent);
/** The groups of the queue: title, count and what each student's photo says aloud. */
const board = () =>
  all('.council-board__column').map((column) => ({
    title: column.querySelector('header strong')?.textContent,
    count: column.querySelector('header strong + span')?.textContent,
    students: [...column.querySelectorAll('.council-queue__student')].map((item) =>
      item.getAttribute('aria-label'),
    ),
  }));
const queueCard = (name: string) =>
  all<HTMLButtonElement>('.council-queue__student').find((item) =>
    item.getAttribute('aria-label')?.startsWith(name),
  );
/** The cards drawn on the pile on screen (not the ones leaving it). */
const shownCards = () =>
  all<HTMLElement>('.council-deck article.council-card').filter(
    (item) => item.closest('[inert], [data-motion="leave"]') === null,
  );
const card = () => shownCards()[0] ?? null;
/** The year's end on the card on top: the seal and, when there is one, the reason under it. */
const situation = () =>
  [...(card()?.querySelector('.council-card__status')?.children ?? [])].map(
    (item) => `${item.tagName.toLowerCase()}:${item.textContent}`,
  );
/** What is drawn of an element: its text without the words kept for who cannot see it. */
function drawn(item: Element) {
  const copy = item.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('.sr-only')) hidden.remove();
  return copy.textContent;
}
/** The report card on top, row by row, as it is drawn. */
const report = () =>
  [...(card()?.querySelectorAll('.council-report tr') ?? [])].map((row) =>
    [...row.children].map(drawn),
  );
/** Every mark of the report card on top, with the background it gets. */
const marks = () =>
  [...(card()?.querySelectorAll('.council-report td > span') ?? [])].map(
    (item) => `${item.getAttribute('data-level')}:${drawn(item)}`,
  );
/** The report card on top as it is read aloud, cell by cell, for the cells that say more. */
const spoken = () =>
  [...(card()?.querySelectorAll('.council-report :is(th, td)') ?? [])]
    .filter((cell) => cell.querySelector('.sr-only') !== null)
    .map((cell) => cell.textContent);
/** The one card on top and which sides have cards drawn behind it. */
const deck = () => {
  const pile = host.querySelector('.council-deck .council-pile:not([data-motion="leave"])');
  return {
    cards: shownCards().map((item) => item.getAttribute('aria-label')),
    before: pile?.querySelector('.council-deck__behind[data-side="before"]') != null,
    after: pile?.querySelector('.council-deck__behind[data-side="after"]') != null,
  };
};
const dots = () => all<HTMLButtonElement>('.council-pager button');
/** Where the dot of the student on top is, among the dots. */
const currentDot = () =>
  dots().flatMap((dot, index) => (dot.hasAttribute('data-current') ? [index] : []));
const button = (label: string) =>
  [...host.querySelectorAll('button')].find((item) => item.textContent?.includes(label));
async function press(target: HTMLElement | null | undefined) {
  expect(target).toBeTruthy();
  await act(async () => target!.click());
  await settle();
}
/** "Ver alunos" beside "Abrir votação": it shows the classes (and hides them from the column). */
const eye = () =>
  [...host.querySelectorAll<HTMLButtonElement>('.council-room-start button')].find((item) =>
    item.textContent?.includes('Ver alunos'),
  ) ?? null;
/** The classes are hidden until the eye shows them (or the vote starts). */
async function showClasses() {
  await waitFor(() => classButtons().length > 0 || eye() !== null);
  if (classButtons().length === 0) await press(eye());
}
async function openClass(label: string) {
  await showClasses();
  await waitFor(() => classButton(label) !== undefined);
  await press(classButton(label));
}
const click = (label: string) => press(button(label));
/** Mounts the page and opens the class of the journey. */
async function openJourney() {
  await mount();
  await openClass('6A');
  await waitFor(() => queue() !== null);
}

describe('relational Council V3 client and HeroUI journey', () => {
  it('validates scope and uses the same-origin no-store transport', async () => {
    const request = { contractVersion: 3, operation: 'classes', year: 2026 } as const;
    await requestRelationalCouncilV3(request);
    expect(fetchMock).toHaveBeenCalledWith(
      COUNCIL_ROUTE,
      expect.objectContaining({ credentials: 'same-origin', cache: 'no-store' }),
    );
    expect(await requestRelationalCouncilV3({ ...request, year: 2025 })).toMatchObject({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: 2025,
    });
    // A request outside the contract never leaves the browser.
    const calls = fetchMock.mock.calls.length;
    expect(await requestRelationalCouncilV3({ ...request, extra: 1 } as never)).toEqual({
      contractVersion: 3,
      state: 'invalid-request',
    });
    expect(fetchMock.mock.calls).toHaveLength(calls);
  });

  it('answers unavailable to a reading of another class, of another year or in an earlier shape', async () => {
    const request = { contractVersion: 3, operation: 'workspace', year, classId: 10 } as const;
    expect(await requestRelationalCouncilV3(request)).toMatchObject({ state: 'ready' });
    for (const answer of [
      { ...current, classGroup: { id: 11, label: '6B', name: '6º ANO B' } },
      { ...current, context: { year: year - 1 } },
      { ...current, readAt: '2026-09-11T04:00:00.000Z' },
      { ...current, summary: { ...current.summary, pending: 0 } },
      // A classmate who is not before the Conselho is never part of the answer.
      {
        ...current,
        students: [
          ...current.students,
          { ...student, id: 2, eligibility: { ...student.eligibility, code: 'approved' } },
        ],
      },
      { ...current, summary: { ...current.summary, total: 0 } },
    ]) {
      fetchMock.mockResolvedValueOnce(
        reply({ contractVersion: 3, state: 'ready', operation: 'workspace', workspace: answer }),
      );
      expect(await requestRelationalCouncilV3(request)).toEqual({
        contractVersion: 3,
        state: 'unavailable',
      });
    }
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect(await requestRelationalCouncilV3(request)).toEqual({
      contractVersion: 3,
      state: 'not-authorized',
    });
  });

  it('lists the queue and shows the student under discussion as a report card', async () => {
    const second = cased(3, 'ALUNA SINTETICA', 'eligible', {
      eligibility: { eligible: true, code: 'eligible', failedComponentCount: 2 },
    });
    current = workspace([student, second]);
    const reading = deferred();
    workspaceGate = reading.promise;
    await mount();
    await showClasses();
    await waitFor(() => classButton('6A') !== undefined);
    expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('false');
    expect(classButton('6A')?.hasAttribute('data-selected')).toBe(false);
    await openClass('6A');
    // While the class is read the page says only that it is loading.
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe('Carregando…');
    expect(host.querySelector('[aria-live="polite"] output')).toBeNull();
    await act(async () => reading.resolve());
    await waitFor(() => host.textContent?.includes(student.name) === true);
    expect(host.textContent).not.toContain('Carregando');
    // The school's counts are of who is before the Conselho: two of the class's three students.
    expect(kpis()).toEqual(['2alunos', '2elegíveis', '2a deliberar', '0decididos']);
    // Nobody is decided or only for information, so neither group is there.
    expect(queue()?.getAttribute('aria-label')).toBe('Fila do Conselho');
    expect(board()).toEqual([
      {
        title: 'A deliberar',
        count: '2',
        students: [`${student.name}: A deliberar`, `${second.name}: A deliberar`],
      },
    ]);
    // Under each photo, the name as it is called; grey, with no mark, while nothing is decided.
    expect(all('.council-queue__name').map((item) => item.textContent)).toEqual(['Aluno', 'Aluna']);
    expect(queueCard(student.name)?.hasAttribute('data-mark')).toBe(false);
    expect(queueCard(student.name)?.getAttribute('aria-pressed')).toBe('true');
    expect(queueCard(second.name)?.getAttribute('aria-pressed')).toBe('false');
    // The card on top: who it is and the year's end, not approved until the Conselho decides.
    expect(card()?.getAttribute('aria-label')).toBe(student.name);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    expect(card()?.querySelector('h3')?.textContent).toBe(student.name);
    expect(card()?.querySelector('.council-card__name p')?.textContent).toBe('6º ANO A');
    expect(situation()).toEqual(['strong:Reprovado']);
    // The report card: a column for each component, the mark and the REC of each term, and the
    // total of the year, with the recovery only where it is complete.
    expect(card()?.querySelector('.council-report')?.getAttribute('aria-label')).toBe(
      `Notas do ano de ${student.name}`,
    );
    expect(report()).toEqual([
      ['', 'MATEMATICA', 'PORTUGUES'],
      ['1º tri.', 'Nota', '10,0', '20,0'],
      ['REC', '12,0', ''],
      ['2º tri.', 'Nota', '18,0', '25,0'],
      ['REC', '', ''],
      ['3º tri.', 'Nota', '6,75', '30,0'],
      ['REC', '15,0', ''],
      ['Nota final', '45,0', '75,0'],
    ]);
    expect(marks()).toEqual([
      'below:10,0',
      'at-or-above:20,0',
      'below:12,0',
      'at-or-above:18,0',
      'at-or-above:25,0',
      'below:6,75',
      'at-or-above:30,0',
      'below:15,0',
      'below:45,0',
      'at-or-above:75,0',
    ]);
    // Only the column of the component the student did not pass is tinted, header included.
    const tinted = [...(card()?.querySelectorAll('.council-report [data-failed]') ?? [])];
    expect(tinted.filter((cell) => cell.tagName === 'TH').map(drawn)).toEqual(['MATEMATICA']);
    expect(tinted.filter((cell) => cell.tagName === 'TD')).toHaveLength(7);
    // What the colours say is also said in words, for who does not see them.
    expect(spoken()).toEqual([
      'MATEMATICA (não aprovado)',
      '10,0 (abaixo do mínimo)',
      '12,0 (abaixo do mínimo)',
      '6,75 (abaixo do mínimo)',
      '15,0 (abaixo do mínimo)',
      '45,0 (abaixo do mínimo)',
    ]);
    // Each term is a group of rows of its own, named by the term.
    const terms = [...(card()?.querySelectorAll('.council-report tbody') ?? [])];
    expect(
      terms.map((term) => [
        term.querySelectorAll('tr').length,
        term.querySelector('th[scope="rowgroup"]')?.getAttribute('rowspan'),
        term.querySelector('th[scope="rowgroup"]')?.textContent,
      ]),
    ).toEqual([
      [2, '2', '1º tri.'],
      [2, '2', '2º tri.'],
      [2, '2', '3º tri.'],
    ]);
    expect(host.textContent).not.toContain('Operação não concluída');
    expect(host.textContent).not.toMatch(/Linha do tempo|Fechamentos preservados|snapshot/iu);
    expect(host.textContent).not.toMatch(/Conselho anterior|ano anterior|catálogo legado/iu);
    expect(host.textContent).not.toMatch(RETIRED_TEXT);
    expect(host.querySelectorAll('[draggable="true"]')).toHaveLength(0);
    // The class button says where the class stands, with counts and no words.
    expect(tally('6A')?.getAttribute('aria-label')).toBe('2 pendentes');
    expect(tally('6A')?.textContent).toBe('2');
    // The classes are independent buttons, not tabs, and the open one is the pressed one.
    expect(group()?.contains(classButton('6A')!)).toBe(true);
    expect(classButton('6A')?.type).toBe('button');
    expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('true');
    expect(classButton('6A')?.getAttribute('data-selected')).toBe('true');
    expect(
      host.querySelectorAll('[role="tab"], [role="tablist"], .school-class-tabs'),
    ).toHaveLength(0);
    // No form is left on the page.
    expect(
      host.querySelectorAll('[data-slot="select"], textarea, input[type="number"]'),
    ).toHaveLength(0);
  }, 15_000);

  it('names the page and its parts for who navigates by landmarks and groups', async () => {
    await openJourney();
    // The page is named by its own heading, and brings no landmark of its own inside the Centro's.
    const page = host.querySelector('section[aria-labelledby]');
    const heading = host.querySelector(`#${page?.getAttribute('aria-labelledby')}`);
    expect(heading?.tagName).toBe('H2');
    expect(heading?.textContent).toBe('Conselho de Classe');
    expect(page?.hasAttribute('aria-label')).toBe(false);
    expect(host.querySelectorAll('main')).toHaveLength(0);
    expect(host.querySelector('.council-layout__student > .council-stage')).not.toBeNull();
    // A name is only read on something with a role.
    expect(
      all('[aria-label]:is(div, span)')
        .filter((item) => !item.hasAttribute('role'))
        .map((item) => item.getAttribute('aria-label')),
    ).toEqual([]);
    expect(all('fieldset').map((item) => item.getAttribute('aria-label'))).toEqual([
      'Turmas do Conselho',
      'Totais da escola no Conselho',
      'Fila do Conselho',
    ]);
  }, 15_000);

  it('asks for the classes once on entering the tab, whole, and then only for the class', async () => {
    await openJourney();
    expect(requests).toEqual([
      { contractVersion: 3, operation: 'classes', year, whole: true, recorded: true },
      { contractVersion: 3, operation: 'workspace', year, classId: 10 },
    ]);
  }, 15_000);

  it('closes the open class when it is pressed again, back to asking for one', async () => {
    await openJourney();
    await openClass('6A');
    await waitFor(() => queue() === null);
    // The school's counts are of every class: they stay.
    expect(summary()).not.toBeNull();
    expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('.council-stage')).toBeNull();
    expect(host.textContent).toContain('Escolha uma turma para abrir a pauta');
    // Closing reads nothing; opening it again reads the class once more.
    expect(sent('workspace')).toHaveLength(1);
    await openClass('6A');
    await waitFor(() => queue() !== null);
    expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('true');
    expect(sent('workspace')).toHaveLength(2);
  }, 15_000);

  it('offers to start the vote on the phones, and no button to open or close a meeting', async () => {
    await openJourney();
    expect(meeting()?.textContent).toContain('Abrir votação');
    for (const gone of ['Abrir reunião', 'Fechar reunião', 'Reabrir reunião'])
      expect(button(gone)).toBeUndefined();
    // Nothing recorded: the clearings are there, turned off.
    for (const clearing of ['Zerar turma', 'Zerar escola'])
      expect(button(clearing)?.disabled).toBe(true);
    // Without the room nothing is voted, and nothing opens the class's meeting.
    expect(host.querySelector('.council-live-ballot')).toBeNull();
    expect(sent('open')).toHaveLength(0);
    expect(host.textContent).not.toMatch(RETIRED_TEXT);
  }, 15_000);

  it('opens the meeting of the class on screen by itself while the room goes on, also after it was cleared', async () => {
    liveRoom = runningRoom();
    await openJourney();
    await waitFor(() => sent('open').length === 1);
    expect(sent('open')).toEqual([{ contractVersion: 3, operation: 'open', year, classId: 10 }]);
    await waitFor(() => more()?.disabled === false);
    // The meeting opened by itself: nothing to clear yet.
    expect(button('Zerar turma')?.disabled).toBe(true);
    // A vote counted by hand in the room is something to clear.
    await press(more());
    await waitFor(() => button('Zerar turma')?.disabled === false);
    await click('Zerar turma');
    const confirm = () =>
      [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === 'Zerar');
    await waitFor(() => confirm() !== undefined);
    await press(confirm());
    await waitFor(() => sent('reset').length === 1);
    // The room forgot the class first; the class, back to not started, opens again by itself.
    expect(liveRequests.some((item) => item.operation === 'clear')).toBe(true);
    await waitFor(() => sent('open').length === 2);
    expect(current.session.state).toBe('open');
    await settle();
    expect(sent('open')).toHaveLength(2);
    // Cleared and open again: nothing to clear.
    await waitFor(() => button('Zerar turma')?.disabled === true);
  }, 15_000);

  it('puts the students back among the ones to decide once the class is cleared', async () => {
    const decided = cased(1, 'ALUNO DECIDIDO', 'eligible', { decision: { code: 1 } });
    current = workspace([decided, cased(3, 'ALUNA PENDENTE', 'eligible')], 'open');
    await openJourney();
    expect(board().map((item) => item.title)).toEqual(['A deliberar', 'Decididos']);
    await click('Zerar turma');
    const confirm = () =>
      [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === 'Zerar');
    await waitFor(() => confirm() !== undefined);
    current = workspace(
      current.students.map((item) => ({ ...item, decision: null, votes: null })),
      'not-opened',
    );
    await press(confirm());
    await waitFor(() => sent('reset').length === 1);
    await waitFor(() => board().length === 1);
    expect(board()[0]).toMatchObject({ title: 'A deliberar', count: '2' });
  }, 15_000);

  it('tries a refused opening only on the next reading of the class, never in a loop', async () => {
    liveRoom = runningRoom();
    openFails = true;
    await openJourney();
    await waitFor(() => sent('open').length === 1);
    await settle();
    await settle();
    expect(sent('open')).toHaveLength(1);
    expect(host.textContent).toContain(student.name);
    openFails = false;
    // Another reading of the class (here, choosing it again).
    await openClass('6A');
    await openClass('6A');
    await waitFor(() => sent('open').length === 2);
    await waitFor(() => current.session.state === 'open');
  }, 15_000);

  it('takes the groups of a class shown at once from its own reading, when it arrives', async () => {
    // The classes brought the class as it was read with them: the student still to be decided.
    const before = cased(1, 'ALUNO DECIDIDO DEPOIS', 'eligible');
    const decided = { ...before, decision: { code: 1 } as const };
    brought = workspace([before], 'open');
    current = workspace([decided], 'open');
    const gate = deferred();
    workspaceGate = gate.promise;
    await mount();
    await openClass('6A');
    // On screen at once, from what the classes brought.
    await waitFor(() => board().length > 0);
    expect(board()[0]).toMatchObject({ title: 'A deliberar', count: '1' });
    gate.resolve();
    await waitFor(() => board()[0]?.count === '0');
    expect(board()).toEqual([
      { title: 'A deliberar', count: '0', students: [] },
      { title: 'Decididos', count: '1', students: [`${decided.name}: Aprovado pelo Conselho`] },
    ]);
  }, 15_000);

  it('shows an open meeting with nobody pending as concluded, with what the Conselho decided', async () => {
    const passed = cased(1, 'ALUNO APROVADO NO CONSELHO', 'eligible', { decision: { code: 1 } });
    const failed = cased(3, 'ALUNA REPROVADA NO CONSELHO', 'eligible', { decision: { code: 2 } });
    const absent = cased(7, 'ALUNO REPROVADO POR FALTA', 'eligible', { decision: { code: 3 } });
    current = workspace([passed, failed, absent], 'open');
    await openJourney();
    expect(kpis()).toEqual(['3alunos', '3elegíveis', '0a deliberar', '3decididos']);
    expect(board()).toEqual([
      { title: 'A deliberar', count: '0', students: [] },
      {
        title: 'Decididos',
        count: '3',
        students: [
          `${passed.name}: Aprovado pelo Conselho`,
          `${failed.name}: Reprovado pelo Conselho`,
          `${absent.name}: Reprovado por falta`,
        ],
      },
    ]);
    expect(
      [passed, failed, absent].map(({ name }) => queueCard(name)?.getAttribute('data-mark')),
    ).toEqual(['approved', 'rejected', 'rejected']);
    expect(host.querySelector('.council-board__empty')?.textContent).toBe('Fila concluída');
    // The card says what was decided, in the colour of the decision.
    expect(situation()).toEqual(['strong:Aprovado pelo Conselho']);
    expect(card()?.getAttribute('data-tone')).toBe('success');
    await press(queueCard(failed.name));
    expect(situation()).toEqual(['strong:Reprovado pelo Conselho']);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    await press(queueCard(absent.name));
    expect(situation()).toEqual(['strong:Reprovado por falta']);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    // The absence is one of the rejected in the count of the class.
    expect(tally('6A')?.getAttribute('aria-label')).toBe('1 aprovado, 2 reprovados');
  }, 15_000);

  it('counts one student in the singular and draws no arrows or dots for a queue of one', async () => {
    const alone = cased(1, 'ALUNO SINTETICO', 'eligible', { decision: { code: 1 } });
    current = workspace([alone], 'not-opened', 0);
    await openJourney();
    expect(kpis()).toEqual(['1aluno', '1elegível', '0a deliberar', '1decidido']);
    expect(deck()).toEqual({ cards: ['ALUNO SINTETICO'], before: false, after: false });
    expect(host.querySelector('.council-pager')).toBeNull();
    // Decided: there is something to clear.
    expect(button('Zerar turma')?.disabled).toBe(false);
    expect(button('Zerar escola')?.disabled).toBe(false);
  }, 15_000);

  it('shows for information the students already failed (N/C, the regimento), and deliberates on a recovery still to be recorded', async () => {
    // Even a decision that came with a student the sheet fails would not show.
    const repeated = { ...repeat, decision: { code: 1 as const } };
    current = workspace([student, noShow, repeated, recoveryPending]);
    await openJourney();
    // Who is deliberated on: the eligible student and the one with the recovery to be recorded.
    expect(kpis()).toEqual(['4alunos', '2elegíveis', '2a deliberar', '0decididos']);
    expect(tally('6A')?.getAttribute('aria-label')).toBe('2 pendentes');
    expect(board()).toEqual([
      {
        title: 'Para conhecimento',
        count: '2',
        students: [
          `${noShow.name}: Reprovado por não comparecimento`,
          `${repeated.name}: Reprovado`,
        ],
      },
      {
        title: 'A deliberar',
        count: '2',
        students: [`${student.name}: A deliberar`, `${recoveryPending.name}: A deliberar`],
      },
    ]);
    // Only for information, whatever was once decided about the student.
    expect(queueCard(repeated.name)?.getAttribute('data-mark')).toBe('informed');
    expect(dots().map((dot) => dot.getAttribute('data-kind'))).toEqual([
      'informed',
      'informed',
      'pending',
      'pending',
    ]);

    await press(queueCard(noShow.name));
    expect(card()?.getAttribute('aria-label')).toBe(noShow.name);
    expect(situation()).toEqual(['strong:Reprovado por não comparecimento']);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    // N/C stands for the mark; with no recovery total, the year's total is the one of the terms.
    expect(report().slice(1, 3)).toEqual([
      ['1º tri.', 'Nota', '10,0', '20,0'],
      ['REC', 'N/C', ''],
    ]);
    expect(report().at(-1)).toEqual(['Nota final', '34,75', '75,0']);
    expect(marks()).toContain('not-classified:N/C');
    expect(card()?.querySelector('.council-report th[data-failed]')?.textContent).toBe(
      'MATEMATICA (não aprovado)',
    );
    // N/C is not a mark below the minimum: it says so by itself.
    expect(spoken()).not.toContain('N/C (abaixo do mínimo)');

    await press(queueCard(repeated.name));
    // The regimento says how far the year went: its recoveries against the year's limit.
    expect(situation()).toEqual(['strong:Reprovado', 'span:21 recuperações (limite 18)']);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    expect(report()[2]).toEqual(['REC', 'R/R', '']);
    expect(marks()).toContain('below:R/R');
    // Nor is R/R: only a number is said to be below the minimum.
    expect(spoken()).not.toContain('R/R (abaixo do mínimo)');
    expect(card()?.querySelector('.council-report th[data-failed]')?.textContent).toBe(
      'MATEMATICA (não aprovado)',
    );
    expect(host.textContent).not.toContain('Aprovado pelo Conselho');

    await press(queueCard(recoveryPending.name));
    expect(situation()).toEqual(['strong:Recuperação pendente']);
    expect(card()?.getAttribute('data-tone')).toBe('warning');
    // The REC the student owes has a mark of its own and no number; its column is tinted too.
    const owed = [...(card()?.querySelectorAll('.council-report [data-level="pending"]') ?? [])];
    expect(
      owed.map((item) => [item.getAttribute('role'), item.getAttribute('aria-label')]),
    ).toEqual([
      ['img', 'Recuperação ainda não lançada'],
      ['img', 'Recuperação ainda não lançada'],
    ]);
    expect(report()[2]).toEqual(['REC', '', '']);
    expect(report().at(-1)).toEqual(['Nota final', '34,75', '75,0']);
    expect(
      [...(card()?.querySelectorAll('.council-report thead th[data-failed]') ?? [])].map(
        (cell) => cell.textContent,
      ),
    ).toEqual(['MATEMATICA (recuperação pendente)']);
    expect(spoken().filter((cell) => cell?.includes('não aprovado'))).toEqual([]);
  }, 15_000);

  it('marks with the dot the marks of who did not do some assessment', async () => {
    const partial = { state: 'partial' as const };
    const missed = {
      ...student,
      components: [
        {
          ...mathematics,
          terms: [
            { ...mathematics.terms[0], ...partial },
            mathematics.terms[1],
            mathematics.terms[2],
          ],
        } satisfies Component,
        { ...portuguese, annual: { ...portuguese.annual, ...partial } },
      ],
    };
    current = workspace([missed]);
    await openJourney();
    const dotted = [...(card()?.querySelectorAll('.council-report [data-partial]') ?? [])];
    // The term's own mark and, with no recovery, the year's; Matemática's year is the recovery's.
    expect(dotted.map(drawn)).toEqual(['10,0', '75,0']);
    expect(dotted.map((item) => item.textContent)).toEqual([
      '10,0 (parcial) (abaixo do mínimo)',
      '75,0 (parcial)',
    ]);
  }, 15_000);

  it('shows for information who is above the limit or lost one after the previous Conselho, and votes on who still has only a recovery blank', async () => {
    current = workspace([student, aboveLimit, previousCouncil, previousPending]);
    await openJourney();
    expect(board()).toEqual([
      {
        title: 'Para conhecimento',
        count: '2',
        students: [`${aboveLimit.name}: Reprovado`, `${previousCouncil.name}: Reprovado`],
      },
      {
        title: 'A deliberar',
        count: '2',
        students: [`${student.name}: A deliberar`, `${previousPending.name}: A deliberar`],
      },
    ]);
    await press(queueCard(aboveLimit.name));
    expect(situation()).toEqual([
      'strong:Reprovado',
      'span:3 disciplinas abaixo do mínimo (limite 2)',
    ]);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    await press(queueCard(previousCouncil.name));
    expect(situation()).toEqual(['strong:Reprovado', 'span:Por causa do conselho anterior']);
    expect(card()?.getAttribute('data-tone')).toBe('danger');
    // Still able to pass the recovery: pending, not failed.
    await press(queueCard(previousPending.name));
    expect(situation()).toEqual([
      'strong:Recuperação pendente',
      'span:Aprovado no conselho anterior',
    ]);
    expect(card()?.getAttribute('data-tone')).toBe('warning');
  }, 15_000);

  it('lists a class with students only for information, with no count and nothing to clear', async () => {
    current = workspace([noShow]);
    await openJourney();
    // Nothing to count in the button, and nobody to deliberate on; the meeting, which covers every
    // class, stays.
    expect(classButtons().map(labelOf)).toEqual(['6A']);
    expect(tally('6A')).toBeNull();
    expect(button('Abrir votação')).toBeDefined();
    expect(button('Zerar turma')?.disabled).toBe(true);
    expect(kpis()).toEqual(['1aluno', '0elegíveis', '0a deliberar', '0decididos']);
    expect(board()).toEqual([
      {
        title: 'Para conhecimento',
        count: '1',
        students: [`${noShow.name}: Reprovado por não comparecimento`],
      },
    ]);
    expect(host.textContent).not.toContain('Fila concluída');
    expect(situation()).toEqual(['strong:Reprovado por não comparecimento']);
  }, 15_000);

  it('moves through the queue with one card, the others drawn behind at their side', async () => {
    const names = ['PRIMEIRO', 'SEGUNDO', 'TERCEIRO', 'QUARTO', 'QUINTO', 'SEXTO'].map(
      (name) => `ALUNO ${name}`,
    );
    // Given out of order: the pile follows the queue, for information, pending and decided.
    current = workspace([
      cased(1, names[0]!, 'failed-no-show'),
      cased(6, names[5]!, 'eligible', { decision: { code: 2 } }),
      cased(3, names[2]!, 'eligible'),
      cased(2, names[1]!, 'failed-repeat'),
      cased(4, names[3]!, 'eligible'),
      cased(5, names[4]!, 'recovery-pending'),
    ]);
    await openJourney();
    // One card, the first of the queue; the students after it are drawn behind at the right.
    expect(deck()).toEqual({ cards: [names[0]], before: false, after: true });
    // No arrows: the students are chosen in the queue at the right.
    // The dots are a shortcut for the mouse: out of the reading and of the keyboard's way.
    const pager = host.querySelector('.council-pager');
    expect(pager?.getAttribute('aria-hidden')).toBe('true');
    expect(pager?.hasAttribute('role') || pager?.hasAttribute('aria-label')).toBe(false);
    expect(dots()).toHaveLength(names.length);
    for (const dot of dots()) {
      expect(dot.tabIndex).toBe(-1);
      expect(dot.hasAttribute('aria-label') || dot.hasAttribute('aria-current')).toBe(false);
    }
    expect(dots().map((dot) => dot.getAttribute('data-kind'))).toEqual([
      'informed',
      'informed',
      'pending',
      'pending',
      'pending',
      'decided',
    ]);
    expect(currentDot()).toEqual([0]);

    await press(queueCard(names[1]!));
    expect(deck()).toEqual({ cards: [names[1]], before: true, after: true });
    expect(currentDot()).toEqual([1]);
    // The queue marks the same student.
    expect(queueCard(names[1]!)?.getAttribute('aria-pressed')).toBe('true');
    expect(queueCard(names[0]!)?.getAttribute('aria-pressed')).toBe('false');

    // A dot leads straight to its student: here, the last of the queue.
    await press(dots().at(-1));
    expect(deck()).toEqual({ cards: [names[5]], before: true, after: false });
    expect(currentDot()).toEqual([5]);
    expect(situation()).toEqual(['strong:Reprovado pelo Conselho']);
    await press(queueCard(names[4]!));
    expect(card()?.getAttribute('aria-label')).toBe(names[4]);
    expect(currentDot()).toEqual([4]);
    // Choosing in the queue moves the pile too.
    await press(queueCard(names[1]!));
    expect(card()?.getAttribute('aria-label')).toBe(names[1]);
    expect(situation()).toEqual(['strong:Reprovado', 'span:18 recuperações (limite 18)']);
    // Moving through the students reads nothing again.
    expect(sent('workspace')).toHaveLength(1);
  }, 15_000);

  it('gives a button only to the classes with somebody for the Conselho, and reads the counts aloud', async () => {
    listed = [
      { id: 31, label: '7A', tally: counts(2, 1, 3) },
      { id: 32, label: '7B', tally: counts(1, 0, 0) },
      { id: 33, label: '7C', tally: counts(0, 2, 1, 4) },
      // Nobody for the Conselho: no button.
      { id: 34, label: '7D', tally: counts(0, 0, 0) },
      // The reading of this class failed: it comes without its count and stays listed.
      { id: 35, label: '7E' },
      // Only students for information: listed, with nothing to count.
      { id: 36, label: '7F', tally: counts(0, 0, 0, 2) },
    ];
    await mount();
    await showClasses();
    await waitFor(() => classButtons().length > 0);
    expect(classButtons().map(labelOf)).toEqual(['7A', '7B', '7C', '7E', '7F']);
    // The button shows how many are still to decide, or a check once none is; read aloud, every count.
    const read = (label: string) => ({
      label: tally(label)?.getAttribute('aria-label'),
      shown: tally(label)?.textContent,
      done: tally(label)?.hasAttribute('data-done'),
    });
    expect(read('7A')).toEqual({
      label: '2 aprovados, 1 reprovado, 3 pendentes',
      shown: '3',
      done: false,
    });
    expect(read('7B')).toEqual({ label: '1 aprovado', shown: '', done: true });
    // The students only for information are not counted in the button.
    expect(read('7C')).toEqual({ label: '2 reprovados, 1 pendente', shown: '1', done: false });
    expect(tally('7E')?.hasAttribute('data-unavailable')).toBe(true);
    expect(read('7E')).toEqual({ label: 'Contagem indisponível', shown: '', done: false });
    expect(tally('7F')).toBeNull();
    expect(classButton('7F')?.textContent).toBe('7F');
    // A class could not be read: the school's sum would come short, so it is not given.
    expect(kpis()).toEqual(['—alunos', '—elegíveis', '—a deliberar', '—decididos']);
    for (const item of classButtons()) {
      expect(item.querySelector('.council-tally')?.getAttribute('role') ?? 'img').toBe('img');
      expect(item.getAttribute('aria-pressed')).toBe('false');
    }
    // Nothing holds the place of a count or marks a class with nobody for the Conselho.
    expect(
      host.querySelectorAll(
        '[data-reading], [data-none], [aria-label="Nenhum elegível"], [role="tab"]',
      ),
    ).toHaveLength(0);
    expect(host.textContent).not.toMatch(RETIRED_TEXT);
    // With classes listed and none open, the page asks for one.
    expect(host.textContent).toContain('Escolha uma turma para abrir a pauta');
    expect(host.textContent).not.toContain('Nenhuma turma com alunos para o Conselho');
    expect(sent('classes')).toHaveLength(1);
  }, 15_000);

  it('says so when the year has no class with students for the Conselho', async () => {
    listed = [{ id: 34, label: '7D', tally: counts(0, 0, 0) }];
    await mount();

    await waitFor(
      () => host.textContent?.includes('Nenhuma turma com alunos para o Conselho') === true,
    );
    expect(group()).toBeNull();
    expect(classButtons()).toHaveLength(0);
    expect(host.textContent).not.toContain('Escolha uma turma para abrir a pauta');
    expect(host.textContent).not.toContain('Operação não concluída');
    expect(button('Tentar novamente')).toBeUndefined();
  }, 15_000);

  it('takes the open class off the list when its reading comes back with nobody for the Conselho', async () => {
    listed = [
      { id: 10, label: '6A' },
      { id: 31, label: '7A', tally: counts(0, 0, 1) },
    ];
    await mount();
    await showClasses();
    await waitFor(() => classButton('6A') !== undefined);
    // A grade was corrected after the classes were read.
    current = workspace([]);
    await openClass('6A');
    await waitFor(() => classButton('6A') === undefined);
    expect(classButtons().map(labelOf)).toEqual(['7A']);
    expect(classButton('7A')?.getAttribute('aria-pressed')).toBe('false');
    expect(kpis()).toEqual(['1aluno', '1elegível', '1a deliberar', '0decididos']);
    expect(button('Zerar turma')?.disabled).toBe(true);
    expect(queue()).toBeNull();
    expect(host.querySelector('.council-stage')).toBeNull();
    expect(host.textContent).toContain('Escolha uma turma para abrir a pauta');
    expect(host.textContent).not.toMatch(RETIRED_TEXT);
    expect(host.textContent).not.toContain('Operação não concluída');
    // The class left without the classes being asked for again.
    expect(sent('classes')).toHaveLength(1);
  }, 15_000);

  it('offers to try again when the classes could not be read, and reads them again', async () => {
    classesFail = 'unavailable';
    await mount();
    await waitFor(() => host.textContent?.includes('Operação não concluída') === true);
    expect(host.textContent).toContain('O Conselho está temporariamente indisponível');
    expect(classButtons()).toHaveLength(0);
    // A failed reading is not a year without classes.
    expect(host.textContent).not.toContain('Nenhuma turma com alunos para o Conselho');
    classesFail = false;
    await click('Tentar novamente');
    await showClasses();
    await waitFor(() => classButton('6A') !== undefined);
    expect(host.textContent).not.toContain('Operação não concluída');
    expect(button('Tentar novamente')).toBeUndefined();
    expect(sent('classes')).toHaveLength(2);
  }, 15_000);

  it('says that there is too much to read at once when the year or the class is too large', async () => {
    classesFail = 'scope-too-large';
    await mount();
    await waitFor(() => host.textContent?.includes('Operação não concluída') === true);
    expect(host.textContent).toContain('Há turmas ou alunos demais para ler de uma vez.');
    expect(host.textContent).not.toContain('A turma é grande demais');
    expect(button('Tentar novamente')).toBeDefined();
  }, 15_000);

  it('reads the open class again, and not the classes, when its reading failed', async () => {
    workspaceFails = true;
    await mount();
    await openClass('6A');
    await waitFor(() => host.textContent?.includes('Operação não concluída') === true);
    expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('true');
    expect(queue()).toBeNull();
    workspaceFails = false;
    await click('Tentar novamente');
    await waitFor(() => queue() !== null);
    expect(host.textContent).not.toContain('Operação não concluída');
    expect(sent('workspace')).toHaveLength(2);
    expect(sent('classes')).toHaveLength(1);
  }, 15_000);

  it('shows the classes read before at once on coming back to the tab, then replaces them', async () => {
    await mount();
    await showClasses();
    await waitFor(() => classButton('6A') !== undefined);
    await unmount();
    listed = [...listed, { id: 61, label: '9B', tally: counts(0, 0, 2) }];
    const reading = deferred();
    classesGate = reading.promise;
    await mount();
    // The new reading is still on its way: the classes read before are there to show at once.
    await showClasses();
    expect(classButtons().map(labelOf)).toEqual(['6A']);
    expect(tally('6A')?.getAttribute('aria-label')).toBe('1 pendente');
    await act(async () => reading.resolve());
    await waitFor(() => classButton('9B') !== undefined);
    expect(classButtons().map(labelOf)).toEqual(['6A', '9B']);
    expect(sent('classes')).toHaveLength(2);
  }, 15_000);

  it('offers no vote while the classes are still being read', async () => {
    const reading = deferred();
    classesGate = reading.promise;
    await mount();
    const start = () => host.querySelector('.council-room-start');
    expect(start()).toBeNull();
    expect(host.querySelector('.council-side')).toBeNull();
    await act(async () => reading.resolve());
    // Read, the vote is offered in the room, with the eye beside it; the column stays hidden.
    await waitFor(() => start() !== null);
    expect(start()?.textContent).toContain('Abrir votação');
    expect(eye()).not.toBeNull();
    expect(host.querySelector('.council-side')).toBeNull();
  }, 15_000);

  it('reopens after a reload the class that was open in the tab', async () => {
    keepView({ year, classId: 10 });
    await mount();
    await waitFor(() => queue() !== null);
    expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('true');
    expect(host.textContent).toContain(student.name);
    // The class was read once the classes said it is still one of them.
    expect(requests).toEqual([
      { contractVersion: 3, operation: 'classes', year, whole: true, recorded: true },
      { contractVersion: 3, operation: 'workspace', year, classId: 10 },
    ]);
  }, 15_000);

  it('does not reopen a class kept for another year or one that is no longer listed', async () => {
    for (const kept of [
      { year: year - 1, classId: 10 },
      { year, classId: 99 },
    ]) {
      keepView(kept);
      await mount();
      // No class reopened: the room with the vote and the eye, the classes hidden.
      await waitFor(() => eye() !== null);
      await settle();
      expect(classButtons()).toHaveLength(0);
      await showClasses();
      expect(host.textContent).toContain('Escolha uma turma');
      expect(classButton('6A')?.getAttribute('aria-pressed')).toBe('false');
      expect(queue()).toBeNull();
      await unmount();
    }
    expect(sent('workspace')).toHaveLength(0);
  }, 15_000);

  it('closes the class of another year when the year changes', async () => {
    // The catalogue lists the years from the newest; the first one is the year in use.
    years = [year, year - 1];
    let selectYear: (next: number) => void = () => {};
    const Probe = () => {
      const scope = useGradebookYear();
      useEffect(() => {
        if (scope) selectYear = scope.selectYear;
      }, [scope]);
      return null;
    };
    await mount(createElement(Probe));
    await openClass('6A');
    await waitFor(() => queue() !== null);
    listed = [{ id: 51, label: '9A', tally: counts(1, 0, 1) }];
    await act(async () => selectYear(year - 1));
    await waitFor(() => classButton('9A') !== undefined);
    expect(classButtons().map(labelOf)).toEqual(['9A']);
    expect(classButton('9A')?.getAttribute('aria-pressed')).toBe('false');
    expect(queue()).toBeNull();
    expect(host.textContent).toContain('Escolha uma turma para abrir a pauta');
    // The other year was asked only for its classes.
    expect(requests.filter((request) => request.year === year - 1)).toEqual([
      { contractVersion: 3, operation: 'classes', year: year - 1, whole: true, recorded: true },
    ]);
  }, 15_000);
});

describe('relational Council V3 class switch', () => {
  it('keeps the panel while another class is read, with placeholders in place of its students, and shows a class seen before at once', async () => {
    listed = [
      { id: 10, label: '6A' },
      { id: 11, label: '6B', tally: counts(0, 0, 1) },
    ];
    const other = cased(21, 'ALUNA DA OUTRA TURMA', 'eligible');
    const first = current;
    const second = {
      ...workspace([other]),
      classGroup: { id: 11, label: '6B', name: '6º ANO B' },
    };
    await openJourney();
    const side = host.querySelector('.council-side');
    const reading = deferred();
    workspaceGate = reading.promise;
    current = second;
    await openClass('6B');
    // The class before stays, its layout too; only its students wait. The school's counts are of
    // every class: nothing in them waits.
    const placeholders = () => all('.council-queue__skeleton');
    expect(host.querySelector('.council-side')).toBe(side);
    expect(kpis()).toEqual(['2alunos', '2elegíveis', '2a deliberar', '0decididos']);
    expect(placeholders()).toHaveLength(1);
    expect(all('.council-queue__student')).toHaveLength(1);
    expect(queueCard(student.name)).toBeUndefined();
    expect(host.textContent).not.toContain('Carregando');
    await act(async () => reading.resolve());
    await waitFor(() => queueCard(other.name) !== undefined);
    expect(placeholders()).toHaveLength(0);
    expect(card()?.getAttribute('aria-label')).toBe(other.name);
    // Back to the first class: on screen at once, read again quietly.
    workspaceGate = deferred().promise;
    current = first;
    await openClass('6A');
    expect(queueCard(student.name)).toBeDefined();
    expect(placeholders()).toHaveLength(0);
    expect(sent('workspace').filter((item) => item.classId === 10)).toHaveLength(2);
  }, 15_000);
});

describe('relational Council V3 votes', () => {
  const reasons = () =>
    all('.council-reasons > button')
      .map((item) => item.textContent)
      .filter((text) => text !== 'Limpar votação');
  const counted = () => all('.council-live-score__total > output').map((item) => item.textContent);

  it('lets a result the room no longer holds go without a word', async () => {
    current = workspace([student, cased(2, 'ALUNA SEGUNDA', 'eligible')]);
    liveRoom = runningRoom();
    liveSuperseded = true;
    await openJourney();
    await waitFor(() => more()?.disabled === false);
    await press(more());
    await waitFor(() => counted()[0] === '1');
    await click('Mostrar resultado');
    await waitFor(() => sent('vote').length === 1);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(host.textContent).not.toMatch(/Operação não concluída/u);
  });

  it('says nothing while a result of the room waits to be recorded again', async () => {
    current = workspace([student, cased(2, 'ALUNA SEGUNDA', 'eligible')]);
    liveRoom = runningRoom();
    liveUnavailable = true;
    await openJourney();
    await waitFor(() => more()?.disabled === false);
    await press(more());
    await waitFor(() => counted()[0] === '1');
    await click('Mostrar resultado');
    await waitFor(() => sent('vote').length === 1);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(host.textContent).not.toMatch(/Operação não concluída/u);
    // Once the room can be asked again, the result is recorded.
    liveUnavailable = false;
    // The bridge tries again 3 s later.
    await new Promise((resolve) => setTimeout(resolve, 3_500));
    await waitFor(() => sent('vote').length === 2);
  });

  it('says the Conselho is unavailable once a result of the room fails again and again', async () => {
    current = workspace([student, cased(2, 'ALUNA SEGUNDA', 'eligible')]);
    liveRoom = runningRoom();
    liveUnavailable = true;
    await openJourney();
    await waitFor(() => more()?.disabled === false);
    await press(more());
    await waitFor(() => counted()[0] === '1');
    await click('Mostrar resultado');
    await waitFor(() => sent('vote').length === 1);
    expect(host.textContent).not.toMatch(/Operação não concluída/u);
    // Tried again 3 s and 6 s later: the third failure is told.
    await new Promise((resolve) => setTimeout(resolve, 9_800));
    await waitFor(() => sent('vote').length >= 3);
    expect(host.textContent).toMatch(/temporariamente indisponível/u);
    // The next one gets through: the screen says nothing any more.
    liveUnavailable = false;
    await new Promise((resolve) => setTimeout(resolve, 9_500));
    await waitFor(() => !/temporariamente indisponível/u.test(host.textContent ?? ''));
  }, 30_000);

  it('votes only while the room goes on, and records the result only once it is shown', async () => {
    current = workspace([student, cased(2, 'ALUNA SEGUNDA', 'eligible'), recoveryPending]);
    liveRoom = runningRoom();
    await openJourney();
    await waitFor(() => more()?.disabled === false);
    // The student on top is deliberated on: the two counts, and absence among the reasons.
    expect(reasons()).toEqual(['Reprovar por falta']);
    expect(button('Limpar votação')).toBeUndefined();
    // Two taps in a row are two votes of the Centro, sent to the room; nothing is written to the
    // Conselho.
    await press(more());
    await press(more());
    await waitFor(() => counted()[0] === '2');
    expect(liveRequests.filter((item) => item.operation === 'unknown')).toHaveLength(2);
    expect(sent('vote')).toHaveLength(0);
    // Not shown yet: the card has no colour, nor has the score.
    expect(card()?.hasAttribute('data-outcome')).toBe(false);
    expect(host.querySelector('.council-live-score')?.hasAttribute('data-outcome')).toBe(false);
    await click('Mostrar resultado');
    await waitFor(() => sent('vote').length === 1);
    expect(sent('vote').at(-1)).toEqual({
      contractVersion: 3,
      operation: 'vote',
      year,
      classId: 10,
      studentId: 1,
      approve: 2,
      reject: 0,
      live: { code: expect.any(String) },
    });
    await waitFor(() => card()?.getAttribute('data-outcome') === 'approved');
    // Shown, the Centro still votes (someone without a phone, a tie without a director), and the
    // new result is recorded.
    expect(more()?.disabled).toBe(false);
    await press(more());
    await waitFor(() => sent('vote').length === 2);
    expect(sent('vote').at(-1)).toMatchObject({ studentId: 1, approve: 3, reject: 0 });
    // Decided, the student keeps its place at the top of the queue, with the mark of it.
    await waitFor(() => queueCard(student.name)?.getAttribute('data-mark') === 'approved');
    expect(all('.council-queue__student')[0]).toBe(queueCard(student.name));
    expect(kpis()).toEqual(['3alunos', '3elegíveis', '2a deliberar', '1decidido']);
    // From one student to the next beside the vote, and back.
    const step = (label: string) =>
      host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
    expect(step('Aluno anterior')?.disabled).toBe(true);
    await press(step('Próximo aluno'));
    await waitFor(() => card()?.getAttribute('aria-label') === 'ALUNA SEGUNDA');
    await press(step('Aluno anterior'));
    await waitFor(() => card()?.getAttribute('aria-label') === student.name);
    await waitFor(() => button('Limpar votação')?.disabled === false);
    // Clearing takes it all away, in the room first.
    await click('Limpar votação');
    await waitFor(() => sent('reason').length === 1);
    expect(liveRequests.filter((item) => item.operation === 'clear')).toHaveLength(1);
    expect(sent('reason').at(-1)).toEqual({
      contractVersion: 3,
      operation: 'reason',
      year,
      classId: 10,
      studentId: 1,
      reason: null,
    });
    await waitFor(() => card()?.hasAttribute('data-outcome') === false);
    expect(sent('vote')).toHaveLength(2);
    // A student whose recovery is blank may also be recorded as missed; the regimento is
    // calculated, never recorded.
    await press(queueCard(recoveryPending.name));
    await waitFor(() => reasons().length === 2);
    expect(reasons()).toEqual(['Reprovar por falta', 'Reprovar por não comparecimento à prova']);
  }, 15_000);
});
