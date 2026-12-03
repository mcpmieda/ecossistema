import { useEffect, useRef, useState } from 'react';
import { Button, Modal, Skeleton } from '@heroui/react';
import { Camera, ImagePlus, Plus, ScanBarcode, Search, Trash2, X, ZoomIn } from 'lucide-react';
import {
  CONDITION_LABELS,
  CONDITIONS,
  gradeName,
  type Condition,
  type Kind,
  type TitleDetail,
  type TitleInput,
} from '../../../shared/library/library';
import { api, errorText, LibraryError } from './api';
import { CoverCrop } from './cover-crop';
import { dataUrlBlob, photoUrl, uploadPhoto } from './files';
import { readsBarcodes, Scanner } from './scanner';
import { Choice, Field, Problem, useConfirm, useLibrary } from './ui';

/** A subject registered without leaving the book: its name and the code its labels carry. */
function NewSubject({ onDone }: Readonly<{ onDone: (id: number | null) => void }>) {
  const { changed } = useLibrary();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setProblem(null);
    setBusy(true);
    try {
      const { id } = await api<{ id: number }>('lists/subjects', { body: { name, code } });
      changed();
      onDone(id);
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && !busy && onDone(null)}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog aria-label="Nova matéria">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Nova matéria</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-2">
            <form
              className="lib-form__row"
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
            >
              <Field label="Nome" value={name} onChange={setName} className="flex-1" autoFocus />
              <Field
                label="Sigla"
                value={code}
                onChange={(value) => setCode(value.toUpperCase())}
                className="lib-form__qty"
              />
            </form>
            <p className="text-xs text-muted">A sigla vai na etiqueta do didático: MAT7-0042.</p>
            <Problem message={problem} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" isDisabled={busy} onPress={() => onDone(null)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              isPending={busy}
              isDisabled={!name.trim() || !code.trim()}
              onPress={() => void save()}
            >
              Salvar
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** The registered series, as choices. */
export const gradeItems = (grades: readonly number[]) =>
  grades.map((grade) => ({ id: grade, name: gradeName(grade) }));

/** "Tirar foto" opens the phone's camera; "Galeria" picks a picture already there. */
export function PhotoPick({
  onPick,
  label = 'foto',
}: Readonly<{ onPick: (file: File) => void; label?: string }>) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const take = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (file) onPick(file);
  };
  return (
    <span className="flex flex-wrap gap-1">
      <input
        ref={camera}
        hidden
        type="file"
        accept="image/*"
        capture="environment"
        onChange={take}
      />
      <input ref={gallery} hidden type="file" accept="image/*" onChange={take} />
      <Button size="sm" variant="secondary" onPress={() => camera.current?.click()}>
        <Camera className="size-4" /> Tirar {label}
      </Button>
      <Button size="sm" variant="ghost" onPress={() => gallery.current?.click()}>
        <ImagePlus className="size-4" /> Galeria
      </Button>
    </span>
  );
}

type Draft = {
  name: string;
  authors: string[];
  publisher: string;
  year: string;
  volume: string;
  isbn: string;
  placeId: number | null;
  subjectId: number | null;
  grade: number | null;
  cycleStart: string;
  cycleEnd: string;
  quantity: string;
  conditions: Partial<Record<Condition, string>>;
};

const draftOf = (title?: TitleDetail): Draft => ({
  name: title?.name ?? '',
  authors: title?.authors.length ? title.authors : [''],
  publisher: title?.publisher ?? '',
  year: title?.year ? String(title.year) : '',
  volume: title?.volume ?? '',
  isbn: title?.isbn ?? '',
  placeId: title?.placeId ?? null,
  subjectId: title?.subjectId ?? null,
  grade: title?.grade ?? null,
  cycleStart: title?.cycleStart ? String(title.cycleStart) : '',
  cycleEnd: title?.cycleEnd ? String(title.cycleEnd) : '',
  quantity: '1',
  conditions: {},
});

const number = (value: string) => (value.trim() ? Number(value) : null);

