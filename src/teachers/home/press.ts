import type { ActionV1 } from '../../../shared/teachers/assistant-v1';

/*
 * The buttons of a page that only open or show something, pressed by their names as with a finger. None of them saves,
 * changes or takes anything away.
 */
export type Pressed = ActionV1<'press'>['button'];
/** What it is read as, and the page it is on; on all of them without one. */
type Button = { name: string; page: 'notas' | 'sala' | null };
export const BUTTONS: Readonly<Record<Pressed, Button>> = {
  historico: { name: 'Histórico da turma', page: 'notas' },
  sorteio: { name: 'Sortear aluno', page: 'sala' },
  umporum: { name: 'Lançar um por um', page: 'notas' },
  avisos: { name: 'Avisos da escola', page: null },
};

/** As long as the page it is on may take to be there. */
const COMES_MS = 4000;
const nameOf = (button: Element) => button.getAttribute('aria-label') ?? button.textContent?.trim();
const buttonNow = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find(
    (one) => nameOf(one) === name && !one.disabled,
  );
/** Presses it; of another page, once `open` has brought that one. */
export function press(button: Pressed, open: (page: NonNullable<Button['page']>) => void): void {
  const { name, page } = BUTTONS[button];
  const here = buttonNow(name);
  if (here) return here.click();
  if (!page) return;
  open(page);
  const until = performance.now() + COMES_MS;
  const look = () => {
    const there = buttonNow(name);
    if (there) there.click();
    else if (performance.now() < until) requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}
