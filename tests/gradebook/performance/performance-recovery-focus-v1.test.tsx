// @vitest-environment jsdom
// Cenário: no modo Recuperação do Desempenho, a nota de recuperação clicada abre o painel do aluno na
// recuperação da disciplina, com a tabela dela apontada (a linha que a contorna); a nota regular e o
// nome continuam abrindo o trimestre em vista e o ano do aluno.
import { Drawer } from '@heroui/react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PerformanceResultMatrixV2 } from '../../../src/features/gradebook/performance/performance-result-matrix-v2';
import { PerformanceStudentDetailV2 } from '../../../src/features/gradebook/performance/performance-student-detail-v2';
import { parallelFixture848 } from './parallel-visibility-fixture-848';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('opens a recovery mark on its recovery, and a regular mark or the name as before', () => {
  const { matrix } = parallelFixture848();
  const student = matrix.rows[0]!.student;
  const offer = matrix.offers[0]!;
  const open = vi.fn();
  const list = (mode: 'regular' | 'recovery') => (
    <PerformanceResultMatrixV2
      value={{ ...matrix, mode }}
      open={open}
      allowedIds={null}
      focusOffer={() => undefined}
      statusOptions={[]}
      statuses={[null]}
      onStatusesChange={() => undefined}
    />
  );
  const mark = () =>
    screen.getByRole('button', { name: `${student.name}, ${offer.subject.label}` });
  const { rerender } = render(list('recovery'));
  fireEvent.click(mark());
  fireEvent.click(screen.getByRole('button', { name: student.name }));
  rerender(list('regular'));
  fireEvent.click(mark());
  expect(open.mock.calls).toEqual([
    [student.id, offer.id, 'recovery'],
    [student.id, undefined, undefined],
    [student.id, offer.id, undefined],
  ]);
});

it('points out the recovery table of the component when the panel opens on its recovery', () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>(() => {})),
  );
  const fixture = parallelFixture848().detail;
  // The 2nd trimester's recovery still to come, as on the matrix.
  const detail = {
    ...fixture,
    terms: fixture.terms.map((term) =>
      term.term === 2
        ? {
            ...term,
            recovery: { ...term.recovery, state: 'recovery-pending', recoveryApplicable: true },
          }
        : term,
    ) as typeof fixture.terms,
  };
  const panel = (focusPeriod: 2 | 'recovery') => (
    <Drawer.Backdrop isOpen onOpenChange={vi.fn()}>
      <Drawer.Content placement="right">
        <Drawer.Dialog>
          <PerformanceStudentDetailV2
            detail={detail}
            focusPeriod={focusPeriod}
            openComponent={vi.fn()}
          />
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
  const recovery = () => screen.getByRole('region', { name: 'Recuperação' });
  /** Where the line that points out goes: the card it lies on. */
  const traced = () =>
    [...document.querySelectorAll('.reading-trace')].map((line) => line.parentElement);
  const { rerender } = render(panel('recovery'));
  const table = recovery().querySelector('.table-root');
  expect(table?.textContent).toContain(detail.offer.subject.label);
  expect(traced()).toEqual([table]);
  // Opened on a trimester: the line goes round it, not round the recovery.
  rerender(panel(2));
  expect(traced()).toEqual([screen.getByRole('region', { name: '2º trimestre' })]);
});
