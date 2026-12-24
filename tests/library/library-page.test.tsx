// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Overview, Reader } from '../../shared/library/library';
import { LendBox } from '../../src/features/library/circulation';
import { LibraryPage } from '../../src/features/library/library-page';
import { LibraryContext, type LibraryContextValue } from '../../src/features/library/ui';
import {
  bookRow,
  LibrarySchool,
  line,
  noted,
  NOTHING,
  press,
  question,
  said,
  student,
} from './library-school';

vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', async (original) => ({
  ...(await original<object>()),
  LinkedStudentPhotoAvatarV1: () => null,
}));

const ana = student(1, 'ANA LIMA', '8º ANO A');
const caio = student(3, 'CAIO DIAS', '7º ANO A de 2026', { withoutClassIn: 2027 });
const fabi = student(6, 'FABI COSTA', '7º ANO A', { left: true });
const gil = student(7, 'GIL PAZ', null, { withoutClassIn: 2027 });

let school: LibrarySchool;
beforeEach(() => {
  school = new LibrarySchool();
  school.people = [ana, caio, fabi, gil];
  school.book(bookRow(1, 'did', 'HISTÓRIA 7º ANO', { subject: 'HIS', grade: 7 }), ['HIS7-0002']);
  school.book(bookRow(3, 'lit', 'ROMANCE'), ['LIT-00001', 'LIT-00002', 'LIT-00003']);
  school.book(bookRow(4, 'lit', 'IRACEMA'), ['LIT-00042']);
  school.give('HIS7-0002', 3, 2);
  school.give('LIT-00003', 7, 3, '2099-01-20');
  school.forced.overview = [
    200,
    {
      ...NOTHING,
      lit: { ...NOTHING.lit, titles: 7, copies: 9, available: 5, out: 4, overdue: 1 },
      away: [
        { ...caio, books: ['LIT-00001 · ROMANCE'] },
        { ...fabi, books: ['LIT-00002 · ROMANCE'] },
      ],
    } satisfies Overview,
  ];
  school.open();
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
  vi.unstubAllGlobals();
});
const heading = (name: RegExp) => screen.findByRole('heading', { name });
const search = () => screen.findByRole('searchbox', { name: 'Buscar livro, código ou leitor' });
const find = async (text: string) => userEvent.type(await search(), text);
/** The page of a reader, found by the search. */
const openReader = async (name: string) => {
  render(<LibraryPage section="inicio" />);
  await find(name);
  await press(new RegExp('^' + name, 'iu'));
  await heading(new RegExp('^' + name, 'iu'));
};
const mark = async (code: string) =>
  userEvent.click(within((await line(code)) as HTMLElement).getByRole('checkbox'));
const setDate = async (label: string, value: string) =>
  fireEvent.change(await screen.findByLabelText(label), { target: { value } });

it('Início: em cada linha, se o leitor saiu da escola ou está sem turma', async () => {
  render(<LibraryPage section="inicio" />);
  expect((await line('CAIO DIAS')).textContent).toBe(
    'CAIO DIAS7º ANO A de 2026 · sem turma em 20271 livroLIT-00001 · ROMANCE',
  );
  expect((await line('FABI COSTA')).textContent).toContain('7º ANO A · saiu da escola');
});

it('Início: cada número abre a lista do que ele conta', async () => {
  render(<LibraryPage section="inicio" />);
  await press(/^Empréstimos atrasados/u);
  expect(window.location.hash).toBe('#/biblioteca?area=literario&so=atrasados');
});

it('a ficha do leitor diz o mesmo, embaixo do nome', async () => {
  render(<LibraryPage section="inicio" />);
  await userEvent.click(await line('CAIO DIAS'));
  await heading(/^CAIO DIAS$/u);
  const panel = await screen.findByRole('dialog');
  expect(panel.querySelector('.lib-panel__note')?.textContent).toBe(
    '7º ANO A de 2026sem turma em 2027',
  );
});

