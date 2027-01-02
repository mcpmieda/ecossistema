import { plainV1 } from '../../../shared/teachers/names-v1';
import { fluent } from './speech';

/*
 * What the page takes by itself, when it is all that was said (BN-DEC-232): the yes and the no to what waits on it, and to go
 * back on what was just done. Everything else is for Claude.
 */
type Answer = 'yes' | 'no' | 'undo';
const SAID: Readonly<Record<Answer, string>> = {
  yes: `sim, ok, certo, ta, ta bom, beleza, isso, isso mesmo, quero, pode, sim quero, sim pode, quero sim, pode sim, confirma, confirmo, confirmar,
    confirmado, grava, grave, gravar, salva, salve, salvar, pode gravar, pode salvar, sim grava, sim salva, sim pode gravar, ok grava`,
  no: `nao, nao grava, nao salva, deixa, deixa pra la, cancela, cancelar, cancela isso, cancela tudo, cancela a atividade, descarta, descartar,
    descarta isso, descarta tudo, descarta a nota, descarta as notas`,
  undo: 'desfaz, desfazer, desfaca, desfaz isso, desfaca isso, desfaz tudo, desfaca tudo, volta atras',
};
const ANSWERS: ReadonlyMap<string, Answer> = new Map(
  (Object.keys(SAID) as Answer[]).flatMap((answer) =>
    SAID[answer].split(/,\s+/u).map((one) => [one, answer] as const),
  ),
);
/** Only the words. */
export const bare = (text: string): string =>
  plainV1(fluent(text))
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
export const answerIn = (text: string): Answer | null => ANSWERS.get(bare(text)) ?? null;
