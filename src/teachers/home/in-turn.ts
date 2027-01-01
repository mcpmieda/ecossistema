import { plainV1 } from '../../../shared/teachers/names-v1';
import { setOf } from './wordings';

/*
 * "A primeira da lista", "o terceiro", "o próximo", "mais um": one of those who were just told, or of the class in sight,
 * by the place they have there. "No segundo" and "o segundo trimestre" are of the year.
 */
const PLACES = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim', 'oitav', 'non'];
const LAST = /^ultim[oa]$/u;
const NEXT = /^(?:proxim[oa]|seguinte)$/u;
const BEFORE = /^anterior$/u;
const ONE_MORE = /^(?:(?:e|agora|mostra|ve|so) )*mais uma?$/u;
const AROUND = setOf(
  `o a os as e da do de dessa desse essa esse lista chamada turma aluno aluna aluninho agora ai entao so mostra mostrar mostre abre abrir abra
  ver ve veja quero me mim pra para eu ele ela dele dela isso que mais menos faltou tirou nota tela pagina pode robo por favor
  quem e era vai passa pula`,
);
/** Over the card of a student, as a finger does: what else is said that way is for Claude, who knows whose card it is. */
const PASSES = /^(?:passa|pula)(?: (?:ess[ea]|el[ea]))?$/u;
const RETURNS = /^volta (?:uma?|pr[oa] anterior)$/u;
const SEEN = setOf('mostra mostrar mostre abre abrir abra ver ve veja tela pagina');

export type Turn = {
  /** The place in the list, from the first or, below nought, from the last; or so many after whoever is there. */
  at: number;
  isFromNow: boolean;
  /** It asks to see the page of whoever it is. */
  isSeen: boolean;
  /** "Da lista", "o próximo": of the class too, when nobody was told. */
  isOfClass: boolean;
};
/** What one word says of the place. */
function placeIn(word: string): Pick<Turn, 'at' | 'isFromNow'> | null {
  const place = PLACES.findIndex((one) => word === `${one}o` || word === `${one}a`);
  if (place >= 0) return { at: place, isFromNow: false };
  if (LAST.test(word)) return { at: -1, isFromNow: false };
  if (NEXT.test(word)) return { at: 1, isFromNow: true };
  return BEFORE.test(word) ? { at: -1, isFromNow: true } : null;
}
/** The place that is asked for, when every word is of that; `isOnCard` with a student open. */
export function turnIn(text: string, isOnCard = false): Turn | null {
  const words: string[] = plainV1(text).match(/[a-z\d]+/gu) ?? [];
  const isSeen = words.some((word) => SEEN.has(word));
  const all = words.join(' ');
  if (isOnCard && RETURNS.test(all)) return { at: -1, isFromNow: true, isSeen, isOfClass: true };
  if (ONE_MORE.test(all) || (isOnCard && PASSES.test(all)))
    return { at: 1, isFromNow: true, isSeen, isOfClass: true };
  let turn: Pick<Turn, 'at' | 'isFromNow'> | null = null;
  for (const word of words) {
    const found = placeIn(word);
    if (found && turn) return null;
    // "Vai pro próximo" is of them, and "vai pro terceiro" of the trimester.
    if (!found && !AROUND.has(word) && word !== 'pro') return null;
    turn ??= found;
  }
  if (!turn || (!turn.isFromNow && words.includes('pro'))) return null;
  const isOfClass = turn.isFromNow || words.includes('lista') || words.includes('chamada');
  return { ...turn, isSeen, isOfClass };
}
/** Whoever is in that place of a list. */
export function inTurn(
  { at, isFromNow }: Turn,
  list: readonly string[],
  now: string | undefined,
): string | undefined {
  if (!isFromNow) return list.at(at);
  const from = now === undefined ? -1 : list.indexOf(now);
  return list[from + at];
}
