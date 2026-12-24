// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { TitleDetail } from '../../shared/library/library';
import { LibraryPage } from '../../src/features/library/library-page';
import { Scanner } from '../../src/features/library/scanner';
import { TitleForm } from '../../src/features/library/title-form';
import { LibraryContext } from '../../src/features/library/ui';
import {
  bookRow,
  choose,
  context,
  LibrarySchool,
  line,
  pause,
  press,
  question,
  said,
} from './library-school';

vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', async (original) => ({
  ...(await original<object>()),
  LinkedStudentPhotoAvatarV1: () => null,
}));

let school: LibrarySchool;
beforeEach(() => {
  school = new LibrarySchool();
  const did = (id: number, more: Parameters<typeof bookRow>[3]) =>
    bookRow(id, 'did', 'MATEMÁTICA 7º ANO', { subject: 'MAT', grade: 7, ...more });
  school.book(did(1, { cycleStart: 2024, cycleEnd: 2027, missing: 1 }), [
    'MAT7-0001',
    'MAT7-0002',
    'MAT7-0003',
  ]);
  school.book(did(2, { cycleStart: 2020, cycleEnd: 2023, expired: true }), ['MAT7-0900']);
  school.book(
    bookRow(3, 'did', 'HISTÓRIA 8º ANO', { subject: 'HIS', grade: 8, copies: 2, available: 0 }),
    ['HIS8-0001'],
  );
  school.book(bookRow(9, 'lit', 'O CORTIÇO', { authors: ['ALUÍSIO AZEVEDO'] }), ['LIT-00001']);
  school.open();
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
  localStorage.clear();
  vi.unstubAllGlobals();
});
const names = () =>
  [...document.querySelectorAll('.lib-table tbody tr')].map((row) => row.textContent);
/** Didáticos, its books. */
const openBooks = async () => {
  render(<LibraryPage section="didaticos" />);
  await choose('Livros');
  await screen.findByRole('heading', { name: 'Livros' });
  await waitFor(() => expect(names()).toHaveLength(3));
};
const openBook = async () => {
  await openBooks();
  await userEvent.click((await screen.findAllByText('MATEMÁTICA 7º ANO'))[0]!);
  const panel = await screen.findByRole('dialog');
  await within(panel).findByText('MAT7-0001');
  return within(panel);
};

it('a lista distingue os dois ciclos do mesmo livro', async () => {
  await openBooks();
  expect(new Set(names()).size).toBe(3);
  expect(names()[0]).toContain('MAT7 · ciclo 2024–2027');
  expect(names()[1]).toContain('MAT7 · ciclo 2020–2023');
});

it('a busca filtra a lista sem pedi-la de novo a cada letra, com ou sem acento', async () => {
  await openBooks();
  const box = screen.getByRole('searchbox', { name: 'Buscar livro, código ou leitor' });
  // One letter right after the other.
  for (const value of ['his', 'histo', 'historia 8']) fireEvent.change(box, { target: { value } });
  await waitFor(() => expect(names()).toHaveLength(1));
  expect(names()[0]).toContain('HISTÓRIA 8º ANO');
  await waitFor(() => expect(school.sent('search?q=historia 8')).toHaveLength(1));
  expect(school.asked.filter(({ path }) => /^(titles|search)\?/u.test(path))).toHaveLength(2);
});

it('filtra por situação, com quantos livros cada uma tem', async () => {
  await openBooks();
  const expired = await screen.findByRole('row', { name: /^Ciclo vencido/u });
  expect(expired.textContent).toBe('Ciclo vencido1');
  await userEvent.click(expired);
  await waitFor(() => expect(names()).toHaveLength(1));
  expect(names()[0]).toContain('ciclo 2020–2023');
});

it('o número do Início abre só os livros que ele conta', async () => {
  window.location.hash = '#/biblioteca?area=didaticos&so=sumiu';
  render(<LibraryPage section="didaticos" />);
  await waitFor(() => expect(names()).toHaveLength(1));
  expect(names()[0]).toContain('1 sumiu');
});

