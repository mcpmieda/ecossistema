import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import type {
  AdminCommandV1,
  AdminQueryV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import type { ShiftSummaryV1 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { SYNTHETIC_ID_V1 } from '../../fixtures/contracts-fixtures-v1';
import {
  PoliciesAreaV1,
  StudentPoliciesV1,
} from '../../../../src/features/student-portal-admin/settings/student-policies-v1';
import type { ShiftV1 } from '../../../../src/features/student-portal-admin/settings/policy-scope-choice-v1';
import { PanelScopeContextV1 } from '../../../../src/features/student-portal-admin/shared/panel-scope-v1';
import { createPortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import { createPortalAdminReadClientV2 } from '../../../../src/features/student-portal-admin/accounts/accounts-client-v2';
import type { PortalFetchV1 } from '../../../../src/features/student-portal/shared/transport-v1';
import { SETTINGS_CLASS_V1, SETTINGS_SCHOOL_V1, settingsFixtureV1 } from './fixtures-v1';
import { StudentPortalAdminPage } from '../../../../src/features/student-portal-admin/student-portal-admin-page';
import { customizationsUiFixture827 } from './customizations-ui-fixture-827';
import { openPanelAreaV1 } from '../open-area-v1';
import { SchoolYearV1 } from '../school-year-v1';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const SHIFT = { kind: 'shift', academicYear: 2026, shift: 'MATUTINO' } as const;
const json = (value: unknown) =>
  new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
const shifts: ShiftSummaryV1[] = [
  {
    shift: 'MATUTINO',
    ownFields: ['accessEnabled'],
    classes: [
      { classId: 900001, label: 'Turma sintética A', ownFields: ['accessEnabled'] },
      { classId: 900002, label: 'Turma sintética B', ownFields: [] },
    ],
  },
];
const shiftsRead = (items: ShiftSummaryV1[]) =>
  json({
    contractVersion: 2,
    requestId: SYNTHETIC_ID_V1,
    observedAt: '2026-09-28T12:00:00Z',
    state: 'shifts-read',
    items,
  });
/** Both classes now with the rule the shift owns. */
const bothSuspended: ShiftSummaryV1[] = shifts.map((item) => ({
  ...item,
  classes: item.classes.map((entry) => ({ ...entry, ownFields: ['accessEnabled'] })),
}));
function readerOf(items = shifts) {
  const fetch = vi.fn<PortalFetchV1>(async () => shiftsRead(items));
  return { reader: createPortalAdminReadClientV2({ fetch }), fetch };
}
function settingsClient(initial: EffectiveSettingsV1) {
  let settings = structuredClone(initial);
  const writes: AdminCommandV1[] = [];
  const base = { contractVersion: 1, requestId: SYNTHETIC_ID_V1 };
  const client = createPortalAdminClientV1({
    fetch: async (path, init) => {
      if (path.endsWith('/query')) {
        const { scope } = JSON.parse(String(init.body)) as AdminQueryV1;
        return json({ ...base, state: 'settings', settings: { ...settings, scope } });
      }
      const command = JSON.parse(String(init.body)) as AdminCommandV1;
      writes.push(command);
      if (command.operation === 'settings-set')
        settings = {
          ...settings,
          version: settings.version + 1,
          value: { ...settings.value, ...command.value },
          sources: {
            ...settings.sources,
            ...Object.fromEntries(Object.keys(command.value).map((key) => [key, command.scope])),
          },
        };
      return json({
        ...base,
        state: 'committed',
        operationId: SYNTHETIC_ID_V1,
        version: settings.version,
      });
    },
  });
  return { client, writes };
}

/** The area as the page shows it: the shift chosen in its panel, over the whole school. */
function AreaV1({
  initialShift = null,
  onShiftChange,
  ...clients
}: Readonly<{
  client: ReturnType<typeof settingsClient>['client'];
  reader: ReturnType<typeof readerOf>['reader'];
  initialShift?: ShiftV1 | null;
  /** False: the page did not change it (a draft would be lost). */
  onShiftChange: (shift: ShiftV1 | null) => boolean;
}>) {
  const [shift, setShift] = useState(initialShift);
  return (
    <PanelScopeContextV1.Provider
      value={{
        scope: SETTINGS_SCHOOL_V1,
        label: 'Escola',
        canWrite: true,
        classes: [{ id: 900001, label: 'Turma sintética A' }],
        waiting: false,
        chooseClass: () => setShift(null),
      }}
    >
      <PoliciesAreaV1
        {...clients}
        canWrite
        selectedShift={shift}
        onShiftChange={(next) => {
          if (onShiftChange(next)) setShift(next);
        }}
        onOpenCustomization={vi.fn()}
      />
    </PanelScopeContextV1.Provider>
  );
}

it('shows only the available shifts with their class counts, and only when asked for', async () => {
  const user = userEvent.setup();
  const { client } = settingsClient(settingsFixtureV1());
  const { reader, fetch } = readerOf();
  const onShiftChange = vi.fn(() => true);
  render(<AreaV1 client={client} reader={reader} onShiftChange={onShiftChange} />);
  // Shifts and classes stay out of the way until asked for.
  const ask = await screen.findByRole('button', { name: 'Configurar turma ou turno' });
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  expect(screen.queryByRole('tab', { name: /Matutino|Turma sintética/ })).toBeNull();
  await user.click(ask);
  const shift = await screen.findByRole('tab', { name: /Matutino/ });
  expect(shift.textContent).toBe('Matutino2');
  expect(screen.queryByRole('tab', { name: /Noturno|Vespertino/ })).toBeNull();
  await user.click(shift);
  expect(onShiftChange).toHaveBeenCalledWith('MATUTINO');
  await screen.findByText('Turno Matutino · 2026');
  // Opening a shift reads the shifts again for its notice.
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
});

it('returns an unavailable shift to the owner so the unsaved-draft guard can run', async () => {
  const onShiftChange = vi.fn(() => false);
  const { client } = settingsClient(settingsFixtureV1());
  const props = { client, onShiftChange, initialShift: 'MATUTINO' as const };
  const view = render(<AreaV1 {...props} reader={readerOf().reader} />);
  const chosen = await screen.findByRole('tab', { name: /Matutino/ });
  expect(chosen.getAttribute('aria-selected')).toBe('true');
  expect(onShiftChange).not.toHaveBeenCalled();
  view.rerender(<AreaV1 {...props} reader={readerOf([]).reader} />);
  await vi.waitFor(() => expect(onShiftChange).toHaveBeenCalledWith(null));
  // Asked once: the owner may keep the shift while there is something unsaved.
  expect(onShiftChange).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Turno Matutino · 2026')).toBeTruthy();
});

it('edits the trimesters and the annual result at shift scope without publication commands and refreshes its warning', async () => {
  const user = userEvent.setup();
  const { client, writes } = settingsClient(settingsFixtureV1());
  const { reader, fetch } = readerOf();
  render(
    <AreaV1 client={client} reader={reader} initialShift="MATUTINO" onShiftChange={() => true} />,
  );
  await screen.findByText(/1 turma tem regras suspensas pelo turno/);
  // The choice of the shift and its notice share one read.
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('tab', { name: 'Personalizadas' })).toBeNull();
  await user.click(await screen.findByRole('tab', { name: 'Notas' }));
  // Three trimesters and the Resultado anual; the recoveries show with the latter.
  expect(await screen.findAllByRole('switch', { name: /^Mostrar/ })).toHaveLength(4);
  await user.click(screen.getByRole('switch', { name: 'Mostrar as notas do 1º trimestre agora' }));
  fetch.mockImplementation(async () => shiftsRead(bothSuspended));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar alteração' }),
  );
  await screen.findByText('Salvo.');
  expect(writes).toHaveLength(1);
  expect(writes[0]).toMatchObject({
    operation: 'settings-set',
    scope: SHIFT,
    value: { calendar: { disclosure: { mode: 'agenda' } } },
  });
  // The save reads the shifts again: the notice counts the classes as they are now.
  await screen.findByText(/2 turmas têm regras suspensas pelo turno/);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(
    fetch.mock.calls.every(
      ([, init]) => JSON.parse(String(init?.body)).operation === 'shifts-read',
    ),
  ).toBe(true);
});

it('reads the shift again after a save in the customization drawer, outside the area', async () => {
  const user = userEvent.setup();
  const { client, writes } = settingsClient({ ...settingsFixtureV1(), scope: SHIFT });
  const { reader, fetch } = readerOf();
  render(<StudentPoliciesV1 client={client} reader={reader} scope={SHIFT} canWrite />);
  await screen.findByText(/1 turma tem regras suspensas pelo turno/);
  fetch.mockImplementation(async () => shiftsRead(bothSuspended));
  await user.click(screen.getByRole('switch', { name: 'Portal aberto agora' }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar alteração' }),
  );
  await screen.findByText('Salvo.');
  expect(writes).toHaveLength(1);
  await screen.findByText(/2 turmas têm regras suspensas pelo turno/);
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('disables class fields controlled by its shift while leaving independent fields editable', async () => {
  const user = userEvent.setup();
  const settings = settingsFixtureV1(SETTINGS_CLASS_V1);
  settings.sources.accessEnabled = SHIFT;
  settings.sources.accessSchedule = SHIFT;
  settings.sources.calendar = SHIFT;
  const { client, writes } = settingsClient(settings);
  const { reader } = readerOf();
  render(<StudentPoliciesV1 client={client} reader={reader} scope={settings.scope} canWrite />);
  await screen.findByText(/Controlado pelo turno:/);
  expect(
    (screen.getByRole('switch', { name: 'Portal aberto agora' }) as HTMLInputElement).disabled,
  ).toBe(true);
  // The dates follow the shift (owner decision 23/10/2026: marked on the school calendar, never per class).
  await user.click(screen.getByRole('tab', { name: 'Notas' }));
  expect(await screen.findByText(/Esta turma segue as datas de/u)).toBeTruthy();
  await user.click(screen.getByRole('tab', { name: 'Segurança' }));
  expect(
    screen.getByRole('spinbutton', { name: 'Pedir verificação após' }).hasAttribute('disabled'),
  ).toBe(false);
  expect(writes).toHaveLength(0);
});

it('chooses a shift in the Políticas of the full page, and reads none in the other areas', async () => {
  const mock = customizationsUiFixture827();
  const { fetch: shiftsFetch } = readerOf();
  const fetcher: PortalFetchV1 = (path, init) => {
    if (path.endsWith('/query') && JSON.parse(String(init.body)).operation === 'shifts-read')
      return shiftsFetch(path, init);
    return mock.fetcher(path, init);
  };
  window.history.replaceState(null, '', '/#/painel-do-aluno?area=accounts');
  render(<StudentPortalAdminPage fetcher={fetcher} />, { wrapper: SchoolYearV1 });
  await screen.findByRole('grid', { name: 'Contas do Portal' });
  expect(screen.queryByRole('button', { name: 'Configurar turma ou turno' })).toBeNull();
  expect(shiftsFetch).not.toHaveBeenCalled();
  openPanelAreaV1('policies');
  const user = userEvent.setup();
  await screen.findByRole('switch', { name: 'Portal aberto agora' });
  await user.click(await screen.findByRole('button', { name: 'Configurar turma ou turno' }));
  await user.click(await screen.findByRole('tab', { name: /Matutino/ }));
  await screen.findByText('Turno Matutino · 2026');
  expect(screen.getByRole('tab', { name: /Matutino/ }).getAttribute('aria-selected')).toBe('true');
  // Whose they are stays in sight, and nowhere else: another area and back, it is the school again.
  expect(screen.getByText('Só o turno Matutino')).toBeTruthy();
  expect(window.location.hash).toContain('area=policies');
  expect(window.location.hash).not.toContain('MATUTINO');
  openPanelAreaV1('accounts');
  await screen.findByRole('grid', { name: 'Contas do Portal' });
  openPanelAreaV1('policies');
  await screen.findByText('Escola · 2026');
  expect(screen.queryByText('Só o turno Matutino')).toBeNull();
}, 30_000);

it('goes back to the school once nobody has been at the page for five minutes', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    const onShiftChange = vi.fn(() => true);
    const { client } = settingsClient(settingsFixtureV1());
    render(
      <AreaV1
        client={client}
        reader={readerOf().reader}
        initialShift="MATUTINO"
        onShiftChange={onShiftChange}
      />,
    );
    await screen.findByText('Só o turno Matutino');
    await vi.advanceTimersByTimeAsync(4 * 60_000);
    fireEvent.pointerMove(window);
    await vi.advanceTimersByTimeAsync(4 * 60_000);
    expect(screen.getByText('Só o turno Matutino')).toBeTruthy();
    await vi.advanceTimersByTimeAsync(80_000);
    await screen.findByText('Escola · 2026');
    expect(screen.queryByText('Só o turno Matutino')).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

it('preserves unsaved access and grade agendas when saving another field', async () => {
  const user = userEvent.setup();
  const { client, writes } = settingsClient({ ...settingsFixtureV1(), scope: SHIFT });
  const { reader } = readerOf();
  render(<StudentPoliciesV1 client={client} reader={reader} scope={SHIFT} canWrite />);
  await user.click(await screen.findByRole('button', { name: 'Novo agendamento' }));
  await user.click(screen.getByRole('tab', { name: 'Notas' }));
  const firstPeriod = () => screen.getByRole('region', { name: '1º trimestre' });
  await user.click(within(firstPeriod()).getByRole('button', { name: 'Novo agendamento' }));
  await user.click(screen.getByRole('tab', { name: 'Segurança' }));
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Pedir verificação após' }), {
    target: { value: '4' },
  });
  await user.click(screen.getByRole('button', { name: 'Revisar Segurança do acesso' }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar alteração' }),
  );
  await screen.findByText('Salvo.');
  expect(
    within(screen.getByRole('region', { name: 'Agendamentos' })).getByRole('button', {
      name: 'Remover agendamento 1',
    }),
  ).toBeTruthy();
  expect(within(firstPeriod()).getByRole('button', { name: 'Remover agendamento 1' })).toBeTruthy();
  expect(writes).toHaveLength(1);
});

it('preserves an unsaved grade agenda when saving another period', async () => {
  const user = userEvent.setup();
  const { client, writes } = settingsClient({ ...settingsFixtureV1(), scope: SHIFT });
  const { reader } = readerOf();
  render(<StudentPoliciesV1 client={client} reader={reader} scope={SHIFT} canWrite />);
  await user.click(await screen.findByRole('tab', { name: 'Notas' }));
  const firstPeriod = () => screen.getByRole('region', { name: '1º trimestre' });
  await user.click(within(firstPeriod()).getByRole('button', { name: 'Novo agendamento' }));
  await user.click(screen.getByRole('switch', { name: 'Mostrar as notas do 2º trimestre agora' }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar alteração' }),
  );
  await vi.waitFor(() => expect(writes).toHaveLength(1));
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(within(firstPeriod()).getByRole('button', { name: 'Remover agendamento 1' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Desfazer edições' })).toBeTruthy();
});
