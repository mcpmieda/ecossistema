import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { Look } from './paper';

/*
 * What is asked to be written for a lesson, said in the ways that are said the most: any other goes to Claude, who
 * sends it here too. "Cria uma atividade valendo 5 pontos" is of the grades, and not of this.
 */
const WRITES =
  'faz|faca|fazer|cria|crie|criar|monta|monte|montar|escreve|escreva|escrever|elabora|elabore|elaborar|prepara|prepare|preparar|gera|gere|gerar|quero|queria|preciso de';
/** "A primeira atividade" is one of the school's own titles. */
const ORDINAL = String.raw`(?:primeir|segund|terceir|quart|quint|sext)[ao]|\d+ ?[aªoº]`;
const NUMBER = String.raw`\d+|uma?|duas?|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta`;
const SMALL = `[ao]|pra|para|mim|gente|ai|outr[oa]|mais|nov[oa]|boa|bom|lista|de|${NUMBER}|${ORDINAL}`;
const IS_NEXT = new RegExp(String.raw`\b(?:${ORDINAL}) atividade\b`, 'u');
const WHAT =
  'prova|provinha|simulado|avaliacao|atividades?|trabalho|trabalhinho|folha de (?:exercicios|atividades|questoes)|exercicios?|questoes|questao|perguntas|plano de aula|textos?|textinho';
const ORDER = new RegExp(
  String.raw`\b(?:${WRITES})(?: (?:${SMALL}))* (?<what>${WHAT})(?: (?:avaliativa|diagnostica|paralela))?\b`,
  'u',
);
const IS_THERE = /^(?:quero|queria|preciso de) (?:pra mim )?(?:[ao]s?|ess[ea]s?) /u;
/** What it is about, or how it is answered: only what is written has that. */
const INSIDE = [
  /\b(?:sobre|acerca|gabarito|multipla escolha|de marcar)\b/u,
  new RegExp(String.raw`\b(?:${NUMBER}) (?:questoes|perguntas|exercicios|aulas)\b`, 'u'),
];
const isInside = (said: string) => INSIDE.some((one) => one.test(said));
/** "Só o cabeçalho por enquanto": the paper of the school, for the teacher to write on. */
const BLANK = [
  /\bso (?:com )?(?:o |um )?cabecalho\b/u,
  /\b(?:folha|prova|atividade|avaliacao) em branco\b/u,
  /\bsem (?:as |nenhuma )?quest(?:oes|ao)\b/u,
];
const OF_ITSELF =
  /^(?:plano de aula|textos?|textinho|folha de \w+|questoes|questao|perguntas|exercicios?)$/u;
/** What may have a column for its grade too. */
const MAY_BE_GRADED = /^(?:atividades?|trabalho|trabalhinho|exercicios?)$/u;
const WORTH = /\b(?:val(?:e|endo|er)|pontos?)\b/u;
/** What only a column has: how much it is worth, its day and its name. */
const DATED = /\b(?:amanha|hoje|dia \d+|semana que vem|ate (?:[ao] )?\w+)\b/u;
const WEEKDAY =
  /\b(?:pra|para|n[ao]) (?:[ao] )?(?:proxim[ao] )?(?:segunda|terca|quarta|quinta|sexta|sabado)\b/u;
const CALLED = /\b(?:chamad[ao]|intitulad[ao]|nome)\b/u;
const isOfColumn = (said: string) => [WORTH, DATED, WEEKDAY, CALLED].some((one) => one.test(said));

const wordsOf = (text: string) => plainV1(text).replace(/[^a-z0-9ªº]+/gu, ' ');
/** Whether only the paper is asked for, with nothing written in it. */
export function isBlank(text: string): boolean {
  const said = wordsOf(text);
  return BLANK.some((one) => one.test(said)) && !isInside(said);
}
/** Whether something new is asked to be written. "Cria uma atividade" may be to have the column of its grade: what it is
 * worth, its day or its name are of that; what it is about, of this; and of "uma atividade de arte", or "de leitura", only
 * the teacher knows (`doubt`). */
export function lessonIn(text: string, isInCloud = false): 'sheet' | 'doubt' | null {
  const said = wordsOf(text);
  const order = ORDER.exec(said);
  // "Quero a prova do 7B" is of one that is there.
  if (!order || IS_THERE.test(order[0])) return null;
  const what = order.groups!.what!;
  // Among the files nobody makes a column: what has something written in it is paper, whatever it is called.
  if (isInCloud && isInside(said)) return 'sheet';
  if (MAY_BE_GRADED.test(what) && isOfColumn(said)) return null;
  if (isBlank(text) || isInside(said) || IS_NEXT.test(order[0])) return 'sheet';
  const isOf = /^ d[aeo]s? \w/u.test(said.slice(order.index + order[0].length));
  if (what === 'atividade') return isOf ? 'doubt' : null;
  // "Um trabalho de maquete" is no paper.
  if (what.startsWith('trabalh') || WORTH.test(said)) return null;
  return OF_ITSELF.test(what) || isOf ? 'sheet' : null;
}
/** Questions, which with a sheet open go in it: "escreve aí a questão número 1"; so does a text in one with its title
 * alone (`isBare`). A test or an activity is always a new one. */
export function isForSheet(text: string, isBare: boolean): boolean {
  const what = ORDER.exec(wordsOf(text))?.groups?.what ?? '';
  return /^(?:quest|pergunt|exerc)/u.test(what) || (isBare && what.startsWith('text'));
}
/** "A prova", "nessa folha": what is asked is of a sheet, wherever it is asked. */
export const isOfSheet = (text: string): boolean =>
  /\b(?:n?[ao]|d?ess[ae]|ness[ae]|minha|aquela) (?:folha|prova|provinha|atividade|avaliacao|simulado|plano de aula)\b/u.test(
    plainV1(text),
  );
const TAKES =
  'apaga|apague|apagar|tira|tire|tirar|exclui|exclua|excluir|deleta|delete|deletar|remove|remova|remover|cancela|cancele|cancelar';
const JUST_DONE = 'isso|isto|aquilo|o que (?:voce )?(?:fez|criou|escreveu|colocou|botou)';
const FORGETS = new RegExp(
  `^(?:${TAKES}) (?:tudo )?(?:${JUST_DONE})(?: (?:ai|dai|tudo|logo))*$`,
  'u',
);
/** "Apaga isso": what was just written, and not all that there is. */
export const isToForget = (said: string): boolean => FORGETS.test(plainV1(said));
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
