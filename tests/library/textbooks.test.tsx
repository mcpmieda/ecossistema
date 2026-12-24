// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ClassRow } from '../../shared/library/library';
import { LibraryPage } from '../../src/features/library/library-page';
import {
  bookRow,
  choose,
  LibrarySchool,
  noted,
  pause,
  press,
  question,
  said,
  student,
} from './library-school';

vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', async (original) => ({
  ...(await original<object>()),
  LinkedStudentPhotoAvatarV1: () => null,
}));

let school: LibrarySchool;
/** The 7º A of this year, or of the year before once the list of 2027 has come. */
const seventh = (returnOnly: boolean): ClassRow => ({
  id: 2,
  code: '7A',
  name: returnOnly ? '7º ANO A de 2026' : '7º ANO A',
  grade: 7,
  year: 2026,
  returnOnly,
  expected: 0,
  missing: 0,
  open: 0,
});
const eighth: ClassRow = {
  ...seventh(false),
  id: 6,
  code: '8A',
  name: '8º ANO A',
  grade: 8,
  year: 2027,
};
const kit = [
  { id: 1, name: 'HISTÓRIA 7º ANO', subject: 'HIS' },
  { id: 2, name: 'MATEMÁTICA 7º ANO', subject: 'MAT' },
];
beforeEach(() => {
  school = new LibrarySchool();
  school.people = [
    student(1, 'ANA LIMA', '7º ANO A'),
    student(3, 'CAIO DIAS', '7º ANO A'),
    student(6, 'FABI COSTA', '7º ANO A', { left: true }),
    student(8, 'HUGO REIS', '8º ANO A'),
  ];
  const did = (id: number, name: string, subject: string, grade = 7) =>
    bookRow(id, 'did', name, { subject, grade });
  school.book(did(1, 'HISTÓRIA 7º ANO', 'HIS'), ['HIS7-0001', 'HIS7-0009', 'HIS7-0002']);
  school.book(did(2, 'MATEMÁTICA 7º ANO', 'MAT'), ['MAT7-0001', 'MAT7-0002']);
  school.book(did(5, 'GEOGRAFIA 8º ANO', 'GEO', 8), ['GEO8-0001']);
  school.classes = [{ row: seventh(false), kit, students: [1, 3, 6] }];
  school.open();
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
  vi.unstubAllGlobals();
});

const openClass = async (name: RegExp = /^7A/u) => {
  render(<LibraryPage section="didaticos" />);
  await choose(name);
  return screen.findByRole('table', { name: /^Livros de/u });
};
const row = (name: string) =>
  screen.getByRole('button', { name: new RegExp('^' + name, 'u') }).closest('tr')!;
const openDelivery = async () => {
  await openClass();
  await press('Entregar com a câmera');
  await screen.findByRole('dialog', { name: 'Entregar didáticos' });
};
const boxes = () =>
  screen
    .queryAllByRole('button', { name: /^Devolver [A-Z]{3}\d/u })
    .map((box) => box.getAttribute('aria-label'));
/** Read again, as when the window comes back. */
const again = () => act(async () => void window.dispatchEvent(new Event('focus')));

it('a turma do ano entrega pela câmera e devolve pelas marcas', async () => {
  school.give('HIS7-0001', 1, 1);
  await openClass();
  expect(screen.getByRole('button', { name: 'Entregar com a câmera' })).toBeTruthy();
  expect(boxes()).toEqual([]);
  expect(row('ANA LIMA').textContent).toContain('Falta 1');
  expect(row('CAIO DIAS').textContent).toContain('Sem livros');
  expect(screen.getByText('Faltam 3 de 4 livros')).toBeTruthy();
  await choose('Devolver');
  await waitFor(() => expect(boxes()).toEqual(['Devolver HIS7-0001 de ANA LIMA']));
  // Who has nothing to give back is out of the way.
  expect(screen.queryByText('CAIO DIAS')).toBeNull();
});

