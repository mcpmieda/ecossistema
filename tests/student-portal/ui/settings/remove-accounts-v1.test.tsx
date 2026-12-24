import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AdminCommandV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import { createPortalAdminReadClientV2 } from '../../../../src/features/student-portal-admin/accounts/accounts-client-v2';
import { RemoveAccountsV1 } from '../../../../src/features/student-portal-admin/settings/remove-accounts-v1';
import { createPortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import type { ReconciliationClientV1 } from '../../../../src/features/student-portal-admin/shared/reconciliation-client-v1';
import { ACCOUNT_META_V1, accountIdV1, accountJsonV1 } from '../accounts/fixtures-v1';

// Two accounts per command, so a list in parts is a short one.
vi.mock('../../../../shared/student-portal-contracts/admin-v1', async (original) => ({
  ...(await original<object>()),
  REMOVABLE_ACCOUNTS_MAX_V1: 2,
}));

type ItemV1 = Extract<AdminReadResponseV2, { state: 'removable-accounts' }>['items'][number];
type RemoveV1 = Extract<AdminCommandV1, { operation: 'accounts-remove' }>;
const item = (n: number, reason: ItemV1['reason'], classLabel = '9º ANO A'): ItemV1 => ({
  accountId: accountIdV1(n),
  name: `SYNTHETIC GRADUATE ${n}`,
  classLabel,
  academicYear: 2026,
  reason,
});

afterEach(cleanup);
/** The school in 2027, with the accounts still there and the students the Conciliação waits for. The
 * server refuses from the command of number `refuseFrom` on. */
function open(items: ItemV1[], { pending = 0, refuseFrom = Infinity } = {}) {
  let left = items;
  let version = 40;
  const commands: RemoveV1[] = [];
  let reads = 0;
  const reader = createPortalAdminReadClientV2({
    fetch: async () => {
      reads += 1;
      return accountJsonV1({
        ...ACCOUNT_META_V1,
        contractVersion: 2,
        observedAt: '2027-02-15T12:00:00Z',
        state: 'removable-accounts',
        academicYear: 2027,
        scopeVersion: version,
        items: left,
      });
    },
  });
  const client = createPortalAdminClientV1({
    fetch: async (_path, init) => {
      const command = JSON.parse(String(init.body)) as RemoveV1;
      commands.push(command);
      if (commands.length > refuseFrom)
        return accountJsonV1({ ...ACCOUNT_META_V1, state: 'conflict' }, 409);
      left = left.filter(({ accountId }) => !command.accountIds.includes(accountId));
      version += command.accountIds.length + 1;
      return accountJsonV1({
        ...ACCOUNT_META_V1,
        state: 'committed',
        operationId: accountIdV1(9100),
        version,
      });
    },
  });
  const reconciliation = {
    request: vi.fn(async () => ({
      contractVersion: 1,
      state: 'ready',
      operation: 'pending-count',
      pending,
    })),
  } as unknown as ReconciliationClientV1;
  render(
    <RemoveAccountsV1
      client={client}
      reader={reader}
      reconciliation={reconciliation}
      academicYear={2027}
      canWrite
    />,
  );
  /** Something changed at the school, and the window came back: the list is read again by itself. */
  const readAgain = async () => {
    const before = reads;
    version += 1;
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });
    await waitFor(() => expect(reads).toBeGreaterThan(before));
    await act(async () => undefined);
  };
  return { commands, reconciliation, readAgain };
}
const confirm = async (user: ReturnType<typeof userEvent.setup>, count: string) => {
  await user.click(await screen.findByRole('button', { name: `Excluir ${count}` }));
  const dialog = await screen.findByRole('alertdialog');
  const remove = within(dialog).getByRole('button', { name: 'Excluir' });
  expect(remove.hasAttribute('disabled')).toBe(true);
  await user.type(within(dialog).getByRole('textbox'), 'EXCLUIR');
  await user.click(remove);
  return dialog;
};

