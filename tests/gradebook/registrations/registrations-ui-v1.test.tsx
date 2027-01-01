// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  RegistrationsRequestV1,
  RegistrationsResponseV1,
} from '../../../shared/gradebook-contracts/registrations/registrations-v1';
import { requestRegistrationsV1 } from '../../../src/features/gradebook/registrations/registrations-client-v1';
import {
  RegistrationsPageV1,
  forgetRegistrationsV1,
} from '../../../src/features/gradebook/registrations/registrations-page-v1';
import { forgetStudentRecordsV1 } from '../../../src/features/gradebook/records/student-records-read-v1';
import { publishBancoYearV1 } from '../../../src/platform/banco-year-v1';
import {
  useRegistrationsPendingCountV1,
  useRegistrationsPendingReaderV1,
} from '../../../src/platform/registrations-pending-v1';

vi.mock('../../../src/features/gradebook/registrations/registrations-client-v1', () => ({
  requestRegistrationsV1: vi.fn(),
}));
vi.mock('../../../src/features/student-photos/linked-student-photo-avatar-v1', () => ({
  LinkedStudentPhotoAvatarV1: () => null,
}));
vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: bancoYear, epoch: 1, clearAuthorization: vi.fn() }),
}));
let bancoYear = 2026;

// Invented classes: 6A with nobody registered, 6B with everyone, 6C in part, 6D with nobody active
// and 6E with three students, nobody registered.
let marks: Record<number, boolean | null>;
let roster: Record<number, number[]>;
const NAMES: Record<number, string> = {
  1: 'ALUNO SINTETICO UM',
  2: 'ALUNO SINTETICO DOIS',
  3: 'ALUNO SINTETICO TRES',
  4: 'ALUNO SINTETICO QUATRO',
  5: 'ALUNO NOVO',
  6: 'ALUNO SINTETICO SEIS',
  7: 'ALUNO SINTETICO SETE',
  8: 'ALUNO SINTETICO OITO',
};
const CLASSES = [
  [10, '6A', '6º ANO A'],
  [11, '6B', '6º ANO B'],
  [12, '6C', '6º ANO C'],
  [13, '6D', '6º ANO D'],
  [14, '6E', '6º ANO E'],
] as const;
let failSave = false;
/** "Não reprova" (1) or Assistido (2). */
let schoolMarks: Record<number, 1 | 2 | null>;
/** The numbers of each class, by student: in the order of the list, unless a test says otherwise. */
let numbers: Record<number, Record<number, number>>;
let reorganizable = false;
/** What the year before says of who has no mark of their own (from 2027 on). */
let inherited: Record<number, boolean>;
const markOf = (id: number) => marks[id] ?? inherited[id] ?? null;
const fromTheYearBefore = (id: number) => (marks[id] ?? null) === null && markOf(id) !== null;
/** By hand only where it changes what is read, as the server writes it. */
function write(id: number, value: boolean | null) {
  if (value === null || markOf(id) !== value) marks[id] = value;
}
const numberOf = (classId: number, id: number) =>
  numbers[classId]?.[id] ?? roster[classId]!.indexOf(id) + 1;
const students = (classId: number) =>
  roster[classId]!.map((id) => ({
    id,
    number: numberOf(classId, id),
    name: NAMES[id]!,
    value: markOf(id),
    inherited: fromTheYearBefore(id),
    ...(schoolMarks[id] ? { mark: schoolMarks[id] } : {}),
  })).sort((one, other) => one.number - other.number);
/** Who changes number once each class is in alphabetical order. */
const reorganized = (classId: number | null) =>
  CLASSES.flatMap(([id, , name]) => {
    if (classId !== null && id !== classId) return [];
    const changes = students(id)
      .sort((one, other) => one.name.localeCompare(other.name))
      .map((item, index) => ({ name: item.name, from: item.number, to: index + 1 }))
      .filter((item) => item.from !== item.to);
    return changes.length ? [{ id, name, changes }] : [];
  });
const digestOf = (classId: number | null) =>
  JSON.stringify(reorganized(classId)).length.toString(16).padStart(64, '0');