it('a turma do ano anterior só devolve, e sai da lista com o último didático', async () => {
  school.classes = [
    { row: eighth, kit: [], students: [8] },
    { row: seventh(true), kit: [], students: [1, 3] },
  ];
  school.give('HIS7-0001', 1, 1);
  school.give('HIS7-0002', 3, 2);
  await openClass(/^7A de 2026/u);
  // Nothing of a delivery: no camera for it, no kit to register.
  expect(screen.queryByRole('button', { name: /^Entregar/u })).toBeNull();
  expect(screen.queryByText(/^Nenhum didático/u)).toBeNull();
  await press('Marcar todos');
  // Pressed again before the answer, it is still one return.
  let answer!: () => void;
  school.waits.return = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await userEvent.click(screen.getByRole('button', { name: 'Devolver marcados' }));
  await press('Devolver');
  await userEvent.dblClick(screen.getByRole('button', { name: /Devolver marcados/u }));
  school.classes.pop();
  answer();
  await waitFor(() => expect(said()).toBe('Devolvido: 2 livros.'));
  expect(school.sent('return')).toEqual([{ loanIds: [1, 2] }]);
  await waitFor(() => expect(screen.queryByRole('tab', { name: /^7A de 2026/u })).toBeNull());
  expect(await screen.findByText('Entrega por turma')).toBeTruthy();
});

it('devolver de um aluno só não pergunta; de vários, diz de quantos', async () => {
  school.give('HIS7-0001', 1, 1);
  school.give('MAT7-0001', 1, 2);
  school.give('HIS7-0002', 3, 3);
  await openClass();
  await choose('Devolver');
  await press('Marcar todos');
  await press('Devolver marcados');
  await waitFor(() => expect(question()).toContain('Devolver 3 livros de 2 alunos?'));
  await press('Cancelar');
  await press('Desmarcar todos');
  // The box beside the name takes all the student has.
  await userEvent.click(screen.getByRole('checkbox', { name: 'Devolver tudo de ANA LIMA' }));
  await press('Devolver marcados');
  await waitFor(() => expect(school.sent('return')).toEqual([{ loanIds: [1, 2] }]));
});

it('devolve só o que continua na tela, e diz quantos o servidor encerrou', async () => {
  school.give('HIS7-0001', 1, 1);
  school.give('HIS7-0002', 3, 2);
  await openClass();
  await choose('Devolver');
  await press('Marcar todos');
  expect(screen.getByText('2 marcados')).toBeTruthy();
  // Ana's book went on to another class: read again, this one no longer has it.
  Object.assign(school.copy('HIS7-0001'), { holder: 8, loanId: 50 });
  await again();
  expect(await screen.findByText('1 marcado')).toBeTruthy();
  // And someone else has just given Caio's back.
  Object.assign(school.copy('HIS7-0002'), { holder: null, status: 'disponivel' });
  await press('Devolver marcados');
  await waitFor(() => expect(said()).toBe('Devolvido: 0 livros.'));
  expect(school.sent('return')).toEqual([{ loanIds: [2] }]);
});

it('a câmera também marca o que volta', async () => {
  school.give('HIS7-0001', 1, 1);
  await openClass();
  await choose('Devolver');
  await press('Marcar com a câmera');
  const typed = await screen.findByRole('textbox', { name: 'Digitar código' });
  await userEvent.type(typed, 'mat71{Enter}');
  await waitFor(() => expect(noted()).toBe('MAT7-0001 não está com esta turma.'));
  await userEvent.type(typed, 'his71{Enter}');
  await waitFor(() => expect(noted()).toBe('HIS7-0001 · ANA LIMA'));
  await press('Fechar câmera');
  expect(await screen.findByText('1 marcado')).toBeTruthy();
});

it('da turma de um ano para a de outro: enquanto ela não chega, a anterior não se usa', async () => {
  school.classes.unshift({ row: eighth, kit, students: [8] });
  await openClass(/^8A/u);
  const blocked = () =>
    screen.getByRole('button', { name: 'Entregar com a câmera' }).closest('[inert]') !== null;
  expect(blocked()).toBe(false);
  school.waits['classes/2'] = new Promise(() => undefined);
  await choose(/^7A/u);
  // jsdom has no inert: the attribute is what the browser obeys.
  await waitFor(() => expect(blocked()).toBe(true));
  expect(screen.getByText('HUGO REIS')).toBeTruthy();
});