/** How many new copies start as BOM: the quantity less the ones given another state. */
const goodCount = (draft: Pick<Draft, 'quantity' | 'conditions'>) =>
  Math.max(
    0,
    (Number(draft.quantity) || 0) -
      Object.values(draft.conditions).reduce((sum, value) => sum + (Number(value) || 0), 0),
  );

/** A field while the ISBN is searched: its label and its box. */
function FieldSkeleton({ className = '' }: Readonly<{ className?: string }>) {
  return (
    <div className={`grid gap-1 ${className}`}>
      <Skeleton className="h-3 w-16 rounded" />
      <Skeleton className="h-10 rounded-xl" />
    </div>
  );
}

/**
 * Registers a book. One that looks repeated (same title or ISBN) is warned about with the books
 * found, and registered only if the librarian goes on (spec §5.4).
 */
function useCreateTitle() {
  const [dialog, confirm] = useConfirm();
  const create = async (input: TitleInput): Promise<number | null> => {
    try {
      return (await api<{ id: number }>('titles', { body: input })).id;
    } catch (error) {
      const similar =
        error instanceof LibraryError ? (error.extra.similar as string[] | undefined) : undefined;
      if (!similar) throw error;
      const yes = await confirm(
        'Parece repetido',
        <div className="grid gap-1">
          {similar.map((name) => (
            <p key={name} className="lib-big">
              <strong>{name}</strong>
            </p>
          ))}
          <p>Cadastrar mesmo assim?</p>
        </div>,
        'Cadastrar',
      );
      if (!yes) return null;
      return (await api<{ id: number }>('titles', { body: { ...input, confirmed: true } })).id;
    }
  };
  return { create, dialog };
}

