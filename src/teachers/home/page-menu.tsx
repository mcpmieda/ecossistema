import { Menu, Popover } from '@heroui/react';
import {
  ClipboardPaste,
  Copy,
  Eraser,
  MousePointerClick,
  Scissors,
  TextSelect,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { recoveryTerm } from './keeper';
import './page-menu.css';

/** Something to do with what the mouse is on. */
export type Option = {
  text: string;
  icon: LucideIcon;
  /** The keys that do the same. */
  keys?: string;
  onChoose: () => void;
};
/** What the page has for the place the mouse is on: what it is and, by kind, what can be done with it. */
export type Offer = {
  picture: ReactNode;
  title: string;
  about: string;
  options: readonly (readonly Option[])[];
};
/** Whether the browser let it. */
export const copied = (text: string): Promise<boolean> =>
  navigator.clipboard.writeText(text).then(
    () => true,
    () => false,
  );
/** Of a grade, its field: also from beside it. */
export const gradeAt = (target: Element) =>
  target.closest('[data-mark-column]')?.querySelector<HTMLInputElement>('[data-grade]') ?? null;

const CTRL = /mac/iu.test(navigator.userAgent) ? '⌘' : 'Ctrl ';
/** What is there to edit where the mouse is: a grade, even from beside its field, any other field with a
 * text or, without one, the words chosen on the page. */
function editedAt(target: Element) {
  const grade = gradeAt(target);
  const over = grade ?? target.closest<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
  // Only what has a text: not a slider nor a box to tick.
  const field = over && over.selectionStart !== null ? over : null;
  const [from, to] = [field?.selectionStart ?? 0, field?.selectionEnd ?? 0];
  const selection = getSelection();
  const inField = grade ? grade.value : field?.value.slice(from, to);
  const text = inField ?? (selection?.containsNode(target, true) ? String(selection) : '');
  /** Always as if it was typed there. */
  const type = (typed: string) => {
    if (!field) return;
    field.focus();
    // A grade is typed anew: the whole of it.
    if (grade) field.select();
    else field.setSelectionRange(from, to);
    field.setRangeText(typed, field.selectionStart!, field.selectionEnd!, 'end');
    // It comes whole, as something pasted.
    field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
  };
  return {
    grade,
    field,
    text,
    type,
    canType: field !== null && !field.readOnly && !field.disabled,
  };
}
type Edited = ReturnType<typeof editedAt>;
async function paste({ field, type }: Edited, onTell: (line: string) => void): Promise<void> {
  try {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', await navigator.clipboard.readText());
    const event = new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true });
    // The field may not want it, as when it is not one grade.
    field?.focus();
    if (field?.dispatchEvent(event)) type(clipboardData.getData('text/plain').trim());
  } catch {
    onTell(`O navegador não deixou colar por aqui. Use ${CTRL}V.`);
  }
}
/** What the browser's own menu does with a text. */
function textOptions(edited: Edited, onTell: (line: string) => void): Option[] {
  const { grade, field, text, type, canType } = edited;
  const options: Option[] = [];
  if (canType && text)
    options.push({
      text: 'Recortar',
      icon: Scissors,
      keys: `${CTRL}X`,
      onChoose: async () => {
        if (await copied(text)) type('');
        else onTell(`O navegador não deixou recortar por aqui. Use ${CTRL}X.`);
      },
    });
  if (text)
    options.push({
      text: 'Copiar',
      icon: Copy,
      keys: `${CTRL}C`,
      onChoose: () => void copied(text),
    });
  if (canType)
    options.push({
      text: 'Colar',
      icon: ClipboardPaste,
      keys: `${CTRL}V`,
      onChoose: () => void paste(edited, onTell),
    });
  if (field?.value && !grade)
    options.push({
      text: 'Selecionar tudo',
      icon: TextSelect,
      keys: `${CTRL}A`,
      onChoose: () => field.select(),
    });
  return options;
}
/** Over a grade, what its field takes besides a number. */
function gradeOptions({ grade, text, type, canType }: Edited): Option[] {
  if (!canType || !grade) return [];
  const recovers = recoveryTerm(grade.dataset.grade?.split(' ')[1] ?? '') !== null;
  const missed: Option = {
    text: recovers ? 'Faltou (N/C)' : 'Não fez',
    icon: UserX,
    keys: 'N',
    onChoose: () => type('n'),
  };
  return text
    ? [missed, { text: 'Apagar a nota', icon: Eraser, onChoose: () => type('') }]
    : [missed];
}