it('entregar outro exemplar do mesmo livro pergunta antes; o que o aluno já tem, não', async () => {
  await openDelivery();
  const typed = await screen.findByRole('textbox', { name: 'Digitar código' });
  await userEvent.type(typed, 'his71{Enter}');
  await waitFor(() => expect(noted()).toBe('HIS7-0001 → ANA LIMA'));
  await userEvent.type(typed, 'his71{Enter}');
  await waitFor(() => expect(school.sent('lend')).toHaveLength(2));
  expect(question()).toBeNull();
  await userEvent.type(typed, 'his79{Enter}');
  await waitFor(() => expect(question()).toContain('ANA LIMA já tem este livro'));
  await press('Cancelar');
  await waitFor(() => expect(noted()).toBe('HIS7-0009 não foi entregue.'));
  expect(school.holderOf('HIS7-0009')).toBeNull();
});

it('uma entrega é um pedido só: a turma muda na tela sem ser lida de novo', async () => {
  await openDelivery();
  await pause(50);
  school.asked = [];
  await userEvent.type(
    await screen.findByRole('textbox', { name: 'Digitar código' }),
    'his71{Enter}',
  );
  await waitFor(() => expect(noted()).toBe('HIS7-0001 → ANA LIMA'));
  await pause(50);
  expect(school.requests()).toEqual(['POST lend']);
  const given = within(screen.getByRole('list', { name: 'Kit do aluno' })).getAllByRole('listitem');
  expect(given.map((item) => item.textContent)).toEqual(['HIS entregue', 'MAT falta']);
  // Closed, the numbers of every class are read again.
  await press('Fechar câmera');
  await waitFor(() => expect(school.requests()).toContain('GET classes'));
});

it('o livro parado na frente da câmera conta uma vez, e não vai para o próximo aluno', async () => {
  await openDelivery();
  school.sight = 'HIS7-0001';
  await pause(2800);
  expect(school.sent('lend')).toHaveLength(1);
  await press(/^Próximo/u);
  await pause(2800);
  expect(question()).toBeNull();
  expect(school.sent('lend')).toHaveLength(1);
  expect(school.holderOf('HIS7-0001')).toBe('ANA LIMA');
});

it('dois livros à vista: um de cada', async () => {
  await openDelivery();
  school.sight = 'HIS7-0001 MAT7-0001';
  await waitFor(() => expect(school.holderOf('MAT7-0001')).toBe('ANA LIMA'));
  await pause(1200);
  expect(school.sent('lend')).toHaveLength(2);
});

it('a pergunta respondida com Cancelar não volta com o livro ainda à vista', async () => {
  school.give('HIS7-0001', 3, 7);
  await openDelivery();
  school.sight = 'HIS7-0001';
  await waitFor(() => expect(question()).toContain('CAIO DIAS'));
  // Longer than a label counts as the same one.
  await pause(2700);
  await press('Cancelar');
  await pause(700);
  expect(question()).toBeNull();
  expect(school.holderOf('HIS7-0001')).toBe('CAIO DIAS');
});

it('o livro que passa com uma pergunta aberta espera a resposta', async () => {
  school.give('HIS7-0001', 1, 1);
  await openDelivery();
  // Ana still needs the other book of the kit: she is the first one served.
  school.sight = 'HIS7-0009';
  await waitFor(() => expect(question()).toContain('ANA LIMA já tem'));
  school.sight = 'GEO8-0001';
  await pause(700);
  expect(question()).toContain('ANA LIMA já tem');
  await press('Entregar mesmo assim');
  await waitFor(() => expect(question()).toContain('GEO8-0001 é do 8º ano'));
  await press('Entregar mesmo assim');
  await waitFor(() =>
    expect([school.holderOf('HIS7-0009'), school.holderOf('GEO8-0001')]).toEqual([
      'ANA LIMA',
      'ANA LIMA',
    ]),
  );
});

it('sem internet por um instante, a turma continua na tela e o próximo livro é entregue', async () => {
  await openDelivery();
  school.forced['classes/2'] = [0, {}];
  await again();
  school.forced = {};
  await userEvent.type(
    await screen.findByRole('textbox', { name: 'Digitar código' }),
    'mat71{Enter}',
  );
  await waitFor(() => expect(noted()).toBe('MAT7-0001 → ANA LIMA'));
});