it('o livro com quem não tem turma nenhuma mostra o nome e as datas, sem um vazio', async () => {
  render(<LibraryPage section="inicio" />);
  await find('lit3{Enter}');
  expect((await line('GIL PAZ')).textContent).toBe('GIL PAZdesde 10/01/2027 · até 20/01/2099');
});

it('a busca diz a situação de quem não tem turma nenhuma, sem um vazio no lugar dela', async () => {
  render(<LibraryPage section="inicio" />);
  await find('gil');
  expect((await line('GIL PAZ')).textContent).toBe('GIL PAZsem turma em 2027');
});

it('o código digitado de qualquer jeito abre o livro com Enter', async () => {
  render(<LibraryPage section="inicio" />);
  await find('lit 42{Enter}');
  expect(await heading(/^LIT-00042$/u)).toBeTruthy();
});

it('a ficha do leitor e a do exemplar devolvem o empréstimo que mostram', async () => {
  await openReader('caio');
  await mark('HIS7-0002');
  await press('Devolver');
  await press('Confirmar devolução');
  await waitFor(() => expect(said()).toBe('Devolvido: 1 livro.'));
  await press('Fechar');
  await userEvent.clear(await search());
  await find('lit3{Enter}');
  await press('Devolver');
  await press('Confirmar devolução');
  await waitFor(() =>
    expect(school.sent('return')).toEqual([
      { loanIds: [2], condition: null },
      { loanIds: [3], condition: 'bom' },
    ]),
  );
});

it('"Perdido" só marca o livro que continua com o leitor da tela', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  await openReader('ana');
  await mark('LIT-00001');
  // Meanwhile it was given to someone else.
  school.give('LIT-00001', 3, 6, '2099-01-01');
  await press('Perdido');
  await press('Confirmar');
  await waitFor(() => expect(said()).toBe('Nada mudou: não estão mais com o leitor.'));
  expect(school.sent('copies/status')).toEqual([
    { copyIds: [school.copy('LIT-00001').id], status: 'perdido', loanIds: [5] },
  ]);
  expect(school.copy('LIT-00001').status).toBe('emprestado');
});

it('renova os marcados num pedido só, e diz quantos eram', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  school.give('LIT-00002', 1, 6, '2099-01-01');
  await openReader('ana');
  await mark('LIT-00001');
  await mark('LIT-00002');
  await press('Renovar');
  await setDate('Novo prazo', '2099-03-03');
  // The first "Renovar" gave its place to the form.
  await press('Renovar');
  await waitFor(() => expect(said()).toBe('Renovado até 03/03/2099: 2 livros.'));
  expect(school.sent('loans/renew')).toEqual([{ loanIds: [5, 6], dueOn: '2099-03-03' }]);
  expect(screen.getAllByText('03/03/2099')).toHaveLength(2);
  // One comes back at another desk before the next renewal: it is not counted.
  await mark('LIT-00001');
  await mark('LIT-00002');
  await press('Renovar');
  await setDate('Novo prazo', '2099-04-04');
  Object.assign(school.copy('LIT-00002'), { holder: null, status: 'disponivel' });
  await press('Renovar');
  await waitFor(() => expect(said()).toBe('Renovado até 04/04/2099: 1 livro.'));
});

it('desmarcar os livros fecha o prazo novo', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  await openReader('ana');
  await mark('LIT-00001');
  await press('Renovar');
  expect(await screen.findByLabelText('Novo prazo')).toBeTruthy();
  await mark('LIT-00001');
  expect(screen.queryByLabelText('Novo prazo')).toBeNull();
  await mark('LIT-00001');
  expect(screen.queryByLabelText('Novo prazo')).toBeNull();
});

