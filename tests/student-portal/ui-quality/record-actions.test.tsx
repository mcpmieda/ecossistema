import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AdminCommandV1 } from '../../../shared/student-portal-contracts/admin-v1';
import { StudentPortalAdminPage } from '../../../src/features/student-portal-admin/student-portal-admin-page';
import { PortalClientErrorV1 } from '../../../src/features/student-portal/shared/transport-v1';
import type { PortalFetchV1 } from '../../../src/features/student-portal/shared/transport-v1';
import { emptyReconciliationReadV1 } from '../ui/accounts/fixtures-v1';
import { openPanelAreaV1 } from '../ui/open-area-v1';
import {
  CLASS_CATALOG_PATH_V1,
  classCatalogV1,
  opIdV1,
  opJsonV1,
  OP_META_V1,
  operationsMockV1,
} from '../ui/overview/fixtures-v1';
import { SchoolYearV1 } from '../ui/school-year-v1';
import { settingsFixtureV1 } from '../ui/settings/fixtures-v1';

const RECORD = 'Abrir ficha de SYNTHETIC OP STUDENT 1';
beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/#/painel-do-aluno?area=accounts');
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
/** The whole panel over one synthetic server; `log` keeps what the record asks for. */
function panelV1(saving = 0) {
  const log: string[] = [];
  const mock = operationsMockV1({
    write: (command: AdminCommandV1) => {
      if (command.operation === 'sessions-revoke' || !('accountId' in command)) return undefined;
      return (async () => {
        await new Promise((done) => setTimeout(done, saving));
        const account = mock.accounts.find((item) => item.accountId === command.accountId)!;
        if ('expectedVersion' in command && account.version !== command.expectedVersion)
          return opJsonV1({ ...OP_META_V1, state: 'conflict' }, 409);
        account.version++;
        return opJsonV1({
          ...OP_META_V1,
          state: 'committed',
          version: account.version,
          operationId: opIdV1(9801),
        });
      })();
    },
  });
  const fetcher: PortalFetchV1 = async (path, init) => {
    const body = init.body ? JSON.parse(String(init.body)) : {};
    if (path === '/api/me')
      return opJsonV1({
        authenticated: true,
        identityKey: 'synthetic-session',
        expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        capabilities: ['platform.settings.read', 'area.painel-do-aluno', 'platform.settings.write'],
      });
    if (path === CLASS_CATALOG_PATH_V1) return opJsonV1(classCatalogV1());
    if (path === '/api/student-reconciliation/v1')
      return opJsonV1(emptyReconciliationReadV1(body.operation));
    log.push([body.operation, body.scope?.kind, body.sessionView].filter(Boolean).join(' '));
    if (body.operation === 'birth-year')
      return opJsonV1({ ...OP_META_V1, state: 'birth-year', year: '2010' });
    if (body.operation === 'settings')
      return opJsonV1({
        ...OP_META_V1,
        state: 'settings',
        settings: settingsFixtureV1(body.scope),
      });
    try {
      if (path.endsWith('/command'))
        return opJsonV1(await mock.client.prepareCommand(body).execute(init.signal as AbortSignal));
      return opJsonV1(
        body.contractVersion === 2
          ? await mock.reader.query(body, init.signal ?? undefined)
          : await mock.client.query(body, init.signal ?? undefined),
      );
    } catch (error) {
      const state = error instanceof PortalClientErrorV1 ? error.state : 'unavailable';
      return opJsonV1({ ...OP_META_V1, state }, state === 'conflict' ? 409 : 400);
    }
  };
  const view = render(<StudentPortalAdminPage fetcher={fetcher} />, { wrapper: SchoolYearV1 });
  return { mock, log, fetcher, view };
}
async function openV1() {
  const user = userEvent.setup();
  await user.click((await screen.findAllByRole('button', { name: RECORD }))[0]!);
  const record = within(await screen.findByRole('dialog', { name: 'Ficha do aluno' }));
  await record.findByRole('button', { name: 'Redefinir senha' });
  const confirm = async (name: string) => {
    await user.click(record.getByRole('button', { name }));
    await user.click(await screen.findByRole('button', { name: 'Confirmar ação' }));
  };
  return { user, record, confirm };
}
const settled = () => new Promise((done) => setTimeout(done, 1500));

