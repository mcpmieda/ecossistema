import { performanceAnalyticsFixtureV6 } from './performance-analytics-fixture-v6';
import { requestPerformanceAnalyticsV6 } from '../../../src/features/gradebook/performance/performance-analytics-client-v6';
// @vitest-environment jsdom
import { act, createElement } from 'react';
import { buildPerformanceAnalysisV3 } from '../../../server/gradebook/application/read-models/performance/performance-analysis-v3';
import {
  projectPerformanceFactsV2,
  EMPTY_PERFORMANCE_CLOSING_V2,
} from '../../../server/gradebook/application/results/relational-performance-facts-v2';
import { performanceAnalysisRequestSchemaV3 } from '../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import { buildPerformanceDashboardOverviewV5 } from '../../../server/gradebook/application/read-models/performance/performance-dashboard-v5';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GradebookWorkspaceShell } from '../../../src/platform/gradebook-workspace-shell';
import { forgetPerformanceV1 } from '../../../src/features/gradebook/performance/performance-memory-v1';
import { forgetStudentRecordsV1 } from '../../../src/features/gradebook/records/student-records-read-v1';
import { notifyLiveChangeV1 } from '../../../src/shared/live-data/live-refresh-v1';
import { requestRelationalPerformanceV2 } from '../../../src/features/gradebook/performance/relational-performance-client-v2';
import {
  performanceResponseMatchesV2,
  performanceResponseSchemaV2,
  type PerformanceRequestV2,
  type PerformanceStatusV2,
} from '../../../shared/gradebook-contracts/performance/relational-performance-v2';

const context = { year: 2026, minimumApprovalMilli: 60000, maxCouncilComponents: 2 };
const common = {
  transportVersion: 2,
  state: 'ready',
  context,
  readAt: '2026-05-01T12:00:00.000Z',
  authority: 'calculated-preview',
};
const offering = {
  id: 10,
  subject: { id: 1, label: 'MATEMATICA SINTETICA' },
  teacher: { id: 1, label: 'DOCENTE SINTETICO' },
};
const cell = {
  offerId: 10,
  valueMilli: 24000,
  maximumMilli: 30000,
  state: 'complete',
  level: 'at-or-above',
  sourceReferenceMilli: 24000,
  sourceComparison: 'match',
  recoveryApplicable: false,
};
const student = {
  id: 1,
  name: 'ALUNO SINTETICO',
  number: 1,
  status: null,
  statusLabel: 'Em curso',
  indicatorEligible: true,
};
const row = {
  student,
  calculatedAnnual: {
    state: 'in-progress',
    label: 'EM CURSO',
    councilEligibility: 'not-applicable',
    councilBlock: null,
  },
  formalCouncilDecision: null,
  cells: [cell],
};
/** A recovery still to come, and one that does not apply in that trimester. */
const pendingRecovery = {
  ...cell,
  valueMilli: null,
  state: 'recovery-pending',
  level: 'not-classified',
  sourceReferenceMilli: null,
  sourceComparison: 'unavailable',
  recoveryApplicable: true,
};
const noRecovery = { ...pendingRecovery, state: 'not-applicable', recoveryApplicable: false };
/** The recovery of the student's component, by trimester and its total, as the server sends it. */
let detailRecovery: { terms: unknown[]; total: unknown };
const belowCell = {
  ...cell,
  valueMilli: 12000,
  state: 'partial',
  level: 'below',
  sourceReferenceMilli: 12000,
  sourceComparison: 'unavailable',
};
const belowStudent = {
  ...student,
  id: 2,
  name: 'OUTRO ALUNO SINTETICO',
  number: 2,
  status: 7,
  statusLabel: 'ESTAVA NO 6A',
};
const belowRow = { ...row, student: belowStudent, cells: [belowCell] };
const selected = { classGroup: { id: 10, label: 'A1' }, period: 1, mode: 'regular' };
const matrix = {
  ...common,
  ...selected,
  operation: 'matrix',
  offers: [offering],
  rows: [row, belowRow],
  statistics: {
    classRows: 2,
    visibleRows: 2,
    consideredCells: 2,
    completeCells: 1,
  },
};
const request: PerformanceRequestV2 = {
  transportVersion: 2,
  operation: 'matrix',
  year: 2026,
  classId: 10,
  period: 1,
  mode: 'regular',
  statuses: [null, 7],
};
const catalog = {
  ...common,
  operation: 'classes',
  statusOptions: [
    { value: null, label: 'Em curso' },
    { value: 7, label: 'Estava no' },
  ],
  classes: [{ id: 10, label: 'A1' }],
  nextOffset: null,
};
let root: Root | null = null;
let host: HTMLDivElement;
let mock: ReturnType<typeof vi.fn<typeof fetch>>;
let requests: Record<string, unknown>[];
const reply = (data: unknown, status = 200) => Response.json(data, { status });

const animationsDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
/** What each ResizeObserver is watching; jsdom has no layout, so a test delivers the measure. */
const measuring = new Map<{ measure: () => void }, Element>();
/** The browser's first measure of the open detail's trimesters, each 300px below the one before. */
async function measureTerms() {
  const boxes = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: Element,
  ) {
    const term = /^(\d)º trimestre$/.exec(this.getAttribute('aria-label') ?? '');
    return new DOMRect(0, term ? Number(term[1]) * 300 : 0, 0, 0);
  });
  await act(async () => {
    for (const [observer, target] of [...measuring])
      if (target.matches('[data-slot="drawer-body"] section')) observer.measure();
  });
  boxes.mockRestore();
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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
  measuring.clear();
  detailRecovery = {
    terms: [noRecovery, pendingRecovery, noRecovery],
    total: pendingRecovery,
  };
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(readonly measure: () => void) {}
      observe = (target: Element) => void measuring.set(this, target);
      unobserve = vi.fn();
      disconnect = () => void measuring.delete(this);
    },
  );
  requests = [];
  mock = vi.fn<typeof fetch>(async (_url, init) => {
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    requests.push(body);
    if (body.operation === 'bootstrap')
      return reply({
        contractVersion: 2,
        state: 'ready',
        operation: 'bootstrap',
        years: [context],
        currentYear: context.year,
      });
    if (body.operation === 'classes')
      return reply({ ...catalog, context: { ...context, year: body.year } });
    if (body.operation === 'analytics')
      return reply(
        performanceAnalyticsFixtureV6({
          year: Number(body.year),
          classId: Number(body.classId),
          period: body.period as 1 | 2 | 3 | 'annual',
        }),
      );
    if (body.operation === 'dashboard') return reply(dashboardFixture(body));
    if (body.operation === 'matrix')
      return reply({ ...matrix, period: body.period, mode: body.mode });
    if (body.operation === 'student-detail')
      return reply({
        ...common,
        ...selected,
        period: body.period,
        mode: body.mode,
        operation: 'student-detail',
        row,
        offers: [offering],
        trajectory: [
          {
            offerId: 10,
            terms: [cell, cell, cell],
            ...(body.recovery === true ? { recovery: detailRecovery } : {}),
          },
        ],
      });
    if (body.operation === 'cell-detail')
      return reply({
        ...common,
        ...selected,
        period: body.period,
        mode: body.mode,
        operation: 'cell-detail',
        student,
        offer: offering,
        // The component's year, asked by its window: the recoveries' total and, per trimester,
        // whether the class has its grades.
        ...(body.wholeYear === true ? { recoveryTotal: detailRecovery.total } : {}),
        // The year's total before the recoveries, asked apart (`yearTotals`).
        ...(body.yearTotals === true ? { yearTotal: cell } : {}),
        terms: ([1, 2, 3] as const).map((term) => ({
          term,
          ...(body.wholeYear === true ? { classGraded: true } : {}),
          showParallel: false,
          regular: cell,
          recovery: detailRecovery.terms[term - 1],
          quantitativeOriginalMilli: 12000,
          quantitativeConsideredMilli: 12000,
          qualitativeMilli: 12000,
          parallelMilli: null,
          parallelApplicable: false,
          instruments: [
            {
              slot: 1,
              label: `AVALIAÇÃO SINTÉTICA T${term}`,
              maximumMilli: 6750,
              valueMilli: 6000,
            },
          ],
        })),
      });
    throw new Error('unexpected-synthetic-request');
  });
  vi.stubGlobal('fetch', mock);
  host = document.createElement('div');
  document.body.appendChild(host);
  window.location.hash = '#/banco-de-notas?area=performance';
});
afterEach(async () => {
  if (root)
    await act(async () => {
      root!.unmount();
    });
  // Each test opens with nothing in the page's memory and no stamp known.
  forgetPerformanceV1();
  forgetStudentRecordsV1();
  root = null;
  host.remove();
  vi.unstubAllGlobals();
  if (animationsDescriptor)
    Object.defineProperty(Element.prototype, 'getAnimations', animationsDescriptor);
  else Reflect.deleteProperty(Element.prototype, 'getAnimations');
});
/** The window comes back: the readers on screen read again in the background. */
const windowReturns = () => act(async () => void window.dispatchEvent(new Event('focus')));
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
async function mount() {
  root = createRoot(host);
  await act(async () => {
    root!.render(createElement(GradebookWorkspaceShell));
  });
  await settle();
}
async function click(text: string) {
  const button = [...document.querySelectorAll<HTMLElement>('button,[role=tab]')].find(
    (element) => element.textContent === text,
  );
  if (!button) throw new Error(`missing-button:${text}`);
  await act(async () => {
    button.click();
  });
  await settle();
}
async function closeDetail() {
  const button = document.querySelector<HTMLButtonElement>('[aria-label="Fechar detalhe"]');
  expect(button).not.toBeNull();
  await act(async () => button!.click());
  await waitFor(() => document.querySelector('[data-slot="drawer-body"]') === null);
}
function selectRoot(label: string) {
  return (
    [...document.querySelectorAll<HTMLElement>('[data-slot="select"]')].find(
      (element) => element.querySelector('[data-slot="label"]')?.textContent === label,
    ) ?? null
  );
}
const modeTabs = () => document.querySelector('[role="tablist"][aria-label="Modo"]');
function selectedValue(label: string) {
  if (label === 'Período') {
    const key = document
      .querySelector('[role="tablist"][aria-label="Período"] [aria-selected="true"]')
      ?.getAttribute('data-key');
    return key === 'annual' ? 'Ano completo' : key ? `${key}º trimestre` : null;
  }
  return (
    selectRoot(label)?.querySelector<HTMLElement>('[data-slot="select-value"]')?.textContent ?? null
  );
}
async function select(label: string, value: string) {
  if (label === 'Período' || label === 'Modo') {
    // The period is a row of buttons in the header; the mode, one beside the lenses.
    const selector = `[role="tablist"][aria-label="${label}"] [data-key="${value}"]`;
    await waitFor(() => Boolean(document.querySelector(selector)));
    await act(async () => document.querySelector<HTMLElement>(selector)!.click());
    await settle();
    return;
  }
  if (label === 'Turma') {
    await waitFor(() =>
      Boolean(
        document.querySelector(
          `[role="tablist"][aria-label="Turmas de Desempenho"] [data-key="${value}"]`,
        ),
      ),
    );
    const tab = document.querySelector<HTMLElement>(
      `[role="tablist"][aria-label="Turmas de Desempenho"] [data-key="${value}"]`,
    )!;
    await act(async () => tab.click());
    await settle();
    return;
  }
  for (let attempt = 0; attempt < 100; attempt++) {
    const element = selectRoot(label)?.querySelector(
      'select',
    ) as unknown as HTMLSelectElement | null;
    if (
      element &&
      !element.disabled &&
      [...element.options].some((option) => option.value === value)
    )
      break;
    await settle();
  }
  const element = selectRoot(label)?.querySelector('select') as unknown as HTMLSelectElement | null;
  expect(element).not.toBeNull();
  await act(async () => {
    element!.value = value;
    element!.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await settle();
}
/** A second class whose reading waits for `release`, or fails when `fails` is set. */
function secondClass(read: 'analytics' | 'dashboard', fails = false) {
  const original = mock.getMockImplementation()!;
  const held: { release?: () => void } = {};
  mock.mockImplementation(async (url, init) => {
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    if (body.operation === 'classes') {
      requests.push(body);
      return reply({
        ...catalog,
        context: { ...context, year: body.year },
        classes: [...catalog.classes, { id: 20, label: 'B1' }],
      });
    }
    if (body.operation === read && body.classId === 20) {
      await new Promise<void>((resolve) => {
        held.release = resolve;
      });
      if (fails) {
        requests.push(body);
        return reply({ transportVersion: read === 'dashboard' ? 5 : 6, state: 'unavailable' });
      }
    }
    return original(url, init);
  });
  return held;
}
async function loaded() {
  await mount();
  // A cold module load (test run alone) can take longer than one settle to show the shell.
  await waitFor(() =>
    [...document.querySelectorAll('button,[role=tab]')].some(
      (element) => element.textContent === 'Notas',
    ),
  );
  await click('Notas');
  await select('Turma', '10');
  await waitFor(
    () =>
      host.textContent?.includes(student.name) === true &&
      requests.some((value) => value.operation === 'dashboard'),
  );
}

describe('V2 contract and transport', () => {
  it('validates the real matrix contract and matching scope', () => {
    const parsed = performanceResponseSchemaV2.parse(matrix);
    expect(performanceResponseMatchesV2(request, parsed)).toBe(true);
    expect(performanceResponseMatchesV2({ ...request, year: 2025 }, parsed)).toBe(false);
  });
  it('uses no-store, same-origin and an abort signal', async () => {
    const controller = new AbortController();
    expect(await requestRelationalPerformanceV2(request, controller.signal)).toMatchObject({
      state: 'ready',
    });
    expect(mock).toHaveBeenCalledWith(
      '/api/gradebook/performance',
      expect.objectContaining({
        cache: 'no-store',
        credentials: 'same-origin',
        signal: expect.any(AbortSignal),
      }),
    );
  });
  it.each([401, 403])('normalizes a legacy opaque authorization failure (%i)', async (status) => {
    mock.mockResolvedValueOnce(reply({ transportVersion: 1, state: 'not-authorized' }, status));
    expect(await requestRelationalPerformanceV2(request)).toEqual({
      transportVersion: 2,
      state: 'not-authorized',
    });
  });
  it.each([
    { ...matrix, context: { ...context, year: 2025 } },
    { ...matrix, rows: [row, row] },
    { ...matrix, offers: [] },
    { ...matrix, period: 3 },
    { ...matrix, authority: 'official' },
  ])('rejects mismatched, duplicate or falsely official data', async (bad) => {
    mock.mockResolvedValueOnce(reply(bad));
    expect(await requestRelationalPerformanceV2(request)).toMatchObject({ state: 'unavailable' });
  });
  it('does not treat a failing HTTP status with a ready body as success', async () => {
    mock.mockResolvedValueOnce(reply(matrix, 500));
    expect(await requestRelationalPerformanceV2(request)).toMatchObject({ state: 'unavailable' });
  });
});

describe('real shell, shared year and rendered performance journey', () => {
  it('loads only the global year catalogue in Importation', async () => {
    window.location.hash = '#/banco-de-notas';
    await mount();
    expect(requests.filter((value) => value.operation === 'bootstrap')).toHaveLength(1);
    expect(
      requests.filter((value) =>
        ['classes', 'matrix', 'dashboard'].includes(String(value.operation)),
      ),
    ).toHaveLength(0);
    // The year is chosen in the settings of the Centro; Importation does not depend on it and
    // shows nothing about it unless it could not be read.
    expect(host.querySelector('[aria-label="Contexto acadêmico atual"]')).toBeNull();
  });
  it('loads the global catalogue and uses its selected year without browser persistence', async () => {
    await mount();
    await waitFor(() =>
      requests.some((value) => value.operation === 'classes' && value.year === 2026),
    );
    expect(document.querySelector('select[aria-label="Ano letivo do Banco"]')).toBeNull();
    expect(host.querySelector('[aria-label="Contexto acadêmico atual"]')?.textContent).toContain(
      '2026',
    );
    expect(requests.filter((value) => value.operation === 'bootstrap')).toHaveLength(1);
  });
  it('places the period first and uses class and mode tabs', async () => {
    await loaded();
    expect(selectRoot('Turma')).toBeNull();
    const classTabs = document.querySelector(
      '[role="tablist"][aria-label="Turmas de Desempenho"]',
    )!;
    const period = document.querySelector('[role="tablist"][aria-label="Período"]')!;
    expect(selectRoot('Período')).toBeNull();
    expect(
      period.compareDocumentPosition(classTabs) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(modeTabs()).not.toBeNull();
  });
  it('loads shared year, class and matrix, then closes the student drawer without leaving Performance', async () => {
    await loaded();
    expect(host.textContent).toContain('Desempenho');
    expect(host.textContent).toContain(student.name);
    expect(host.querySelectorAll('select[aria-label="Ano letivo do Banco"]')).toHaveLength(0);
    await click(student.name);
    expect(document.body.textContent).not.toContain('Conselho anterior');
    expect(requests.filter((value) => value.operation === 'dashboard')).toHaveLength(1);
    expect(requests.filter((value) => value.operation === 'student-detail')).toHaveLength(1);
    await closeDetail();
    expect(window.location.hash).toBe('#/banco-de-notas?area=performance');
    expect(host.textContent).toContain(student.name);
    expect(requests.some((value) => value.operation === 'center')).toBe(false);
  });
  it('lists the recoveries under the year: a pending one in a yellow chip, the others blank', async () => {
    await loaded();
    await click(student.name);
    expect(requests.find((value) => value.operation === 'student-detail')).toMatchObject({
      recovery: true,
      provisional: true,
    });
    const table = document.querySelector('[aria-label="Recuperação do aluno por trimestre"]')!;
    const marks = [1, 2, 3].map((term) =>
      table.querySelector(`[aria-label="${offering.subject.label}, ${term}º trimestre"]`),
    );
    expect(marks.map((mark) => mark?.querySelector('[data-pending]') !== null)).toEqual([
      false,
      true,
      false,
    ]);
    // Blank: no chip and no word on screen, the state for screen readers only.
    expect(marks[0]?.querySelector('.sr-only')?.textContent).toBe('Não se aplica');
    expect(marks[0]?.textContent).toBe('\u00a0Não se aplica');
    expect(table.querySelector('tbody')!.textContent).not.toContain('REC');
    expect(table.querySelector('[aria-label$="total do ano"] [data-pending]')).not.toBeNull();
    await closeDetail();
  });
  it("ends a component with its recoveries: the clock while one is to come, beside the year's total as it stands", async () => {
    detailRecovery = {
      terms: [
        { ...pendingRecovery, state: 'complete', valueMilli: 15000, level: 'below' },
        pendingRecovery,
        noRecovery,
      ],
      total: { ...pendingRecovery, provisional: { valueMilli: 39000, level: 'below' } },
    };
    await loaded();
    const grade = host.querySelector<HTMLButtonElement>(
      `button[aria-label="${student.name}, ${offering.subject.label}"]`,
    );
    await act(async () => grade!.click());
    await waitFor(() => document.body.textContent?.includes('Ver ano completo') === true);
    expect(requests.find((value) => value.operation === 'cell-detail')?.wholeYear).toBe(true);
    const table = document.querySelector('[aria-label="Recuperação por trimestre"]')!;
    const body = document.querySelector('[data-slot="drawer-body"]')!;
    // Under the last trimester, instead of a line in each one.
    expect(table.compareDocumentPosition(body.querySelectorAll('section')[2]!)).toBe(
      Node.DOCUMENT_POSITION_PRECEDING,
    );
    expect(body.textContent).not.toContain('Recuperação final');
    const mark = (name: string) =>
      table.querySelector<HTMLElement>(
        `[aria-label="${offering.subject.label}, ${name}"] .performance-grade`,
      )!;
    expect(mark('1º trimestre').textContent).toBe('15,0Abaixo do limite');
    // Still to come: only the clock, as in the Conselho.
    expect(mark('2º trimestre').dataset.pending).toBe('true');
    expect(mark('2º trimestre').querySelector('svg')).not.toBeNull();
    expect(mark('2º trimestre').textContent).toBe('Recuperação pendente');
    const total = mark('total do ano');
    expect(total.dataset).toMatchObject({ level: 'below', provisional: 'true' });
    expect(total.dataset.pending).toBeUndefined();
    expect(total.textContent).toBe('39,0Recuperação pendente');
    expect(total.querySelector('svg')).not.toBeNull();
    await closeDetail();
  });
  it('shows an N/C total with a recovery still to come as a total still waiting: N/C and the clock', async () => {
    const noShow = { ...pendingRecovery, state: 'no-show' };
    detailRecovery = {
      terms: [noRecovery, noShow, pendingRecovery],
      total: { ...noShow, noShowPending: true },
    };
    await loaded();
    const grade = host.querySelector<HTMLButtonElement>(
      `button[aria-label="${student.name}, ${offering.subject.label}"]`,
    );
    await act(async () => grade!.click());
    await waitFor(() => document.body.textContent?.includes('Ver ano completo') === true);
    expect(requests.find((value) => value.operation === 'cell-detail')?.noShowPending).toBe(true);
    const table = document.querySelector('[aria-label="Recuperação por trimestre"]')!;
    const total = table.querySelector<HTMLElement>(
      `[aria-label="${offering.subject.label}, total do ano"] .performance-grade`,
    )!;
    expect(total.textContent).toBe('N/CRecuperação pendente');
    expect(total.dataset.provisional).toBe('true');
    expect(total.querySelector('svg')).not.toBeNull();
    // Nothing still to come: the N/C alone.
    await closeDetail();
    detailRecovery = { terms: [noRecovery, noShow, noRecovery], total: noShow };
    await act(async () => grade!.click());
    await waitFor(() => document.body.textContent?.includes('Ver ano completo') === true);
    const alone = document.querySelector<HTMLElement>(
      `[aria-label="Recuperação por trimestre"] [aria-label="${offering.subject.label}, total do ano"] .performance-grade`,
    )!;
    expect(alone.textContent).toBe('N/C');
    expect(alone.querySelector('svg')).toBeNull();
    await closeDetail();
  });
  it('lists no recovery table when no component has a recovery', async () => {
    detailRecovery = { terms: [noRecovery, noRecovery, noRecovery], total: noRecovery };
    await loaded();
    await click(student.name);
    expect(document.querySelector('[aria-label="Notas do aluno por trimestre"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="Recuperação do aluno por trimestre"]')).toBeNull();
    await closeDetail();
  });
  it.each([2, 3] as const)(
    'opens a component detail at trimester %i selected in the matrix',
    async (period) => {
      await loaded();
      await select('Período', String(period));
      await waitFor(() =>
        requests.some((value) => value.operation === 'dashboard' && value.period === period),
      );
      const grade = host.querySelector<HTMLButtonElement>(
        `button[aria-label="${student.name}, ${offering.subject.label}"]`,
      );
      expect(grade).not.toBeNull();
      await act(async () => {
        grade!.click();
      });
      await waitFor(() =>
        requests.some((value) => value.operation === 'cell-detail' && value.period === period),
      );
      await waitFor(() => document.querySelector('[data-slot="drawer-body"]') !== null);
      await measureTerms();
      // The trimester sits 20px below the top of the panel's body.
      expect(document.querySelector('[data-slot="drawer-body"]')!.scrollTop).toBe(
        period * 300 - 20,
      );
    },
  );
  it('opens the detail once when the same mark is tapped twice before its reading arrives', async () => {
    await loaded();
    const grade = host.querySelector<HTMLButtonElement>(
      `button[aria-label="${student.name}, ${offering.subject.label}"]`,
    );
    await act(async () => {
      grade!.click();
      grade!.click();
    });
    await waitFor(() => document.body.textContent?.includes('Ver ano completo') === true);
    expect(requests.filter((value) => value.operation === 'cell-detail')).toHaveLength(1);
    await closeDetail();
  });
  it('opens the whole year from a component, and goes back to it when the year came before', async () => {
    await loaded();
    const grade = host.querySelector<HTMLButtonElement>(
      `button[aria-label="${student.name}, ${offering.subject.label}"]`,
    );
    await act(async () => grade!.click());
    await waitFor(() => requests.some((value) => value.operation === 'cell-detail'));
    const years = () => requests.filter((value) => value.operation === 'student-detail').length;
    await click('Ver ano completo');
    await waitFor(() => years() === 1);
    await waitFor(
      () => document.querySelector('[aria-label="Notas do aluno por trimestre"]') !== null,
    );
    // From the year to a component and back to the year: the step before, not a new one.
    const term = document.querySelector<HTMLButtonElement>(
      `button[aria-label="${offering.subject.label}, 1º trimestre"]`,
    );
    await act(async () => term!.click());
    await waitFor(() => document.body.textContent?.includes('Ver ano completo') === true);
    await click('Ver ano completo');
    await waitFor(
      () => document.querySelector('[aria-label="Notas do aluno por trimestre"]') !== null,
    );
    expect(document.body.textContent).not.toContain('Voltar às notas do ano');
    await closeDetail();
  });
  it('updates the matrix immediately from the situations menu', async () => {
    await loaded();
    // The situations sit behind the filter icon at the end of the matrix header.
    const trigger = host.querySelector<HTMLElement>('[aria-label^="Situações exibidas"]');
    expect(trigger).not.toBeNull();
    await act(async () => {
      trigger!.click();
    });
    const menu = '[role="menu"][aria-label="Situações exibidas"]';
    await waitFor(() => Boolean(document.querySelector(menu)));
    const items = () => [
      ...document.querySelector(menu)!.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]'),
    ];
    expect(items().map((item) => item.textContent)).toEqual(['Em curso', 'Estava no']);
    expect(items().every((item) => item.getAttribute('aria-checked') === 'true')).toBe(true);
    const read = requests.filter((value) => value.operation === 'dashboard');
    expect(read).toHaveLength(1);
    // One reading brings every situation; the menu only chooses which ones are listed.
    expect(read[0]!.statuses).toEqual([null, 1, 2, 3, 4, 5, 7]);
    await act(async () => {
      items()[1]!.click();
    });
    // The menu stays open while the situations are chosen, and nothing is read again.
    await waitFor(() => items()[1]!.getAttribute('aria-checked') !== 'true');
    expect(requests.filter((value) => value.operation === 'dashboard')).toHaveLength(1);
  });
  it('reopens the same student after closing without discarding the performance matrix', async () => {
    await loaded();
    await click(student.name);
    await closeDetail();
    await click(student.name);
    await waitFor(
      () => requests.filter((value) => value.operation === 'student-detail').length === 2,
    );
    expect(document.querySelector('[data-slot="drawer-heading"]')?.textContent).toBe(student.name);
    await closeDetail();
    expect(requests.filter((value) => value.operation === 'dashboard')).toHaveLength(1);
    expect(requests.some((value) => value.operation === 'center')).toBe(false);
  });
  it('keeps the drawer closed for a pending student detail, cancels it when the reading changes and ignores its late response', async () => {
    await loaded();
    const original = mock.getMockImplementation()!;
    let resolve!: (response: Response) => void;
    const pending = new Promise<Response>((accept) => {
      resolve = accept;
    });
    mock.mockImplementationOnce(() => pending);
    await click(student.name);
    const pendingCall = mock.mock.calls.at(-1)!;
    const pendingSignal = pendingCall[1]?.signal;
    expect(pendingSignal?.aborted).toBe(false);
    expect(document.querySelector('[data-slot="drawer-body"]')).toBeNull();
    await select('Período', '2');
    expect(pendingSignal?.aborted).toBe(true);
    await act(async () => {
      resolve(await original(...pendingCall));
    });
    await settle();
    expect(document.querySelector('[data-slot="drawer-body"]')).toBeNull();
    expect(requests.filter((value) => value.operation === 'student-detail')).toHaveLength(1);
  });
  it('drops a late old-period response rather than replacing the current trimester', async () => {
    await loaded();
    let resolve!: (response: Response) => void;
    let pendingSignal: AbortSignal | null | undefined;
    mock.mockImplementationOnce(
      (_input, init) =>
        new Promise((accept) => {
          pendingSignal = init?.signal;
          resolve = accept;
        }),
    );
    await select('Período', '2');
    await select('Período', '3');
    expect(pendingSignal?.aborted).toBe(true);
    await act(async () => {
      resolve(reply(dashboardFixture({ period: 2 })));
    });
    expect(selectedValue('Período')).toBe('3º trimestre');
    // The current trimester, with the one before in the same read for the arrows (issue #1471).
    const last = requests.filter((value) => value.operation === 'dashboard').at(-1);
    expect([last?.period, last?.includePrevious]).toEqual([3, true]);
  });
  /** Owner request 04/12/2026: another class updates the charts, numbers and grades in place. */
  it('keeps the grades and the lens in place while another class is read, then fills them', async () => {
    const held = secondClass('dashboard');
    await loaded();
    await click('Quantitativo');
    await waitFor(() => host.querySelector('[aria-label="Matriz da lente"]') !== null);
    const grid = host.querySelector('[aria-label="Matriz da lente"]');
    const panel = () => grid?.closest('.performance-lens-panel');
    await select('Turma', '20');
    await waitFor(() => held.release !== undefined);
    expect(host.querySelector('[aria-label="Matriz da lente"]')).toBe(grid);
    expect(panel()?.hasAttribute('data-reading')).toBe(true);
    await act(async () => held.release!());
    await waitFor(() => panel()?.hasAttribute('data-reading') === false);
    expect(host.querySelector('[aria-label="Matriz da lente"]')).toBe(grid);
    expect(requests.filter((value) => value.operation === 'dashboard').at(-1)).toMatchObject({
      classId: 20,
      lens: 'quantitative',
    });
  });
  it('keeps the grades in place while the recovery marks are read, then fills them', async () => {
    const original = mock.getMockImplementation()!;
    const held: { release?: () => void } = {};
    mock.mockImplementation(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'dashboard' && body.mode === 'recovery')
        await new Promise<void>((resolve) => {
          held.release = resolve;
        });
      return original(url, init);
    });
    await loaded();
    const grid = host.querySelector('[aria-label="Matriz de Desempenho"]');
    expect(grid).not.toBeNull();
    const panel = () => grid?.closest('.performance-lens-panel');
    await click('Recuperação');
    await waitFor(() => held.release !== undefined);
    // Another mode of the same class: nothing goes away while it is read.
    expect(host.querySelector('[aria-label="Matriz de Desempenho"]')).toBe(grid);
    expect(panel()?.hasAttribute('data-reading')).toBe(true);
    await act(async () => held.release!());
    await waitFor(() => panel()?.hasAttribute('data-reading') === false);
    expect(requests.filter((value) => value.operation === 'dashboard').at(-1)).toMatchObject({
      mode: 'recovery',
    });
  });
  it('does not leave the class before on screen when the other class cannot be read', async () => {
    const held = secondClass('dashboard', true);
    await loaded();
    await select('Turma', '20');
    await waitFor(() => held.release !== undefined);
    expect(host.textContent).toContain(student.name);
    await act(async () => held.release!());
    await waitFor(() => host.textContent?.includes('Consulta não concluída') === true);
    expect(host.textContent).not.toContain(student.name);
    expect(host.querySelector('[data-held]')).toBeNull();
  });
  it('offers the period again under the bars once the bar of the grades scrolls away', async () => {
    type Watcher = { notify: (entries: { isIntersecting: boolean }[]) => void; target?: Element };
    const watchers: Watcher[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        private readonly watcher: Watcher;
        constructor(notify: Watcher['notify']) {
          this.watcher = { notify };
          watchers.push(this.watcher);
        }
        observe(target: Element) {
          this.watcher.target = target;
        }
        unobserve() {}
        disconnect() {}
      },
    );
    await loaded();
    const lists = () => document.querySelectorAll('[role="tablist"][aria-label="Período"]');
    const scroll = (isIntersecting: boolean) =>
      act(async () =>
        watchers
          .filter((watcher) => watcher.target?.classList.contains('performance-notes-bar'))
          .at(-1)!
          .notify([{ isIntersecting }]),
      );
    expect(lists()).toHaveLength(1);
    await scroll(false);
    expect(lists()).toHaveLength(2);
    await act(async () => lists()[1]!.querySelector<HTMLElement>('[data-key="2"]')!.click());
    await settle();
    expect(selectedValue('Período')).toBe('2º trimestre');
    expect(requests.filter((value) => value.operation === 'dashboard').at(-1)?.period).toBe(2);
    expect(lists()).toHaveLength(2);
    await scroll(true);
    expect(lists()).toHaveLength(1);
  });
  it('clears loaded student data after an authorization loss while keeping 2026 fixed', async () => {
    await loaded();
    mock.mockResolvedValueOnce(reply({}, 401));
    await select('Período', '2');
    expect(host.textContent).not.toContain(student.name);
    expect(host.textContent).toContain('Entre novamente');
    expect(document.querySelector('select[aria-label="Ano letivo do Banco"]')).toBeNull();
    expect(host.querySelector('[aria-label="Contexto acadêmico atual"]')?.textContent).toContain(
      '2026',
    );
  });
});

