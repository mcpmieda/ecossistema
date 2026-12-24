// @vitest-environment jsdom
import type { ComponentProps } from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { allowDraftNavigationV1 } from '../../../src/shared/forms/draft-navigation-v1';
import { SchoolCalendarEditorV1 } from '../../../src/features/student-portal-admin/settings/school-calendar-editor-v1';
import type { PortalAdminClientV1 } from '../../../src/features/student-portal-admin/shared/admin-client-v1';
import { officialCalendar2026V1 } from '../../../shared/student-portal-contracts/school-calendar-2026-start-v1';
import { PortalClientErrorV1 } from '../../../src/features/student-portal/shared/transport-v1';

/*
 * Datas principais on the school calendar (owner decision 23/10/2026): the year's main dates are
 * marked on its days and saved in the school's Calendário policy, as whole days in Brasília time.
 */
const calendar = {
  timezone: 'America/Sao_Paulo',
  enrollmentStartsAt: '2025-12-20T03:00:00Z',
  yearStartsAt: '2026-02-23T03:00:00Z',
  t1EndsAt: '2026-05-16T03:00:00Z',
  t2StartsAt: '2026-05-18T03:00:00Z',
  t2EndsAt: '2026-09-01T03:00:00Z',
  t3StartsAt: '2026-09-01T03:00:00Z',
  t3EndsAt: null,
  recoveriesStartAt: '2026-12-16T03:00:00Z',
  yearEndsAt: '2026-12-23T03:00:00Z',
  finalDisclosureAt: null,
  accessStartsAt: '2026-09-27T11:57:00Z',
  disclosure: { mode: 'single', at: null, periods: ['T1'] },
};
const calendar2026 = {
  academicYear: 2026,
  version: 1,
  days: officialCalendar2026V1(),
  startsOn: '2026-02-23',
};
type YearQueryV1 = { operation: string; scope: { academicYear: number } };
const clientOf = () => {
  const command = vi.fn(async (_input: unknown) => ({ state: 'committed' }));
  const query = vi.fn(async (input: YearQueryV1): Promise<unknown> =>
    input.operation === 'settings'
      ? { state: 'settings', settings: { version: 7, value: { calendar } } }
      : {
          state: 'school-calendar',
          calendar: input.scope.academicYear === 2026 ? calendar2026 : null,
        },
  );
  return { client: { query, command } as unknown as PortalAdminClientV1, query, command };
};
const CalendarV1 = ({
  year = 2026,
  ...props
}: Omit<ComponentProps<typeof SchoolCalendarEditorV1>, 'year'> & { year?: number }) => (
  <SchoolCalendarEditorV1 {...props} year={year} />
);

/** The year read: before that, only its places are on screen. */
const calendarReady = (year = 2026) =>
  waitFor(() =>
    expect(
      screen.getByRole('region', { name: `Calendário escolar ${year}` }).getAttribute('aria-busy'),
    ).toBe('false'),
  );
/** Marking a pending date or clearing one takes effect at once, like a date already reached. */
const confirmImmediate = async () => {
  await screen.findByText(/Estas datas mudam no Portal/u);
  fireEvent.click(screen.getByRole('button', { name: 'Salvar mesmo assim' }));
};
const chip = (label: string) => screen.getByRole('button', { name: new RegExp(`^${label}`, 'u') });
const day = (label: string) => screen.getByRole('button', { name: new RegExp(`^${label}:`, 'u') });

// jsdom has no pointer capture, which a touch on a day releases.
Element.prototype.releasePointerCapture ??= () => undefined;

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

it('shows each main date as its day, an end as its last day, and the missing ones as pending', async () => {
  render(<CalendarV1 client={clientOf().client} canWrite />);
  await calendarReady();
  expect(chip('Início das matrículas').textContent).toContain('20/12/2025');
  expect(chip('Fim do 1º trimestre').textContent).toContain('15/05');
  expect(chip('Fim do 2º trimestre').textContent).toContain('31/08');
  expect(chip('Início do 3º trimestre').textContent).toContain('01/09');
  expect(chip('Fim do ano letivo').textContent).toContain('22/12');
  expect(chip('Fim do 3º trimestre').textContent).toContain('Pendente');
  expect(screen.getAllByText('Pendente')).toHaveLength(1);
  // The day shows it too.
  expect(day('15/05').getAttribute('aria-label')).toContain('Fim do 1º trimestre');
});

