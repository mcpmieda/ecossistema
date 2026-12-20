// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  PerformanceGridV2,
  YearResultChipV2,
  componentToneV2,
  trimesterToneV2,
} from '../../../src/features/gradebook/performance/performance-grid-v2';
import {
  PerformanceResultMatrixV2,
  yearResultV2,
} from '../../../src/features/gradebook/performance/performance-result-matrix-v2';
import type { PerformanceCellV2 } from '../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { parallelFixture848 } from './parallel-visibility-fixture-848';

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

it("marks with a dot, all year, who came from the previous year's Conselho, and says it aloud", () => {
  render(
    <PerformanceGridV2
      label="Matriz"
      columns={[]}
      open={() => undefined}
      rows={[
        {
          student: {
            ...(student(1, 'ALUNO SINTETICO UM') as object),
            previousCouncil: true,
          } as never,
          values: [],
          annual: null,
        },
        { student: student(2, 'ALUNO SINTETICO DOIS'), values: [], annual: null },
      ]}
    />,
  );
  // In a trimester, with no result yet: the situation and the dot beside it.
  const marked = screen.getByLabelText('Em curso, aprovado pelo conselho anterior');
  expect(marked.hasAttribute('data-previous-council')).toBe(true);
  expect(screen.getByLabelText('Em curso').hasAttribute('data-previous-council')).toBe(false);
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

const mark = (
  state: PerformanceCellV2['state'],
  level: PerformanceCellV2['level'] = 'not-classified',
) => ({ ...parallelFixture848().cell, state, level });
/** Each line's colour, with a + when the line is filled with it. */
const colours = () =>
  [...document.querySelectorAll<HTMLElement>('tbody tr')].map(
    (line) => `${line.dataset.situation ?? ''}${'tinted' in line.dataset ? '+' : ''}`,
  );
const good = mark('complete', 'at-or-above');
const low = mark('partial', 'below');

it("colours a trimester's line by its grades and the year's by its result", () => {
  const { matrix } = parallelFixture848();
  const offers = [1, 2].map((id) => ({ ...matrix.offers[0]!, id }));
  const row = (id: number, cells: PerformanceCellV2[], status: 4 | 7 | null = null) => ({
    ...matrix.rows[0]!,
    student: {
      ...matrix.rows[0]!.student,
      id,
      name: `ALUNO SINTETICO ${id}`,
      status,
      indicatorEligible: status !== 4,
    },
    // The year's result never reaches a trimester's line.
    calculatedAnnual: {
      state: 'final' as const,
      label: 'APROVADO PELA RECUPERAÇÃO' as const,
      councilEligibility: 'not-applicable' as const,
      councilBlock: null,
    },
    cells: cells.map((cell, index) => ({ ...cell, offerId: index + 1 })),
  });
  const rows = [
    row(1, [good, good]),
    row(2, [good, low]),
    row(3, [good, mark('no-show')]),
    row(4, [good, mark('recovery-pending')]),
    row(5, [mark('not-recorded'), mark('unavailable')]),
    // Transferred: the enrolment says it, whatever the grades.
    row(6, [good, low], 4),
    // Was in another class: the grades decide the year, with or without one here.
    row(7, [good, good], 7),
    row(8, [mark('not-recorded'), mark('unavailable')], 7),
  ];
  const list = (period: 1 | 'annual') => (
    <PerformanceResultMatrixV2
      value={{ ...matrix, offers, rows, period }}
      open={() => undefined}
      allowedIds={null}
      focusOffer={() => undefined}
      statusOptions={[]}
      statuses={[null, 4, 7]}
      onStatusesChange={() => undefined}
    />
  );
  const { rerender } = render(list(1));
  expect(colours()).toEqual([
    'regular+',
    'withdrawn+',
    'withdrawn+',
    'recovery+',
    '',
    'transferred+',
    'regular+',
    '',
  ]);
  rerender(list('annual'));
  expect(new Set(colours())).toEqual(new Set(['approved-recovery+']));
});

it("shows a year's total after its recovery, outlined, where the year was decided after it", () => {
  const { matrix } = parallelFixture848();
  const offers = [1, 2].map((id) => ({ ...matrix.offers[0]!, id }));
  const below: PerformanceCellV2 = {
    ...mark('complete', 'below'),
    valueMilli: 57_500,
    recoveryApplicable: true,
    recovered: { valueMilli: 62_000, level: 'at-or-above' },
  };
  const lost: PerformanceCellV2 = { ...below, recovered: { valueMilli: 58_000, level: 'below' } };
  const direct: PerformanceCellV2 = { ...good, valueMilli: 80_000 };
  const final = (label: string) => ({
    state: 'final',
    label,
    councilEligibility: 'not-applicable',
    councilBlock: null,
  });
  const row = (
    id: number,
    calculatedAnnual: object,
    first = below,
    council: string | null = null,
  ) => ({
    ...matrix.rows[0]!,
    student: { ...matrix.rows[0]!.student, id, name: `ALUNO SINTETICO ${id}` },
    formalCouncilDecision: council === null ? null : ({ code: 1, label: council } as never),
    calculatedAnnual: calculatedAnnual as never,
    cells: [first, direct].map((cell, index) => ({ ...cell, offerId: index + 1 })),
  });
  const opened: unknown[][] = [];
  render(
    <PerformanceResultMatrixV2
      value={{
        ...matrix,
        offers,
        period: 'annual',
        rows: [
          row(1, final('APROVADO PELA RECUPERAÇÃO')),
          row(2, final('REPROVADO APÓS RECUPERAÇÃO'), lost),
          row(3, { state: 'council-eligible', label: null }, lost),
          row(4, final('EM RECUPERAÇÃO')),
          row(5, final('REPROVADO APÓS RECUPERAÇÃO'), lost, 'APROVADO PELO CONSELHO'),
          row(6, { state: 'council-eligible', label: null }, lost, 'REPROVADO PELO CONSELHO'),
          row(7, { state: 'council-eligible', label: null }, lost, 'REPROVADO POR FALTA'),
        ],
      }}
      open={(...step) => opened.push(step)}
      allowedIds={null}
      focusOffer={() => undefined}
      statusOptions={[]}
      statuses={[null]}
      onStatusesChange={() => undefined}
    />,
  );
  const marks = (id: number) => [
    ...screen
      .getByRole('button', { name: `ALUNO SINTETICO ${id}` })
      .closest('tr')!
      .querySelectorAll<HTMLElement>('.performance-grade'),
  ];
  // Passed by the recovery: the component it was taken for shows the total after it, in its level's
  // colour and outlined; the other component stays as it is.
  const [recovered, other] = marks(1);
  expect(recovered!.textContent).toBe('62,0Total após a recuperação');
  expect(recovered!.dataset).toMatchObject({ level: 'at-or-above', recovered: '' });
  expect(other!.textContent).toContain('80,0');
  expect('recovered' in other!.dataset).toBe(false);
  // Failed after the recovery, left to the Conselho, and decided by it: the total after it too,
  // still below (the vote does not change what the matrix shows).
  for (const id of [2, 3, 5, 6, 7]) {
    const [after] = marks(id);
    expect(after!.textContent).toBe('58,0Total após a recuperação');
    expect(after!.dataset).toMatchObject({ level: 'below', recovered: '' });
  }
  // Still in recovery: the total before it, as it was.
  const [before] = marks(4);
  expect(before!.textContent).toContain('57,5');
  expect('recovered' in before!.dataset).toBe(false);
  // The outlined total opens the component on its recovery; the others, as before.
  const press = (id: number, column: number) => marks(id)[column]!.closest('button')!.click();
  press(1, 0);
  press(1, 1);
  press(3, 0);
  press(4, 0);
  expect(opened).toEqual([
    [1, 1, 'recovery'],
    [1, 2, undefined],
    [3, 1, 'recovery'],
    [4, 1, undefined],
  ]);
});

it("colours the other perspectives' lines by their marks in a trimester only", () => {
  const { matrix } = parallelFixture848();
  const student = matrix.rows[0]!.student;
  const away = { ...student, id: 2, name: 'ALUNO SINTETICO 2', status: 4 as const };
  const students = [student, { ...away, indicatorEligible: false }];
  const marked = (period: 1 | 'annual', bucket: 'above' | 'below' | 'incomplete') =>
    students.map((item) =>
      trimesterToneV2(period, item, [item.indicatorEligible ? bucket : 'excluded']),
    );
  expect(marked(1, 'above')).toEqual(['regular', undefined]);
  expect(marked(1, 'below')).toEqual(['withdrawn', undefined]);
  expect(marked(1, 'incomplete')).toEqual([null, undefined]);
  expect(marked('annual', 'below')).toEqual([undefined, undefined]);
  // With none of its own a line follows the student's situation, "Em curso" staying white.
  render(
    <PerformanceGridV2
      label="Matriz"
      columns={[]}
      open={() => undefined}
      rows={students.map((item) => ({ student: item, values: [] }))}
    />,
  );
  expect(colours()).toEqual(['transferred+', 'regular']);
});

it("gives a component's year the colour of how it was passed, or lost", () => {
  expect(componentToneV2(good, undefined)).toBe('regular');
  expect(componentToneV2(low, good)).toBe('approved-recovery');
  expect(componentToneV2(low, mark('recovery-pending'))).toBe('recovery');
  expect(componentToneV2(low, low)).toBe('withdrawn');
  expect(componentToneV2(low, mark('no-show'))).toBe('withdrawn');
  // Failed by the regimento: no recovery applies any more.
  expect(componentToneV2(low, mark('not-applicable'))).toBe('withdrawn');
  expect(componentToneV2(mark('unavailable'), mark('unavailable'))).toBeNull();
  expect(componentToneV2(undefined, undefined)).toBeNull();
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
