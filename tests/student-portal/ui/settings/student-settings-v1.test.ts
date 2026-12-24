import { createElement, StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentSettingsV1 } from '../../../../src/features/student-portal-admin/settings/student-settings-v1';
import { createPortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import { SYNTHETIC_ID_V1 } from '../../fixtures/contracts-fixtures-v1';
import type {
  AdminCommandV1,
  AdminQueryV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { SETTINGS_CLASS_V1, SETTINGS_SCHOOL_V1, settingsFixtureV1 } from './fixtures-v1';
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
const base = { contractVersion: 1, requestId: SYNTHETIC_ID_V1 } as const;
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
function setup(
  initial = settingsFixtureV1(SETTINGS_CLASS_V1),
  write?: (input: AdminCommandV1) => Promise<Response>,
) {
  let current = initial;
  const writes: AdminCommandV1[] = [],
    queries: AdminQueryV1[] = [];
  const client = createPortalAdminClientV1({
    fetch: async (path, init) => {
      if (path.endsWith('/query')) {
        queries.push(JSON.parse(String(init.body)));
        return json({ ...base, state: 'settings', settings: current });
      }
      const input: AdminCommandV1 = JSON.parse(String(init.body));
      writes.push(input);
      if (write) return write(input);
      current = { ...current, version: current.version + 1 };
      return json({
        ...base,
        state: 'committed',
        operationId: SYNTHETIC_ID_V1,
        version: current.version,
      });
    },
  });
  const props = {
    client,
    scope: initial.scope,
    canWrite: true,
    scopeLabel: 'Turma sintética · 2026',
  };
  return {
    props,
    writes,
    queries,
    current: (value: EffectiveSettingsV1) => {
      current = value;
    },
  };
}
async function ready() {
  await screen.findAllByRole('heading', { name: 'Entrada no Portal' });
}
describe('administrative settings UI', () => {
  it('removes protected settings and the review when write authorization expires', async () => {
    const user = userEvent.setup(),
      mock = setup(undefined, async () => json({ ...base, state: 'unauthenticated' }, 401));
    render(createElement(StudentSettingsV1, mock.props));
    await ready();
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText('Sessão expirada. Entre novamente no ADM.');
    expect(screen.queryByRole('heading', { name: 'Entrada no Portal' })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Repetir a mesma operação' })).toBeNull();
  });
  it('shows inherited origin and creates the class access only after review and confirmation', async () => {
    const inherited = settingsFixtureV1(SETTINGS_CLASS_V1);
    // Switch on, but no Calendário access window: the inherited plan is closed right now.
    inherited.value.accessEnabled = true;
    const user = userEvent.setup(),
      mock = setup(inherited);
    render(createElement(StudentSettingsV1, mock.props));
    await ready();
    // Acesso, the two of Relatório de notas, Frequência, Ocorrências, Horário and Segurança.
    expect(screen.getAllByText('Padrão da escola')).toHaveLength(7);
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    expect(mock.writes).toHaveLength(0);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Aberto agora.')).toBeTruthy();
    expect(
      within(dialog).getByText('Os alunos poderão entrar assim que você confirmar.'),
    ).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText('Salvo.');
    expect(mock.writes[0]).toMatchObject({
      operation: 'settings-set',
      scope: SETTINGS_CLASS_V1,
      expectedVersion: 7,
      value: { accessEnabled: true, accessSchedule: [] },
      acknowledgeImmediateEffect: true,
    });
  });
  it('removes only a chosen owned override and never offers inheritance at school scope', async () => {
    const user = userEvent.setup(),
      fixture = settingsFixtureV1(SETTINGS_CLASS_V1);
    fixture.sources.accessEnabled = SETTINGS_CLASS_V1;
    const mock = setup(fixture);
    const view = render(createElement(StudentSettingsV1, mock.props));
    await ready();
    await user.click(screen.getByRole('button', { name: 'Usar padrão de Entrada no Portal' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Usar padrão' }),
    );
    await vi.waitFor(() => expect(mock.writes).toHaveLength(1));
    expect(mock.writes[0]).toMatchObject({
      operation: 'settings-inherit',
      // The switch and its schedules return to the default together.
      keys: ['accessEnabled', 'accessSchedule'],
      expectedVersion: 7,
    });
    expect(mock.writes[0]).not.toHaveProperty('value');
    const school = setup(settingsFixtureV1());
    view.rerender(createElement(StudentSettingsV1, school.props));
    await ready();
    expect(screen.queryByRole('button', { name: /Usar padrão/u })).toBeNull();
  });
  it('says that nobody enters while the school is closed, whatever the class says', async () => {
    const open = settingsFixtureV1(SETTINGS_CLASS_V1);
    open.value.accessEnabled = true;
    open.value.accessSchedule = [];
    open.sources.accessEnabled = open.sources.accessSchedule = SETTINGS_CLASS_V1;
    open.schoolAccess = { enabled: false, schedule: [] };
    const user = userEvent.setup(),
      mock = setup(open);
    const view = render(createElement(StudentSettingsV1, mock.props));
    const access = within(await screen.findByRole('region', { name: 'Entrada no Portal' }));
    expect(access.getByText('Fechado agora para esta turma')).toBeTruthy();
    expect(access.getByText('Aberto aqui, mas a escola está fechada.')).toBeTruthy();
    // The switch stays as the class saved it.
    const portal = access.getByRole('switch', { name: 'Portal aberto agora' }) as HTMLInputElement;
    expect(portal.checked).toBe(true);
    expect(mock.queries[0]).toMatchObject({ scope: SETTINGS_CLASS_V1, includeSchoolAccess: true });
    // Opening a class then promises nothing either.
    const closed = structuredClone(open);
    closed.value.accessEnabled = false;
    const other = setup(closed);
    view.rerender(createElement(StudentSettingsV1, { ...other.props, key: 'closed' }));
    await ready();
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(
      dialog.getByText('A escola está fechada: os alunos só entram quando ela abrir.'),
    ).toBeTruthy();
    expect(dialog.queryByText('Os alunos poderão entrar assim que você confirmar.')).toBeNull();
    // The school itself has nothing above it to ask about.
    const school = setup(settingsFixtureV1());
    view.rerender(createElement(StudentSettingsV1, { ...school.props, key: 'school' }));
    await vi.waitFor(() => expect(school.queries).toHaveLength(1));
    expect(school.queries[0]).not.toHaveProperty('includeSchoolAccess');
  });
  it('rejects risk-limit errors without dispatching a command', async () => {
    const user = userEvent.setup(),
      mock = setup();
    render(createElement(StudentSettingsV1, mock.props));
    await ready();
    await user.click(screen.getByRole('tab', { name: 'Segurança' }));
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Pedir verificação após' }), {
      target: { value: 'x' },
    });
    await user.click(screen.getByRole('button', { name: 'Revisar Segurança do acesso' }));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mock.writes).toHaveLength(0);
  });
  it('exposes a conflict outside the modal and requires explicit reload rather than overwriting the version', async () => {
    const changed = settingsFixtureV1(SETTINGS_CLASS_V1);
    changed.version = 8;
    const user = userEvent.setup(),
      onCommitted = vi.fn(),
      mock = setup(undefined, async () => {
        // Another person saved first: every read from now on brings the newer version.
        mock.current(changed);
        return json({ ...base, state: 'conflict' }, 409);
      });
    render(createElement(StudentSettingsV1, { ...mock.props, onCommitted }));
    await ready();
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText(
      'A configuração mudou em outra operação. Recarregue e revise antes de salvar novamente.',
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mock.writes).toHaveLength(1);
    expect(
      (screen.getByRole('switch', { name: 'Portal aberto agora' }) as HTMLButtonElement).disabled,
    ).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Recarregar' }));
    await vi.waitFor(() =>
      expect(
        (screen.getByRole('switch', { name: 'Portal aberto agora' }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await vi.waitFor(() => expect(mock.writes).toHaveLength(2));
    expect(mock.writes.map((command) => command.expectedVersion)).toEqual([7, 8]);
    expect(mock.writes[0]!.idempotencyKey).not.toBe(mock.writes[1]!.idempotencyKey);
    expect(onCommitted).not.toHaveBeenCalled();
  });
  it('never takes a refused save as saved, not even by a read that answers after the refusal', async () => {
    const settings = settingsFixtureV1(SETTINGS_CLASS_V1);
    const reads: ((answer: Response) => void)[] = [];
    const onCommitted = vi.fn();
    const client = createPortalAdminClientV1({
      fetch: (path) => {
        if (!path.endsWith('/query'))
          return Promise.resolve(json({ ...base, state: 'conflict' }, 409));
        return new Promise<Response>((resolve) => reads.push(resolve));
      },
    });
    const answer = async (version: number) => {
      await waitFor(() => expect(reads).not.toHaveLength(0));
      await act(async () => {
        for (const read of reads.splice(0))
          read(json({ ...base, state: 'settings', settings: { ...settings, version } }));
      });
    };
    render(
      createElement(StudentSettingsV1, {
        client,
        scope: SETTINGS_CLASS_V1,
        canWrite: true,
        onCommitted,
      }),
    );
    await answer(7);
    await ready();
    // The window comes back: the page reads again, in silence, while a limit is changed.
    act(() => void window.dispatchEvent(new Event('focus')));
    await waitFor(() => expect(reads).toHaveLength(1));
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: 'Segurança' }));
    const field = () =>
      screen.getByRole('spinbutton', { name: 'Pedir verificação após' }) as HTMLInputElement;
    fireEvent.change(field(), { target: { value: '4' } });
    await user.click(screen.getByRole('button', { name: 'Revisar Segurança do acesso' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText(
      'A configuração mudou em outra operação. Recarregue e revise antes de salvar novamente.',
    );
    // What another person saved is what the server has now.
    await answer(8);
    expect(screen.queryByText('Salvo.')).toBeNull();
    expect(field().value).toBe('4');
    expect(screen.getByRole('button', { name: 'Desfazer edições' })).toBeTruthy();
    expect(onCommitted).not.toHaveBeenCalled();
  });
  it('takes a save whose answer was lost as saved when the server shows it', async () => {
    const saved = settingsFixtureV1(SETTINGS_CLASS_V1);
    saved.version = 8;
    saved.value.risk.challengeAfter = 4;
    saved.sources.risk = SETTINGS_CLASS_V1;
    const user = userEvent.setup(),
      onCommitted = vi.fn(),
      mock = setup(undefined, async () => {
        mock.current(saved);
        throw new TypeError('Synthetic connection failure');
      });
    render(createElement(StudentSettingsV1, { ...mock.props, onCommitted }));
    await ready();
    await user.click(screen.getByRole('tab', { name: 'Segurança' }));
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Pedir verificação após' }), {
      target: { value: '4' },
    });
    await user.click(screen.getByRole('button', { name: 'Revisar Segurança do acesso' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText('Salvo.');
    await screen.findByText('Definido aqui');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Desfazer edições' })).toBeNull();
    expect(onCommitted).toHaveBeenCalledTimes(1);
  });
  it('clears the previous "Salvo." when the next change fails', async () => {
    let calls = 0;
    const user = userEvent.setup(),
      mock = setup(undefined, async () =>
        ++calls === 1
          ? json({ ...base, state: 'committed', operationId: SYNTHETIC_ID_V1, version: 7 })
          : json({ ...base, state: 'conflict' }, 409),
      );
    render(createElement(StudentSettingsV1, mock.props));
    await ready();
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText('Salvo.');
    await vi.waitFor(() =>
      expect(
        (screen.getByRole('switch', { name: 'Portal aberto agora' }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await screen.findByText(
      'A configuração mudou em outra operação. Recarregue e revise antes de salvar novamente.',
    );
    expect(screen.queryByText('Salvo.')).toBeNull();
  });
  it('opens the policies on the tab asked for', async () => {
    const mock = setup();
    render(createElement(StudentSettingsV1, { ...mock.props, initialCategory: 'grades' }));
    await screen.findByRole('heading', { name: 'Notas' });
    expect(screen.getByRole('tab', { name: 'Notas' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: 'Acesso' }).getAttribute('aria-selected')).toBe('false');
  });
  it('never shows the previous scope while a different scope is loading, nor applies its late response', async () => {
    let resolve!: (value: Response) => void;
    const client = createPortalAdminClientV1({
      fetch: async (_path, init) => {
        const query: AdminQueryV1 = JSON.parse(String(init.body));
        if (query.scope.kind === 'class')
          return new Promise<Response>((done) => {
            resolve = done;
          });
        return json({ ...base, state: 'settings', settings: settingsFixtureV1() });
      },
    });
    const view = render(
      createElement(StudentSettingsV1, { client, scope: SETTINGS_CLASS_V1, canWrite: true }),
    );
    expect(screen.queryByRole('checkbox')).toBeNull();
    await vi.waitFor(() => expect(resolve).toBeTypeOf('function'));
    view.rerender(
      createElement(StudentSettingsV1, { client, scope: SETTINGS_SCHOOL_V1, canWrite: true }),
    );
    await ready();
    await act(async () => {
      resolve(json({ ...base, state: 'settings', settings: settingsFixtureV1(SETTINGS_CLASS_V1) }));
    });
    // The school's own access help, and no class origin.
    expect(screen.queryByText('Padrão da escola')).toBeNull();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Como funciona' }));
    expect(screen.getByText(/Turmas e alunos podem ter a própria chave/u)).toBeTruthy();
  });
  it('keeps the scope before on screen, locked, while another scope is read', async () => {
    let resolve!: (value: Response) => void;
    const client = createPortalAdminClientV1({
      fetch: async (_path, init) => {
        const query: AdminQueryV1 = JSON.parse(String(init.body));
        if (query.scope.kind === 'class')
          return new Promise<Response>((done) => {
            resolve = done;
          });
        return json({ ...base, state: 'settings', settings: settingsFixtureV1() });
      },
    });
    const view = render(
      createElement(StudentSettingsV1, { client, scope: SETTINGS_SCHOOL_V1, canWrite: true }),
    );
    await ready();
    const heading = screen.getAllByRole('heading', { name: 'Entrada no Portal' })[0]!;
    view.rerender(
      createElement(StudentSettingsV1, { client, scope: SETTINGS_CLASS_V1, canWrite: true }),
    );
    await vi.waitFor(() => expect(resolve).toBeTypeOf('function'));
    // The school's cards stay where they were, locked, with no loading line in their place.
    expect(heading.isConnected).toBe(true);
    expect(heading.closest('.pa-settings-before[inert]')).not.toBeNull();
    // The new scope is read out of sight (the page's styles hide it): its loading line too.
    expect(
      screen.getByText('Carregando configurações').closest('.pa-settings-next'),
    ).not.toBeNull();
    await act(async () => {
      resolve(json({ ...base, state: 'settings', settings: settingsFixtureV1(SETTINGS_CLASS_V1) }));
    });
    await vi.waitFor(() => expect(heading.isConnected).toBe(false));
    expect(document.querySelector('.pa-settings-before')).toBeNull();
  });
  it('has no editing or dangerous preview for a read-only operator, and no invented settings on failure', async () => {
    const mock = setup(settingsFixtureV1());
    const view = render(createElement(StudentSettingsV1, { ...mock.props, canWrite: false }));
    await ready();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('switch')).toBeNull();
    const client = createPortalAdminClientV1({
      fetch: async () => json({ ...base, state: 'unavailable' }, 503),
    });
    view.rerender(
      createElement(StudentSettingsV1, { client, scope: SETTINGS_CLASS_V1, canWrite: true }),
    );
    await screen.findByRole('alert');
    expect(screen.queryByRole('heading', { name: 'Entrada no Portal' })).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
  it('keeps the controller usable after React StrictMode setup/cleanup replay', async () => {
    const user = userEvent.setup(),
      mock = setup();
    render(createElement(StrictMode, null, createElement(StudentSettingsV1, mock.props)));
    await ready();
    await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
    await vi.waitFor(() => expect(mock.writes).toHaveLength(1));
    await screen.findByText('Salvo.');
  });
});