it('o leitor USB digita: o código cai no campo onde quer que o foco esteja', async () => {
  await openDelivery();
  screen.getByRole('button', { name: /^Próximo/u }).focus();
  await userEvent.keyboard('his71{Enter}');
  await waitFor(() => expect(school.holderOf('HIS7-0001')).toBe('ANA LIMA'));
});

it('quem saiu da escola não entra na entrega', async () => {
  await openDelivery();
  await userEvent.click(await screen.findByRole('button', { name: /Aluno$/u }));
  const names = (await screen.findAllByRole('option')).map((option) => option.textContent);
  expect(names).toEqual(['1. ANA LIMA', '2. CAIO DIAS']);
});

it('a lista do ano novo chega com a câmera aberta: a turma, agora do ano anterior, para de entregar', async () => {
  school.give('HIS7-0001', 1, 1);
  await openDelivery();
  school.classes = [
    { row: eighth, kit, students: [8] },
    { row: seventh(true), kit, students: [1, 3] },
  ];
  await again();
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(boxes()).toEqual(['Devolver HIS7-0001 de ANA LIMA']);
  // The class of the new year waits for its own press of the button.
  await choose(/^8A/u);
  expect(await screen.findByRole('button', { name: 'Entregar com a câmera' })).toBeTruthy();
  expect(screen.queryByRole('dialog')).toBeNull();
});

/** Three of the class's four books: Caio's mathematics is missing. */
const giveThree = () => {
  school.give('HIS7-0001', 1, 10);
  school.give('MAT7-0001', 1, 10);
  school.give('HIS7-0002', 3, 30);
};

it('todas as turmas: quanto do kit está entregue, a que terminou em verde', async () => {
  giveThree();
  render(<LibraryPage section="didaticos" />);
  const cells = async () =>
    [...(await screen.findByText('7º ANO A')).closest('tr')!.querySelectorAll('td, th')].map(
      (cell) => cell.textContent,
    );
  expect(await cells()).toEqual(['7º ANO A', '75%', '1', '3']);
  school.give('MAT7-0002', 3, 40);
  await again();
  await waitFor(async () => expect(await cells()).toEqual(['7º ANO A', '100%', '0', '4']));
  expect(screen.getByText('7º ANO A').closest('tr')!.dataset.tone).toBe('success');
});

it('o livro perdido não falta entregar: aparece como perdido, na turma e na lista', async () => {
  giveThree();
  school.copies.find((copy) => copy.code === 'HIS7-0001')!.status = 'perdido';
  await openClass();
  expect(row('ANA LIMA').textContent).toContain('1 perdido');
  expect(row('ANA LIMA').textContent).not.toMatch(/Falta|Completo/u);
  expect(screen.getByText('Falta 1 de 4 livros')).toBeTruthy();
  await choose('Todas as turmas');
  const line = (await screen.findByText('7º ANO A')).closest('tr')!;
  expect([...line.querySelectorAll('td, th')].map((cell) => cell.textContent)).toEqual([
    '7º ANO A',
    '75%',
    '1',
    '2',
  ]);
  // The camera begins with who still has something to receive.
  await choose(/^7A/u);
  await press('Entregar com a câmera');
  expect(await screen.findByRole('button', { name: /CAIO DIAS.*Aluno$/u })).toBeTruthy();
});

const type = async (code: string) =>
  userEvent.type(await screen.findByRole('textbox', { name: 'Digitar código' }), code + '{Enter}');
/** The student the camera is serving. */
const served = () => screen.getByRole('button', { name: /Aluno$/u }).textContent;

it('a câmera aberta de novo continua no mesmo aluno enquanto falta livro para ele', async () => {
  await openDelivery();
  await type('his71');
  await waitFor(() => expect(noted()).toBe('HIS7-0001 → ANA LIMA'));
  await press('Fechar câmera');
  await press('Entregar com a câmera');
  expect(served()).toContain('ANA LIMA');
  await type('mat71');
  await waitFor(() => expect(noted()).toBe('MAT7-0001 → ANA LIMA'));
  // Ana has them all: opened again, it goes to the next one.
  await press('Fechar câmera');
  await press('Entregar com a câmera');
  expect(served()).toContain('CAIO DIAS');
});

it('quem ainda está com livro de outra série não aparece como "Sem livros"', async () => {
  school.give('GEO8-0001', 3, 9);
  await openClass();
  expect(row('CAIO DIAS').textContent).toContain('Faltam 2');
  expect(row('CAIO DIAS').textContent).toContain('GEO8-0001');
  expect(row('ANA LIMA').textContent).toContain('Sem livros');
});

