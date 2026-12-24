import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  Alert,
  AlertDialog,
  Button,
  Chip,
  Drawer,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { ArrowLeft, Plus } from 'lucide-react';
import {
  awayLabel,
  CONDITION_LABELS,
  CONDITIONS,
  statusLabel,
  type Condition,
  type CopyDetail,
  type Kind,
  type Named,
  type Reader,
  type Status,
  type TitleRow,
} from '../../../shared/library/library';
import { schoolIsoDateV1 } from '../../../shared/locale-format-v1';
import { DeskPersonV1 } from '../../shared/ui/desk-v1';
import { errorText, LibraryError } from './api';
import { printLabels } from './files';

type Lists = { places: Named[]; subjects: Named[]; grades: number[] };
/** Before the lists are read (or when they could not be): not the same as nothing registered. */
export const NO_LISTS: Lists = { places: [], subjects: [], grades: [] };

/** What a list already shows of a book or of a reader: their panel opens with it in place. */
export type OpenedTitle = CopyDetail['title'];
export type OpenedReader = Pick<Reader, 'person' | 'name' | 'group' | 'photo'>;

/** What every part of the Biblioteca reaches: the detail panels, the lists and the refresh. */
export type LibraryContextValue = {
  version: number;
  /** Books or loans changed: what is on screen is read again, in silence. */
  changed: () => void;
  openCopy: (code: string) => void;
  openTitle: (title: OpenedTitle) => void;
  openReader: (reader: OpenedReader) => void;
  /** Back to the panel this one was opened from; null in the first one. */
  back: (() => void) | null;
  lists: Lists;
  /** A subject, a series or a place changed: only then the lists are read again. */
  listsChanged: () => void;
};
export const LibraryContext = createContext<LibraryContextValue | null>(null);
export function useLibrary(): LibraryContextValue {
  const value = useContext(LibraryContext);
  if (!value) throw new Error('library-context-missing');
  return value;
}

export const formatDate = (iso: string | null) =>
  iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—';
