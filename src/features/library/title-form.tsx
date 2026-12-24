import { useEffect, useRef, useState } from 'react';
import { Button, Modal, Skeleton } from '@heroui/react';
import { Plus, ScanBarcode, Search, Trash2, X, ZoomIn } from 'lucide-react';
import {
  CONDITION_LABELS,
  CONDITIONS,
  gradeName,
  ISBN,
  isbnDigits,
  type Condition,
  type Kind,
  type TitleDetail,
  type TitleInput,
} from '../../../shared/library/library';
import { useDraftNavigationGuardV1 } from '../../shared/forms/draft-navigation-v1';
import { api, errorText, LibraryError } from './api';
import { Cover } from './cover';
import { CoverCrop } from './cover-crop';
import { dataUrlBlob, photoUrl, uploadPhoto } from './files';
import { PhotoPick } from './photo-pick';
import { readsBarcodes, Scanner } from './scanner';
import { Choice, Field, Problem, useConfirm, useLibrary, type OpenedTitle } from './ui';

/** A subject registered without leaving the book: its name and the code its labels carry. */
function NewSubject({ onDone }: Readonly<{ onDone: (id: number | null) => void }>) {
  const { listsChanged } = useLibrary();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setProblem(null);
    setBusy(true);
    try {
      const { id } = await api<{ id: number }>('lists/subjects', { body: { name, code } });
      listsChanged();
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
        <Modal.Dialog aria-label="Nova matéria" className="lib-dialog">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Nova matéria</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="lib-stack">
            <form
              className="lib-inline"
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
            >
              <Field label="Nome" value={name} onChange={setName} autoFocus />
              <Field
                label="Sigla"
                value={code}
                onChange={(value) => setCode(value.toUpperCase())}
                className="lib-number"
              />
              {/* Enter saves from either field. */}
              <button type="submit" hidden />
            </form>
            <p className="lib-label">A sigla vai na etiqueta do didático: MAT7-0042.</p>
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
function FieldSkeleton({ className }: Readonly<{ className?: string }>) {
  return (
    <div className={`lib-form__reading ${className ?? ''}`}>
      <Skeleton className="h-3 w-16 rounded" />
      <Skeleton className="h-9 rounded-xl" />
    </div>
  );
}

/**
 * Registers a book. One that looks repeated is warned about with the books found, and registered
 * only if the librarian goes on (spec §5.4).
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
        <ul className="lib-questions">
          {similar.map((name) => (
            <li key={name}>
              <strong>{name}</strong>
            </li>
          ))}
          <li>Cadastrar mesmo assim?</li>
        </ul>,
        'Cadastrar',
      );
      if (!yes) return null;
      return (await api<{ id: number }>('titles', { body: { ...input, confirmed: true } })).id;
    }
  };
  return { create, dialog };
}

/** Registering or editing a book. Only the title is required (spec §5.1). */
export function TitleForm({
  kind,
  title,
  onClose,
  onSaved,
}: Readonly<{
  kind: Kind;
  title?: TitleDetail;
  onClose: () => void;
  onSaved: (title: OpenedTitle) => void;
}>) {
  const { lists, changed } = useLibrary();
  /** As it was opened, or as it was last saved. */
  const [kept, setKept] = useState(() => draftOf(title));
  const [draft, setDraft] = useState(kept);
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
  const [question, confirm] = useConfirm();
  const lit = kind === 'lit';
  /** The labels already carry the subject and the grade. */
  const coded = title?.copyList.some((copy) => copy.labelPrinted) ?? false;
  const subject = lists.subjects.find((item) => item.id === draft.subjectId);
  /** As the lists will show it while it has no photo. */
  const book: Omit<OpenedTitle, 'id'> = {
    kind: subject && draft.grade ? kind : 'lit',
    name: draft.name,
    subject: subject?.code ?? null,
    grade: draft.grade,
    coverId: null,
  };
  const edited = dropCover || cover !== null || JSON.stringify(draft) !== JSON.stringify(kept);
  useDraftNavigationGuardV1(edited);
  /** Closing by a tap outside, Escape or the phone's back does not lose what was filled in. */
  const leave = async () => {
    if (
      !busy &&
      (!edited || (await confirm('Descartar o que foi preenchido?', undefined, 'Descartar')))
    )
      onClose();
  };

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
    if (lit || !subject || !draft.grade) return;
    const name = `${subject.name} ${gradeName(draft.grade)}`;
    const previous = autoName.current;
    autoName.current = name;
    setDraft((current) =>
      current.name && current.name !== previous ? current : { ...current, name },
    );
  }, [lit, subject, draft.grade]);

  /** The saved cover, when it is only that: the photo of a copy's state is never deleted here. As
   * it was when the form opened: once the new one is up, the book read again already shows it. */
  const [ownCover] = useState(
    () => title?.photos.find((photo) => photo.cover && photo.code === null)?.id ?? null,
  );
  const savedCover = dropCover ? null : (title?.coverId ?? null);
  const shownCover = coverUrl ?? (savedCover ? photoUrl(savedCover) : null);
  const hasCover = useRef(false);
  hasCover.current = shownCover !== null || cropping !== null;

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
    // Found or not, the number read stays in its field.
    set({ isbn: isbnDigits(isbn) });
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
        ...(found.name ? { name: found.name } : {}),
        ...(found.authors.length ? { authors: found.authors } : {}),
        ...(found.publisher ? { publisher: found.publisher } : {}),
        ...(found.year ? { year: String(found.year) } : {}),
      });
      // Never over a photo already taken: "Buscar capa" is what changes one.
      if (found.cover && !hasCover.current) setCover(dataUrlBlob(found.cover));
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
      const asked = new URLSearchParams({ isbn: isbnDigits(draft.isbn) });
      setCover(dataUrlBlob((await api<{ cover: string }>('cover?' + asked.toString())).cover));
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setFindingCover(false);
    }
  };
  /** The cover already up: trying again does not send it twice. */
  const sentCover = useRef<Blob | null>(null);
  /** The new cover goes up; the one replaced or taken out here goes for good (other photos stay).
   * The answer is what could not be done. */
  const saveCover = async (id: number): Promise<string | null> => {
    let failed = 'A capa não foi enviada';
    try {
      if (cover && sentCover.current !== cover) {
        await uploadPhoto(cover, id, { cover: true });
        sentCover.current = cover;
      }
      failed = 'A capa antiga não foi apagada';
      if (ownCover && (cover || dropCover)) await api(`photos/${ownCover}`, { method: 'DELETE' });
      return null;
    } catch (error) {
      return `${failed}: ${errorText(error)}`;
    }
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
      // Only when changed here: the book may have been moved since this form opened.
      ...(title && draft.placeId === kept.placeId ? {} : { placeId: draft.placeId }),
      ...(lit
        ? {}
        : {
            subjectId: draft.subjectId,
            grade: draft.grade,
            cycleStart: number(draft.cycleStart),
            cycleEnd: number(draft.cycleEnd),
          }),
      ...(title || savedId ? {} : { quantity, conditions }),
    };
    if (!input.name.trim()) return setProblem('Escreva o título do livro.');
    if (!title && (!Number.isInteger(quantity) || quantity < 1 || quantity > 500))
      return setProblem('A quantidade vai de 1 a 500.');
    setBusy(true);
    try {
      // Saved before, but not its cover: what was corrected since goes too, never a second book.
      let id = savedId ?? title?.id ?? null;
      if (id === null) id = await creator.create(input);
      else await api(`titles/${id}`, { method: 'PUT', body: input });
      if (id === null) return;
      setSavedId(id);
      setKept(draft);
      const failed = await saveCover(id);
      changed();
      if (failed) setProblem('Livro salvo. ' + failed);
      else onSaved({ id, ...book });
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  let heading = lit ? 'Novo livro literário' : 'Novo livro didático';
  if (title) heading = 'Editar livro';
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && void leave()}>
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog aria-label="Livro" className="lib-form">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>{heading}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="lib-form__body">
            <div className="lib-form__cover">
              <div className="lib-form__shown">
                {findingCover && <Skeleton className="lib-cover" data-size="full" />}
                {!findingCover && shownCover && (
                  <>
                    <button
                      type="button"
                      aria-label="Ampliar a capa"
                      onClick={() => setBigCover(true)}
                    >
                      <img src={shownCover} alt="Capa" className="lib-cover" data-size="full" />
                      <ZoomIn aria-hidden />
                    </button>
                    {(cover || ownCover) && (
                      <Button
                        isIconOnly
                        size="sm"
                        variant="secondary"
                        aria-label="Tirar a capa"
                        onPress={() => (cover ? setCover(null) : setDropCover(true))}
                      >
                        <X className="size-4" />
                      </Button>
                    )}
                  </>
                )}
                {!findingCover && !shownCover && (
                  <Cover size="full" title={{ ...book, name: draft.name || 'Capa' }} />
                )}
              </div>
              <div className="lib-form__photo">
                <PhotoPick onPick={setCropping} />
                <Button
                  size="sm"
                  variant="ghost"
                  isDisabled={findingCover || !ISBN.test(isbnDigits(draft.isbn))}
                  onPress={() => void findCover()}
                >
                  <Search className="size-4" /> Buscar capa
                </Button>
              </div>
            </div>
            <div className="lib-form__fields">
              <div className="lib-inline">
                <Field label="ISBN" value={draft.isbn} onChange={(isbn) => set({ isbn })} />
                {looking ? (
                  <Button variant="secondary" onPress={stopLookup}>
                    <X className="size-4" /> Parar
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    isDisabled={!ISBN.test(isbnDigits(draft.isbn)) || busy}
                    onPress={() => void lookup()}
                  >
                    <Search className="size-4" /> Buscar
                  </Button>
                )}
                {canScan && (
                  <Button
                    isIconOnly
                    variant="secondary"
                    aria-label="Ler código de barras"
                    onPress={() => setBarcode(true)}
                  >
                    <ScanBarcode className="size-4" />
                  </Button>
                )}
              </div>
              {!lit && (
                <div className="lib-form__row">
                  <Choice
                    label="Matéria"
                    items={lists.subjects.map((item) => ({
                      id: item.id,
                      name: `${item.name} (${item.code})`,
                    }))}
                    value={draft.subjectId}
                    onChange={(value) => set({ subjectId: value ? Number(value) : null })}
                    create="Cadastrar matéria"
                    onCreate={() => setNewSubject(true)}
                    className="lib-form__wide"
                    isDisabled={coded}
                  />
                  <Choice
                    label="Série"
                    items={lists.grades.map((grade) => ({ id: grade, name: gradeName(grade) }))}
                    isDisabled={coded}
                    value={draft.grade}
                    onChange={(value) => set({ grade: value ? Number(value) : null })}
                  />
                  <Field
                    label="Início do ciclo"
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
                    className="lib-number"
                  />
                  <Field
                    label="Fim do ciclo"
                    type="number"
                    value={draft.cycleEnd}
                    onChange={(value) => set({ cycleEnd: value })}
                    inputRef={cycleEnd}
                    className="lib-number"
                  />
                </div>
              )}
              {looking && (
                <output className="lib-stack" aria-label="Buscando pelo ISBN">
                  <FieldSkeleton />
                  {lit && <FieldSkeleton />}
                  <div className="lib-form__row">
                    <FieldSkeleton className="lib-form__wide" />
                    <FieldSkeleton className="lib-number" />
                  </div>
                </output>
              )}
              {/* Kept mounted while hidden: what was typed stays, and the focus does not jump. */}
              <div className="lib-stack" hidden={looking}>
                <Field
                  label="Título"
                  value={draft.name}
                  onChange={(name) => set({ name })}
                  autoFocus={!title}
                />
                {lit &&
                  draft.authors.map((author, index) => (
                    <div
                      key={index /* NOSONAR the list only grows or shrinks at the end */}
                      className="lib-inline"
                    >
                      <Field
                        label={index === 0 ? 'Autor' : `Autor ${index + 1}`}
                        value={author}
                        onChange={(value) =>
                          set({
                            authors: draft.authors.map((item, at) => (at === index ? value : item)),
                          })
                        }
                      />
                      {index > 0 && (
                        <Button
                          isIconOnly
                          variant="ghost"
                          aria-label="Tirar autor"
                          onPress={() =>
                            set({ authors: draft.authors.filter((_, at) => at !== index) })
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                      {index === draft.authors.length - 1 && index < 9 && (
                        <Button
                          isIconOnly
                          variant="ghost"
                          aria-label="Outro autor"
                          onPress={() => set({ authors: [...draft.authors, ''] })}
                        >
                          <Plus className="size-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                <div className="lib-form__row">
                  <Field
                    label="Editora"
                    value={draft.publisher}
                    onChange={(publisher) => set({ publisher })}
                    className="lib-form__wide"
                  />
                  <Field
                    label="Ano"
                    type="number"
                    value={draft.year}
                    onChange={(year) => set({ year })}
                    className="lib-number"
                  />
                  {lit && (
                    <Field
                      label="Volume"
                      value={draft.volume}
                      onChange={(volume) => set({ volume })}
                      className="lib-number"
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
              {!title && savedId === null && (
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
              <Problem message={problem} />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" isDisabled={busy} onPress={() => void leave()}>
              Cancelar
            </Button>
            {savedId !== null && (
              <Button
                variant="ghost"
                isDisabled={busy}
                onPress={() => onSaved({ id: savedId, ...book })}
              >
                Deixar assim
              </Button>
            )}
            <Button variant="primary" isPending={busy} onPress={() => void save()}>
              {savedId === null ? 'Salvar' : 'Tentar de novo'}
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
            <Modal.Dialog aria-label="Capa" className="lib-dialog">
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
      {question}
    </Modal.Backdrop>
  );
}
