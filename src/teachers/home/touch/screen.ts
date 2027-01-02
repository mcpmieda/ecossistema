/*
 * What the page has to be touched right now, as somebody who does not see it is told: each button by its name, in the
 * piece of the page it is in. The robot is told the same and answers with the number, and the page touches it
 * (BN-DEC-213). So a new page is born with the robot knowing how to use it, as long as its buttons say what they are.
 */
export type Touchable = {
  /** The piece of the page: "Páginas", "Histórico". */
  at: string;
  name: string;
  /** Chosen, open or on, when it may be; and of a field, what is written there. */
  state: string;
  isField: boolean;
  element: HTMLElement;
};
/** Where words, a value or a day are written. A password is for nobody else to write. */
const FIELDS =
  'textarea, input:is(:not([type]), [type="text"], [type="search"], [type="number"], [type="date"], [type="time"])';
const TOUCHED = [
  FIELDS,
  'button',
  'a[href]',
  'summary',
  'input:is([type="checkbox"], [type="radio"])',
  ...['button', 'link', 'tab', 'radio', 'checkbox', 'switch', 'option', 'menuitem'].map(
    (role) => `[role="${role}"]`,
  ),
].join();
/** What the robot neither reads nor touches: itself, and what is only of the teacher. */
const NOT_ITS = '[data-robot="off"], .ta, [aria-hidden="true"], [inert]';
/** What is told in another way, each thing by its number: the files of a folder. */
const TOLD_APART = '.nv-things';
/** Whose grades and seats they are is for the grades and for the seats: here nobody is touched by chance, and a grade, which
 * is saved as it is typed, is never typed. Nor is the yes to what the robot itself asked, nor the sheet of a lesson, which
 * it is told of and changes piece by piece. */
const LEFT_OUT = `[data-student], .tp-field, .nv-proposal, .ls-words, .ls-question, ${NOT_ITS}`;
const PIECES =
  ':is(dialog, [role="dialog"], [role="menu"], [role="listbox"], [role="radiogroup"], [role="tablist"], nav, section, aside, fieldset, form, main, [role="group"], [role="region"])';
const LONGEST = 60;

const tidy = (text: string) => text.replace(/\s+/gu, ' ').trim();
/** What is written in it, with a space between one piece and the next: "6A Português 1". */
function wordsOf(element: Element): string {
  const pieces: string[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const { data, parentElement } = walker.currentNode as Text;
    if (!parentElement?.closest('[aria-hidden="true"]')) pieces.push(data);
  }
  return tidy(pieces.join(' '));
}
const labelled = (element: Element): string => {
  const by = element.getAttribute('aria-labelledby')?.split(/\s+/u) ?? [];
  const told = by.map((id) => wordsOf(document.getElementById(id) ?? element)).join(' ');
  return tidy(element.getAttribute('aria-label') ?? told);
};
function nameOf(element: HTMLElement): string {
  const isField = element.matches(FIELDS);
  const [label] = (element as HTMLInputElement).labels ?? [];
  const own = labelled(element) || (isField ? '' : wordsOf(element));
  const said = own || (label && wordsOf(label)) || tidy(element.title);
  return (said || tidy(element.getAttribute('placeholder') ?? '')).slice(0, LONGEST);
}
function stateOf(element: HTMLElement): string {
  if (element.matches(FIELDS)) {
    const { value } = element as HTMLInputElement;
    return value ? `escrito: ${value.slice(0, LONGEST)}` : 'vazio';
  }
  const is = (name: string) => element.getAttribute(name);
  const isChosen =
    (element instanceof HTMLInputElement && element.checked) ||
    ['aria-checked', 'aria-selected', 'aria-pressed'].some((name) => is(name) === 'true') ||
    ![null, 'false'].includes(is('aria-current'));
  if (isChosen) return 'escolhido';
  return is('aria-expanded') === 'true' ? 'aberto' : '';
}
function pieceOf(element: HTMLElement): string {
  for (let at = element.closest(PIECES); at; at = at.parentElement?.closest(PIECES) ?? null) {
    const title = at.querySelector('h1, h2, h3');
    const name = labelled(at) || (title ? wordsOf(title) : '');
    if (name) return name.slice(0, LONGEST);
  }
  return '';
}
const isThere = (element: HTMLElement): boolean =>
  element.getClientRects().length > 0 &&
  !element.closest(LEFT_OUT) &&
  !element.matches(':disabled, [aria-disabled="true"]') &&
  getComputedStyle(element).visibility !== 'hidden';

/** What is one line to who reads it. */
const LINES = 'tr, li, p, h1, h2, h3, h4, button, a, label, dt, dd, summary, div, section, article';
const MOST_READ = 8000;
/** All that is written on the page now, as far down as it goes, a piece in each line. */
export function readNow(): string {
  const lines = new Map<Element, string[]>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const { data, parentElement: parent } = walker.currentNode as Text;
    const line = parent?.closest(LINES);
    if (!line || !tidy(data) || parent!.closest(`${NOT_ITS}, ${TOLD_APART}, script, style`))
      continue;
    if (!parent!.getClientRects().length) continue;
    lines.set(line, [...(lines.get(line) ?? []), tidy(data)]);
  }
  for (const field of document.querySelectorAll<HTMLInputElement>(FIELDS))
    if (field.value && isThere(field)) lines.set(field, [`${nameOf(field)}: ${field.value}`]);
  return [...lines.values()]
    .map((pieces) => pieces.join(' '))
    .join('\n')
    .slice(0, MOST_READ);
}

/** As many as are told, of the page and of each piece of it: a week of rooms to book has one for each lesson. */
const MOST = 120;
const MOST_IN_PIECE = 24;
/** In the order of the page. What is inside another one is that one. */
export function touchablesNow(): Touchable[] {
  const all = [...document.querySelectorAll<HTMLElement>(TOUCHED)].filter(
    (element) => !element.parentElement?.closest(TOUCHED) && isThere(element),
  );
  const many = new Map<string, number>();
  const isTold = ({ at, name }: Touchable) => {
    const before = many.get(at) ?? 0;
    if (name) many.set(at, before + 1);
    return name !== '' && before < MOST_IN_PIECE;
  };
  return all
    .map((element) => ({
      at: pieceOf(element),
      name: nameOf(element),
      state: stateOf(element),
      isField: element.matches(FIELDS),
      element,
    }))
    .filter(isTold)
    .slice(0, MOST);
}
/** In pieces of the size that the school takes. */
export const inPieces = (text: string): string[] => text.match(/[\s\S]{1,3900}/gu) ?? [];
/** As Claude reads it: each piece of the page in a line, and each thing with its number, from 1. */
export function toldTouch(all: readonly Touchable[]): string[] {
  const lines = new Map<string, string[]>();
  for (const [index, { at, name, state, isField }] of all.entries()) {
    const own = lines.get(at) ?? [];
    const as = state && `(${state})`;
    own.push([index + 1, isField && 'campo', `“${name}”`, as].filter(Boolean).join(' '));
    lines.set(at, own);
  }
  return [...lines].map(([at, own]) => `${at || 'No alto'}: ${own.join('; ')}`.slice(0, 3900));
}
