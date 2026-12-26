// @vitest-environment jsdom
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { officialCalendar2026V1 } from '../../../../shared/student-portal-contracts/school-calendar-2026-start-v1';
import { createPortalAdminReadClientV2 } from '../../../../src/features/student-portal-admin/accounts/accounts-client-v2';
import { PoliciesAreaV1 } from '../../../../src/features/student-portal-admin/settings/student-policies-v1';
import { createPortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import { PanelScopeContextV1 } from '../../../../src/features/student-portal-admin/shared/panel-scope-v1';
import { SYNTHETIC_ID_V1 } from '../../fixtures/contracts-fixtures-v1';
import { publicationFixtureV1 } from '../publication/fixtures-v1';
import { SETTINGS_CLASS_V1, SETTINGS_SCHOOL_V1, settingsFixtureV1 } from './fixtures-v1';

// jsdom has no pointer capture, which a touch on a day releases.
Element.prototype.releasePointerCapture ??= () => undefined;
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const meta = { contractVersion: 1, requestId: SYNTHETIC_ID_V1 };
const json = (value: unknown) =>
  new Response(JSON.stringify(value), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
/** A synthetic school behind the real clients. */
function schoolV1(initial: EffectiveSettingsV1 = settingsFixtureV1()) {
  let settings = initial;
  const asked: string[] = [];
  /** Holds the settings of a class until it is let go. */
  let held: Promise<void> | null = null;
  const fetch = async (path: string, init: RequestInit) => {
    const input = JSON.parse(String(init.body));
    asked.push(input.operation);
    if (!path.endsWith('/query')) {
      settings = {
        ...settings,
        version: settings.version + 1,
        value: { ...settings.value, ...input.value },
      };
      return json({
        ...meta,
        state: 'committed',
        operationId: SYNTHETIC_ID_V1,
        version: settings.version,
      });
    }
    if (input.operation === 'settings') {
      if (held && input.scope.kind === 'class') await held;
      return json({ ...meta, state: 'settings', settings: { ...settings, scope: input.scope } });
    }
    if (input.operation === 'publication')
      return json({ ...meta, state: 'publication', items: publicationFixtureV1().items });
    if (input.operation === 'school-calendar')
      return json({
        ...meta,
        state: 'school-calendar',
        calendar: {
          academicYear: 2026,
          version: 1,
          days: officialCalendar2026V1(),
          startsOn: '2026-02-23',
        },
      });
    if (input.operation === 'school-bells')
      return json({ ...meta, state: 'school-bells', bells: null });
    const read = { ...meta, contractVersion: 2, observedAt: '2026-09-16T12:00:00Z' };
    if (input.operation === 'shifts-read')
      return json({ ...read, state: 'shifts-read', items: [] });
    if (input.operation === 'customizations-read')
      return json({
        ...read,
        state: 'customizations-read',
        scope: input.scope,
        publicationVersion: 9,
        items: [],
        nextCursor: null,
        context: { scope: input.scope, resolved: true, publications: [] },
      });
    throw new Error('Unexpected synthetic query: ' + input.operation);
  };
  return {
    client: createPortalAdminClientV1({ fetch }),
    reader: createPortalAdminReadClientV2({ fetch }),
    reads: (operation: string) => asked.filter((item) => item === operation).length,
    hold() {
      let letGo = () => undefined as void;
      held = new Promise<void>((resolve) => {
        letGo = resolve;
      });
      return letGo;
    },
  };
}

/** The area with its panel, and the class chosen there. */
function AreaV1({
  school,
  canWrite = true,
  initial = SETTINGS_SCHOOL_V1,
}: Readonly<{
  school: ReturnType<typeof schoolV1>;
  canWrite?: boolean;
  initial?: ScopeV1;
}>) {
  const [scope, setScope] = useState<ScopeV1>(initial);
  return (
    <PanelScopeContextV1.Provider
      value={{
        scope,
        label: scope.kind === 'class' ? 'Turma sintética' : 'Escola',
        canWrite,
        classes: [{ id: 900001, label: 'Turma sintética' }],
        waiting: false,
        chooseClass: (id) => setScope(id === null ? SETTINGS_SCHOOL_V1 : SETTINGS_CLASS_V1),
      }}
    >
      <PoliciesAreaV1
        client={school.client}
        reader={school.reader}
        canWrite={canWrite}
        selectedShift={null}
        onShiftChange={vi.fn()}
        onOpenCustomization={vi.fn()}
      />
    </PanelScopeContextV1.Provider>
  );
}
const subjects = () => screen.getAllByRole('tablist', { name: 'Categorias de políticas' });
const selectedTab = (name: string) =>
  screen.getByRole('tab', { name }).getAttribute('aria-selected') === 'true';

it('keeps the subject on screen when a class is chosen, with one list of subjects all along', async () => {
  const school = schoolV1();
  const user = userEvent.setup();
  render(<AreaV1 school={school} />);
  await user.click(await screen.findByRole('tab', { name: 'Segurança' }));
  await screen.findByRole('spinbutton', { name: 'Pedir verificação após' });
  await user.click(screen.getByRole('button', { name: 'Configurar turma ou turno' }));
  const letGo = school.hold();
  await user.click(screen.getByRole('tab', { name: 'Turma sintética' }));
  // While the class is read: the subjects in the panel are its own, on the same one.
  await waitFor(() => expect(screen.queryByRole('tab', { name: 'Calendário' })).toBeNull());
  const panel = screen.getByRole('complementary', { name: 'Controles de Políticas' });
  expect(subjects()).toHaveLength(1);
  expect(panel.contains(subjects()[0]!)).toBe(true);
  expect(selectedTab('Segurança')).toBe(true);
  // And the school's limits are still there, locked.
  const before = screen.getByRole('spinbutton', { name: 'Pedir verificação após' });
  expect(before.closest('[inert]')).not.toBeNull();
  await act(async () => letGo());
  await waitFor(() => expect(before.isConnected).toBe(false));
  expect(subjects()).toHaveLength(1);
  expect(selectedTab('Segurança')).toBe(true);
  expect(screen.getByRole('spinbutton', { name: 'Pedir verificação após' })).toBeTruthy();
  expect(await screen.findAllByText('Padrão da escola')).not.toHaveLength(0);
});

it('shows who only reads the values, never a control they cannot use', async () => {
  const settings = settingsFixtureV1(SETTINGS_CLASS_V1);
  settings.sources.risk = SETTINGS_CLASS_V1;
  settings.sources.accessEnabled = SETTINGS_CLASS_V1;
  const user = userEvent.setup();
  render(<AreaV1 school={schoolV1(settings)} canWrite={false} initial={SETTINGS_CLASS_V1} />);
  await screen.findByRole('region', { name: 'Entrada no Portal' });
  for (const name of ['Notas', 'Relatório de notas', 'Frequência', 'Horário', 'Segurança'])
    await user.click(screen.getByRole('tab', { name }));
  await user.click(screen.getByRole('tab', { name: 'Notas' }));
  const result = await screen.findByRole('region', { name: 'Resultado anual' });
  // Off, and what it means: the state of the result is not a switch only who writes would see.
  expect(within(result).getByText('O resultado só aparece depois da recuperação.')).toBeTruthy();
  await screen.findByRole('region', { name: '2º trimestre' });
  const content = document.querySelector('.desk__main') as HTMLElement;
  for (const role of ['switch', 'combobox', 'spinbutton', 'textbox'])
    expect(within(content).queryAllByRole(role)).toHaveLength(0);
  expect(content.querySelector(':disabled, [aria-disabled="true"], [data-disabled]')).toBeNull();
  // Only the way back to the school and the round "i" of each card.
  expect(
    new Set(
      within(content)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') ?? button.textContent),
    ),
  ).toEqual(
    new Set([
      'Toda a escola',
      'Como funciona',
      'O que cada opção faz',
      'Sobre o resultado anual',
      'O que cada limite faz',
    ]),
  );
  expect(within(content).getByText('3 tentativas')).toBeTruthy();
});

it('tells the trimesters about "Publicar notas novas sozinho" at once, without reading them again', async () => {
  const settings = settingsFixtureV1();
  const [shown, hidden] = [
    { enabled: true, schedule: [] },
    { enabled: false, schedule: [] },
  ];
  settings.value.calendar.disclosure = {
    mode: 'agenda',
    periods: { T1: shown, T2: shown, T3: hidden, REC1: hidden, REC2: hidden, REC3: hidden },
  };
  const school = schoolV1(settings);
  const user = userEvent.setup();
  render(<AreaV1 school={school} />);
  await user.click(await screen.findByRole('tab', { name: 'Notas' }));
  const trimester = (name: string) => within(screen.getByRole('region', { name }));
  await screen.findByRole('region', { name: '2º trimestre' });
  // On, but there is nothing published to show yet.
  expect(trimester('1º trimestre').getByText('Assim que publicar')).toBeTruthy();
  expect(trimester('2º trimestre').getByText('Mostrando agora')).toBeTruthy();
  expect(trimester('2º trimestre').getByText('ainda não foram publicadas')).toBeTruthy();
  await user.click(screen.getByRole('switch', { name: 'Publicar notas novas sozinho' }));
  await user.click(screen.getByRole('button', { name: 'Confirmar alteração' }));
  await waitFor(() =>
    expect(trimester('2º trimestre').getByText('serão publicadas sozinhas')).toBeTruthy(),
  );
  expect(
    trimester('2º trimestre').queryByRole('button', { name: /^Publicar as notas novas/u }),
  ).toBeNull();
  expect(school.reads('publication')).toBe(1);
  // The page read its settings to open and after the save; the trimesters read none.
  expect(school.reads('settings')).toBe(2);
});

it('reads the settings once after the calendar saved its main dates, for the page and the calendar', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-03T12:00:00Z') });
  const settings = settingsFixtureV1();
  Object.assign(settings.value.calendar, {
    enrollmentStartsAt: '2025-12-20T03:00:00Z',
    yearStartsAt: '2026-02-23T03:00:00Z',
    t1EndsAt: '2026-05-16T03:00:00Z',
    t2StartsAt: '2026-05-18T03:00:00Z',
    t2EndsAt: '2026-09-01T03:00:00Z',
    t3StartsAt: '2026-09-01T03:00:00Z',
    recoveriesStartAt: '2026-12-16T03:00:00Z',
    yearEndsAt: '2026-12-23T03:00:00Z',
  });
  const school = schoolV1(settings);
  render(<AreaV1 school={school} />);
  await screen.findByRole('region', { name: 'Entrada no Portal' });
  fireEvent.click(screen.getByRole('tab', { name: 'Calendário' }));
  const calendar = await screen.findByRole('region', { name: 'Calendário escolar 2026' });
  await waitFor(() => expect(calendar.getAttribute('aria-busy')).toBe('false'));
  fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
  fireEvent.click(screen.getByRole('button', { name: /^Fim do 3º trimestre/u }));
  fireEvent.pointerDown(screen.getByRole('button', { name: /^15\/12:/u }));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  const before = school.reads('settings');
  fireEvent.click(await screen.findByRole('button', { name: 'Salvar mesmo assim' }));
  await waitFor(() => expect(school.reads('settings-set')).toBe(1));
  await screen.findByText('Calendário salvo.');
  // The one it saves over and the one both show.
  await waitFor(() => expect(school.reads('settings')).toBe(before + 2));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(school.reads('settings')).toBe(before + 2);
});
