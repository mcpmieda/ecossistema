// @vitest-environment jsdom
import { Drawer } from '@heroui/react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { PerformanceStudentDetailV2 } from '../../../src/features/gradebook/performance/performance-student-detail-v2';
import { parallelFixture848 } from './parallel-visibility-fixture-848';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** The student's panel, open. */
const panel = ({
  openComponent = vi.fn(),
  ...props
}: Omit<ComponentProps<typeof PerformanceStudentDetailV2>, 'openComponent'> &
  Partial<Pick<ComponentProps<typeof PerformanceStudentDetailV2>, 'openComponent'>>) => (
  <Drawer.Backdrop isOpen onOpenChange={vi.fn()}>
    <Drawer.Content placement="right">
      <Drawer.Dialog>
        <PerformanceStudentDetailV2 {...props} openComponent={openComponent} />
      </Drawer.Dialog>
    </Drawer.Content>
  </Drawer.Backdrop>
);

/** Owner request 12/11/2026: the photo is changed only on the record in Painel do Aluno. */
it('the Banco de notas student panel shows the photo without ways to change it', () => {
  const fetch = vi.fn(() => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', fetch);
  const { detail } = parallelFixture848({});
  const { container } = render(panel({ detail, focusPeriod: 2 }));
  expect(document.querySelector('.pa-student-avatar')).not.toBeNull();
  // No photo panel at all: its buttons would appear once the photo is read.
  expect(screen.queryByRole('region', { name: 'Foto do aluno' })).toBeNull();
  expect(document.querySelector('.student-photo-panel')).toBeNull();
  for (const name of [
    /trocar foto/i,
    /adicionar foto/i,
    /ajustar avatar/i,
    /^remover/i,
    /tentar de novo/i,
  ])
    expect(screen.queryByRole('button', { name })).toBeNull();
  expect(container.ownerDocument.querySelector('input[type="file"]')).toBeNull();
  vi.unstubAllGlobals();
});

it("says beside the result, all year, who came from the previous year's Conselho", () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>(() => {})),
  );
  const { detail, matrix } = parallelFixture848({});
  // The mark from Cadastros, with no result of the year yet.
  const yearRow = (previousCouncil: boolean) => ({
    ...matrix.rows[0]!,
    student: { ...matrix.rows[0]!.student, ...(previousCouncil ? { previousCouncil } : {}) },
  });
  const year = {
    ...detail,
    operation: 'student-detail' as const,
    offers: [detail.offer],
    row: yearRow(true),
    trajectory: [],
  };
  const chip = () => screen.queryByText('Conselho anterior');
  // The whole year, and the breakdown of one component.
  const { rerender } = render(panel({ detail: year, focusPeriod: 'annual' }));
  expect(chip()).not.toBeNull();
  rerender(panel({ detail, focusPeriod: 2, yearRow: yearRow(true) }));
  expect(chip()).not.toBeNull();
  rerender(panel({ detail, focusPeriod: 2, yearRow: yearRow(false) }));
  expect(chip()).toBeNull();
  rerender(panel({ detail, focusPeriod: 2 }));
  expect(chip()).toBeNull();
  vi.unstubAllGlobals();
});

/** The fixture's breakdown with every trimester on screen. */
const breakdown = (options: Parameters<typeof parallelFixture848>[0]) => {
  const { detail } = parallelFixture848(options);
  return {
    ...detail,
    terms: detail.terms.map((term) => ({
      ...term,
    })) as unknown as typeof detail.terms,
  };
};
const quietPhotos = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>(() => {})),
  );

it('runs the line round the trimester asked for, and round none in the whole year', async () => {
  quietPhotos();
  const detail = breakdown({});
  const { rerender } = render(panel({ detail, focusPeriod: 2 }));
  const traced = () =>
    [...document.querySelectorAll('.reading-trace')].map((line) =>
      line.closest('section')?.getAttribute('aria-label'),
    );
  expect(traced()).toEqual(['2º trimestre']);
  const phase = () => document.querySelector('.reading-trace')?.getAttribute('data-phase');
  await waitFor(() => expect(phase()).toBe('run'));
  await waitFor(() => expect(phase()).toBe('idle'), { timeout: 4000 });
  rerender(panel({ detail, focusPeriod: 3 }));
  expect(traced()).toEqual(['3º trimestre']);
  rerender(panel({ detail, focusPeriod: 'annual' }));
  expect(traced()).toEqual([]);
  vi.unstubAllGlobals();
});

