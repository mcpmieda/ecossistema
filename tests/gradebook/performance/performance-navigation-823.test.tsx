// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GradebookYearProvider } from '../../../src/platform/gradebook-year-provider';
import { RelationalPerformancePageV2 } from '../../../src/features/gradebook/performance/relational-performance-page-v2';
import { performanceAnalyticsFixtureV6 } from './performance-analytics-fixture-v6';
import { forgetPerformanceV1 } from '../../../src/features/gradebook/performance/performance-memory-v1';
import { forgetStudentRecordsV1 } from '../../../src/features/gradebook/records/student-records-read-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

const year = { year: 2026, minimumApprovalMilli: 60000, maxCouncilComponents: 2 };
const context = { ...year, ...POINTS_V1 };
const labels = ['Notas', 'Visão geral', 'Turmas', 'Alunos', 'Componentes', 'Professores'];
const animations = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
let stylesheet: HTMLStyleElement;
let requests: Record<string, unknown>[];

beforeEach(() => {
  requests = [];
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      requests.push(body);
      if (body.operation === 'bootstrap')
        return Response.json({
          contractVersion: 2,
          state: 'ready',
          operation: 'bootstrap',
          years: [year],
          currentYear: year.year,
        });
      if (body.operation === 'classes')
        return Response.json({
          transportVersion: 2,
          state: 'ready',
          operation: 'classes',
          context,
          readAt: '2026-09-16T12:00:00.000Z',
          authority: 'calculated-preview',
          statusOptions: [
            { value: null, label: 'Em curso' },
            { value: 7, label: 'Estava no' },
          ],
          classes: [{ id: 10, label: 'TURMA SINTETICA A' }],
          nextOffset: null,
        });
      if (body.operation === 'analytics')
        return Response.json(
          performanceAnalyticsFixtureV6({
            year: Number(body.year),
            classId: Number(body.classId),
            period: body.period as 1 | 2 | 3 | 'annual',
          }),
        );
      // The detail never answers, unless a test makes it fail.
      if (body.operation === 'student-detail' || body.operation === 'cell-detail')
        return new Promise<Response>(() => undefined);
      throw new Error(`Unexpected synthetic navigation request: ${String(body.operation)}`);
    }),
  );
  stylesheet = document.createElement('style');
  // Reproduce the upstream full-width tab, then apply the real application CSS.
  // The page itself must supply its scope; the test never adds a workspace wrapper.
  stylesheet.textContent =
    '.tabs__tab { width: 100%; }\n' + readFileSync('src/shared/ui/workspace-tabs-v1.css', 'utf8');
  document.head.appendChild(stylesheet);
});
afterEach(() => {
  cleanup();
  stylesheet.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  if (animations) Object.defineProperty(Element.prototype, 'getAnimations', animations);
  else Reflect.deleteProperty(Element.prototype, 'getAnimations');
});
function mountPage() {
  return render(
    createElement(GradebookYearProvider, null, createElement(RelationalPerformancePageV2)),
  );
}
function expectCompact(list: HTMLElement) {
  const scroller = list.parentElement!;
  const container = scroller.parentElement!;
  expect(scroller.classList.contains('tabs__list-container__scroller')).toBe(true);
  expect(container.classList.contains('tabs__list-container')).toBe(true);
  expect(getComputedStyle(container).width).toBe('fit-content');
  expect(getComputedStyle(container).maxWidth).toBe('100%');
  expect(getComputedStyle(list).width).toBe('max-content');
  for (const tab of within(list).getAllByRole('tab'))
    expect(getComputedStyle(tab).width).toBe('auto');
}

