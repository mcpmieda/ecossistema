import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { SchoolClass } from '../../school';
import { setOf } from '../question-text';
import { placeOf } from '../replies';
import { fluent } from '../speech';
import { classIn } from '../understand';
import { drawn, type Draws } from './drawn';

/*
 * Whoever is drawn in an answer is asked for by the number in the call, "o 30", "número 30 da 6D", or by the place they
 * have there, "o segundo da lista": for when the name is one that the microphone does not write.
 */
/** Everybody that is drawn, as they are on the page: "6D:30". */
export function shownIn(draws: Draws): string[] {
  const people =
    draws.kind === 'student' ? [draws] : drawn(draws).blocks.flatMap((block) => block.people);
  return people.map(({ group, student }) => `${group.label}:${student.number}`);
}
/** What may be said around it. "No segundo" is a trimester, and "os 3" are as many. */
const AROUND = setOf(
  `me robo abre abrir abra mostra mostrar mostre ver veja quero queria fala fale falar sobre como esta ta vai e eh quem
  qual a o do da de aluno aluna numero n lista chamada pagina ai aqui agora entao ficha cartao nota notas por favor pra mim
  situacao`,
);
const CALLED = /(?<![a-z])(?:o|a|d[oa]|numero|n|alun[oa]) (?=\S+(?: d[oa] (?:lista|pagina)| |$))/u;
/** "A segunda" may be the day. */
const DAY = /^(?:segund|quart|quint|sext)a$/u;
/** Of everybody that is `shown`, whoever is asked for so: more than one when two have the same number, and null when it is
 * something else or nobody there has it. */
export function calledOnPage(
  text: string,
  shown: readonly string[],
  group: SchoolClass,
): string[] | null {
  const { rest, label, isSaid } = classIn(fluent(text), group);
  const words = plainV1(rest).match(/\d+[ºo°ª]?|[a-z]+/gu) ?? [];
  const [word, ...more] = words.filter((one) => !AROUND.has(one));
  if (!word || more.length || !CALLED.test(`${words.join(' ')} `)) return null;
  const among = isSaid ? shown.filter((who) => who.startsWith(`${label}:`)) : shown;
  const place = DAY.test(word) && !words.includes('lista') ? undefined : placeOf(word);
  const found =
    place === undefined
      ? among.filter((who) => who.endsWith(`:${word}`))
      : among.filter((who) => who === among.at(place - 1));
  return found.length ? found : null;
}
