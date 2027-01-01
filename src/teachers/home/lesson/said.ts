import { plainV1 } from '../../../../shared/teachers/names-v1';
import { SUBJECTS } from '../../subjects';
import { setOf } from '../wordings';
import type { Look } from './paper';

/*
 * What is asked to be written for a lesson, said in the ways that are said the most: any other goes to Claude, who
 * sends it here too. "Cria uma atividade valendo 5 pontos" is of the grades, and not of this.
 */
const WRITES =
  'faz|faca|fazer|cria|crie|criar|monta|monte|montar|escreve|escreva|escrever|elabora|elabore|elaborar|prepara|prepare|preparar|gera|gere|gerar|quero|queria|preciso de';
/** "A primeira atividade" is one of the school's own titles. */
const ORDINAL = String.raw`(?:primeir|segund|terceir|quart|quint|sext)[ao]|\d+ ?[aªoº]`;
const SMALL = String.raw`[ao]|pra|para|mim|gente|ai|uma?|outr[oa]|mais|nov[oa]|boa|bom|lista|de|\d+|duas?|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze|vinte|${ORDINAL}`;
const IS_NEXT = new RegExp(String.raw`\b(?:${ORDINAL}) atividade\b`, 'u');
const WHAT =
  'prova|provinha|simulado|avaliacao|atividades?|trabalho|trabalhinho|folha de (?:exercicios|atividades|questoes)|exercicios?|questoes|questao|perguntas|plano de aula|textos?|textinho';
const ORDER = new RegExp(
  String.raw`\b(?:${WRITES})(?: (?:${SMALL}))* (?<what>${WHAT})(?: (?:avaliativa|diagnostica|paralela))?\b`,
  'u',
);
/** What it is about, or how it is answered: only what is written has that. */
const INSIDE =
  /\b(?:sobre|acerca|gabarito|multipla escolha|de marcar|(?:\d+|\w+) (?:questoes|perguntas|exercicios|aulas))\b/u;
const OF_ITSELF =
  /^(?:plano de aula|textos?|textinho|folha de \w+|questoes|questao|perguntas|exercicios?)$/u;
/** What may have a column for its grade too. */
const MAY_BE_GRADED = /^(?:atividade|trabalho|trabalhinho)$/u;
const WORTH = /\b(?:val(?:e|endo|er)|pontos?)\b/u;
/** What only a column has: how much it is worth, its day and its name. */
const DATED = /\b(?:amanha|hoje|dia \d+|semana que vem|ate (?:[ao] )?\w+)\b/u;
const WEEKDAY =
  /\b(?:pra|para|n[ao]) (?:[ao] )?(?:proxim[ao] )?(?:segunda|terca|quarta|quinta|sexta|sabado)\b/u;
const CALLED = /\b(?:chamad[ao]|intitulad[ao]|nome)\b/u;
const isOfColumn = (said: string) => [WORTH, DATED, WEEKDAY, CALLED].some((one) => one.test(said));
/** What says nothing of what it is about: the subject, the class, the trimester and where it is done. */
const NO_TOPIC = setOf(
  `artes lingua ed fisica religiao de da do das dos e a o as os um uma pra para pro por mim gente eles elas aqui ai agora favor robo
  turma turmas sala casa classe aula grupo ano anos sexto setimo oitavo nono trimestre tri primeiro segundo terceiro meu minha meus
  minhas todos todas no na nos nas recuperacao revisao`,
);
function hasTopic(rest: string): boolean {
  const subjects = setOf(
    plainV1(
      Object.values(SUBJECTS)
        .map(({ name }) => name)
        .join(' '),
    ),
  );
  return rest
    .split(' ')
    .some((word) => /^[a-z]{3,}$/u.test(word) && !NO_TOPIC.has(word) && !subjects.has(word));
}

/** Whether something new is asked to be written. "Cria uma atividade" may be to have the column of its grade: what it is
 * worth, its day or its name are of that; what it is about, of this; and with the subject alone only the teacher knows
 * (`doubt`). */
export function lessonIn(text: string): 'sheet' | 'doubt' | null {
  const said = plainV1(text).replace(/[^a-z0-9ªº]+/gu, ' ');
  const order = ORDER.exec(said);
  if (!order) return null;
  const what = order.groups!.what!;
  const rest = said.slice(order.index + order[0].length);
  const isOf = /^ d[aeo]s? \w/u.test(rest);
  const isInside = INSIDE.test(said);
  if (!MAY_BE_GRADED.test(what))
    return isInside || (!WORTH.test(said) && (OF_ITSELF.test(what) || isOf)) ? 'sheet' : null;
  if (isOfColumn(said)) return null;
  if (isInside || IS_NEXT.test(order[0])) return 'sheet';
  // "Um trabalho de maquete" is no paper.
  if (what !== 'atividade' || !isOf) return null;
  return hasTopic(rest) ? 'sheet' : 'doubt';
}
/** What is done on the page by itself, for nothing. */
const KEY = /\b(?:esconde|tira|oculta|mostra|mostre|cade)\b.*\b(?:gabarito|respostas)\b/u;
export function keyIn(text: string): 'show' | 'hide' | null {
  const said = plainV1(text);
  if (!KEY.test(said)) return null;
  return /\b(?:mostra|mostre|cade)\b/u.test(said) ? 'show' : 'hide';
}

/** How it is to be on paper. "Mais espaço na 3" is of a question, and goes to Claude. */
export function lookIn(text: string): Partial<Look> | null {
  const said = plainV1(text);
  if (/\bquest|\bn[ao] \d/u.test(said)) return null;
  if (/\b(?:duas|2) colunas\b/u.test(said)) return { columns: 2 };
  if (/\b(?:uma|1|sem) colunas?\b|\bcoluna so\b/u.test(said)) return { columns: 1 };
  if (
    /\b(?:cab(?:er|e|a)|caiba)\b.*\b(?:folha|pagina)\b|\b(?:economiz|compact|apertad)/u.test(said)
  )
    return { columns: null, space: 'tight' };
  return /\bmais espaco\b|\bmenos apertad/u.test(said) ? { space: 'wide' } : null;
}
