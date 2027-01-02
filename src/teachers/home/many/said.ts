import { plainV1 } from '../../../../shared/teachers/names-v1';
import { SCHOOL, type SchoolClass } from '../../school';
import { ALL, roomsOf, type Known } from '../answers';
import type { Hearing } from '../hearing';
import { nameOf } from '../measures';
import { classIn } from '../understand';
import { asWords, setOf } from '../wordings';
import { partsCalled, type GradeAll } from './plan';

/*
 * "Coloca 3 para todo mundo na atividade dos jogos", "3 pra quem tá sem nota em Jogos nas minhas turmas": one grade, for
 * whom, in what and in which classes. Each of these is taken out, and what is left has to be the name of something that
 * has a grade in one of the classes: with any other word, whoever reads the whole request reads it.
 */
type Said = Hearing['heard']['said'];
/** What may come before whom, or where, it is for. */
const TO = '(?:(?:em|n[ao]s?|ao?s?|pr[ao]s?|para|de|d[ao]s?|[ao]s?) )*';
const NUMBERS = ['duas', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const HOW_MANY = String.raw`(?:${NUMBERS.join('|')}|\d+)`;
const CLASSES = '(?:turmas|salas|classes)';
/** "Nas duas atividades" is of no class. */
const NOT_OF_WORK = '(?! (?:atividades|avaliacoes|notas))';
/** All of the teacher's: "as minhas turmas", "nas três", "a escola toda". */
const MINE = asWords(
  [
    `${TO}tod[ao]s (?:as )?(?:(?:minhas|nossas) )?(?:${HOW_MANY} )?${CLASSES}`,
    `${TO}(?:minhas|nossas) (?:${HOW_MANY} )?${CLASSES}(?: todas)?`,
    `${TO}${HOW_MANY} ${CLASSES}(?: minhas)?`,
    `(?:n|d|pr)as ${HOW_MANY}${NOT_OF_WORK}`,
    `${TO}escola (?:toda|inteira)`,
    `${TO}tudo quanto e (?:turma|sala)`,
    'em todas(?: elas)?',
  ].join('|'),
);
/** "A turma toda que fez" is only who did it, and the page does not know who that is. */
const NOT_ONLY =
  '(?! que (?:[a-z]+ )?(?:fez|fizeram|tirou|tiraram|ganhou|ganharam|ganha|ganham|recebeu|receberam|ficou|ficaram|leva|levam))';
/** And everybody in them. Only the girls, "as alunas", are not everybody. */
const MY_STUDENTS = asWords(`${TO}todos os meus alunos${NOT_ONLY}`);
const WHO = '(?:quem|(?:aos|os|pros)(?: (?:alun|menin)os)? que|todo mundo que)';
/** Who has no grade in it: who missed it, or did not hand it in, is waiting for one too. */
const BLANKS = asWords(
  [
    `${TO}${WHO} (?:(?:ainda|so|que) )*(?:ta|esta|tao|estao|ficou|ficaram|tiver|estiver) (?:(?:ainda) )?(?:sem(?: nota| nada)?(?: nenhuma)?|em branco|devendo)`,
    `${TO}${WHO} (?:ainda )?nao (?:tem|tinha|teve|fez|fizeram|entregou|entregaram|recebeu|receberam|ganhou)(?: nota| nada)?(?: nenhuma)?(?: ainda)?`,
    `${TO}${WHO} (?:ainda )?falt(?:a|ou|aram)`,
    `${TO}resto(?: da turma)?`,
    `${TO}(?:outros|demais)`,
  ].join('|'),
);
const PEOPLE = '(?:mundo|(?:alun|menin)os?|estudantes|povo|pessoal|galera|gente|eles|elas)';
const EVERYBODY = asWords(
  `(?:${[
    `${TO}tod[oa]s?(?: [oa]s?)? ${PEOPLE}`,
    `${TO}(?:turma|galera|sala|povo|pessoal|classe)(?: aqui| ai)? (?:tod[oa]|inteir[oa])`,
    `${TO}cada (?:um|aluno)`,
    `${TO}(?:geral|todos|todas)`,
    'inteir[oa]',
  ].join('|')})${NOT_ONLY}`,
);
/** By itself, and not "2 turmas" nor the "3" of a name. */
const POINTS = String.raw`(\d{1,2}(?:[.,]\d+)?|zero)`;
const HALF = '(?: e (mei[oa]))?';
const A_GRADE = new RegExp(
  String.raw`(?<![\d.,])${POINTS}${HALF}(?: pontos?)?${HALF}(?![\d.,ºo°ª])`,
  'gu',
);
/** With a class that is said, the one in sight too: "aqui e no 8A". */
const HERE = /\be (?:aqui|n?essa turma)\b|\b(?:aqui|n?essa turma) e\b/u;
const AROUND = setOf(
  `coloca coloque colocar bota bote botar poe ponha por lanca lance lancar da de dar deixa deixe deixar marca marque marcar registra
  registre registrar preenche preencha completa complete atribui atribua sapeca mete quero queria pode poderia vou vai me faz favor robo
  ai aqui la agora entao ok a o as os um uma na no nas nos ao aos em do das dos tirou tiraram ganhou ganharam ganha ganham leva levam
  recebeu receberam ficou ficaram fica ficam fez fizeram para pra pro e que com nota notas atividade atividades avaliacao chamada nome
  isso mesmo eh ta valendo essa esse nessa dessa so turma turmas eu viu ne lancando sao ser`,
);
/** What a number after it is the name of, and not a grade: "a atividade 2", "a lista 4". */
const isNamed = (text: string, { index }: RegExpExecArray) => {
  const before = text.slice(0, index).trimEnd().split(' ').at(-1)!;
  return (
    /^[a-z]+$/u.test(before) &&
    (/^(?:atividade|avaliacao|chamada)$/u.test(before) || !AROUND.has(before))
  );
};
/** Whether "nas duas turmas" are all of these classes. Of more of them, which two is for the teacher to say. */
function isAllOf(said: string, groups: readonly SchoolClass[]): boolean {
  const word = new RegExp(HOW_MANY, 'u').exec(said)?.[0];
  if (!word) return true;
  const many = Number(word) || NUMBERS.indexOf(word) + 2;
  return [groups.length, roomsOf(groups).length].includes(many);
}
/** The classes it is for: the ones that are said, also with "todos os meus alunos do 6A", or all of the teacher's, as
 * `mine` says it. Null when which ones they are is for the teacher to say. */
function classesOf(
  mine: string | false,
  labels: string[],
  { having, isOfSubject }: { having: readonly SchoolClass[]; isOfSubject: boolean },
): Pick<GradeAll, 'class' | 'classes'> | null {
  const isAll = mine !== false && !labels.length;
  if (!isAll && labels.length < 2) return { class: labels[0] ?? '' };
  // "As turmas de Português", of who teaches two subjects, are not all of theirs.
  if (isOfSubject && new Set(SCHOOL.classes.map(({ subject }) => subject)).size > 1) return null;
  if (!isAll) return { class: '', classes: labels };
  const isWhole = [SCHOOL.classes, having].some((some) => isAllOf(mine, some));
  return isWhole ? { class: '', classes: [ALL] } : null;
}

/** The grade for everybody, or for who has none, that is said; null when it is another request. */
export function manyIn(
  { text: whole, request, masked, named, list, isSaid }: Said,
  known: Known,
): GradeAll | null {
  // Somebody by the name is a grade of their own, and a question changes none.
  if (masked.includes('{') || request.includes('?')) return null;
  let text = plainV1(list?.rest ?? request)
    .replace(/[^a-z\d.,\s]/gu, ' ')
    .replace(/[.,](?!\d)/gu, ' ')
    .replace(/\s+/gu, ' ')
    .replace(/\bum e mei[oa]\b/gu, '1,5')
    .trim();
  const cut = ({ index, 0: found }: RegExpExecArray) => {
    text = `${text.slice(0, index)} ${text.slice(index + found.length)}`;
  };
  const take = (words: RegExp): RegExpExecArray | null => {
    const found = words.exec(text);
    // Said twice, it is the same.
    for (let at = found; at; at = words.exec(text)) cut(at);
    return found;
  };
  const isOfBlanks = take(BLANKS) !== null;
  const isOfMine = take(MY_STUDENTS) !== null;
  const mine = take(MINE);
  const isMine = mine !== null || isOfMine;
  const isOfAll = !isOfBlanks && (take(EVERYBODY) !== null || isOfMine);
  const said = list?.labels ?? (named && isSaid ? [nameOf(named)] : []);
  const isHereToo = said.length > 0 && known.inSight && HERE.test(text);
  const labels = isHereToo ? [...new Set([nameOf(known.group), ...said])] : said;
  // A second number is of something else, and stays.
  const numbers = [...text.matchAll(A_GRADE)];
  const grade = numbers.find((one) => !isNamed(text, one)) ?? numbers[0];
  if (grade) cut(grade);
  if (!grade || !(isOfAll || isOfBlanks || isMine || labels.length > 1)) return null;
  const words = (text.match(/[a-z]+|\d+/gu) ?? []).filter((word) => !AROUND.has(word));
  const part = [...new Set(words)].join(' ');
  const having = SCHOOL.classes.filter(({ id }) => partsCalled(part, known.termOf(id)).length > 0);
  // Nobody has one of that name here: it may have been heard wrong, and what it is is not for the page to guess.
  if (!part || !having.length) return null;
  const { isOfSubject } = classIn(whole, known.group);
  const classes = classesOf(isMine && (mine?.[0] ?? ''), labels, { having, isOfSubject });
  if (!classes) return null;
  const points = grade[1] === 'zero' ? 0 : Number(grade[1]!.replace(',', '.'));
  return {
    do: 'grade',
    ...classes,
    part,
    when: '',
    marks: [],
    rest: points + (grade[2] || grade[3] ? 0.5 : 0),
    all: !isOfBlanks,
    except: [],
    doubt: '',
  };
}