function analysisFixture(extra: Record<string, unknown> = {}) {
  const request = performanceAnalysisRequestSchemaV3.parse({
    transportVersion: 3,
    operation: 'analysis',
    year: 2026,
    classId: 10,
    period: 1,
    mode: 'regular',
    statuses: [null, 7],
    lens: 'result',
    offerId: null,
    ...extra,
  });
  const scopedRows = matrix.rows.filter((row) =>
    request.statuses.includes(row.student.status as PerformanceStatusV2),
  );
  const base = performanceResponseSchemaV2.parse({
    ...matrix,
    classGroup: { ...matrix.classGroup, id: request.classId },
    context: { ...context, year: request.year },
    period: request.period,
    mode: request.mode,
    rows: scopedRows,
    statistics: { ...matrix.statistics, visibleRows: scopedRows.length },
  });
  if (base.state !== 'ready' || base.operation !== 'matrix')
    throw new Error('invalid-synthetic-base');
  const facts = ([1, 2, 3] as const).flatMap((term) =>
    ([1, 2, 11] as const).map((slot) => ({
      term,
      slot,
      label: `ATIVIDADE SINTETICA ${slot}`,
      maximumMilli: slot === 11 ? (term === 3 ? 22000 : 16500) : term === 3 ? 9000 : 6750,
      valueMilli: slot === 11 ? 12000 : 6000,
    })),
  );
  const belowFacts = facts.map((fact) => ({ ...fact, valueMilli: fact.slot === 11 ? 4000 : 2000 }));
  return buildPerformanceAnalysisV3(
    base,
    new Map(
      [
        [1, [projectPerformanceFactsV2(10, facts, EMPTY_PERFORMANCE_CLOSING_V2, 60000)]] as const,
        [
          2,
          [projectPerformanceFactsV2(10, belowFacts, EMPTY_PERFORMANCE_CLOSING_V2, 60000)],
        ] as const,
      ].filter(([studentId]) => scopedRows.some((row) => row.student.id === studentId)),
    ),
    request,
  );
}