it('marks a pending date on a click and saves only the dates that changed, keeping the rest', async () => {
  vi.setSystemTime('2026-11-03T12:00:00Z');
  const { client, command } = clientOf();
  const onSaved = vi.fn();
  render(<CalendarV1 client={client} canWrite onSaved={onSaved} />);
  await calendarReady();
  fireEvent.click(chip('Fim do 3º trimestre'));
  expect(screen.getByText('Clique no dia de: Fim do 3º trimestre.')).toBeTruthy();
  fireEvent.pointerDown(day('15/12'));
  expect(chip('Fim do 3º trimestre').textContent).toContain('15/12');
  expect(screen.queryByText('Pendente')).toBeNull();
  // The click marked the date and painted nothing.
  expect(day('15/12').getAttribute('aria-label')).toBe('15/12: Dia letivo · Fim do 3º trimestre');
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await confirmImmediate();
  await waitFor(() => expect(command).toHaveBeenCalledTimes(1));
  expect(command.mock.calls[0]![0]).toMatchObject({
    operation: 'settings-set',
    scope: { kind: 'school', academicYear: 2026 },
    expectedVersion: 7,
    value: { calendar: { ...calendar, t3EndsAt: '2026-12-16T03:00:00Z' } },
  });
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
});

it('refuses to save main dates out of order, and a cleared one becomes pending', async () => {
  render(<CalendarV1 client={clientOf().client} canWrite />);
  await calendarReady();
  fireEvent.click(chip('Fim do 1º trimestre'));
  fireEvent.pointerDown(day('21/09'));
  expect(screen.getByText(/fora de ordem: confira Início do 2º trimestre/u)).toBeTruthy();
  expect(
    (screen.getByRole('button', { name: 'Salvar calendário' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  fireEvent.click(chip('Início do 2º trimestre'));
  fireEvent.click(screen.getByRole('button', { name: 'Apagar Início do 2º trimestre' }));
  expect(chip('Início do 2º trimestre').textContent).toContain('Pendente');
});

it('saves the days once: when only the main dates fail, trying again sends just them', async () => {
  vi.setSystemTime('2026-11-03T12:00:00Z');
  const { client, command } = clientOf();
  let refused = false;
  command.mockImplementation(async (input: unknown) => {
    const { operation } = input as { operation: string };
    if (operation === 'settings-set' && !refused) {
      refused = true;
      throw new PortalClientErrorV1('conflict');
    }
    return { state: 'committed', operationId: 'x', version: 2 };
  });
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  fireEvent.pointerDown(day('14/12'));
  fireEvent.click(chip('Fim do 3º trimestre'));
  fireEvent.pointerDown(day('15/12'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await confirmImmediate();
  await screen.findByText(/Os dias foram salvos, mas as datas principais não/u);
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await confirmImmediate();
  await waitFor(() => expect(command).toHaveBeenCalledTimes(3));
  expect(command.mock.calls.map(([input]) => (input as { operation: string }).operation)).toEqual([
    'school-calendar-set',
    'settings-set',
    'settings-set',
  ]);
});

it('reads again the calendar that another person saved first, and saves over it', async () => {
  const { client, query, command } = clientOf();
  command.mockRejectedValueOnce(new PortalClientErrorV1('conflict'));
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  fireEvent.pointerDown(day('14/12'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await screen.findByText(/Outra pessoa alterou o calendário/u);
  const theirs = calendar2026.days.map((each) =>
    each.date === '2026-12-15' ? { date: each.date, kind: 'recesso' as const } : each,
  );
  query.mockImplementation(async (input: YearQueryV1) =>
    input.operation === 'settings'
      ? { state: 'settings', settings: { version: 7, value: { calendar } } }
      : { state: 'school-calendar', calendar: { ...calendar2026, version: 2, days: theirs } },
  );
  fireEvent.click(screen.getByRole('button', { name: 'Recarregar' }));
  await waitFor(() => expect(day('15/12').getAttribute('aria-label')).toBe('15/12: Recesso'));
  expect(day('14/12').getAttribute('aria-label')).toBe('14/12: Dia letivo');
  expect(screen.queryByText(/Outra pessoa alterou/u)).toBeNull();
  fireEvent.pointerDown(day('14/12'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await waitFor(() => expect(command).toHaveBeenCalledTimes(2));
  expect(command.mock.calls[1]![0]).toMatchObject({ expectedVersion: 2 });
});

it('saves the main dates on the policy version read at save time', async () => {
  vi.setSystemTime('2026-11-03T12:00:00Z');
  const { client, query, command } = clientOf();
  let reads = 0;
  query.mockImplementation(async (input: { operation: string }) =>
    input.operation === 'settings'
      ? { state: 'settings', settings: { version: ++reads === 1 ? 7 : 8, value: { calendar } } }
      : {
          state: 'school-calendar',
          calendar: calendar2026,
        },
  );
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  fireEvent.click(chip('Fim do 3º trimestre'));
  fireEvent.pointerDown(day('15/12'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await confirmImmediate();
  await waitFor(() => expect(command).toHaveBeenCalledTimes(1));
  expect(command.mock.calls[0]![0]).toMatchObject({
    operation: 'settings-set',
    expectedVersion: 8,
  });
});

it('asks before changing a main date that already came', async () => {
  vi.setSystemTime('2026-11-03T12:00:00Z');
  const { client, command } = clientOf();
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  fireEvent.click(chip('Fim do 1º trimestre'));
  fireEvent.pointerDown(day('14/05'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await screen.findByText(/Estas datas mudam no Portal/u);
  expect(within(screen.getByRole('alertdialog')).getByText('Fim do 1º trimestre')).toBeTruthy();
  expect(command).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Salvar mesmo assim' }));
  await waitFor(() => expect(command).toHaveBeenCalledTimes(1));
  expect(command.mock.calls[0]![0]).toMatchObject({
    value: { calendar: { t1EndsAt: '2026-05-15T03:00:00Z' } },
  });
});

it('lists two days of a break apart when a class day lies between them', async () => {
  const { client, query } = clientOf();
  query.mockImplementation(async (input: { operation: string }) =>
    input.operation === 'settings'
      ? { state: 'settings', settings: { version: 7, value: { calendar } } }
      : {
          state: 'school-calendar',
          calendar: {
            academicYear: 2026,
            version: 1,
            startsOn: null,
            days: [
              { date: '2026-07-24', kind: 'recesso' },
              { date: '2026-07-25', kind: 'sabado-letivo' },
              { date: '2026-07-27', kind: 'recesso' },
              { date: '2026-08-07', kind: 'recesso' },
              { date: '2026-08-10', kind: 'recesso' },
            ],
          },
        },
  );
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  const lines = screen.getByRole('region', { name: 'Feriados, recessos e eventos' });
  expect(
    within(lines)
      .getAllByRole('listitem')
      .map(({ textContent }) => textContent),
    // An unmarked weekend still joins them.
  ).toEqual(['24/07Recesso', '27/07Recesso', '07 a 10/08Recesso']);
});

it('takes only the enrollment in December of the year before', async () => {
  render(<CalendarV1 client={clientOf().client} canWrite />);
  await calendarReady();
  expect(screen.queryByRole('group', { name: 'Dezembro de 2025' })).toBeNull();
  fireEvent.click(chip('Fim do ano letivo'));
  expect(screen.queryByRole('group', { name: 'Dezembro de 2025' })).toBeNull();
  fireEvent.click(chip('Início das matrículas'));
  fireEvent.pointerDown(day('15/12/2025'));
  expect(chip('Início das matrículas').textContent).toContain('15/12/2025');
});

it('asks before clearing a main date still ahead: the Portal changes at once', async () => {
  vi.setSystemTime('2026-11-03T12:00:00Z');
  const { client, command } = clientOf();
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  fireEvent.click(chip('Fim do ano letivo'));
  fireEvent.click(screen.getByRole('button', { name: 'Apagar Fim do ano letivo' }));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  expect(
    within(await screen.findByRole('alertdialog')).getByText('Fim do ano letivo'),
  ).toBeTruthy();
  expect(command).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Salvar mesmo assim' }));
  await waitFor(() => expect(command).toHaveBeenCalledTimes(1));
  expect(command.mock.calls[0]![0]).toMatchObject({
    value: { calendar: { yearEndsAt: null } },
    acknowledgeImmediateEffect: true,
  });
});

it('reads the calendar and the main dates at once', async () => {
  const { client, query } = clientOf();
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  query.mockImplementation(async (input: { operation: string }) => {
    await held;
    return input.operation === 'settings'
      ? { state: 'settings', settings: { version: 7, value: { calendar } } }
      : {
          state: 'school-calendar',
          calendar: calendar2026,
        };
  });
  render(<CalendarV1 client={client} canWrite />);
  await waitFor(() => expect(query).toHaveBeenCalledTimes(2));
  release();
  await calendarReady();
});

it('keeps an unsaved calendar from being left without asking', async () => {
  const { client } = clientOf();
  render(<CalendarV1 client={client} canWrite />);
  await calendarReady();
  expect(allowDraftNavigationV1()).toBe(true);
  fireEvent.pointerDown(day('14/12'));
  expect(allowDraftNavigationV1()).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Desfazer alterações' }));
  expect(allowDraftNavigationV1()).toBe(true);
});

it('opens a year just created unmarked, with its own main dates, and saves both', async () => {
  vi.setSystemTime('2026-12-22T12:00:00Z');
  const { client, query, command } = clientOf();
  const pending = Object.fromEntries(
    Object.entries(calendar).map(([key, value]) => [key, key.endsWith('At') ? null : value]),
  );
  query.mockImplementation(async (input) =>
    input.operation === 'settings'
      ? { state: 'settings', settings: { version: 1, value: { calendar: pending } } }
      : { state: 'school-calendar', calendar: null },
  );
  render(<CalendarV1 client={client} canWrite year={2027} />);
  await calendarReady(2027);
  expect(query.mock.calls.map(([input]) => input.scope.academicYear)).toEqual([2027, 2027]);
  expect(screen.getAllByText('Pendente')).toHaveLength(9);
  expect(screen.getByText('Faltam 200 para 200.')).toBeTruthy();
  // 29/02 only exists in a leap year.
  expect(screen.queryByRole('button', { name: /^29\/02/u })).toBeNull();
  // Nothing on screen is an edit yet: leaving needs no confirmation.
  expect(allowDraftNavigationV1()).toBe(true);
  fireEvent.pointerDown(day('22/02'));
  fireEvent.click(chip('Início das matrículas'));
  fireEvent.pointerDown(day('15/12/2026'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await confirmImmediate();
  await waitFor(() => expect(command).toHaveBeenCalledTimes(2));
  expect(command.mock.calls.map(([input]) => input)).toMatchObject([
    {
      operation: 'school-calendar-set',
      academicYear: 2027,
      expectedVersion: 0,
      days: [{ date: '2027-02-22', kind: 'letivo' }],
    },
    {
      operation: 'settings-set',
      scope: { kind: 'school', academicYear: 2027 },
      value: { calendar: { enrollmentStartsAt: '2026-12-15T03:00:00Z' } },
    },
  ]);
});

it('asks before the first school day is set, and says what it does', async () => {
  vi.setSystemTime('2026-12-22T12:00:00Z');
  const { client, query, command } = clientOf();
  const answer = query.getMockImplementation()!;
  // 199 school days from Monday, 01/02/2027: the 200th is missing.
  const days = Array.from({ length: 330 }, (_, index) => new Date(Date.UTC(2027, 1, 1 + index)))
    .filter((date) => date.getUTCDay() >= 1 && date.getUTCDay() <= 5)
    .slice(0, 199)
    .map((date) => ({ date: date.toISOString().slice(0, 10), kind: 'letivo' as const }));
  query.mockImplementation(async (input) =>
    input.operation === 'school-calendar' && input.scope.academicYear === 2027
      ? {
          state: 'school-calendar',
          calendar: { academicYear: 2027, version: 1, days, startsOn: null },
        }
      : answer(input),
  );
  render(<CalendarV1 client={client} canWrite year={2027} />);
  await screen.findByText('Falta 1 para 200.');
  fireEvent.click(screen.getByRole('radio', { name: /^Dia letivo/u }));
  fireEvent.pointerDown(day('29/01'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await screen.findByText('As aulas de 2027 começam em 29/01/2027.');
  expect(screen.getByText('O Centro e o Portal do Aluno passam para 2027 nesse dia.')).toBeTruthy();
  expect(command).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar e salvar' }));
  await waitFor(() => expect(command).toHaveBeenCalledTimes(1));
  expect(command.mock.calls[0]![0]).toMatchObject({
    operation: 'school-calendar-set',
    academicYear: 2027,
    confirmStartsOn: '2027-01-29',
  });
});

it('says that the Centro and the Portal go back when a year already begun is put off', async () => {
  vi.setSystemTime('2027-02-01T12:00:00Z');
  const { client, query } = clientOf();
  const answer = query.getMockImplementation()!;
  // 200 school days from today, Monday, 01/02/2027.
  const days = Array.from({ length: 330 }, (_, index) => new Date(Date.UTC(2027, 1, 1 + index)))
    .filter((date) => date.getUTCDay() >= 1 && date.getUTCDay() <= 5)
    .slice(0, 200)
    .map((date) => ({ date: date.toISOString().slice(0, 10), kind: 'letivo' as const }));
  query.mockImplementation(async (input) =>
    input.operation === 'school-calendar' && input.scope.academicYear === 2027
      ? {
          state: 'school-calendar',
          calendar: { academicYear: 2027, version: 1, days, startsOn: '2027-02-01' },
        }
      : answer(input),
  );
  render(<CalendarV1 client={client} canWrite year={2027} />);
  await calendarReady(2027);
  // The first day goes to the end.
  fireEvent.pointerDown(day('01/02'));
  fireEvent.click(screen.getByRole('radio', { name: /^Dia letivo/u }));
  fireEvent.pointerDown(day('08/11'));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }));
  await screen.findByText('As aulas de 2027 começam em 02/02/2027.');
  expect(screen.getByText('Até lá, o Centro e o Portal do Aluno voltam para 2026.')).toBeTruthy();
});

it('keeps the first school day once the classes began, unless the 200 days are marked', async () => {
  vi.setSystemTime('2026-11-03T12:00:00Z');
  render(<CalendarV1 client={clientOf().client} canWrite />);
  await calendarReady();
  const save = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Salvar calendário' });
  fireEvent.pointerDown(day('14/12'));
  expect(save().disabled).toBe(false);
  fireEvent.pointerDown(day('23/02'));
  expect(screen.getByText(/As aulas já começaram/u)).toBeTruthy();
  expect(save().disabled).toBe(true);
});

it('undoes back to the unmarked calendar when nothing was saved yet', async () => {
  const { client, query } = clientOf();
  const answer = query.getMockImplementation()!;
  query.mockImplementation(async (input) =>
    input.operation === 'school-calendar'
      ? { state: 'school-calendar', calendar: null }
      : answer(input),
  );
  render(<CalendarV1 client={client} canWrite />);
  await screen.findByText('Faltam 200 para 200.');
  fireEvent.pointerDown(day('14/12'));
  await screen.findByText('Faltam 199 para 200.');
  expect(allowDraftNavigationV1()).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Desfazer alterações' }));
  expect(screen.getByText('Faltam 200 para 200.')).toBeTruthy();
  expect(allowDraftNavigationV1()).toBe(true);
});
