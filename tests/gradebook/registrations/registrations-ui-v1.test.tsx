// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  PreviousCouncilRequestV1,
  PreviousCouncilResponseV1,
} from '../../../shared/gradebook-contracts/registrations/previous-council-v1';
import { requestRegistrationsV1 } from '../../../src/features/gradebook/registrations/registrations-client-v1';
import {
  RegistrationsPageV1,
  forgetRegistrationsV1,
} from '../../../src/features/gradebook/registrations/registrations-page-v1';
import { forgetStudentRecordsV1 } from '../../../src/features/gradebook/records/student-records-read-v1';
import { publishBancoYearV1 } from '../../../src/platform/audit-pending-v1';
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
const students = (classId: number) =>
  roster[classId]!.map((id) => ({ id, name: NAMES[id]!, value: marks[id]! }));
function answer(request: PreviousCouncilRequestV1): PreviousCouncilResponseV1 {
  if (request.operation === 'classes')
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'classes',
      year: 2026,
      classes: CLASSES.map(([id, label, name]) => ({
        id,
        label,
        name,
        total: roster[id]!.length,
        registered: roster[id]!.filter((student) => marks[student] !== null).length,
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
  if (failSave) return { contractVersion: 1, state: 'unavailable' };
  if (request.operation === 'save-class') {
    for (const id of roster[request.classId]!) marks[id] = request.value;
    return {
      contractVersion: 1,
      state: 'ready',
      operation: 'save-class',
      year: 2026,
      classId: request.classId,
      students: students(request.classId),
    };
  }
  marks[request.studentId] = request.value;
  return {
    contractVersion: 1,
    state: 'ready',
    operation: 'save',
    year: 2026,
    studentId: request.studentId,
    value: request.value,
  };
}
beforeEach(() => {
  marks = { 1: null, 2: true, 3: false, 4: true, 6: null, 7: null, 8: null };
  roster = { 10: [1], 11: [2], 12: [3, 1], 13: [], 14: [6, 7, 8] };
  failSave = false;
  vi.mocked(requestRegistrationsV1).mockImplementation(async (request) => answer(request));
});
afterEach(() => {
  cleanup();
  vi.mocked(requestRegistrationsV1).mockReset();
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
const sent = (operation: PreviousCouncilRequestV1['operation']) =>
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
  expect(screen.getByText('Escolha uma turma para abrir os cadastros')).toBeTruthy();
  await user.click(classButton('6C'));
  const card = await screen.findByRole('article', { name: '6º ANO C' });
  expect(within(card).getByText('1 de 2 cadastrados')).toBeTruthy();
  expect(within(card).getByText('2 alunos')).toBeTruthy();
  expect(card.getAttribute('data-coverage')).toBe('partial');
  expect(screen.getByRole('group', { name: 'Resumo da turma' }).textContent).toBe(
    '2alunos0aprovados1não aprovado1sem cadastro',
  );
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
  await waitFor(() => expect(classButton('6A')).toBeTruthy());
  await user.click(classButton('6A'));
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
    { contractVersion: 1, operation: 'save-class', year: 2026, classId: 14, value: true },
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
    { contractVersion: 1, operation: 'save-class', year: 2026, classId: 11, value: null },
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
