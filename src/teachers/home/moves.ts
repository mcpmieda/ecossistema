import type { ActionV1 } from '../../../shared/teachers/assistant-v1';
import { reducedMotion } from './device';

/*
 * The page goes where Claude says, as it does with a finger: down, up, to an end of it or to the page before.
 */
export type Move = ActionV1<'move'>;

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
