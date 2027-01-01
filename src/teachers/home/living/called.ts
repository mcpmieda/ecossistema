import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { SchoolClass } from '../../school';
import { refOf } from '../measures';
import { setOf } from '../question-text';
import { fluent } from '../speech';
import { classIn } from '../understand';
import { drawn, type Draws } from './drawn';

/*
 * Whoever is drawn in an answer is asked for by the number in the call, "o 30", "número 30 da 6D": for when the name is
 * one that the microphone does not write.
 */
/** Everybody that is drawn, as they are on the page: "{6D:30}". */
export function shownIn(draws: Draws): string[] {
  const people =
    draws.kind === 'student' ? [draws] : drawn(draws).blocks.flatMap((block) => block.people);
  return [...new Set(people.map(({ group, student }) => refOf(group, student)))];
}
/** What may be said around it. */
const AROUND = setOf(
  `me robo abre abrir abra mostra mostrar mostre ver veja quero queria fala fale falar sobre como esta ta vai e eh quem
  qual a o do da de aluno aluna numero n chamada ai aqui agora entao ficha cartao nota notas por favor pra mim situacao`,
);
const CALLED = /(?<![a-z\d])(?:o|a|d[oa]|numero|n|alun[oa]) (\d{1,2})(?![\d.,])/u;
/** Of everybody that is `shown`, whoever has the number that was said: more than one when two classes have it, and null
 * when it is something else or nobody there has it. */
export function calledOnPage(
  text: string,
  shown: readonly string[],
  group: SchoolClass,
): string[] | null {
  const { rest, label, isSaid } = classIn(fluent(text), group);
  const said = plainV1(rest);
  const [, number] = CALLED.exec(said) ?? [];
  const others = (said.match(/[a-z\d]+/gu) ?? []).filter((one) => !AROUND.has(one));
  if (!number || others.length > 1) return null;
  const found = shown.filter(
    (who) => who.endsWith(`:${Number(number)}}`) && (!isSaid || who.startsWith(`{${label}:`)),
  );
  return found.length ? found : null;
}
