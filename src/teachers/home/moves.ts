import { reducedMotion } from './device';

/*
 * The page obeys as it does to a finger: "desce", "sobe", "vai pro fim", "volta". Only what is said whole is one
 * of these: "desce as notas do 7A" asks for something else.
 */
const PLEASE = '(?:(?:pode|vai|agora|entao|robo|por favor|da pra|quero|me) )*';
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
  `volta(?:r)?(?: (?:pra |para |a |na )?(?:pagina|tela)(?: (?:anterior|de antes))?)?`,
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
/** To the page before, and never out of the portal. */
function goBack(): void {
  const { navigation } = window as { navigation?: Navigation };
  const at = navigation?.currentEntry?.index ?? 0;
  if (navigation?.entries()[at - 1]?.sameDocument) history.back();
  else location.hash = 'hoje';
}

export const isMove = (said: string) =>
  [START, END, DOWN, UP, BACK].some((way) => way.test(said));
/** Goes where it was told to, by its words alone (`plain`); false when they ask for something else. */
export function moves(said: string): boolean {
  const behavior = reducedMotion() ? 'auto' : 'smooth';
  const by = (way: number) =>
    scrollBy({ top: way * seen() * (A_LITTLE.test(said) ? SOME : MOST), behavior });
  if (START.test(said)) scrollTo({ top: 0, behavior });
  else if (END.test(said)) scrollTo({ top: document.documentElement.scrollHeight, behavior });
  else if (DOWN.test(said)) by(1);
  else if (UP.test(said)) by(-1);
  else if (BACK.test(said)) goBack();
  else return false;
  return true;
}
