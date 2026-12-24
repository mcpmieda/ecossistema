import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { StudentPhotoPanelV1 } from '../../src/features/student-photos/student-photo-panel-v1';
import {
  announcePhotoChangeV1,
  readPhotoCatalogV1,
} from '../../src/features/student-photos/catalog-client-v1';
import { PhotoAdminClientErrorV1 } from '../../src/features/student-photos/admin-client-v1';
import type { PhotoDraftV1 } from '../../src/features/student-photos/browser-v1';
import { photoCatalogStateV1 } from '../../shared/student-photos/catalog-v1';

const spies = vi.hoisted(() => ({ save: vi.fn(), preview: vi.fn() }));
vi.mock('../../src/features/student-photos/catalog-client-v1', () => ({
  readPhotoCatalogV1: vi.fn(),
  readCurrentPhotoV1: vi.fn(),
  recoverPhotoWriteV1: vi.fn(),
  announcePhotoChangeV1: vi.fn(),
}));
vi.mock('../../src/features/student-photos/admin-client-v1', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../src/features/student-photos/admin-client-v1')>();
  return {
    ...actual,
    createPhotoAdminClientV1: () => ({ save: spies.save, preview: spies.preview }),
  };
});
// The editor itself is covered in editor-ui-v1; here it only hands over a framed draft.
vi.mock('../../src/features/student-photos/student-photo-editor-v1', () => ({
  StudentPhotoEditorV1: (props: { onPrepared(draft: PhotoDraftV1): void; failure?: string }) => (
    <div role="dialog" aria-label="Editar foto do aluno">
      {props.failure ? <p role="alert">{props.failure}</p> : null}
      <button
        type="button"
        onClick={() =>
          props.onPrepared({
            portrait: { blob: new Blob(['synthetic portrait']) },
            avatar: { blob: new Blob(['synthetic avatar']) },
            quality: 0.92,
          } as PhotoDraftV1)
        }
      >
        Salvar foto
      </button>
    </div>
  ),
}));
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

it('falha ao abrir: aviso calmo e "Tentar de novo", que some quando a releitura dá certo', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1)
    .mockRejectedValueOnce(new TypeError('offline'))
    .mockResolvedValueOnce(catalog());
  render(<StudentPhotoPanelV1 subject={subject} />);
  expect(await screen.findByText('Não foi possível carregar a foto agora.')).toBeTruthy();
  expect(screen.queryByText(/não foi salva/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull());
  expect(await screen.findByRole('button', { name: 'Editar foto' })).toBeTruthy();
});

async function saveFailing(error: PhotoAdminClientErrorV1) {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1).mockResolvedValue(catalog());
  spies.preview.mockResolvedValue({ approval: {}, images: { portrait: null, avatar: null } });
  spies.save.mockRejectedValueOnce(error);
  const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
  const { container } = render(<StudentPhotoPanelV1 subject={subject} />);
  await user.click(await screen.findByRole('button', { name: 'Editar foto' }));
  await user.click(await screen.findByRole('menuitem', { name: 'Trocar foto' }));
  await user.upload(
    container.querySelector<HTMLInputElement>('input[type="file"]')!,
    new File(['synthetic'], 'aluno.png', { type: 'image/png' }),
  );
  await user.click(await screen.findByRole('button', { name: 'Salvar foto' }));
  await waitFor(() => expect(spies.save).toHaveBeenCalledOnce());
  await waitFor(() => expect(screen.queryByText('Processando foto…')).toBeNull());
  click.mockRestore();
}

it('conflito ao salvar: o editor fecha e a mensagem e "Tentar de novo" ficam ao alcance', async () => {
  await saveFailing(new PhotoAdminClientErrorV1('conflict'));
  expect(screen.queryByRole('dialog', { name: 'Editar foto do aluno' })).toBeNull();
  expect(screen.getByText(/A foto mudou ou existe uma operação pendente/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
});

it('outra falha ao salvar: o editor reabre mostrando o motivo', async () => {
  await saveFailing(new PhotoAdminClientErrorV1('unavailable'));
  const dialog = await screen.findByRole('dialog', { name: 'Editar foto do aluno' });
  expect(within(dialog).getByRole('alert').textContent).toBe(
    'A foto não foi salva. A anterior continua valendo.',
  );
});

it('salvou, mas a releitura falhou: o editor não reabre e o aviso é de leitura, não de foto não salva', async () => {
  const user = userEvent.setup();
  const saved = '30000000-0000-4000-8000-000000000002';
  vi.mocked(readPhotoCatalogV1)
    .mockResolvedValueOnce(catalog())
    .mockResolvedValueOnce(catalog())
    .mockRejectedValueOnce(new TypeError('offline'))
    .mockResolvedValueOnce(catalog({ revision: saved }));
  spies.preview.mockResolvedValue({ approval: {}, images: { portrait: null, avatar: null } });
  spies.save.mockImplementationOnce(async (_subject, cmd) => ({
    state: 'committed',
    requestId: cmd.requestId,
    revision: saved,
    cleanupPending: false,
  }));
  const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
  const { container } = render(<StudentPhotoPanelV1 subject={subject} />);
  await user.click(await screen.findByRole('button', { name: 'Editar foto' }));
  await user.click(await screen.findByRole('menuitem', { name: 'Trocar foto' }));
  await user.upload(
    container.querySelector<HTMLInputElement>('input[type="file"]')!,
    new File(['synthetic'], 'aluno.png', { type: 'image/png' }),
  );
  await user.click(await screen.findByRole('button', { name: 'Salvar foto' }));
  click.mockRestore();
  expect(await screen.findByText('Não foi possível carregar a foto agora.')).toBeTruthy();
  expect(screen.queryByRole('dialog', { name: 'Editar foto do aluno' })).toBeNull();
  expect(screen.queryByText(/não foi salva/)).toBeNull();
  expect(announcePhotoChangeV1).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
  await waitFor(() => expect(announcePhotoChangeV1).toHaveBeenCalledOnce());
  expect(vi.mocked(announcePhotoChangeV1).mock.calls[0]?.[1].revision).toBe(saved);
  expect(spies.save).toHaveBeenCalledOnce();
});

it('a remoção que falhou fala da remoção, não de foto não salva', async () => {
  const user = userEvent.setup();
  vi.mocked(readPhotoCatalogV1).mockResolvedValue(catalog());
  spies.save.mockRejectedValueOnce(new PhotoAdminClientErrorV1('unavailable'));
  render(<StudentPhotoPanelV1 subject={subject} />);
  await user.click(await screen.findByRole('button', { name: 'Editar foto' }));
  await user.click(await screen.findByRole('menuitem', { name: 'Remover' }));
  await user.click(await screen.findByRole('button', { name: 'Remover foto' }));
  expect(
    (await screen.findAllByText('Não foi possível confirmar a remoção. Tente de novo.')).length,
  ).toBeGreaterThan(0);
  expect(screen.queryByText(/não foi salva/)).toBeNull();
});
