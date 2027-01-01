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
const MINE = asWords(
  '(?:(?:em|n?[ao]s?|pr?as?|para|d?e|d[ao]s?) )*(?:tod[ao]s )?(?:as )?minhas turmas(?: tod[ao]s)?|(?:(?:em|para|pra|nas|as) )*todas as turmas|em todas(?: elas)?|(?:(?:n|d|pr)?a )?(?:para a )?escola (?:toda|inteira)|(?:nas|pras|para as) (?:duas|tres|quatro|cinco|seis|sete|oito)(?: turmas)?',
);
/** Who has no grade in it: who missed it, or did not hand it in, is waiting for one too. */
const BLANKS = asWords(
  '(?:(?:para|pra|pro|a) )?(?:quem|(?:tod[oa]s )?(?:os|as)?(?: alun[oa]s)? ?que|todo mundo que) (?:ainda )?(?:(?:esta|ta|estao|tao|ficou|ficaram) sem(?: nota)?(?: nenhuma)?|nao (?:tem|tinha|fez|fizeram|entregou|entregaram|recebeu|receberam)(?: nota)?(?: ainda)?|falt(?:ou|aram|a))|(?:(?:para|pra|pro) )?o resto(?: da turma)?|(?:(?:para|pra|pros|para os) )?(?:os )?(?:outros|demais)',
);
const EVERYBODY = asWords(
  '(?:(?:para|pra|pro|a) )?(?:todo mundo|geral|cada um|(?:a )?(?:turma|galera|sala) (?:toda|inteira)|tod[oa]s(?: (?:os|as) (?:alun[oa]s|menin[oa]s)| eles)?)',
);
/** By itself, and not "2 turmas" nor the "3" of a name. */
const A_GRADE =
  /(?<![\d.,])(\d{1,2}(?:[.,]\d+)?|zero)(?: e (mei[oa]))?(?: pontos?)?(?![\d.,]|[ºo°ª])/u;
const AROUND = setOf(
  `coloca coloque colocar bota bote botar poe ponha por lanca lance lancar da de dar deixa deixe deixar marca marque marcar registra
  registrar quero queria pode poderia vou vai me faz favor robo ai aqui la agora entao ok a o as os um uma na no nas nos em do das dos
  tirou tiraram ganhou ganharam recebeu receberam ficou ficaram fez fizeram para pra pro e que com nota notas atividade atividades avaliacao chamada nome isso mesmo ta valendo essa esse so turma turmas`,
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
    .trim();
  const take = (words: RegExp): RegExpExecArray | null => {
    const found = words.exec(text);
    if (found) text = `${text.slice(0, found.index)} ${text.slice(found.index + found[0].length)}`;
    return found;
  };
  const isMine = take(MINE) !== null;
  const isOfBlanks = take(BLANKS) !== null;
  const isOfAll = !isOfBlanks && take(EVERYBODY) !== null;
  const grade = take(A_GRADE);
  const labels = list?.labels ?? (named && isSaid ? [nameOf(named)] : []);
  if (!grade || !(isOfAll || isOfBlanks || isMine || labels.length > 1)) return null;
  const words = (text.match(/[a-z]+|\d+/gu) ?? []).filter((word) => !AROUND.has(word));
  const part = words.join(' ');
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
    rest: points + (grade[2] ? 0.5 : 0),
    all: !isOfBlanks,
    except: [],
    doubt: '',
    ...(isMine || classes.length > 1 ? { classes } : {}),
  };
}
