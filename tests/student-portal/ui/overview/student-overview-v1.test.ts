import { createElement, StrictMode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentOverviewV1 } from '../../../../src/features/student-portal-admin/overview/student-overview-v1';
import { operationsMockV1, opJsonV1, OP_META_V1 } from './fixtures-v1';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const overview = (mock: ReturnType<typeof operationsMockV1>, academicYear = 2026) =>
  createElement(StudentOverviewV1, { ...mock.props, academicYear });
describe('actual operational summary and health', () => {
  it('honors rate limiting instead of reporting a successful partial read', async () => {
    const mock = operationsMockV1({
      query: (q) =>
        q.operation === 'overview'
          ? Promise.resolve(
              opJsonV1({ ...OP_META_V1, state: 'rate-limited' }, 429, { 'Retry-After': '30' }),
            )
          : undefined,
    });
    render(overview(mock));
    await screen.findByText('Limite temporário. Aguarde para consultar novamente.');
    expect(
      (screen.getByRole('button', { name: 'Tentar novamente' }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(document.querySelector('.pa-dashboard-stats, dl')).toBeNull();
    expect(mock.queries.some((q) => q.operation === 'health')).toBe(false);
  });
  it.each([
    ['normal', 'Operando normalmente'],
    ['attention', 'Atenção'],
    ['intervention', 'Intervenção necessária'],
  ] as const)('translates %s without decorative metrics', async (status, label) => {
    const mock = operationsMockV1({ health: status });
    render(createElement(StrictMode, null, overview(mock)));
    await screen.findByText(label);
    expect(screen.getByText('Sessões ativas')).toBeTruthy();
    expect(screen.queryByText(/As categorias se sobrepõem/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Sobre Sessões ativas' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Sobre Senha a redefinir' })).toBeNull();
    expect(document.querySelectorAll('.pa-stat')).toHaveLength(6);
    // Cards cannot be valid dt/dd groups; the counts are a plain list of label and value.
    expect(document.querySelectorAll('.pa-dashboard-stats > li')).toHaveLength(6);
    expect(document.querySelector('.pa-dashboard-stats dt, .pa-dashboard-stats dd')).toBeNull();
    expect(document.querySelector('svg[role="img"],canvas')).toBeNull();
    expect(mock.queries.some((q) => q.operation === 'health')).toBe(false);
  });
  it('keeps actual health observable when counts fail and never substitutes zero totals', async () => {
    const mock = operationsMockV1({
      query: (q) =>
        q.operation === 'overview'
          ? Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'unavailable' }, 503))
          : undefined,
    });
    render(overview(mock));
    await screen.findByText('Operando normalmente');
    expect(screen.getByText('Resumo indisponível.')).toBeTruthy();
    expect(document.querySelector('.pa-dashboard-stats, dl')).toBeNull();
    expect(mock.queries.filter((q) => q.operation === 'health')).toHaveLength(1);
  });
  it('counts who still has no card in the chosen year', async () => {
    const mock = operationsMockV1();
    render(overview(mock, 2027));
    await screen.findByText('Escola · 2027');
    expect(screen.getByText('Sem cartão')).toBeTruthy();
    expect(mock.queries).toEqual([
      expect.objectContaining({
        operation: 'overview',
        scope: { kind: 'school', academicYear: 2027 },
      }),
    ]);
    expect(mock.writes).toHaveLength(0);
  });
  it('says that a year just created has no students yet', async () => {
    const mock = operationsMockV1();
    mock.accounts.length = 0;
    render(overview(mock, 2027));
    expect(await screen.findByText('Nenhum aluno em 2027.')).toBeTruthy();
  });
  it('does not invent normal health on failure and clears counts if either request loses authorization', async () => {
    const mock = operationsMockV1({
      query: (q) =>
        q.operation === 'health'
          ? Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'unauthenticated' }, 401))
          : q.operation === 'overview'
            ? Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'unavailable' }, 503))
            : undefined,
    });
    render(overview(mock));
    await screen.findByText('Sessão administrativa expirada. Entre novamente.');
    expect(screen.queryByText('Operando normalmente')).toBeNull();
    expect(document.querySelector('.pa-dashboard-stats, dl')).toBeNull();
    expect(document.body.textContent).not.toContain('SYNTHETIC OP STUDENT');
  });
  it('does not request fallback health when the summary denies authorization', async () => {
    const mock = operationsMockV1({
      query: (q) =>
        q.operation === 'overview'
          ? Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'forbidden' }, 403))
          : undefined,
    });
    render(overview(mock));
    await screen.findByText('Sem permissão para esta consulta.');
    expect(mock.queries.some((q) => q.operation === 'health')).toBe(false);
    expect(screen.queryByText('Operando normalmente')).toBeNull();
  });
});
