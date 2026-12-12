// @vitest-environment node
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import type { PerformanceCellV2 } from '../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { GradeValue } from '../../../src/features/gradebook/performance/performance-display-v2';

const cell: PerformanceCellV2 = {
  offerId: 844001,
  valueMilli: 19000,
  maximumMilli: 30000,
  state: 'complete',
  level: 'at-or-above',
  sourceReferenceMilli: null,
  sourceComparison: 'unavailable',
  recoveryApplicable: null,
};

it('preserves recorded zero and its below-minimum classification', () => {
  const html = renderToStaticMarkup(
    createElement(GradeValue, {
      cell: { ...cell, valueMilli: 0, level: 'below' },
      prominent: true,
    }),
  );
  expect(html).toContain('>0,0</span>');
  expect(html).toContain('text-danger');
  expect(html).toContain('Abaixo do limite');
  expect(html).not.toContain('arredondamento');
});

it.each([
  ['not-recorded', '—', 'Sem nota'],
  ['unavailable', '—', 'Indisponível'],
  ['not-applicable', '—', 'Não se aplica'],
  ['recovery-pending', 'REC', 'Pendente'],
  ['no-show', 'N/C', 'N/C'],
  ['repeat-failure', 'R/R', 'R/R'],
] as const)('preserves the essential %s state', (state, value, label) => {
  const stateCell: PerformanceCellV2 = {
    ...cell,
    state,
    valueMilli: null,
    level: state === 'repeat-failure' ? 'below' : 'not-classified',
  };
  const html = renderToStaticMarkup(
    createElement(GradeValue, { cell: stateCell, prominent: true }),
  );
  expect(html).toContain(`>${value}</span>`);
  expect(html).toContain(label);
  expect(html).not.toContain('arredondamento');
});
