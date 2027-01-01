import { reducedMotion } from './device';

/*
 * The page obeys as it does to a finger: "desce", "sobe", "vai pro fim", "volta". Only what is said whole is one
 * of these: "desce as notas do 7A" asks for something else.
 */
const PLEASE = '(?:(?:isso|pode|vai|agora|entao|robo|por favor|da pra|quero|me) )*';
const PAGE = '(?: (?:a |na |da |d?esta )?(?:pagina|tela|lista))?';
const MORE = '(?: (?:mais|ai|aqui|para mim|pra mim|por favor|de novo|robo))*';
const LITTLE = '(?: (?:so )?(?:um )?(?:pouco|pouquinho|tiquinho))?';
const whole = (ways: string) => new RegExp(`^${PLEASE}(?:${ways})$`, 'u');
const going = (verb: string, side: string) =>
  whole(
    `(?:${verb}${PAGE}|(?:rol[ae]r?${PAGE} )?(?:mais )?(?:pra|para) ${side})${MORE}${LITTLE}${MORE}${PAGE}`,
  );
const DOWN = going('des(?:ce|ca|cer)', 'baixo');
const UP = going('(?:sob[ea]|suba|subir)', 'cima');
const TO = '(?:(?:ir|ate|sobe|desce|volta|rola) )*(?:ate )?(?:pro|pra o|para o|ao|o)';
const START = whole(`${TO} (?:comeco|inicio|topo)${PAGE}|sobe tudo`);
const END = whole(`${TO} (?:fim|final|rodape)${PAGE}|desce tudo`);
const BACK = whole(
  `volta(?:r)?(?: (?:pra |para |a |na )?(?:pagina|tela|lista|turma)(?: (?:anterior|de antes))?)?`,
);
const A_LITTLE = /\b(?:pouco|pouquinho|tiquinho)\b/u;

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
function goBack(): void {
  const navigation = navigationOf();
  const at = navigation?.currentEntry?.index ?? 0;
  const isOurs = navigation ? navigation.entries()[at - 1]?.sameDocument : step > 0;
  if (isOurs) history.back();
  else location.hash = 'hoje';
}

/** "Mais", right after one of them. */
const AGAIN = whole(`(?:mais|continua|de novo)${MORE}${LITTLE}`);
const SOON_MS = 20_000;
let before = { said: '', at: -Infinity };
/** What was said in so many words, "mais" too. */
const wordsOf = (said: string) =>
  AGAIN.test(said) && performance.now() - before.at < SOON_MS ? before.said : said;
/** Which of them was said, by its words alone (`plain`): -1 when they ask for something else. */
export const moveIn = (said: string) =>
  [START, END, DOWN, UP, BACK].findIndex((way) => way.test(wordsOf(said)));
const howToGo = () => (reducedMotion() ? 'auto' : 'smooth');
/** Goes where it was told to; false when it was told something else. */
export function moves(told: string): boolean {
  const said = wordsOf(told);
  const behavior = howToGo();
  const by = (way: number) =>
    scrollBy({ top: way * seen() * (A_LITTLE.test(said) ? SOME : MOST), behavior });
  if (START.test(said)) scrollTo({ top: 0, behavior });
  else if (END.test(said)) scrollTo({ top: document.documentElement.scrollHeight, behavior });
  else if (DOWN.test(said)) by(1);
  else if (UP.test(said)) by(-1);
  else if (BACK.test(said)) goBack();
  else return false;
  before = { said, at: performance.now() };
  return true;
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