it('a recusa porque outra pessoa já mexeu relê o livro', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  await press('Renovar');
  Object.assign(school.copy('LIT-00001'), { holder: null, status: 'disponivel' });
  await setDate('Novo prazo', '2099-03-03');
  await press('Renovar');
  expect(await screen.findByText('Este empréstimo já foi encerrado.')).toBeTruthy();
  await waitFor(() => expect(screen.queryByText('ANA LIMA')).toBeNull());
  expect(screen.getByText('Emprestar')).toBeTruthy();
});

it('o empréstimo lançado por engano pergunta a quem o livro volta', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  school.forced['DELETE loans/5'] = [
    409,
    { message: 'Este livro estava com outra pessoa.', previous: { loanId: 4, name: 'CAIO DIAS' } },
  ];
  school.forced['DELETE loans/5?previous=4'] = [200, { reopened: true }];
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  await press('Lançado por engano');
  await press('Excluir');
  expect((await screen.findByText(/^Antes, este livro/u)).textContent).toContain('CAIO DIAS');
  await press('Volta para essa pessoa');
  await waitFor(() => expect(school.requests()).toContain('DELETE loans/5?previous=4'));
});

it('livros juntados para um leitor vão num pedido só; o que não é código diz isso', async () => {
  await openReader('ana');
  await press('Ler códigos');
  const typed = await screen.findByRole('textbox', { name: 'Digitar código' });
  await userEvent.type(typed, 'dom casmurro{Enter}');
  expect(await screen.findByText('Código inválido. Ex.: lit42 ou mat742')).toBeTruthy();
  await userEvent.clear(typed);
  await userEvent.type(typed, 'lit 42{Enter}');
  expect(await screen.findByText('LIT-00042 · IRACEMA')).toBeTruthy();
  await userEvent.type(typed, 'lit1{Enter}');
  await waitFor(() => expect(noted()).toBe('LIT-00001 · ROMANCE'));
  await press('Fechar câmera');
  await setDate('Devolver até', '2099-02-02');
  await press('Emprestar');
  await waitFor(() => expect(said()).toBe('Emprestado: 2 livros.'));
  expect(school.sent('lend')).toEqual([
    {
      person: ana.person,
      codes: ['LIT-00042', 'LIT-00001'],
      dueOn: '2099-02-02',
      condition: null,
      confirmed: [],
    },
  ]);
});

it('trocar o livro de mão pergunta com o nome de quem está com ele', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  await openReader('gil');
  await press('Ler códigos');
  await userEvent.type(
    await screen.findByRole('textbox', { name: 'Digitar código' }),
    'lit1{Enter}',
  );
  await waitFor(() => expect(noted()).toBe('LIT-00001 · ROMANCE'));
  await press('Fechar câmera');
  await setDate('Devolver até', '2099-02-02');
  await press('Emprestar');
  await waitFor(() => expect(question()).toContain('ANA LIMA'));
  await press('Sim, trocar');
  await waitFor(() => expect(school.holderOf('LIT-00001')).toBe('GIL PAZ'));
  expect(school.sent('lend').at(-1)).toMatchObject({ confirmed: ['holder:5'] });
});

it('a foto do estado não apaga o leitor e a data já escolhidos', async () => {
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  await userEvent.type(await screen.findByRole('searchbox', { name: 'Nome do leitor' }), 'ana');
  await press(/^ANA LIMA/u);
  await setDate('Devolver até', '2099-03-03');
  const inputs = [...document.querySelectorAll<HTMLInputElement>('input[type=file]')];
  await userEvent.upload(inputs.at(-1)!, new File(['x'], 'x.jpg', { type: 'image/jpeg' }), {
    applyAccept: false,
  });
  await waitFor(() => expect(said()).toBe('Foto guardada.'));
  await waitFor(() =>
    expect(school.sent(`copies/LIT-00001`).length, 'read again').toBeGreaterThan(1),
  );
  expect(screen.getByLabelText<HTMLInputElement>('Devolver até').value).toBe('2099-03-03');
});

