import type { Hearing } from './hearing';
import { isPage } from './hearing';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { asWords } from './wordings';

/*
 * Whether what the page read of a request by itself may be all of it (BN-DEC-213). What is left over is for Claude, who
 * does the whole of it: a request half done is worse than one that takes a moment more.
 */
/** "Abre o calendário e vai pra março": a second thing to do. */
const DOES = [
  'abr|vai|vamos|va|mostr|fech|volt|diz|diga|fal[ae]|ve|veja|procur|baix',
  'lanc|cri[ae]|reserv|troc|poe|ponha|bot[ae]|coloc|marc|apag|grav|salv|muda|mude',
].join('|');
const AND_THEN = new RegExp(
  String.raw`\be (?:(?:depois|ja|ai|tambem|me|entao) )*(?:${DOES})[a-z]*\b`,
  'u',
);
const A_DAY = asWords('segunda|terca|quarta|quinta|sexta|sabado|hoje|amanha|dia|semana');
const ASKS =
  /^(?:\S+ ){0,2}(?:tem|ha|existe|quando|qual|quais|quem|quanto|quantos|quantas|sera)\b/u;

type Alone = Pick<Hearing['alone'], 'reading' | 'did'>;
/** What is there, or was said: who "ela" is, which one is "a segunda" and what goes "também" is known by who sees the page
 * and heard it all. "No segundo trimestre" is a name by itself. */
const ORDER = '(?:primeir|segund|terceir|quart|quint|ultim|penultim)[oa]s?';
const POINTS = asWords(
  [
    '[dn]?el[ea]s?|(?:[dn]?ess[ea]s?|(?<!quem |que |como )[dn]?est[ea]s?)(?! (?:trimestre|tri|ano|mes|semana))',
    '[dn]?isso|[dn]?isto|[dn]?aquel[ea]s?|[dn]?aquilo',
    'outr[oa]s?|tambem|mesm[oa]s?|debaixo|de (?:baixo|cima|antes|novo)|anterior|antes|sobr(?:ou|aram)',
    `${ORDER}(?! (?:trimestre|tri|unidade|ano|feira|aula))(?<!(?:na|da|de|pra|para) (?:segunda|quarta|quinta))`,
  ].join('|'),
);
/** "Está", of what is, points to nothing. */
const IS = /(?<!\p{L})est(?:á|ão)(?!\p{L})/giu;
export const pointsAway = (text: string): boolean => POINTS.test(plainV1(text.replace(IS, 'é')));
/** To do it something would have to be asked. The page asks nothing by itself: only whose grade it is, which only the
 * teacher knows, and the yes to what is ready. */
export const asksByItself = ({ did, reading }: Alone): boolean => {
  if (did?.do === 'ask') return true;
  if (!reading || typeof reading === 'string' || reading.isOfOne) return false;
  return reading.cards.length > 0 && reading.line.trim().endsWith('?');
};

export function isWhole(text: string, { reading }: Alone): boolean {
  const said = plainV1(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
  if (!reading || typeof reading === 'string' || !isPage(reading)) return true;
  // A page where the answer is may be all there is to say, but not when a day was said of it.
  const isLeftToSee =
    reading.page !== null && !reading.lessons && ASKS.test(said) && A_DAY.test(said);
  return !AND_THEN.test(said) && !isLeftToSee;
}
