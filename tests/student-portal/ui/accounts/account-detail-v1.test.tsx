import { lazy, Suspense } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AccountDetailV1 } from '../../../../src/features/student-portal-admin/accounts/account-detail-v1';
import { AccountClosingPreviewV1 } from '../../../../src/features/student-portal-admin/accounts/account-closing-preview-v1';
import type { PortalAdminReadClientV2 } from '../../../../src/features/student-portal-admin/accounts/accounts-client-v2';
import { StudentCredentialsV1 } from '../../../../src/features/student-portal-admin/credentials/student-credentials-v1';
import { PortalClientErrorV1 } from '../../../../src/features/student-portal/shared/transport-v1';
import { accountJsonV1, accountsMockV1, ACCOUNT_META_V1 } from './fixtures-v1';

vi.mock('../../../../src/features/student-photos/student-photo-panel-v1', () => ({
  StudentPhotoPanelV1: () => <span>Editar foto</span>,
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const advance = async (milliseconds: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });
};
function openRecord(
  mock: ReturnType<typeof accountsMockV1>,
  extra: Partial<Parameters<typeof AccountDetailV1>[0]> = {},
) {
  const onClose = vi.fn();
  render(
    <AccountDetailV1
      {...mock.props}
      accountId={mock.accounts[0]!.accountId}
      parentScope={mock.props.scope}
      onClose={onClose}
      onChanged={vi.fn()}
      {...extra}
    />,
  );
  return onClose;
}
async function block() {
  fireEvent.click(screen.getByRole('button', { name: 'Bloquear acesso' }));
  await advance(0);
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar ação' }));
  await advance(0);
}

it('says when the read after a saved action fails, and offers to reload the record', async () => {
  let failing = false;
  const mock = accountsMockV1({
    count: 1,
    query: (input) =>
      failing && input.operation === 'accounts-read'
        ? Promise.resolve(accountJsonV1({ ...ACCOUNT_META_V1, state: 'unavailable' }, 503))
        : undefined,
  });
  openRecord(mock);
  await advance(0);
  failing = true;
  await block();
  await advance(0);
  expect(mock.accounts[0]!.blocked).toBe(true);
  expect(screen.getByText('Alteração salva.')).toBeTruthy();
  expect(screen.getByText(/Sincronização temporariamente indisponível/)).toBeTruthy();
  const reload = screen.getByRole('button', { name: 'Recarregar ficha' }) as HTMLButtonElement;
  failing = false;
  await advance(6_000);
  expect(reload.disabled).toBe(false);
  fireEvent.click(reload);
  await advance(0);
  expect(screen.getByRole('button', { name: 'Desbloquear acesso' })).toBeTruthy();
  expect(screen.queryByText(/Sincronização temporariamente indisponível/)).toBeNull();
});

it('reads again after a saved action even while an older read is still on its way', async () => {
  let release: ((response: Response) => void) | undefined;
  let hold = false;
  const mock = accountsMockV1({
    count: 1,
    query: (input) =>
      hold && input.operation === 'accounts-read'
        ? new Promise<Response>((resolve) => {
            hold = false;
            release = resolve;
          })
        : undefined,
  });
  openRecord(mock);
  await advance(0);
  // A background read sent before the write, answering with the account as it was.
  hold = true;
  fireEvent.focus(window);
  await advance(12_000);
  expect(release).toBeDefined();
  await block();
  await advance(0);
  release!(
    accountJsonV1({
      contractVersion: 2,
      requestId: ACCOUNT_META_V1.requestId,
      state: 'accounts-read',
      observedAt: '2026-09-13T15:00:00Z',
      scopeVersion: 4,
      items: [{ ...mock.accounts[0]!, blocked: false, version: 9 }],
      nextCursor: null,
      lastAuthenticationWindowMonths: 12,
    }),
  );
  await advance(0);
  expect(screen.getByRole('button', { name: 'Desbloquear acesso' })).toBeTruthy();
});

it('keeps the record open while an action is saving', async () => {
  const mock = accountsMockV1({ count: 1, write: () => new Promise<Response>(() => undefined) });
  const onClose = openRecord(mock);
  await advance(0);
  await block();
  expect(screen.getByText('Salvando…')).toBeTruthy();
  const close = screen.getByRole('button', { name: 'Fechar ficha' }) as HTMLButtonElement;
  expect(close.disabled).toBe(true);
  fireEvent.keyDown(screen.getByRole('dialog', { name: 'Ficha do aluno' }), { key: 'Escape' });
  await advance(0);
  expect(onClose).not.toHaveBeenCalled();
});

it('never blames a permission in the QR code tab while an action is saving', async () => {
  const mock = accountsMockV1({ count: 1, write: () => new Promise<Response>(() => undefined) });
  openRecord(mock, {
    initialSlot: 'credentials',
    slots: {
      credentials: ({ refresh, ...context }) => (
        <StudentCredentialsV1
          client={mock.props.client}
          {...context}
          readOnly={false}
          onReload={refresh}
        />
      ),
    },
  });
  await advance(0);
  await block();
  expect(screen.getByText('Salvando…')).toBeTruthy();
  expect(screen.queryByText('Somente operadores autorizados podem consultar o QR.')).toBeNull();
});

it('keeps the review as it was while its dialog leaves', async () => {
  openRecord(accountsMockV1({ count: 1 }));
  await advance(0);
  fireEvent.click(screen.getByRole('button', { name: 'Bloquear acesso' }));
  await advance(0);
  const dialog = screen.getByRole('alertdialog');
  const asked = dialog.textContent;
  expect(asked).toContain('SYNTHETIC ACCOUNT 001');
  // The browser is still fading it out.
  const leaving = { finished: new Promise(() => undefined) } as unknown as Animation;
  vi.spyOn(Element.prototype, 'getAnimations').mockReturnValue([leaving]);
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  await advance(0);
  expect(dialog.isConnected).toBe(true);
  expect(dialog.textContent).toBe(asked);
});

it('waits inside the record for an area whose code is still on its way', async () => {
  const mock = accountsMockV1({ count: 1 });
  const Late = lazy(() => new Promise<{ default: () => null }>(() => undefined));
  render(
    <Suspense fallback={<p>Carregando a página…</p>}>
      <AccountDetailV1
        {...mock.props}
        accountId={mock.accounts[0]!.accountId}
        parentScope={mock.props.scope}
        onClose={vi.fn()}
        onChanged={vi.fn()}
        slots={{ sessions: () => <Late /> }}
      />
    </Suspense>,
  );
  await advance(0);
  await advance(1_000);
  expect(screen.queryByText('Carregando a página…')).toBeNull();
  expect(screen.getByRole('group', { name: 'Ações de acesso' })).toBeTruthy();
});

it('names the action group and offers to edit the photo, but not of a student who left', async () => {
  const mock = accountsMockV1({ count: 1 });
  mock.accounts[0]!.eligibility = 'exit';
  openRecord(mock);
  await advance(0);
  expect(screen.getByText('Aluno com saída da escola: ficha somente para consulta.')).toBeTruthy();
  expect(screen.queryByText('Editar foto')).toBeNull();
  expect(screen.getByRole('group', { name: 'Ações de acesso' })).toBeTruthy();
  cleanup();
  openRecord(accountsMockV1({ count: 1 }));
  await advance(0);
  expect(screen.getByText('Editar foto')).toBeTruthy();
});

it('gives the slots a new revision after each saved action', async () => {
  const mock = accountsMockV1({ count: 1 });
  openRecord(mock, {
    initialSlot: 'closing',
    slots: { closing: (context) => <span>Revisão {context.revision}</span> },
  });
  await advance(0);
  expect(screen.getByText('Revisão 0')).toBeTruthy();
  await block();
  await advance(0);
  expect(screen.getByText('Revisão 1')).toBeTruthy();
});

it('opens on the area asked for with its tab in the middle of the strip', async () => {
  // jsdom has no layout: a strip 300 px wide whose last tab starts beyond its end.
  const layout = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: Element,
  ) {
    return this.getAttribute('role') === 'tab'
      ? new DOMRect(400, 0, 100, 30)
      : new DOMRect(0, 0, 300, 30);
  });
  openRecord(accountsMockV1({ count: 1 }), {
    initialSlot: 'settings',
    slots: { sessions: () => <span>Acessos</span>, settings: () => <span>Opções</span> },
  });
  await advance(0);
  layout.mockRestore();
  expect(screen.getByText('Opções')).toBeTruthy();
  const strip = screen
    .getByRole('tab', { name: 'Políticas' })
    .closest('.tabs__list-container__scroller')!;
  // The tab's middle (450) goes to the strip's (150).
  expect(strip.scrollLeft).toBe(300);
});

