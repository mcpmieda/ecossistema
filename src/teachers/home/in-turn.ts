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
/** Only of whoever comes after or before: "vai pro terceiro" is of the trimester. */
const TO_ONE = setOf(
  'pro manda mande chama chame bota bote coloca coloque poe traz traga cade cartao ficha',
);
/** Over the card of a student it is passed by word as by the finger: "passa", "pula esse", "volta um", "o de antes". */
const START = '^(?:(?:e|agora|ai|entao|vai|pode|so) )*';
const END = '(?: (?:um|uma|mais|esse|essa|ele|ela|aluno|aluna|ai|robo|por favor))*$';
const PASSED = [
  {
    by: 1,
    said: '(?:passa|passe|passar|pula|pule|pular|avanca|avance|avancar)(?: (?:pra|para) frente)?',
  },
  { by: 1, said: '(?:pra|para) frente' },
  { by: -1, said: '(?:volta|volte|voltar) (?:mais )?(?:um|uma)' },
  {
    by: -1,
    said: '(?:volta|volte|voltar) (?:pro|pra|para o|para a|o|a) (?:anterior|de antes|outro|outra)',
  },
  { by: -1, said: '(?:passa|vai|volta) (?:pra|para) tras|(?:o|a) de antes' },
].map(({ by, said }) => ({ by, said: new RegExp(`${START}(?:${said})${END}`, 'u') }));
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
/** The place that is asked for, when every word is of that; `isOnCard` with a student open. */
export function turnIn(text: string, isOnCard = false): Turn | null {
  const words: string[] = plainV1(text).match(/[a-z\d]+/gu) ?? [];
  const isSeen = words.some((word) => SEEN.has(word));
  const all = words.join(' ');
  const passed = isOnCard ? PASSED.find(({ said }) => said.test(all))?.by : undefined;
  const by = passed ?? (ONE_MORE.test(all) ? 1 : undefined);
  if (by) return { at: by, isFromNow: true, isSeen, isOfClass: true };
  let turn: Pick<Turn, 'at' | 'isFromNow'> | null = null;
  for (const word of words) {
    const place = PLACES.findIndex((one) => word === `${one}o` || word === `${one}a`);
    const step = Number(NEXT.test(word)) - Number(BEFORE.test(word));
    const found =
      (place >= 0 && { at: place, isFromNow: false }) ||
      (LAST.test(word) && { at: -1, isFromNow: false }) ||
      (step !== 0 && { at: step, isFromNow: true }) ||
      null;
    if (found && turn) return null;
    if (!found && !AROUND.has(word) && !TO_ONE.has(word)) return null;
    turn ??= found;
  }
  if (!turn || (!turn.isFromNow && words.some((word) => TO_ONE.has(word)))) return null;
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
