// @vitest-environment jsdom
import { Drawer } from '@heroui/react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { PerformanceStudentDetailV2 } from '../../../src/features/gradebook/performance/performance-student-detail-v2';
import { parallelFixture848 } from './parallel-visibility-fixture-848';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** The student's panel, open. */
const panel = (props: Omit<ComponentProps<typeof PerformanceStudentDetailV2>, 'openComponent'>) => (
  <Drawer.Backdrop isOpen onOpenChange={vi.fn()}>
    <Drawer.Content placement="right">
      <Drawer.Dialog>
        <PerformanceStudentDetailV2 {...props} openComponent={vi.fn()} />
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

it("says beside the result who the previous year's Conselho approved", () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>(() => {})),
  );
  const { detail, matrix } = parallelFixture848({});
  const yearRow = (
    state: 'final' | 'recovery',
    councilBlock: 'previous-council' | 'above-limit',
  ) => ({
    ...matrix.rows[0]!,
    calculatedAnnual: {
      state,
      label:
        state === 'final' ? ('REPROVADO APÓS RECUPERAÇÃO' as const) : ('EM RECUPERAÇÃO' as const),
      councilEligibility:
        state === 'final' ? ('not-eligible' as const) : ('not-applicable' as const),
      councilBlock,
    },
  });
  const year = {
    ...detail,
    operation: 'student-detail' as const,
    offers: [detail.offer],
    row: yearRow('final', 'previous-council'),
    trajectory: [],
  };
  const chip = () => screen.queryByText('Conselho anterior');
  // The whole year, and the breakdown of one component.
  const { rerender } = render(panel({ detail: year, focusPeriod: 'annual' }));
  expect(chip()).not.toBeNull();
  rerender(panel({ detail, focusPeriod: 2, yearRow: yearRow('final', 'previous-council') }));
  expect(chip()).not.toBeNull();
  rerender(panel({ detail, focusPeriod: 2, yearRow: yearRow('final', 'above-limit') }));
  expect(screen.getByLabelText('Resultado final: Reprovado após recuperação')).not.toBeNull();
  expect(chip()).toBeNull();
  // Also with a recovery still to come: one component lost fails the year.
  rerender(panel({ detail, focusPeriod: 2, yearRow: yearRow('recovery', 'previous-council') }));
  expect(screen.getByLabelText('Resultado final: Em recuperação')).not.toBeNull();
  expect(chip()).not.toBeNull();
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
      hasGrades: true,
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
  // A special student's marks all read at the minimum (BN-DEC-095).
  const special = { ...detail, student: { ...detail.student, status: 1 as const } };
  rerender(panel({ detail: special, focusPeriod: 2 }));
  expect(marks()).toEqual(['at-or-above:4,05', 'at-or-above:4,049']);
  vi.unstubAllGlobals();
});
