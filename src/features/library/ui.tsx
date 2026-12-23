import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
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
  Spinner,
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
  type Kind,
  type Named,
  type PersonRef,
  type Reader,
  type Status,
} from '../../../shared/library/library';
import { schoolIsoDateV1 } from '../../../shared/locale-format-v1';
import { errorText } from './api';

/** What every part of the Biblioteca reaches: the detail panels, the lists and the refresh. */
export type LibraryContextValue = {
  version: number;
  changed: () => void;
  openCopy: (code: string) => void;
  openTitle: (id: number) => void;
  openReader: (person: PersonRef) => void;
  /** Back to the panel this one was opened from; null in the first one. */
  back: (() => void) | null;
  lists: { places: Named[]; subjects: Named[]; grades: number[] };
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
/** "1 livro", "3 livros". */
export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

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
  const run = async (work: () => Promise<unknown>, result?: string) => {
    setProblem(null);
    setDone(null);
    setBusy(true);
    try {
      await work();
      changed();
      report(result ?? null);
      return true;
    } catch (error) {
      setProblem(errorText(error));
      return false;
    } finally {
      setBusy(false);
    }
  };
  /** A refusal found before anything is asked of the server. */
  const refuse = (message: string) => {
    setDone(null);
    setProblem(message);
  };
  return { problem, done, busy, run, report, refuse };
}

/** The result of an action over several books. */
/** A field takes the focus by itself only with a mouse: on a phone that opens the keyboard. */
export const canAutoFocus = () => globalThis.matchMedia?.('(pointer: fine)').matches ?? false;

/** The result of an action: a note over the page that moves nothing while it shows. */
export function Done({ message }: Readonly<{ message?: string | null }>) {
  if (!message) return null;
  return <output className="lib-toast">{message}</output>;
}

export function Problem({ message }: Readonly<{ message?: string | null }>) {
  if (!message) return null;
  return (
    <Alert status="danger" className="lib-alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{message}</Alert.Title>
      </Alert.Content>
    </Alert>
  );
}

/** A list read again for another filter or class: the one before stays, its data as placeholders
 * and not to be acted on, until the new one arrives. */
export function Held({ held, children }: Readonly<{ held: boolean; children: ReactNode }>) {
  return (
    <div className="lib-held lib-held--wrap" data-held={held || undefined} inert={held}>
      {children}
    </div>
  );
}

/** Shown only when the wait is long enough to notice: a quick answer does not flash it. */
export function Loading({ label = 'Carregando…' }: Readonly<{ label?: string }>) {
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLate(true), 300);
    return () => window.clearTimeout(timer);
  }, []);
  if (!late) return null;
  return (
    <output className="flex items-center gap-2 py-3 text-sm text-muted">
      <Spinner size="sm" color="accent" /> {label}
    </output>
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

/** Beside the name of a reader who left the school or has no class; nothing for the others. */
export function AwayChip({ reader, className }: Readonly<{ reader: Reader; className?: string }>) {
  const label = awayLabel(reader);
  if (!label) return null;
  return (
    <Chip size="sm" variant="soft" color={reader.left ? 'danger' : 'warning'} className={className}>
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
  inputRef,
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
}>) {
  return (
    <TextField className={className} value={value} onChange={onChange} type={type}>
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
        <AlertDialog.Dialog>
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
  title,
  onClose,
  children,
  footer,
}: Readonly<{ title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode }>) {
  const { back } = useLibrary();
  return (
    <Drawer.Backdrop
      isOpen
      className="lib-panel-backdrop"
      onOpenChange={(open) => !open && onClose()}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog className="lib-panel">
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header className="lib-panel__head">
            {back && (
              <Button isIconOnly size="sm" variant="ghost" aria-label="Voltar" onPress={back}>
                <ArrowLeft className="size-5" />
              </Button>
            )}
            <Drawer.Heading className="lib-panel__title">{title}</Drawer.Heading>
          </Drawer.Header>
          <Drawer.Body className="lib-panel__body">{children}</Drawer.Body>
          {footer && <Drawer.Footer className="lib-panel__foot">{footer}</Drawer.Footer>}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

/** A big, short warning that still lets the work go on. */
export function Warning({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Alert status="warning" className="lib-warning">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{children}</Alert.Title>
      </Alert.Content>
    </Alert>
  );
}
