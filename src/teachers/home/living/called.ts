import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { SchoolClass } from '../../school';
import { many, refOf } from '../measures';
import { asWords, setOf } from '../wordings';
import { fluent } from '../speech';
import { classIn } from '../understand';
import type { Person } from './drawn';
import { wantsMore } from './guide';
import type { Choice } from './pieces';
import { besidesNow, choicesNow, type Besides } from './steps';

/*
 * Whoever is drawn in an answer is asked for by the number in the call, "o 30", "número 30 da 6D": for when the name is
 * one that the microphone does not write.
 */
/** Everybody that is drawn, as they are on the page: "{6D:30}". */
export const shownIn = (people: readonly Pick<Person, 'group' | 'student'>[]): string[] => [
  ...new Set(people.map(({ group, student }) => refOf(group, student))),
];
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

/** "Só quem caiu": what each choice of the page is asked for by. Who is almost there is also below, and comes first. */
const KINDS: readonly (readonly [Exclude<Choice['kind'], 'class'>, RegExp])[] = [
  ['near', asWords('quase(?: la)?|perto|falta(?:m|ndo)? pouco')],
  ['undone', asWords('nao (?:fez|fizeram|entreg(?:ou|aram))')],
  ['blank', asWords('(?:sem|falta(?:m|ndo)?) (?:a )?notas?|em branco')],
  ['up', asWords('sub(?:iu|iram|indo)|melhor(?:ou|aram|ando)|cresc(?:eu|eram)')],
  ['down', asWords('ca(?:iu|iram|indo)|pior(?:ou|aram|ando)|baix(?:ou|aram)')],
  ['same', asWords('na mesma|igual|nao mud(?:ou|aram)')],
  ['below', asWords('abaixo|(?:no|em) vermelho|vermelhos?')],
  ['passing', asWords('acima|no minimo|(?:no|em) verde|verdes?|passando')],
  ['absent', asWords('falt(?:a|as|ou|aram|oso|osos|ando)')],
];
const ONLY = asWords('so|somente|apenas|filtr(?:a|ar|e)');
const AROUND_ONLY = setOf(
  `me robo abre mostra mostrar mostre ver veja quero queria deixa deixe agora entao e ai aqui a o as os um uma de do da dos das no na
  nos nas em pra para mim por favor que quem aluno alunos aluna alunas turma esta estao ta tao tem teve ficou ficaram minimo media mes
  la so somente apenas filtra filtrar filtre pagina tela`,
);
const EVERYBODY = asWords('tod[oa]s?|filtro');
const AROUND_ALL = setOf(
  `me robo mostra mostrar mostre ver veja ve quero queria volta volte voltar voltam traz traga tira tire tirar limpa agora entao e ai
  aqui a o as os de do da novo outra vez pra para com por favor todo todos toda todas mundo gente aluno alunos turma turmas filtro eles`,
);
const wordsOf = (text: string): readonly string[] => text.match(/[a-z\d]+/gu) ?? [];
/** Of whom only the page is asked to show, or that it shows everybody again; null when it is something else. */
function onlyIn(text: string, group: SchoolClass): { only: string; told: string } | null {
  const said = plainV1(text);
  if (
    besidesNow().only &&
    EVERYBODY.test(said) &&
    wordsOf(said).every((one) => AROUND_ALL.has(one))
  )
    return { only: '', told: 'Todo mundo de volta na página.' };
  if (!ONLY.test(said)) return null;
  const { rest, label, isSaid } = classIn(text, group);
  const left = plainV1(rest);
  const way = isSaid ? undefined : KINDS.find(([, words]) => words.test(left));
  if (!isSaid && !way) return null;
  const kind = way?.[0] ?? 'class';
  const others = wordsOf(way ? left.replace(way[1], ' ') : left).filter(
    (one) => !AROUND_ONLY.has(one),
  );
  // With more than it, or of a class that is not there, it is another question.
  const found = choicesNow().filter((one) => {
    if (one.kind !== kind || (isSaid && one.name !== label)) return false;
    const names = isSaid ? [] : wordsOf(plainV1(one.name));
    return others.every((word) => names.includes(word));
  });
  const isByName = kind === 'blank' || kind === 'undone';
  const [first, second] = found;
  if (!first || (isByName && second)) return null;
  return { only: first.key, told: onlyText(first) };
}
/** "Só o 6A, 4 alunos." */
export const onlyText = ({ say, who }: Pick<Choice, 'say' | 'who'>) =>
  `Só ${say}, ${many(who.length, 'aluno')}.`;
/** What changes in the answer in sight, with what was said, and what is told of it: all there is of each one, or only
 * some of them. */
export function moreIn(
  said: string,
  group: SchoolClass,
): { more: Partial<Besides>; told: string } | null {
  const text = fluent(said);
  if (wantsMore(text))
    return { more: { isWhole: true }, told: 'Os detalhes de cada um estão na página.' };
  const found = onlyIn(text, group);
  return found && { more: { only: found.only }, told: found.told };
}
