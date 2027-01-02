import { plainV1 } from '../../../../shared/teachers/names-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import { LONGEST_NAME } from '../activity';
import type { Known } from '../answers';
import { listener } from '../hearing';
import { capital } from '../measures';
import { isPlainAnswer } from '../plain-answer';
import { partIn } from '../understand';
import { asWords, setOf } from '../wordings';
import { whole, withoutSubjects, type Sentence } from './pieces';

/*
 * What a new activity is called, in what is left of a request once its worth, its days and its classes are out of it. It
 * is as the teacher wrote it. With anything in it that may not be a name, nobody here knows it.
 */
/** What only joins one piece to the next, or is said to the robot. */
export const LINKS = setOf(
  `e eh que ela ele vai ser sera fica com para pra pro pros pras de do da no na nos nas em a o as os mas essa esse isso foi
  uma um ai ta ok viu beleza certo entao por favor gentileza obrigado obrigada robo mim agora la aqui ja tambem so mesmo`,
);
/** And what comes between a name and the day. */
const LAST = setOf(
  'entregar entrega entregue entre dias marcada marcado data prazo periodo valor proxima proximo',
);
/** Before a name, in an answer. */
const FIRST = setOf(
  'e eh que ah hum bom entao vai pode ser seria coloca bota poe chama nome com ai aqui la acho sei',
);
const ARTICLES = setOf('o a os as um uma');
export const wordsOf = (text: string) => text.match(/\S+/gu) ?? [];
export const plainWord = (word: string) => plainV1(word).replace(/[^a-z\d]/gu, '');
/** Without what is only around it: "é o sarau de poesia e vai" is the "sarau de poesia". */
function trimmed(said: string): string {
  const words = wordsOf(said).filter((word) => /[\p{L}\d]/u.test(word));
  if (/^(?:pra|para) mim$/iu.test(words.slice(0, 2).join(' '))) words.splice(0, 2);
  const isLast = (word: string) => LINKS.has(word) || LAST.has(word);
  while (words.length > 1 && isLast(plainWord(words.at(-1)!))) words.pop();
  let isAfterIs = false;
  while (words.length > 1 && FIRST.has(plainWord(words[0]!)))
    isAfterIs = /^(?:e|eh)$/u.test(plainWord(words.shift()!));
  if (isAfterIs && words.length > 1 && ARTICLES.has(plainWord(words[0]!))) words.shift();
  // "Crase," is the crase, and "D. Pedro I" keeps its point.
  return words
    .join(' ')
    .replace(/^[:,–-]/u, '')
    .replace(/[:,–-]$/u, '');
}

/** With one of these it is no name, but something else that was said. */
const NO_NAME = asWords(
  String.raw`nao|alias|digo|desculpa|(?:cri|mud|troc|coloc|bot|corrig|apag|grav|salv)(?:a|ar|e|ei|ou)|quero|queria|preciso|val(?:e|er|endo|or)|\d+ pontos?|dias? \d+|quem|qual|quais|eu|voce|eles|elas|gente|vou|vao|coisa|caso|(?:so|quando|se) (?:se )?(?:der|puder|chover)|porque|prova|provinha|teste|simulado|paralela|recuperacao|avaliacao`,
);
const MOST_WORDS = 8;
const isName = (name: string) =>
  /\p{L}/u.test(name) &&
  isPlainAnswer(name) &&
  // "A chamada da sala 6" is no name, and in "o certo é mapa é do relevo" nobody knows where it begins.
  !/^[dn][aeo]s?\s/iu.test(name) &&
  !/\sé\s/iu.test(name) &&
  name.length <= LONGEST_NAME &&
  wordsOf(name).length <= MOST_WORDS &&
  !LINKS.has(plainWord(name)) &&
  !NO_NAME.test(plainV1(name));
/** What is asked of the school, or said to the class, has these, and seldom does a name. */
const OF_SCHOOL = asWords(
  'notas?|medias?|faltas?|falt(?:ou|aram)|faltos[oa]s?|aulas?|salas?|turmas?|projetor|reservas?|agenda|alun[oa]s?|trimestre|tri|ta|tem|vai|vamos|anot[a-z]+|marc(?:a|ar)|registr(?:a|ar)|(?:a|re)prov[a-z]+|todo mundo|tod[oa]s|cada|del[ea]s?|extra|bonus|atividades|avaliativa|legal|facil|dificil|rapid[oa]|simples|diferente|surpresa|qualquer|sext[oa] ano|setimo|oitavo ano|nono ano|semana que vem|mes|igual',
);
/** Whether it may be a name when nobody said that it is one: it is nothing of the school, of no student and of nothing that
 * has grades already. */
function isAloneName(name: string, known: Known): boolean {
  const isOfSomebody = listener(known, false).listen(name).said.masked.includes('{');
  return (
    isName(name) &&
    // "Atividade 12 do livro", and "3 trabalhos".
    !/^\d/u.test(name) &&
    !OF_SCHOOL.test(plainV1(name)) &&
    !isOfSomebody &&
    !partIn(name, known.termOf(known.group.id))
  );
}

