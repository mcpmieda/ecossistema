import { plainV1 } from '../../../../shared/teachers/names-v1';
import { SCHOOL, type SchoolClass } from '../../school';
import { ALL, type Known } from '../answers';
import type { Hearing } from '../hearing';
import { nameOf } from '../measures';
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
const HOW_MANY = String.raw`(?:duas|tres|quatro|cinco|seis|sete|oito|nove|dez|\d+)`;
const CLASSES = '(?:turmas|salas|classes)';
/** All of the teacher's: "as minhas turmas", "nas três", "a escola toda". */
const MINE = asWords(
  [
    `${TO}tod[ao]s (?:as )?(?:(?:minhas|nossas) )?(?:${HOW_MANY} )?${CLASSES}`,
    `${TO}(?:minhas|nossas) (?:${HOW_MANY} )?${CLASSES}(?: todas)?`,
    `${TO}${HOW_MANY} ${CLASSES}(?: minhas)?`,
    `(?:n|d|pr)as ${HOW_MANY}`,
    `${TO}escola (?:toda|inteira)`,
    `${TO}tudo quanto e (?:turma|sala)`,
    'em todas(?: elas)?',
  ].join('|'),
);
/** And everybody in them. */
const MY_STUDENTS = asWords(`${TO}tod[ao]s [ao]s (?:meus|minhas) alun[ao]s`);
const WHO = '(?:quem|(?:aos|os|as|pros|pras)(?: (?:alun|menin)[oa]s)? que|todo mundo que)';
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
const PEOPLE = '(?:mundo|(?:alun|menin)[oa]s?|estudantes|povo|pessoal|galera|gente|eles|elas)';
const EVERYBODY = asWords(
  [
    `${TO}tod[oa]s?(?: [oa]s?)? ${PEOPLE}`,
    `${TO}(?:turma|galera|sala|povo|pessoal|classe)(?: aqui| ai)? (?:tod[oa]|inteir[oa])`,
    `${TO}cada (?:um|alun[oa])`,
    `${TO}(?:geral|todos|todas)`,
    'inteir[oa]',
  ].join('|'),
);
/** By itself, and not "2 turmas" nor the "3" of a name. */
const POINTS = String.raw`(\d{1,2}(?:[.,]\d+)?|zero)`;
const HALF = '(?: e (mei[oa]))?';
const A_GRADE = new RegExp(
  String.raw`(?<![\d.,])${POINTS}${HALF}(?: pontos?)?${HALF}(?![\d.,ºo°ª])`,
  'u',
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

/** The grade for everybody, or for who has none, that is said; null when it is another request. */
export function manyIn(
  { request, masked, named, list, isSaid }: Said,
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
  const isMine = take(MINE) !== null || isOfMine;
  const isOfAll = !isOfBlanks && (take(EVERYBODY) !== null || isOfMine);
  const said = list?.labels ?? (named && isSaid ? [nameOf(named)] : []);
  const isHereToo = said.length > 0 && known.inSight && HERE.test(text);
  const labels = isHereToo ? [...new Set([nameOf(known.group), ...said])] : said;
  // A second number is of something else, and stays.
  const grade = A_GRADE.exec(text);
  if (grade) cut(grade);
  if (!grade || !(isOfAll || isOfBlanks || isMine || labels.length > 1)) return null;
  const words = (text.match(/[a-z]+|\d+/gu) ?? []).filter((word) => !AROUND.has(word));
  const part = [...new Set(words)].join(' ');
  const has = ({ id }: SchoolClass) => partsCalled(part, known.termOf(id)).length > 0;
  // Nobody has one of that name here: it may have been heard wrong, and what it is is not for the page to guess.
  if (!part || !SCHOOL.classes.some(has)) return null;
  const points = grade[1] === 'zero' ? 0 : Number(grade[1]!.replace(',', '.'));
  const classes = isMine ? [ALL] : labels;
  return {
    do: 'grade',
    class: classes.length === 1 && !isMine ? classes[0]! : '',
    part,
    when: '',
    marks: [],
    rest: points + (grade[2] || grade[3] ? 0.5 : 0),
    all: !isOfBlanks,
    except: [],
    doubt: '',
    ...(isMine || classes.length > 1 ? { classes } : {}),
  };
}
