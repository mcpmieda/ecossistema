// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { PerformanceGridV2 } from '../../../src/features/gradebook/performance/performance-grid-v2';

afterEach(cleanup);

const student = (id: number, name: string, status: 4 | null = null) =>
  ({
    id,
    name,
    number: id,
    status,
    statusLabel: status === 4 ? 'Transferido' : 'Em curso',
    indicatorEligible: true,
  }) as never;

it("shows the year's result in the student's chip, and the status where there is none", () => {
  render(
    <PerformanceGridV2
      label="Matriz"
      columns={[]}
      open={() => undefined}
      rows={[
        { student: student(1, 'ALUNO SINTETICO UM'), values: [], annual: 'APROVADO DIRETO' },
        {
          student: student(2, 'ALUNO SINTETICO DOIS'),
          values: [],
          annual: 'APROVADO PELA RECUPERAÇÃO',
        },
        {
          student: student(3, 'ALUNO SINTETICO TRES'),
          values: [],
          annual: 'REPROVADO APÓS RECUPERAÇÃO',
        },
        { student: student(4, 'ALUNO SINTETICO QUATRO', 4), values: [], annual: null },
      ]}
    />,
  );
  const tone = (label: string) =>
    [...screen.getByLabelText(label).classList].filter(
      (name) => name.startsWith('performance-status-chip--') && !name.endsWith('--year'),
    );
  expect(tone('Aprovado direto')).toEqual(['performance-status-chip--regular']);
  expect(tone('Aprovado pela recuperação')).toEqual(['performance-status-chip--approved-recovery']);
  expect(tone('Reprovado após recuperação')).toEqual(['performance-status-chip--withdrawn']);
  expect(tone('Transferido')).toEqual(['performance-status-chip--transferred']);
  // The result is nowhere else in the grid.
  expect(screen.getAllByRole('columnheader').map((item) => item.textContent)).toEqual([
    'Nº',
    'Situação',
    'Aluno',
  ]);
});