/** Under a button, and not where the mouse clicked, there is no menu of the browser to go back to. */
type Opened = Offer & { at: DOMRect; isUnder?: boolean };
/**
 * The menu of the mouse's right button, with what the portal does with what it is on. The browser does
 * not let a page open its own menu: it comes with the next click or, at once, with Shift held. A finger
 * held on the page goes on choosing its text, as in every page.
 */
export function usePageMenu(offerOf: (target: Element) => Offer, onTell: (line: string) => void) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const page = useRef<HTMLDivElement>(null);
  /** The next click has the browser's menu. */
  const isAsked = useRef(false);
  const close = () => setOpened(null);
  useEffect(() => {
    if (!opened) return;
    // Another one, with this menu open, is for the browser's.
    addEventListener('contextmenu', close);
    return () => removeEventListener('contextmenu', close);
  }, [opened]);
  const onContextMenu = (event: MouseEvent) => {
    const { pointerType } = event.nativeEvent as PointerEvent;
    if (event.shiftKey || isAsked.current || (pointerType && pointerType !== 'mouse')) {
      isAsked.current = false;
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const target = event.target as Element;
    const offer = offerOf(target);
    const edited = editedAt(target);
    const options = [textOptions(edited, onTell), gradeOptions(edited), ...offer.options].filter(
      (kind) => kind.length,
    );
    setOpened({ ...offer, options, at: new DOMRect(event.clientX, event.clientY, 0, 0) });
  };
  const choose = (option: Option) => {
    close();
    // Once the page can be reached again, under the menu that goes away.
    setTimeout(option.onChoose);
  };
  const native: Option = {
    text: 'Menu do navegador',
    icon: MousePointerClick,
    keys: 'Shift + clique',
    onChoose: () => {
      isAsked.current = true;
      onTell('Clique de novo com o botão direito: o menu do navegador abre.');
    },
  };
  const all = opened ? [...opened.options, ...(opened.isUnder ? [] : [[native]])] : [];
  const menu = opened ? (
    <Popover.Content
      isOpen
      onOpenChange={(open) => open || close()}
      triggerRef={page}
      getTargetRect={() => opened.at}
      placement="bottom start"
      offset={2}
      className="popover pm"
      aria-label="Opções"
    >
      <header>
        {opened.picture}
        <p>
          <strong>{opened.title}</strong>
          <span>{opened.about}</span>
        </p>
      </header>
      <Menu aria-label={opened.title} autoFocus>
        {all.map((kind) => (
          <Menu.Section key={kind[0]!.text} aria-label={kind[0]!.text}>
            {kind.map((option) => {
              const { text, icon: Icon, keys } = option;
              return (
                <Menu.Item key={text} id={text} textValue={text} onAction={() => choose(option)}>
                  <Icon size={16} aria-hidden="true" />
                  <span>{text}</span>
                  {keys ? <kbd>{keys}</kbd> : null}
                </Menu.Item>
              );
            })}
          </Menu.Section>
        ))}
      </Menu>
    </Popover.Content>
  ) : null;
  /** The same menu, under a button that has one. */
  const openUnder = (offer: Offer, button: Element) =>
    setOpened({ ...offer, at: button.getBoundingClientRect(), isUnder: true });
  return { page, onContextMenu, openUnder, menu };
}
