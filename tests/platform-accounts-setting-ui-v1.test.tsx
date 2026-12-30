// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import jsQR from 'jsqr';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AccountViewV1 } from '../shared/platform-accounts-v1';
import { LOCK_PATH_V1 } from '../shared/platform-lock-v1';
import { proposedEmailV1, undoneV1 } from '../src/platform/accounts-client-v1';
import { AccountsSettingV1 } from '../src/platform/accounts-setting-v1';
import { LockRequestsSettingV1 } from '../src/platform/lock-requests-setting-v1';
import { passwordWindowV1 } from './support/lock-window-v1';

const animations = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
let calls: Array<Record<string, unknown>>;
let password: ReturnType<typeof passwordWindowV1>;
/** Somebody else asks for a new account of the Secretaria, for the person of the screen to answer. */
let askForAccount: () => void;

beforeEach(async () => {
  vi.resetModules();
  window.history.replaceState(null, '', '/#/configuracoes');
  const { previewAccountsV1 } = await import('../src/adm-preview/accounts-preview-v1');
  const { previewAskedV1, previewLockApiV1 } = await import('../src/adm-preview/lock-preview-v1');
  calls = [];
  window.sessionStorage.clear();
  password = passwordWindowV1();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const body = String(init?.body);
      calls.push(JSON.parse(body) as Record<string, unknown>);
      const answer =
        String(input) === LOCK_PATH_V1 ? previewLockApiV1(body) : previewAccountsV1(body);
      return Response.json(answer.value, { status: answer.status });
    }),
  );
  const account = {
    operation: 'create',
    name: 'Gilda Nova',
    email: 'gilda.nova@escola.example',
    jobTitle: 'secretaria',
    department: '',
    licence: 'faculty',
  };
  askForAccount = () =>
    previewAskedV1({
      change: 'create',
      subject: 'Gilda Nova (gilda.nova@escola.example)',
      detail: 'secretaria',
      run: () => previewAccountsV1(JSON.stringify(account), true),
    });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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
/** What the QR drawn on screen says, each module painted four pixels wide. */
function readQr(svg: Element) {
  const side = Number(svg.getAttribute('viewBox')!.split(' ')[2]) * 4;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (const [, x, y] of svg
    .querySelector('path')!
    .getAttribute('d')!
    .matchAll(/M(\d+) (\d+)/gu))
    for (let row = 0; row < 4; row++) {
      const start = ((Number(y) * 4 + row) * side + Number(x) * 4) * 4;
      for (let at = start; at < start + 16; at += 4) pixels.fill(0, at, at + 3);
    }
  return jsQR(pixels, side, side)?.data;
}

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
    // Only the way out and the QR to sign in, which changes nothing.
    expect(within(panel).getAllByRole('button')).toHaveLength(2);
    await user.click(within(panel).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  }
  // What an administrator signs in with is not even asked.
  expect(sent('methods')).toEqual([]);
});

