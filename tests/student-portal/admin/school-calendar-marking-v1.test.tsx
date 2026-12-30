// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SchoolCalendarEditorV1 } from '../../../src/features/student-portal-admin/settings/school-calendar-editor-v1';
import type { PortalAdminClientV1 } from '../../../src/features/student-portal-admin/shared/admin-client-v1';

/* Marking the days of the school calendar with the mouse, a finger and the keyboard. */
const calendar = {
  timezone: 'America/Sao_Paulo',
  finalDisclosureAt: null,
  accessStartsAt: null,
  disclosure: { mode: 'single', at: null, periods: ['T1'] },
};
const clientOf = () =>
  ({
    query: vi.fn(async ({ operation }: { operation: string }) =>
      operation === 'settings'
        ? { state: 'settings', settings: { version: 1, value: { calendar } } }
        : {
            state: 'school-calendar',
            calendar: {
              academicYear: 2026,
              version: 1,
              startsOn: null,
              days: [
                { date: '2026-06-24', kind: 'feriado', note: 'São João' },
                { date: '2026-07-20', kind: 'recesso' },
              ],
            },
          },
    ),
    command: vi.fn(),
  }) as unknown as PortalAdminClientV1;

const day = (label: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name: new RegExp(`^${label}:`, 'u') });
const markOf = (label: string) => day(label).getAttribute('aria-label')!.split(': ')[1];
const brush = (name: string) =>
  fireEvent.click(screen.getByRole('radio', { name: new RegExp(`^${name}`, 'u') }));
const lift = () => fireEvent(window, new Event('pointerup'));
const edit = async () => {
  render(<SchoolCalendarEditorV1 client={clientOf()} canWrite year={2026} />);
  await waitFor(() => expect(day('10/03').disabled).toBe(false));
};

// jsdom has no pointer capture, which a touch on a day releases.
Element.prototype.releasePointerCapture ??= () => undefined;

afterEach(cleanup);

it('marks only with the main button of the mouse', async () => {
  await edit();
  fireEvent.pointerDown(day('10/03'), { button: 2 });
  fireEvent.pointerEnter(day('11/03'));
  expect([markOf('10/03'), markOf('11/03')]).toEqual(['sem marcação', 'sem marcação']);
});

it('marks the days of the week that a quick drag jumped over', async () => {
  await edit();
  fireEvent.pointerDown(day('16/03'));
  fireEvent.pointerEnter(day('20/03'));
  // Down to the week below, the days between them were never under the mouse.
  fireEvent.pointerEnter(day('26/03'));
  lift();
  expect(['16/03', '17/03', '18/03', '19/03', '20/03', '26/03'].map(markOf)).toEqual(
    Array(6).fill('Feriado'),
  );
  expect([markOf('21/03'), markOf('25/03')]).toEqual(['sem marcação', 'sem marcação']);
});

it('stops when the mouse was released where the page could not see it', async () => {
  await edit();
  fireEvent.pointerDown(day('10/03'), { pointerType: 'mouse', buttons: 1 });
  fireEvent.pointerEnter(day('11/03'), { pointerType: 'mouse', buttons: 0 });
  expect([markOf('10/03'), markOf('11/03')]).toEqual(['Feriado', 'sem marcação']);
});

it('marks nothing when a finger scrolls the page, one day on a tap and several sideways', async () => {
  await edit();
  const finger = { pointerType: 'touch', pointerId: 7 };
  fireEvent.pointerDown(day('10/03'), finger);
  fireEvent(window, new Event('pointercancel'));
  expect(markOf('10/03')).toBe('sem marcação');
  fireEvent.pointerDown(day('10/03'), finger);
  lift();
  expect(markOf('10/03')).toBe('Feriado');
  fireEvent.pointerDown(day('17/03'), finger);
  fireEvent.pointerEnter(day('18/03'), finger);
  expect([markOf('17/03'), markOf('18/03')]).toEqual(['Feriado', 'Feriado']);
  lift();
});

