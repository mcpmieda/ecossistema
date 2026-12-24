import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { StudentPhotoPanelV1 } from '../../src/features/student-photos/student-photo-panel-v1';
import { PhotoAdminClientErrorV1 } from '../../src/features/student-photos/admin-client-v1';
import {
  readCurrentPhotoV1,
  readPhotoCatalogV1,
} from '../../src/features/student-photos/catalog-client-v1';
import { photoCatalogStateV1 } from '../../shared/student-photos/catalog-v1';
const spies = vi.hoisted(() => ({ save: vi.fn() }));
vi.mock('../../src/features/student-photos/catalog-client-v1', () => ({
  readPhotoCatalogV1: vi.fn(),
  readCurrentPhotoV1: vi.fn(),
  recoverPhotoWriteV1: vi.fn(),
  announcePhotoChangeV1: vi.fn(),
}));
vi.mock('../../src/features/student-photos/admin-client-v1', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../src/features/student-photos/admin-client-v1')>();
  return { ...actual, createPhotoAdminClientV1: () => ({ save: spies.save, preview: vi.fn() }) };
});
vi.mock('../../src/features/student-photos/linked-student-photo-avatar-v1', () => ({
  LinkedStudentPhotoAvatarV1: () => <span role="img" aria-label="Foto do aluno" />,
}));
const subject = { source: 'gradebook' as const, academicYear: 2026, studentIds: [7] };
const uid = '20000000-0000-4000-8000-000000000001';
const revision = '30000000-0000-4000-8000-000000000001';
function catalog(overrides: Record<string, unknown> = {}) {
  return {
    version: 1 as const,
    state: 'catalog' as const,
    traceId: uid,
    canWrite: true,
    catalog: photoCatalogStateV1.parse({
      version: 1,
      studentUid: uid,
      revision,
      initialized: true,
      hasPortrait: true,
      hasAvatar: false,
      pendingRequest: null,
      pendingKind: null,
      pendingStage: null,
      ownPending: false,
      portalReady: false,
      ...overrides,
    }),
  };
}
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
/** "Editar foto" holds everything that can be done with the photo there is (24/12/2026). */
async function choose(user: ReturnType<typeof userEvent.setup>, action: string) {
  await user.click(await screen.findByRole('button', { name: 'Editar foto' }));
  await user.click(await screen.findByRole('menuitem', { name: action }));
}
it('keeps a forbidden initial read neutral instead of claiming an edit failed', async () => {
  vi.mocked(readPhotoCatalogV1).mockRejectedValueOnce(new PhotoAdminClientErrorV1('forbidden'));
  render(<StudentPhotoPanelV1 subject={subject} />);
  await waitFor(() => expect(readPhotoCatalogV1).toHaveBeenCalledOnce());
  expect(screen.queryByText('Sua permissão não permite alterar esta foto.')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Adicionar foto' })).toBeNull();
  expect(spies.save).not.toHaveBeenCalled();
});
it('uses the imported revision for direct removal', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1)
    .mockResolvedValueOnce(catalog())
    .mockResolvedValueOnce(catalog())
    .mockResolvedValueOnce(catalog({ initialized: true, revision, hasPortrait: false }));
  spies.save.mockImplementationOnce(async (_subject, cmd) => ({
    state: 'committed',
    requestId: cmd.requestId,
    revision: cmd.requestId,
    cleanupPending: false,
  }));
  render(<StudentPhotoPanelV1 subject={subject} />);
  await choose(user, 'Remover');
  await user.click(screen.getByRole('button', { name: 'Remover foto' }));
  await waitFor(() => expect(spies.save).toHaveBeenCalledOnce());
  expect(vi.mocked(readPhotoCatalogV1).mock.calls[1]?.[2]).toBe(true);
  expect(spies.save.mock.calls[0]?.[1]).toMatchObject({
    kind: 'remove',
    expectedRevision: revision,
  });
  expect(spies.save.mock.calls[0]?.[2]).toBeNull();
  await waitFor(() => expect(screen.queryByText('Processando foto…')).toBeNull());
  expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
  expect(screen.getByText('Foto removida.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Adicionar foto' })).toBeTruthy();
});
it('offers one button, with replace, adjust and remove inside', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1).mockResolvedValue(catalog());
  render(<StudentPhotoPanelV1 subject={subject} />);
  const edit = await screen.findByRole('button', { name: 'Editar foto' });
  expect(screen.getAllByRole('button')).toEqual([edit]);
  await user.click(edit);
  expect((await screen.findAllByRole('menuitem')).map((item) => item.textContent?.trim())).toEqual([
    'Trocar foto',
    'Ajustar',
    'Remover',
  ]);
  await user.click(screen.getByRole('menuitem', { name: 'Ajustar' }));
  // Straight to the framing of the photo there is: nothing to choose or to send yet.
  expect(await screen.findByRole('dialog', { name: 'Editar foto do aluno' })).toBeTruthy();
  expect(readCurrentPhotoV1).toHaveBeenCalledOnce();
  expect(spies.save).not.toHaveBeenCalled();
});
it('asks to confirm a removal without the message of the last action', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1)
    .mockResolvedValueOnce(catalog())
    .mockRejectedValueOnce(new PhotoAdminClientErrorV1('unavailable'))
    .mockResolvedValue(catalog());
  render(<StudentPhotoPanelV1 subject={subject} />);
  await choose(user, 'Remover');
  await user.click(screen.getByRole('button', { name: 'Remover foto' }));
  const said = await screen.findByRole('status');
  await user.click(screen.getByRole('button', { name: 'Cancelar' }));
  expect(said.textContent).not.toBe('');
  await choose(user, 'Remover');
  const dialog = await screen.findByRole('dialog', { name: 'Remover foto do aluno' });
  expect(within(dialog).queryByRole('status')).toBeNull();
});
it('waits for an unfinished change before offering another', async () => {
  vi.mocked(readPhotoCatalogV1).mockResolvedValue(
    catalog({ pendingRequest: uid, pendingKind: 'replace', pendingStage: 'prepared' }),
  );
  render(<StudentPhotoPanelV1 subject={subject} />);
  const edit = await screen.findByRole<HTMLButtonElement>('button', { name: 'Editar foto' });
  expect(edit.disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Concluir operação' })).toBeTruthy();
});
it('opens the file picker directly for a student without a photo, then the editor with the choice', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1).mockResolvedValue(catalog({ hasPortrait: false }));
  const click = vi.spyOn(HTMLInputElement.prototype, 'click');
  const { container } = render(<StudentPhotoPanelV1 subject={subject} />);
  await user.click(await screen.findByRole('button', { name: 'Adicionar foto' }));
  // No intermediate editor: the browser's own picker (explorer or gallery) is the first thing shown.
  expect(click).toHaveBeenCalledOnce();
  expect(screen.queryByRole('dialog', { name: 'Editar foto do aluno' })).toBeNull();
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
  expect(input.accept).toBe('image/jpeg,image/png,image/webp');
  await user.upload(input, new File(['synthetic'], 'aluno.png', { type: 'image/png' }));
  expect(await screen.findByRole('dialog', { name: 'Editar foto do aluno' })).toBeTruthy();
  expect(vi.mocked(readPhotoCatalogV1).mock.lastCall?.[2]).toBe(true);
  expect(spies.save).not.toHaveBeenCalled();
  click.mockRestore();
});
it('goes straight to the picker when replacing an existing photo, then saves after the crop without a dialog (29/09/2026)', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1).mockResolvedValue(catalog());
  const click = vi.spyOn(HTMLInputElement.prototype, 'click');
  render(<StudentPhotoPanelV1 subject={subject} />);
  await choose(user, 'Trocar foto');
  expect(click).toHaveBeenCalledOnce();
  expect(screen.queryByRole('dialog', { name: 'Editar foto do aluno' })).toBeNull();
  expect(screen.queryByRole('dialog', { name: 'Confirmar foto final' })).toBeNull();
  click.mockRestore();
});
