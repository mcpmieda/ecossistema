import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudentCredentialsV1 } from '../../../../src/features/student-portal-admin/credentials/student-credentials-v1';
import { createQrPrintV1 } from '../../../../src/features/student-portal-admin/credentials/qr-print-v1';
import {
  announcePhotoChangeV1,
  PHOTO_CHANGED_EVENT_V1,
} from '../../../../src/features/student-photos/catalog-client-v1';
import { LiveRefreshScopeV1 } from '../../../../src/shared/live-data/live-refresh-scope-v1';
import { QR_META_V1, cardImageV1, drawnCardV1, qrJsonV1, qrMockV1 } from './fixtures-v1';
import { qrPrintIdV1, qrPrintUrlV1 } from '../../qr-print/fixtures-v1';

const card = vi.hoisted(() => ({ draw: vi.fn() }));
vi.mock(
  '../../../../src/features/student-portal-admin/credentials/qr-access-card-render-v1',
  () => ({ renderQrAccessCardV1: card.draw }),
);

const downloads: string[] = [];
beforeEach(() => {
  downloads.length = 0;
  card.draw.mockReset().mockImplementation(drawnCardV1);
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:synthetic-private-qr'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    downloads.push(this.download);
  });
  // No student has a photo, unless the test says otherwise.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type Mock = ReturnType<typeof qrMockV1>;
type Props = Parameters<typeof StudentCredentialsV1>[0];
const tab = (mock: Mock, overrides: Partial<Props> = {}) => (
  <StudentCredentialsV1
    client={mock.client}
    account={mock.accounts[0]!}
    canWrite
    readOnly={false}
    regenerateQr={{ disabled: false, waiting: false, open: vi.fn() }}
    onReload={vi.fn()}
    {...overrides}
  />
);
const cardOnScreen = () => screen.findByRole('img', { name: 'Cartão completo de acesso' });
const noCard = () => screen.queryByRole('img', { name: 'Cartão completo de acesso' });
const complete = cardImageV1('SYNTHETIC PRINT 001', qrPrintUrlV1(1));