it('shows only what a student without a card has', async () => {
  const mock = accountsMockV1({ count: 1 });
  Object.assign(mock.accounts[0]!, { state: null, version: 0 });
  openRecord(mock, {
    slots: {
      credentials: () => <span>QR</span>,
      closing: () => <span>Relatório</span>,
      audit: () => <span>Eventos</span>,
      settings: () => <span>Opções</span>,
    },
  });
  await advance(0);
  expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
    'QR code',
    'Auditoria',
  ]);
});

const preview = (visibleToStudent: boolean) => ({
  contractVersion: 2,
  requestId: ACCOUNT_META_V1.requestId,
  observedAt: '2026-09-13T15:00:00Z',
  state: 'closing-preview',
  scope: { kind: 'account', academicYear: 2026, accountId: ACCOUNT_META_V1.requestId },
  available: true,
  visibleToStudent,
  mode: 'closed',
  closedPeriods: ['T1'],
  subjects: [],
});

it('reads the closing preview again on a new revision and retries a failed read', async () => {
  const query = vi.fn();
  const reader = { query } as unknown as PortalAdminReadClientV2;
  const scope = {
    kind: 'account',
    academicYear: 2026,
    accountId: ACCOUNT_META_V1.requestId,
  } as const;
  query.mockRejectedValueOnce(new PortalClientErrorV1('network-error'));
  const view = render(<AccountClosingPreviewV1 reader={reader} scope={scope} refreshKey={0} />);
  await advance(0);
  expect(screen.getByText('Prévia indisponível. Tente novamente.')).toBeTruthy();
  query.mockResolvedValueOnce(preview(true));
  fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await advance(0);
  expect(screen.getByText('O aluno já vê este fechamento no Portal.')).toBeTruthy();
  query.mockResolvedValueOnce(preview(false));
  view.rerender(<AccountClosingPreviewV1 reader={reader} scope={scope} refreshKey={1} />);
  await advance(0);
  expect(query).toHaveBeenCalledTimes(3);
  expect(screen.getByText(/o aluno ainda não vê este fechamento/)).toBeTruthy();
});

