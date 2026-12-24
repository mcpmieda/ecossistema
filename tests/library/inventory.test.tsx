// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { InventoryRow, Status } from '../../shared/library/library';
import { LibraryPage } from '../../src/features/library/library-page';
import { choose, LibrarySchool, noted, press, question, said } from './library-school';

vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', async (original) => ({
  ...(await original<object>()),
  LinkedStudentPhotoAvatarV1: () => null,
}));

let school: LibrarySchool;
const item = (id: number, status: Status = 'disponivel', out = false): InventoryRow => ({
  id,
  code: `LIT-0000${id}`,
  title: `LIVRO ${id}`,
  status,
  condition: 'bom',
  out,
});
/** 1 and 2 on the shelf, 3 with a reader, 4 lost with one, 5 had disappeared. */
const all = [
  item(1),
  item(2),
  item(3, 'emprestado', true),
  item(4, 'perdido', true),
  item(5, 'sumiu'),
];
beforeEach(() => {
  school = new LibrarySchool();
  school.forced.inventory = [200, all];
  school.forced['POST inventory'] = [200, { ok: true }];
  school.open();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});
const book = (id: number) => screen.getByRole('checkbox', { name: `Achei LIT-0000${id}` });
const done = () => document.querySelector('.lib-progress p')?.textContent;
const open = async () => {
  render(<LibraryPage section="inventario" />);
  await waitFor(() => expect(done()).toBeTruthy());
};
const state = (id: number) =>
  within(screen.getByRole('radiogroup', { name: `Estado de LIT-0000${id}` }))
    .getAllByRole('radio')
    .find((option) => option.getAttribute('aria-checked') === 'true')?.textContent;

it('conta só o que pode estar na estante: nem o emprestado, nem o que já tinha sumido', async () => {
  await open();
  expect(done()).toBe('0 de 2 livros');
  expect(screen.queryByRole('checkbox', { name: 'Achei LIT-00003' })).toBeNull();
  await userEvent.click(book(1));
  expect(done()).toBe('1 de 2 livros');
  // The one that had disappeared turned up.
  await userEvent.click(book(5));
  expect(done()).toBe('2 de 3 livros');
});

it('enquanto os livros são lidos, os controles já estão no lugar, parados', async () => {
  let answer: (value?: unknown) => void = () => undefined;
  school.waits.inventory = new Promise((resolve) => (answer = resolve));
  render(<LibraryPage section="inventario" />);
  const off = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name }).disabled;
  await screen.findByRole('button', { name: 'Concluir' });
  expect(['Conferir com a câmera', 'Concluir', 'Recomeçar'].map(off)).toEqual([true, true, true]);
  answer();
  await waitFor(() => expect(done()).toBe('0 de 2 livros'));
  expect(['Conferir com a câmera', 'Concluir'].map(off)).toEqual([false, false]);
  // Nothing was checked yet: there is nothing to start over.
  expect(off('Recomeçar')).toBe(true);
  await userEvent.click(book(1));
  expect(off('Recomeçar')).toBe(false);
});

it('com uma conferência já começada, "Recomeçar" também espera os livros', async () => {
  const saved = { 1: { found: true, condition: null } };
  localStorage.setItem('library-inventory:all', JSON.stringify(saved));
  let answer: (value?: unknown) => void = () => undefined;
  school.waits.inventory = new Promise((resolve) => (answer = resolve));
  render(<LibraryPage section="inventario" />);
  const restart = await screen.findByRole<HTMLButtonElement>('button', { name: 'Recomeçar' });
  expect(restart.disabled).toBe(true);
  answer();
  await waitFor(() => expect(done()).toBe('1 de 2 livros'));
  expect(restart.disabled).toBe(false);
});