it('applies compact navigation to the actual performance page before a class is selected', async () => {
  mountPage();
  const perspectives = await screen.findByRole('tablist', { name: 'Perspectivas de Desempenho' });
  await screen.findByRole('tab', { name: 'TURMA SINTETICA A' });
  expect(
    screen
      .getByRole('region', { name: 'Desempenho relacional' })
      .classList.contains('performance-workspace'),
  ).toBe(true);
  expect(
    within(perspectives)
      .getAllByRole('tab')
      .map((tab) => tab.textContent),
  ).toEqual(labels);
  expect(
    within(perspectives).getByRole('tab', { name: 'Visão geral' }).getAttribute('aria-selected'),
  ).toBe('true');
  expect(screen.getByText('Escolha uma turma para começar.')).toBeTruthy();
  expectCompact(perspectives);
  expectCompact(screen.getByRole('tablist', { name: 'Turmas de Desempenho' }));
  expect(perspectives.parentElement!.parentElement!.classList.contains('overflow-x-auto')).toBe(
    false,
  );
  expect(requests.some((body) => body.operation === 'analytics')).toBe(false);
});

/** Opens the first student of the class and waits for its detail to be asked for. */
async function askForDetail() {
  mountPage();
  const user = userEvent.setup();
  await user.click(await screen.findByRole('tab', { name: 'TURMA SINTETICA A' }));
  await waitFor(() => expect(screen.queryByLabelText('Carregando indicadores')).toBeNull());
  const cell = await waitFor(() => {
    const found = document.querySelector<HTMLButtonElement>('td button');
    expect(found).not.toBeNull();
    return found!;
  });
  await user.click(cell);
  await waitFor(() =>
    expect(requests.some((body) => String(body.operation).endsWith('-detail'))).toBe(true),
  );
  return requests.find((body) => String(body.operation).endsWith('-detail'))!;
}

