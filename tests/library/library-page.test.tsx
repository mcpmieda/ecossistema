// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  ClassDetail,
  CopyDetail,
  Overview,
  Reader,
  ReaderDetail,
} from '../../shared/library/library';
import { LendBox } from '../../src/features/library/circulation';
import { LibraryPage } from '../../src/features/library/library-page';
import { TextbooksSection } from '../../src/features/library/textbooks';
import { LibraryContext, type LibraryContextValue } from '../../src/features/library/ui';

vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', () => ({
  LinkedStudentPhotoAvatarV1: () => null,
}));

const reader = (id: number, name: string, group: string | null, away: Partial<Reader>): Reader => ({
  person: { type: 'student', id: `00000000-0000-4000-8000-${String(id).padStart(12, '0')}` },
  name,
  group,
  left: false,
  withoutClassIn: null,
  ...away,
});
const ana = reader(1, 'ANA LIMA', '8º ANO A', {});
const caio = reader(3, 'CAIO DIAS', '7º ANO A de 2026', { withoutClassIn: 2027 });
const fabi = reader(6, 'FABI COSTA', '7º ANO A', { left: true });
const gil = reader(7, 'GIL PAZ', null, { withoutClassIn: 2027 });

const [NEW, OLD] = ['8º ANO A', '7º ANO A de 2026'];
/** The Biblioteca's year: with the list of 2027, the class of 2026 is the one of the year before. */
let year: number;
/** The textbooks of the 7º ano in 2026. */
let kit: ClassDetail['kit'];
/** A textbook of the 7º ano, by its loan. */
const book = (loanId: number) => ({
  titleId: 1,
  loanId,
  code: `HIS7-000${loanId}`,
  status: 'emprestado' as const,
});
/** The loans still open: Ana's (1) and Caio's (2) are of textbooks, Gil's (3) of a novel. */
let open: number[];
const copy = (id: number, code: string, title: CopyDetail['title']): CopyDetail => ({
  id,
  code,
  status: 'emprestado',
  condition: 'bom',
  place: null,
  labelPrinted: true,
  title,
  holder: null,
  history: [],
  photos: [],
});
let asked: { path: string; body: unknown }[];
/** What an address waits for before it answers. */
let waits: Record<string, Promise<unknown>>;
const answers: Record<string, (body: unknown) => unknown> = {
  lists: () => ({ places: [], subjects: [], grades: [] }),
  overview: () =>
    ({
      lit: { titles: 0, copies: 0, available: 0, out: 0, overdue: 0, missing: 0, lost: 0 },
      did: { titles: 0, copies: 0, delivered: 0, lost: 0 },
      attention: [
        {
          key: 'overdue',
          label: 'Empréstimos atrasados',
          count: 1,
          items: [{ label: 'LIT-00003 · ROMANCE · GIL PAZ', code: 'LIT-00003' }],
          more: 0,
        },
      ],
      away: [
        { ...caio, books: ['LIT-00001 · ROMANCE'] },
        { ...fabi, books: ['LIT-00002 · ROMANCE'] },
      ],
    }) satisfies Overview,
  [`people/student/${caio.person.id}`]: () =>
    ({
      ...caio,
      photo: { year: 2026, studentId: 3 },
      open: open.includes(2)
        ? [
            {
              ...book(2),
              copyId: 20,
              title: 'HISTÓRIA 7º ANO',
              kind: 'did',
              name: caio.name,
              outOn: '2026-02-10',
              dueOn: null,
              returnedOn: null,
              condition: null,
              note: null,
              outBy: 'TESTE',
              inBy: null,
            },
          ]
        : [],
      history: [],
    }) satisfies ReaderDetail,
  'copies/LIT-00003': () =>
    ({
      ...copy(30, 'LIT-00003', { id: 3, kind: 'lit', name: 'ROMANCE' }),
      holder: {
        loanId: 3,
        person: gil.person,
        name: gil.name,
        group: gil.group,
        outOn: '2027-01-10',
        dueOn: '2099-01-20',
      },
    }) satisfies CopyDetail,
  'copies/HIS7-0001': () => copy(10, 'HIS7-0001', { id: 1, kind: 'did', name: 'HISTÓRIA 7º ANO' }),
  'copies/HIS7-0009': () => copy(90, 'HIS7-0009', { id: 1, kind: 'did', name: 'HISTÓRIA 7º ANO' }),
  'titles?kind=did': () => [],
  classes: () => [
    ...(year === 2027 ? [{ id: 6, name: NEW, grade: 8 }] : []),
    ...(open.some((loanId) => loanId < 3)
      ? [{ id: 2, name: year === 2027 ? OLD : '7º ANO A', grade: 7 }]
      : []),
  ],
  'classes/6': () =>
    ({
      grade: 8,
      year: 2027,
      returnOnly: false,
      kit: [{ id: 2, name: 'HISTÓRIA 8º ANO', subject: 'HIS' }],
      students: [{ ...ana, studentId: 20, number: 1, books: open.includes(1) ? [book(1)] : [] }],
    }) satisfies ClassDetail,
  'classes/2': () =>
    ({
      grade: 7,
      year: 2026,
      returnOnly: year === 2027,
      kit,
      students: [ana, caio].map((student, index) => ({
        ...student,
        studentId: index + 1,
        number: index + 1,
        books: open.includes(index + 1) ? [book(index + 1)] : [],
      })),
    }) satisfies ClassDetail,
  // As the server: only the loans still open end.
  return: (body) => {
    const { loanIds } = body as { loanIds: number[] };
    const ended = open.filter((loanId) => loanIds.includes(loanId));
    open = open.filter((loanId) => !ended.includes(loanId));
    return { loanIds: ended };
  },
  lend: () => ({ ok: true }),
};

