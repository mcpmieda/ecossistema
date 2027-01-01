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
const SMALL = String.raw`[ao]|pra|para|mim|gente|ai|uma?|outr[oa]|mais|nov[oa]|boa|bom|lista|de|\d+|duas?|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze|vinte|${ORDINAL}`;
const IS_NEXT = new RegExp(String.raw`\b(?:${ORDINAL}) atividade\b`, 'u');
const WHAT =
  'prova|provinha|simulado|avaliacao|atividade|atividades|exercicios?|questoes|questao|perguntas|plano de aula|textos?|textinho';
const ORDER = new RegExp(String.raw`\b(?:${WRITES})(?: (?:${SMALL}))* (?<what>${WHAT})\b`, 'u');
/** What it is about, or how it is answered. */
const ABOUT =
  /\b(?:sobre|acerca|gabarito|multipla escolha|de marcar|com (?:\d+|\w+) (?:questoes|perguntas|exercicios|aulas))\b/u;
const OF_ITSELF = /^(?:plano de aula|textos?|textinho|questoes|questao|perguntas|exercicios?)$/u;
const WORTH = /\b(?:val(?:e|endo|er)|pontos?)\b/u;

/** Whether something new is asked to be written. */
export function isLesson(text: string): boolean {
  const said = plainV1(text).replace(/[^a-z0-9ªº]+/gu, ' ');
  const order = ORDER.exec(said);
  if (!order) return false;
  if (ABOUT.test(said)) return true;
  const rest = said.slice(order.index + order[0].length);
  return (
    !WORTH.test(said) &&
    (OF_ITSELF.test(order.groups!.what!) || /^ d[aeo]s? \w/u.test(rest) || IS_NEXT.test(order[0]))
  );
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