export const todayIso = () => schoolIsoDateV1();
/** What tells a textbook from the others of its collection: "MAT7 · ciclo 2024–2027". */
export const textbookFacts = (
  title: Pick<TitleRow, 'subject' | 'grade' | 'cycleStart' | 'cycleEnd'>,
) => `${title.subject}${title.grade} · ciclo ${title.cycleStart}–${title.cycleEnd}`;
/** "1 livro", "3 livros", "1.240 livros". */
export const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString('pt-BR')} ${count === 1 ? one : many}`;
/** Accents and case do not separate what is typed from the registered name. */
export const fold = (value: string) =>
  value
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');

/** Runs an action: refreshes what shows books, and reports the refusal or, for a moment, the result. */
export function useAction() {
  const { changed } = useLibrary();
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const report = (result: string | null) => {
    setDone(result);
    // The result is read and goes, so it never describes an older choice.
    if (result) window.setTimeout(() => setDone((now) => (now === result ? null : now)), 4000);
  };
  /** The answer when it worked; null when it did not, and the reason is on screen. */
  const run = async <T,>(
    work: () => Promise<T>,
    /** What to say when it worked, or how to say it from the answer. */
    result?: string | ((answer: T) => string | null),
    /** False when nothing was saved: what is on screen still stands. */
    saved = true,
  ): Promise<{ answer: T } | null> => {
    setProblem(null);
    setDone(null);
    setBusy(true);
    try {
      const answer = await work();
      if (saved) changed();
      report(typeof result === 'function' ? result(answer) : (result ?? null));
      return { answer };
    } catch (error) {
      setProblem(errorText(error));
      // Refused because the book is no longer as shown here: the screen catches up.
      if (error instanceof LibraryError && error.status === 409) changed();
      return null;
    } finally {
      setBusy(false);
    }
  };
  /** The labels' sheet is made here, and marks nothing as printed. */
  const print = (codes: string[], result?: string) => run(() => printLabels(codes), result, false);
  /** What went wrong outside `run`; null clears it. */
  const refuse = (message: string | null) => {
    setDone(null);
    setProblem(message);
  };
  return { problem, done, busy, run, print, report, refuse };
}

/** A field takes the focus by itself only with a mouse: on a phone that opens the keyboard. */
export const canAutoFocus = () => globalThis.matchMedia?.('(pointer: fine)').matches ?? false;

/** The result of an action: a note over the page that moves nothing while it shows. */
export function Done({ message }: Readonly<{ message?: string | null }>) {
  if (!message) return null;
  return <output className="lib-toast">{message}</output>;
}

/** `retry`: something that failed to be read, and can be asked again (in its own way, or with
 * everything on screen). */
export function Problem({
  message,
  retry = false,
}: Readonly<{ message?: string | null; retry?: boolean | (() => void) }>) {
  const { changed } = useLibrary();
  if (!message) return null;
  return (
    <Alert status="danger" className="lib-alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{message}</Alert.Title>
      </Alert.Content>
      {retry && (
        <Button size="sm" variant="ghost" onPress={retry === true ? changed : retry}>
          Tentar de novo
        </Button>
      )}
    </Alert>
  );
}

/** A short warning that still lets the work go on. */
export function Warning({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Alert status="warning" className="lib-alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{children}</Alert.Title>
      </Alert.Content>
    </Alert>
  );
}

/** What is on screen while another class, place or period is read: faded and not to be acted on,
 * in its own place, until the new one arrives. */
export function Held({ held, children }: Readonly<{ held: boolean; children: ReactNode }>) {
  return (
    <div className="lib-held" data-held={held || undefined} inert={held}>
      {children}
    </div>
  );
}

const STATUS_COLORS = {
  disponivel: 'success',
  emprestado: 'accent',
  sumiu: 'warning',
  perdido: 'danger',
} as const;
export function StatusChip({ status, kind }: Readonly<{ status: Status; kind: Kind }>) {
  return (
    <Chip size="sm" variant="soft" color={STATUS_COLORS[status]}>
      {statusLabel(status, kind)}
    </Chip>
  );
}

/** A copy in a line: the book and, under it, the code of its label. */
export const CopyLine = ({ title, code }: Readonly<{ title: string; code: string }>) => (
  <DeskPersonV1 name={title} note={<span className="lib-code">{code}</span>} />
);

/** Beside the name of a reader who left the school or has no class; nothing for the others. */
export function AwayChip({ reader }: Readonly<{ reader: Reader }>) {
  const label = awayLabel(reader);
  if (!label) return null;
  return (
    <Chip size="sm" variant="soft" color={reader.left ? 'danger' : 'warning'}>
      {label}
    </Chip>
  );
}

/** ÓTIMO · BOM · REGULAR · RUIM; pressing the chosen one again clears it when allowed. */
export function ConditionPicker({
  value,
  onChange,
  label = 'Estado',
}: Readonly<{
  value: Condition | null;
  onChange: (value: Condition | null) => void;
  label?: string;
}>) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      size="sm"
      selectionMode="single"
      selectedKeys={value ? [value] : []}
      onSelectionChange={(keys) => onChange(([...keys][0] as Condition | undefined) ?? null)}
    >
      {CONDITIONS.map((condition) => (
        <ToggleButton key={condition} id={condition}>
          {CONDITION_LABELS[condition]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  className,
  autoFocus,
  maxLength,
  inputRef,
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  maxLength?: number;
  inputRef?: React.Ref<HTMLInputElement>;
}>) {
  return (
    <TextField
      className={className}
      value={value}
      onChange={onChange}
      type={type}
      maxLength={maxLength}
    >
      <Label className="lib-label">{label}</Label>
      <Input ref={inputRef} placeholder={placeholder} autoFocus={autoFocus && canAutoFocus()} />
    </TextField>
  );
}

const CREATE = '__create__';

export function Choice({
  label,
  items,
  value,
  onChange,
  empty,
  action = false,
  isDisabled,
  className,
  create,
  onCreate,
}: Readonly<{
  label: string;
  items: { id: number | string; name: string }[];
  value: number | string | null;
  onChange: (value: string | null) => void;
  /** The label of "none"; without it a choice is required. */
  empty?: string;
  /** A menu that runs on each choice: its label is the button's text and nothing stays chosen. */
  action?: boolean;
  isDisabled?: boolean;
  className?: string;
  /** The last item's label, which registers a new one (onCreate) instead of choosing. */
  create?: string;
  onCreate?: () => void;
}>) {
  const all = empty ? [{ id: '', name: empty }, ...items] : items;
  // "None" is the empty key when allowed; otherwise nothing is chosen yet.
  let selected: string | null = empty && !action ? '' : null;
  if (value !== null) selected = String(value);
  return (
    <Select
      className={className}
      isDisabled={isDisabled}
      placeholder={action ? label : 'Escolha'}
      selectedKey={selected}
      onSelectionChange={(key) => {
        if (key === CREATE) return onCreate?.();
        // A cleared choice is no action.
        if (key !== null || !action) onChange(key === null || key === '' ? null : String(key));
      }}
    >
      <Label className={action ? 'sr-only' : 'lib-label'}>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {all.map((item) => (
            <ListBox.Item key={item.id} id={String(item.id)} textValue={item.name}>
              {item.name}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
          {create && (
            <ListBox.Item id={CREATE} textValue={create} className="lib-choice__create">
              <Plus className="size-4" /> {create}
            </ListBox.Item>
          )}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

/** A yes/no question before something that cannot be undone. */
export function useConfirm(): [
  ReactNode,
  (title: string, detail?: ReactNode, action?: string, typed?: string) => Promise<boolean>,
] {
  const [asked, setAsked] = useState<{
    title: string;
    detail?: ReactNode;
    action: string;
    /** A word the person types before the action is allowed. */
    typed?: string;
    answer: (yes: boolean) => void;
  } | null>(null);
  const [text, setText] = useState('');
  const close = (yes: boolean) => {
    asked?.answer(yes);
    setAsked(null);
  };
  const typedOk = !asked?.typed || text.trim().toUpperCase() === asked.typed;
  const dialog = (
    <AlertDialog.Backdrop isOpen={asked !== null} onOpenChange={(open) => !open && close(false)}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog className="lib-dialog">
          <AlertDialog.Header>
            <AlertDialog.Heading>{asked?.title}</AlertDialog.Heading>
          </AlertDialog.Header>
          {(asked?.detail || asked?.typed) && (
            <AlertDialog.Body className="grid gap-3">
              {asked.detail}
              {asked.typed && (
                <Field
                  label={`Digite ${asked.typed} para confirmar`}
                  value={text}
                  onChange={setText}
                  autoFocus
                />
              )}
            </AlertDialog.Body>
          )}
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={() => close(false)}>
              Cancelar
            </Button>
            <Button
              variant={asked?.action === 'Excluir' ? 'danger' : 'primary'}
              isDisabled={!typedOk}
              onPress={() => close(true)}
            >
              {asked?.action}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
  const ask = (title: string, detail?: ReactNode, action = 'Confirmar', typed?: string) =>
    new Promise<boolean>((answer) => {
      setText('');
      setAsked({ title, detail, action, typed, answer });
    });
  return [dialog, ask];
}

/** The side panel of a book, a copy or a reader: full width on the phone. */
export function Panel({
  lead,
  title,
  note,
  onClose,
  children,
  footer,
}: Readonly<{
  /** Before the title: the cover, the photo. */
  lead?: ReactNode;
  title: ReactNode;
  /** Under the title: the author, the class, the state. */
  note?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}>) {
  const { back } = useLibrary();
  return (
    <Drawer.Backdrop
      isOpen
      className="lib-panel-backdrop"
      onOpenChange={(open) => !open && onClose()}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog className="lib-panel desk">
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header className="lib-panel__head">
            {back && (
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Voltar"
                // The phone's back presses it: one panel at a time.
                data-back-step="0"
                onPress={back}
              >
                <ArrowLeft className="size-5" />
              </Button>
            )}
            {lead}
            <div className="lib-panel__title">
              <Drawer.Heading>{title}</Drawer.Heading>
              {note && <div className="lib-panel__note">{note}</div>}
            </div>
          </Drawer.Header>
          <Drawer.Body className="lib-panel__body">{children}</Drawer.Body>
          {footer && <Drawer.Footer className="lib-panel__foot">{footer}</Drawer.Footer>}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