beforeEach(() => {
  year = 2027;
  kit = [{ id: 1, name: 'HISTÓRIA 7º ANO', subject: 'HIS' }];
  open = [1, 2, 3];
  asked = [];
  waits = {};
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = decodeURIComponent(String(url).replace('/api/library/', ''));
    const body: unknown = init?.body ? JSON.parse(String(init.body)) : undefined;
    asked.push({ path, body });
    await waits[path];
    if (path.startsWith('search?')) return Response.json({ titles: [], people: [gil], copy: null });
    if (path.startsWith('people?')) return Response.json([caio, fabi, gil]);
    const answer = answers[path];
    return answer ? Response.json(answer(body)) : Response.json({}, { status: 404 });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const row = (name: string) => screen.findByRole('button', { name: new RegExp(name, 'u') });
const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));
/** What was sent to be given back. */
const returned = () => asked.filter(({ path }) => path === 'return').map(({ body }) => body);

it('Início: em cada linha, se o leitor saiu da escola ou está sem turma', async () => {
  render(<LibraryPage section="inicio" />);
  expect(await screen.findByText('Saíram ou estão sem turma, com livro')).toBeTruthy();
  expect((await row('CAIO DIAS')).textContent).toBe(
    `CAIO DIAS${OLD}sem turma em 2027LIT-00001 · ROMANCE`,
  );
  expect((await row('FABI COSTA')).textContent).toBe(
    'FABI COSTA7º ANO Asaiu da escolaLIT-00002 · ROMANCE',
  );
});

it('a ficha do leitor diz o mesmo, ao lado do nome', async () => {
  render(<LibraryPage section="inicio" />);
  await userEvent.click(await row('CAIO DIAS'));
  const title = await screen.findByRole('heading', { name: /^CAIO DIAS/u });
  expect(title.textContent).toBe(`CAIO DIAS${OLD}sem turma em 2027`);
});

it('o livro com quem não tem turma nenhuma mostra o nome e as datas', async () => {
  render(<LibraryPage section="inicio" />);
  await userEvent.click(await row('LIT-00003'));
  expect(await screen.findByText(/^desde 10\/01\/2027 · devolver até 20\/01\/2099$/u)).toBeTruthy();
});

it('a busca diz a situação de quem não tem turma nenhuma, sem um espaço vazio no lugar dela', async () => {
  render(<LibraryPage section="inicio" />);
  await userEvent.type(
    screen.getByRole('searchbox', { name: 'Buscar livro na biblioteca' }),
    'gil',
  );
  expect((await screen.findByRole('option')).textContent).toBe('GIL PAZsem turma em 2027');
});

