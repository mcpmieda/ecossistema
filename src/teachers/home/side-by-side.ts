import type { ActionV1 } from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import type { ClassTerm } from '../school';
import { AROUND, pieces, whenIn } from './question-text';
import { asWords, setOf } from './wordings';

/*
 * Students beside each other: "compara o 4 com o 7 do 8A", "quem foi melhor na prova, o Davi ou a Camila?". Each is there
 * by the name or by the number in the call, which is of the class that comes after it.
 */
const COMPARES = asWords(
  String.raw`compar(?:a|e|ar|ando|acao)|lado a lado|diferenca entre|(?:quem|qual)(?: .*)? (?:melhor|pior|mais|menos)\b.* ou`,
);
const WORDS = setOf(
  `compara compare comparar comparando comparacao diferenca entre lado melhor pior mais menos vai vao ou dois duas tres ponto
  pontos nota notas media falta faltas faltou faltaram faltosos bem mal passou situacao desempenho aproveitamento resultado resultados`,
);
const CALLED = String.raw`(?<![\p{L}\d])(?:[oa]|n[uú]mero|alun[oa])(?: n[uú]mero)? (\d{1,2})`;
const A_CLASS = String.raw` d[oa] ([6-9])[ºª°]? ?([a-h])(?![\p{L}\d])`;
/** The blanks that are in the place of the class that is known (`classIn`). */
const ITS_CLASS = ' d[oa] (?= {3})';
/** One by the number, and not a grade nor a class, with the class that comes right after. */
const ONE = new RegExp(
  String.raw`${CALLED}(?![\d.,]*\d|[ºª°\p{L}])(?:${A_CLASS}|${ITS_CLASS})?`,
  'giu',
);
const OF_A_CLASS = new RegExp(A_CLASS, 'giu');
const NAMED = /\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu;
const MOST = 8;

/** Who is put beside whom; null when it is anything else. `label` is of the class that is known, or of the one in sight. */
export function besideIn(
  masked: string,
  label: string | undefined,
  isOurs: (label: string) => boolean,
  shown: ClassTerm,
): ActionV1<'student'> | null {
  if (!COMPARES.test(plainV1(masked))) return null;
  // From the end to the beginning: "o 4 e o 7 do 8A" are both of it.
  let own = label;
  let said = masked;
  for (const [all, number, year, letter] of [...masked.matchAll(ONE)].reverse()) {
    if (year) own = `${year}${letter!.toUpperCase()}`;
    else if (all.endsWith(' ')) own = label;
    // Of a number that nobody has, the page says so.
    if (!own || !isOurs(own)) return null;
    const at = said.lastIndexOf(all);
    said = `${said.slice(0, at)}{${own}:${Number(number)}} ${said.slice(at + all.length)}`;
  }
  const who = [...new Set(said.match(NAMED))];
  if (who.length < 2 || who.length > MOST) return null;
  const text = pieces(said.replace(NAMED, ' ').replace(OF_A_CLASS, ' '));
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  const isOfDays =
    !part && text.has(/\bfalt(?:as?|ou|aram|osos)\b/u) && !text.has(/\b(?:notas?|pontos?)\b/u);
  if (!text.knows(AROUND, WORDS)) return null;
  return { do: 'student', who, when, part, of: isOfDays ? 'absences' : '', open: false };
}