function answer(request: RegistrationsRequestV1): RegistrationsResponseV1 {
  if (request.operation === 'classes')
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'classes',
      year: 2026,
      reorganizable,
      classes: CLASSES.map(([id, label, name]) => ({
        id,
        label,
        name,
        total: roster[id]!.filter((student) => !schoolMarks[student]).length,
        registered: roster[id]!.filter(
          (student) => !schoolMarks[student] && markOf(student) !== null,
        ).length,
      })),
    };
  if (request.operation === 'students')
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'students',
      year: 2026,
      classId: request.classId,
      students: students(request.classId),
    };
  if (request.operation === 'reorganize-preview')
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'reorganize-preview',
      year: 2026,
      classId: request.classId,
      digest: digestOf(request.classId),
      classes: reorganized(request.classId),
    };
  if (failSave) return { contractVersion: 1, state: 'unavailable' };
  if (request.operation === 'roll')
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'roll',
      year: 2026,
      classId: request.classId,
      students: students(request.classId).map(({ number, name }) => ({ number, name })),
    };
  if (request.operation === 'reorganize') {
    if (request.digest !== digestOf(request.classId))
      return { contractVersion: 1, state: 'conflict' };
    for (const { id, changes } of reorganized(request.classId))
      for (const student of students(id)) {
        const change = changes.find((item) => item.name === student.name);
        numbers[id] = { ...numbers[id], [student.id]: change?.to ?? student.number };
      }
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'reorganize',
      year: 2026,
      classId: request.classId,
    };
  }
  if (request.operation === 'save-class') {
    for (const id of roster[request.classId]!) write(id, request.value);
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'save-class',
      year: 2026,
      classId: request.classId,
      students: students(request.classId),
    };
  }
  if (request.operation === 'mark') {
    schoolMarks[request.studentId] = request.mark;
    const classId = CLASSES.find(([id]) => roster[id]!.includes(request.studentId))![0];
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'mark',
      year: bancoYear,
      studentId: request.studentId,
      classId,
      students: students(classId),
    };
  }
  write(request.studentId, request.value);
  return {
    contractVersion: 1,
    state: 'ready',
    operation: 'save',
    year: 2026,
    studentId: request.studentId,
    value: markOf(request.studentId),
    inherited: fromTheYearBefore(request.studentId),
  };
}
beforeEach(() => {
  marks = { 1: null, 2: true, 3: false, 4: true, 6: null, 7: null, 8: null };
  roster = { 10: [1], 11: [2], 12: [3, 1], 13: [], 14: [6, 7, 8] };
  failSave = false;
  numbers = {};
  reorganizable = false;
  inherited = {};
  schoolMarks = {};
  vi.mocked(requestRegistrationsV1).mockImplementation(async (request) => answer(request));
});
afterEach(() => {
  cleanup();
  // Cleared, not reset: what the page still asks as it closes has an answer.
  vi.mocked(requestRegistrationsV1).mockClear();
  vi.unstubAllGlobals();
  // Each test opens with nothing in the page's memory.
  forgetRegistrationsV1();
  forgetStudentRecordsV1();
  bancoYear = 2026;
});
const classButton = (label: string) =>
  screen
    .getAllByRole('button')
    .find((item) => item.querySelector('.class-button__label')?.textContent === label)!;
/** How much of the class is registered, as its button shows it. */
const coverageOf = (label: string) =>
  classButton(label).querySelector('[data-coverage]')?.getAttribute('data-coverage') ?? null;
const coverage = () => CLASSES.map(([, label]) => [label, coverageOf(label)]);
const sent = (operation: RegistrationsRequestV1['operation']) =>
  vi
    .mocked(requestRegistrationsV1)
    .mock.calls.map(([request]) => request)
    .filter((request) => request.operation === operation);
type ColumnV1 = 'Aprovado' | 'Não aprovado';
const columnButton = (action: 'Marcar' | 'Desmarcar', mark: ColumnV1) =>
  screen.getByRole('button', {
    name: `${action} todos: ${mark} no conselho anterior`,
  }) as HTMLButtonElement;
const all = (mark: ColumnV1) => columnButton('Marcar', mark);
const unmarkAll = (mark: ColumnV1) => columnButton('Desmarcar', mark);