it('a ficha do leitor e a do exemplar devolvem o empréstimo que mostram', async () => {
  render(<LibraryPage section="inicio" />);
  await userEvent.click(await row('CAIO DIAS'));
  await userEvent.click((await screen.findAllByRole('checkbox')).at(-1)!);
  await press('Devolver');
  await press('Confirmar devolução');
  expect(await screen.findByText('Devolvido: 1 livro.')).toBeTruthy();
  await press('Fechar');
  await userEvent.click(await row('LIT-00003'));
  await press('Devolver');
  await press('Confirmar devolução');
  await waitFor(() =>
    expect(returned()).toEqual([
      { loanIds: [2], condition: null },
      { loanIds: [3], condition: 'bom' },
    ]),
  );
});

/** Didáticos, Entrega e devolução: chooses a class. */
const chooseClass = async (name: string) => {
  await userEvent.click(await screen.findByRole('button', { name: /Turma$/u }));
  await userEvent.click(await screen.findByRole('option', { name }));
};
const openClass = async (ui: React.ReactElement, name: string) => {
  const view = render(ui);
  await userEvent.click(await screen.findByRole('tab', { name: 'Entrega e devolução' }));
  await chooseClass(name);
  await row('ANA LIMA');
  return view;
};
const boxes = () => screen.queryAllByRole('checkbox').map((box) => box.getAttribute('aria-label'));

it('a turma do ano entrega pela câmera e devolve pelo botão', async () => {
  await openClass(<LibraryPage section="didaticos" />, NEW);
  expect(screen.getByRole('button', { name: 'Entregar com a câmera' })).toBeTruthy();
  expect(boxes()).toEqual([]);
  await press('Devolução da turma');
  expect(screen.getByText('Livros com o aluno')).toBeTruthy();
  expect(boxes()).toEqual(['Devolver HIS7-0001']);
});

it('a turma de 2026 só devolve, e sai da tela com o último didático', async () => {
  kit = [];
  await openClass(<LibraryPage section="didaticos" />, OLD);
  // Nothing of a delivery: no camera, no switch, no kit to register.
  expect(screen.queryByRole('button', { name: /^(Entregar com|Devolução da)/u })).toBeNull();
  expect(screen.queryByText(/^Nenhum didático/u)).toBeNull();
  expect(screen.getByText('Livros para devolver')).toBeTruthy();
  expect(boxes()).toEqual(['Devolver HIS7-0001', 'Devolver HIS7-0002']);
  await press('Marcar todos');
  // Pressed again before the answer, it is still one return.
  let answer!: () => void;
  waits.return = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await userEvent.dblClick(screen.getByRole('button', { name: 'Devolver marcados' }));
  answer();
  await waitFor(() => expect(screen.queryByText('ANA LIMA')).toBeNull());
  expect(returned()).toEqual([{ loanIds: [1, 2] }]);
  expect(screen.getByText('Devolvido: 2 livros.')).toBeTruthy();
  await userEvent.click(screen.getByRole('button', { name: /Turma$/u }));
  const names = (await screen.findAllByRole('option')).map((option) => option.textContent);
  expect(names).toEqual([NEW]);
});

const context: LibraryContextValue = {
  version: 0,
  changed: () => undefined,
  openCopy: () => undefined,
  openTitle: () => undefined,
  openReader: () => undefined,
  back: null,
  lists: { places: [], subjects: [], grades: [] },
};

/** Didáticos, read again with each version. */
const page = (version: number) => (
  <LibraryContext.Provider value={{ ...context, version }}>
    <TextbooksSection />
  </LibraryContext.Provider>
);

it('entregar outro exemplar do mesmo livro pergunta antes; o que o aluno já tem, não', async () => {
  year = 2026;
  await openClass(page(0), '7º ANO A');
  await press('Entregar com a câmera');
  await userEvent.click(await screen.findByRole('button', { name: /Aluno$/u }));
  await userEvent.click(await screen.findByRole('option', { name: '1. ANA LIMA' }));
  const code = await screen.findByRole('textbox', { name: 'Digitar código' });
  const lent = () => asked.filter(({ path }) => path === 'lend').map(({ body }) => body);
  await userEvent.type(code, 'his71{Enter}');
  await waitFor(() => expect(lent()).toEqual([{ person: ana.person, copyIds: [10] }]));
  await userEvent.type(code, 'his79{Enter}');
  expect(await screen.findByText('ANA LIMA já tem este livro')).toBeTruthy();
  expect(lent()).toHaveLength(1);
});

