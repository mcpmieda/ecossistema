import { createElement } from 'react';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminCommandV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import type { BulkPreviewQueryV1 } from '../../../../shared/student-portal-contracts/bulk-v1';
import type { AccountSlotContextV1 } from '../../../../src/features/student-portal-admin/accounts/account-detail-v1';
import { StudentAccountsV1 } from '../../../../src/features/student-portal-admin/accounts/student-accounts-v1';
import { StudentCredentialsV1 } from '../../../../src/features/student-portal-admin/credentials/student-credentials-v1';
import { useBackClosesOverlayV1 } from '../../../../src/platform/back-closes-overlay-v1';
import { SYNTHETIC_QR_V1 } from '../../fixtures/contracts-fixtures-v1';
import { drawnCardV1 } from '../credentials/fixtures-v1';
import {
  ACCOUNT_CLASS_V1,
  ACCOUNT_META_V1,
  accountIdV1,
  accountJsonV1,
  accountsMockV1,
} from './fixtures-v1';

vi.mock(
  '../../../../src/features/student-portal-admin/credentials/qr-access-card-render-v1',
  () => ({
    renderQrAccessCardV1: (...input: Parameters<typeof drawnCardV1>) => drawnCardV1(...input),
  }),
);

type Mock = ReturnType<typeof accountsMockV1>;
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  );
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:synthetic-qr'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
  window.history.replaceState(null, '', '/#/painel-do-aluno?area=accounts');
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'userActivation');
});
const pause = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)));
/** The preview as the server gives it: only who has a card. */
function bulkPreviewV1(mock: Mock, input: BulkPreviewQueryV1) {
  const items = mock.accounts.filter((account) => account.state !== null);
  return accountJsonV1({
    ...ACCOUNT_META_V1,
    state: 'bulk-preview',
    action: input.action,
    scope: input.scope,
    scopeVersion: 4,
    totalCount: items.length,
    items: items.map((account) => ({
      accountId: account.accountId,
      version: account.version,
      classId: account.classId,
      name: account.name,
      classLabel: account.classLabel,
      ineligibility: null,
    })),
    proof: 'synthetic_proof_'.repeat(4),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 300_000).toISOString(),
    nextCursor: null,
  });
}
/** One individual action, as the server confirms it. */
function commitV1(mock: Mock, input: AdminCommandV1) {
  if (!('accountId' in input)) throw new Error('unexpected command');
  const account = mock.accounts.find((item) => item.accountId === input.accountId)!;
  if (input.operation === 'qr-reprint')
    return accountJsonV1({
      ...ACCOUNT_META_V1,
      state: 'qr',
      version: account.version,
      cards: [{ accountId: account.accountId, mode: 'qr-only', qr: SYNTHETIC_QR_V1 }],
    });
  if (account.version !== ('expectedVersion' in input ? input.expectedVersion : -1))
    return accountJsonV1({ ...ACCOUNT_META_V1, state: 'conflict' }, 409);
  account.version++;
  return accountJsonV1({
    ...ACCOUNT_META_V1,
    state: 'committed',
    version: account.version,
    operationId: accountIdV1(9001),
  });
}
const slotsV1 = (mock: Mock, readOnly = false) => ({
  sessions: () => createElement('p', null, 'SESSÕES'),
  credentials: (context: AccountSlotContextV1) =>
    createElement(StudentCredentialsV1, {
      client: mock.props.client,
      account: context.account,
      canWrite: context.canWrite,
      readOnly,
      regenerateQr: context.regenerateQr,
      onReload: context.refresh,
    }),
});
/** "N alunos serão afetados …" is one paragraph with the number apart. */
const affectedV1 = () =>
  waitFor(() => {
    const count = document.querySelector('.pa-bulk-dialog__count')?.textContent;
    expect(count).toBeTruthy();
    return count;
  });
