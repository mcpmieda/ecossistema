import { createElement } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentCredentialsV1 } from '../../../../src/features/student-portal-admin/credentials/student-credentials-v1';
import { createQrPrintV1 } from '../../../../src/features/student-portal-admin/credentials/qr-print-v1';
import { qrMockV1 } from './fixtures-v1';
import { qrPrintIdV1 } from '../../qr-print/fixtures-v1';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:synthetic-private-qr'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('QR tab of the student record: the current QR, never issued by opening it', () => {
  it('automatically reprints only the current QR in the individual view and clears on unmount', async () => {
    const mock = qrMockV1(),
      view = render(createElement(StudentCredentialsV1, mock.props));
    const image = await screen.findByRole('img', { name: 'QR atual de acesso' });
    // Admin CSP only allows data: images; a blob: preview would render broken.
    expect(image.getAttribute('src')).toMatch(/^data:image\/png;base64,/u);
    expect(mock.writes).toHaveLength(1);
    expect(mock.writes[0]).toMatchObject({
      operation: 'qr-reprint',
      expectedVersion: 7,
      accountId: qrPrintIdV1(1),
    });
    expect(screen.queryByRole('button', { name: 'Baixar PDF' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Imprimir QR' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar QR' }));
    await screen.findByText(/Cópia indisponível/);
    view.unmount();
    expect(screen.queryByRole('img', { name: 'QR atual de acesso' })).toBeNull();
  });
  it('drops an old print failure once the operator prints again', async () => {
    const mock = qrMockV1();
    render(createElement(StudentCredentialsV1, mock.props));
    const print = await screen.findByRole('button', { name: 'Imprimir QR' });
    const stylesheet = () =>
      document.querySelector<HTMLIFrameElement>('iframe.pa-qr-print-host')!.contentDocument!.head
        .lastElementChild!;
    fireEvent.click(print);
    fireEvent.error(stylesheet());
    await screen.findByText(/Não foi possível imprimir o QR/);
    fireEvent.click(print);
    expect(screen.queryByText(/Não foi possível imprimir o QR/)).toBeNull();
  });
  it('prints the card at its own size, not in the box of the bare QR', async () => {
    const printer = createQrPrintV1();
    const printed = printer.print('data:image/png;base64,AAAA', 'card');
    const frame = document.querySelector<HTMLIFrameElement>('iframe.pa-qr-print-host')!;
    const image = frame.contentDocument!.querySelector('img')!;
    expect(image.className).toBe('qr-print-card');
    expect(image.alt).toBe('Cartão de acesso');
    printer.clear();
    expect(await printed).toBe(false);
    void printer.print('data:image/png;base64,AAAA');
    expect(
      document
        .querySelector<HTMLIFrameElement>('iframe.pa-qr-print-host')!
        .contentDocument!.querySelector('img')!.className,
    ).toBe('qr-print-image');
    printer.clear();
  });
  it('clears the individual QR when photo access is forbidden', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 403 })),
    );
    const lost = vi.fn();
    const mock = qrMockV1();
    render(createElement(StudentCredentialsV1, { ...mock.props, onAuthorizationLost: lost }));
    await waitFor(() => expect(lost).toHaveBeenCalledTimes(1));
    expect(lost.mock.calls[0]?.[0]).toMatchObject({ state: 'forbidden' });
    expect(screen.queryByRole('img', { name: 'QR atual de acesso' })).toBeNull();
  });
  it('does not issue or regenerate a missing QR just by opening the individual view', async () => {
    const mock = qrMockV1();
    mock.accounts[0]!.firstAccess = { state: 'qr-missing', qrIssued: false, recoveryReady: true };
    render(createElement(StudentCredentialsV1, mock.props));
    await screen.findByText(/Nenhum QR emitido/);
    expect(mock.writes).toHaveLength(0);
  });
  it('removes private images on an identity or permission change', async () => {
    const mock = qrMockV1(),
      props = mock.props;
    const view = render(createElement(StudentCredentialsV1, props));
    await screen.findByRole('img', { name: 'QR atual de acesso' });
    view.rerender(
      createElement(StudentCredentialsV1, {
        ...props,
        identityKey: 'different-operator',
        canWrite: false,
      }),
    );
    expect(screen.queryByRole('img', { name: 'QR atual de acesso' })).toBeNull();
    await screen.findByText('Somente operadores autorizados podem consultar o QR.');
    expect(mock.writes).toHaveLength(1);
  });
});