it('#1744 Contas: a new account asks for the password at Microsoft, in a small window, and shows its own once', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  await user.click(await screen.findByRole('button', { name: 'Nova conta' }));
  const dialog = await screen.findByRole('dialog', { name: 'Nova conta' });
  await user.type(
    within(dialog).getByRole('textbox', { name: /Nome/u }),
    'Bruno da Costa Fictício',
  );
  // bruno.ficticio is somebody's already.
  const email = within(dialog).getByRole<HTMLInputElement>('textbox', { name: /E-mail/u });
  expect(email.value).toBe('bruno.costa.ficticio@escola.example');
  const title = within(dialog).getByRole('combobox', { name: /Cargo/u });
  const group = (name: string) => within(dialog).getByRole<HTMLInputElement>('checkbox', { name });
  expect(group('PROFESSORES').checked).toBe(false);
  // The list of suggestions closes before the rest of the window can be used.
  await user.type(title, 'professor{Escape}');
  // The group of the title comes with it; any other is chosen.
  expect([group('PROFESSORES').checked, group('PROFESSORES').disabled]).toEqual([true, true]);
  await user.click(group('EQUIPE DE APOIO'));
  expect(password.open).not.toHaveBeenCalled();
  await user.click(within(dialog).getByRole('button', { name: 'Criar conta' }));

  // The person goes on with it: as the choice comes ticked.
  const given = await screen.findByRole('dialog', { name: 'Senha da conta' });
  expect(within(given).getByText(/A pessoa entra com ela, sem criar outra\./u)).toBeTruthy();
  const value = within(given).getByRole('status').textContent!;
  expect(value).toMatch(/^Exemplo\d{4}$/u);
  expect(within(given).getByRole('img', { name: /^QR: Entrar, bruno/u })).toBeTruthy();
  expect(password.open).toHaveBeenCalledTimes(1);
  expect(password.close).toHaveBeenCalled();
  // The page stayed where it was.
  expect(window.location.hash).toBe('#/configuracoes');
  expect(sent('create')).toMatchObject([
    {
      name: 'Bruno da Costa Fictício',
      jobTitle: 'professor',
      licence: 'faculty',
      groups: ['10000000-0000-4000-8000-000000000004'],
      mustChange: false,
    },
  ]);
  await user.click(within(given).getByRole('button', { name: 'Já anotei' }));
  await waitFor(() => expect(screen.queryByText(value)).toBeNull());
  expect(await names()).toHaveLength(9);
});

it('#1744 Contas: a new account has to be in a group, by its job title or chosen', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  await user.click(await screen.findByRole('button', { name: 'Nova conta' }));
  const dialog = await screen.findByRole('dialog', { name: 'Nova conta' });
  await user.type(within(dialog).getByRole('textbox', { name: /Nome/u }), 'Gilda Nova');
  // No rule and nobody with it: there is no suggestion to close.
  await user.type(within(dialog).getByRole('combobox', { name: /Cargo/u }), 'Zelador');
  const isReady = () =>
    !within(dialog).getByRole('button', { name: 'Criar conta' }).hasAttribute('disabled');
  expect(isReady()).toBe(false);
  await user.click(within(dialog).getByRole('checkbox', { name: 'EQUIPE DE APOIO' }));
  expect(isReady()).toBe(true);
});

/** What is asked before the password of an account is changed. */
async function askNewPassword(name: RegExp) {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  const panel = await openAccount(user, name);
  await user.click(within(panel).getByRole('button', { name: 'Trocar senha' }));
  return { user, dialog: await screen.findByRole('alertdialog') };
}
const KEEPS = { name: 'A pessoa não precisa criar outra senha' };

it('#1744 Contas: a new password for the person to go on with, or to change when it is unticked', async () => {
  const { user, dialog } = await askNewPassword(/Bruno Fictício/u);
  const keeps = within(dialog).getByRole<HTMLInputElement>('checkbox', KEEPS);
  expect(keeps.checked).toBe(true);
  await user.click(keeps);
  await user.click(within(dialog).getByRole('button', { name: 'Trocar senha' }));
  const given = await screen.findByRole('dialog', { name: 'Senha provisória' });
  expect(within(given).getByText(/A pessoa cria a própria ao entrar\./u)).toBeTruthy();
  expect(sent('reset-password')).toMatchObject([{ mustChange: true }]);
});

it('#1744 Contas: somebody of the Secretaria always makes a password of their own', async () => {
  const { dialog } = await askNewPassword(/Ana Exemplo/u);
  expect(within(dialog).queryByRole('checkbox', KEEPS)).toBeNull();
});

