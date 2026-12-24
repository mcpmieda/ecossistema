import { createElement, StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentSessionsV1 } from '../../../../src/features/student-portal-admin/sessions/student-sessions-v1';
import { operationsMockV1, opJsonV1, OP_META_V1, OP_ACCOUNT_V1 } from '../overview/fixtures-v1';
import { controlledContinuousObserverV1 } from '../continuous-observer-v1';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const SCHOOL = { kind: 'school', academicYear: 2026 } as const;
async function confirm() {
  const button = within(await screen.findByRole('alertdialog')).getByRole<HTMLButtonElement>(
    'button',
    { name: /^Encerrar sess/ },
  );
  // Only the fresh read lets it be confirmed.
  await waitFor(() => expect(button.disabled).toBe(false));
  fireEvent.click(button);
}
const choose = (view: 'Ativas' | 'Histórico') =>
  fireEvent.click(screen.getByRole('tab', { name: new RegExp(view) }));
describe('administrative sessions interface', () => {
  it('counts both views, keeps each one in place and reads both again after a revocation', async () => {
    const mock = operationsMockV1();
    const reads = (view: 'active' | 'history') =>
      mock.queries.filter((q) => q.operation === 'sessions-read' && q.sessionView === view).length;
    render(createElement(StudentSessionsV1, mock.props));
    await screen.findByRole('grid', { name: 'Sessões ativas' });
    expect(await screen.findByRole('tab', { name: /Ativas\s*1$/ })).toBeTruthy();
    expect(await screen.findByRole('tab', { name: /Histórico\s*3$/ })).toBeTruthy();
    choose('Histórico');
    expect(await screen.findByRole('grid', { name: 'Histórico de sessões' })).toBeTruthy();
    expect(screen.queryByRole('grid', { name: 'Sessões ativas' })).toBeNull();
    choose('Ativas');
    expect(await screen.findByRole('grid', { name: 'Sessões ativas' })).toBeTruthy();
    expect(screen.queryByText('Consultando sessões…')).toBeNull();
    expect([reads('active'), reads('history')]).toEqual([1, 1]);
    fireEvent.click(screen.getByRole('button', { name: 'Encerrar todas' }));
    await confirm();
    await screen.findByText('Sessões encerradas.');
    expect(await screen.findByText('Nenhuma sessão ativa.')).toBeTruthy();
    expect(await screen.findByRole('tab', { name: /Histórico\s*4$/ })).toBeTruthy();
    expect(mock.writes[0]).toMatchObject({ expectedVersion: 11, scope: OP_ACCOUNT_V1 });
  });
  it.each(['individual', 'account'] as const)(
    'reviews and commits %s with the correct fresh scope CAS',
    async (mode) => {
      const mock = operationsMockV1();
      render(createElement(StudentSessionsV1, { ...mock.props, scope: OP_ACCOUNT_V1 }));
      await screen.findByRole('grid', { name: 'Sessões ativas' });
      choose('Histórico');
      for (const label of ['Expirou', 'Encerrada', 'Sem acesso'])
        expect(await screen.findByText(label)).toBeTruthy();
      choose('Ativas');
      const button =
        mode === 'individual'
          ? (await screen.findAllByRole('button', { name: /Encerrar sessão de/ }))[0]!
          : screen.getByRole('button', { name: 'Encerrar todas' });
      fireEvent.click(button);
      const dialog = await screen.findByRole('alertdialog');
      expect(mock.writes).toHaveLength(0);
      expect(within(dialog).getByText(/Senha e QR permanecem/)).toBeTruthy();
      await confirm();
      await screen.findByText(mode === 'individual' ? 'Sessão encerrada.' : 'Sessões encerradas.');
      await screen.findByRole('region', { name: 'Sessões ativas' });
      expect(mock.writes[0]).toMatchObject({
        operation: 'sessions-revoke',
        scope: OP_ACCOUNT_V1,
        expectedVersion: 11,
        confirmed: true,
      });
      expect(mock.writes[0] && 'sessionId' in mock.writes[0]).toBe(mode === 'individual');
      expect(mock.sessions.filter((s) => !s.revokedAt)).toHaveLength(mode === 'individual' ? 2 : 0);
    },
  );
  it('does not end again a session that ended after the list was read', async () => {
    const mock = operationsMockV1();
    render(createElement(StudentSessionsV1, { ...mock.props, scope: SCHOOL }));
    const [button] = await screen.findAllByRole('button', { name: /Encerrar sessão de/ });
    Object.assign(mock.sessions[0]!, {
      revokedAt: new Date().toISOString(),
      validity: 'revoked',
    });
    fireEvent.click(button!);
    const dialog = await screen.findByRole('alertdialog');
    expect((await within(dialog).findByRole('alert')).textContent).toContain('O estado mudou.');
    expect(within(dialog).queryByRole('button', { name: /^Encerrar/ })).toBeNull();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Consultar novamente' }));
    expect(await screen.findByText('Nenhuma sessão ativa.')).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
  });
  it('keeps an unconfirmed answer in the dialog and repeats the same request', async () => {
    let offline = true;
    const mock = operationsMockV1({
      write: () => (offline ? Promise.reject(new TypeError('synthetic offline')) : undefined),
    });
    render(createElement(StudentSessionsV1, mock.props));
    fireEvent.click(await screen.findByRole('button', { name: 'Encerrar todas' }));
    await confirm();
    const dialog = screen.getByRole('alertdialog');
    const again = await within(dialog).findByRole('button', { name: 'Retomar encerramento' });
    await waitFor(() => expect((again as HTMLButtonElement).disabled).toBe(false));
    offline = false;
    fireEvent.click(again);
    await screen.findByText('Sessões encerradas.');
    expect(mock.bodies.length).toBeGreaterThan(1);
    expect(new Set(mock.bodies).size).toBe(1);
  });
  it('reads who is connected and both lists again at one touch, with the list in sight', async () => {
    let waiting = false;
    const mock = operationsMockV1({
      query: () => (waiting ? new Promise<Response>(() => {}) : undefined),
    });
    render(createElement(StudentSessionsV1, { ...mock.props, scope: SCHOOL }));
    await screen.findByRole('grid', { name: 'Sessões ativas' });
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Atualizar conexões' });
    await waitFor(() => expect(button.disabled).toBe(false));
    const before = mock.queries.length;
    waiting = true;
    fireEvent.click(button);
    await waitFor(() => expect(mock.queries).toHaveLength(before + 3));
    expect(
      mock.queries
        .slice(before)
        .map((q) => (q.operation === 'sessions-read' ? q.sessionView : q.operation))
        .sort(),
    ).toEqual(['active', 'history', 'presence']);
    expect(screen.getByRole('grid', { name: 'Sessões ativas' })).toBeTruthy();
    expect(screen.queryByText('Consultando sessões…')).toBeNull();
  });
  it('lists the school in the order of the server, and one student with no panel and no name', async () => {
    const mock = operationsMockV1({ count: 9 });
    const view = render(createElement(StudentSessionsV1, { ...mock.props, scope: SCHOOL }));
    const rows = within(await screen.findByRole('grid', { name: 'Sessões ativas' }))
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.getAttribute('data-key'));
    expect(rows).toEqual([0, 4, 8].map((n) => mock.sessions[n]!.sessionId));
    expect(screen.getByRole('complementary', { name: 'Controles de Sessões' })).toBeTruthy();
    expect(screen.getAllByText('SYNTHETIC OP STUDENT 1')).toHaveLength(3);
    view.rerender(createElement(StudentSessionsV1, { ...mock.props, scope: OP_ACCOUNT_V1 }));
    await screen.findByRole('grid', { name: 'Sessões ativas' });
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByText('SYNTHETIC OP STUDENT 1')).toBeNull();
  });
  it('Escape cancels without mutation and restores focus', async () => {
    const user = userEvent.setup(),
      mock = operationsMockV1();
    render(createElement(StudentSessionsV1, mock.props));
    const button = await screen.findByRole('button', { name: 'Encerrar todas' });
    await waitFor(() => expect((button as HTMLButtonElement).disabled).toBe(false));
    await user.click(button);
    await screen.findByRole('alertdialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button));
    expect(mock.writes).toHaveLength(0);
  });
  it('uses account CAS from a school row and reports a 401 to the panel', async () => {
    let denied = false;
    const mock = operationsMockV1({
      write: () => Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'unauthenticated' }, 401)),
      query: () =>
        denied
          ? Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'unauthenticated' }, 401))
          : undefined,
    });
    const lost = vi.fn();
    render(
      createElement(StudentSessionsV1, {
        ...mock.props,
        scope: SCHOOL,
        onAuthorizationLost: lost,
      }),
    );
    fireEvent.click((await screen.findAllByRole('button', { name: /Encerrar sessão de/ }))[0]!);
    await screen.findByRole('alertdialog');
    denied = true;
    await confirm();
    // The panel removes every protected view on a lost session (authorizationAwareFetchV1).
    await waitFor(() =>
      expect(lost).toHaveBeenCalledWith(expect.objectContaining({ state: 'unauthenticated' })),
    );
    expect(mock.writes[0]).toMatchObject({ scope: OP_ACCOUNT_V1, expectedVersion: 11 });
  });
  it('does not offer school-wide revocation, disables writes for read-only and pages beyond 100', async () => {
    const observer = controlledContinuousObserverV1();
    const mock = operationsMockV1({ count: 420 });
    render(
      createElement(
        StrictMode,
        null,
        createElement(StudentSessionsV1, {
          ...mock.props,
          scope: SCHOOL,
          canWrite: false,
        }),
      ),
    );
    const activeGrid = await screen.findByLabelText('Sessões ativas', {
      selector: '[role="grid"]',
    });
    const revokeButtons = () =>
      Array.from(
        activeGrid.querySelectorAll<HTMLButtonElement>('button[aria-label^="Encerrar sessão de"]'),
      );
    expect(screen.queryByText(/^Encerrar todas/, { selector: 'button' })).toBeNull();
    // The panel of the Painel says it once.
    expect(screen.queryByText('Somente leitura')).toBeNull();
    await waitFor(() => expect(revokeButtons()).toHaveLength(100));
    await waitFor(() => expect(observer.isObserving()).toBe(true));
    await act(async () => observer.intersect());
    await waitFor(() => expect(revokeButtons()).toHaveLength(105));
    expect(revokeButtons().every((button) => button.disabled)).toBe(true);
    expect(screen.queryByText('Próxima', { selector: 'button' })).toBeNull();
    expect(mock.queries.some((q) => q.operation === 'sessions-read' && q.page.cursor)).toBe(true);
    expect(mock.writes).toHaveLength(0);
  }, 20_000);
});
