// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AccountViewV1 } from '../shared/platform-accounts-v1';
import { proposedEmailV1 } from '../src/platform/accounts-client-v1';
import { AccountsSettingV1 } from '../src/platform/accounts-setting-v1';

const animations = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
let calls: Array<Record<string, unknown>>;

beforeEach(async () => {
  vi.resetModules();
  window.history.replaceState(null, '', '/#/configuracoes');
  const { previewAccountsV1 } = await import('../src/adm-preview/accounts-preview-v1');
  calls = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = String(init?.body);
      calls.push(JSON.parse(body) as Record<string, unknown>);
      const answer = previewAccountsV1(body);
      return Response.json(answer.value, { status: answer.status });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  if (animations) Object.defineProperty(Element.prototype, 'getAnimations', animations);
  else delete (Element.prototype as { getAnimations?: unknown }).getAnimations;
});

const list = () => screen.findByRole('list', { name: 'Contas' });
/** The names on the list, without what is said beside each one. */
const names = async () =>
  within(await list())
    .queryAllByRole('button')
    .map((button) => button.querySelector('.font-medium')?.firstChild?.textContent);
const openAccount = async (user: ReturnType<typeof userEvent.setup>, name: RegExp) => {
  await user.click(within(await list()).getByRole('button', { name }));
  return screen.findByRole('dialog', { name: /^Conta de/u });
};
const sent = (operation: string) => calls.filter((call) => call.operation === operation);

it('#1744 Contas: finds by name, e-mail, title and situation, and an administrator has no button', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  expect(await names()).toHaveLength(8);
  await user.type(screen.getByRole('searchbox', { name: 'Buscar conta' }), 'FICTICIO@');
  expect(await names()).toEqual(['Bruno Fictício']);
  await user.clear(screen.getByRole('searchbox', { name: 'Buscar conta' }));
  await user.click(screen.getByRole('radio', { name: 'Desativadas' }));
  expect(await names()).toEqual(['Elisa Teste']);
  await user.click(screen.getByRole('radio', { name: 'Todas' }));

  for (const name of [/Administração Sintética/u, /Preview Local/u]) {
    const panel = await openAccount(user, name);
    expect(within(panel).getAllByRole('button')).toHaveLength(1);
    await user.click(within(panel).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  }
  // What an administrator signs in with is not even asked.
  expect(sent('methods')).toEqual([]);
});

it('#1744 Contas: a new account goes by Microsoft first, warns of the administrator title and shows the password once', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  await user.click(await screen.findByRole('button', { name: 'Nova conta' }));
  const dialog = await screen.findByRole('dialog', { name: 'Nova conta' });
  // The address and the tab keep nothing of the way to Microsoft.
  expect(window.location.hash).toBe('#/configuracoes');
  expect(window.sessionStorage).toHaveLength(0);

  await user.type(
    within(dialog).getByRole('textbox', { name: /Nome/u }),
    'Bruno da Costa Fictício',
  );
  // bruno.ficticio is somebody's already.
  const email = within(dialog).getByRole<HTMLInputElement>('textbox', { name: /E-mail/u });
  expect(email.value).toBe('bruno.costa.ficticio@escola.example');
  const title = within(dialog).getByRole('combobox', { name: /Cargo/u });
  const create = within(dialog).getByRole('button', { name: 'Criar conta' });
  // The list of suggestions closes before the rest of the window can be used.
  await user.type(title, 'Secretaria{Escape}');
  expect(within(dialog).getByText('Este cargo dá acesso de administrador ao Centro.')).toBeTruthy();
  expect(create.hasAttribute('disabled')).toBe(true);
  await user.click(within(dialog).getByRole('checkbox', { name: 'Dar acesso de administrador' }));
  expect(create.hasAttribute('disabled')).toBe(false);
  await user.click(create);

  const password = await screen.findByRole('dialog', { name: 'Senha provisória' });
  const value = within(password).getByRole('status').textContent!;
  expect(value).toMatch(/^\w{4}-\w{4}-\w{4}$/u);
  expect(sent('create')).toMatchObject([
    {
      name: 'Bruno da Costa Fictício',
      jobTitle: 'Secretaria',
      licence: 'faculty',
      confirmAdmin: true,
    },
  ]);
  await user.click(within(password).getByRole('button', { name: 'Já anotei' }));
  await waitFor(() => expect(screen.queryByText(value)).toBeNull());
  expect(await names()).toHaveLength(9);
});