it('ir a "Entregar" e voltar não perde o que já foi marcado para devolver', async () => {
  school.give('HIS7-0001', 1, 1);
  school.give('HIS7-0002', 3, 2);
  await openClass();
  await choose('Devolver');
  await press('Marcar todos');
  await choose('Entregar');
  await choose('Devolver');
  expect(await screen.findByText('2 marcados')).toBeTruthy();
});

it('o literário no meio dos didáticos: diz onde ele é emprestado, sem pedir nada', async () => {
  await openDelivery();
  await type('lit42');
  await waitFor(() => expect(noted()).toBe('LIT-00042 é literário: use Emprestar.'));
  expect(school.sent('lend')).toEqual([]);
});

it('em "Devolver", cada matéria diz quantos livros faltam voltar', async () => {
  // Ana lost hers; Fabi left the school with one.
  school.give('HIS7-0001', 1, 1);
  school.copy('HIS7-0001').status = 'perdido';
  school.give('HIS7-0002', 3, 2);
  school.give('HIS7-0009', 6, 3);
  await openClass();
  const history = () => screen.getByRole('columnheader', { name: /^HIS/u }).textContent;
  expect(history()).toBe('HIS2');
  school.give('MAT7-0001', 6, 4);
  await again();
  await choose('Devolver');
  await waitFor(() =>
    expect(screen.getByRole('columnheader', { name: /^MAT/u }).textContent).toBe('MAT1'),
  );
  expect(history()).toBe('HIS2');
});

/** Holds the answer of a delivery until it is let go. */
const holdLend = () => {
  let go!: () => void;
  school.waits.lend = new Promise<void>((resolve) => {
    go = resolve;
  });
  return go;
};

it('o livro que chega com a câmera já fechada também entra na conta das turmas', async () => {
  await openDelivery();
  const go = holdLend();
  await type('his71');
  await waitFor(() => expect(school.sent('lend')).toHaveLength(1));
  await press('Fechar câmera');
  await pause(50);
  school.asked = [];
  go();
  await waitFor(() => expect(school.requests()).toContain('GET classes'));
  expect(row('ANA LIMA').textContent).toContain('Falta 1');
});

it('a pergunta sobre o último livro aparece mesmo com outra turma já aberta', async () => {
  school.classes.push({ row: eighth, kit: [], students: [8] });
  school.give('HIS7-0001', 3, 7);
  await openDelivery();
  const go = holdLend();
  await type('his71');
  await waitFor(() => expect(school.sent('lend')).toHaveLength(1));
  await press('Fechar câmera');
  await choose(/^8A/u);
  await screen.findByText('HUGO REIS');
  go();
  await waitFor(() => expect(question()).toContain('CAIO DIAS'));
  await press('Sim, trocar');
  await waitFor(() => expect(school.holderOf('HIS7-0001')).toBe('ANA LIMA'));
});

it('depois de "Sem conexão", o livro que ficou na frente da câmera é lido de novo', async () => {
  await openDelivery();
  school.forced.lend = [0, {}];
  school.sight = 'HIS7-0001';
  await waitFor(() => expect(noted()).toMatch(/^HIS7-0001: Sem conexão/u));
  school.forced = {};
  await waitFor(() => expect(school.holderOf('HIS7-0001')).toBe('ANA LIMA'), { timeout: 4000 });
  // Not in every picture: once, and once more.
  expect(school.sent('lend')).toHaveLength(2);
});

it('um pedido sem resposta não segura os próximos livros', async () => {
  const limit = new AbortController();
  const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(limit.signal);
  await openDelivery();
  school.waits.lend = new Promise(() => undefined);
  await type('his71');
  await waitFor(() => expect(school.sent('lend')).toHaveLength(1));
  delete school.waits.lend;
  await type('mat71');
  limit.abort();
  await waitFor(() => expect(school.holderOf('MAT7-0001')).toBe('ANA LIMA'));
  expect(timeout).toHaveBeenCalledWith(10_000);
  timeout.mockRestore();
});