/** As the teacher wrote it: "Os três porquinhos", and not "Os 3 porquinhos". */
export function asWritten(name: string, request: string): string {
  if (!/\d/u.test(name) || request.includes(name)) return name;
  const words = wordsOf(request.normalize('NFC'));
  for (let size = wordsOf(name).length; size <= wordsOf(name).length + 3; size += 1)
    for (let at = 0; at + size <= words.length; at += 1) {
      const piece = words.slice(at, at + size).join(' ');
      if (inDigitsV1(piece) === name) return piece;
    }
  return name;
}

/** Where a name ends. */
const END = /[|;\n]|[,:](?!\d)|[.!?](?=\s|$)/u;
const endOf = (rest: string) => END.exec(rest)?.index ?? rest.length;
/** Before a name, and nothing else. "O nome dos melhores" and "chama a professora" are not. */
const CALLED = whole(
  [
    `(?:o |com o |com |de |cujo )*(?:nome|titulo)(?: (?:dela|dele|da atividade|do trabalho|da tarefa|desse trabalho|dessa atividade|disso))?(?: (?:e|eh|vai ser|sera|fica|seria|como|de|para|pra|por|pode ser))+`,
    String.raw`com (?:o )?(?:nome|titulo)|(?<=[|,;]\s*)nome`,
    `(?:que |vai |pode )*se cham(?:a|ar|e)(?: de)?|chamad[ao]|(?:vai |pode )?cham(?:a|ar|e)(?:-se)?(?! [ao]s? )(?: (?:de|como))*`,
    `intitulad[ao]|nomead[ao]|renome(?:ia|ie|ar)(?: (?:para|pra|como|de))?`,
  ].join('|'),
);
/** The name after "o nome é", "chamada"; nothing when it is not said so, and null when nobody here knows it. */
export function calledIn(text: Sentence): string | null | undefined {
  const [called] = text.plain.matchAll(CALLED);
  if (!called) return undefined;
  const from = called.index + called[0].length;
  const end = from + endOf(text.text.slice(from));
  const name = trimmed(text.text.slice(from, end));
  text.cut(called.index, end);
  return isName(name) ? name : null;
}

/** "De leitura", "sobre frações", "em grupo", "para casa": what an activity is of. */
const IS_OF = /^\s*(?:(?:de|do|da|dos|das|sobre|em|com) |(?:para|pra) casa\b)/u;
/** Of an activity that is all there is to say, and not of one "do livro" or "de casa". */
const ONLY_OF = /^(?:de|sobre) (?!casa\b)/iu;
/** Of these it is not said what it is called. */
const NO_KIND = asWords(
  String.raw`semana|ano|bimestre|hora|gente|minhas?|meus?|ess[ae]|noss[ao]|eles|elas|valor|classe|(?:uma?|duas|dois|tres|\d+) `,
);
/** Only a place for grades: it has no name of its own. A seminar is one. */
const isUnnamed = (kind: string) => /^(?:atividade|atv|coluna)/u.test(plainV1(kind));
/** What it is of, right after what it is; nothing when that is not said, and null when nobody here knows. */
export function ofIn(text: Sentence, from: number, kind: string): string | null | undefined {
  const rest = text.text.slice(from);
  if (!IS_OF.test(plainV1(rest))) return undefined;
  const end = endOf(rest);
  const what = trimmed(rest.slice(0, end));
  const words = wordsOf(withoutSubjects(what)).filter((word) => !word.includes('#'));
  // "De ciências", of who teaches it, and "de" alone.
  if (words.every((word) => LINKS.has(plainWord(word)))) return undefined;
  const own = what.replace(/^\S+\s/u, '');
  // "De português sobre crase".
  if (withoutSubjects(own).startsWith('#')) return null;
  if (NO_KIND.test(plainV1(what)) || OF_SCHOOL.test(plainV1(what)) || !isName(own)) return null;
  text.cut(from, from + end);
  return isUnnamed(kind) && ONLY_OF.test(what) ? own : `${capital(kind)} ${what}`;
}
/** What is left in one piece, when it may only be the name; empty when nothing is, and null when nobody here knows. */
export function leftIn(
  text: Sentence,
  known: Known,
  around: ReadonlySet<string>,
  kind = '',
): string | null {
  const isSomething = (piece: string) =>
    wordsOf(withoutSubjects(piece)).some((word) => {
      const plain = plainWord(word);
      return plain && !word.includes('#') && !around.has(plain);
    });
  const [piece, ...others] = [...text.text.matchAll(/[^|;.!?]+|\.(?=\d)/gu)].filter(([one]) =>
    isSomething(one),
  );
  if (!piece) return isUnnamed(kind) ? '' : capital(kind);
  const name = trimmed(piece[0]);
  if (others.length || !isAloneName(name, known)) return null;
  text.cut(piece.index, piece.index + piece[0].length);
  return kind && !isUnnamed(kind) ? `${capital(kind)} ${name}` : name;
}