it('o filtro que veio do Início, depois de limpo, não volta', async () => {
  window.location.hash = '#/biblioteca?area=didaticos&so=sumiu';
  render(<LibraryPage section="didaticos" />);
  await waitFor(() => expect(names()).toHaveLength(1));
  await userEvent.click(await screen.findByRole('row', { name: /^Sumiram/u }));
  await waitFor(() => expect(names()).toHaveLength(3));
  await choose('Turmas');
  await choose('Livros');
  await waitFor(() => expect(names()).toHaveLength(3));
});

it('a lista acha o livro pelo número do exemplar', async () => {
  await openBooks();
  await userEvent.type(
    screen.getByRole('searchbox', { name: 'Buscar livro, código ou leitor' }),
    '900',
  );
  await waitFor(() => expect(names()).toHaveLength(1));
  await waitFor(() => expect(names()[0]).toContain('ciclo 2020–2023'));
});

it('enquanto a busca não responde, a lista não diz que não há livro', async () => {
  await openBooks();
  let answer!: () => void;
  school.waits['search?q=900'] = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await userEvent.type(
    screen.getByRole('searchbox', { name: 'Buscar livro, código ou leitor' }),
    '900',
  );
  await waitFor(() => expect(names()).toHaveLength(0));
  expect(screen.queryByText('Nenhum livro.')).toBeNull();
  answer();
  await waitFor(() => expect(names()).toHaveLength(1));
});

it('a sigla e a série aparecem também no livro com capa, na lista e na busca', async () => {
  for (const title of school.titles) title.coverId = 5;
  await openBooks();
  expect(names()[2]).toContain('HIS8 · ciclo');
  cleanup();
  render(<LibraryPage section="inicio" />);
  await userEvent.type(
    await screen.findByRole('searchbox', { name: 'Buscar livro, código ou leitor' }),
    'história',
  );
  school.forced = {};
  expect((await line('HISTÓRIA 8º ANO')).textContent).toContain('Didático · HIS8 · ciclo');
});

it('"Sumiu" diz quantos mudaram de verdade', async () => {
  school.give('MAT7-0002', 1, 5);
  const panel = await openBook();
  for (const code of ['MAT7-0001', 'MAT7-0002'])
    await userEvent.click(
      within((await line(code)) as HTMLElement).getByRole('checkbox', { name: /^Selecionar/u }),
    );
  await userEvent.click(await panel.findByRole('button', { name: 'Sumiu' }));
  await waitFor(() => expect(said()).toBe('Marcado como SUMIU: 1 exemplar.'));
});

it('um toque na etiqueta muda na hora e não lê as listas de apoio de novo', async () => {
  const panel = await openBook();
  school.asked = [];
  await userEvent.click(panel.getByRole('button', { name: /etiqueta de MAT7-0001/u }));
  await panel.findByText('SEM ETIQUETA');
  await waitFor(() => expect(school.requests()).toContain('GET titles/1'));
  await pause(50);
  expect(school.requests()).not.toContain('GET lists');
});

it('o livro aberto continua na tela quando só a releitura depois da ação falha', async () => {
  const panel = await openBook();
  school.forced['GET titles/1'] = [0, {}];
  await userEvent.click(panel.getByRole('button', { name: /etiqueta de MAT7-0001/u }));
  expect(await panel.findByText(/^Sem conexão/u)).toBeTruthy();
  expect(panel.getByText('MAT7-0001')).toBeTruthy();
});

it('excluir exemplares de um didático pede para digitar EXCLUIR', async () => {
  const panel = await openBook();
  await userEvent.click(panel.getByRole('checkbox', { name: 'Selecionar todos' }));
  await userEvent.click(await panel.findByRole('button', { name: 'Excluir' }));
  await waitFor(() => expect(question()).toContain('Excluir 3 exemplares?'));
  const dialog = within(screen.getByRole('alertdialog'));
  expect(dialog.getByRole<HTMLButtonElement>('button', { name: 'Excluir' }).disabled).toBe(true);
  await userEvent.type(dialog.getByRole('textbox'), 'excluir');
  await userEvent.click(dialog.getByRole('button', { name: 'Excluir' }));
  await waitFor(() => expect(school.requests()).toContain('POST copies/delete'));
});

