// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  PerformanceGridV2,
  YearResultChipV2,
} from '../../../src/features/gradebook/performance/performance-grid-v2';
import {
  failedByPreviousCouncilV2,
  yearResultV2,
} from '../../../src/features/gradebook/performance/performance-result-matrix-v2';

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
        { student: student(6, 'ALUNO SINTETICO SEIS'), values: [], annual: 'EM RECUPERAÇÃO' },
        {
          student: student(7, 'ALUNO SINTETICO SETE'),
          values: [],
          annual: 'AGUARDANDO CONSELHO',
        },
        // A result that is the status itself keeps the status' colour.
        { student: student(4, 'ALUNO SINTETICO QUATRO', 4), values: [], annual: 'TRANSFERIDO' },
        { student: student(5, 'ALUNO SINTETICO CINCO'), values: [], annual: null },
      ]}
    />,
  );
  const tone = (label: string) =>
    [...screen.getByLabelText(label).classList].filter((name) =>
      name.startsWith('performance-status-chip--'),
    );
  expect(tone('Aprovado direto')).toEqual(['performance-status-chip--regular']);
  expect(tone('Aprovado pela recuperação')).toEqual(['performance-status-chip--approved-recovery']);
  expect(tone('Reprovado após recuperação')).toEqual(['performance-status-chip--withdrawn']);
  // Recovery pending: the one yellow chip.
  expect(tone('Em recuperação')).toEqual(['performance-status-chip--recovery']);
  expect(tone('Aguardando conselho')).toEqual(['performance-status-chip--council']);
  expect(tone('Transferido')).toEqual(['performance-status-chip--transferred']);
  expect(tone('Em curso')).toEqual(['performance-status-chip--regular']);
  // The line takes the colour only where the situation says something: not for "Em curso".
  const tinted = (name: string) =>
    screen.getByRole('button', { name }).closest('tr')!.hasAttribute('data-tinted');
  expect(tinted('ALUNO SINTETICO UM')).toBe(true);
  expect(tinted('ALUNO SINTETICO QUATRO')).toBe(true);
  expect(tinted('ALUNO SINTETICO CINCO')).toBe(false);
  // The result stands under the name, with no column of its own.
  expect(screen.getAllByRole('columnheader').map((item) => item.textContent)).toEqual([
    'Nº',
    'Aluno',
  ]);
});

it("marks with a dot who failed because of the previous year's Conselho, and says it aloud", () => {
  const failed = 'REPROVADO APÓS RECUPERAÇÃO';
  render(
    <PerformanceGridV2
      label="Matriz"
      columns={[]}
      open={() => undefined}
      rows={[
        {
          student: student(1, 'ALUNO SINTETICO UM'),
          values: [],
          annual: failed,
          previousCouncil: true,
        },
        { student: student(2, 'ALUNO SINTETICO DOIS'), values: [], annual: failed },
      ]}
    />,
  );
  const dotted = (label: string) =>
    screen.getByLabelText(label).hasAttribute('data-previous-council');
  expect(dotted('Reprovado após recuperação por causa do conselho anterior')).toBe(true);
  expect(dotted('Reprovado após recuperação')).toBe(false);
  // Only once failed for it: with a recovery still blank the student is still to be voted on.
  const blocked = (state: string, councilBlock: string | null) =>
    failedByPreviousCouncilV2({ calculatedAnnual: { state, councilBlock } as never });
  expect(blocked('final', 'previous-council')).toBe(true);
  expect(blocked('recovery', 'previous-council')).toBe(false);
  expect(blocked('final', 'above-limit')).toBe(false);
  expect(failedByPreviousCouncilV2({ calculatedAnnual: null })).toBe(false);
});

it('gives the result only for the whole year, the Conselho decision before the calculated one', () => {
  const row = {
    formalCouncilDecision: { label: 'APROVADO PELO CONSELHO' },
    calculatedAnnual: { label: 'REPROVADO APÓS RECUPERAÇÃO' },
  } as never;
  expect(yearResultV2('annual', row)).toBe('APROVADO PELO CONSELHO');
  expect(yearResultV2(3, row)).toBeNull();
  expect(
    yearResultV2('annual', {
      formalCouncilDecision: null,
      calculatedAnnual: { label: 'APROVADO DIRETO' },
    } as never),
  ).toBe('APROVADO DIRETO');
  expect(
    yearResultV2('annual', { formalCouncilDecision: null, calculatedAnnual: null }),
  ).toBeNull();
  // Every recovery recorded and only the vote left: not the enrolment's "Em curso".
  const waiting = { state: 'council-eligible', label: null } as never;
  expect(yearResultV2('annual', { formalCouncilDecision: null, calculatedAnnual: waiting })).toBe(
    'AGUARDANDO CONSELHO',
  );
  expect(
    yearResultV2('annual', {
      formalCouncilDecision: { label: 'APROVADO PELO CONSELHO' } as never,
      calculatedAnnual: waiting,
    }),
  ).toBe('APROVADO PELO CONSELHO');
});

it("shows the student's result of the year in the detail only once there is one", () => {
  const { container, rerender } = render(<YearResultChipV2 result={null} />);
  expect(container.textContent).toBe('');
  rerender(<YearResultChipV2 result="EM CURSO" />);
  expect(container.textContent).toBe('');
  rerender(<YearResultChipV2 result="APROVADO PELO CONSELHO" />);
  expect(
    screen
      .getByLabelText('Resultado final: Aprovado pelo conselho')
      .classList.contains('performance-status-chip--approved-council'),
  ).toBe(true);
});