it('keeps the closing preview while it is read again, and never waits for an answer that came', async () => {
  const query = vi.fn();
  const reader = { query } as unknown as PortalAdminReadClientV2;
  const scope = preview(true).scope as Parameters<typeof AccountClosingPreviewV1>[0]['scope'];
  query.mockResolvedValueOnce(preview(true));
  const view = render(<AccountClosingPreviewV1 reader={reader} scope={scope} refreshKey={0} />);
  await advance(0);
  let answer!: (value: unknown) => void;
  query.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  view.rerender(<AccountClosingPreviewV1 reader={reader} scope={scope} refreshKey={1} />);
  await advance(0);
  expect(query).toHaveBeenCalledTimes(2);
  expect(screen.getByText('O aluno já vê este fechamento no Portal.')).toBeTruthy();
  answer({ ...preview(true), state: 'accounts-read' });
  await advance(0);
  expect(screen.getByText('Prévia indisponível. Tente novamente.')).toBeTruthy();
});

it('shows one trimester of the closing at a time, the most recent first', async () => {
  const good = (period: string) => ({
    period,
    mode: 'conclusion',
    level: 'good',
    conclusion: { code: 'line.good', variant: 0 },
  });
  const subject = (subjectId: number, label: string, periods: string[]) => ({
    subjectId,
    label,
    closings: periods.map(good),
  });
  const reader = {
    query: async () => ({
      ...preview(true),
      mode: 'conclusion',
      closedPeriods: ['T1', 'T2'],
      subjects: [subject(1, 'MATEMÁTICA', ['T1', 'T2']), subject(2, 'ARTE', ['T1'])],
    }),
  } as unknown as PortalAdminReadClientV2;
  const scope = preview(true).scope as Parameters<typeof AccountClosingPreviewV1>[0]['scope'];
  render(<AccountClosingPreviewV1 reader={reader} scope={scope} />);
  await advance(0);
  expect(screen.getByText('MATEMÁTICA')).toBeTruthy();
  expect(screen.queryByText('ARTE')).toBeNull();
  fireEvent.click(screen.getByRole('tab', { name: '1º trimestre' }));
  await advance(0);
  expect(screen.getByText('ARTE')).toBeTruthy();
});
