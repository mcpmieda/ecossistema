import { plainV1 } from '../../../shared/teachers/names-v1';
import { asWords } from './wordings';

/*
 * Whether what was said may be taken to the letter, as the name of something (BN-DEC-213). Who answers a question also
 * complains, changes their mind and speaks of what was there before: with any word of somebody who talks, and not of a
 * name, whoever understands it is Claude. It may be wrong to one side only: a name that goes to Claude is still a name.
 */
const IS_TALK = asWords(
  [
    'voce|robo|opc(?:ao|oes)|alternativas?|bota(?:o|oes)|sugest(?:ao|oes)|suger[a-z]+|titulo|nome',
    'nenhuma?|[dn]?ess[ea]s?|[dn]?est[ea]s?|[dn]?aquel[ea]s?|[dn]?aquilo|[dn]?isso|[dn]?isto|anterior|outr[ao]',
    'ah|eh|oh|opa|oxe|hum|ih|eita|entao|assim|tipo|mesm[ao]|ai|aqui|la|agora|antes|depois|ja|melhor|pior|ruim|ruins',
    '(?:de|em) ?(?:baixo|cima)|eu|me|mim|vai|vou|vamos|pode|sei|tanto|coisa|algo|alguma?|cara de|por favor',
    'fal(?:ei|ou|ando)|disse|digo|quis|quer(?:o|ia)?|acho|pedi[a-z]*|gostei|err(?:ei|ado|ada|ou)',
    '(?:apag|tir|digit|escrev|troc|volt|desfa[zc]|cancel|esquec|esper)[a-z]*|mud(?:a|ar|e|ei|ou)',
  ].join('|'),
);
/** "A primeira", "a segunda": one of those that were there, and the name of nothing. */
const IS_PLACE = /^(?:(?:[ao]|n[ao]|d[ao]|e|eh) )*(?:primeir|segund|terceir|ultim)[ao]$/u;
export function isPlainAnswer(text: string): boolean {
  const said = plainV1(text)
    .replace(/[^a-z\d?]+/gu, ' ')
    .trim();
  return said !== '' && !said.includes('?') && !IS_TALK.test(said) && !IS_PLACE.test(said);
}