async function openRecordV1() {
  const user = userEvent.setup();
  await user.click(
    await screen.findByRole('button', { name: 'Abrir ficha de SYNTHETIC ACCOUNT 001' }),
  );
  const record = within(await screen.findByRole('dialog', { name: 'Ficha do aluno' }));
  await record.findByRole('button', { name: 'Bloquear acesso' });
  const confirm = async (name: string) => {
    await user.click(record.getByRole('button', { name }));
    await user.click(await screen.findByRole('button', { name: 'Confirmar ação' }));
  };
  return { user, record, confirm };
}

/** The filters show counts too: this is the one of the list. */
const listedV1 = (count: string) => screen.findByText(count, { selector: '.desk-count' });

describe('bulk operations act on what is listed', () => {
  const renderClassV1 = (mock: Mock) =>
    render(
      createElement(StudentAccountsV1, {
        ...mock.props,
        scope: ACCOUNT_CLASS_V1,
        scopeLabel: 'SYNTHETIC CLASS A',
      }),
    );
  it('reaches only the listed students when a search narrows the class and nobody is ticked', async () => {
    const mock: Mock = accountsMockV1({
      count: 30,
      write: async (input) => bulkPreviewV1(mock, input as unknown as BulkPreviewQueryV1),
    });
    const user = userEvent.setup();
    renderClassV1(mock);
    await listedV1('30');
    await user.type(screen.getByRole('searchbox', { name: 'Buscar aluno' }), 'ACCOUNT 00');
    await listedV1('9');
    const bulk = within(screen.getByRole('region', { name: 'Operações em massa' }));
    expect(bulk.getByText('SYNTHETIC CLASS A · Lista filtrada · 9')).toBeTruthy();
    await user.click(bulk.getByRole('button', { name: 'Bloquear acesso' }));
    const dialog = within(await screen.findByRole('dialog', { name: 'Bloquear acesso' }));
    expect(await affectedV1()).toBe('9 alunos serão afetados');
    expect(dialog.getByText('Somente a lista filtrada')).toBeTruthy();
  });
  it('asks for new ticks when the ticked students leave the filter, never the rest of the list', async () => {
    const mock: Mock = accountsMockV1({
      count: 6,
      write: async (input) => {
        if ((input as { operation: string }).operation === 'bulk-preview')
          return bulkPreviewV1(mock, input as unknown as BulkPreviewQueryV1);
        const answer = commitV1(mock, input);
        for (const account of mock.accounts)
          if ('accountId' in input && account.accountId === input.accountId) account.blocked = true;
        return answer;
      },
    });
    const user = userEvent.setup();
    renderClassV1(mock);
    await listedV1('6');
    await user.click(screen.getByRole('row', { name: /^Sem bloqueio/u }));
    const ticks = await screen.findAllByRole('checkbox', { name: /^Selecionar para QR/u });
    for (const tick of ticks.slice(0, 2)) await user.click(tick);
    const bulk = within(screen.getByRole('region', { name: 'Operações em massa' }));
    expect(bulk.getByText('SYNTHETIC CLASS A · 2 selecionados')).toBeTruthy();
    await user.click(bulk.getByRole('button', { name: 'Bloquear acesso' }));
    await affectedV1();
    await user.type(screen.getByRole('textbox'), 'BLOQUEAR ACESSO');
    await user.click(screen.getByRole('button', { name: 'Confirmar bloquear acesso' }));
    await user.click(await screen.findByRole('button', { name: 'Fechar' }));
    await listedV1('4');
    expect(bulk.getByText('SYNTHETIC CLASS A · 0 selecionados')).toBeTruthy();
    expect(bulk.getByRole<HTMLButtonElement>('button', { name: 'Mudar QR' }).disabled).toBe(true);
  });
  it('tells how many ticked students stay out because they have no card', async () => {
    const mock: Mock = accountsMockV1({
      count: 10,
      write: async (input) => bulkPreviewV1(mock, input as unknown as BulkPreviewQueryV1),
    });
    for (const account of mock.accounts.slice(0, 4))
      Object.assign(account, {
        state: null,
        version: 0,
        firstAccess: { state: 'qr-missing', qrIssued: false, recoveryReady: true },
      });
    const user = userEvent.setup();
    renderClassV1(mock);
    await listedV1('10');
    await user.click(screen.getByRole('checkbox', { name: 'Selecionar alunos disponíveis' }));
    const bulk = within(screen.getByRole('region', { name: 'Operações em massa' }));
    await user.click(bulk.getByRole('button', { name: 'Mudar QR' }));
    expect(await affectedV1()).toBe('6 alunos serão afetados · 4 não elegíveis ficam de fora');
  });
  it('keeps the keyboard in the list when the ticks are cleared', async () => {
    const user = userEvent.setup();
    renderClassV1(accountsMockV1({ count: 3 }));
    const [tick] = await screen.findAllByRole('checkbox', { name: /^Selecionar para QR/u });
    await user.click(tick!);
    (await screen.findByRole('button', { name: 'Limpar seleção' })).focus();
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Limpar seleção' })).toBeNull(),
    );
    expect(document.activeElement?.contains(tick!)).toBe(true);
    expect(document.activeElement).not.toBe(document.body);
  });
  it('ticks nobody for who only reads', async () => {
    const mock = accountsMockV1({ count: 3 });
    render(
      createElement(StudentAccountsV1, {
        ...mock.props,
        canWrite: false,
        scope: ACCOUNT_CLASS_V1,
        scopeLabel: 'SYNTHETIC CLASS A',
      }),
    );
    await listedV1('3');
    for (const tick of screen.getAllByRole<HTMLInputElement>('checkbox'))
      expect(tick.disabled).toBe(true);
  });
});