it('accepts an action right after the sessions of the student were ended in the record', async () => {
  const { mock } = panelV1();
  const { user, record, confirm } = await openV1();
  await user.click(await record.findByRole('button', { name: 'Encerrar todas' }));
  const dialog = await screen.findByRole('alertdialog');
  await user.click(within(dialog).getAllByRole('button').at(-1)!);
  await record.findByText('Sessões encerradas.');
  await settled();
  const { version } = mock.accounts[0]!;
  await confirm('Redefinir senha');
  expect(await record.findByText('Alteração salva.')).toBeTruthy();
  expect(mock.accounts[0]!.version).toBe(version + 1);
});

it('opens the record in the address whatever class was chosen in Alunos', async () => {
  const { mock, fetcher, view } = panelV1();
  Object.assign(mock.accounts[0]!, { classId: 756002, classLabel: 'SYNTHETIC OTHER CLASS' });
  const user = userEvent.setup();
  await user.click(await screen.findByRole('tab', { name: 'SYNTHETIC OP CLASS' }));
  await screen.findByText('SYNTHETIC OP STUDENT 2');
  openPanelAreaV1('sessions');
  await openV1();
  view.unmount();
  render(<StudentPortalAdminPage fetcher={fetcher} />, { wrapper: SchoolYearV1 });
  const record = within(await screen.findByRole('dialog', { name: 'Ficha do aluno' }));
  expect(await record.findByRole('button', { name: 'Redefinir senha' })).toBeTruthy();
  expect(record.queryByRole('alert')).toBeNull();
});

it('reads each part of the record once after an action, without mounting the open tab again', async () => {
  const { log } = panelV1();
  const { record, confirm } = await openV1();
  await settled();
  const tab = await record.findByRole('region', { name: 'Sessões ativas' });
  log.length = 0;
  await confirm('Bloquear acesso');
  await record.findByText('Alteração salva.');
  await settled();
  expect([...log].sort()).toEqual([
    'accounts-read account',
    'accounts-read school',
    'block',
    'presence account',
    'sessions-read account active',
    'sessions-read account history',
  ]);
  expect(record.getByRole('region', { name: 'Sessões ativas' })).toBe(tab);
});

it('keeps what was typed in Políticas while an action of the record is saved', async () => {
  panelV1(1500);
  const { user, record, confirm } = await openV1();
  await user.click(record.getByRole('tab', { name: 'Políticas' }));
  await user.click(await record.findByRole('tab', { name: 'Segurança' }));
  const field = () =>
    record.getByRole<HTMLInputElement>('spinbutton', { name: 'Pedir verificação após' });
  fireEvent.change(field(), { target: { value: '4' } });
  await confirm('Bloquear acesso');
  await record.findByText('Alteração salva.', undefined, { timeout: 6000 });
  await settled();
  expect(field().value).toBe('4');
  expect(record.getByRole('button', { name: 'Desfazer edições' })).toBeTruthy();
});

it('opens the audit details of a student who left', async () => {
  const { mock } = panelV1();
  mock.accounts[0]!.eligibility = 'exit';
  const user = userEvent.setup();
  await user.click((await screen.findAllByRole('button', { name: RECORD }))[0]!);
  const record = within(await screen.findByRole('dialog', { name: 'Ficha do aluno' }));
  await user.click(await record.findByRole('tab', { name: 'Auditoria' }));
  const details = await record.findAllByRole<HTMLButtonElement>('button', { name: /^Detalhes: / });
  await waitFor(() => expect(details[0]!.disabled).toBe(false));
});
