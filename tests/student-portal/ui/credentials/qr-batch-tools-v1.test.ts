import { createElement, StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PHOTO_CHANGED_EVENT_V1 } from '../../../../src/features/student-photos/catalog-client-v1';
import { QrBatchToolsV1 } from '../../../../src/features/student-portal-admin/credentials/qr-batch-tools-v1';
import { QR_META_V1, qrJsonV1, qrMockV1 } from './fixtures-v1';
import { qrPrintIdV1 } from '../../qr-print/fixtures-v1';

const pdfOf = vi.hoisted(() => ({ prepare: vi.fn(), render: vi.fn() }));
vi.mock('../../../../src/features/student-portal-admin/credentials/qr-access-card-pdf-v1', () => ({
  prepareQrCardArtV1: pdfOf.prepare,
  renderQrAccessCardsPdfV1: pdfOf.render,
}));

beforeEach(() => {
  pdfOf.prepare.mockReset().mockReturnValue(async () => new Blob());
  pdfOf.render
    .mockReset()
    .mockResolvedValue({ file: () => new Blob(['SYNTHETIC PDF'], { type: 'application/pdf' }) });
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
    ...overrides,
  });
}
/** The tools on screen, once the PDF's code, asked for in advance, has arrived. */
async function openToolsV1(...input: Parameters<typeof toolsV1>) {
  const view = render(toolsV1(...input));
  await vi.dynamicImportSettled();
  return view;
}
const pdf = () => screen.getByRole('button', { name: 'Baixar PDF' });
const firstOnly = () => new Set([qrPrintIdV1(1)]);