it('o livro lido sem conexão continua sendo de quem estava na vez, depois de "Próximo"', async () => {
  await openDelivery();
  school.forced.lend = [0, {}];
  school.sight = 'HIS7-0001';
  await waitFor(() => expect(noted()).toMatch(/^HIS7-0001: Sem conexão/u));
  await press(/^Próximo/u);
  school.forced = {};
  // Never out of sight: it is the book of the student before.
  await waitFor(() => expect(school.holderOf('HIS7-0001')).toBe('ANA LIMA'), { timeout: 6000 });
  expect(school.sent('lend')).toHaveLength(2);
});

it('dois livros à vista e a resposta demorada de um: nenhum é lido duas vezes', async () => {
  await openDelivery();
  school.sight = 'HIS7-0001';
  await waitFor(() => expect(school.holderOf('HIS7-0001')).toBe('ANA LIMA'));
  const go = holdLend();
  school.sight = 'HIS7-0001 MAT7-0001';
  await waitFor(() => expect(school.sent('lend')).toHaveLength(2));
  // Longer than a label counts as the same one: the first is not looked at meanwhile.
  await pause(2800);
  delete school.waits.lend;
  go();
  await waitFor(() => expect(school.holderOf('MAT7-0001')).toBe('ANA LIMA'));
  await pause(600);
  expect(school.sent('lend')).toHaveLength(2);
});

it('a recusa é dita uma vez, com a etiqueta ainda à vista', async () => {
  const vibrate = vi.fn();
  Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate });
  await openDelivery();
  school.sight = 'HIS7-0777';
  await waitFor(() => expect(noted()).toBe('HIS7-0777: Nenhum livro com esse código.'));
  await pause(3200);
  expect(school.sent('lend')).toHaveLength(1);
  expect(vibrate).toHaveBeenCalledTimes(1);
});

it('duas entregas ao mesmo tempo: a pergunta de uma não toma o lugar da outra', async () => {
  const geography = { id: 5, name: 'GEOGRAFIA 8º ANO', subject: 'GEO' };
  school.classes.push({ row: eighth, kit: [geography], students: [8] });
  school.give('HIS7-0009', 3, 7);
  await openDelivery();
  const go = holdLend();
  await type('his79');
  await waitFor(() => expect(school.sent('lend')).toHaveLength(1));
  await press('Fechar câmera');
  await choose(/^8A/u);
  await screen.findByText('HUGO REIS');
  await press('Entregar com a câmera');
  await screen.findByRole('dialog', { name: 'Entregar didáticos' });
  await type('his72');
  delete school.waits.lend;
  go();
  await waitFor(() => expect(question()).toContain('HIS7-0009'));
  await press('Sim, trocar');
  await waitFor(() => expect(question()).toContain('HIS7-0002'));
  await press('Entregar mesmo assim');
  await waitFor(() =>
    expect([school.holderOf('HIS7-0009'), school.holderOf('HIS7-0002')]).toEqual([
      'ANA LIMA',
      'HUGO REIS',
    ]),
  );
});

it('a turma que ainda não chegou não mostra os alunos de outra com o nome dela', async () => {
  school.classes.push({ row: eighth, kit: [], students: [8] });
  await openClass();
  await choose('Todas as turmas');
  await screen.findByText('Entrega por turma');
  let answer!: () => void;
  school.waits['classes/6'] = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await choose(/^8A/u);
  await pause(100);
  expect(screen.queryByText('ANA LIMA')).toBeNull();
  answer();
  expect(await screen.findByText('HUGO REIS')).toBeTruthy();
});

it('o livro marcado que se perdeu sai da conta dos marcados', async () => {
  school.give('HIS7-0001', 1, 1);
  school.give('MAT7-0001', 1, 2);
  await openClass();
  await choose('Devolver');
  await press('Devolver HIS7-0001 de ANA LIMA');
  school.copy('HIS7-0001').status = 'perdido';
  await again();
  await waitFor(() => expect(boxes()).toEqual(['Devolver MAT7-0001 de ANA LIMA']));
  const everything = screen.getByRole<HTMLInputElement>('checkbox', {
    name: 'Devolver tudo de ANA LIMA',
  });
  expect(everything.checked).toBe(false);
  await userEvent.click(everything);
  expect(document.querySelector('.desk-float strong')?.textContent).toBe('1 marcado');
});