describe('QR tab of the student record: the complete card, never issued by opening it', () => {
  it('asks once for the QR in force and shows only the complete card', async () => {
    const mock = qrMockV1();
    const view = render(tab(mock));
    // Admin CSP only allows data: images; a blob: preview would render broken.
    expect((await cardOnScreen()).getAttribute('src')).toBe(complete);
    expect(mock.writes).toHaveLength(1);
    expect(mock.writes[0]).toMatchObject({
      operation: 'qr-reprint',
      expectedVersion: 7,
      accountId: qrPrintIdV1(1),
    });
    // The record already read the account: the tab reads it no more.
    expect(mock.queries).toHaveLength(0);
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Baixar cartão',
      'Copiar cartão',
      'Imprimir cartão',
      'Mudar QR',
    ]);
    expect(screen.getByText('Sem foto cadastrada')).toBeTruthy();
    expect(document.body.innerHTML).not.toContain('/access#');
    view.rerender(tab(mock));
    view.unmount();
    expect(noCard()).toBeNull();
    expect(mock.writes).toHaveLength(1);
  });

  it('draws the portrait and the name while the QR is on its way', async () => {
    let answer!: () => void;
    const mock: Mock = qrMockV1({
      write: () =>
        new Promise((done) => {
          answer = () =>
            done(
              qrJsonV1({
                ...QR_META_V1,
                state: 'qr',
                version: 7,
                cards: [{ accountId: qrPrintIdV1(1), qr: qrPrintUrlV1(1), mode: 'qr-only' }],
              }),
            );
        }),
    });
    const { container } = render(tab(mock));
    const shown = () => container.querySelector('.pa-qr__card img')?.getAttribute('src');
    await waitFor(() => expect(shown()).toBe(cardImageV1('SYNTHETIC PRINT 001')));
    expect(noCard()).toBeNull();
    const download = screen.getByRole<HTMLButtonElement>('button', { name: 'Baixar cartão' });
    expect(download.disabled).toBe(true);
    answer();
    expect((await cardOnScreen()).getAttribute('src')).toBe(complete);
    expect(download.disabled).toBe(false);
  });

  it('downloads the card under the name of the student, and says when it cannot be copied', async () => {
    render(tab(qrMockV1()));
    await cardOnScreen();
    fireEvent.click(screen.getByRole('button', { name: 'Baixar cartão' }));
    expect(downloads).toEqual(['CARTÃO DE ACESSO - SYNTHETIC PRINT 001.png']);
    fireEvent.click(screen.getByRole('button', { name: 'Copiar cartão' }));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Cópia indisponível neste navegador. Use Baixar cartão.',
    );
  });

  it('drops an old print failure once the operator prints again', async () => {
    render(tab(qrMockV1()));
    await cardOnScreen();
    const print = screen.getByRole('button', { name: 'Imprimir cartão' });
    const stylesheet = () =>
      document.querySelector<HTMLIFrameElement>('iframe.pa-qr-print-host')!.contentDocument!.head
        .lastElementChild!;
    fireEvent.click(print);
    fireEvent.error(stylesheet());
    await screen.findByText(/Não foi possível imprimir o cartão/);
    fireEvent.click(print);
    expect(screen.queryByText(/Não foi possível imprimir o cartão/)).toBeNull();
  });

  it('prints the card at its own size', async () => {
    const printer = createQrPrintV1();
    const printed = printer.print('data:image/jpeg;base64,AAAA');
    const frame = document.querySelector<HTMLIFrameElement>('iframe.pa-qr-print-host')!;
    const image = frame.contentDocument!.querySelector('img')!;
    expect(image.className).toBe('qr-print-card');
    expect(image.alt).toBe('Cartão de acesso');
    printer.clear();
    expect(await printed).toBe(false);
  });

  it('clears the card when photo access is forbidden', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 403 })),
    );
    const lost = vi.fn();
    render(tab(qrMockV1(), { onAuthorizationLost: lost }));
    await waitFor(() => expect(lost).toHaveBeenCalledTimes(1));
    expect(lost.mock.calls[0]?.[0]).toMatchObject({ state: 'forbidden' });
    expect(noCard()).toBeNull();
  });

  it('makes the card without a photo that does not load, and says so', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 503 })),
    );
    const mock = qrMockV1();
    render(tab(mock));
    expect((await screen.findByText('A foto não carregou', {}, { timeout: 4000 })).tagName).toBe(
      'OUTPUT',
    );
    expect((await cardOnScreen()).getAttribute('src')).toBe(complete);
    // Asked for again, with the QR it already has: no other reprint is recorded.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 404 })),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByText('Sem foto cadastrada')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).toBeNull();
    expect(mock.writes).toHaveLength(1);
  });

  it('does not issue or regenerate a missing QR just by opening the tab', async () => {
    const mock = qrMockV1();
    mock.accounts[0]!.firstAccess = { state: 'qr-missing', qrIssued: false, recoveryReady: true };
    const open = vi.fn();
    render(tab(mock, { regenerateQr: { disabled: false, waiting: false, open } }));
    expect(screen.getByText(/Nenhum QR emitido/)).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Mudar QR' }));
    expect(open).toHaveBeenCalledOnce();
  });

  it('removes the private image when the permission is lost', async () => {
    const mock = qrMockV1();
    const view = render(tab(mock));
    await cardOnScreen();
    view.rerender(tab(mock, { canWrite: false, readOnly: true }));
    expect(noCard()).toBeNull();
    expect(screen.getByText('Somente operadores autorizados podem consultar o QR.')).toBeTruthy();
    expect(mock.writes).toHaveLength(1);
  });

  it('takes the card away while an action is saved and asks once for the one it left', async () => {
    const mock = qrMockV1();
    const view = render(tab(mock));
    await cardOnScreen();
    const saving = { disabled: true, waiting: true, open: vi.fn() };
    view.rerender(tab(mock, { canWrite: false, regenerateQr: saving }));
    expect(noCard()).toBeNull();
    expect(screen.queryByText(/O cartão é só para alunos com turma/)).toBeNull();
    mock.accounts[0] = { ...mock.accounts[0]!, version: 8 };
    view.rerender(tab(mock));
    await cardOnScreen();
    view.rerender(tab(mock, { account: { ...mock.accounts[0]! } }));
    expect(mock.writes.map((write) => 'expectedVersion' in write && write.expectedVersion)).toEqual(
      [7, 8],
    );
  });

  it('never asks for a reprint while its tab is hidden', async () => {
    const mock = qrMockV1();
    const inScope = (active: boolean) => (
      <LiveRefreshScopeV1 active={active}>{tab(mock)}</LiveRefreshScopeV1>
    );
    const view = render(inScope(false));
    await act(async () => undefined);
    expect(mock.writes).toHaveLength(0);
    view.rerender(inScope(true));
    await cardOnScreen();
    view.rerender(inScope(false));
    view.rerender(inScope(true));
    expect(noCard()).not.toBeNull();
    expect(mock.writes).toHaveLength(1);
  });

  it('draws the card again when the photo changes, with the QR it already has', async () => {
    const mock = qrMockV1();
    render(tab(mock));
    await cardOnScreen();
    const subject = (reference: number) => ({
      source: 'portal' as const,
      academicYear: 2026,
      accountIds: [qrPrintIdV1(reference)],
    });
    const catalog = { studentUid: qrPrintIdV1(1), revision: null } as Parameters<
      typeof announcePhotoChangeV1
    >[1];
    act(() => announcePhotoChangeV1(subject(2), catalog));
    act(() => void window.dispatchEvent(new Event(PHOTO_CHANGED_EVENT_V1)));
    expect(card.draw).toHaveBeenCalledTimes(1);
    act(() => announcePhotoChangeV1(subject(1), catalog));
    // The card before stays on screen until the new one is drawn.
    expect(noCard()).not.toBeNull();
    await waitFor(() => expect(card.draw).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: 'Baixar cartão' }).disabled,
      ).toBe(false),
    );
    expect(mock.writes).toHaveLength(1);
  });

  it('takes the card away when the page is left and asks again when it comes back', async () => {
    const mock = qrMockV1();
    render(tab(mock));
    await cardOnScreen();
    act(() => void window.dispatchEvent(new Event('pagehide')));
    expect(noCard()).toBeNull();
    const show = (persisted: boolean) =>
      act(() => {
        window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted }));
      });
    show(false);
    expect(mock.writes).toHaveLength(1);
    show(true);
    await cardOnScreen();
    expect(mock.writes).toHaveLength(2);
  });

  it('draws again, without another command, after the drawing fails', async () => {
    card.draw.mockRejectedValueOnce(new Error('synthetic canvas failure'));
    const mock = qrMockV1();
    render(tab(mock));
    await screen.findByText(/o cartão não ficou pronto/);
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar novamente' }));
    await cardOnScreen();
    expect(mock.writes).toHaveLength(1);
  });

  it('reads the record again when its version is no longer the one in force', async () => {
    const mock = qrMockV1({
      write: () => Promise.resolve(qrJsonV1({ ...QR_META_V1, state: 'conflict' }, 409)),
    });
    const onReload = vi.fn();
    render(tab(mock, { onReload }));
    fireEvent.click(await screen.findByRole('button', { name: 'Recarregar QR atual' }));
    expect(onReload).toHaveBeenCalledOnce();
    expect(mock.writes).toHaveLength(1);
  });
});