it('keeps the detail drawer closed while the detail is read', async () => {
  await askForDetail();
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('opens the drawer with the student already on screen and why, when the detail cannot be read', async () => {
  const answer = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation(async (url, init) => {
    const operation = String((JSON.parse(String(init?.body)) as { operation: unknown }).operation);
    if (!operation.endsWith('-detail')) return answer(url, init);
    requests.push({ operation, ...(JSON.parse(String(init?.body)) as object) });
    return Response.json({}, { status: 500 });
  });
  const asked = await askForDetail();
  const drawer = await screen.findByRole('dialog');
  const known = performanceAnalyticsFixtureV6({ year: 2026, classId: 10, period: 1 });
  const student =
    known.state === 'ready'
      ? known.students.find((item) => item.student.id === asked.studentId)
      : undefined;
  expect(student).toBeDefined();
  expect(within(drawer).getByRole('heading').textContent).toBe(student!.student.name);
  expect(within(drawer).getByRole('alert').textContent).not.toBe('');
});

it('keeps the real perspective bar compact through keyboard navigation and a selected-class snapshot', async () => {
  mountPage();
  const user = userEvent.setup();
  const perspectives = await screen.findByRole('tablist', { name: 'Perspectivas de Desempenho' });
  const classTab = await screen.findByRole('tab', { name: 'TURMA SINTETICA A' });
  await user.click(classTab);
  await waitFor(() =>
    expect(requests.filter((body) => body.operation === 'analytics')).toHaveLength(1),
  );
  await waitFor(() => expect(screen.queryByLabelText('Carregando indicadores')).toBeNull());
  expect(screen.queryByText('Nenhuma leitura disponível.')).toBeNull();
  expect(screen.queryByText('Consulta indisponível')).toBeNull();
  await user.click(within(perspectives).getByRole('tab', { name: 'Visão geral' }));
  await user.keyboard('{End}{Enter}');
  expect(
    within(perspectives).getByRole('tab', { name: 'Professores' }).getAttribute('aria-selected'),
  ).toBe('true');
  await user.click(within(perspectives).getByRole('tab', { name: 'Componentes' }));
  expect(
    within(perspectives).getByRole('tab', { name: 'Componentes' }).getAttribute('aria-selected'),
  ).toBe('true');
  expect(classTab.getAttribute('aria-selected')).toBe('true');
  expect(requests.filter((body) => body.operation === 'analytics')).toHaveLength(1);
  expect(requests.find((body) => body.operation === 'analytics')).toMatchObject({
    year: 2026,
    classId: 10,
    period: 1,
  });
  expectCompact(perspectives);
});

it('keeps the saved view and its selection while the year is still loading', async () => {
  const key = 'ecossistema-view-v1:gradebook-performance-view';
  const saved = {
    perspective: 'students',
    selection: { studentId: 5, offerId: null, teacherId: null },
    year: 2026,
  };
  const stored = () => JSON.parse(window.sessionStorage.getItem(key) ?? 'null') as unknown;
  window.sessionStorage.setItem(key, JSON.stringify(saved));
  try {
    // The year provider starts without a year; the shell remounts the page once it arrives.
    const first = mountPage();
    expect(stored()).toEqual(saved);
    await screen.findByRole('tab', { name: 'TURMA SINTETICA A' });
    first.unmount();
    mountPage();
    const perspectives = await screen.findByRole('tablist', {
      name: 'Perspectivas de Desempenho',
    });
    expect(
      within(perspectives).getByRole('tab', { name: 'Alunos' }).getAttribute('aria-selected'),
    ).toBe('true');
    await screen.findByRole('tab', { name: 'TURMA SINTETICA A' });
    expect(stored()).toEqual(saved);
  } finally {
    window.sessionStorage.removeItem(key);
  }
});

it('keeps the same summary of the year on screen from a class to another and to the whole school', async () => {
  const base = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      if (body.operation === 'stamp')
        return Response.json({ contractVersion: 1, state: 'stamp', stamp: '1', grades: '1' });
      if (body.operation === 'roster')
        return Response.json({
          contractVersion: 1,
          state: 'roster',
          year: 2026,
          stamp: '1',
          classGroup: { id: body.classId, label: `T${String(body.classId)}`, name: 'TURMA' },
          students: Array.from({ length: Number(body.classId) }, (_, index) => ({
            id: index + 1,
            name: `ALUNO SINTETICO ${index + 1}`,
            situation: 'APROVADO DIRETO',
          })),
        });
      const response = await base(url, init);
      if (body.operation !== 'classes') return response;
      const classes = (await response.json()) as { classes: unknown[] };
      return Response.json({
        ...classes,
        classes: [...classes.classes, { id: 11, label: 'TURMA SINTETICA B' }],
      });
    }),
  );
  try {
    mountPage();
    const user = userEvent.setup();
    await user.click(await screen.findByRole('tab', { name: 'TURMA SINTETICA A' }));
    await user.click(screen.getByRole('tab', { name: 'Ano' }));
    const summary = await screen.findByRole('region', { name: 'Resumo do ano letivo' });
    await within(summary).findByText(/· 10 alunos$/u);

    await user.click(screen.getByRole('tab', { name: 'TURMA SINTETICA B' }));
    await within(summary).findByText(/· 11 alunos$/u);
    expect(summary.isConnected).toBe(true);

    await user.click(screen.getByRole('tab', { name: 'Toda escola' }));
    await within(summary).findByText(/Toda a escola · 2 turmas · 21 alunos/u);
    expect(summary.isConnected).toBe(true);
    // The perspectives stay with the whole school, the overview chosen.
    const perspectives = screen.getByRole('tablist', { name: 'Perspectivas de Desempenho' });
    const chosen = () =>
      within(perspectives)
        .getAllByRole('tab')
        .find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent;
    expect(chosen()).toBe('Visão geral');

    await user.click(screen.getByRole('tab', { name: 'TURMA SINTETICA A' }));
    await within(summary).findByText(/· 10 alunos$/u);
    expect(summary.isConnected).toBe(true);

    // Another perspective chosen with the whole school goes back to the class that was open.
    await user.click(screen.getByRole('tab', { name: 'Toda escola' }));
    await user.click(within(perspectives).getByRole('tab', { name: 'Alunos' }));
    expect(screen.queryByRole('region', { name: 'Resumo do ano letivo' })).toBeNull();
    expect(chosen()).toBe('Alunos');
    expect(
      screen.getByRole('tab', { name: 'TURMA SINTETICA A' }).getAttribute('aria-selected'),
    ).toBe('true');
  } finally {
    forgetStudentRecordsV1();
    forgetPerformanceV1();
    window.sessionStorage.clear();
  }
});
