// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { StudentPortalAdminPage } from '../../../../src/features/student-portal-admin/student-portal-admin-page';
import { accountJsonV1 } from '../accounts/fixtures-v1';
import { SchoolYearV1 } from '../school-year-v1';
import { customizationsUiFixture827 } from './customizations-ui-fixture-827';

// The Painel loads every area, and the student drawer, as separate bundles, so the
// first mount in this file pays a cold dynamic import that outlasts the 1s default
// query window and the 5s default test budget. Widen both instead of weakening the
// queries: each one below still has to find the real accessible node.
configure({ asyncUtilTimeout: 15_000 });
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function mount(mock = customizationsUiFixture827(), area = 'policies') {
  window.history.replaceState(null, '', '/#/painel-do-aluno?area=' + area);
  const view = render(<StudentPortalAdminPage fetcher={mock.fetcher} />, {
    wrapper: SchoolYearV1,
  });
  return { mock, view, user: userEvent.setup() };
}
async function grid() {
  // The grid element can precede its asynchronous row collection. Wait for the
  // actual accessible row actions as well, not merely the empty table shell.
  const tab = await screen.findByRole('tab', { name: 'Personalizadas' });
  if (tab.getAttribute('aria-selected') !== 'true') await userEvent.click(tab);
  const table = await screen.findByRole('grid', { name: 'Políticas personalizadas' });
  await within(table).findAllByRole('button', { name: /^Abrir personalizações de /u });
  return table;
}
const student = 'SYNTHETIC ACCOUNT 001';
/** The differences of an owner as the table shows them: the policy, what it is there, the default. */
const wordsOf = (table: HTMLElement, name: string) =>
  within(table)
    .getAllByRole('gridcell')
    .filter((cell) => cell.closest('[role="row"]')?.textContent?.includes(name))
    .slice(0, 3)
    .map((cell) => cell.textContent);
const difference = '2º trimestre: publicado para este aluno. Padrão da escola: não publicado.';

it('uses the same comparison and reset inside the normally opened student drawer', async () => {
  const { mock, user } = mount(undefined, 'accounts');
  await user.click(await screen.findByRole('button', { name: `Abrir ficha de ${student}` }));
  const drawer = await screen.findByRole('dialog', { name: 'Ficha do aluno' });
  await user.click(await within(drawer).findByRole('tab', { name: 'Políticas' }));
  await user.click(await within(drawer).findByRole('tab', { name: 'Notas' }));
  await within(drawer).findByText(difference);
  await user.click(within(drawer).getByRole('button', { name: 'Voltar ao padrão' }));
  const review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await waitFor(() => expect(within(drawer).queryByText(difference)).toBeNull());
  // The trimester says it too, without waiting for the window to come back.
  await waitFor(() =>
    expect(
      within(within(drawer).getByRole('region', { name: '2º trimestre' })).getByText(
        'Pronta para publicar',
      ),
    ).toBeTruthy(),
  );
  // While the confirmation closes, React Aria still hides the drawer from the accessibility tree:
  // wait for the tab instead of reading it at once.
  const policies = await within(drawer).findByRole('tab', { name: 'Políticas' });
  expect(policies.getAttribute('aria-selected')).toBe('true');
  expect(mock.commands).toHaveLength(1);
  expect(mock.commands[0]).toMatchObject({
    operation: 'publication-inherit',
    period: 'T2',
    expectedVersion: 7,
    expectedDecisionVersion: 6,
  });
});
it('keeps an open draft while the differences, which could not be read, are read again', async () => {
  const mock = customizationsUiFixture827();
  let failing = true;
  const fetcher: typeof mock.fetcher = async (path, init) =>
    failing && String(init.body).includes('customizations-read')
      ? new Response(null, { status: 503 })
      : mock.fetcher(path, init);
  const { user } = mount({ ...mock, fetcher }, 'accounts');
  await user.click(await screen.findByRole('button', { name: `Abrir ficha de ${student}` }));
  const drawer = await screen.findByRole('dialog', { name: 'Ficha do aluno' });
  await user.click(await within(drawer).findByRole('tab', { name: 'Políticas' }));
  await user.click(await within(drawer).findByRole('tab', { name: 'Notas' }));
  const again = await within(drawer).findByRole<HTMLButtonElement>('button', {
    name: 'Tentar novamente',
  });
  const trimester = await within(drawer).findByRole('region', { name: '2º trimestre' });
  await user.click(within(trimester).getByRole('button', { name: 'Novo agendamento' }));
  expect(within(trimester).getByRole('button', { name: /Remover agendamento/u })).toBeTruthy();
  // A failed read waits a few seconds before it can be repeated.
  await waitFor(() => expect(again.disabled).toBe(false));
  failing = false;
  await user.click(again);
  await within(drawer).findByText(difference);
  expect(within(trimester).getByRole('button', { name: /Remover agendamento/u })).toBeTruthy();
  expect(trimester.isConnected).toBe(true);
});
it('never calls saved a change without an answer because the record moved the version', async () => {
  const mock = customizationsUiFixture827();
  const fetcher: typeof mock.fetcher = async (path, init) => {
    const body = String(init.body);
    if (body.includes('"settings-set"')) throw new TypeError('Failed to fetch');
    const response = await mock.fetcher(path, init);
    if (!body.includes('"operation":"settings"')) return response;
    const value = (await response.json()) as { settings: { version: number } };
    // As the server counts it: every action over the account moves it too.
    value.settings.version += mock.commands.length;
    return accountJsonV1(value);
  };
  const { user } = mount({ ...mock, fetcher }, 'accounts');
  await user.click(await screen.findByRole('button', { name: `Abrir ficha de ${student}` }));
  const drawer = await screen.findByRole('dialog', { name: 'Ficha do aluno' });
  await user.click(await within(drawer).findByRole('tab', { name: 'Políticas' }));
  await user.click(await within(drawer).findByRole('switch', { name: 'Portal aberto agora' }));
  await user.click(await screen.findByRole('button', { name: 'Confirmar alteração' }));
  await within(drawer).findByRole('button', { name: 'Tentar novamente' });
  await user.click(within(drawer).getByRole('button', { name: 'Bloquear acesso' }));
  await user.click(await screen.findByRole('button', { name: 'Confirmar ação' }));
  await within(drawer).findByText('Alteração salva.');
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 200))));
  expect(within(drawer).getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  expect(within(drawer).queryByText('Salvo.')).toBeNull();
});