describe('actions of the student record', () => {
  it('reads the record of a student who moved to another class while it was open', async () => {
    const mock: Mock = accountsMockV1({ write: async (input) => commitV1(mock, input) });
    render(
      createElement(StudentAccountsV1, {
        ...mock.props,
        scope: ACCOUNT_CLASS_V1,
        slots: slotsV1(mock),
      }),
    );
    const { record, confirm } = await openRecordV1();
    Object.assign(mock.accounts[0]!, { classId: 753002, classLabel: 'SYNTHETIC EMPTY CLASS' });
    await confirm('Bloquear acesso');
    expect(await record.findByText('Alteração salva.')).toBeTruthy();
    expect(await record.findByText(/SYNTHETIC EMPTY CLASS/u)).toBeTruthy();
    expect(record.queryByText(/Os dados mudaram/u)).toBeNull();
  });
  it('offers the next action only over the version the last one left', async () => {
    let slow = false;
    const mock: Mock = accountsMockV1({ write: async (input) => commitV1(mock, input) });
    const { query } = mock.props.reader;
    const reader = {
      ...mock.props.reader,
      query: (async (input, signal) => {
        if (slow && input.operation === 'accounts-read')
          await new Promise((done) => setTimeout(done, 800));
        return query(input, signal);
      }) as typeof query,
    };
    render(createElement(StudentAccountsV1, { ...mock.props, reader, slots: slotsV1(mock) }));
    const { record, confirm } = await openRecordV1();
    slow = true;
    const { version } = mock.accounts[0]!;
    await confirm('Redefinir senha');
    await record.findByText('Alteração salva.');
    const block = () => record.getByRole<HTMLButtonElement>('button', { name: 'Bloquear acesso' });
    expect(block().disabled).toBe(true);
    await waitFor(() => expect(block().disabled).toBe(false), { timeout: 4000 });
    await confirm('Bloquear acesso');
    await waitFor(() => expect(mock.accounts[0]!.version).toBe(version + 2));
    expect(record.queryByText(/A conta mudou/u)).toBeNull();
  });
  it('keeps the keyboard in the record after an action', async () => {
    let answer!: () => void;
    const mock: Mock = accountsMockV1({
      write: (input) =>
        new Promise((done) => {
          answer = () => done(commitV1(mock, input));
        }),
    });
    render(createElement(StudentAccountsV1, { ...mock.props, slots: slotsV1(mock) }));
    const { record, confirm } = await openRecordV1();
    await confirm('Bloquear acesso');
    await record.findByText('Salvando…');
    await waitFor(() => expect(document.activeElement).toBe(document.body));
    answer();
    await record.findByText('Alteração salva.');
    await waitFor(() =>
      expect(document.activeElement).toBe(
        record.getByRole('heading', { name: 'SYNTHETIC ACCOUNT 001' }),
      ),
    );
  });
  it('stays open, with its request alive, when the phone goes back during a save', async () => {
    Object.defineProperty(navigator, 'userActivation', {
      configurable: true,
      get: () => ({ isActive: true }),
    });
    let sent: AbortSignal | null | undefined;
    const mock = accountsMockV1({
      write: (_input, signal) => {
        sent = signal;
        return new Promise(() => {});
      },
    });
    const Shell = () => {
      useBackClosesOverlayV1();
      return createElement(StudentAccountsV1, { ...mock.props, slots: slotsV1(mock) });
    };
    render(createElement(Shell));
    await screen.findByRole('button', { name: 'Abrir ficha de SYNTHETIC ACCOUNT 001' });
    await pause(600);
    const { record, confirm } = await openRecordV1();
    await pause(500);
    await confirm('Bloquear acesso');
    await record.findByText('Salvando…');
    await act(async () => window.history.back());
    await pause(600);
    expect(screen.queryByRole('dialog', { name: 'Ficha do aluno' })).not.toBeNull();
    expect(sent?.aborted).toBe(false);
  });
  it('asks for a reprint only while the QR tab is on screen', async () => {
    const asked: string[] = [];
    const mock: Mock = accountsMockV1({
      write: async (input) => {
        asked.push(input.operation);
        return commitV1(mock, input);
      },
    });
    render(createElement(StudentAccountsV1, { ...mock.props, slots: slotsV1(mock) }));
    const { user, record, confirm } = await openRecordV1();
    await user.click(record.getByRole('tab', { name: 'QR code' }));
    await record.findByRole('img', { name: 'Cartão completo de acesso' });
    await user.click(record.getByRole('tab', { name: 'Sessões' }));
    await confirm('Bloquear acesso');
    await record.findByText('Alteração salva.');
    await pause(1200);
    expect(asked).toEqual(['qr-reprint', 'block']);
    // Back on the tab, the card of the version in force is asked for once.
    await user.click(record.getByRole('tab', { name: 'QR code' }));
    await waitFor(() => expect(asked).toEqual(['qr-reprint', 'block', 'qr-reprint']));
  });
  it('tells only a read-only operator that the QR is for authorized operators', async () => {
    const text = /Somente operadores autorizados podem consultar o QR/u;
    const mock = accountsMockV1();
    mock.accounts[0]!.eligibility = 'exit';
    const view = render(createElement(StudentAccountsV1, { ...mock.props, slots: slotsV1(mock) }));
    const user = userEvent.setup();
    const open = async () => {
      await user.click(
        await screen.findByRole('button', { name: 'Abrir ficha de SYNTHETIC ACCOUNT 001' }),
      );
      const record = within(await screen.findByRole('dialog', { name: 'Ficha do aluno' }));
      await user.click(await record.findByRole('tab', { name: 'QR code' }));
      await pause(300);
      return record;
    };
    expect((await open()).queryByText(text)).toBeNull();
    view.unmount();
    window.history.replaceState(null, '', '/#/painel-do-aluno?area=accounts');
    render(
      createElement(StudentAccountsV1, {
        ...mock.props,
        canWrite: false,
        slots: slotsV1(mock, true),
      }),
    );
    expect(await (await open()).findByText(text)).toBeTruthy();
  });
});