function dashboardFixture(extra: Record<string, unknown> = {}) {
  const allowed = new Set(['year', 'classId', 'period', 'mode', 'statuses', 'lens', 'offerId']);
  const analysisInput = Object.fromEntries(
    Object.entries(extra).filter(([key, value]) => allowed.has(key) && value !== undefined),
  );
  const analysis = analysisFixture(analysisInput);
  return {
    transportVersion: 5,
    operation: 'dashboard',
    state: 'ready',
    view: analysis,
    overview: buildPerformanceDashboardOverviewV5(analysis),
  };
}

describe('four lenses and analytical investigation V3', () => {
  it('changes all four lenses with one request per selection, not per student', async () => {
    await loaded();
    await click('Quantitativo');
    await waitFor(() =>
      requests
        .filter((value) => value.operation === 'dashboard')
        .some((value) => value.lens === 'quantitative'),
    );
    expect(host.textContent).toContain('88,9%');
    expect(host.querySelectorAll('[aria-label="Barras por componente curricular"]')).toHaveLength(
      1,
    );
    await click('Qualitativo');
    await waitFor(() =>
      requests
        .filter((value) => value.operation === 'dashboard')
        .some((value) => value.lens === 'qualitative'),
    );
    expect(host.textContent).toContain('72,7%');
    await click('Avaliações');
    expect(requests.filter((r) => r.operation === 'dashboard')).toHaveLength(3);
    await select('Componente das avaliações', '10');
    expect(host.textContent).toContain('ATIVIDADE SINTETICA');
    expect(requests.filter((r) => r.operation === 'dashboard')).toHaveLength(4);
    await click('Resultado');
    expect(requests.filter((r) => r.operation === 'dashboard')).toHaveLength(5);
    expect(selectRoot('Componente das avaliações')).toBeNull();
  });
  it('lists the students of the chosen bar inside the chart without filtering the matrix', async () => {
    await loaded();
    expect(host.textContent).not.toContain('Quantidade de estudantes por faixa oficial');
    expect(host.textContent).not.toContain('Todos os componentes do recorte atual');
    expect(host.textContent).not.toContain('Todos no mínimo ou acima');
    // The ranking opens inside the panorama card, and its button goes back (15/10/2026).
    const ranking = host.querySelector(
      'button[aria-label="Classificação da turma: 10 maiores somatórios"]',
    ) as HTMLButtonElement;
    expect(ranking).not.toBeNull();
    expect(host.querySelector('.performance-bars__student-group--ranking')).toBeNull();
    await act(async () => {
      ranking.click();
    });
    await settle();
    expect(host.querySelector('.performance-bars__student-group--ranking')?.textContent).toContain(
      '12*',
    );
    await click('Voltar ao gráfico');
    expect(
      host.querySelector('.performance-status-chip--regular')?.getAttribute('aria-label'),
    ).toBe('Em curso');
    expect(host.querySelector('.performance-status-chip--origin')?.getAttribute('aria-label')).toBe(
      'ESTAVA NO 6A',
    );
    expect(host.querySelector('.performance-status-chip--origin')?.textContent).toBe(
      'ESTAVA NO 6A',
    );
    const bar = host.querySelector(
      'button[aria-label="MATEMATICA SINTETICA: 1 estudante(s) no mínimo ou acima"]',
    ) as HTMLButtonElement;
    expect(bar).not.toBeNull();
    await act(async () => {
      bar.click();
    });
    await settle();
    expect(host.querySelector('[aria-label="Barras por componente curricular"]')).toBeNull();
    expect(
      host.querySelector('[aria-label="1 estudante(s) no mínimo ou acima"]')?.textContent,
    ).toContain(student.name);
    expect(host.querySelector('[aria-label="1 estudante(s) abaixo do mínimo"]')).toBeNull();
    expect(host.querySelector('[aria-label="Matriz de Desempenho"]')?.textContent).toContain(
      student.name,
    );
    expect(host.querySelector('[aria-label="Matriz de Desempenho"]')?.textContent).toContain(
      belowStudent.name,
    );
    expect(host.textContent).toContain('a matriz permanece completa');
    await click('Voltar ao gráfico');
    const redBar = host.querySelector(
      'button[aria-label="MATEMATICA SINTETICA: 1 estudante(s) abaixo do mínimo"]',
    ) as HTMLButtonElement;
    await act(async () => {
      redBar.click();
    });
    await settle();
    expect(host.querySelector('[aria-label="1 estudante(s) no mínimo ou acima"]')).toBeNull();
    expect(
      host.querySelector('[aria-label="1 estudante(s) abaixo do mínimo"]')?.textContent,
    ).toContain(belowStudent.name);
    expect(host.textContent).not.toContain('Ver estatísticas');
    await click('Voltar ao gráfico');
    expect(host.querySelector('[aria-label="1 estudante(s) abaixo do mínimo"]')).toBeNull();
    expect(requests.filter((r) => r.operation === 'dashboard')).toHaveLength(1);
  });
  it('discards a late quantitative response after the user selects qualitative', async () => {
    await loaded();
    let resolve!: (response: Response) => void;
    mock.mockImplementationOnce(
      () =>
        new Promise((accept) => {
          resolve = accept;
        }),
    );
    await click('Quantitativo');
    const signal = mock.mock.calls.at(-1)?.[1]?.signal;
    await click('Qualitativo');
    await waitFor(() =>
      requests.some((value) => value.operation === 'dashboard' && value.lens === 'qualitative'),
    );
    expect(signal?.aborted).toBe(true);
    await act(async () => {
      resolve(reply(dashboardFixture({ lens: 'quantitative' })));
    });
    expect(host.textContent).toContain('72,7%');
    expect(requests.filter((value) => value.operation === 'dashboard').at(-1)?.lens).toBe(
      'qualitative',
    );
  });
});

