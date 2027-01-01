import { plainV1 } from '../../../shared/teachers/names-v1';

/*
 * "Não, era a tela do Davi", "não, eu pedi todas as notas", "não é isso": whoever says so after an answer was not
 * understood, and says it again. The microphone writes no comma: "não era a tela do Davi" is the same.
 */
const any = (...ways: string[]) => `(?:${ways.join('|')})`;
const GAP = '[ ,.;:!]+';
const NO = `${any('errado', 'errou', 'opa', 'ei', 'ai', 'calma', '(?:es)?pera', 'robo', 'mas', 'nao')}${GAP}`;
/** "É isso", "foi isso que eu pedi". */
const IT = `${any('e ', 'era ', 'foi ', '')}${any('isso', 'ess[ea]', 'assim')}${any(' nao', ' ai', ' que (?:eu )?(?:pedi|quer(?:o|ia)|falei)')}?`;
const TO = `${any('(?: (?:pra|para))?(?: voce)?(?: (?:pra|para|que))?', '')}(?= )`;
const MEANT = any(
  `(?:eu )?(?:te )?(?:to |estou |tava |estava )?${any('pedi(?:ndo)?', 'falei', 'disse', 'quis dizer', 'quer(?:o|ia)(?: dizer| e)?')}${TO}`,
  `${any('e', 'era', 'foi')}${TO}`,
);
/** "Não, as notas dele", and not "não mostra", which asks for nothing. */
const AGAIN = '(?=(?:[oa]s?|[dn][oa]s?|todas?|todos|so) )';
const PUTS_RIGHT = new RegExp(
  `^(?:${NO})*nao(?:${GAP}(?:es)?pera)?(?:${GAP}?${any(`${IT}(?:$|${GAP}$|${GAP}${MEANT})`, MEANT, AGAIN)}| ?,${GAP}?(?=[a-z]))`,
  'u',
);

/** "Não é o 6A, é o 6B": the last of them. */
const NOT_THIS =
  /^.*?n[ãa]o[\s,]+(?:é|era|foi)\s.{2,40}?[\s,]+(?:é|era|foi)\s+(?:(?:pra|para)\s+)?(?<it>.+)$/iu;

/** What was meant, as it was said, when something puts right the answer before: nothing when it only says that it was
 * not it, and null when it puts nothing right. */
export function rightIn(text: string): string | null {
  const said = text.normalize('NFC').trim();
  const it = NOT_THIS.exec(said)?.groups?.it;
  if (it) return it;
  // A letter for a letter: what is found in one is in the same place of the other.
  const found = PUTS_RIGHT.exec(plainV1(said));
  return found && said.slice(found[0].length).replace(/^[\s,.;:!]+|[\s.!]+$/gu, '');
}