/** Registering or editing a book. Only the title is required (spec §5.1). */ export function TitleForm({
  kind,
  title,
  onClose,
  onSaved,
}: Readonly<{
  kind: Kind;
  title?: TitleDetail;
  onClose: () => void;
  onSaved: (id: number) => void;
}>) {
  const { lists, changed } = useLibrary();
  const [draft, setDraft] = useState(() => draftOf(title));
  const [cover, setCover] = useState<Blob | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  // The saved cover taken out with the X; it goes only when the book is saved.
  const [dropCover, setDropCover] = useState(false);
  const [findingCover, setFindingCover] = useState(false);
  // A cover just taken or picked, being cut before it is used.
  const [cropping, setCropping] = useState<Blob | null>(null);
  const [bigCover, setBigCover] = useState(false);
  const [newSubject, setNewSubject] = useState(false);
  const cycleEnd = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [looking, setLooking] = useState(false);
  const [barcode, setBarcode] = useState(false);
  const [canScan, setCanScan] = useState(false);
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const creator = useCreateTitle();
  const [savedId, setSavedId] = useState<number | null>(null);

  useEffect(() => {
    void readsBarcodes().then(setCanScan);
  }, []);
  useEffect(() => {
    if (!cover) return setCoverUrl(null);
    const url = URL.createObjectURL(cover);
    setCoverUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);
  const autoName = useRef('');
  useEffect(() => {
    // A textbook is named after its subject and grade unless the librarian wrote another name.
    if (kind !== 'did' || title) return;
    const subject = lists.subjects.find((item) => item.id === draft.subjectId);
    if (!subject || !draft.grade) return;
    const name = `${subject.name} ${gradeName(draft.grade)}`;
    const previous = autoName.current;
    autoName.current = name;
    setDraft((current) =>
      current.name && current.name !== previous ? current : { ...current, name },
    );
  }, [kind, title, draft.subjectId, draft.grade, lists.subjects]);

  const isbnDigits = (value: string) => value.toUpperCase().replaceAll(/[^\dX]/gu, '');
  // Each search has a number: one stopped (or replaced) by a newer one fills nothing when it ends.
  const search = useRef(0);
  const stopLookup = () => {
    search.current += 1;
    setLooking(false);
  };
  const lookup = async (isbn = draft.isbn) => {
    const run = ++search.current;
    setProblem(null);
    setLooking(true);
    try {
      const found = await api<{
        name: string;
        authors: string[];
        publisher: string | null;
        year: number | null;
        cover: string | null;
      }>('isbn/' + isbnDigits(isbn));
      if (run !== search.current) return;
      set({
        isbn: isbnDigits(isbn),
        ...(found.name ? { name: found.name } : {}),
        ...(found.authors.length ? { authors: found.authors } : {}),
        ...(found.publisher ? { publisher: found.publisher } : {}),
        ...(found.year ? { year: String(found.year) } : {}),
      });
      if (found.cover) setCover(dataUrlBlob(found.cover));
    } catch (error) {
      if (run === search.current) setProblem(errorText(error));
    } finally {
      if (run === search.current) setLooking(false);
    }
  };

  const findCover = async () => {
    setProblem(null);
    setFindingCover(true);
    try {
      const search = new URLSearchParams({ isbn: isbnDigits(draft.isbn) });
      setCover(dataUrlBlob((await api<{ cover: string }>('cover?' + search.toString())).cover));
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setFindingCover(false);
    }
  };
  const savedCover = title?.coverId && !dropCover ? title.coverId : null;
  const shownCover = coverUrl ?? (savedCover ? photoUrl(savedCover) : null);

  /** The new cover goes up; the one replaced or taken out here goes for good (other photos stay). */
  const saveCover = async (id: number) => {
    if (cover) {
      await uploadPhoto(cover, id, { cover: true });
      // Sent: if the old cover fails to go, sending again does not send this one twice.
      setCover(null);
      setDropCover(true);
    }
    if (title?.coverId && (cover || dropCover))
      await api(`photos/${title.coverId}`, { method: 'DELETE' });
  };

  const save = async () => {
    setProblem(null);
    const quantity = Number(draft.quantity);
    const conditions = Object.fromEntries(
      Object.entries(draft.conditions)
        .map(([key, value]) => [key, Number(value)])
        .filter(([, value]) => Number(value) > 0),
    ) as Partial<Record<Condition, number>>;
    const input: TitleInput = {
      kind,
      name: draft.name,
      authors: draft.authors.map((author) => author.trim()).filter(Boolean),
      publisher: draft.publisher,
      year: number(draft.year),
      volume: draft.volume,
      isbn: isbnDigits(draft.isbn) || null,
      placeId: draft.placeId,
      ...(kind === 'did'
        ? {
            subjectId: draft.subjectId,
            grade: draft.grade,
            cycleStart: number(draft.cycleStart),
            cycleEnd: number(draft.cycleEnd),
          }
        : {}),
      ...(title ? {} : { quantity, conditions }),
    };
    if (!input.name.trim()) return setProblem('Escreva o título do livro.');
    if (!title && (!Number.isInteger(quantity) || quantity < 1 || quantity > 500))
      return setProblem('A quantidade vai de 1 a 500.');
    setBusy(true);
    try {
      // Book saved but cover not: only the cover is sent again, never a second book.
      let id = savedId ?? title?.id ?? null;
      if (savedId === null) {
        if (title) await api(`titles/${title.id}`, { method: 'PUT', body: input });
        else id = await creator.create(input);
      }
      if (id === null) return;
      try {
        await saveCover(id);
      } catch (error) {
        setSavedId(id);
        changed();
        return setProblem('Livro salvo. A capa não foi enviada: ' + errorText(error));
      }
      changed();
      onSaved(id);
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const lit = kind === 'lit';
  let heading = lit ? 'Novo livro literário' : 'Novo livro didático';
  if (title) heading = 'Editar livro';
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && !busy && onClose()}>
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog aria-label="Livro" className="lib-form">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>{heading}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="lib-form__body">
            <div className="lib-form__row">
              <Field
                label="ISBN"
                value={draft.isbn}
                onChange={(isbn) => set({ isbn })}
                className="lib-form__isbn"
              />
              {looking ? (
                <Button size="sm" variant="secondary" onPress={stopLookup}>
                  <X className="size-4" /> Parar
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  isDisabled={!draft.isbn.trim() || busy}
                  onPress={() => void lookup()}
                >
                  <Search className="size-4" /> Buscar
                </Button>
              )}
              {canScan && (
                <Button size="sm" variant="ghost" onPress={() => setBarcode(true)}>
                  <ScanBarcode className="size-4" /> Código de barras
                </Button>
              )}
            </div>
            {!lit && (
              <div className="lib-form__row">
                <Choice
                  label="Matéria"
                  items={lists.subjects.map((subject) => ({
                    id: subject.id,
                    name: `${subject.name} (${subject.code})`,
                  }))}
                  value={draft.subjectId}
                  onChange={(value) => set({ subjectId: value ? Number(value) : null })}
                  create="Cadastrar matéria"
                  onCreate={() => setNewSubject(true)}
                  className="lib-form__subject"
                  // The labels already carry them.
                  isDisabled={Boolean(title)}
                />
                <Choice
                  label="Série"
                  items={gradeItems(lists.grades)}
                  isDisabled={Boolean(title)}
                  value={draft.grade}
                  onChange={(value) => set({ grade: value ? Number(value) : null })}
                  className="lib-form__grade"
                />
              </div>
            )}
            {!lit && (
              <div className="lib-form__row">
                <Field
                  label="Ciclo: início"
                  type="number"
                  value={draft.cycleStart}
                  onChange={(cycleStart) => {
                    set({ cycleStart });
                    // A whole year typed: on to the end.
                    if (/^\d{4}$/u.test(cycleStart)) {
                      cycleEnd.current?.focus();
                      cycleEnd.current?.select();
                    }
                  }}
                  className="lib-form__year"
                />
                <Field
                  label="fim"
                  type="number"
                  value={draft.cycleEnd}
                  onChange={(value) => set({ cycleEnd: value })}
                  inputRef={cycleEnd}
                  className="lib-form__year"
                />
              </div>
            )}
            {looking && (
              <output className="grid gap-2" aria-label="Buscando pelo ISBN">
                <FieldSkeleton />
                {lit && <FieldSkeleton />}
                <div className="lib-form__row">
                  <FieldSkeleton className="flex-1" />
                  <FieldSkeleton className="lib-form__year" />
                </div>
              </output>
            )}
            {/* Kept mounted while hidden: what was typed stays, and the focus does not jump. */}
            <div className={looking ? 'hidden' : 'contents'}>
              <Field
                label="Título"
                value={draft.name}
                onChange={(name) => set({ name })}
                autoFocus={!title}
              />
              {lit && (
                <div className="grid gap-1">
                  {draft.authors.map((author, index) => (
                    <div
                      key={index /* NOSONAR the list only grows or shrinks at the end */}
                      className="lib-form__row"
                    >
                      <Field
                        label={index === 0 ? 'Autor' : `Autor ${index + 1}`}
                        value={author}
                        onChange={(value) =>
                          set({
                            authors: draft.authors.map((item, at) => (at === index ? value : item)),
                          })
                        }
                        className="flex-1"
                      />
                      {index > 0 && (
                        <Button
                          isIconOnly
                          size="sm"
                          variant="ghost"
                          aria-label="Tirar autor"
                          onPress={() =>
                            set({ authors: draft.authors.filter((_, at) => at !== index) })
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  {draft.authors.length < 10 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="justify-self-start"
                      onPress={() => set({ authors: [...draft.authors, ''] })}
                    >
                      <Plus className="size-4" /> Outro autor
                    </Button>
                  )}
                </div>
              )}
              <div className="lib-form__row">
                <Field
                  label="Editora"
                  value={draft.publisher}
                  onChange={(publisher) => set({ publisher })}
                  className="flex-1"
                />
                <Field
                  label="Ano"
                  type="number"
                  value={draft.year}
                  onChange={(year) => set({ year })}
                  className="lib-form__year"
                />
                {lit && (
                  <Field
                    label="Volume"
                    value={draft.volume}
                    onChange={(volume) => set({ volume })}
                    className="lib-form__year"
                  />
                )}
              </div>
            </div>
            {lit && (
              <Choice
                label="Local"
                items={lists.places}
                value={draft.placeId}
                empty="Sem local"
                onChange={(value) => set({ placeId: value ? Number(value) : null })}
              />
            )}
            {!title && (
              <div className="lib-form__copies">
                <Field
                  label="Quantidade"
                  type="number"
                  value={draft.quantity}
                  onChange={(quantity) => set({ quantity })}
                />
                {lit &&
                  CONDITIONS.map((condition) =>
                    condition === 'bom' ? (
                      // The copies not counted in the other states.
                      <div key={condition} className="lib-form__good">
                        <span className="lib-label">{CONDITION_LABELS.bom}</span>
                        <output>{goodCount(draft)}</output>
                      </div>
                    ) : (
                      <Field
                        key={condition}
                        label={CONDITION_LABELS[condition]}
                        type="number"
                        value={draft.conditions[condition] ?? ''}
                        onChange={(value) =>
                          set({ conditions: { ...draft.conditions, [condition]: value } })
                        }
                      />
                    ),
                  )}
              </div>
            )}
            <div className="lib-form__cover">
              {findingCover && <Skeleton className="lib-cover lib-cover--small" />}
              {!findingCover && shownCover && (
                <span className="lib-cover-pick">
                  <button
                    type="button"
                    aria-label="Ampliar a capa"
                    className="lib-cover-pick__open"
                    onClick={() => setBigCover(true)}
                  >
                    <img src={shownCover} alt="Capa" className="lib-cover lib-cover--small" />
                    <ZoomIn aria-hidden />
                  </button>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="secondary"
                    aria-label="Tirar a capa"
                    className="lib-cover-pick__drop"
                    onPress={() => (cover ? setCover(null) : setDropCover(true))}
                  >
                    <X className="size-4" />
                  </Button>
                </span>
              )}
              <div className="lib-form__cover-actions">
                <PhotoPick label="foto da capa" onPick={setCropping} />
                <Button
                  size="sm"
                  variant="ghost"
                  isDisabled={findingCover || !isbnDigits(draft.isbn)}
                  onPress={() => void findCover()}
                >
                  <Search className="size-4" /> Buscar capa
                </Button>
              </div>
            </div>
            <Problem message={problem} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" isDisabled={busy} onPress={onClose}>
              Cancelar
            </Button>
            {savedId !== null && (
              <Button variant="ghost" onPress={() => onSaved(savedId)}>
                Seguir sem a capa
              </Button>
            )}
            <Button variant="primary" isPending={busy} onPress={() => void save()}>
              {savedId === null ? 'Salvar' : 'Enviar a capa de novo'}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
      <Scanner
        open={barcode}
        barcode
        single
        title="Código de barras do livro"
        onClose={() => setBarcode(false)}
        onCode={(isbn) => void lookup(isbn)}
      />
      {newSubject && (
        <NewSubject
          onDone={(id) => {
            setNewSubject(false);
            if (id) set({ subjectId: id });
          }}
        />
      )}
      {bigCover && shownCover && (
        <Modal.Backdrop isOpen onOpenChange={(open) => !open && setBigCover(false)}>
          <Modal.Container size="sm" placement="center">
            <Modal.Dialog aria-label="Capa">
              <Modal.CloseTrigger aria-label="Fechar" />
              <Modal.Header>
                <Modal.Heading>Capa</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <img src={shownCover} alt="Capa" className="lib-cover-big" />
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      )}
      {cropping && (
        <CoverCrop
          file={cropping}
          onDone={(cut) => {
            setCover(cut);
            setCropping(null);
          }}
          onCancel={() => setCropping(null)}
        />
      )}
      {creator.dialog}
    </Modal.Backdrop>
  );
}