/** The book as it was saved. */
const saved = (more: Partial<TitleDetail> = {}): TitleDetail => ({
  ...bookRow(9, 'lit', 'O CORTIÇO', { authors: ['ALUÍSIO AZEVEDO'] }),
  publisher: null,
  year: null,
  volume: null,
  placeId: null,
  subjectId: null,
  copyList: [],
  photos: [],
  ...more,
});
const form = (title?: TitleDetail) => {
  const [onClose, onSaved] = [vi.fn(), vi.fn()];
  render(
    <LibraryContext.Provider value={context}>
      <TitleForm kind="lit" title={title} onClose={onClose} onSaved={onSaved} />
    </LibraryContext.Provider>,
  );
  return { onClose, onSaved };
};
const own = { id: 7, cover: true, fromReturn: false, code: null };
/** Picks a photo for the cover and uses the cut as it comes. */
const takeCover = async () => {
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
  await userEvent.upload(input, new File(['x'], 'x.jpg', { type: 'image/jpeg' }), {
    applyAccept: false,
  });
  const dialog = await screen.findByRole('dialog', { name: 'Cortar a capa' });
  await within(dialog).findByAltText('Capa');
  await press('Usar');
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Cortar a capa' })).toBeNull());
};

it('tirar a capa não apaga a foto da devolução que servia de capa', async () => {
  school.forced['PUT titles/9'] = [200, { ok: true }];
  const photo = { id: 9, cover: true, fromReturn: true, code: 'LIT-00001' };
  form(saved({ coverId: 9, photos: [photo] }));
  await screen.findByAltText('Capa');
  // It is not a cover of its own: there is nothing to take out here.
  expect(screen.queryByRole('button', { name: 'Tirar a capa' })).toBeNull();
  await press('Salvar');
  await waitFor(() => expect(school.requests()).toContain('PUT titles/9'));
  await pause(30);
  expect(school.requests()).not.toContain('DELETE photos/9');
});

it('o local só vai no pedido quando foi mudado aqui', async () => {
  school.forced['PUT titles/9'] = [200, { ok: true }];
  form(saved({ placeId: 4 }));
  await press('Salvar');
  await waitFor(() => expect(school.sent('titles/9')).toHaveLength(1));
  expect(school.sent('titles/9')[0]).not.toHaveProperty('placeId');
});

it('o livro que mudou de local enquanto o formulário estava aberto fica no local novo', async () => {
  school.forced['PUT titles/9'] = [200, { ok: true }];
  const drawn = (placeId: number) => (
    <LibraryContext.Provider value={context}>
      <TitleForm
        kind="lit"
        title={saved({ placeId })}
        onClose={() => undefined}
        onSaved={() => undefined}
      />
    </LibraryContext.Provider>
  );
  const view = render(drawn(1));
  view.rerender(drawn(2));
  await press('Salvar');
  await waitFor(() => expect(school.sent('titles/9')).toHaveLength(1));
  expect(school.sent('titles/9')[0]).not.toHaveProperty('placeId');
});

it('a capa que não subiu: tentar de novo leva também o que foi corrigido, e não apaga a nova', async () => {
  school.forced['PUT titles/9'] = [200, { ok: true }];
  school.forced['DELETE photos/7'] = [200, { ok: true }];
  school.forced['photos?title=9&cover=1'] = [0, {}];
  const { onSaved } = form(saved({ coverId: 7, photos: [own] }));
  await takeCover();
  await press('Salvar');
  expect(
    await screen.findByText(/^Livro salvo\. A capa não foi enviada: Sem conexão/u),
  ).toBeTruthy();
  expect(school.requests()).not.toContain('DELETE photos/7');
  await userEvent.type(screen.getByRole('textbox', { name: 'Editora' }), 'ÁTICA');
  // The new cover goes up, and now it is the old one that does not go.
  delete school.forced['photos?title=9&cover=1'];
  school.forced['DELETE photos/7'] = [0, {}];
  await press('Tentar de novo');
  expect(
    await screen.findByText(/^Livro salvo\. A capa antiga não foi apagada: Sem conexão/u),
  ).toBeTruthy();
  expect(school.sent('titles/9').at(-1)).toMatchObject({ publisher: 'ÁTICA' });
  school.forced['DELETE photos/7'] = [200, { ok: true }];
  school.asked = [];
  await press('Tentar de novo');
  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ id: 9 })));
  // The cover already up is not sent twice, and only the old one is taken out.
  expect(school.requests()).toEqual(['PUT titles/9', 'DELETE photos/7']);
});