it("shows a component's totals of the year under the class: the marks', after a recovery that closes the year and what the Conselho raised", () => {
  quietPhotos();
  const detail = breakdown({});
  const head = () => document.querySelector('[data-slot="drawer-header"]')?.textContent ?? '';
  // A window that did not ask for the year has none.
  const { rerender } = render(panel({ detail, focusPeriod: 'annual' }));
  expect(head()).not.toContain('Total do ano');
  const total = detail.terms[0]!.regular;
  const recovered = { ...total, recoveryApplicable: true };
  const closed = {
    ...detail,
    yearTotal: total,
    recoveryTotal: recovered,
    terms: detail.terms.map((term) => ({
      ...term,
      classGraded: true,
      recovery: recovered,
    })) as unknown as typeof detail.terms,
  };
  rerender(panel({ detail: closed, focusPeriod: 'annual' }));
  expect(head()).toContain('Total do ano');
  expect(head()).toContain('Total com a recuperação');
  expect(head()).not.toContain('Total após conselho');
  // What the Conselho raised, with its gavel, only where it did.
  rerender(panel({ detail: { ...closed, councilTotalMilli: 60000 }, focusPeriod: 'annual' }));
  expect(document.querySelector('[data-slot="drawer-header"] [data-council]')?.textContent).toBe(
    '60,0Total após conselho',
  );
  // While the class has a trimester still to start, the recovery does not close the year yet.
  const open = {
    ...closed,
    terms: closed.terms.map((term, index) => ({
      ...term,
      classGraded: index < 2,
    })) as unknown as typeof detail.terms,
  };
  rerender(panel({ detail: open, focusPeriod: 'annual' }));
  expect(head()).toContain('Total do ano');
  expect(head()).not.toContain('Total com a recuperação');
  vi.unstubAllGlobals();
});

it("shows each assessment's mark in its colour, against the minimum in proportion to its own maximum", () => {
  quietPhotos();
  // Out of 6,75 (60% is 4,05), 6,75 and 16,5 (60% is 9,9).
  const detail = breakdown({ av1: 4050, av2: 4049, qualitative: 0 });
  const { rerender } = render(panel({ detail, focusPeriod: 2 }));
  const marks = () =>
    [
      ...screen
        .getByRole('region', { name: '2º trimestre' })
        .querySelectorAll<HTMLElement>('.performance-detail-marks .performance-grade'),
    ].map((mark) => `${mark.dataset.level}:${mark.textContent}`);
  expect(marks()).toEqual(['at-or-above:4,05', 'below:4,049 (abaixo do mínimo)']);
  expect(screen.getByText('Tirou zero')).not.toBeNull();
  // Each line in the colour of its mark: the parallel recovery was not done, in yellow.
  const lines = () =>
    [
      ...screen
        .getByRole('grid', { name: 'Avaliações do 2º trimestre' })
        .querySelectorAll<HTMLElement>('tbody tr'),
    ].map((line) => line.dataset.situation);
  // At the minimum or above is blue, as the mark itself (owner, 20/12/2026).
  expect(lines()).toEqual(['met', 'withdrawn', 'recovery', 'withdrawn']);
  // A special student's marks all read at the minimum (BN-DEC-095).
  const special = { ...detail, student: { ...detail.student, status: 1 as const } };
  rerender(panel({ detail: special, focusPeriod: 2 }));
  expect(marks()).toEqual(['at-or-above:4,05', 'at-or-above:4,049']);
  expect(lines()).toEqual(['met', 'met', 'recovery', 'met']);
  // With no mark yet the line has no colour.
  const blank = detail.terms.map((term) => ({
    ...term,
    instruments: [{ ...term.instruments[0]!, valueMilli: null }],
  })) as unknown as typeof detail.terms;
  rerender(panel({ detail: { ...detail, terms: blank }, focusPeriod: 2 }));
  expect(lines()).toEqual([undefined]);
  vi.unstubAllGlobals();
});

it("colours each component of the year, and opens a grade's trimester by click or keyboard", () => {
  quietPhotos();
  const { detail, matrix, cell } = parallelFixture848({});
  const total = { ...cell, state: 'complete' as const, valueMilli: 50000, level: 'below' as const };
  const pending = {
    ...cell,
    state: 'recovery-pending' as const,
    valueMilli: null,
    level: 'not-classified' as const,
    recoveryApplicable: true,
  };
  const year = {
    ...detail,
    operation: 'student-detail' as const,
    offers: [detail.offer],
    row: { ...matrix.rows[0]!, cells: [total] },
    trajectory: [
      {
        offerId: detail.offer.id,
        terms: [cell, cell, cell] as [typeof cell, typeof cell, typeof cell],
        recovery: {
          terms: [pending, pending, pending] as [typeof pending, typeof pending, typeof pending],
          total: pending,
        },
      },
    ],
  };
  const openComponent = vi.fn();
  render(panel({ detail: year, focusPeriod: 'annual', openComponent }));
  const grids = ['Notas do aluno por trimestre', 'Recuperação do aluno por trimestre'].map((name) =>
    screen.getByRole('grid', { name }),
  );
  expect(
    grids.map((grid) => grid.querySelector<HTMLElement>('tbody tr')?.dataset.situation),
  ).toEqual(['recovery', 'recovery']);
  const grade = (name: RegExp) => within(grids[0]!).getByRole('button', { name });
  fireEvent.click(grade(/2º trimestre$/u));
  expect(openComponent).toHaveBeenLastCalledWith(848001, 848001, 2);
  fireEvent.click(grade(/total do ano$/u));
  // The year's total opens the component's whole year, at its top.
  expect(openComponent).toHaveBeenLastCalledWith(848001, 848001, 'annual');
  // The arrows walk the line, as in the list of students.
  grade(/2º trimestre$/u).focus();
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
  expect(document.activeElement).toBe(grade(/3º trimestre$/u));
  vi.unstubAllGlobals();
});