it('na hora de concluir, nada vem marcado como SUMIU', async () => {
  await open();
  await userEvent.click(book(1));
  await press('Concluir');
  expect(await screen.findByRole('heading', { name: 'Não achados' })).toBeTruthy();
  expect(screen.getByText('LIT-00002')).toBeTruthy();
  expect(screen.queryByText('LIT-00005')).toBeNull();
  await press('Salvar inventário');
  await waitFor(() => expect(said()).toBe('Inventário salvo: 1 achado.'));
  expect(question()).toBeNull();
  expect(school.sent('inventory').at(-2)).toEqual({
    found: [{ id: 1, condition: null }],
    missing: [],
  });
});

it('marcar como SUMIU diz quantos antes', async () => {
  await open();
  await userEvent.click(book(1));
  await press('Concluir');
  await press('Marcar todos');
  await press('Salvar inventário');
  await waitFor(() => expect(question()).toContain('Marcar 1 livro como SUMIU?'));
  await press('Marcar');
  await waitFor(() => expect(said()).toBe('Inventário salvo: 1 achado, 1 sumiu.'));
  expect(school.asked.find(({ method }) => method === 'POST')?.body).toEqual({
    found: [{ id: 1, condition: null }],
    missing: [2],
  });
});

it('o marcado que outra pessoa achou nesse meio tempo sai da conta', async () => {
  await open();
  await press('Concluir');
  await press('Marcar todos');
  school.forced.inventory = [200, [item(1), item(2, 'emprestado', true)]];
  await act(async () => void window.dispatchEvent(new Event('focus')));
  await waitFor(() => expect(screen.queryByText('LIT-00002')).toBeNull());
  expect(screen.getByText('1 marcado')).toBeTruthy();
  await press('Salvar inventário');
  await press('Marcar');
  await waitFor(() => expect(said()).toBe('Inventário salvo: 0 achados, 1 sumiu.'));
  expect(school.asked.find(({ method }) => method === 'POST')?.body).toEqual({
    found: [],
    missing: [1],
  });
});

it('"Marcar todos como": vale o último toque, e o escolhido na linha fica', async () => {
  await open();
  await userEvent.click(
    within(screen.getByRole('radiogroup', { name: 'Estado de LIT-00001' })).getByRole('radio', {
      name: 'RUIM',
    }),
  );
  await press('ÓTIMO');
  await press('REGULAR');
  expect([state(1), state(2)]).toEqual(['RUIM', 'REGULAR']);
  expect(done()).toBe('2 de 2 livros');
});

it('a câmera diz por que um livro não entra na conferência', async () => {
  await open();
  await press('Conferir com a câmera');
  const typed = await screen.findByRole('textbox', { name: 'Digitar código' });
  const said = {
    'lit2{Enter}': 'LIT-00002 · LIVRO 2',
    'lit3{Enter}': 'LIT-00003 está com um leitor: registre a devolução.',
    'lit4{Enter}': 'LIT-00004 está como PERDIDO: marque “Encontrado / reposto”.',
    'lit99{Enter}': 'LIT-00099 não é deste local.',
    'mat71{Enter}': 'MAT7-0001 é didático: o inventário é só dos literários.',
  };
  for (const [code, text] of Object.entries(said)) {
    await userEvent.type(typed, code);
    await waitFor(() => expect(noted()).toBe(text));
  }
  await press('Fechar câmera');
  expect(done()).toBe('1 de 2 livros');
});

it('a conferência continua de onde parou, e recomeçar diz quantos livros somem', async () => {
  await open();
  await userEvent.click(book(1));
  cleanup();
  await open();
  expect(done()).toBe('1 de 2 livros');
  await choose('Achados');
  await waitFor(() => expect(screen.queryByText('LIVRO 2')).toBeNull());
  await press('Recomeçar');
  await waitFor(() => expect(question()).toContain('1 livro achado até aqui.'));
  await press('Apagar');
  await waitFor(() => expect(done()).toBe('0 de 2 livros'));
});

it('o local vazio também se conclui: nenhum livro achado', async () => {
  await open();
  await press('Concluir');
  await screen.findByRole('heading', { name: 'Não achados' });
  await press('Marcar todos');
  await press('Salvar inventário');
  await waitFor(() => expect(question()).toContain('Marcar 2 livros como SUMIU?'));
});
