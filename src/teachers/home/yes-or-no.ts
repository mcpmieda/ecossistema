import { plainV1 } from '../../../shared/teachers/names-v1';
import { fluent } from './speech';

/*
 * What the page takes by itself, when it is all that was said (BN-DEC-232): the yes and the no to what waits on it, and to go
 * back on what was just done. Everything else is for Claude.
 */
const ANSWERS = {
  yes: /^(?:sim|ok|certo|ta(?: bom)?|beleza|isso(?: mesmo)?|(?:sim )?(?:quero|pode)(?: sim)?|confirm(?:a|ar|e|o|ado)|(?:sim |ok |pode )?(?:grav|salv)(?:a|ar|e))$/u,
  no: /^(?:nao(?: grav\w*| salv\w*)?|deixa(?: pra la)?|(?:cancel|descart)(?:a|ar|e)(?: tudo| isso| as? notas?| a atividade)?)$/u,
  undo: /^(?:desfa(?:z|zer|ca)|volta atras)(?: tudo| isso)?$/u,
} as const;
/** Only the words. */
export const bare = (text: string): string =>
  plainV1(fluent(text))
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
export function answerIn(text: string): keyof typeof ANSWERS | null {
  const said = bare(text);
  return (
    (Object.keys(ANSWERS) as (keyof typeof ANSWERS)[]).find((one) => ANSWERS[one].test(said)) ??
    null
  );
}