it('a matéria e a série do didático ficam presas só depois de uma etiqueta impressa', async () => {
  const copy = { id: 1, code: 'MAT7-0001', labelPrinted: false } as TitleDetail['copyList'][number];
  const drawn = (labelPrinted: boolean) => (
    <LibraryContext.Provider value={context}>
      <TitleForm
        kind="did"
        title={saved({ kind: 'did', grade: 7, copyList: [{ ...copy, labelPrinted }] })}
        onClose={() => undefined}
        onSaved={() => undefined}
      />
    </LibraryContext.Provider>
  );
  const view = render(drawn(false));
  const off = () =>
    [/Matéria/u, /Série/u].map(
      (name) => screen.getByRole<HTMLButtonElement>('button', { name }).disabled,
    );
  expect(off()).toEqual([false, false]);
  view.rerender(drawn(true));
  expect(off()).toEqual([true, true]);
});

it('o ISBN que a busca não acha fica no campo', async () => {
  school.forced['isbn/9788573269888'] = [404, { message: 'ISBN não encontrado.' }];
  form();
  const isbn = screen.getByRole<HTMLInputElement>('textbox', { name: 'ISBN' });
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Buscar' });
  await userEvent.type(isbn, '978-85-7326-988');
  expect(button.disabled).toBe(true);
  await userEvent.type(isbn, '-8');
  await userEvent.click(button);
  expect(await screen.findByText('ISBN não encontrado.')).toBeTruthy();
  expect(isbn.value).toBe('9788573269888');
});

it('a capa da busca não troca a foto já tirada', async () => {
  school.forced['isbn/9788573269888'] = [
    200,
    {
      name: 'IRACEMA',
      authors: ['JOSÉ DE ALENCAR'],
      publisher: null,
      year: 1865,
      cover: 'data:image/webp;base64,eA==',
    },
  ];
  const uploads: unknown[] = [];
  URL.createObjectURL = (blob) => {
    uploads.push(blob);
    return 'blob:' + uploads.length;
  };
  form();
  await takeCover();
  const mine = screen.getByAltText<HTMLImageElement>('Capa').src;
  await userEvent.type(screen.getByRole('textbox', { name: 'ISBN' }), '9788573269888');
  await press('Buscar');
  await waitFor(() =>
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Título' }).value).toBe('IRACEMA'),
  );
  expect(screen.getByAltText<HTMLImageElement>('Capa').src).toBe(mine);
});

it('fechar com algo preenchido pergunta antes', async () => {
  const { onClose } = form();
  await press('Cancelar');
  expect(onClose).toHaveBeenCalledTimes(1);
  await userEvent.type(screen.getByRole('textbox', { name: 'Título' }), 'IRACEMA');
  await press('Fechar');
  await waitFor(() => expect(question()).toContain('Descartar o que foi preenchido?'));
  await userEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancelar' }),
  );
  await waitFor(() => expect(question()).toBeNull());
  expect(onClose).toHaveBeenCalledTimes(1);
  await userEvent.type(screen.getByRole('textbox', { name: 'Título' }), '{Escape}');
  await press('Descartar');
  await waitFor(() => expect(onClose).toHaveBeenCalledTimes(2));
});

it('o ISBN com X digitado na janela do código de barras chega inteiro', async () => {
  const read = vi.fn();
  render(<Scanner open barcode onClose={() => undefined} onCode={read} />);
  await userEvent.type(
    await screen.findByRole('textbox', { name: 'Digitar código' }),
    '857326980x{Enter}',
  );
  await waitFor(() => expect(read).toHaveBeenCalledWith('857326980X'));
});