describe('PDF of QR for the class list', () => {
  it('leaves out who has no year of birth to get in with', async () => {
    const mock = qrMockV1();
    mock.accounts[0]!.firstAccess = {
      state: 'birth-missing',
      qrIssued: false,
      recoveryReady: false,
    };
    await openToolsV1(mock);
    expect(screen.getByText('Lista inteira · 2')).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
  });
  it('generates and downloads in one explicit action, using the accounts version', async () => {
    const mock = qrMockV1();
    await openToolsV1(mock, { selected: firstOnly() });
    expect(screen.getByText('1 selecionado')).toBeTruthy();
    // Only the complete card: there is nothing to choose.
    expect(screen.queryByRole('tab')).toBeNull();
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(mock.writes).toHaveLength(1);
    expect(mock.writes[0]).toMatchObject({
      operation: 'qr-batch',
      expectedVersion: 755,
      accountIds: [qrPrintIdV1(1)],
      classId: 755001,
      mode: 'qr-name',
      confirmed: true,
    });
    expect(mock.queries).toHaveLength(0);
    expect(document.body.textContent).not.toContain('/access#');
  });
  it('downloads a ready PDF again without another QR request', async () => {
    const mock = qrMockV1();
    await openToolsV1(mock, { selected: firstOnly() });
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
  it('paints the portraits and names from the click, while the server issues the QR', async () => {
    let answer!: () => void;
    const mock = qrMockV1({
      write: () =>
        new Promise((done) => {
          answer = () => done(qrJsonV1({ ...QR_META_V1, state: 'conflict' }, 409));
        }),
    });
    await openToolsV1(mock, { selected: firstOnly() });
    fireEvent.click(pdf());
    await waitFor(() => expect(pdfOf.prepare).toHaveBeenCalledOnce());
    const [cards, year, signal] = pdfOf.prepare.mock.calls[0]!;
    expect(cards).toEqual([{ accountId: qrPrintIdV1(1), name: 'SYNTHETIC PRINT 001' }]);
    expect(year).toBe(2026);
    expect(screen.getByText('Preparando 1 cartão')).toBeTruthy();
    expect(signal.aborted).toBe(false);
    answer();
    await screen.findByText(/A turma mudou/);
    expect(signal.aborted).toBe(true);
    expect(pdfOf.render).not.toHaveBeenCalled();
  });
  it('says how many cards of the PDF are without a photo that did not load', async () => {
    pdfOf.prepare.mockImplementation((_cards, _year, _signal, { photoFailed }) => {
      photoFailed();
      photoFailed();
      return async () => new Blob();
    });
    await openToolsV1(qrMockV1());
    fireEvent.click(pdf());
    expect((await screen.findByRole('alert')).textContent).toBe(
      '2 cartões ficaram sem a foto, que não carregou.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Preparar outro PDF' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('no longer offers a ready file once the class was read after a later change', async () => {
    const mock = qrMockV1();
    const view = await openToolsV1(mock);
    fireEvent.click(pdf());
    await screen.findByRole('button', { name: 'Baixar PDF pronto' });
    view.rerender(toolsV1(mock, { selected: firstOnly() }));
    expect(pdf()).toBeTruthy();
    view.rerender(toolsV1(mock));
    expect(screen.getByRole('button', { name: 'Baixar PDF pronto' })).toBeTruthy();
    view.rerender(toolsV1(mock, { scopeVersion: 756 }));
    expect(pdf()).toBeTruthy();
    expect(mock.writes).toHaveLength(1);
  });
  it('no longer offers a ready file with the photo there was before a change', async () => {
    await openToolsV1(qrMockV1());
    fireEvent.click(pdf());
    await screen.findByRole('button', { name: 'Baixar PDF pronto' });
    act(() => void window.dispatchEvent(new Event(PHOTO_CHANGED_EVENT_V1)));
    expect(pdf()).toBeTruthy();
    fireEvent.click(pdf());
    await waitFor(() => expect(pdfOf.prepare).toHaveBeenCalledTimes(2));
  });
  it('draws the cards again when a photo changes on the way to the file', async () => {
    let first!: () => void;
    pdfOf.render.mockImplementationOnce(
      () => new Promise((done) => (first = () => done({ file: () => new Blob(['OLD']) }))),
    );
    const mock = qrMockV1();
    await openToolsV1(mock);
    fireEvent.click(pdf());
    await waitFor(() => expect(pdfOf.render).toHaveBeenCalledOnce());
    act(() => void window.dispatchEvent(new Event(PHOTO_CHANGED_EVENT_V1)));
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce());
    await act(async () => first());
    expect(pdfOf.prepare).toHaveBeenCalledTimes(2);
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce();
    expect(mock.writes).toHaveLength(1);
  });
  it('asks for a selection while the list loads, then prepares the whole class in one request', async () => {
    const mock = qrMockV1({ count: 40 });
    const view = await openToolsV1(mock, { hasMore: true });
    expect(screen.getByText('0 selecionados')).toBeTruthy();
    expect(pdf().hasAttribute('disabled')).toBe(true);
    view.rerender(toolsV1(mock));
    expect(screen.getByText('Lista inteira · 40')).toBeTruthy();
    fireEvent.click(pdf());
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(mock.writes).toEqual([
      expect.objectContaining({
        operation: 'qr-batch',
        academicYear: 2026,
        accountIds: mock.accounts.map((account) => account.accountId),
      }),
    ]);
  });
  it('stops when the class changed since the list was read', async () => {
    const mock = qrMockV1({ count: 8 });
    await openToolsV1(mock);
    mock.setScopeVersion(756);
    fireEvent.click(pdf());
    await screen.findByText(/A turma mudou/);
    expect(mock.writes).toHaveLength(1);
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
  });
  it('retries rendering after a confirmed command without issuing another QR command', async () => {
    pdfOf.render.mockRejectedValueOnce(new Error('synthetic render failure'));
    const mock = qrMockV1();
    await openToolsV1(mock, { selected: firstOnly() });
    fireEvent.click(pdf());
    const retry = await screen.findByRole('button', { name: 'Repetir mesma solicitação' });
    await waitFor(() => expect(retry.hasAttribute('disabled')).toBe(false));
    fireEvent.click(retry);
    await waitFor(() => expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1));
    expect(mock.writes).toHaveLength(1);
    expect(pdfOf.render).toHaveBeenCalledTimes(2);
  });
  it('keeps the exact request when a response is lost, never treating the failure as success', async () => {
    let writes = 0;
    const mock = qrMockV1({
      write: () =>
        ++writes <= 2 ? Promise.reject(new Error('synthetic lost response')) : undefined,
    });
    await openToolsV1(mock, { selected: firstOnly() });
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
      await openToolsV1(mock, { selected: firstOnly(), onAuthorizationLost: lost });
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