it('a busca de leitor diz quando não achou e quando falhou', async () => {
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  const box = await screen.findByRole('searchbox', { name: 'Nome do leitor' });
  await userEvent.type(box, 'zzz');
  expect(await screen.findByText('Ninguém com esse nome.')).toBeTruthy();
  school.forced['people?q=ana'] = [0, {}];
  await userEvent.clear(box);
  await userEvent.type(box, 'ana');
  expect(await screen.findByText('Sem conexão. Confira a internet e tente de novo.')).toBeTruthy();
});

it('o que está na tela continua quando a releitura falha', async () => {
  render(<LibraryPage section="inicio" />);
  await screen.findByText('CAIO DIAS');
  school.forced.overview = [0, {}];
  school.forced.lists = [0, {}];
  await act(async () => void window.dispatchEvent(new Event('focus')));
  expect((await screen.findAllByText(/^Sem conexão/u)).length).toBeGreaterThan(0);
  expect(screen.getByText('CAIO DIAS')).toBeTruthy();
});

it('as fichas abertas uma sobre a outra voltam uma de cada vez, como estavam', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  await openReader('ana');
  // One panel: nothing to go back to.
  expect(screen.queryByRole('button', { name: 'Voltar' })).toBeNull();
  await userEvent.click(await screen.findByText('LIT-00001'));
  await heading(/^LIT-00001$/u);
  await press('Voltar');
  await waitFor(() => expect(screen.queryByRole('heading', { name: 'LIT-00001' })).toBeNull());
  // The reader's page stayed under it: nothing is read again.
  expect(screen.getByRole('heading', { name: 'ANA LIMA' })).toBeTruthy();
  expect(school.sent(`people/student/${ana.person.id}`)).toHaveLength(1);
});

const context: LibraryContextValue = {
  version: 0,
  changed: () => undefined,
  openCopy: () => undefined,
  openTitle: () => undefined,
  openReader: () => undefined,
  back: null,
  lists: { places: [], subjects: [], grades: [] },
  listsChanged: () => undefined,
};
const lendBox = (person?: Reader) =>
  render(
    <LibraryContext.Provider value={context}>
      <LendBox
        codes={['HIS7-0002']}
        literary={false}
        stateless={false}
        person={person}
        onDone={() => undefined}
      />
    </LibraryContext.Provider>,
  );

it.each([
  [ana, null],
  [fabi, 'Este leitor saiu da escola.'],
  [caio, 'Este leitor está sem turma em 2027.'],
  [gil, 'Este leitor está sem turma em 2027.'],
])('o empréstimo avisa e continua permitido: $name', async (person, warning) => {
  lendBox(person);
  expect(screen.queryByText(/^Este leitor/u)?.textContent ?? null).toBe(warning);
  await press('Entregar');
  await waitFor(() =>
    expect(school.sent('lend')[0]).toEqual({
      person: person.person,
      codes: ['HIS7-0002'],
      dueOn: null,
      condition: null,
      confirmed: [],
    }),
  );
});

it('pela turma: só as do ano, e o aluno de quem já saiu avisa', async () => {
  const row = {
    code: '8A',
    grade: 8,
    year: 2027,
    returnOnly: false,
    expected: 0,
    missing: 0,
    open: 0,
  };
  school.classes = [
    { row: { ...row, id: 6, name: '8º ANO A' }, kit: [], students: [1, 6] },
    {
      row: { ...row, id: 2, code: '7A', name: '7º ANO A de 2026', year: 2026, returnOnly: true },
      kit: [],
      students: [3],
    },
  ];
  const user = userEvent.setup();
  lendBox();
  await user.click(await screen.findByRole('button', { name: /Ou pela turma$/u }));
  const names = (await screen.findAllByRole('option')).map((option) => option.textContent);
  expect(names).toEqual(['8º ANO A']);
  await user.click(screen.getByRole('option', { name: '8º ANO A' }));
  await user.click(await screen.findByRole('button', { name: /^FABI COSTA/u }));
  expect(screen.getByText('Este leitor saiu da escola.')).toBeTruthy();
});
