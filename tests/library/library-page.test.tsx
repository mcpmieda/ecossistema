// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Overview, Reader } from '../../shared/library/library';
import { LendBox } from '../../src/features/library/circulation';
import { LibraryPage } from '../../src/features/library/library-page';
import { LibraryContext } from '../../src/features/library/ui';
import {
  bookRow,
  context,
  LibrarySchool,
  line,
  noted,
  NOTHING,
  press,
  question,
  said,
  student,
  uid,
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
  await press(/^Na escola/u);
  expect(window.location.hash).toBe('#/biblioteca?area=didaticos&so=disponivel');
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

it('a janela do livro e a do leitor já abrem com o nome que a lista mostrava', async () => {
  const never = new Promise(() => undefined);
  school.waits['titles/3'] = never;
  school.waits[`people/student/${uid(1)}`] = never;
  render(<LibraryPage section="inicio" />);
  const openFound = async (name: string) => {
    await find(name);
    await userEvent.click(within((await line(name)) as HTMLElement).getByRole('button'));
    expect((await screen.findByRole('dialog')).textContent).toContain(name);
    await press('Fechar');
    await userEvent.clear(await search());
  };
  await openFound('ROMANCE');
  await openFound('ANA LIMA');
});

it('com um código na busca, as escolhas da seção saem da tela, e voltam com ela', async () => {
  render(<LibraryPage section="literario" />);
  const choices = () => screen.queryByRole('tablist', { name: 'Ver como' });
  await waitFor(() => expect(choices()).toBeTruthy());
  await find('lit 42');
  await line('LIT-00042');
  expect(choices()).toBeNull();
  await press('Limpar busca');
  await waitFor(() => expect(choices()).toBeTruthy());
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

it('devolvido por outra pessoa enquanto a ficha estava aberta: diz que nada mudou e relê', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  await press('Renovar');
  Object.assign(school.copy('LIT-00001'), { holder: null, status: 'disponivel' });
  await setDate('Novo prazo', '2099-03-03');
  await press('Renovar');
  await waitFor(() => expect(said()).toBe('Nada mudou: este empréstimo já terminou.'));
  await waitFor(() => expect(screen.queryByText('ANA LIMA')).toBeNull());
  expect(screen.getByText('Emprestar')).toBeTruthy();
});

it('a recusa porque outra pessoa já mexeu relê o livro', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  const refusal = 'Só um empréstimo ainda aberto pode ser excluído.';
  school.forced['DELETE loans/5'] = [409, { message: refusal }];
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  await press('Lançado por engano');
  Object.assign(school.copy('LIT-00001'), { holder: null, status: 'disponivel' });
  await press('Excluir');
  expect(await screen.findByText(refusal)).toBeTruthy();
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

const photo = () => new File(['x'], 'x.jpg', { type: 'image/jpeg' });

it('a foto da devolução que não subiu espera a internet, também depois de voltar à janela', async () => {
  school.forced['photos?title=3&loan=3'] = [0, {}];
  render(<LibraryPage section="inicio" />);
  await find('lit3{Enter}');
  await press('Devolver');
  const [take] = document.querySelectorAll<HTMLInputElement>('input[type=file]');
  await userEvent.upload(take!, photo(), { applyAccept: false });
  await press('Confirmar devolução');
  expect(await screen.findByText(/^Sem conexão/u)).toBeTruthy();
  // The return itself is already on the screen.
  await waitFor(() => expect(screen.queryByText('GIL PAZ')).toBeNull());
  await act(async () => {
    window.dispatchEvent(new Event('online'));
    window.dispatchEvent(new Event('focus'));
  });
  delete school.forced['photos?title=3&loan=3'];
  await press('Enviar a foto de novo');
  await waitFor(() => expect(said()).toBe('Devolvido.'));
  expect(school.sent('photos?title=3&loan=3')).toHaveLength(2);
  expect(school.sent('return')).toHaveLength(1);
  expect(screen.queryByRole('button', { name: /foto de novo$/u })).toBeNull();
});

it('a devolução cuja resposta se perdeu leva a foto na segunda tentativa', async () => {
  render(<LibraryPage section="inicio" />);
  await find('lit3{Enter}');
  await press('Devolver');
  const [take] = document.querySelectorAll<HTMLInputElement>('input[type=file]');
  await userEvent.upload(take!, photo(), { applyAccept: false });
  school.forced.return = [0, {}];
  await press('Confirmar devolução');
  expect(await screen.findByText(/^Sem conexão/u)).toBeTruthy();
  // It had arrived: the server ended the loan, only its answer was lost.
  delete school.forced.return;
  Object.assign(school.copy('LIT-00003'), { holder: null, status: 'disponivel' });
  await press('Confirmar devolução');
  await waitFor(() => expect(school.sent('photos?title=3&loan=3')).toHaveLength(1));
  await waitFor(() => expect(said()).toBe('Devolvido.'));
});

it.each(['Devolver', 'Renovar'])(
  'o livro dado por perdido em outro computador fecha o que estava aberto: %s',
  async (action) => {
    render(<LibraryPage section="inicio" />);
    await find('lit3{Enter}');
    await press(action);
    await screen.findByRole('button', { name: 'Cancelar' });
    school.copy('LIT-00003').status = 'perdido';
    await act(async () => void window.dispatchEvent(new Event('focus')));
    expect(await screen.findByRole('button', { name: 'Encontrado / reposto' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancelar' })).toBeNull();
  },
);

it('com um perdido entre os marcados, só os outros são devolvidos', async () => {
  school.give('LIT-00001', 7, 4);
  school.copy('LIT-00001').status = 'perdido';
  await openReader('GIL PAZ');
  await mark('LIT-00001');
  await mark('LIT-00003');
  await press('Devolver');
  await press('Confirmar devolução');
  await waitFor(() => expect(said()).toBe('Devolvido: 1 livro.'));
  expect(school.sent('return')).toEqual([{ loanIds: [3], condition: null }]);
});

it('devolvido pelo resultado da busca, o resultado deixa de dizer com quem o livro estava', async () => {
  render(<LibraryPage section="inicio" />);
  await find('lit3');
  await userEvent.click(await screen.findByText('LIT-00003'));
  await press('Devolver');
  await press('Confirmar devolução');
  await waitFor(() => expect(said()).toBe('Devolvido.'));
  await press('Fechar');
  await waitFor(async () => expect((await line('LIT-00003')).textContent).toContain('DISPONÍVEL'));
  expect((await line('LIT-00003')).textContent).not.toContain('GIL PAZ');
});

const lentCodes = () =>
  [...document.querySelectorAll('.lib-table tbody tr')].map(
    (row) => /LIT-\d{5}/u.exec(row.textContent)?.[0],
  );

it('o número "Emprestados" do Início abre a lista sem os perdidos, que são outro número', async () => {
  school.give('LIT-00001', 1, 5, '2020-01-01');
  school.give('LIT-00002', 1, 6, '2099-01-01');
  school.copy('LIT-00002').status = 'perdido';
  window.location.hash = '#/biblioteca?area=literario&so=emprestados';
  render(<LibraryPage section="literario" />);
  await waitFor(() => expect(lentCodes()).toEqual(['LIT-00001', 'LIT-00003']));
});

it('a turma escolhida não some do filtro quando a outra escolha não tem nada dela', async () => {
  school.give('LIT-00001', 1, 5, '2099-01-01');
  window.location.hash = '#/biblioteca?area=literario&so=emprestados';
  render(<LibraryPage section="literario" />);
  const tag = (name: RegExp) => screen.findByRole('row', { name });
  await userEvent.click(await tag(/^8º ANO A/u));
  await waitFor(() => expect(lentCodes()).toEqual(['LIT-00001']));
  await userEvent.click(await tag(/^No prazo/u));
  // Only the late ones now: none of hers, and still there to be let go.
  await waitFor(() => expect(lentCodes()).toEqual([]));
  expect((await tag(/^8º ANO A/u)).textContent).toBe('8º ANO A0');
});

it('com duas etiquetas à vista, "Ler código" abre um livro só', async () => {
  render(<LibraryPage section="inicio" />);
  await press('Ler código');
  await screen.findByRole('dialog', { name: 'Ler código' });
  school.sight = 'LIT-00001 LIT-00042';
  expect(await heading(/^LIT-00001$/u)).toBeTruthy();
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 400))));
  expect(school.requests().filter((asked) => asked.startsWith('GET copies/'))).toEqual([
    'GET copies/LIT-00001',
  ]);
});

it('"Tentar de novo" lê de novo as turmas de quem vai levar o livro', async () => {
  school.forced.classes = [0, {}];
  render(<LibraryPage section="inicio" />);
  await find('lit1{Enter}');
  await screen.findByRole('searchbox', { name: 'Nome do leitor' });
  await screen.findByText(/^Sem conexão/u);
  school.forced.classes = undefined;
  await press('Tentar de novo');
  await waitFor(() => expect(screen.queryByText(/^Sem conexão/u)).toBeNull());
  expect(school.sent('classes').length).toBeGreaterThan(1);
});

it('a busca que falhou diz isso também em cima da lista de livros', async () => {
  school.forced['search?q=caio'] = [0, {}];
  render(<LibraryPage section="literario" />);
  await find('caio');
  expect(await screen.findByText(/^Sem conexão/u)).toBeTruthy();
});

it('dois toques em "Volta para essa pessoa" são um pedido só', async () => {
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
  let go!: () => void;
  school.waits['loans/5?previous=4'] = new Promise<void>((resolve) => {
    go = resolve;
  });
  await userEvent.dblClick(await screen.findByRole('button', { name: 'Volta para essa pessoa' }));
  go();
  await waitFor(() => expect(screen.queryByText(/^Antes, este livro/u)).toBeNull());
  expect(school.requests().filter((asked) => asked.includes('previous=4'))).toHaveLength(1);
});

it('a busca diz quantos leitores ficaram de fora, no Início e ao emprestar', async () => {
  school.forced['search?q=ana'] = [
    200,
    { copy: null, titles: [], more: 0, people: [ana], morePeople: 14 },
  ];
  school.forced['people?q=ana'] = [200, { people: [ana], morePeople: 1 }];
  render(<LibraryPage section="inicio" />);
  await find('ana');
  expect(await screen.findByText('e mais 14 leitores')).toBeTruthy();
  await userEvent.clear(await search());
  await find('lit1{Enter}');
  await userEvent.type(await screen.findByRole('searchbox', { name: 'Nome do leitor' }), 'ana');
  expect(await screen.findByText('e mais 1 leitor')).toBeTruthy();
});
