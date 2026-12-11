// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  PreviousCouncilRequestV1,
  PreviousCouncilResponseV1,
} from '../../../shared/gradebook-contracts/registrations/previous-council-v1';
import { requestRegistrationsV1 } from '../../../src/features/gradebook/registrations/registrations-client-v1';
import { RegistrationsPageV1 } from '../../../src/features/gradebook/registrations/registrations-page-v1';

vi.mock('../../../src/features/gradebook/registrations/registrations-client-v1', () => ({
  requestRegistrationsV1: vi.fn(),
}));
vi.mock('../../../src/features/student-photos/linked-student-photo-avatar-v1', () => ({
  LinkedStudentPhotoAvatarV1: () => null,
}));
vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2026, epoch: 1, clearAuthorization: vi.fn() }),
}));

// Invented classes: 6A with nobody registered, 6B with everyone, 6C in part, 6D with nobody active.
let marks: Record<number, boolean | null>;
let roster: Record<number, number[]>;
const NAMES: Record<number, string> = {
  1: 'ALUNO SINTETICO UM',
  2: 'ALUNO SINTETICO DOIS',
  3: 'ALUNO SINTETICO TRES',
  4: 'ALUNO SINTETICO QUATRO',
  5: 'ALUNO NOVO',
};
const CLASSES = [
  [10, '6A', '6º ANO A'],
  [11, '6B', '6º ANO B'],
  [12, '6C', '6º ANO C'],
  [13, '6D', '6º ANO D'],
] as const;
let failSave = false;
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
      students: roster[request.classId]!.map((id) => ({ id, name: NAMES[id]!, value: marks[id]! })),
    };
  if (failSave) return { contractVersion: 1, state: 'unavailable' };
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
  marks = { 1: null, 2: true, 3: false, 4: true };
  roster = { 10: [1], 11: [2], 12: [3, 1], 13: [] };
  failSave = false;
  vi.mocked(requestRegistrationsV1).mockImplementation(async (request) => answer(request));
});
afterEach(() => {
  cleanup();
  vi.mocked(requestRegistrationsV1).mockReset();
});
const classButton = (label: string) =>
  screen.getAllByRole('button').find((item) => item.textContent === label)!;
const coverage = () =>
  CLASSES.map(([, label]) => [label, classButton(label).getAttribute('data-state')]);

it('colours each class by how much of it is registered, and says it aloud', async () => {
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6A')).toBeTruthy());
  expect(coverage()).toEqual([
    ['6A', 'none'],
    ['6B', 'complete'],
    ['6C', 'partial'],
    ['6D', null],
  ]);
  expect(classButton('6C').getAttribute('aria-label')).toBe('6C, 6º ANO C: 1 de 2 cadastrados');
});

it('marks a student, clears the mark by pressing it again, and moves the colour along', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6C')).toBeTruthy());
  await user.click(classButton('6C'));
  const group = await screen.findByLabelText('Conselho anterior: ALUNO SINTETICO UM');
  await user.click(within(group).getByRole('radio', { name: 'Aprovado no conselho anterior' }));
  await waitFor(() => expect(classButton('6C').getAttribute('data-state')).toBe('complete'));
  expect(vi.mocked(requestRegistrationsV1).mock.calls.map(([request]) => request)).toContainEqual({
    contractVersion: 1,
    operation: 'save',
    year: 2026,
    studentId: 1,
    value: true,
  });
  // Pressing the marked one again clears it: no mark at all.
  await user.click(within(group).getByRole('radio', { name: 'Aprovado no conselho anterior' }));
  await waitFor(() => expect(marks[1]).toBeNull());
  await waitFor(() => expect(classButton('6C').getAttribute('data-state')).toBe('partial'));
});

it('turns a complete class yellow when a new student comes in', async () => {
  const user = userEvent.setup();
  render(<RegistrationsPageV1 />);
  await waitFor(() => expect(classButton('6B').getAttribute('data-state')).toBe('complete'));
  roster = { ...roster, 11: [2, 5] };
  marks[5] = null;
  // Any reading after the Relação brought the student: here, choosing the class.
  await user.click(classButton('6B'));
  await waitFor(() => expect(classButton('6B').getAttribute('data-state')).toBe('partial'));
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
  expect(classButton('6A').getAttribute('data-state')).toBe('none');
  failSave = false;
  await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await waitFor(() => expect(marks[1]).toBe(false));
  await waitFor(() => expect(classButton('6A').getAttribute('data-state')).toBe('complete'));
});
