import { plainV1 } from '../../../../shared/teachers/names-v1';
import { rightIn } from '../put-right';
import { asAsked } from '../question-mark';
import { setOf } from '../question-text';
import { asStart, asWords } from '../wordings';

/*
 * What is said to the live voice itself: to wait, to stop, or nothing at all. Whatever else is heard is a request
 * (BN-DEC-206): a teacher talks with the robot in the teachers' room or at home, and not over a class.
 */
/** `hold` is to go on listening in silence, `end` not to listen any more, and `stop` does not say which of them; `noise` is
 * what Whisper writes when nobody speaks, and a sound that is no word. */
export type Order = 'hold' | 'end' | 'stop' | 'noise';

/** Only the words. */
export const wordsIn = (text: string): readonly string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];
const any = (...ways: string[]) => `(?:${ways.join('|')})`;
/** What Whisper writes when nobody speaks. */
const INVENTED = asWords(
  any(
    'amara ?org|^(?:legendas?|transcricao) .*(?:por|pela|adriana|comunidade)|^legendado',
    '^obrigad[oa] por assistir|^inscreva se|^ate o proximo video|^(?:tchau ?){2,}$|^musica$',
  ),
);
/** A sound, which is no word. */
const SOUNDS = setOf(
  'hum ah oh eh o a ai ih ue ne hein nossa vixe eita opa poxa puxa psiu shh shhh ha haha hahaha olha so',
);

const ROBOT = asWords('robo(?:zinho)?');
/** With nothing else asked of it. */
const FEW = 6;
const BEFORE =
  '(?:(?:robo(?:zinho)?|nao|opa|ei|ai|ta|ok|bom|so|e|era|ja|agora|entao|pronto|resolvido|por favor|me|muito|obrigad[oa]|valeu) )*';
/** "Espera aí", "só um minutinho que chegou gente", "já volto". */
const HOLDS = [
  asStart(
    String.raw`${BEFORE}${any(
      '(?:(?:es)?pera|guenta|aguenta|segura|aguarda|pausa|calma)(?: ?a?i| na linha)?',
      '(?:da |espera |aguarda )?(?:so )?(?:um|1|uns|dois|2) (?:minut|moment|instant|segund|temp)[a-z]*',
    )}(?= *$| (?:que|enquanto|ate|so|um|robo|por|eu|ja|e (?:ja|depois)|ta|(?:es)?perai?|agora|mais)\b)`,
  ),
  asWords(
    '(?:ja|daqui a pouco|depois)(?: ja)?(?: eu| a gente)? (?:volto|continu[oa]|te (?:chamo|falo))|te chamo (?:ja|depois)|fica (?:na escuta|ai ouvindo)|me espera|nao (?:faz nada|fala nada|responde) (?:ainda|agora)|aguardando|ja falo com voce|deixa eu (?:pensar|resolver|achar|procurar|atender)|deixa eu ver$',
  ),
];
const HOLDS_ROBOT = asWords('(?:es)?perai?|guenta|aguenta|segura|aguarda|calma|quiet[a-z]*');
const AFTER =
  '(?: (?:robo(?:zinho)?|por (?:favor|hoje|enquanto|agora|aqui)|obrigad[oa]|valeu|ai|agora|nao|tchau|a (?:conversa|partir de agora)|ta|bom|viu|ja))* *$';
/** "Desligar", and what says in so many words that nobody is to be heard any more: nothing else ends it. */
const ENDS = asStart(
  `${BEFORE}${any(
    '(?:pode |quero )?deslig(?:a|ar|ue)(?: tudo)?',
    '(?:pode |quero )?(?:deslig|fech|par|encerr|finaliz|desativ)(?:a|ar|e|ue) (?:com )?(?:o |a |ess[ea] )?(?:(?:modo |voz )?ao vivo|microfone|robo|escuta|conversa|gravacao)',
    String.raw`(?:pode )?(?:par(?:a|e|ar) de|fica sem|nao precisa(?: mais)?) (?:me )?(?:ouvir|escutar|gravar)(?= *$| (?:que|agora|mais|por|a partir|a aula|a gente|o que a gente)\b).*|nao (?:me )?(?:ouve|escuta) mais`,
  )}${AFTER}`,
);
/** "Não desliga", and "desliga não", as it is said in Bahia. */
const STAYS = asWords('nao deslig[a-z]+|deslig[a-z]+(?: (?:tudo|ainda|agora))? nao');
/** To stop, with no word of what: it goes on, and says how to end it. */
const STOPS = asStart(
  `${BEFORE}${any(
    'pode (?:parar|encerrar|descansar)|(?:encerr|finaliz)(?:a|ar|e|ou)|nao (?:preciso|quero) (?:de )?mais(?: de)? nada|nao precisa mais',
    '(?:pode )?(?:deslig|par|encerr|desativ)(?:a|ar|ue) (?:a |ess[ea] )?voz',
    'chega por hoje|por hoje (?:e |ta |chega)?(?:so|bom)?|so isso(?: mesmo)?|(?<=era )isso(?: mesmo)?|por enquanto e so|isso e tudo|acabamos|terminei com voce|sai do modo (?:de )?voz|(?<=(?:valeu|obrigad[oa]) )ate (?:mais|logo|amanha)',
  )}${AFTER}`,
);
/** What may be only said: it is an order with the robot's name. */
const STOPS_ROBOT = asWords(
  'tchau|falou|ate (?:mais|logo|amanha|depois|a proxima)|par[ae]|terminei|acabei|acabou|dorm(?:e|ir)|descans(?:a|ar)|chega|sai(?:r)?',
);

/** And something else is asked for: "pera, e quem faltou na prova?". */
const MORE = asWords(
  'me (?:mostr|diz|dig|explic|ajud|lembr|cont|list)[a-z]*|abr(?:e|ir|a)|mostr(?:a|ar|e)|(?:quero|queria|preciso) [a-z]+|lanc(?:a|ar)|coloc(?:a|ar)|coloque|bot(?:a|ar)|poe|apag(?:a|ar)',
);
/** What is of the conversation itself, whatever there is on the page, and is known before the request is read; null when
 * it is none of it. */
export function orderIn(text: string): Order | null {
  const words = wordsIn(text);
  const said = words.join(' ');
  if (words.every((word) => SOUNDS.has(word)) || INVENTED.test(said)) return 'noise';
  const isToRobot = ROBOT.test(said) && words.length <= FEW;
  if (ENDS.test(said)) return STAYS.test(said) ? 'stop' : 'end';
  if (STOPS.test(said) || (isToRobot && STOPS_ROBOT.test(said))) return 'stop';
  const isHeld = HOLDS.some((one) => one.test(said)) || (isToRobot && HOLDS_ROBOT.test(said));
  // "Não, pera, era o Davi."
  const isMore = MORE.test(said) || asAsked(text).endsWith('?') || rightIn(text);
  return isHeld && !isMore ? 'hold' : null;
}