it('#1744 Contas: a new title takes the person out of the old group unless it is unticked', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  const panel = await openAccount(user, /Ana Exemplo/u);
  await user.click(within(panel).getByRole('button', { name: 'Editar' }));
  const dialog = await screen.findByRole('dialog', { name: 'Editar conta' });
  expect(within(dialog).queryByRole('checkbox')).toBeNull();
  const title = within(dialog).getByRole('combobox', { name: /Cargo/u });
  await user.clear(title);
  await user.type(title, 'professor{Escape}');
  const leave = within(dialog).getByRole<HTMLInputElement>('checkbox', {
    name: 'Tirar de GRUPO DA SECRETARIA',
  });
  expect(leave.checked).toBe(true);
  await user.click(within(dialog).getByRole('button', { name: 'Salvar' }));
  expect(await screen.findByText('Conta salva.')).toBeTruthy();
  expect(sent('edit')).toMatchObject([
    { jobTitle: 'professor', leaveGroups: ['10000000-0000-4000-8000-000000000001'] },
  ]);
  // Only what was changed goes.
  expect(sent('edit')[0]).not.toHaveProperty('name');
  expect(sent('edit')[0]).not.toHaveProperty('department');
});

it('#1744 Contas: tells what Microsoft kept of the MFA, and deletes only with the name typed', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  let panel = await openAccount(user, /Carla Sintética/u);
  expect(await within(panel).findByText('Telefone com final 88')).toBeTruthy();
  await user.click(within(panel).getByRole('button', { name: 'Refazer o MFA' }));
  await user.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Refazer o MFA' }),
  );
  expect(
    await screen.findByText(/A Microsoft não deixou tirar: Telefone com final 88\./u),
  ).toBeTruthy();

  // Coming back from Microsoft left only the question on screen: the panel is opened again.
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  panel =
    screen.queryByRole('dialog', { name: /^Conta de/u }) ?? (await openAccount(user, /Carla/u));
  await user.click(within(panel).getByRole('button', { name: 'Excluir conta' }));
  const ask = await screen.findByRole('alertdialog');
  const confirm = within(ask).getByRole('button', { name: 'Excluir' });
  await user.type(within(ask).getByRole('textbox'), 'carla sintética');
  expect(confirm.hasAttribute('disabled')).toBe(true);
  await user.clear(within(ask).getByRole('textbox'));
  await user.type(within(ask).getByRole('textbox'), 'Carla Sintética');
  await user.click(confirm);
  expect(await screen.findByText('A conta de Carla Sintética foi excluída.')).toBeTruthy();
  expect(await names()).not.toContain('Carla Sintética');

  await user.click(screen.getByRole('radio', { name: 'Excluídas' }));
  await user.click(await screen.findByRole('button', { name: 'Restaurar Carla Sintética' }));
  expect(await screen.findByText('A conta de Carla Sintética voltou.')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Histórico' }));
  expect(
    within(await screen.findByRole('list', { name: 'Histórico de contas' }))
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual([
    expect.stringContaining('Restaurou carla.sintetica@escola.example'),
    expect.stringContaining('Excluiu carla.sintetica@escola.example'),
    expect.stringMatching(/Refez o MFA de carla\.sintetica@escola\.example.*em parte/u),
  ]);
});

it('#1744 Contas: before the Contas app exists the list is only to look at', async () => {
  window.history.replaceState(null, '', '/?contas=desligadas#/configuracoes');
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  expect(await screen.findByText('As contas ainda não foram ligadas')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Nova conta' })).toBeNull();
  const panel = await openAccount(user, /Bruno Fictício/u);
  expect(within(panel).getAllByRole('button')).toHaveLength(1);
});

it('proposes the e-mail as the school writes them', () => {
  const accounts = ['ana.souza@escola.example', 'x@escola.example', 'y@outra.example'].map(
    (email) => ({ email }) as AccountViewV1,
  );
  expect(proposedEmailV1('José Antônio dos Santos', accounts)).toBe('jose.santos@escola.example');
  expect(proposedEmailV1("Ana D'Ávila de Souza", accounts)).toBe('ana.davila.souza@escola.example');
  expect(proposedEmailV1('Ana', accounts)).toBe('ana@escola.example');
  expect(proposedEmailV1('  ', accounts)).toBe('');
});