it('reads again on coming back only what changed, and what it wrote', async () => {
  let stamp = '7';
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ contractVersion: 1, state: 'stamp', stamp, grades: stamp })),
  );
  const user = userEvent.setup();
  const view = render(<RegistrationsPageV1 />);
  await user.click(await waitFor(() => classButton('6E')));
  await screen.findAllByText('ALUNO SINTETICO SEIS');
  const comeBack = async () => {
    view.rerender(<RegistrationsPageV1 isActive={false} />);
    view.rerender(<RegistrationsPageV1 />);
    await new Promise((resolve) => setTimeout(resolve, 50));
  };
  const reads = () => [sent('classes').length, sent('students').length];
  const first = reads();
  // The same data: nothing of Cadastros is read again.
  await comeBack();
  expect(reads()).toEqual(first);
  // Another class and back: the one read before is on screen at once, and not read again.
  await user.click(classButton('6A'));
  await screen.findAllByText('ALUNO SINTETICO UM');
  const withOther = reads();
  await user.click(classButton('6E'));
  expect(screen.getAllByText('ALUNO SINTETICO SEIS').length).toBeGreaterThan(0);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(reads()).toEqual(withOther);
  // The Banco changed (an import, another person): the classes and the class open are read again.
  stamp = '8';
  await comeBack();
  await waitFor(() => expect(reads()).toEqual([withOther[0]! + 1, withOther[1]! + 1]));
}, 15_000);

it("counts for its tab who has no mark yet, in the Banco's year", async () => {
  bancoYear = 2027;
  const count = renderHook(() => useRegistrationsPendingCountV1());
  vi.useFakeTimers();
  try {
    renderHook(() => useRegistrationsPendingReaderV1(true, ''));
    act(() => publishBancoYearV1(bancoYear));
    await act(() => vi.advanceTimersByTimeAsync(3_000));
  } finally {
    vi.useRealTimers();
  }
  expect(sent('classes')).toEqual([{ contractVersion: 1, operation: 'classes', year: 2027 }]);
  expect(count.result.current).toBe(5);
  // The page itself says it again as it reads and marks.
  marks[1] = true;
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(count.result.current).toBe(3));
});

it('shows on each class how much of it is registered, and says it aloud', async () => {
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6A')).toBeTruthy());
  expect(coverage()).toEqual([
    ['6A', 'none'],
    ['6B', 'complete'],
    ['6C', 'partial'],
    ['6D', null],
    ['6E', 'none'],
  ]);
  // Who is still without a mark, in a number; nothing but the check once nobody is.
  expect(classButton('6E').textContent).toBe('6E3');
  expect(classButton('6B').textContent).toBe('6B');
  expect(classButton('6C').getAttribute('aria-label')).toBe('6C, 6º ANO C: 1 de 2 cadastrados');
});

it('opens the class as a card, with its counts beside the classes', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6C')).toBeTruthy());
  await user.click(classButton('6C'));
  const card = await screen.findByRole('article', { name: '6º ANO C' });
  expect(within(card).getByText('1 de 2 cadastrados')).toBeTruthy();
  expect(within(card).getByText('2 alunos')).toBeTruthy();
  expect(card.getAttribute('data-coverage')).toBe('partial');
  expect(screen.getByRole('group', { name: 'Resumo da turma' }).textContent).toBe(
    '2alunos0aprovados1não aprovado1sem cadastro',
  );
});

it('opens on the first class with someone still without a mark, and the others behind it', async () => {
  marks = { ...marks, 1: true };
  const user = userEvent.setup();
  const view = render(<RegistrationsPageV1 />);
  // 6A, 6B and 6C are done and 6D has nobody: 6E is the last of the five.
  await screen.findByRole('article', { name: '6º ANO E' });
  const behind = () =>
    [
      ...view.container.querySelectorAll<HTMLElement>(
        ".card-pile:not([data-motion='leave']) > .registrations-card__behind",
      ),
    ].map(({ dataset }) => `${dataset.side} ${dataset.depth}`);
  expect(behind()).toEqual(['before 2', 'before 1']);
  // The class chosen stays open; come back to, a class that is done gives its place.
  await user.click(classButton('6B'));
  await screen.findByRole('article', { name: '6º ANO B' });
  expect(behind()).toEqual(['after 2', 'before 1', 'after 1']);
  view.rerender(<RegistrationsPageV1 isActive={false} />);
  view.rerender(<RegistrationsPageV1 />);
  await screen.findByRole('article', { name: '6º ANO E' });
});