it('#1744 Contas: a title that makes an administrator is asked for, and is not there yet', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  await user.click(await screen.findByRole('button', { name: 'Nova conta' }));
  const dialog = await screen.findByRole('dialog', { name: 'Nova conta' });
  await user.type(within(dialog).getByRole('textbox', { name: /Nome/u }), 'Gilda Nova');
  const title = within(dialog).getByRole('combobox', { name: /Cargo/u });
  const warned = () =>
    within(dialog).queryByText('A conta terá acesso de administrador ao Centro.') !== null;
  // By the group, chosen by hand, or by the job title.
  await user.type(title, 'professor{Escape}');
  const secretaria = within(dialog).getByRole('checkbox', { name: 'GRUPO DA SECRETARIA' });
  expect(warned()).toBe(false);
  await user.click(secretaria);
  expect(warned()).toBe(true);
  await user.click(secretaria);
  expect(warned()).toBe(false);
  await user.clear(title);
  await user.type(title, 'Secretaria{Escape}');
  expect(warned()).toBe(true);
  await user.click(within(dialog).getByRole('button', { name: 'Pedir aprovação' }));
  expect(await screen.findByText(/^Pedido enviado\./u)).toBeTruthy();
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(await names()).toHaveLength(8);
});

it('#1744 Pedidos: the second person approves with a password of its own, and sees the one given', async () => {
  // The same account, asked for twice.
  askForAccount();
  askForAccount();
  const user = userEvent.setup();
  render(
    <>
      <LockRequestsSettingV1 />
      <AccountsSettingV1 />
    </>,
  );
  const waiting = await screen.findByRole('list', { name: 'Pedidos' });
  expect(within(waiting).getAllByRole('listitem')).toHaveLength(2);
  expect(await names()).toHaveLength(8);
  await user.click(within(waiting).getAllByRole('button', { name: 'Aprovar' })[0]!);
  const given = await screen.findByRole('dialog', { name: 'Senha provisória' });
  expect(within(given).getByText('gilda.nova@escola.example')).toBeTruthy();
  expect(calls.filter(({ operation }) => operation === 'sign-in')).toMatchObject([
    { act: expect.stringMatching(/^approve:/u) as string },
  ]);
  await user.click(within(given).getByRole('button', { name: 'Já anotei' }));
  // The list below is read again: the account is there.
  await waitFor(async () => expect(await names()).toHaveLength(9));
  // An account of a moment ago: whoever approves is told to ask the person.
  expect(await screen.findByText(/Confirme com a pessoa antes de aprovar\./u)).toBeTruthy();
  // The other one does not happen: it says why, and goes on waiting for an answer.
  await user.click(await screen.findByRole('button', { name: 'Aprovar' }));
  expect(await screen.findByText('Já existe uma conta com esse e-mail.')).toBeTruthy();
  await user.click(await screen.findByRole('button', { name: 'Recusar' }));
  expect(await screen.findByText('Pedido recusado.')).toBeTruthy();
  expect(await screen.findByText('Nenhum pedido.')).toBeTruthy();
});

it('#1744 Contas: finds who only has the SMS, and shows the QRs to sign in and to register', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  await user.click(await screen.findByRole('radio', { name: 'Só SMS · 5' }));
  // Elisa, disabled, does not sign in: she is not missing.
  expect(await names()).toEqual([
    'Administração Sintética',
    'Ana Exemplo',
    'Bruno Fictício',
    'Fábio Amostra',
    'Preview Local',
  ]);
  expect(screen.getByText(/desliga o SMS a partir de 1º\/02\/2027/u)).toBeTruthy();
  const panel = await openAccount(user, /Bruno Fictício/u);
  await user.click(within(panel).getByRole('button', { name: 'QR para o celular' }));
  // Read as a phone does: Microsoft's own address, the e-mail and nothing else.
  const hint = '?login_hint=bruno.ficticio%40escola.example';
  expect(readQr(await screen.findByRole('img', { name: /^QR: Entrar, bruno/u }))).toBe(
    `https://www.office.com/login${hint}`,
  );
  await user.click(screen.getByRole('radio', { name: 'Cadastrar o MFA' }));
  expect(readQr(await screen.findByRole('img', { name: /^QR: Cadastrar o MFA, bruno/u }))).toBe(
    `https://mysignins.microsoft.com/security-info${hint}`,
  );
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
  const panel = await openAccount(user, /Carla Sintética/u);
  expect(await within(panel).findByText('Telefone com final 88')).toBeTruthy();
  await user.click(within(panel).getByRole('button', { name: 'Refazer o MFA' }));
  await user.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Refazer o MFA' }),
  );
  expect(
    await screen.findByText(/A Microsoft não deixou tirar: Telefone com final 88\./u),
  ).toBeTruthy();
  // What is left is what the change answered: Entra goes on telling the others for some seconds.
  expect(within(panel).getByText('Telefone com final 88')).toBeTruthy();
  expect(sent('methods')).toHaveLength(1);

  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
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
  // One password for each; the restoring below goes with the last.
  expect(password.open).toHaveBeenCalledTimes(2);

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

