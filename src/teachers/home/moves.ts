import type { ActionV1 } from '../../../shared/teachers/assistant-v1';
import { reducedMotion } from './device';
import { asWords, setOf } from './wordings';

/*
 * The page obeys as it does to a finger: "desce", "sobe lá pra eu ver a foto", "vai pro fim", "mostra o resto", "volta".
 * Whoever says "desce" and names nothing of a student, of a class or of the files is moving the page, whatever the
 * reason; without one of those verbs every word has to be one of these.
 */
export type Move = ActionV1<'move'>;
const DOWN = setOf('desce desca descer descendo descesse');
const UP = setOf('sobe suba subir subindo subisse');
const ROLLS = setOf('rola role rolar rolando rolasse arrasta arrastar');
const BACK = setOf('volta voltar volte');
const START = setOf('comeco inicio topo');
const END = setOf('fim final rodape');
/** What is not in sight yet. */
const REST = setOf('resto restante baixo embaixo');
const LITTLE = setOf('pouco pouquinho tiquinho');
const AROUND = setOf(
  `a o as os um uma e em de da do na no pra pro para por ate ao que se isso essa esta dessa desta nessa nesta eu me mim
  voce gente nos pode poderia consegue da quero queria preciso tem teria como vai vamos ir vem passa leva pula faz favor
  tenta deixa mostra mostrar mostre ver veja ve olhar cade ai aqui la ali agora entao so mais bem robo ei oi ok ta bom
  de novo pagina tela lista turma parte outro outra outros outras coisa coisas alguma anterior antes onde estava tava`,
);
const KNOWN = [BACK, START, END, REST, LITTLE, AROUND, setOf('cima')];
/** Whether a word is one of those the page is moved with. */
export const isMoving = (word: string) =>
  [DOWN, UP, ROLLS, ...KNOWN].some((some) => some.has(word));
/** What has another thing done with it: a grade goes down too, somebody changes desks and a picture is sent. */
const THINGS = asWords(
  'notas?|medias?|pontos?|provas?|atividades?|trabalhos?|tarefas?|simulad[oa]s?|avaliac(?:ao|oes)|recuperacao|tri(?:mestre)?s?|ano|aulas?|salas?|faltas|presencas?|ficha|boletim',
);
const OTHERS = asWords(
  String.raw`arquivos?|documentos?|pastas?|planilhas?|nuvem|cadeiras?|carteiras?|filas?|lugar(?:es)?|quem|qua(?:l|is)|quant[oa]s?|nao|volume|voz|\d+[a-h]?|sexto|setimo|oitavo|nono|(?:sob|sub|desc)\w+ (?:\w+ )?fotos?`,
);
const UNFINISHED = setOf('a o as os e de da do na no pra pro para ao ate que');
/** Of what was told in a list: the one under the other. */
const THE_NEXT = /\b[oa]s? de (?:baixo|cima)$/u;
/** "Mais", right after one of them. */
const AGAIN =
  /^(?:mais|continua|de novo)(?: (?:mais|um|so|pouco|pouquinho|tiquinho|ai|por favor))*$/u;
const SOON_MS = 20_000;
let last: { move: Move; at: number } | null = null;

/** Which way, by the `verb` and by what there is to see. */
function wayOf(verb: string, words: readonly string[]): Move['to'] | undefined {
  const has = (some: ReadonlySet<string>) => words.some((word) => some.has(word));
  const isWhole = words[words.indexOf(verb) + 1] === 'tudo';
  const isUp = UP.has(verb) || words.includes('cima') || (has(BACK) && has(LITTLE));
  // "Tem turma embaixo?" is of the rooms under the others.
  const isDown = ROLLS.has(verb) || (has(REST) && !words.includes('turma'));
  if (has(START) || (isWhole && UP.has(verb))) return 'start';
  if (has(END) || (isWhole && DOWN.has(verb))) return 'end';
  if (DOWN.has(verb)) return 'down';
  if (isUp) return 'up';
  if (isDown) return 'down';
  return has(BACK) ? 'back' : undefined;
}
/** Where the page is told to go, by words alone (`plain`); null when they ask for something else. `isOfSomebody` tells
 * whether a student is named in them. */
export function moveIn(said: string, isOfSomebody: () => boolean = () => false): Move | null {
  const words = said.split(' ');
  const little = words.some((word) => LITTLE.has(word));
  if (last && AGAIN.test(said) && performance.now() - last.at < SOON_MS)
    return { ...last.move, little: little || last.move.little };
  const verb = words.find((word) => !AROUND.has(word) && !LITTLE.has(word)) ?? '';
  const isMoved = [DOWN, UP, ROLLS].some((some) => some.has(verb));
  // "E o resto?" goes on from what was told, "final", alone, answers a question, and "fim do" is of something else.
  const isNext = words[0] === 'e' || THE_NEXT.test(said) || (words.length < 2 && !BACK.has(verb));
  const isCut = UNFINISHED.has(words.at(-1)!);
  const isKnown = words.every((word) => KNOWN.some((some) => some.has(word)));
  if (!isMoved && (isNext || isCut || !isKnown)) return null;
  if (isMoved && (THINGS.test(said) || OTHERS.test(said) || isOfSomebody())) return null;
  const to = wayOf(verb, words);
  return to ? { do: 'move', to, little } : null;
}

