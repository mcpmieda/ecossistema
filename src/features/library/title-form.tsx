import { useEffect, useRef, useState } from 'react';
import { Button, Chip, Modal, Skeleton } from '@heroui/react';
import { Camera, ImagePlus, Plus, ScanBarcode, Search, Trash2, X } from 'lucide-react';
import {
  CONDITION_LABELS,
  gradeName,
  type Condition,
  type Kind,
  type Named,
  type TitleDetail,
  type TitleInput,
} from '../../../shared/library/library';
import { api, errorText, LibraryError } from './api';
import { CoverCrop } from './cover-crop';
import { dataUrlBlob, photoUrl, uploadPhoto } from './files';
import { readsBarcodes, Scanner } from './scanner';
import { Choice, Field, plural, Problem, useConfirm, useLibrary } from './ui';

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
  genres: number[];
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
  genres: title?.genres.map((genre) => genre.id) ?? [],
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
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [looking, setLooking] = useState(false);
  const [barcode, setBarcode] = useState(false);
  const [canScan, setCanScan] = useState(false);
  const [newGenre, setNewGenre] = useState<string | null>(null);
  const [genres, setGenres] = useState<Named[]>(lists.genres);
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const creator = useCreateTitle();
  const [savedId, setSavedId] = useState<number | null>(null);

  useEffect(() => setGenres(lists.genres), [lists.genres]);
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
  const lookup = async (isbn = draft.isbn) => {
    setProblem(null);
    setBusy(true);
    setLooking(true);
    try {
      const found = await api<{
        name: string;
        authors: string[];
        publisher: string | null;
        year: number | null;
        cover: string | null;
      }>('isbn/' + isbnDigits(isbn));
      set({
        isbn: isbnDigits(isbn),
        ...(found.name ? { name: found.name } : {}),
        ...(found.authors.length ? { authors: found.authors } : {}),
        ...(found.publisher ? { publisher: found.publisher } : {}),
        ...(found.year ? { year: String(found.year) } : {}),
      });
      if (found.cover) setCover(dataUrlBlob(found.cover));
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setBusy(false);
      setLooking(false);
    }
  };

  const findCover = async () => {
    setProblem(null);
    setFindingCover(true);
    try {
      const search = new URLSearchParams({
        isbn: isbnDigits(draft.isbn),
        title: draft.name,
        author: draft.authors.find((author) => author.trim()) ?? '',
      });
      setCover(dataUrlBlob((await api<{ cover: string }>('cover?' + search.toString())).cover));
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setFindingCover(false);
    }
  };
  const savedCover = title?.coverId && !dropCover ? title.coverId : null;
  const shownCover = coverUrl ?? (savedCover ? photoUrl(savedCover) : null);

  const addGenre = async () => {
    if (!newGenre?.trim()) return setNewGenre(null);
    try {
      await api('lists/genres', { body: { name: newGenre } });
      const fresh = await api<{ genres: Named[] }>('lists');
      setGenres(fresh.genres);
      const created = fresh.genres.find((genre) => genre.name === newGenre.trim().toUpperCase());
      if (created) set({ genres: [...draft.genres, created.id] });
      setNewGenre(null);
      changed();
    } catch (error) {
      setProblem(errorText(error));
    }
  };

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
      genres: draft.genres,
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
              <Button
                size="sm"
                variant="secondary"
                isDisabled={!draft.isbn.trim()}
                isPending={busy}
                onPress={() => void lookup()}
              >
                <Search className="size-4" /> Buscar
              </Button>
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
                  onChange={(cycleStart) => set({ cycleStart })}
                  className="lib-form__year"
                />
                <Field
                  label="fim"
                  type="number"
                  value={draft.cycleEnd}
                  onChange={(cycleEnd) => set({ cycleEnd })}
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
                // Only with a mouse: on a phone the keyboard would cover the form before the ISBN or the camera.
                autoFocus={!title && globalThis.matchMedia?.('(pointer: fine)').matches}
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
              <>
                <div>
                  <p className="lib-label">Gênero</p>
                  <div className="flex flex-wrap items-center gap-1">
                    {genres.map((genre) => {
                      const on = draft.genres.includes(genre.id);
                      return (
                        <button
                          type="button"
                          key={genre.id}
                          aria-pressed={on}
                          onClick={() =>
                            set({
                              genres: on
                                ? draft.genres.filter((id) => id !== genre.id)
                                : [...draft.genres, genre.id],
                            })
                          }
                        >
                          <Chip
                            size="sm"
                            variant={on ? 'primary' : 'soft'}
                            color={on ? 'accent' : 'default'}
                          >
                            {genre.name}
                          </Chip>
                        </button>
                      );
                    })}
                    {newGenre === null ? (
                      <Button
                        isIconOnly
                        size="sm"
                        variant="ghost"
                        aria-label="Novo gênero"
                        onPress={() => setNewGenre('')}
                      >
                        <Plus className="size-4" />
                      </Button>
                    ) : (
                      <form
                        className="flex items-end gap-1"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void addGenre();
                        }}
                      >
                        <Field
                          label="Novo gênero"
                          value={newGenre}
                          onChange={setNewGenre}
                          autoFocus
                        />
                        <Button size="sm" type="submit">
                          Criar
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
                <Choice
                  label="Local"
                  items={lists.places}
                  value={draft.placeId}
                  empty="Sem local"
                  onChange={(value) => set({ placeId: value ? Number(value) : null })}
                />
              </>
            )}
            {!title && (
              <Field
                label="Quantidade"
                type="number"
                value={draft.quantity}
                onChange={(quantity) => set({ quantity })}
                className="lib-form__year"
              />
            )}
            {!title && lit && (
              <div className="lib-form__row lib-form__states">
                {(['otimo', 'regular', 'ruim'] as const).map((condition) => (
                  <Field
                    key={condition}
                    label={CONDITION_LABELS[condition]}
                    type="number"
                    value={draft.conditions[condition] ?? ''}
                    onChange={(value) =>
                      set({ conditions: { ...draft.conditions, [condition]: value } })
                    }
                    className="lib-form__state"
                  />
                ))}
                {/* The copies not counted in the other states. */}
                <span className="lib-form__good">
                  {CONDITION_LABELS.bom}: {goodCount(draft)}
                </span>
              </div>
            )}
            <div className="lib-form__row items-center">
              {findingCover && <Skeleton className="lib-cover lib-cover--small" />}
              {!findingCover && shownCover && (
                <span className="lib-cover-pick">
                  <img src={shownCover} alt="Capa" className="lib-cover lib-cover--small" />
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
              <PhotoPick label="foto da capa" onPick={setCropping} />
              <Button
                size="sm"
                variant="ghost"
                isDisabled={findingCover || !(isbnDigits(draft.isbn) || draft.name.trim())}
                onPress={() => void findCover()}
              >
                <Search className="size-4" /> Buscar capa
              </Button>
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

/** Many literary books in a row: title, author and quantity; the rest can come later (spec §5.4). */
export function QuickRegister({ onClose }: Readonly<{ onClose: () => void }>) {
  const { changed } = useLibrary();
  const creator = useCreateTitle();
  const blank = { name: '', author: '', quantity: '1' };
  const [lines, setLines] = useState([blank, blank, blank]);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(0);
  const edit = (index: number, patch: Partial<typeof blank>) =>
    setLines((current) => current.map((line, at) => (at === index ? { ...line, ...patch } : line)));

  const save = async () => {
    setProblem(null);
    setBusy(true);
    const left: typeof lines = [];
    let count = 0;
    for (const line of lines) {
      if (!line.name.trim()) continue;
      try {
        const id = await creator.create({
          kind: 'lit',
          name: line.name,
          authors: line.author.trim() ? [line.author] : [],
          quantity: Math.max(1, Number(line.quantity) || 1),
        });
        if (id !== null) count += 1;
      } catch (error) {
        left.push(line);
        setProblem(`${line.name}: ${errorText(error)}`);
      }
    }
    setSaved((current) => current + count);
    setLines(left.length ? left : [blank, blank, blank]);
    setBusy(false);
    if (count) changed();
  };

  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && !busy && onClose()}>
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog aria-label="Cadastro rápido" className="lib-form">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Cadastro rápido</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="lib-form__body">
            {lines.map((line, index) => (
              <div key={index /* NOSONAR rows are positional */} className="lib-form__row">
                <Field
                  label="Título"
                  value={line.name}
                  onChange={(name) => edit(index, { name })}
                  className="flex-[2]"
                />
                <Field
                  label="Autor"
                  value={line.author}
                  onChange={(author) => edit(index, { author })}
                  className="flex-1"
                />
                <Field
                  label="Qtd."
                  type="number"
                  value={line.quantity}
                  onChange={(quantity) => edit(index, { quantity })}
                  className="lib-form__qty"
                />
              </div>
            ))}
            <Button
              size="sm"
              variant="ghost"
              className="justify-self-start"
              onPress={() => setLines([...lines, blank])}
            >
              <Plus className="size-4" /> Mais uma linha
            </Button>
            {saved > 0 && (
              <p className="text-sm text-success">
                Cadastrado: {plural(saved, 'livro', 'livros')}.
              </p>
            )}
            <Problem message={problem} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" isDisabled={busy} onPress={onClose}>
              Fechar
            </Button>
            <Button variant="primary" isPending={busy} onPress={() => void save()}>
              Salvar todos
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
      {creator.dialog}
    </Modal.Backdrop>
  );
}
