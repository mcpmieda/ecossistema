import { plainV1 } from '../../../shared/teachers/names-v1';
import type { Heard } from './hearing';
import { nameOf } from './measures';
import { asWords } from './wordings';

/*
 * What is not understood as it was said is read again in other ways, and only for what opens, shows or answers: what puts
 * a grade in, or changes anything else, has to be understood in the very words that were said.
 */
const HE = /(^|[^\p{L}])([dn])?(el[ea])(?=$|[^\p{L}])/giu;
/** "As faltas dela", "abre ele", with the name of whoever that is. */
export const withName = (text: string, name: string): string =>
  text.replace(HE, (_, edge: string, of: string | undefined, who: string) => {
    const one = /a$/iu.test(who) ? 'a' : 'o';
    return `${edge}${of?.toLowerCase() ?? ''}${one} ${name}`;
  });

/** And then what it was: "os que não estão abaixo" puts nothing right. */
const IT_WAS = String.raw`(?=(?:[dn]?[oa]s?|pr[oa]|abr\p{L}+|mostr\p{L}+|sexto|s[ée]timo|oitavo|nono)\s|[6-9])`;
const PUT_RIGHT = new RegExp(
  String.raw`[\s,]+(?:n[ãa]o|ali[áa]s|ou melhor|digo)[\s,]+(?:(?:n[ãa]o|espera|pera)[\s,]+)*(?:(?:é|era)\s+)?${IT_WAS}`,
  'iu',
);
/** "Abre o 6A, não, o 6B": what was said last. */
export const lastSaid = (text: string): string => text.split(PUT_RIGHT).at(-1) ?? '';

const LETTERS: Readonly<Record<string, string>> = { ser: 'c', ce: 'c', se: 'c', be: 'b', de: 'd' };
const A_YEAR = '(sexto|s[ée]timo|oitavo|nono|[6-9])([ºo]?(?: ano)?)';
const A_LETTER = '(ser|[cs][êe]|[bd][êe]|[a-h])';
const TWO_LETTERS = new RegExp(
  String.raw`${A_YEAR},? [a-h],? n[ãa]o,? (?:[oaé] )?${A_LETTER}[\s.!]*$`,
  'iu',
);
/** "O nono A, não, C", which the microphone writes as "o nono a não ser": the class of the same year that was said last. */
export const classPutRight = (text: string): string =>
  text.replace(TWO_LETTERS, (_, year: string, kind: string, letter: string) => {
    const last = plainV1(letter);
    return `${year}${kind} ${(LETTERS[last] ?? last).toUpperCase()}`;
  });

/** Somewhere to go is asked for. */
export const OPENS = asWords(
  'abr[a-z]+|mostr[a-z]+|ver|veja|(?:vai|vamos|volta|passa|pula|leva|quero|bota|me) [a-z ]*(?:pr[ao]|[oa])|entr(?:a|ar)|cade|olhada|procur[a-z]+|ach[ae]r?',
);
/** Then it asks for something else, which is not to be lost. */
const ASKS = asWords(
  String.raw`quem|qual|quais|quant[oa]s?|quando|como|por que|notas?|medias?|falt[a-z]+|abaixo|acima|aulas?|horario|provas?|trimestres?|tri|recuperacao|alunos|lanc[a-z]+|reserv[a-z]+|apag[a-z]+|cri[ae]r?|mud[ae]r?|troc[a-z]+|senta[a-z]*|mapa|tabela|semana|nao|\d+`,
);
/** "Ô meu rei, abre aí o 9C pra eu dar uma olhada": the class, or the student, that is to be opened, with no other word. */
export function nearestOf({ said, clean }: Heard): string | null {
  const { named, isSaid, isOfSeveral, masked, request } = said;
  const rest = plainV1(masked.replace(/\{[^{}]+\}/gu, ' '));
  const names = [...masked.matchAll(/\{[^{}]+\}(?:\|\{[^{}]+\})*/gu)];
  if (isOfSeveral || names.length > 1 || !OPENS.test(plainV1(clean)) || ASKS.test(rest))
    return null;
  const [name] = names;
  if (name) {
    // The name as it was said, which may still be of more than one.
    const before = masked.slice(0, name.index);
    const after = masked.slice(name.index + name[0].length);
    const who = request.slice(before.length, request.length - after.length).trim();
    return ['mostra', who, ...(named && isSaid ? ['do', nameOf(named)] : [])].join(' ');
  }
  return named && isSaid ? `abre o ${nameOf(named)}` : null;
}
