import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Dropdown, Label, Modal } from '@heroui/react';
import { ChevronDown, Crop, ImageUp, Pencil, RotateCw, Trash2 } from 'lucide-react';
import type {
  PhotoAdminSubjectV1,
  PhotoByteImagesV1,
} from '../../../shared/student-photos/admin-http-v1';
import { clearPhotoBytesV1 } from '../../../shared/student-photos/admin-http-v1';
import {
  photoSubjectKeyV1,
  type PhotoCatalogStateV1,
} from '../../../shared/student-photos/catalog-v1';
import type { PhotoWriteCommandV1 } from '../../../shared/student-photos/write-v1';
import {
  photoQualitiesV1,
  type PhotoPreviewApprovalV1,
} from '../../../shared/student-photos/preview-v1';
import { createPhotoAdminClientV1, PhotoAdminClientErrorV1 } from './admin-client-v1';
import {
  readPhotoCatalogV1,
  readCurrentPhotoV1,
  recoverPhotoWriteV1,
  announcePhotoChangeV1,
} from './catalog-client-v1';
import type { PhotoDraftV1 } from './browser-v1';
import './student-photo-panel-v1.css';

const Editor = lazy(() =>
  import('./student-photo-editor-v1').then((module) => ({ default: module.StudentPhotoEditorV1 })),
);
interface Confirmation {
  command: PhotoWriteCommandV1;
  approval: PhotoPreviewApprovalV1 | null;
  source: PhotoByteImagesV1;
}
function dispose(value: Confirmation | null) {
  if (value) clearPhotoBytesV1(value.source);
}
/** Opening the record never shows a write failure nobody asked for. */
const READ_FAILED_V1 = 'Não foi possível carregar a foto agora.';
function messageFor(error: unknown, kind: PhotoWriteCommandV1['kind']) {
  if (error instanceof PhotoAdminClientErrorV1) {
    if (error.code === 'forbidden') return 'Sua permissão não permite alterar esta foto.';
    if (error.code === 'unauthenticated')
      return 'Sua sessão precisa ser renovada para alterar a foto.';
    // Adjusting the avatar has no width choice.
    if (error.code === 'too-large')
      return kind === 'avatar'
        ? 'O WebP final ficou grande demais. Escolha outra qualidade no editor.'
        : 'O WebP final ficou grande demais. Escolha 600 px ou outra qualidade no editor.';
    if (error.code === 'conflict' || error.code === 'busy')
      return 'A foto mudou ou existe uma operação pendente. Atualize os dados antes de continuar.';
  }
  return kind === 'remove'
    ? 'Não foi possível confirmar a remoção. Tente de novo.'
    : 'A foto não foi salva. A anterior continua valendo.';
}

const PHOTO_ACTIONS_V1 = [
  { id: 'replace', label: 'Trocar foto', icon: ImageUp },
  { id: 'avatar', label: 'Ajustar', icon: Crop },
  { id: 'remove', label: 'Remover', icon: Trash2 },
] as const;
type PhotoActionV1 = (typeof PHOTO_ACTIONS_V1)[number]['id'];