it('a lista de 2027 chega com a câmera aberta: a turma, agora do ano anterior, para de entregar', async () => {
  year = 2026;
  const view = await openClass(page(0), '7º ANO A');
  await press('Entregar com a câmera');
  expect(await screen.findByRole('dialog', { name: 'Entregar didáticos' })).toBeTruthy();
  year = 2027;
  view.rerender(page(1));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(boxes()).toEqual(['Devolver HIS7-0001', 'Devolver HIS7-0002']);
  // The class of 2027 waits for its own press of the button.
  await chooseClass(NEW);
  expect(await screen.findByRole('button', { name: 'Entregar com a câmera' })).toBeTruthy();
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('devolve só o que continua na tela, e diz quantos o servidor encerrou', async () => {
  const view = await openClass(page(0), OLD);
  await press('Marcar todos');
  expect(screen.getByText('2 marcados')).toBeTruthy();
  // Ana's book went on to another student: read again, the class no longer has it.
  open = [2, 3];
  view.rerender(page(1));
  expect(await screen.findByText('1 marcado')).toBeTruthy();
  // And someone else has just given Caio's back.
  open = [3];
  await press('Devolver marcados');
  expect(await screen.findByText('Devolvido: 0 livros.')).toBeTruthy();
  expect(returned()).toEqual([{ loanIds: [2] }]);
});

it.each([
  [OLD, NEW, 'classes/6', 'Marcar todos'],
  [NEW, OLD, 'classes/2', 'Entregar com a câmera'],
])(
  'da turma %s para a %s: enquanto ela não chega, a anterior não se usa',
  async (from, to, path, button) => {
    await openClass(page(0), from);
    // jsdom has no inert: the attribute is what the browser obeys.
    const blocked = () => screen.getByText(button).closest('[inert]') !== null;
    expect(blocked()).toBe(false);
    waits[path] = new Promise(() => undefined);
    await chooseClass(to);
    await waitFor(() => expect(blocked()).toBe(true));
  },
);

const lendBox = (person?: Reader) =>
  render(
    <LibraryContext.Provider value={context}>
      <LendBox copyIds={[9]} literary={false} person={person} onDone={() => undefined} />
    </LibraryContext.Provider>,
  );

it.each([
  [ana, 'Para ANA LIMA (8º ANO A)', null],
  [fabi, 'Para FABI COSTA (7º ANO A)', 'Este leitor saiu da escola.'],
  [caio, 'Para CAIO DIAS (7º ANO A de 2026)', 'Este leitor está sem turma em 2027.'],
  [gil, 'Para GIL PAZ', 'Este leitor está sem turma em 2027.'],
])('o empréstimo avisa e continua permitido: $name', async (person, title, warning) => {
  const view = lendBox(person);
  expect(view.container.querySelector('.lib-big')?.textContent?.trim()).toBe(title);
  expect(screen.queryByText(/^Este leitor/u)?.textContent ?? null).toBe(warning);
  await userEvent.click(screen.getByRole('button', { name: 'Entregar' }));
  await waitFor(() =>
    expect(asked).toContainEqual({
      path: 'lend',
      body: { person: person.person, copyIds: [9], dueOn: null, condition: null },
    }),
  );
});

it('o aluno escolhido pela turma de 2026 é o de agora: a turma nova dele, sem aviso', async () => {
  const user = userEvent.setup();
  const view = lendBox();
  await user.click(await screen.findByRole('button', { name: /Ou escolha pela turma$/u }));
  await user.click(await screen.findByRole('option', { name: OLD }));
  expect((await row('CAIO DIAS')).textContent).toContain('sem turma em 2027');
  await user.click(await row('ANA LIMA'));
  expect(view.container.querySelector('.lib-big')?.textContent).toContain('ANA LIMA (8º ANO A)');
  expect(screen.queryByText(/^Este leitor/u)).toBeNull();
});
