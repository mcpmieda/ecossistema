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
const ENDS = any(IT + any('$', GAP + '$', GAP + MEANT), MEANT, AGAIN);
const PUTS_RIGHT = new RegExp(
  `^(?:${NO})*nao(?:${GAP}(?:es)?pera)?(?:${GAP}?${ENDS}| ?,${GAP}?(?=[a-z]))`,
  'u',
);

const tidy = (text: string) =>
  text
    .replace(/^[\s,.;:!]+/u, '')
    .replace(/[.!]$/u, '')
    .trim();
/** "Não é o 6A, é o 6B": the last of them. */
function lastOfThem(said: string): string | null {
  const [no = '', ...them] = said.split(/\s(?:é|era|foi)\s/iu);
  return them.length > 1 && /(?:^|\s)n[ãa]o,?$/iu.test(no) ? them.at(-1)! : null;
}

/** What was meant, as it was said, when something puts right the answer before: nothing when it only says that it was
 * not it, and null when it puts nothing right. */
export function rightIn(text: string): string | null {
  const said = text.normalize('NFC').trim();
  const last = lastOfThem(said);
  if (last) return last;
  // A letter for a letter: what is found in one is in the same place of the other.
  const found = PUTS_RIGHT.exec(plainV1(said));
  return found && tidy(said.slice(found[0].length));
}