it('reads the options again after an action of the record, which moves the version they save over', async () => {
  const { mock, user } = mount(undefined, 'accounts');
  const reads = () =>
    mock.queries.filter((query) => query.operation === 'settings' && query.scope.kind === 'account')
      .length;
  await user.click(await screen.findByRole('button', { name: `Abrir ficha de ${student}` }));
  const drawer = await screen.findByRole('dialog', { name: 'Ficha do aluno' });
  await user.click(await within(drawer).findByRole('tab', { name: 'Políticas' }));
  await within(drawer).findByRole('switch', { name: 'Portal aberto agora' });
  expect(reads()).toBe(1);
  await user.click(within(drawer).getByRole('button', { name: 'Bloquear acesso' }));
  await user.click(await screen.findByRole('button', { name: 'Confirmar ação' }));
  await within(drawer).findByText('Alteração salva.');
  await waitFor(() => expect(reads()).toBe(2));
});
it('cancels without a mutation and removes the final difference after the table reset is acknowledged', async () => {
  const { mock, user } = mount();
  const table = await grid();
  const trash = within(table).getByRole('button', { name: `Voltar ao padrão de ${student}` });
  expect(wordsOf(table, student)).toEqual([
    'Publicação do 2º trimestre',
    'Publicado',
    'Não publicado',
  ]);
  await user.click(trash);
  let review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  await user.click(within(review).getByRole('button', { name: 'Cancelar' }));
  expect(mock.commands).toHaveLength(0);
  await waitFor(() =>
    expect(screen.queryByRole('dialog', { name: 'Voltar ao padrão' })).toBeNull(),
  );
  await user.click(trash);
  review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  expect(within(review).getByText(/Somente a opção selecionada/)).toBeTruthy();
  const reads = () => mock.queries.filter((query) => query.operation === 'settings').length;
  const before = reads();
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await screen.findByText('Nenhuma personalização atual. Alunos e turmas seguem o padrão.');
  // The version every option of the year is saved over moved: the options are read again.
  await waitFor(() => expect(reads()).toBe(before + 1));
  expect(mock.commands).toHaveLength(1);
  expect(mock.commands[0]?.operation).toBe('publication-inherit');
  expect(screen.queryByRole('grid', { name: 'Políticas personalizadas' })).toBeNull();
});
it('offers the next return to the default only over what the last one left', async () => {
  const mock = customizationsUiFixture827();
  mock.state.classExtra = true;
  let held: Promise<void> | null = null;
  let answer = () => {};
  const { user } = mount({
    ...mock,
    fetcher: async (path, init) => {
      if (String(init.body).includes('customizations-read')) await held;
      return mock.fetcher(path, init);
    },
  });
  const table = await grid();
  // One stop of the keyboard for each thing to do with an owner.
  for (const row of within(table).getAllByRole('row').slice(1))
    expect(within(row).getAllByRole('button')).toHaveLength(2);
  await user.click(within(table).getByRole('button', { name: `Voltar ao padrão de ${student}` }));
  const review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  held = new Promise((done) => (answer = done));
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await waitFor(() => expect(mock.commands).toHaveLength(1));
  const other = () =>
    screen.getByRole<HTMLButtonElement>('button', {
      name: 'Voltar ao padrão de SYNTHETIC CLASS A',
    });
  await waitFor(() => expect(other().disabled).toBe(true));
  await act(async () => answer());
  await waitFor(() => expect(other().disabled).toBe(false));
});
it('requires a specific choice when there are multiple differences, preserving the other setting', async () => {
  const mock = customizationsUiFixture827();
  mock.state.extraSetting = true;
  const { user } = mount(mock);
  await user.click(
    within(await grid()).getByRole('button', { name: `Voltar ao padrão de ${student}` }),
  );
  const review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  expect(
    within(review)
      .getByRole('button', { name: 'Confirmar retorno ao padrão' })
      .hasAttribute('disabled'),
  ).toBe(true);
  await user.click(within(review).getByRole('radio', { name: 'Publicação do 2º trimestre' }));
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await waitFor(() =>
    expect(
      wordsOf(screen.getByRole('grid', { name: 'Políticas personalizadas' }), student),
    ).toEqual(['Notas de cada atividade', 'Desativado', 'Ativado']),
  );
  expect(mock.state.extraSetting).toBe(true);
  expect(mock.commands[0]?.operation).toBe('publication-inherit');
});
it('opens a class publication drawer, not a student identity, and resets only the class period', async () => {
  const mock = customizationsUiFixture827();
  mock.state.individual = false;
  mock.state.classExtra = true;
  const { user } = mount(mock);
  const table = await grid();
  expect(within(table).queryByText(student)).toBeNull();
  await user.click(
    within(table).getByRole('button', { name: 'Abrir personalizações de SYNTHETIC CLASS A' }),
  );
  const drawer = await screen.findByRole('dialog', { name: 'Políticas da turma' });
  expect(screen.queryByRole('dialog', { name: 'Ficha do aluno' })).toBeNull();
  // Open on the subject of its difference.
  expect(
    (await within(drawer).findByRole('tab', { name: 'Notas' })).getAttribute('aria-selected'),
  ).toBe('true');
  await within(drawer).findByText(
    '3º trimestre: publicado para esta turma. Padrão da escola: não publicado.',
  );
  await user.click(within(drawer).getByRole('button', { name: 'Voltar ao padrão' }));
  const review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await waitFor(() => expect(mock.commands).toHaveLength(1));
  expect(mock.commands[0]).toMatchObject({
    operation: 'publication-inherit',
    scope: { kind: 'class', classId: 753001 },
    period: 'T3',
  });
});
it('names what the own dates of a class change, in the list and before it returns to the default', async () => {
  const mock = customizationsUiFixture827();
  mock.state.individual = false;
  mock.state.classHidesT1 = true;
  const { user } = mount(mock);
  const table = await grid();
  // Only what differs: the other trimesters and dates are the default's.
  expect(wordsOf(table, 'SYNTHETIC CLASS A')).toEqual([
    'Notas do 1º trimestre',
    'Oculto',
    'Visível',
  ]);
  await user.click(
    within(table).getByRole('button', { name: 'Voltar ao padrão de SYNTHETIC CLASS A' }),
  );
  const review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  expect(within(review).getByRole('row', { name: /Notas do 1º trimestre/u }).textContent).toBe(
    'Notas do 1º trimestreOcultoVisível',
  );
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await screen.findByText('Nenhuma personalização atual. Alunos e turmas seguem o padrão.');
  expect(mock.commands[0]).toMatchObject({ operation: 'settings-inherit', keys: ['calendar'] });
});
it('rejects a stale confirmation instead of rebasing it, and offers no reset in read-only mode', async () => {
  const mock = customizationsUiFixture827();
  mock.state.reject = 'conflict';
  const { user } = mount(mock);
  await user.click(
    within(await grid()).getByRole('button', { name: `Voltar ao padrão de ${student}` }),
  );
  const review = await screen.findByRole('dialog', { name: 'Voltar ao padrão' });
  await user.click(within(review).getByRole('button', { name: 'Confirmar retorno ao padrão' }));
  await within(review).findByText(/A configuração mudou/);
  expect(within(review).queryByRole('button', { name: 'Confirmar retorno ao padrão' })).toBeNull();
  expect(mock.commands).toHaveLength(1);
  await user.click(within(review).getByRole('button', { name: 'Fechar e atualizar' }));
  mock.state.write = false;
  await act(async () => window.dispatchEvent(new Event('focus')));
  await waitFor(() => expect(screen.getByText('Somente leitura')).toBeTruthy());
  const table = await grid();
  expect(wordsOf(table, student)[0]).toBe('Publicação do 2º trimestre');
  expect(within(table).queryByRole('button', { name: /^Voltar ao padrão/u })).toBeNull();
  expect(mock.commands).toHaveLength(1);
});
it('clears protected customization and drawer content after authorization loss', async () => {
  const { mock, user } = mount();
  await user.click(
    within(await grid()).getByRole('button', { name: `Abrir personalizações de ${student}` }),
  );
  const drawer = await screen.findByRole('dialog', { name: 'Ficha do aluno' });
  await within(drawer).findByText(difference);
  mock.state.denied = true;
  await act(async () => window.dispatchEvent(new Event('focus')));
  await waitFor(() => expect(screen.queryByText(student)).toBeNull());
  expect(screen.queryByRole('dialog', { name: 'Ficha do aluno' })).toBeNull();
  expect(mock.commands).toHaveLength(0);
});
