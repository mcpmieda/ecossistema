import { plainV1 } from '../../../../shared/teachers/names-v1';
import { asWords } from '../wordings';
import type { Touchable } from './screen';

/*
 * The hand of the robot on the page: it touches what Claude chose, as the teacher would. Nothing of it goes round what
 * the page asks by itself, and no grade is saved by it: that is for who says yes to what waits (`saves.ts`).
 */
/** What has no way back is asked first, once, whoever asked for it. */
const ENDS = asWords('sair|apagar|excluir|deletar|esvaziar|remover|limpar|descartar');
/** And what puts something in the school, when nobody said to. */
const SAVES = asWords('gravar|salvar|lancar|criar|enviar|mandar|publicar');
const TO_SAVE = asWords(
  '(?:grav|salv|lanc|cri|envi|mand|publi|confirm|conclu|termin)[a-z]+|pode|pronto|ok|sim|faz|faca|bota|coloca|poe|muda|troca',
);
export const asksFirst = ({ name }: Touchable, text: string): boolean => {
  const called = plainV1(name);
  return ENDS.test(called) || (SAVES.test(called) && !TO_SAVE.test(plainV1(text)));
};

let isTouching = false;
/** While it is the robot who touches: what it has to say of it stays. */
export const isOfRobot = (): boolean => isTouching;

/** As it is typed: React hears of it from the field itself. */
function write(field: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const kind = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(kind.prototype, 'value')!.set!.call(field, text);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
/** Touches it, or writes in it; whether it is still there. */
export function touch({ element, isField }: Touchable, text: string): boolean {
  if (!element.isConnected || element.matches(':disabled')) return false;
  isTouching = true;
  try {
    element.focus({ preventScroll: true });
    if (isField) write(element as HTMLInputElement, text);
    else element.click();
  } finally {
    isTouching = false;
  }
  return true;
}

const QUIET_MS = 300;
const LONGEST_MS = 2500;
/** Once the page has nothing more to change, for what it became to be seen. */
export const settled = (): Promise<void> =>
  new Promise((done) => {
    const end = () => {
      observer.disconnect();
      clearTimeout(quiet);
      clearTimeout(most);
      done();
    };
    let quiet = window.setTimeout(end, QUIET_MS);
    const most = window.setTimeout(end, LONGEST_MS);
    const observer = new MutationObserver(() => {
      clearTimeout(quiet);
      quiet = window.setTimeout(end, QUIET_MS);
    });
    // Not what only moves: the robot and the school never stop.
    const attributeFilter = ['aria-checked', 'aria-selected', 'aria-expanded', 'open', 'hidden'];
    observer.observe(document.body, { childList: true, subtree: true, attributeFilter });
  });

const SENDS = asWords('toque|toca|tocar|clique|clicar|aperte|diga (?:so|apenas)|diga:|arraste');
const CANNOT = asWords('nao (?:consigo|posso|tenho como|da para eu)');
/** Who asks how it is done wants to be told. */
const TEACHES = asWords(
  'como|onde|aonde|ensin[a-z]+|explic[a-z]+|tem como|da (?:pra|para)|que jeito',
);
/** Claude sent the teacher to do it, or said that it cannot. */
export const isSent = (line: string, text: string): boolean => {
  const said = plainV1(line);
  return (SENDS.test(said) || CANNOT.test(said)) && !TEACHES.test(plainV1(text));
};
/** What the teacher was sent to touch, when it is there: the longest name that is in the line. */
export function sentTo(line: string, all: readonly Touchable[]): number | null {
  const said = plainV1(line);
  if (!SENDS.test(said)) return null;
  const found = all
    .map(({ name, isField }, at) => ({ at, name: plainV1(name), isField }))
    .filter(({ name, isField }) => !isField && name.length > 3 && asWords(escaped(name)).test(said))
    .sort((one, other) => other.name.length - one.name.length);
  return found[0] ? found[0].at + 1 : null;
}
const escaped = (words: string) => words.replace(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