async function loadedAnalytics() {
  await mount();
  await select('Turma', '10');
  await waitFor(() => host.querySelector('[data-testid="performance-analytics-v6"]') !== null);
}
const analyticsCalls = () => requests.filter((item) => item.operation === 'analytics').length;
describe('V6 HeroUI perspectives and background reading', () => {
  it('opens number-first overview and reuses one snapshot across all five analytical perspectives', async () => {
    await loadedAnalytics();
    expect(host.textContent).toContain('Desempenho médio');
    expect(host.textContent).toContain('Trajetória trimestral');
    expect(analyticsCalls()).toBe(1);
    expect(requests.some((item) => item.operation === 'dashboard')).toBe(false);
    for (const tab of ['Turmas', 'Alunos', 'Componentes', 'Professores', 'Visão geral'])
      await click(tab);
    expect(analyticsCalls()).toBe(1);
    expect(host.textContent).not.toContain('Erro inesperado');
    expect(modeTabs()).toBeNull();
  });
  it('preserves global term and local student selection across perspectives without extra fetches', async () => {
    await loadedAnalytics();
    await click('Alunos');
    await select('Aluno', '2');
    await click('Turmas');
    await click('Alunos');
    expect(selectedValue('Aluno')).toContain('Aluno exemplo 02');
    expect(analyticsCalls()).toBe(1);
    await select('Período', '2');
    await waitFor(
      () =>
        analyticsCalls() === 2 &&
        host.querySelector('[data-testid="performance-analytics-v6"]') !== null,
    );
    expect(selectedValue('Aluno')).toContain('Aluno exemplo 02');
    expect(selectedValue('Período')).toBe('2º trimestre');
  });
  it('retains visible data and table state while a background reading is in flight', async () => {
    await loadedAnalytics();
    await click('Turmas');
    const original = mock.getMockImplementation()!;
    let release: ((response: Response) => void) | undefined;
    mock.mockImplementation(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'analytics') {
        requests.push(body);
        return new Promise<Response>((resolve) => {
          release = resolve;
        });
      }
      return original(url, init);
    });
    const table = host.querySelector('[aria-label="Mapa da turma por componente"]');
    await windowReturns();
    await waitFor(() => release !== undefined);
    expect(host.querySelector('[aria-label="Carregando indicadores"]')).toBeNull();
    expect(host.querySelector('[aria-label="Mapa da turma por componente"]')).toBe(table);
    await act(async () => release!(reply(performanceAnalyticsFixtureV6({ revision: 7 }))));
    await settle();
    expect(host.querySelector('[aria-label="Mapa da turma por componente"]')).toBe(table);
    expect(analyticsCalls()).toBe(2);
  });
  it('keeps the overview in place while another class is read, without a loading screen', async () => {
    const held = secondClass('analytics');
    await loadedAnalytics();
    const overview = host.querySelector('[data-testid="performance-analytics-v6"]');
    await select('Turma', '20');
    await waitFor(() => held.release !== undefined);
    expect(host.querySelector('[aria-label="Carregando indicadores"]')).toBeNull();
    expect(host.querySelector('[data-testid="performance-analytics-v6"]')).toBe(overview);
    expect(host.querySelector('[data-held]')).not.toBeNull();
    await act(async () => held.release!());
    await waitFor(() => host.querySelector('[data-held]') === null);
    expect(host.querySelector('[data-testid="performance-analytics-v6"]')).toBe(overview);
    expect(requests.filter((item) => item.operation === 'analytics').at(-1)?.classId).toBe(20);
  });
  it('drops a delayed previous-term response after a new global period selection', async () => {
    await loadedAnalytics();
    const original = mock.getMockImplementation()!;
    let release: ((response: Response) => void) | undefined;
    mock.mockImplementation(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'analytics' && body.period === 2) {
        requests.push(body);
        return new Promise<Response>((resolve) => {
          release = resolve;
        });
      }
      return original(url, init);
    });
    await select('Período', '2');
    await waitFor(() => release !== undefined);
    await select('Período', '3');
    await waitFor(() => host.querySelector('[data-testid="performance-analytics-v6"]') !== null);
    const text = host.querySelector('[data-testid="performance-analytics-v6"]')!.textContent;
    await act(async () =>
      release!(reply(performanceAnalyticsFixtureV6({ period: 2, revision: 9 }))),
    );
    await settle();
    expect(selectedValue('Período')).toBe('3º trimestre');
    expect(host.querySelector('[data-testid="performance-analytics-v6"]')!.textContent).toBe(text);
  });
  it('suspends analytics in a hidden bank area and revalidates when returning', async () => {
    await loadedAnalytics();
    await click('Alunos');
    await select('Aluno', '2');
    await act(async () => {
      window.location.hash = '#/banco-de-notas?area=importacao';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    const before = analyticsCalls();
    await act(async () => {
      window.dispatchEvent(new Event('focus'));
      await new Promise((resolve) => setTimeout(resolve, 400));
    });
    expect(analyticsCalls()).toBe(before);
    await act(async () => {
      window.location.hash = '#/banco-de-notas?area=performance';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await waitFor(() => analyticsCalls() === before + 1);
    expect(selectedValue('Aluno')).toContain('Aluno exemplo 02');
  });
  it('uses regular facts for analytics drilldown after using recovery mode in Notes', async () => {
    await loadedAnalytics();
    await click('Notas');
    await select('Modo', 'recovery');
    await click('Componentes');
    await waitFor(() => host.textContent?.includes('Instrumentos') === true);
    await click('Aluno exemplo 01');
    await waitFor(() => requests.some((item) => item.operation === 'cell-detail'));
    expect(requests.filter((item) => item.operation === 'cell-detail').at(-1)).toMatchObject({
      mode: 'regular',
      offerId: 10,
      studentId: 1,
    });
  });
  it('opens the existing assessment lens directly from a component', async () => {
    await loadedAnalytics();
    await click('Componentes');
    await click('Notas por instrumento');
    await waitFor(() =>
      requests.some((item) => item.operation === 'dashboard' && item.lens === 'assessments'),
    );
    expect(requests.filter((item) => item.operation === 'dashboard').at(-1)).toMatchObject({
      lens: 'assessments',
      offerId: 10,
    });
    expect(modeTabs()).not.toBeNull();
  });
  it.each([401, 403])('removes visible analytics on authorization loss (%s)', async (status) => {
    await loadedAnalytics();
    mock.mockResolvedValueOnce(reply({ state: 'not-authorized' }, status));
    await windowReturns();
    await waitFor(() => host.querySelector('[data-testid="performance-analytics-v6"]') === null);
    expect(host.textContent).toContain('autorização');
  });
  it('preserves the last valid snapshot with a short stale indication on a transient failure', async () => {
    await loadedAnalytics();
    mock.mockResolvedValueOnce(reply({ transportVersion: 6, state: 'unavailable' }, 503));
    await windowReturns();
    await waitFor(() => host.textContent?.includes('Exibindo a última leitura') === true);
    expect(host.querySelector('[data-testid="performance-analytics-v6"]')).not.toBeNull();
    expect(host.querySelector('[aria-label="Carregando indicadores"]')).toBeNull();
  });
  it('validates scope and transport rather than trusting a mismatched analytics response', async () => {
    const query = {
      transportVersion: 6,
      operation: 'analytics',
      year: 2026,
      classId: 10,
      period: 1,
      includeLearning: true,
      includeStudentDimensions: true,
    } as const;
    const controller = new AbortController();
    expect(await requestPerformanceAnalyticsV6(query, controller.signal)).toMatchObject({
      state: 'ready',
    });
    expect(mock).toHaveBeenCalledWith(
      '/api/gradebook/performance',
      expect.objectContaining({
        cache: 'no-store',
        credentials: 'same-origin',
        signal: expect.any(AbortSignal),
      }),
    );
    for (const invalid of [
      performanceAnalyticsFixtureV6({ year: 2025 }),
      performanceAnalyticsFixtureV6({ classId: 20 }),
      performanceAnalyticsFixtureV6({ period: 3 }),
      { ...performanceAnalyticsFixtureV6(), authority: 'official' },
    ]) {
      mock.mockResolvedValueOnce(reply(invalid));
      expect(await requestPerformanceAnalyticsV6(query)).toMatchObject({ state: 'unavailable' });
    }
  });
});

it('keeps the granular drawer, focus and scroll stable during automatic revalidation', async () => {
  await loaded();
  await select('Período', '2');
  await act(async () =>
    host
      .querySelector<HTMLButtonElement>(
        `button[aria-label="${student.name}, ${offering.subject.label}"]`,
      )!
      .click(),
  );
  await waitFor(() => document.querySelector('[data-slot="drawer-body"]') !== null);
  await measureTerms();
  const body = document.querySelector<HTMLElement>('[data-slot="drawer-body"]')!;
  const heading = document.querySelector('[data-slot="drawer-heading"]');
  const closeButton = document.querySelector<HTMLButtonElement>('[aria-label="Fechar detalhe"]')!;
  body.scrollTop = 137;
  await act(async () => closeButton.focus());
  const baseline = requests.filter((r) => r.operation === 'cell-detail').length;
  await windowReturns();
  await waitFor(() => requests.filter((r) => r.operation === 'cell-detail').length > baseline);
  await settle();
  await settle();
  // The reading that arrives again does not place the trimester a second time.
  await measureTerms();
  expect(document.querySelector('[data-slot="drawer-body"]')).toBe(body);
  expect(document.querySelector('[data-slot="drawer-heading"]')).toBe(heading);
  expect(body.scrollTop).toBe(137);
  expect(document.activeElement).toBe(closeButton);
});

it('renders both granular statuses in the real detail and keeps the official trimester grade numerical', async () => {
  const original = mock.getMockImplementation()!;
  mock.mockImplementation(async (input, init) => {
    const response = await original(input, init);
    const request = JSON.parse(String(init?.body));
    if (request.operation !== 'cell-detail') return response;
    const data = performanceResponseSchemaV2.parse(await response.json());
    if (data.state !== 'ready' || data.operation !== 'cell-detail')
      throw new Error('Expected a ready synthetic cell detail');
    data.terms[1].instruments = [
      { slot: 1, label: 'AV1 SYNTHETIC', maximumMilli: 5000, valueMilli: null, notDone: true },
      { slot: 2, label: 'AV2 SYNTHETIC', maximumMilli: 5000, valueMilli: 0 },
      { slot: 11, label: 'Q1 SYNTHETIC', maximumMilli: 2000, valueMilli: null },
    ];
    return reply(data);
  });
  await loaded();
  await select('Período', '2');
  await act(async () =>
    host
      .querySelector<HTMLButtonElement>(
        `button[aria-label="${student.name}, ${offering.subject.label}"]`,
      )!
      .click(),
  );
  await waitFor(() => Boolean(document.querySelector('[aria-label="Avaliações do 2º trimestre"]')));
  const table = document.querySelector('[aria-label="Avaliações do 2º trimestre"]')!;
  expect(table.textContent).toContain('Não fez');
  expect(table.textContent).toContain('Tirou zero');
  const rows = table.querySelectorAll('[data-slot="table-row"]');
  expect(rows[2]?.textContent).toContain('—');
  expect(document.querySelector('section[aria-label="2º trimestre"]')?.textContent).toContain(
    'Nota do trimestre24',
  );
});

// Cenário: o Desempenho guarda na memória da página a turma e o trimestre já lidos. Voltar a eles
// mostra os números na hora e só lê de novo se o banco mudou (outro carimbo) ou se este navegador
// mudou algo no Banco depois da leitura.
describe('readings kept in the memory of the page', () => {
  /** The server tells the stamp of the data, and the year has a second class. */
  function stamped() {
    const data = { stamp: '1' };
    const original = mock.getMockImplementation()!;
    mock.mockImplementation(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'stamp') {
        requests.push(body);
        return reply({ contractVersion: 1, state: 'stamp', stamp: data.stamp, grades: data.stamp });
      }
      if (body.operation === 'classes') {
        requests.push(body);
        return reply({
          ...catalog,
          context: { ...context, year: body.year },
          classes: [...catalog.classes, { id: 20, label: 'B1' }],
        });
      }
      return original(url, init);
    });
    return data;
  }
  const calls = (operation: string, classId?: number) =>
    requests.filter(
      (item) => item.operation === operation && (classId === undefined || item.classId === classId),
    ).length;
  const shown = (classId: string) =>
    document
      .querySelector('[role="tablist"][aria-label="Turmas de Desempenho"] [aria-selected="true"]')
      ?.getAttribute('data-key') === classId;

  it('shows the overview of a class seen before at once and reads it again only when the data changed', async () => {
    const data = stamped();
    await loadedAnalytics();
    await select('Turma', '20');
    await waitFor(() => calls('analytics', 20) === 1 && host.querySelector('[data-held]') === null);

    // Back to the first class: its numbers at once, nothing held, only the stamp asked.
    const stamps = calls('stamp');
    await act(async () => {
      document
        .querySelector<HTMLElement>(
          '[role="tablist"][aria-label="Turmas de Desempenho"] [data-key="10"]',
        )!
        .click();
    });
    expect(shown('10')).toBe(true);
    expect(host.querySelector('[data-held]')).toBeNull();
    expect(host.querySelector('[aria-label="Carregando indicadores"]')).toBeNull();
    await waitFor(() => calls('stamp') > stamps);
    await settle();
    expect(calls('analytics', 10)).toBe(1);

    // The data changed: the class comes from memory all the same, and is read again behind it.
    data.stamp = '2';
    await select('Turma', '20');
    expect(host.querySelector('[data-held]')).toBeNull();
    await waitFor(() => calls('analytics', 20) === 2);
    await select('Turma', '10');
    await waitFor(() => calls('analytics', 10) === 2);
    // Now both are of the stamp of now: nothing is read again.
    await select('Turma', '20');
    await waitFor(() => calls('stamp') > stamps + 3);
    await settle();
    expect(calls('analytics', 20)).toBe(2);

    // This browser changed something in the Banco: read again whatever the stamp says.
    await act(async () => notifyLiveChangeV1('gradebook', { broadcast: false }));
    await select('Turma', '10');
    await waitFor(() => calls('analytics', 10) === 3);
  });

  it('shows the grades of a class seen before at once, and reads nothing when the window comes back to the same data', async () => {
    const data = stamped();
    await loaded();
    await select('Turma', '20');
    await waitFor(() => calls('dashboard', 20) === 1 && host.querySelector('[data-held]') === null);
    await select('Turma', '10');
    expect(host.querySelector('[data-held]')).toBeNull();
    expect(host.textContent).toContain(student.name);
    await settle();
    expect(calls('dashboard', 10)).toBe(1);

    // The window comes back: the stamp is asked, and with the same data nothing is read again.
    const stamps = calls('stamp');
    await windowReturns();
    await waitFor(() => calls('stamp') > stamps);
    await settle();
    expect(calls('dashboard', 10)).toBe(1);

    // With other data, a class seen before is read again behind what the memory shows.
    data.stamp = '2';
    await select('Turma', '20');
    expect(host.querySelector('[data-held]')).toBeNull();
    await waitFor(() => calls('dashboard', 20) === 2);
    await select('Turma', '10');
    await waitFor(() => calls('dashboard', 10) === 2);
  });

  it('opens a student seen before at once, and reads the detail again only when the data changed', async () => {
    const data = stamped();
    await loaded();
    await click(student.name);
    await waitFor(() => calls('student-detail') === 1);
    await closeDetail();

    // The same student again: the panel opens with what it had, and only the stamp is asked.
    const stamps = calls('stamp');
    await click(student.name);
    expect(document.querySelector('[aria-label="Fechar detalhe"]')).not.toBeNull();
    await waitFor(() => calls('stamp') > stamps);
    await settle();
    expect(calls('student-detail')).toBe(1);
    await closeDetail();

    // The data changed: the panel opens at once all the same, and the detail is read behind it.
    data.stamp = '2';
    await click(student.name);
    expect(document.querySelector('[aria-label="Fechar detalhe"]')).not.toBeNull();
    await waitFor(() => calls('student-detail') === 2);
    await closeDetail();

    // This browser changed something in the Banco: read again whatever the stamp says.
    await act(async () => notifyLiveChangeV1('gradebook', { broadcast: false }));
    await click(student.name);
    await waitFor(() => calls('student-detail') === 3);
  });

  it('keeps no reading while the stamp is unknown: every class is read as before', async () => {
    // The synthetic server of the other tests answers no stamp.
    const original = mock.getMockImplementation()!;
    mock.mockImplementation(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'classes') {
        requests.push(body);
        return reply({
          ...catalog,
          context: { ...context, year: body.year },
          classes: [...catalog.classes, { id: 20, label: 'B1' }],
        });
      }
      return original(url, init);
    });
    await loadedAnalytics();
    await select('Turma', '20');
    await waitFor(() => calls('analytics', 20) === 1 && host.querySelector('[data-held]') === null);
    // Back to the first class: nothing comes from memory, its numbers wait for the reading.
    const original20 = mock.getMockImplementation()!;
    let release = () => {};
    mock.mockImplementation(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'analytics' && body.classId === 10)
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      return original20(url, init);
    });
    await select('Turma', '10');
    await waitFor(() => calls('analytics', 10) === 2 || host.querySelector('[data-held]') !== null);
    expect(host.querySelector('[data-held]')).not.toBeNull();
    await act(async () => release());
    await waitFor(() => calls('analytics', 10) === 2 && host.querySelector('[data-held]') === null);
  });
});
