// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  ScheduleEditorV1,
  useScheduleRowsV1,
} from '../../../src/features/student-portal-admin/settings/schedule-editor-v1';

/* The agenda editor of Acesso and Notas: each line opens or closes at a date and time. */
type RowsV1 = ReturnType<typeof useScheduleRowsV1>['rows'];
const labels = {
  open: 'Mostrar',
  close: 'Ocultar',
  noEffect: 'Sem efeito: a ação seguinte é igual.',
};
function Agenda({ from = [], canWrite = true }: Readonly<{ from?: RowsV1; canWrite?: boolean }>) {
  const [rows, onRowsChange] = useState(from);
  return (
    <ScheduleEditorV1
      {...{ rows, onRowsChange, labels, canWrite }}
      openNow
      disabled={false}
      error={null}
      empty="Nenhum agendamento."
    />
  );
}
/** What each line does, from the first to the last. */
const actions = () =>
  screen.getAllByRole('radio', { checked: true }).map(({ textContent }) => textContent);
const add = () => fireEvent.click(screen.getByRole('button', { name: 'Novo agendamento' }));

afterEach(cleanup);

it('proposes the opposite of the state now, then of the last line', () => {
  render(<Agenda />);
  expect(screen.getByText('Nenhum agendamento.')).toBeTruthy();
  add();
  add();
  expect(actions()).toEqual(['Ocultar', 'Mostrar']);
  expect(screen.queryByText('Nenhum agendamento.')).toBeNull();
});

it('changes what a line does and never leaves it without an action', () => {
  render(<Agenda />);
  add();
  add();
  const second = within(screen.getByRole('radiogroup', { name: 'Ação 2' }));
  fireEvent.click(second.getByRole('radio', { name: 'Ocultar' }));
  expect(actions()).toEqual(['Ocultar', 'Ocultar']);
  fireEvent.click(second.getByRole('radio', { name: 'Ocultar' }));
  expect(actions()).toEqual(['Ocultar', 'Ocultar']);
  fireEvent.click(screen.getByRole('button', { name: 'Remover agendamento 1' }));
  expect(actions()).toEqual(['Ocultar']);
});

it('says which line changes nothing, and only reads for who cannot change it', () => {
  const from: RowsV1 = [
    { id: -1, at: '2026-12-29T18:00:00', action: 'open' },
    { id: -2, at: '2026-12-28T10:00:00', action: 'open' },
  ];
  render(<Agenda from={from} canWrite={false} />);
  const [later, sooner] = screen.getAllByRole('listitem');
  expect(within(sooner!).getByText(labels.noEffect)).toBeTruthy();
  expect(within(later!).queryByText(labels.noEffect)).toBeNull();
  expect(screen.queryByRole('button', { name: /^(Novo|Remover) agendamento/u })).toBeNull();
  expect(screen.getAllByRole<HTMLButtonElement>('radio').every(({ disabled }) => disabled)).toBe(
    true,
  );
});