describe('Políticas › Excluir contas', () => {
  it('brings who finished the school already chosen and leaves the others to the person', async () => {
    const { commands } = open([
      item(1, 'finished'),
      item(2, 'left', '7º ANO B'),
      item(3, 'without-class', '8º ANO C'),
    ]);
    const user = userEvent.setup();
    expect(await screen.findByText('Concluiu a escola')).toBeTruthy();
    expect(screen.getByText('Saiu da escola')).toBeTruthy();
    expect(screen.getByText('Sem turma em 2027')).toBeTruthy();
    expect(screen.getByText('7º ANO B · 2026')).toBeTruthy();
    await user.click(screen.getByRole('checkbox', { name: /^Escolher SYNTHETIC GRADUATE 2/u }));
    await confirm(user, '2 contas');
    expect(await screen.findByText('2 contas excluídas.')).toBeTruthy();
    expect(commands).toEqual([
      expect.objectContaining({
        academicYear: 2027,
        accountIds: [accountIdV1(1), accountIdV1(2)],
        expectedVersion: 40,
        confirmed: true,
      }),
    ]);
    // Read again: only who was not chosen is left, and nobody comes chosen.
    await waitFor(() => expect(screen.queryByText('SYNTHETIC GRADUATE 1')).toBeNull());
    expect(screen.getByText('SYNTHETIC GRADUATE 3')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Excluir 0 contas' }).hasAttribute('disabled')).toBe(
      true,
    );
  });

  it('waits for the Conciliação: who it did not recognise yet looks like who left', async () => {
    const { commands, reconciliation } = open([item(1, 'finished')], { pending: 3 });
    expect(
      await screen.findByText(/Confira primeiro 3 alunos na Conciliação de 2027/u),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Excluir 1 conta' }).hasAttribute('disabled')).toBe(
      true,
    );
    expect(reconciliation.request).toHaveBeenCalledWith(
      expect.objectContaining({ operation: 'pending-count', academicYear: 2027 }),
      expect.anything(),
    );
    expect(commands).toHaveLength(0);
  });

  it('shows the list again when it changed meanwhile, instead of removing from the old one', async () => {
    const { commands } = open([item(1, 'finished')], { refuseFrom: 0 });
    const user = userEvent.setup();
    const dialog = await confirm(user, '1 conta');
    expect(await within(dialog).findByText('A lista mudou. Confira de novo.')).toBeTruthy();
    expect(within(dialog).queryByRole('button', { name: 'Excluir' })).toBeNull();
    await user.click(within(dialog).getByRole('button', { name: 'Ver a lista' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(screen.queryByText(/excluída/u)).toBeNull();
    expect(commands).toHaveLength(1);
  });

  it('keeps who the person left out when the list is read again by itself', async () => {
    const { readAgain } = open([1, 2, 3].map((n) => item(n, 'finished')));
    const user = userEvent.setup();
    await screen.findByRole('button', { name: 'Excluir 3 contas' });
    // The rows come a moment after the button.
    await user.click(
      await screen.findByRole('checkbox', { name: /^Escolher SYNTHETIC GRADUATE 2/u }),
    );
    await readAgain();
    expect(screen.getByRole('button', { name: 'Excluir 2 contas' })).toBeTruthy();
  });

  it('confirms what was on screen, over the list that was seen, whatever is read meanwhile', async () => {
    const { commands, readAgain } = open([1, 2].map((n) => item(n, 'finished')));
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Excluir 2 contas' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.type(within(dialog).getByRole('textbox'), 'EXCLUIR');
    await readAgain();
    await user.click(within(dialog).getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(commands).toHaveLength(1));
    // The server refuses it if the list changed.
    expect(commands[0]).toMatchObject({ expectedVersion: 40 });
  });

  it('says how many were removed when it stops halfway, and reads the list again', async () => {
    open(
      [1, 2, 3].map((n) => item(n, 'finished')),
      { refuseFrom: 1 },
    );
    const user = userEvent.setup();
    const dialog = await confirm(user, '3 contas');
    expect(
      await within(dialog).findByText(/2 contas excluídas\. A lista mudou\. Confira de novo\./u),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByText('SYNTHETIC GRADUATE 1')).toBeNull());
    expect(screen.getByRole('button', { name: 'Excluir 1 conta' })).toBeTruthy();
  });

  it('removes a long list in parts, each over the version the one before left', async () => {
    const { commands } = open([1, 2, 3].map((n) => item(n, 'finished')));
    await confirm(userEvent.setup(), '3 contas');
    expect(await screen.findByText('3 contas excluídas.')).toBeTruthy();
    expect(commands.map(({ accountIds }) => accountIds.length)).toEqual([2, 1]);
    expect(commands.map(({ expectedVersion }) => expectedVersion)).toEqual([40, 43]);
  });
});
