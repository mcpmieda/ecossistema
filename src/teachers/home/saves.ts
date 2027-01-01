import { plainV1 } from '../../../shared/teachers/names-v1';
import type { Known } from './answers';
import { listener, NAMED } from './hearing';
import { asWords, setOf } from './wordings';

/*
 * With something on the page waiting for a yes, "pode gravar essa nota?" is the yes: whoever says it has seen it, and
 * asking again is asking twice. The microphone is who writes the "?". It is none with a "não" or an "espera", nor with
 * something new: "grava 8 pro Davi".
 */
/** What waits, and what is nothing new when it is said of it. */
export type Waited = {
  /** How many grades, whose they are, as "{6A:4}", and the class. */
  many?: number;
  who?: ReadonlySet<string>;
  labels: readonly string[];
  /** The assessment or the activity, as it is called. */
  name?: string;
  /** What is asked is not to put something in the school, as a grade is: "confirma" is its yes, and "grava" is not. */
  isOther?: boolean;
};
const CONFIRMS = setOf('confirma confirmar confirme confirmo confirmando confirmado');
const SAVES = setOf(
  `${[...CONFIRMS].join(' ')} grava gravar grave gravem gravando salva salvar salve salvem salvando lanca lancar lance lancando registra
  registrar registre`,
);
/** "Está gravando?" asks whether it is, and "pode estar gravando" says to. */
const GOES_ON = asWords('(?:grav|salv|lanc|confirm)ando');
const MAY = asWords('pode(?:mos)?|quero|vamos|bora|vai');
/** Also where it is only a sound of who thinks: "espera, grava" is to wait. */
const HELD = asWords(
  'nao|nem|nunca|nada|ainda|(?:es)?pera|espere|calma|cancela|sem (?:grav|salv|lanc|confirm)[a-z]+|par(?:a|e|ar) de|deixa de|antes de|depois|quando (?:eu )?(?:mandar|disser|falar|pedir|quiser)|(?:terminei|acabei) de',
);
/** "Quando grava?" asks; "sim, quando eu pedir, grava" does not. */
const ASKS = /^(?:e )?quando\b/u;
/** What is said around it, and of it. */
const AROUND = setOf(
  `sim ok okay certo certinho certinha correto correta isso isto aham uhum claro exato exatamente perfeito otimo beleza bom boa bem entao e eh ai
  pronto prontinho pronta ta tao esta estao estar estando to tou pode podes podemos poder quero queria vou vai vamos bora ir ser seja so
  eu voce vc tu a gente nos ele ela eles elas mim me robo amigo por favor gentileza viu ne la ja agora logo direto mesmo mesma tambem
  que se quando assim pedi pedir pedindo peco disse dizer digo falei falar falo falando mandei mandar mando mandando quis
  sem ficar perguntar perguntando pergunta perguntas de novo toda hora vez vezes
  tudo todo toda todos todas o os a as um uma esse essa esses essas este esta estes estas aquela aquelas do da dos das no na nos nas em pra para pro
  com nota notas atividade atividades avaliacao coluna lancamento alteracao alteracoes mudanca mudancas correcao reserva reservas lugar lugares
  cartao mapa sistema portal gravacao tela aluno alunos aluna alunas menino meninos menina meninas
  aqui jeito conferi olhei vi terminei acabei acabou acho manda gostaria gravasse
  pelo amor deus desse dessa deste desta meu minha senhor senhora filho filha rei rapaz moco moca po oxe oi show obrigado obrigada valeu faz favo fazendo`,
);
const TIMES = /\b(?:uma|duas|tres|\d+) vez(?:es)?\b|\boutra vez\b/gu;
const COUNTED: Readonly<Record<string, number>> = { dois: 2, duas: 2, tres: 3 };

/** Each word, without the first try at the next one: "gra grava", "po pode". */
const wordsIn = (text: string): string[] => {
  const words = plainV1(text).match(/[a-z\d]+(?:[.,]\d+)?/gu) ?? [];
  return words.filter((word, at) => !(word.length > 1 && words[at + 1]?.startsWith(word)));
};
/** It is not to be done, or not yet. */
export const isHeld = (text: string): boolean => HELD.test(wordsIn(text).join(' '));

/** Whether what was said is the yes to what waits. */
export function isToSave(text: string, isSpoken: boolean, known: Known, now: Waited): boolean {
  const does = now.isOther ? CONFIRMS : SAVES;
  if (!wordsIn(text).some((word) => does.has(word)) || isHeld(text)) return false;
  const { said, isLost } = listener({ ...known, inSight: true }, isSpoken).listen(text);
  const names = [...said.masked.matchAll(NAMED)].flatMap(([name]) => name.split('|'));
  const isOther = said.isSaid && !now.labels.includes(said.named?.label ?? '');
  if (isLost || isOther || said.isOfSeveral) return false;
  // Of a name that is of two, one of them is enough: nobody else waits.
  if (names.length && !names.some((name) => now.who?.has(name))) return false;
  const words = wordsIn(said.masked.replace(NAMED, ' '));
  const line = words.join(' ').replace(TIMES, ' ');
  if (ASKS.test(line) || (GOES_ON.test(line) && !MAY.test(line))) return false;
  const own = new Set(wordsIn(now.name ?? ''));
  return line
    .split(/\s+/u)
    .filter(Boolean)
    .every((word) => {
      const count = COUNTED[word] ?? (/^\d+$/u.test(word) ? Number(word) : null);
      if (count !== null) return count === now.many || own.has(word);
      return does.has(word) || AROUND.has(word) || own.has(word);
    });
}