it('is one stop of Tab: the keys go from day to day and mark them', async () => {
  await edit();
  const year = document.querySelectorAll<HTMLButtonElement>('.pa-school-day');
  expect([...year].filter(({ tabIndex }) => tabIndex === 0)).toHaveLength(1);
  day('30/03').focus();
  const press = (key: string) => {
    fireEvent.keyDown(document.activeElement!, { key });
    return document.activeElement!.getAttribute('aria-label')!.split(':')[0];
  };
  expect(['ArrowRight', 'ArrowRight', 'ArrowDown', 'End', 'PageUp', 'Home'].map(press)).toEqual([
    '31/03',
    '01/04',
    '08/04',
    '30/04',
    '30/03',
    '01/03',
  ]);
  press('Enter');
  expect(markOf('01/03')).toBe('Feriado');
  expect(day('01/03').tabIndex).toBe(0);
});

it('stays within reach of Tab after the enrollment is marked in the December before', async () => {
  await edit();
  const stops = () =>
    [...document.querySelectorAll<HTMLButtonElement>('.pa-school-day')]
      .filter(({ tabIndex }) => tabIndex === 0)
      .map(({ dataset }) => dataset.date);
  const [own] = stops();
  fireEvent.click(screen.getByRole('button', { name: /^Início das matrículas/u }));
  // The December that just showed up has a stop of its own.
  expect(stops()).toEqual([own, '2025-12-01']);
  const before = day('15/12/2025');
  before.focus();
  fireEvent.keyDown(before, { key: 'Enter' });
  expect(before.isConnected).toBe(false);
  expect(stops()).toEqual([own]);
});

it('takes the brush instead of the main date about to be marked', async () => {
  await edit();
  fireEvent.click(screen.getByRole('button', { name: /^Fim do ano letivo/u }));
  brush('Recesso');
  fireEvent.pointerDown(day('10/03'));
  lift();
  expect(markOf('10/03')).toBe('Recesso');
  expect(screen.queryByText(/^Clique no dia de/u)).toBeNull();
});

it('goes to the main date after the one marked, never back to one left behind', async () => {
  await edit();
  fireEvent.click(screen.getByRole('button', { name: /^Início do ano letivo/u }));
  fireEvent.pointerDown(day('10/03'));
  lift();
  expect(screen.getByText('Clique no dia de: Fim do 1º trimestre.')).toBeTruthy();
  // The last one of the year: nothing is asked, though the enrollment is still pending.
  fireEvent.click(screen.getByRole('button', { name: /^Fim do ano letivo/u }));
  fireEvent.pointerDown(day('10/12'));
  lift();
  expect(screen.queryByText(/^Clique no dia de/u)).toBeNull();
  expect(screen.getByRole('button', { name: 'Início das matrículas: Pendente' })).toBeTruthy();
});

it('undoes the marks and what the last click answered', async () => {
  await edit();
  fireEvent.pointerDown(day('10/03'));
  lift();
  brush('Sábado letivo');
  fireEvent.pointerDown(day('11/03'));
  lift();
  expect(screen.getByText('Sábado letivo só pode ser num sábado.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Desfazer alterações' }));
  expect(markOf('10/03')).toBe('sem marcação');
  expect(screen.queryByText('Sábado letivo só pode ser num sábado.')).toBeNull();
});

it('reading, a kind lights up its days, lists only them and marks nothing', async () => {
  render(<SchoolCalendarEditorV1 client={clientOf()} canWrite={false} year={2026} />);
  await waitFor(() => expect(markOf('24/06')).toBe('Feriado — São João'));
  const lines = () => screen.getAllByRole('listitem').map(({ textContent }) => textContent);
  expect(lines()).toEqual(['24/06São João(Feriado)', '20/07Recesso']);
  brush('Recesso');
  expect(within(screen.getByRole('region', { name: 'Recesso' })).getByText('20/07')).toBeTruthy();
  expect(lines()).toEqual(['20/07Recesso']);
  expect(day('10/03').disabled).toBe(true);
  brush('Todos');
  expect(lines()).toHaveLength(2);
});
