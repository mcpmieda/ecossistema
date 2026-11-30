import { createElement, StrictMode } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QrBatchToolsV1 } from '../../../../src/features/student-portal-admin/credentials/qr-batch-tools-v1';
import { QR_CLASS_V1, QR_META_V1, qrJsonV1, qrMockV1, syntheticQrRendererV1 } from './fixtures-v1';
import { qrPrintIdV1 } from '../../qr-print/fixtures-v1';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:synthetic-private-qr'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type ToolsPropsV1 = Parameters<typeof QrBatchToolsV1>[0];
/** The tools of the class list (tela Alunos), with the synthetic class and its scope version. */
function toolsV1(mock: ReturnType<typeof qrMockV1>, overrides: Partial<ToolsPropsV1> = {}) {
  return createElement(QrBatchToolsV1, {
    client: mock.client,
    accounts: mock.accounts,
    selected: new Set<string>(),
    academicYear: 2026,
    classId: 755001,
    scopeVersion: 755,
    label: 'SYNTHETIC CLASS 6A',
    canWrite: true,
    pendingBirth: false,
    hasMore: false,
    onCommitted: () => {},
    renderArtifact: syntheticQrRendererV1,
    ...overrides,
  });
}
/** The class version read again, as the class list does: one accounts-read row of the class. */
const readScopeVersionV1 = (mock: ReturnType<typeof qrMockV1>) =>
  vi.fn(async (signal: AbortSignal) => {
    const page = await mock.reader.query(
      { contractVersion: 2, operation: 'accounts-read', scope: QR_CLASS_V1, page: { limit: 1 } },
      signal,
    );
    if (page.state !== 'accounts-read') throw new Error('synthetic-unexpected-read');
    return page.scopeVersion;
  });
const pdf = () => screen.getByRole('button', { name: 'Baixar PDF' });
const firstOnly = () => new Set([qrPrintIdV1(1)]);

