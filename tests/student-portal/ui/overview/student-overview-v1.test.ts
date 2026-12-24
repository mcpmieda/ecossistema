import { createElement, StrictMode } from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentOverviewV1 } from '../../../../src/features/student-portal-admin/overview/student-overview-v1';
import { operationsMockV1, opJsonV1, OP_META_V1 } from './fixtures-v1';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const overview = (
  mock: ReturnType<typeof operationsMockV1>,
  academicYear = 2026,
  props: Partial<Parameters<typeof StudentOverviewV1>[0]> = {},
) => createElement(StudentOverviewV1, { ...mock.props, academicYear, ...props });
const accounts = () => screen.queryByRole('list', { name: 'Situação das contas' });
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
    expect(accounts()).toBeNull();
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
    // Every account is in one of the four states; what each may do now is told apart.
    expect(
      within(accounts()!)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Ativa3100%', 'Primeiro acesso00%', 'Redefinição pendente00%', 'Sem cartão00%']);
    expect(
      within(screen.getByRole('list', { name: 'Acesso ao Portal' })).getAllByRole('listitem'),
    ).toHaveLength(4);
    expect(
      screen.getByRole('img', {
        name: 'Ativa: 3; Primeiro acesso: 0; Redefinição pendente: 0; Sem cartão: 0',
      }),
    ).toBeTruthy();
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
    expect(accounts()).toBeNull();
    expect(mock.queries.filter((q) => q.operation === 'health')).toHaveLength(1);
  });
  it('opens the students behind a number', async () => {
    const mock = operationsMockV1();
    const opened: unknown[] = [];
    render(
      overview(mock, 2026, {
        onOpenAccounts: (view) => opened.push(view),
        onOpenSessions: () => opened.push('sessions'),
      }),
    );
    await screen.findByText('Operando normalmente');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /^Primeiro acesso/u }));
    await user.click(screen.getByRole('button', { name: /^Bloqueadas/u }));
    await user.click(screen.getByRole('button', { name: /^Sessões ativas/u }));
    expect(opened).toEqual([{ state: 'pending-activation' }, { block: 'blocked' }, 'sessions']);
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
    expect(accounts()).toBeNull();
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