it('#1744 Contas: an administrator that comes back is asked for, and is not back yet', async () => {
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  const panel = await openAccount(user, /Ana Exemplo/u);
  const confirmed = async (name: string) =>
    user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name }));
  await user.click(within(panel).getByRole('button', { name: 'Desativar' }));
  await confirmed('Desativar');
  await user.click(await within(panel).findByRole('button', { name: 'Reativar' }));
  expect(await screen.findByText(/^Pedido enviado\./u)).toBeTruthy();
  expect(within(panel).getByRole('button', { name: 'Reativar' })).toBeTruthy();

  await user.click(within(panel).getByRole('button', { name: 'Excluir conta' }));
  await user.type(
    within(await screen.findByRole('alertdialog')).getByRole('textbox'),
    'Ana Exemplo',
  );
  await confirmed('Excluir');
  await waitFor(() => expect(screen.queryByText(/^Pedido enviado\./u)).toBeNull());
  await user.click(await screen.findByRole('radio', { name: 'Excluídas' }));
  await user.click(await screen.findByRole('button', { name: 'Restaurar Ana Exemplo' }));
  expect(await screen.findByText(/^Pedido enviado\./u)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Restaurar Ana Exemplo' })).toBeTruthy();
});

it('#1744 Contas: before the Contas app exists the list is only to look at', async () => {
  window.history.replaceState(null, '', '/?contas=desligadas#/configuracoes');
  const user = userEvent.setup();
  render(<AccountsSettingV1 />);
  expect(await screen.findByText('As contas ainda não foram ligadas')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Nova conta' })).toBeNull();
  expect(screen.queryByRole('radio', { name: /Só SMS/u })).toBeNull();
  const panel = await openAccount(user, /Bruno Fictício/u);
  expect(within(panel).getAllByRole('button')).toHaveLength(2);
});

it('tells what of a change Microsoft did not do, also after it was approved', () => {
  const undone = (answer: object) => undoneV1(answer as Parameters<typeof undoneV1>[0]);
  const edited = { operation: 'edit', notLeft: [], notJoined: [], licenceRefused: false };
  expect(undone(edited)).toBeNull();
  expect(undone({ ...edited, notLeft: ['PROFESSORES'], notJoined: ['ALUNOS'] })).toBe(
    'Conta salva, mas continua no grupo PROFESSORES e não entrou no grupo ALUNOS.',
  );
  const made = { ...edited, operation: 'create' };
  expect(undone(made)).toBeNull();
  expect(undone({ ...made, notJoined: ['PROFESSORES', 'BIBLIOTECA'], licenceRefused: true })).toBe(
    'A Microsoft não deu a licença. Confira se há A1 livre e tente em Editar. Não entrou em PROFESSORES, BIBLIOTECA. Confira em Grupos daqui a 5 minutos.',
  );
  expect(undone({ operation: 'reset-mfa', remaining: [] })).toBeNull();
  const kept = { operation: 'reset-mfa', remaining: [{ kind: 'passkey', ending: null }] };
  expect(undone(kept)).toContain('A Microsoft não deixou tirar: Chave de acesso.');
  expect(undone({ operation: 'add-member' })).toBeNull();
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
