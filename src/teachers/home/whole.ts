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
/** Of a long request, which class it was is not the doubt. */
const LONG = 7;

export function isWhole(text: string, { is, alone: { reading } }: Hearing): boolean {
  const said = plainV1(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
  if (is === 'guess') return said.split(' ').length <= LONG;
  if (!reading || typeof reading === 'string' || !isPage(reading)) return true;
  // A page where the answer is may be all there is to say, but not when a day was said of it.
  const isLeftToSee =
    reading.page !== null && !reading.lessons && ASKS.test(said) && A_DAY.test(said);
  return !AND_THEN.test(said) && !isLeftToSee;
}
