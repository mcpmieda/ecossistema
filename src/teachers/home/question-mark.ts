import { plainV1 } from '../../../shared/teachers/names-v1';
import { asWords } from './wordings';

/*
 * The question mark of what was said out loud: most microphones write only the words. It goes where the words
 * are of a question for sure, and what is left is told from an order by what came of it. In Portuguese "o Davi
 * passou" and "o Davi passou?" are the same words, and no order or grade may be taken for a question.
 */
const asStarts = (some: string) => new RegExp(String.raw`^(?:${some})\b`, 'u');
const asEnds = (some: string) => new RegExp(String.raw`\b(?:${some})$`, 'u');

/** What is said before it, and changes nothing. */
const BEFORE_IT = new RegExp(
  `^(?:(?:${[
    'oi|ola|ei|ou|opa|ah|ih|eita|hum|e|ne|hein|po|cara|gente|querido|amigo|robo(?:zinho)?',
    'entao|ai|agora|aqui|mas|bom|bem|olh[ae]|escuta(?: aqui)?|ve|ta|ok|certo|assim|tipo|vem ca',
    'bom dia|boa (?:tarde|noite)|tudo bem|por favor|(?:me tira )?(?:so )?uma (?:duvida|pergunta)',
    'outra (?:pergunta|coisa|duvida)|deixa eu (?:te )?perguntar|(?:diz|fala) ai|so (?:pra|para) (?:saber|confirmar)|so confirmando',
  ].join('|')}) )+`,
  'u',
);
/** "Que sala", "que horas": with the thing that is asked for. */
const THING =
  '(?:turma|sala|nota|aula|dia|hora|alun[oa]|materia|data|mes|semana|trimestre|avaliacao|avaliacoes|prova|atividade|parte|lugar|lado|menin[oa]|professora?|turno|ano|jeito|tipo|projetor|media)s?';
const WHICH = `(?:que ${THING}|qua(?:l|is)|quem|quando|onde|quant[oa]s?)`;

/** As many as a grade goes, and not the class "7 A". */
const MARK = String.raw`(?:\d+(?! ?[a-h]\b)|zero|um|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|falta|nf)`;
const GIVES = `(?:coloca|coloque|bota|bote|poe|ponha|lanca|lance|da|deixa|marca|fica|ficam|ganha|ganham|leva|levam|recebe|recebem|vale|perde) (?:(?:com|a|o|pra|nota|mais|so) )*${MARK}`;
/** And then asks for something: "quem tá vermelho aí me fala". */
const THEN =
  '(?:e |entao |ai |agora )?me (?:mostra|diz|fala|abre|ve|conta|lista|avisa)|(?:entao|ai|e depois) (?:abre|mostra|lanca|bota|coloca|poe|reserva|cancela|muda|apaga)';
/** Who or when it may be, and not who or when it was: "quem não fizer a prova", "quando a Camila entregar". */
const MAY_BE = '(?:fizer|tiver|quiser|puder|vier|for|trouxer|souber|der|estiver)';
const TO_ALL =
  '(?:pode|podem) (?:sair|entregar|trazer|guardar|ir|passar (?:pra|para) frente)|vai ficar (?:sem nota|com zero)|ganha|perde ponto|levanta|cala|senta aqui|vem (?:aqui|ca)|faz de novo';