/** What can be done with the photo there is, in one button (decision of 24/12/2026). */
function EditPhotoV1({
  isDisabled,
  onAction,
}: Readonly<{ isDisabled: boolean; onAction: (action: PhotoActionV1) => void }>) {
  return (
    <Dropdown>
      <Button size="sm" variant="secondary" isDisabled={isDisabled}>
        <Pencil aria-hidden="true" />
        Editar foto
        <ChevronDown aria-hidden="true" />
      </Button>
      <Dropdown.Popover placement="bottom start" className="student-photo-menu">
        <Dropdown.Menu aria-label="Editar foto" onAction={(key) => onAction(key as PhotoActionV1)}>
          {PHOTO_ACTIONS_V1.map(({ id, label, icon: Icon }) => (
            <Dropdown.Item
              key={id}
              id={id}
              textValue={label}
              variant={id === 'remove' ? 'danger' : 'default'}
            >
              <Icon size={15} aria-hidden="true" />
              <Label>{label}</Label>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

/** Removing a photo asks first; closing it while nothing runs cancels. */
function RemovePhotoModalV1({
  busy,
  message,
  onCancel,
  onRemove,
}: Readonly<{
  busy: boolean;
  message: string;
  onCancel: () => void;
  onRemove: () => void;
}>) {
  return (
    <Modal.Backdrop
      isOpen
      isDismissable={false}
      onOpenChange={(open) => {
        if (!open && !busy) onCancel();
      }}
    >
      <Modal.Container size="sm">
        <Modal.Dialog aria-label="Remover foto do aluno">
          <Modal.Header>
            <Modal.Heading>Remover foto?</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <p>
              A foto principal e o avatar deixarão de aparecer no sistema. Os arquivos salvos no
              Portal serão excluídos permanentemente.
            </p>
            {message ? (
              <p>
                <output className="contents">{message}</output>
              </p>
            ) : null}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" isDisabled={busy} onPress={onCancel}>
              Cancelar
            </Button>
            <Button isDisabled={busy} onPress={onRemove}>
              {busy ? 'Removendo…' : 'Remover foto'}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

type StudentPhotoPanelPropsV1 = Readonly<{ subject: PhotoAdminSubjectV1 }>;
/** The photo's button in a record that may change it. Another student discards the whole draft. */
export function StudentPhotoPanelV1({ subject }: StudentPhotoPanelPropsV1) {
  return <PhotoPanelSessionV1 key={photoSubjectKeyV1(subject)} subject={subject} />;
}
function PhotoPanelSessionV1({ subject }: StudentPhotoPanelPropsV1) {
  const [catalog, setCatalog] = useState<PhotoCatalogStateV1>();
  const [canWrite, setCanWrite] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  // Only a failed read (or a stale state) offers "Tentar de novo"; success texts never do.
  const [readFailed, setReadFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [initialPhoto, setInitialPhoto] = useState<Blob>();
  const [kind, setKind] = useState<'replace' | 'avatar'>('replace');
  const [removing, setRemoving] = useState(false);
  const active = useRef(new AbortController());
  const working = useRef(false);
  const ownedConfirmation = useRef<Confirmation | null>(null);
  const client = useRef(createPhotoAdminClientV1());
  const picker = useRef<HTMLInputElement>(null);
  const subjectKey = photoSubjectKeyV1(subject);

  function discard() {
    dispose(ownedConfirmation.current);
    ownedConfirmation.current = null;
  }
  async function refresh(signal: AbortSignal, open = false) {
    const result = await readPhotoCatalogV1(subject, signal, open);
    signal.throwIfAborted();
    setCatalog(result.catalog);
    setCanWrite(result.canWrite);
    return result.catalog;
  }
  /** Once the server answered a write, a failed re-read is a read failure, never "not saved". */
  async function reread(signal: AbortSignal) {
    try {
      return await refresh(signal);
    } catch (error) {
      if (signal.aborted) throw error;
      setReadFailed(true);
      setMessage(READ_FAILED_V1);
      return null;
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    void readPhotoCatalogV1(subject, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setCatalog(result.catalog);
        setCanWrite(result.canWrite);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof PhotoAdminClientErrorV1 && error.code === 'forbidden') {
          setCanWrite(false);
          return;
        }
        setReadFailed(true);
        setMessage(READ_FAILED_V1);
      });
    return () => {
      controller.abort();
      dispose(ownedConfirmation.current);
      ownedConfirmation.current = null;
    };
    // The keyed parent fixes the subject for the lifetime of this session.
  }, [subjectKey]);

  async function run(operation: (signal: AbortSignal) => Promise<void>) {
    if (working.current) return;
    const signal = active.current.signal;
    working.current = true;
    setBusy(true);
    setMessage('');
    setReadFailed(false);
    try {
      signal.throwIfAborted();
      await operation(signal);
    } catch (error) {
      if (signal.aborted) return;
      setMessage(messageFor(error, removing ? 'remove' : kind));
      // "Atualize os dados antes de continuar" needs the button that re-reads them.
      if (
        error instanceof PhotoAdminClientErrorV1 &&
        (error.code === 'conflict' || error.code === 'busy')
      )
        setReadFailed(true);
    } finally {
      working.current = false;
      if (!signal.aborted) setBusy(false);
    }
  }
  function openEditor(mode: 'replace' | 'avatar') {
    void run(async (signal) => {
      const current = await refresh(signal, true);
      if (current.pendingRequest) {
        setMessage(
          'Há uma alteração anterior pendente. Use “Concluir operação” antes de iniciar outra.',
        );
        return;
      }
      const blob = current.hasPortrait
        ? await readCurrentPhotoV1(subject, current.revision, signal)
        : undefined;
      signal.throwIfAborted();
      discard();
      setInitialPhoto(blob);
      setKind(mode);
      setEditing(true);
    });
  }
  /** A student without a photo goes straight to the file picker; the editor opens with the choice. */
  function openWithFile(file: File) {
    void run(async (signal) => {
      const current = await refresh(signal, true);
      if (current.pendingRequest) {
        setMessage(
          'Há uma alteração anterior pendente. Use “Concluir operação” antes de iniciar outra.',
        );
        return;
      }
      signal.throwIfAborted();
      discard();
      setInitialPhoto(file);
      setKind('replace');
      setEditing(true);
    });
  }
  function prepared(draft: PhotoDraftV1) {
    void run(async (signal) => {
      if (!catalog) return;
      setEditing(false);
      if (draft.portrait) setInitialPhoto(draft.portrait.blob);
      const source: PhotoByteImagesV1 = { portrait: null, avatar: null };
      let candidate: Confirmation | null = null;
      try {
        const [portraitBuffer, avatarBuffer] = await Promise.all([
          kind === 'replace' && draft.portrait
            ? draft.portrait.blob.arrayBuffer()
            : Promise.resolve(null),
          draft.avatar.blob.arrayBuffer(),
        ]);
        source.portrait = portraitBuffer ? new Uint8Array(portraitBuffer) : null;
        source.avatar = new Uint8Array(avatarBuffer);
        signal.throwIfAborted();
        const command: PhotoWriteCommandV1 = {
          requestId: crypto.randomUUID(),
          expectedRevision: catalog.revision,
          kind,
        };
        const quality = Math.round(draft.quality * 100);
        const qualities = photoQualitiesV1.parse({
          portrait: kind === 'replace' ? quality : null,
          avatar: quality,
        });
        const result = await client.current.preview(subject, command, qualities, source, signal);
        try {
          signal.throwIfAborted();
          candidate = { command, approval: result.approval, source };
          // The crop itself is the decision: save without a second dialog.
          discard();
          ownedConfirmation.current = candidate;
        } finally {
          clearPhotoBytesV1(result.images);
        }
        await persist(candidate, signal);
      } catch (error) {
        if (candidate !== ownedConfirmation.current) dispose(candidate);
        clearPhotoBytesV1(source);
        if (!signal.aborted) {
          // Stale data: the editor closes so the message and "Tentar de novo" are reachable.
          const stale =
            error instanceof PhotoAdminClientErrorV1 &&
            (error.code === 'conflict' || error.code === 'busy');
          setEditing(!stale);
          if (stale) setInitialPhoto(undefined);
        }
        throw error;
      }
    });
  }
  async function persist(value: Confirmation, signal: AbortSignal) {
    const result = await client.current.save(
      subject,
      value.command,
      value.approval,
      value.source,
      signal,
    );
    if (result.state === 'pending') {
      await reread(signal);
      setMessage(
        'O envio ainda não foi confirmado. Use “Concluir operação” para terminar sem duplicar a foto.',
      );
      return;
    }
    discard();
    setRemoving(false);
    setEditing(false);
    setInitialPhoto(undefined);
    const current = await reread(signal);
    if (!current) return;
    announcePhotoChangeV1(subject, current);
    if (result.cleanupPending)
      setMessage('Foto salva. Há uma finalização pendente; use “Concluir operação”.');
    else setMessage(value.command.kind === 'remove' ? 'Foto removida.' : 'Foto atualizada.');
  }
  function remove() {
    void run(async (signal) => {
      const retry =
        ownedConfirmation.current?.command.kind === 'remove' ? ownedConfirmation.current : null;
      const current = retry ? catalog : await refresh(signal, true);
      if (!current || (!retry && current.pendingRequest)) {
        setMessage('Há uma alteração pendente. Use “Concluir operação” antes de remover a foto.');
        return;
      }
      const value: Confirmation = retry ?? {
        command: {
          requestId: crypto.randomUUID(),
          expectedRevision: current.revision,
          kind: 'remove',
        },
        approval: null,
        source: { portrait: null, avatar: null },
      };
      ownedConfirmation.current = value;
      await persist(value, signal);
    });
  }
  function recover() {
    void run(async (signal) => {
      if (!catalog?.pendingRequest) return;
      const result = await recoverPhotoWriteV1(subject, catalog.pendingRequest, signal);
      const current = await refresh(signal);
      announcePhotoChangeV1(subject, current);
      if (result.state === 'committed' && !result.cleanupPending) {
        discard();
        setRemoving(false);
        setMessage('Operação concluída.');
      } else
        setMessage(
          'A operação permanece pendente. Os dados foram preservados para uma nova tentativa.',
        );
    });
  }

  const blocked = busy || Boolean(catalog?.pendingRequest);
  // Straight to the explorer or gallery, with or without a current photo.
  const pick = () => picker.current?.click();
  function act(action: PhotoActionV1) {
    if (action === 'replace') pick();
    else if (action === 'avatar') openEditor('avatar');
    else {
      discard();
      setMessage('');
      setRemoving(true);
    }
  }
  let edit: ReactNode = null;
  if (canWrite)
    edit = catalog?.hasPortrait ? (
      <EditPhotoV1 isDisabled={blocked} onAction={act} />
    ) : (
      <Button size="sm" variant="secondary" isDisabled={blocked} onPress={pick}>
        <ImageUp aria-hidden="true" />
        Adicionar foto
      </Button>
    );
  return (
    <section className="student-photo-panel" aria-label="Foto do aluno">
      {edit}
      <input
        ref={picker}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) openWithFile(file);
        }}
      />
      {canWrite && catalog?.pendingRequest ? (
        <Button size="sm" isDisabled={busy} onPress={recover}>
          <RotateCw aria-hidden="true" />
          Concluir operação
        </Button>
      ) : null}
      {readFailed ? (
        <Button
          size="sm"
          variant="tertiary"
          isDisabled={busy}
          onPress={() =>
            void run(async (signal) => {
              const current = await reread(signal);
              // A write whose re-read failed was never announced to the other views.
              if (current && current.revision !== catalog?.revision)
                announcePhotoChangeV1(subject, current);
            })
          }
        >
          <RotateCw aria-hidden="true" />
          Tentar de novo
        </Button>
      ) : null}
      {busy ? <output aria-live="polite">Processando foto…</output> : null}
      {message ? (
        <p>
          <output className="contents">{message}</output>
        </p>
      ) : null}
      {editing ? (
        <Suspense
          fallback={
            <p>
              <output className="contents">Abrindo editor…</output>
            </p>
          }
        >
          <Editor
            ownerKey={subjectKey + ':' + kind}
            mode={kind}
            failure={message || undefined}
            initialPhoto={initialPhoto}
            onCancel={() => {
              setEditing(false);
              setInitialPhoto(undefined);
            }}
            onPrepared={prepared}
          />
        </Suspense>
      ) : null}
      {removing ? (
        <RemovePhotoModalV1
          busy={busy}
          message={message}
          onCancel={() => {
            setRemoving(false);
            discard();
          }}
          onRemove={remove}
        />
      ) : null}
    </section>
  );
}