it('keeps the class pressed while the opening is still being checked', async () => {
  const user = userEvent.setup();
  const view = render(<RegistrationsPageV1 />);
  await screen.findByRole('article', { name: '6º ANO A' });
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  vi.mocked(requestRegistrationsV1).mockImplementation(async (request) => {
    await held;
    return answer(request);
  });
  view.rerender(<RegistrationsPageV1 isActive={false} />);
  view.rerender(<RegistrationsPageV1 />);
  // 6B has nobody without a mark: it is the person's choice all the same.
  await user.click(classButton('6B'));
  release();
  await screen.findByRole('article', { name: '6º ANO B' });
  expect(classButton('6B').getAttribute('aria-pressed')).toBe('true');
});

it('asks for a class when nobody is left without a mark', async () => {
  marks = { 1: true, 2: true, 3: false, 4: true, 6: true, 7: true, 8: false };
  render(<RegistrationsPageV1 />);
  expect(await screen.findByText('Escolha uma turma para abrir os cadastros')).toBeTruthy();
});

it('shows nothing in the place of the first class while it is read, and then the card', async () => {
  const user = userEvent.setup();
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  vi.mocked(requestRegistrationsV1).mockImplementation(async (request) => {
    if (request.operation !== 'classes') await held;
    return answer(request);
  });
  const { container } = render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6C')).toBeTruthy());
  await user.click(classButton('6C'));
  // No white card first: the class arrives as the others do.
  expect(container.querySelector('.registrations-card')).toBeNull();
  release();
  expect(await screen.findByRole('article', { name: '6º ANO C' })).toBeTruthy();
});

it('marks a student, clears the mark by pressing it again, and moves the count along', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6C')).toBeTruthy());
  await user.click(classButton('6C'));
  const group = await screen.findByLabelText('Conselho anterior: ALUNO SINTETICO UM');
  await user.click(within(group).getByRole('radio', { name: 'Aprovado no conselho anterior' }));
  await waitFor(() => expect(coverageOf('6C')).toBe('complete'));
  // The line wears its mark's colour.
  expect(group.closest('li')?.getAttribute('data-mark')).toBe('yes');
  expect(sent('save')).toContainEqual({
    contractVersion: 1,
    operation: 'save',
    year: 2026,
    studentId: 1,
    value: true,
  });
  // Pressing the marked one again clears it: no mark at all.
  await user.click(within(group).getByRole('radio', { name: 'Aprovado no conselho anterior' }));
  await waitFor(() => expect(marks[1]).toBeNull());
  await waitFor(() => expect(coverageOf('6C')).toBe('partial'));
  expect(group.closest('li')?.hasAttribute('data-mark')).toBe(false);
});

it('turns a complete class yellow when a new student comes in', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(coverageOf('6B')).toBe('complete'));
  roster = { ...roster, 11: [2, 5] };
  marks[5] = null;
  // Any reading after the Relação brought the student: here, choosing the class.
  await user.click(classButton('6B'));
  await waitFor(() => expect(coverageOf('6B')).toBe('partial'));
});

it('puts the mark back and offers to try again when it could not be saved', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  const group = await screen.findByLabelText('Conselho anterior: ALUNO SINTETICO UM');
  failSave = true;
  await user.click(within(group).getByRole('radio', { name: 'Não aprovado no conselho anterior' }));
  expect(await screen.findByText('Não foi possível salvar.')).toBeTruthy();
  const no = within(group).getByRole('radio', { name: 'Não aprovado no conselho anterior' });
  expect(no.getAttribute('aria-checked')).toBe('false');
  expect(coverageOf('6A')).toBe('none');
  failSave = false;
  await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await waitFor(() => expect(marks[1]).toBe(false));
  await waitFor(() => expect(coverageOf('6A')).toBe('complete'));
});

