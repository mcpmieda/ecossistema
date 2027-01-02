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

/** Somewhere to go is asked for. */
export const OPENS = asWords(
  'abr[a-z]+|mostr[a-z]+|ver|veja|(?:vai|vamos|volta|passa|pula|leva|quero|bota|me) [a-z ]*(?:pr[ao]|[oa])|entr(?:a|ar)|cade|olhada|procur[a-z]+|ach[ae]r?',
);