/** What begins a question, and after which words it is none. */
const BEGINS: readonly (readonly [begins: RegExp, unless?: RegExp])[] = [
  [asStarts('qua(?:l|is)|quant[oa]s|quanta|quanto(?! (?:aos?|as|a iss[oe]|mais|menos|antes) )')],
  [asStarts('a?onde|cade|por que|sera')],
  [asStarts('o que'), asWords(GIVES)],
  // "Que nota boa!"
  [
    asStarts(`que ${THING}`),
    asStarts(
      'bo[am]s?|bons|bonit[oa]s?|lind[oa]s?|ruim|ruins|horrivel|otim[oa]s?|legal|chat[oa]s?|baixas?|cansativ[oa]s?|animad[oa]s?|frac[oa]s?|dificil|pesad[oa]s?|maravilhos[oa]s?',
    ),
  ],
  [
    asStarts(
      `(?:em|de|com|pra|para|a|ate|desde|por|sobre|no|na|do|da) ${WHICH}|(?:pra|para) que (?:serve|e)`,
    ),
  ],
  [
    asStarts('quem'),
    asWords(
      `^(?:(?:nao|ainda|mais|ja) )?(?:(?!quer )[a-z]{2,}(?:ar|er|ir)|${MAY_BE})|${TO_ALL}|${GIVES}`,
    ),
  ],
  [
    asStarts('quando'),
    asWords(`${MAY_BE}|^(?:(?:eu|ele|ela|voce|a|o) )?(?:[a-z]+ )?[a-z]{2,}(?:ar|er|ir)|${GIVES}`),
  ],
  [
    asStarts('como'),
    asWords(
      `^(?:sempre|combinado|combinamos|(?:(?:eu|voce|ele|ela) )?(?:disse|falei|falou|pedi|pediu|mandei))|${GIVES}`,
    ),
  ],
];
/** "Quando tirou 8" is the grade of somebody whose name was heard so. Whoever it may be is `quem`. */
const OF_A_NAME = asStarts(`tirou (?:nota )?${MARK}`);
/** "Quando posso reservar", "quando é pra fechar": of a day, whatever comes after. */
const WHEN_IT_IS = asStarts(
  '(?:e que |eu )*(?:posso|preciso|pode|podemos|da pra|tenho|e|vou|vai|comec|termin|acab|fech)[a-z]*',
);

/** "A sala do 7B é qual", "ninguém reprovou, né". */
const AT_THE_END = asEnds(
  `quem|qua(?:l|is)|quant[oa]s?|onde|quando|(?:o|por|pra) que|que (?:horas(?: sao)?|${THING})`,
);
const TO_AGREE = asEnds('ne|nao e(?: mesmo)?|ou nao');
/** "O 7B tem quantos alunos", "hoje é que dia". */
const INSIDE = asWords(
  `(?:e|foi|tem|tenho|teve|fica|ficam|sao|faltam?|faltou|tirou|ta|esta|comeca|fecha|termina|vai) (?:(?:com|em|pra|de|no|na) )?(?:qua(?:l|is)|quant[oa]s?|que ${THING})`,
);
/** An order, or something that is told: what it asks inside it has no mark of its own. */
const IS_TOLD = asStarts(
  `(?:eu )?(?:quero|queria|gostaria|preciso|precisava|vou|deixa|(?:to|estou) (?:querendo|precisando)|me|mostr[ae]r?|abr[aei]r?|di[zg]a?|fal[ae]|conta|ve|ver|veja|olha|list[ae]r?|lanc[ae]r?|lance|bot[ae]r?|coloc[ae]r?|coloque|poe|ponha|da|reserv[ae]r?|cancel[ae]r?|vai|volta|muda|troca|nao sei|sei la|nao lembro|esqueci|depende|acho|tanto faz|nao importa|no conselho|corrig[ea]|apag[ae]r?|grav[ae]r?)`,
);

/** Whether the words alone are of a question. */
function isQuestion(said: string): boolean {
  const isOrder = IS_TOLD.test(said);
  if (TO_AGREE.test(said)) return !isOrder;
  if (AT_THE_END.test(said)) return !isOrder && said.includes(' ');
  for (const [begins, unless] of BEGINS) {
    const [first] = begins.exec(said) ?? [];
    if (first === undefined) continue;
    const rest = said.slice(first.length).trim();
    if (asWords(THEN).test(rest)) return false;
    if (first !== 'quem' && OF_A_NAME.test(rest)) return false;
    return (first === 'quando' && WHEN_IT_IS.test(rest)) || !unless?.test(rest);
  }
  return !isOrder && INSIDE.test(said);
}

/** What a sentence ends with. */
const ENDS = ' .…!?,;:';
export function withoutEnd(text: string): string {
  let end = text.length;
  while (ENDS.includes(text[end - 1] ?? 'a')) end -= 1;
  return text.slice(0, end);
}
/** With its question mark, when it is one; and, when it `isAnswered` with something that was asked for, also where
 * only how it was said told it from an order. */
export function asAsked(text: string, isAnswered = false): string {
  if (text.includes('?')) return text;
  const words = plainV1(text)
    .replace(/[^\p{L}\d\s]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
  const said = `${words} `.replace(BEFORE_IT, '').trim();
  const isOne = isQuestion(said) || (isAnswered && said !== '' && !IS_TOLD.test(said));
  return isOne ? `${withoutEnd(text)}?` : text;
}