it('marks the whole class at once from the head of a column, without asking when nothing is lost', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6E')).toBeTruthy());
  await user.click(classButton('6E'));
  await screen.findByRole('article', { name: '6º ANO E' });
  expect(all('Aprovado').disabled).toBe(false);
  await user.click(all('Aprovado'));
  await waitFor(() => expect(coverageOf('6E')).toBe('complete'));
  expect(screen.queryByRole('alertdialog')).toBeNull();
  // One write for the class, not one for each student.
  expect(sent('save-class')).toEqual([
    {
      contractVersion: 1,
      operation: 'save-class',
      year: 2026,
      classId: 14,
      value: true,
      marked: true,
    },
  ]);
  expect(sent('save')).toEqual([]);
  expect([marks[6], marks[7], marks[8]]).toEqual([true, true, true]);
  // That side now offers to take the mark back; the other side still offers its own.
  expect(unmarkAll('Aprovado').disabled).toBe(false);
  expect(all('Não aprovado').disabled).toBe(false);
  expect(screen.getByText('3 de 3 cadastrados')).toBeTruthy();
});

it('asks before the whole class changes marks it already has, and leaves them when cancelled', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6C')).toBeTruthy());
  await user.click(classButton('6C'));
  await screen.findByRole('article', { name: '6º ANO C' });
  // One student is in the other column: marking all would change that mark.
  await user.click(all('Aprovado'));
  const asked = await screen.findByRole('alertdialog');
  expect(within(asked).getByText('Trocar a marcação de 1 aluno?')).toBeTruthy();
  await user.click(within(asked).getByRole('button', { name: 'Cancelar' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  expect(sent('save-class')).toEqual([]);
  expect(marks[3]).toBe(false);
  await user.click(all('Aprovado'));
  await user.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Marcar todos' }),
  );
  await waitFor(() => expect([marks[3], marks[1]]).toEqual([true, true]));
  await waitFor(() => expect(coverageOf('6C')).toBe('complete'));
});

it('unmarks the whole class from the side every student has, at once and without asking', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6B')).toBeTruthy());
  await user.click(classButton('6B'));
  await screen.findByRole('article', { name: '6º ANO B' });
  // Everyone is approved: that side offers to unmark, the other one to mark.
  expect(all('Não aprovado').disabled).toBe(false);
  await user.click(unmarkAll('Aprovado'));
  await waitFor(() => expect(marks[2]).toBeNull());
  // One more press gives the marks back, so nothing was asked.
  expect(screen.queryByRole('alertdialog')).toBeNull();
  expect(sent('save-class')).toEqual([
    {
      contractVersion: 1,
      operation: 'save-class',
      year: 2026,
      classId: 11,
      value: null,
      marked: true,
    },
  ]);
  await waitFor(() => expect(coverageOf('6B')).toBe('none'));
  expect(all('Aprovado').disabled).toBe(false);
});

it('offers nothing on either side of a class without students', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6D')).toBeTruthy());
  await user.click(classButton('6D'));
  await screen.findByRole('article', { name: '6º ANO D' });
  expect(all('Aprovado').disabled).toBe(true);
  expect(all('Não aprovado').disabled).toBe(true);
});

it('keeps the class as it was and offers to try again when the whole class could not be saved', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6E')).toBeTruthy());
  await user.click(classButton('6E'));
  await screen.findByRole('article', { name: '6º ANO E' });
  failSave = true;
  await user.click(all('Não aprovado'));
  expect(await screen.findByText('Não foi possível salvar.')).toBeTruthy();
  expect(coverageOf('6E')).toBe('none');
  expect(all('Não aprovado').disabled).toBe(false);
  failSave = false;
  await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await waitFor(() => expect([marks[6], marks[7], marks[8]]).toEqual([false, false, false]));
  await waitFor(() => expect(coverageOf('6E')).toBe('complete'));
});

/** The class open as a card, by its name. */
async function openClass(label: string, name: string) {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton(label)).toBeTruthy());
  await user.click(classButton(label));
  return { user, card: await screen.findByRole('article', { name }) };
}
/** Each line of the class: number and name. */
const linesOf = (card: HTMLElement) =>
  within(card)
    .getAllByRole('listitem')
    .map((line) => line.querySelector('.registrations-row__student')?.textContent);