/** What is seen goes by but for some lines of it, for nobody to lose their place. */
const MOST = 0.7;
const SOME = 0.3;
/** What the box of the robot is over is not seen. */
const seen = () => document.querySelector('.ta')?.getBoundingClientRect().top ?? innerHeight;

type Navigation = {
  entries: () => readonly { sameDocument: boolean }[];
  currentEntry: { index: number } | null;
};
const navigationOf = () => (window as { navigation?: Navigation }).navigation;
/** How many pages of the portal there are behind this one, for an older Safari, which does not tell: each one is numbered
 * as it comes. One that takes the place of another has no number either, and the history is no longer for it. */
const STEP = 'tp-step';
const stepThere = () => (history.state as Record<string, unknown> | null)?.[STEP];
let [step, long] = [Number(stepThere() ?? 0), history.length];
if (!navigationOf())
  addEventListener('hashchange', () => {
    const there = stepThere();
    if (typeof there === 'number') step = there;
    else {
      if (history.length > long) step += 1;
      history.replaceState({ ...(history.state as object | null), [STEP]: step }, '');
    }
    long = history.length;
  });
/** To the page before, and never out of the portal. */
export function pageBack(): void {
  const navigation = navigationOf();
  const at = navigation?.currentEntry?.index ?? 0;
  const isOurs = navigation ? navigation.entries()[at - 1]?.sameDocument : step > 0;
  if (isOurs) history.back();
  else location.hash = 'hoje';
}

const howToGo = () => (reducedMotion() ? 'auto' : 'smooth');
/** What a finger would move: a student's card, or whatever else is open over the page, which waits still behind it. */
function inFront(): Element | undefined {
  const open = [...document.querySelectorAll('[role="dialog"]')].at(-1);
  return [...(open ? [open, ...open.querySelectorAll('*')] : [])].find(
    (one) =>
      one.scrollHeight > one.clientHeight + 1 &&
      /auto|scroll/u.test(getComputedStyle(one).overflowY),
  );
}
/** Closes what is open over the page, as with a touch on its own button; whether there was something. */
export function closeFront(): boolean {
  const open = [...document.querySelectorAll('[role="dialog"]')].at(-1);
  const button = open?.querySelector<HTMLButtonElement>('button[aria-label="Fechar"]');
  button?.click();
  return Boolean(button);
}
/** What opens is seen from its top, and not from where what was there before was left: a card that is open already only
 * changes whose it is. What is pointed at, or asked for, is brought into sight after that. */
export function fromTop(): void {
  inFront()?.scrollTo({ top: 0 });
  scrollTo(0, 0);
}
/** Goes there, a screen at a time. */
export function go(move: Move): void {
  const behavior = howToGo();
  const front = inFront();
  const tall = front?.clientHeight ?? seen();
  const { scrollHeight } = front ?? document.documentElement;
  const by = (way: number) =>
    (front ?? window).scrollBy({ top: way * tall * (move.little ? SOME : MOST), behavior });
  if (move.to === 'start') (front ?? window).scrollTo({ top: 0, behavior });
  else if (move.to === 'end') (front ?? window).scrollTo({ top: scrollHeight, behavior });
  else if (move.to === 'back') pageBack();
  else by(move.to === 'down' ? 1 : -1);
  last = { move, at: performance.now() };
}

/** As long as a page may take to be there, and what is left around a piece of it. */
const COMES_MS = 4000;
const ROUND = 12;
/** Brings a piece of the page whole into sight, over the box of the robot; from its top, when it does not fit. */
export function bringInSight(where: string): void {
  const until = performance.now() + COMES_MS;
  const look = () => {
    const piece = document.querySelector(where)?.getBoundingClientRect();
    if (piece) {
      const bar = document.querySelector('.shell-topbar')?.getBoundingClientRect().bottom ?? 0;
      const over = piece.top - Math.max(0, bar) - ROUND;
      const under = piece.bottom + ROUND - seen();
      if (over < 0 || under > 0)
        scrollBy({ top: over < 0 ? over : Math.min(over, under), behavior: howToGo() });
    } else if (performance.now() < until) requestAnimationFrame(look);
  };
  // By the second frame the page that opens took the place of the one before.
  requestAnimationFrame(() => requestAnimationFrame(look));
}