describe('PDF of QR for the class list', () => {
  it('leaves out an account whose birth was not confirmed by the backend', () => {
    const mock = qrMockV1();
    mock.accounts[0]!.firstAccess = {
      state: 'birth-unconfirmed',
      qrIssued: true,
      recoveryReady: false,
    };
    render(toolsV1(mock));
    expect(screen.getByText('Lista inteira · 2')).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
  });
  it('generates and downloads in one explicit action, using the accounts version', async () => {
    const mock = qrMockV1();
    render(toolsV1(mock, { selected: firstOnly() }));
    expect(screen.getByText('1 selecionados')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Cartão completo · 9,35 × 5,9 cm' })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: 'Somente QR' })).toBeNull();
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(mock.writes).toHaveLength(1);
    expect(mock.writes[0]).toMatchObject({
      operation: 'qr-batch',
      expectedVersion: 755,
      accountIds: [qrPrintIdV1(1)],
      classId: 755001,
      mode: 'qr-name-class',
      confirmed: true,
    });
    expect(mock.queries).toHaveLength(0);
    expect(document.body.textContent).not.toContain('/access#');
  });
  it('downloads a ready PDF again without another QR request', async () => {
    const mock = qrMockV1();
    render(toolsV1(mock, { selected: firstOnly() }));
    fireEvent.click(pdf());
    const ready = await screen.findByRole('button', { name: 'Baixar PDF pronto' });
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    fireEvent.click(ready);
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(2);
    expect(mock.writes).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Preparar outro PDF' }));
    expect(pdf()).toBeTruthy();
    expect(mock.writes).toHaveLength(1);
  });
  it.each([
    ['qr-only', 'Somente QR'],
    ['qr-name', 'QR + nome'],
  ] as const)(
    'uses the selected %s mode without sending the optional instruction to the server',
    async (mode, label) => {
      const mock = qrMockV1();
      render(toolsV1(mock, { selected: firstOnly() }));
      fireEvent.click(screen.getByRole('radio', { name: 'QR compacto' }));
      fireEvent.click(screen.getByRole('radio', { name: label }));
      fireEvent.click(screen.getByRole('checkbox', { name: 'Adicionar instrução ao cartão' }));
      fireEvent.change(screen.getByRole('textbox', { name: 'Instrução abaixo do QR' }), {
        target: { value: 'INSTRUCAO SINTETICA LOCAL' },
      });
      fireEvent.click(pdf());
      await waitFor(() => expect(mock.writes).toHaveLength(1));
      expect(mock.writes[0]).toMatchObject({ mode });
      expect(mock.bodies[0]).not.toContain('INSTRUCAO SINTETICA LOCAL');
      await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    },
  );
  it('keeps the ready file while open and prepares another mode without an expiration step', async () => {
    const timers = vi.spyOn(globalThis, 'setTimeout');
    const mock = qrMockV1();
    render(toolsV1(mock, { selected: firstOnly() }));
    fireEvent.click(screen.getByRole('radio', { name: 'QR compacto' }));
    fireEvent.click(screen.getByRole('radio', { name: 'QR + nome' }));
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(timers.mock.calls.some((call) => call[1] === 5 * 60_000)).toBe(false);
    expect(screen.getByRole('button', { name: 'Baixar PDF pronto' })).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Somente QR' }));
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(2));
    expect(mock.writes.map((entry) => entry.operation === 'qr-batch' && entry.mode)).toEqual([
      'qr-name',
      'qr-only',
    ]);
  });
  it('asks for a selection while the list loads, then prepares every QR in chunks of four', async () => {
    const mock = qrMockV1({ count: 105 });
    const view = render(toolsV1(mock, { hasMore: true }));
    expect(screen.getByText('0 selecionados')).toBeTruthy();
    expect(pdf().hasAttribute('disabled')).toBe(true);
    view.rerender(toolsV1(mock));
    expect(screen.getByText('Lista inteira · 105')).toBeTruthy();
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(mock.writes).toHaveLength(27);
    expect(
      mock.writes.every((entry) => entry.operation === 'qr-batch' && entry.accountIds.length <= 4),
    ).toBe(true);
    expect(
      mock.writes.flatMap((entry) => (entry.operation === 'qr-batch' ? entry.accountIds : [])),
    ).toHaveLength(105);
  }, 30_000);
  it('repeats a later chunk once with the version read again after a school-wide change', async () => {
    let writes = 0;
    const mock = qrMockV1({
      count: 8,
      write: () => {
        // An account outside the class changes between the first and the second chunk.
        if (++writes === 2) mock.setScopeVersion(756);
        return undefined;
      },
    });
    const readScopeVersion = readScopeVersionV1(mock);
    render(toolsV1(mock, { readScopeVersion }));
    expect(screen.getByText('Lista inteira · 8')).toBeTruthy();
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(readScopeVersion).toHaveBeenCalledTimes(1);
    expect(mock.writes.map((entry) => entry.expectedVersion)).toEqual([755, 755, 756]);
    expect(mock.writes[2]).toMatchObject({
      accountIds: (mock.writes[1] as unknown as { accountIds: readonly string[] }).accountIds,
    });
    expect(mock.writes[2]!.idempotencyKey).not.toBe(mock.writes[1]!.idempotencyKey);
    expect(screen.queryByText(/A turma mudou/)).toBeNull();
  });
  it('still stops when the first chunk meets a conflict', async () => {
    const mock = qrMockV1({ count: 8 });
    const readScopeVersion = readScopeVersionV1(mock);
    render(toolsV1(mock, { readScopeVersion }));
    mock.setScopeVersion(756);
    fireEvent.click(pdf());
    await screen.findByText(/A turma mudou/);
    expect(readScopeVersion).not.toHaveBeenCalled();
    expect(mock.writes).toHaveLength(1);
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
  });
  it('retries rendering after a confirmed command without issuing another QR command', async () => {
    let calls = 0;
    const renderer = vi.fn(async (...args: Parameters<typeof syntheticQrRendererV1>) => {
      if (++calls === 1) throw new Error('synthetic render failure');
      return syntheticQrRendererV1(...args);
    });
    const mock = qrMockV1();
    render(toolsV1(mock, { selected: firstOnly(), renderArtifact: renderer }));
    fireEvent.click(pdf());
    const retry = await screen.findByRole('button', { name: 'Repetir mesma solicitação' });
    await waitFor(() => expect(retry.hasAttribute('disabled')).toBe(false));
    fireEvent.click(retry);
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(mock.writes).toHaveLength(1);
    expect(renderer).toHaveBeenCalledTimes(2);
  });
  it('keeps the exact request when a response is lost, never treating the failure as success', async () => {
    let writes = 0;
    const mock = qrMockV1({
      write: () =>
        ++writes <= 2 ? Promise.reject(new Error('synthetic lost response')) : undefined,
    });
    render(toolsV1(mock, { selected: firstOnly() }));
    fireEvent.click(pdf());
    const retry = await screen.findByRole('button', { name: 'Repetir mesma solicitação' });
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
    await waitFor(() => expect(retry.hasAttribute('disabled')).toBe(false));
    fireEvent.click(retry);
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(new Set(mock.bodies).size).toBe(1);
  });
  it.each(['forbidden', 'unauthenticated'] as const)(
    'reports %s without a download or silent repeat',
    async (state) => {
      const lost = vi.fn(),
        mock = qrMockV1({
          write: () =>
            Promise.resolve(qrJsonV1({ ...QR_META_V1, state }, state === 'forbidden' ? 403 : 401)),
        });
      render(toolsV1(mock, { selected: firstOnly(), onAuthorizationLost: lost }));
      fireEvent.click(pdf());
      await waitFor(() => expect(lost).toHaveBeenCalledTimes(1));
      expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
      expect(mock.writes).toHaveLength(1);
    },
  );
  it('mounting under StrictMode never emits credentials', () => {
    const mock = qrMockV1();
    render(createElement(StrictMode, null, toolsV1(mock)));
    expect(screen.getByText('Lista inteira · 3')).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
  });
});
