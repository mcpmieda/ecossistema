import type { ActionV1 } from '../../../shared/teachers/assistant-v1';
import { asWords, setOf } from './wordings';

/*
 * "Abre o histórico", "sorteia um aluno": the buttons of a page that only open or show something, pressed by their names
 * as with a finger. None of them saves, changes or takes anything away.
 */
export type Pressed = ActionV1<'press'>['button'];
type Button = {
  said: RegExp;
  /** What it is read as, and the page it is on; on all of them without one. */
  name: string;
  page: 'notas' | 'sala' | null;
};
export const BUTTONS: Readonly<Record<Pressed, Button>> = {
  historico: { said: asWords('historico'), name: 'Histórico da turma', page: 'notas' },
  sorteio: { said: asWords('sorte(?:ia|ie|ar|io)'), name: 'Sortear aluno', page: 'sala' },
  umporum: { said: asWords('uma? por uma?'), name: 'Lançar um por um', page: 'notas' },
  avisos: { said: asWords('avisos?|sininho|sino'), name: 'Avisos da escola', page: null },
};
const KNOWN = setOf(
  `abre abrir abra abri abriu abril mostra mostrar mostre ver veja quero queria preciso deixa eu me pra para mim pro por
  favor robo ai aqui agora la entao o a os as um uma em no na da das de do dos dessa desta essa nessa turma turmas nota
  notas escola aluno aluna alguem aperta apertar aperte toca tocar clica clicar botao vai vamos bora lanca lancar digitar
  fazer faz pode voce poderia historico sorteia sorteie sortear sorteio aviso avisos sino sininho`,
);
/** The button that is said, and nothing else; by its words alone. */
export function pressIn(said: string): Pressed | null {
  if (!said.split(' ').every((word) => KNOWN.has(word))) return null;
  const [found] = (Object.keys(BUTTONS) as Pressed[]).filter((one) => BUTTONS[one].said.test(said));
  return found ?? null;
}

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
