// @vitest-environment node
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import type { PerformanceCellV2 } from '../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { GradeValue } from '../../../src/features/gradebook/performance/performance-display-v2';
import { requestRelationalPerformanceV2 } from '../../../src/features/gradebook/performance/relational-performance-client-v2';

const cell: PerformanceCellV2 = {
  offerId: 844001,
  valueMilli: 19000,
  rawMilli: 19200,
  maximumMilli: 30000,
  state: 'complete',
  level: 'at-or-above',
  sourceReferenceMilli: null,
  sourceComparison: 'unavailable',
  recoveryApplicable: null,
};
afterEach(() => {
  vi.unstubAllGlobals();
});

it('preserves recorded zero and its below-minimum classification', () => {
  const html = renderToStaticMarkup(
    createElement(GradeValue, {
      cell: { ...cell, valueMilli: 0, rawMilli: 0, level: 'below' },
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
  delete stateCell.rawMilli;
  const html = renderToStaticMarkup(
    createElement(GradeValue, { cell: stateCell, prominent: true }),
  );
  expect(html).toContain(`>${value}</span>`);
  expect(html).toContain(label);
  expect(html).not.toContain('arredondamento');
});

it('never asks for the unused raw sum and preserves the existing auth failure', async () => {
  const fetchMock = vi.fn<typeof fetch>(async () => new Response(null, { status: 403 }));
  vi.stubGlobal('fetch', fetchMock);
  const response = await requestRelationalPerformanceV2({
    transportVersion: 2,
    operation: 'cell-detail',
    year: 2026,
    classId: 844001,
    studentId: 844001,
    offerId: 844001,
    period: 2,
    mode: 'regular',
  });
  expect(response.state).toBe('not-authorized');
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).not.toHaveProperty(
    'includeRawSum',
  );
  await requestRelationalPerformanceV2({
    transportVersion: 2,
    operation: 'matrix',
    year: 2026,
    classId: 844001,
    period: 2,
    mode: 'regular',
    statuses: [null],
  });
  expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).not.toHaveProperty(
    'includeRawSum',
  );
});