it('the mark of the year before is corrected on the other side, and comes back when that is taken back', async () => {
  inherited = { 6: true };
  const { user } = await openClass('6E', '6º ANO E');
  const mark = (name: string) =>
    within(screen.getByLabelText('Conselho anterior: ALUNO SINTETICO SEIS')).getByRole('radio', {
      name: `${name} no conselho anterior`,
    });
  const chosen = () =>
    (['Aprovado', 'Não aprovado'] as const).filter(
      (name) => mark(name).getAttribute('aria-checked') === 'true',
    );
  expect(chosen()).toEqual(['Aprovado']);
  expect(classButton('6E').textContent).toBe('6E2');
  // Pressing it again is not a way to take it back: nobody made it here.
  await user.click(mark('Aprovado'));
  expect(chosen()).toEqual(['Aprovado']);
  expect(sent('save')).toEqual([]);
  await user.click(mark('Não aprovado'));
  await waitFor(() => expect(marks[6]).toBe(false));
  expect(chosen()).toEqual(['Não aprovado']);
  expect(classButton('6E').textContent).toBe('6E2');
  await user.click(mark('Não aprovado'));
  await waitFor(() => expect(marks[6]).toBeNull());
  await waitFor(() => expect(chosen()).toEqual(['Aprovado']));
  expect(classButton('6E').textContent).toBe('6E2');
});

it('offers to unmark the whole class only while some mark was made by hand', async () => {
  inherited = { 6: false, 7: false, 8: false };
  const { user } = await openClass('6E', '6º ANO E');
  // The whole class is "Não aprovado" by the year before: nothing to mark, nor to take back.
  expect(all('Não aprovado').disabled).toBe(true);
  expect(all('Aprovado').disabled).toBe(false);
  const student = within(screen.getByLabelText('Conselho anterior: ALUNO SINTETICO SEIS'));
  await user.click(student.getByRole('radio', { name: 'Aprovado no conselho anterior' }));
  await waitFor(() => expect(marks[6]).toBe(true));
  expect(all('Não aprovado').disabled).toBe(false);
  await user.click(student.getByRole('radio', { name: 'Não aprovado no conselho anterior' }));
  await waitFor(() => expect(marks[6]).toBe(false));
  await user.click(unmarkAll('Não aprovado'));
  await waitFor(() => expect(marks[6]).toBeNull());
  await waitFor(() => expect(all('Não aprovado').disabled).toBe(true));
  expect(classButton('6E').textContent).toBe('6E');
});

it('shows the number of each student, and prints the list of the class', async () => {
  numbers = { 14: { 6: 7, 7: 2, 8: 3 } };
  const print = vi.fn();
  vi.stubGlobal('print', print);
  const { user, card } = await openClass('6E', '6º ANO E');
  expect(linesOf(card)).toEqual([
    '2ALUNO SINTETICO SETE',
    '3ALUNO SINTETICO OITO',
    '7ALUNO SINTETICO SEIS',
  ]);
  // The Relação gives the numbers of this year: nothing here changes them.
  expect(within(card).queryByRole('button', { name: 'Reorganizar chamada' })).toBeNull();
  await user.click(within(card).getByRole('button', { name: 'Imprimir lista' }));
  await waitFor(() => expect(print).toHaveBeenCalledTimes(1));
  const paper = () => document.querySelector('body > .record-print--roll');
  expect(paper()?.querySelector('header')?.textContent).toBe('6º ANO E2026');
  expect([...paper()!.querySelectorAll('tbody tr')].map((line) => line.textContent)).toEqual([
    '2ALUNO SINTETICO SETE',
    '3ALUNO SINTETICO OITO',
    '7ALUNO SINTETICO SEIS',
  ]);
  fireEvent(window, new Event('afterprint'));
  await waitFor(() => expect(paper()).toBeNull());
});

