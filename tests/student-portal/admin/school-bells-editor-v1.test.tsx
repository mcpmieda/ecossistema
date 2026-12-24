// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SchoolBellsEditorV1 } from '../../../src/features/student-portal-admin/settings/school-bells-editor-v1';
import type { PortalAdminClientV1 } from '../../../src/features/student-portal-admin/shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../../src/features/student-portal/shared/transport-v1';
import { officialBells2026V1 } from '../../../shared/student-portal-contracts/school-bells-v1';

/*
 * Horário das aulas (owner decision 23/10/2026): a parada only before or after the lessons, so the
 * add buttons keep a day valid on the official sheets.
 */
const clientOf = () =>
  ({
    query: vi.fn(async () => ({ state: 'school-bells', bells: null })),
    command: vi.fn(),
  }) as unknown as PortalAdminClientV1;
const edit = async (client = clientOf()) => {
  render(<SchoolBellsEditorV1 client={client} canWrite year={2026} />);
  const editor = screen.getByRole('region', { name: 'Horário de cada aula' });
  await waitFor(() => expect(editor.getAttribute('aria-busy')).toBe('false'));
};
const dayCard = (label: string) => screen.getByRole('group', { name: label });
/** The hour of a time, by its name on screen: "Segunda, 2ª aula: início". */
const hour = (time: string) => screen.getByRole('spinbutton', { name: `hora, ${time}` });
const focus = (element: HTMLElement) => act(() => element.focus());

afterEach(cleanup);

it('adds a second parada after the lessons when the day already starts with one', async () => {
  await edit();
  const monday = dayCard('Segunda');
  fireEvent.click(within(monday).getByRole('button', { name: 'Parada' }));
  expect(within(monday).getAllByRole('button', { name: /^Remover Parada/u })).toHaveLength(2);
  expect(screen.queryByText(/Confira os horários/u)).toBeNull();
});

it('adds a lesson before the parada that closes the day', async () => {
  await edit();
  fireEvent.click(screen.getByText('Vespertino'));
  const friday = dayCard('Sexta');
  fireEvent.click(within(friday).getByRole('button', { name: 'Aula' }));
  expect(within(friday).getByText('6 aulas')).toBeTruthy();
  expect(screen.queryByText(/Confira os horários/u)).toBeNull();
});

it('puts the day in order only once the focus leaves it', async () => {
  await edit();
  focus(hour('Segunda, 2ª aula: início'));
  // 07:55 becomes 05:55: the first of the day.
  for (let press = 0; press < 2; press++)
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
  focus(hour('Segunda, 2ª aula: fim'));
  expect(hour('Segunda, 2ª aula: início').textContent).toBe('05');
  focus(hour('Terça, 1ª aula: início'));
  expect(hour('Segunda, 1ª aula: início').textContent).toBe('05');
});

it('shows again the time to be saved when one is left half typed', async () => {
  await edit();
  focus(hour('Segunda, 2ª aula: início'));
  fireEvent.keyDown(document.activeElement!, { key: 'Backspace' });
  expect(hour('Segunda, 2ª aula: início').textContent).not.toBe('07');
  focus(hour('Segunda, 2ª aula: fim'));
  expect(hour('Segunda, 2ª aula: início').textContent).toBe('07');
});

it('undoes the changes when nothing was saved yet', async () => {
  await edit();
  const monday = dayCard('Segunda');
  fireEvent.click(within(monday).getByRole('button', { name: 'Remover 1ª aula de segunda' }));
  expect(within(monday).getByText('4 aulas')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Desfazer alterações' }));
  expect(within(monday).getByText('5 aulas')).toBeTruthy();
});

it('names the day that keeps the bells from being saved, also in the other shift', async () => {
  await edit();
  const save = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Salvar horários' });
  expect(save().disabled).toBe(false);
  focus(hour('Segunda, 1ª aula: fim'));
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
  fireEvent.click(screen.getByText('Vespertino'));
  expect(screen.getByText(/^Confira os horários de segunda \(Matutino\)/u)).toBeTruthy();
  expect(save().disabled).toBe(true);
});

it('reads again the bells that another person saved first, and saves over them', async () => {
  const query = vi.fn(async () => ({ state: 'school-bells', bells: null as unknown }));
  const command = vi.fn(async (_input: unknown) => ({ state: 'committed', version: 3 }));
  command.mockRejectedValueOnce(new PortalClientErrorV1('conflict'));
  await edit({ query, command } as unknown as PortalAdminClientV1);
  const monday = dayCard('Segunda');
  fireEvent.click(within(monday).getByRole('button', { name: 'Remover 1ª aula de segunda' }));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar horários' }));
  await screen.findByText(/Outra pessoa alterou os horários/u);
  query.mockResolvedValue({
    state: 'school-bells',
    bells: { version: 2, bells: officialBells2026V1() },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Recarregar' }));
  await waitFor(() => expect(within(monday).getByText('5 aulas')).toBeTruthy());
  expect(screen.queryByText(/Outra pessoa alterou/u)).toBeNull();
  fireEvent.click(within(monday).getByRole('button', { name: 'Remover 1ª aula de segunda' }));
  fireEvent.click(screen.getByRole('button', { name: 'Salvar horários' }));
  await waitFor(() => expect(command).toHaveBeenCalledTimes(2));
  expect(command.mock.calls[1]![0]).toMatchObject({ expectedVersion: 2 });
});
