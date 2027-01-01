// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { columnWidths, toExcel, toPdf } from '../../src/features/library/files';
import { LibraryPage } from '../../src/features/library/library-page';
import { choose, LibrarySchool, pause, press, question } from './library-school';

vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', async (original) => ({
  ...(await original<object>()),
  LinkedStudentPhotoAvatarV1: () => null,
}));

let school: LibrarySchool;
beforeEach(() => {
  school = new LibrarySchool();
  school.open();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const reports = () => school.requests().filter((path) => path.startsWith('GET reports/'));
/** The bytes of the file the page gives to save, and its name. */
const saved = async (work: () => Promise<void>) => {
  let blob: Blob | undefined;
  let name = '';
  URL.createObjectURL = (part) => {
    blob = part as Blob;
    return 'blob:invented';
  };
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    name = this.download;
  });
  await work();
  return { bytes: new Uint8Array(await blob!.arrayBuffer()), name };
};

it('duas linhas iguais do relatório aparecem as duas', async () => {
  const row = { Livro: 'IRACEMA', Vezes: 2 };
  school.forced['reports/ativos'] = [200, [row, row]];
  render(<LibraryPage section="relatorios" />);
  expect(await screen.findAllByText('IRACEMA')).toHaveLength(2);
});

it.each([
  ['2027-01-10', '2026-01-01'],
  ['2027-03-01', '2027-01-01'],
])(
  'em %s o período começa em %s: antes das aulas, ainda é o ano de antes',
  async (today, start) => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${today}T12:00:00-03:00`) });
    render(<LibraryPage section="relatorios" />);
    await choose('Empréstimos no período');
    expect(await screen.findByLabelText('De')).toHaveProperty('value', start);
    vi.useRealTimers();
  },
);

it('o período só é pedido inteiro, e uma vez', async () => {
  render(<LibraryPage section="relatorios" />);
  await choose('Empréstimos no período');
  await waitFor(() => expect(reports()).toHaveLength(2));
  const from = await screen.findByLabelText('De');
  // A year being typed: 0002, 0020, 0202, 2026.
  for (const year of ['0002', '0020', '0202', '2026'])
    fireEvent.change(from, { target: { value: `${year}-03-01` } });
  await waitFor(() => expect(reports()).toHaveLength(3));
  await pause(500);
  expect(reports()).toHaveLength(3);
  expect(reports().at(-1)).toContain('reports/periodo?from=2026-03-01&to=');
});

it('a data inicial depois da final avisa, e nada é pedido', async () => {
  render(<LibraryPage section="relatorios" />);
  await choose('Empréstimos no período');
  await waitFor(() => expect(reports()).toHaveLength(2));
  fireEvent.change(await screen.findByLabelText('De'), { target: { value: '2099-01-01' } });
  expect(await screen.findByText('A data inicial vem depois da final.')).toBeTruthy();
  await pause(500);
  expect(reports()).toHaveLength(2);
});

it('no Excel a data é data e o número é número', async () => {
  const { bytes, name } = await saved(() =>
    toExcel({ title: 'Em aberto', rows: [{ Livro: 'IRACEMA', Saída: '31/01/2026', Dias: 4 }] }),
  );
  const XLSX = await import('xlsx');
  const sheet = Object.values(XLSX.read(bytes, { cellNF: true }).Sheets)[0]!;
  expect([sheet.B2.t, sheet.B2.v, sheet.B2.z]).toEqual(['n', 46053, 'dd/mm/yyyy']);
  expect([sheet.C2.t, sheet.C2.v]).toEqual(['n', 4]);
  expect(name).toBe('Em aberto.xlsx');
});

it('o PDF sai com o que a letra dele não tem', async () => {
  const { bytes, name } = await saved(() =>
    toPdf({
      title: 'Leitores 📚',
      rows: Array.from({ length: 90 }, (_, index) => ({
        Leitor: 'JOÃO 🎓 Łukasz',
        Livro: 'O CORTIÇO '.repeat(30),
        Vezes: index,
      })),
    }),
  );
  const { PDFDocument } = await import('pdf-lib');
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
  expect(name).toBe('Leitores 📚.pdf');
});

it('as colunas estreitas ficam inteiras, e as largas dividem o que sobra', () => {
  expect(columnWidths([40, 60, 100], 300)).toEqual([40, 60, 100]);
  expect(columnWidths([40, 500, 60, 900], 500)).toEqual([40, 200, 60, 200]);
});

const lists = {
  places: [
    { id: 1, name: 'SALA DE LEITURA', parentId: null },
    { id: 2, name: 'SALA DE LEITURA > ESTANTE 1', parentId: 1 },
    { id: 3, name: 'DEPÓSITO', parentId: null },
  ],
  subjects: [{ id: 1, name: 'MATEMÁTICA', code: 'MAT' }],
  grades: [6, 7],
};

it('Cadastros: um local muda na própria linha, e não cabe dentro de si mesmo', async () => {
  school.forced.lists = [200, lists];
  school.forced['PUT lists/places/1'] = [200, { ok: true }];
  render(<LibraryPage section="cadastros" />);
  await press('Editar SALA DE LEITURA');
  const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Nome' });
  expect(field.value).toBe('SALA DE LEITURA');
  // In the place of its own line, with the others around it.
  expect(screen.queryByRole('button', { name: 'Editar SALA DE LEITURA' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Editar SALA DE LEITURA > ESTANTE 1' })).toBeTruthy();
  await userEvent.click(screen.getByRole('button', { name: /Dentro de$/u }));
  const inside = (await screen.findAllByRole('option')).map((option) => option.textContent);
  expect(inside).toEqual(['Nenhum', 'DEPÓSITO']);
  await userEvent.click(screen.getByRole('option', { name: 'DEPÓSITO' }));
  await press('Salvar');
  await waitFor(() =>
    expect(school.sent('lists/places/1')).toEqual([{ name: 'SALA DE LEITURA', parentId: 3 }]),
  );
  // The lists of the whole Biblioteca are read again.
  await waitFor(() => expect(school.sent('lists')).toHaveLength(2));
});

it('Cadastros: apagar diz de qual sala é a estante', async () => {
  school.forced.lists = [200, lists];
  render(<LibraryPage section="cadastros" />);
  await press('Apagar SALA DE LEITURA > ESTANTE 1');
  await waitFor(() => expect(question()).toContain('Apagar SALA DE LEITURA > ESTANTE 1?'));
});

it('Cadastros: a recusa do servidor fica no formulário', async () => {
  school.forced.lists = [200, lists];
  school.forced['lists/subjects'] = [409, { message: 'Já existe uma matéria com essa sigla.' }];
  render(<LibraryPage section="cadastros" />);
  const card = (await screen.findByRole('heading', { name: 'Matérias' })).closest('section')!;
  await userEvent.click(within(card).getByRole('button', { name: 'Nova' }));
  await userEvent.type(within(card).getByRole('textbox', { name: 'Nome' }), 'MATERNAL');
  await userEvent.type(within(card).getByRole('textbox', { name: 'Sigla' }), 'mat');
  await userEvent.click(within(card).getByRole('button', { name: 'Salvar' }));
  expect(await within(card).findByText('Já existe uma matéria com essa sigla.')).toBeTruthy();
  expect(within(card).getByRole<HTMLInputElement>('textbox', { name: 'Nome' }).value).toBe(
    'MATERNAL',
  );
  expect(school.sent('lists/subjects')).toEqual([{ name: 'MATERNAL', code: 'MAT' }]);
});