it('says when the list could not be read, and prints it on asking again', async () => {
  const print = vi.fn();
  vi.stubGlobal('print', print);
  const { user } = await openClass('6E', '6º ANO E');
  failSave = true;
  await user.click(screen.getByRole('button', { name: 'Imprimir lista' }));
  expect(await screen.findByText('Não foi possível imprimir.')).toBeTruthy();
  failSave = false;
  await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await waitFor(() => expect(print).toHaveBeenCalledTimes(1));
  expect(screen.queryByText('Não foi possível imprimir.')).toBeNull();
  fireEvent(window, new Event('afterprint'));
});

describe('reorganizing the roll call', () => {
  const dialog = () => screen.getByRole('alertdialog', { name: 'Reorganizar chamada' });
  const confirm = () =>
    within(dialog()).getByRole('button', { name: 'Reorganizar' }) as HTMLButtonElement;
  const changes = () =>
    within(dialog())
      .queryAllByRole('listitem')
      .map((line) => [...line.children].map((part) => part.textContent).join(': '));
  async function openWindow() {
    const opened = await openClass('6E', '6º ANO E');
    await opened.user.click(screen.getByRole('button', { name: 'Reorganizar chamada' }));
    await screen.findByRole('alertdialog');
    return opened;
  }
  beforeEach(() => {
    reorganizable = true;
    numbers = { 14: { 6: 1, 7: 2, 8: 3 }, 12: { 1: 1, 3: 2 } };
  });

  it('shows who changes number and only then does it', async () => {
    const { user, card } = await openWindow();
    await waitFor(() =>
      expect(changes()).toEqual([
        'ALUNO SINTETICO OITO: de 3 para 1',
        'ALUNO SINTETICO SEIS: de 1 para 2',
        'ALUNO SINTETICO SETE: de 2 para 3',
      ]),
    );
    expect(
      within(dialog()).getByText('O que já foi impresso fica com o número antigo.'),
    ).toBeTruthy();
    expect(sent('reorganize')).toEqual([]);
    await user.click(confirm());
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(sent('reorganize')).toEqual([
      expect.objectContaining({ operation: 'reorganize', year: 2026, classId: 14 }),
    ]);
    await waitFor(() =>
      expect(linesOf(card)).toEqual([
        '1ALUNO SINTETICO OITO',
        '2ALUNO SINTETICO SEIS',
        '3ALUNO SINTETICO SETE',
      ]),
    );
  });

  it('takes every class at once, showing each one that changes', async () => {
    const { user } = await openWindow();
    await user.click(within(dialog()).getByRole('radio', { name: 'Todas as turmas' }));
    await waitFor(() => expect(changes()).toHaveLength(5));
    expect(
      within(dialog())
        .getAllByRole('region')
        .map((item) => item.getAttribute('aria-label')),
    ).toEqual(['6º ANO C', '6º ANO E']);
    await user.click(confirm());
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(sent('reorganize')).toEqual([expect.objectContaining({ classId: null })]);
  });

  it('shows every class it changes, one the page has not read yet included', async () => {
    const { user } = await openWindow();
    vi.mocked(requestRegistrationsV1).mockImplementation(async (request) => {
      const read = answer(request);
      return read.state === 'ready' && read.operation === 'reorganize-preview'
        ? {
            ...read,
            classes: [
              { id: 99, name: '9º ANO A', changes: [{ name: 'ALUNO NOVO', from: 2, to: 1 }] },
            ],
          }
        : read;
    });
    await user.click(within(dialog()).getByRole('radio', { name: 'Todas as turmas' }));
    await waitFor(() => expect(changes()).toEqual(['ALUNO NOVO: de 2 para 1']));
    expect(within(dialog()).getByRole('region', { name: '9º ANO A' })).toBeTruthy();
  });

  it('has nothing to confirm when the roll call is already in order', async () => {
    numbers = { 14: { 8: 1, 6: 2, 7: 3 } };
    const { user } = await openWindow();
    expect(await within(dialog()).findByText('A chamada já está em ordem.')).toBeTruthy();
    expect(confirm().disabled).toBe(true);
    await user.click(within(dialog()).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(sent('reorganize')).toEqual([]);
  });

  it('shows the new change when the roll call changed before the confirmation', async () => {
    const { user } = await openWindow();
    await waitFor(() => expect(changes()).toHaveLength(3));
    // Somebody else reorganized it, and a student arrived.
    roster = { ...roster, 14: [6, 7, 8, 5] };
    marks[5] = null;
    numbers = { 14: { 8: 1, 6: 2, 7: 3, 5: 4 } };
    await user.click(confirm());
    expect((await within(dialog()).findByRole('alert')).textContent).toBe(
      'A chamada mudou. Confira de novo.',
    );
    await waitFor(() => expect(changes()).toContain('ALUNO NOVO: de 4 para 1'));
    expect(numbers[14]).toEqual({ 8: 1, 6: 2, 7: 3, 5: 4 });
    await user.click(confirm());
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(numbers[14]).toEqual({ 5: 1, 8: 2, 6: 3, 7: 4 });
  });

  it('stays open when it could not be done, to be asked again', async () => {
    const { user } = await openWindow();
    await waitFor(() => expect(changes()).toHaveLength(3));
    failSave = true;
    await user.click(confirm());
    expect((await within(dialog()).findByRole('alert')).textContent).toBe(
      'Não foi possível reorganizar.',
    );
    failSave = false;
    await user.click(confirm());
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });
});

describe('"Não reprova" e Assistido', () => {
  const open = async (label: string) => {
    const user = userEvent.setup();
    render(<RegistrationsPageV1 />);
    const button = await waitFor(() => classButton(label));
    // The first class with someone still without a mark is open already.
    if (button.getAttribute('aria-pressed') !== 'true') await user.click(button);
    return user;
  };
  const row = (name: string) => screen.getByText(name).closest('li')!;

  it('is marked in its own window; the previous Conselho is no longer asked about the student', async () => {
    bancoYear = 2027;
    const user = await open('6E');
    await screen.findByText('ALUNO SINTETICO SEIS');
    expect(classButton('6E').textContent).toContain('3');
    await user.click(screen.getByRole('button', { name: 'Não reprova e Assistido' }));
    const dialog = await screen.findByRole('dialog');
    const seven = within(dialog).getByRole('radiogroup', { name: 'ALUNO SINTETICO SETE' });
    await user.click(within(seven).getByRole('radio', { name: 'Não reprova' }));
    expect(sent('mark')).toEqual([
      { contractVersion: 1, operation: 'mark', year: 2027, studentId: 7, mark: 1 },
    ]);
    await waitFor(() =>
      expect(
        within(seven).getByRole('radio', { name: 'Não reprova' }).getAttribute('aria-checked'),
      ).toBe('true'),
    );
    // Assistido instead, and then neither.
    await user.click(within(seven).getByRole('radio', { name: 'Assistido' }));
    await waitFor(() => expect(schoolMarks[7]).toBe(2));
    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    // In the class the student has the mark in the place of the two answers, and counts no more.
    expect(within(row('ALUNO SINTETICO SETE')).getByText('Assistido')).toBeTruthy();
    expect(within(row('ALUNO SINTETICO SETE')).queryByRole('radio')).toBeNull();
    expect(classButton('6E').textContent).toContain('2');
    await user.click(all('Aprovado'));
    await waitFor(() => expect(coverageOf('6E')).toBe('complete'));
    expect(screen.getByText('ALUNO SINTETICO SETE')).toBeTruthy();
  });

  it('offers to try again when it could not be saved', async () => {
    bancoYear = 2027;
    const user = await open('6A');
    await screen.findByText('ALUNO SINTETICO UM');
    await user.click(screen.getByRole('button', { name: 'Não reprova e Assistido' }));
    const dialog = await screen.findByRole('dialog');
    failSave = true;
    await user.click(within(dialog).getByRole('radio', { name: 'Assistido' }));
    await within(dialog).findByText('Não foi possível salvar.');
    failSave = false;
    await user.click(within(dialog).getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() => expect(schoolMarks[1]).toBe(2));
    expect(within(dialog).queryByText('Não foi possível salvar.')).toBeNull();
  });

  it('up to 2026 it is the Relação that says it: shown, never offered', async () => {
    schoolMarks = { 7: 1 };
    await open('6E');
    await screen.findByText('ALUNO SINTETICO SETE');
    expect(within(row('ALUNO SINTETICO SETE')).getByText('Não reprova')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Não reprova e Assistido' })).toBeNull();
  });
});
