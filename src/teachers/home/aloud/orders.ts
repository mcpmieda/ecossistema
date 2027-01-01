import { plainV1 } from '../../../../shared/teachers/names-v1';
import { asWords } from '../wordings';

/*
 * To speak out loud, how fast, and to be quiet, as teachers say it. The robot is in a classroom: "silêncio!" is for the class,
 * unless it is the robot who speaks there.
 */
/** Whether it answers out loud, and whether it is saying something now. */
export type Voice = 'off' | 'on' | 'speaking';
export type AloudOrder = 'speak' | 'hush' | 'again' | 'who' | keyof typeof PACED;

const any = (...ways: string[]) => `(?:${ways.join('|')})`;
/** Only the words. */
export const wordsIn = (text: string) =>
  plainV1(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
const POLITE = any(
  'por favor|robo(?:zinho)?|agora|ai|entao|ta|ok|bom|so|um pouco|um pouquinho|de novo|mais|pode|voce|e|ei|o|a|gora|isso|a resposta|as respostas|comigo|pra mim|para mim|aqui|sempre|tambem|ja|eu quero que|quero que|queria que|gostaria que|da pra|poderia|consegue',
);
const whole = (ways: string) => new RegExp(`^(?:${POLITE} )*${ways}(?: ${POLITE})*$`, 'u');
const SPEAK =
  '(?:fal(?:a|e|ar|ando|asse)|respond(?:a|e|er|endo|esse)|le(?:ia|r)?|diz(?:er)?|diga|convers(?:a|e|ar))';
/** To speak from now on. */
const SPEAKS = whole(
  any(
    `${SPEAK}(?: (?:comigo|pra mim|para mim|a resposta|as respostas|tudo|isso|ai))* (?:em |com |na |por )(?:voz(?: alta)?|som|audio)`,
    'respond(?:a|e|er) falando|fal(?:a|e|ar) (?:comigo|a resposta|as respostas|o que (?:achou|encontrou|deu))|volt(?:a|e|ar) a falar',
    `(?:lig(?:a|ue|ar)|ativ(?:a|e|ar)|coloc(?:a|ar)|us(?:a|e|ar)|abr(?:e|a|ir)) (?:a |o |sua |com )*(?:voz(?: alta)?|som|audio|fala)`,
    '(?:quero|queria) (?:te ouvir|lhe ouvir|ouvir (?:voce|a sua voz|sua voz|a resposta))',
  ),
);
/** What is said to a student too: for the robot by its name, or right after something was asked of it. */
const SPEAKS_ROBOT = whole(
  '(?:pode falar|fal(?:a|e|ar) (?:mais )?alto|quero ouvir|(?:pode )?(?:fal(?:a|e|ar)|le(?:ia|r)?)(?: isso| a resposta)? (?:pra|para) mim)',
);
const HUSH = any(
  '(?:(?:faz|faca|fica|fique|ficar|quero|preciso de|em|um|de) )*(?:silencio|cal(?:a|e)(?: a| essa)? boca|cal(?:a|e)(?: te| se)?|calad[oa]|caladinh[oa]|quiet[oa]|quietinh[oa]|sh{2,}|psiu)',
  '(?:(?:par(?:a|e|ar)|chega|deix(?:a|e|ar)) de|sem) (?:falar|ler|voz|responder(?: falando| em voz alta)?)',
  'nao (?:precisa|quero|e pra|carece) (?:mais )?(?:que voce |de )?(?:fal(?:ar|e)|ler|voz|som)(?: mais| nada)?|nao fal(?:a|e)(?: mais| nada)?',
  'fal(?:a|e|ar) (?:mais )?baix(?:o|inho)|(?:sem|abaixa o|baixa o) (?:som|volume)',
  '(?:deslig|desativ|tir|cort|fech)(?:a|ue|e|ar) (?:a |o |sua |ess[ea] )*(?:voz(?: alta)?|som|audio|fala)',
  '(?:(?:respond|mostr|deix)(?:a|e|er|ar) )?so (?:na|em) tela',
);
/** Nothing but the order, which is not of the class: "leiam em silêncio". */
const HUSHES = whole(HUSH);
/** Wherever it is in what was heard, while the robot speaks over it. */
const HUSHES_IN = asWords(HUSH);
/** How fast it speaks: what is asked for, or what is wrong with how it does. */
const PACED = {
  slower: whole(
    any(
      `(?:${SPEAK} )?(?:bem |mais )*(?:devagar(?:inho|zinho)?|pausad[oa]|lentamente)`,
      '(?:voz |fala )?(?:mais|bem mais) (?:lent[oa]|calm[oa])',
      `(?:(?:esta|ta|ficou|falou) )?(?:${SPEAK} )?(?:muito |tao )?(?:rapid[oa]|depressa|acelerad[oa]) demais`,
      `(?:(?:esta|ta|ficou|falou) (?:${SPEAK} )?|${SPEAK} |voz )(?:muito|tao) (?:rapid[oa]|depressa|acelerad[oa])`,
      '(?:diminu|reduz|abaix|baix)(?:a|i|e|ir|ar)? (?:a |o )?(?:velocidade|ritmo)(?: (?:da|de|do) (?:sua |tua )?(?:voz|fala|robo))*',
    ),
  ),
  faster: whole(
    any(
      `(?:${SPEAK} )?(?:bem )?mais (?:rapid[oa]|rapidinho|ligeir[oa]|depressa|acelerad[oa])`,
      `${SPEAK} (?:rapid[oa]|rapidinho|ligeir[oa]|depressa)`,
      `(?:(?:esta|ta|ficou|falou) )?(?:${SPEAK} )?(?:muito |tao )?(?:lent[oa]|devagar) demais`,
      `(?:(?:esta|ta|ficou|falou) (?:${SPEAK} )?|${SPEAK} |voz )(?:muito|tao) (?:lent[oa]|devagar)`,
      '(?:aument|aceler)(?:a|e|ar) (?:a |o |sua |essa )*(?:velocidade|ritmo|voz|fala)(?: (?:da|de|do) (?:sua |tua )?(?:voz|fala|robo))*',
    ),
  ),
  usual: whole(
    `(?:${SPEAK} (?:na |em )?(?:velocidade )?|(?:volt(?:a|e|ar) )?(?:a |ao |pra |para |na )*(?:velocidade|voz|fala|ritmo) )normal(?:mente)?`,
  ),
} as const;
/** Once more what it has just said. "Repita" is a word of its own. */
const AGAIN = whole(
  any(
    'repet(?:e|ir)(?: isso| o que (?:falou|disse))?',
    `${SPEAK}(?: isso)? (?:de novo|novamente|outra vez|mais uma vez)`,
    '(?:eu )?nao (?:ouvi|escutei)(?: direito| bem| nada)?',
    'o que (?:foi que )?(?:voce )?(?:disse|falou)',
  ),
);
/** Another voice, and how much it says: of the whole school, and not of a teacher. */
const WHO = whole(
  any(
    '(?:(?:mud|troc|escolh|alter)(?:a|ar|e|er|o) |configur(?:a|ar|o) )(?:a |de |sua |essa |tua |minha )*(?:voz|fala)(?: (?:do|da|de) (?:robo|ia|voce|assistente))?(?: (?:pra|para|por) (?:uma )?(?:voz )?(?:de )?(?:mulher|homem|feminina|masculina))?',
    '(?:(?:quero|queria|coloca|bota|poe|usa|prefiro|tem|fala com|muda (?:pra|para)) )*(?:uma |outra |com )*(?:voz (?:de )?(?:mulher|homem|menina|menino|feminina|masculina|diferente)|outra voz)',
    '(?:onde|como|quem)(?: (?:e )?que)? (?:eu )?(?:mud|troc|escolh|configur|alter)(?:a|o|ar|er|e|eu|ou)(?: a| sua| de| essa)* voz(?: (?:do|da|de) (?:robo|ia|voce|assistente))?',
    '(?:que|de quem e|qual e)(?: (?:a|essa|sua))* voz(?: e essa)?',
    `(?:${SPEAK} (?:menos|mais curto|so o (?:essencial|necessario|basico))|seja mais (?:breve|direto|curto|objetivo))`,
  ),
);
/** Calling all of them: then it is for the class. */
const CALLS = asWords('gente|pessoal|turma|galera|meninos|meninas|criancas|voces|classe');
/** These are of anything, unless somebody is speaking. */
const STOPS = whole(
  '(?:par(?:a|e|ou)|pode parar|chega|basta|espera|calma|ja (?:deu|entendi|chega|sei|vi)|entendi|tchau)(?: (?:para|pare|chega|ja|robo|ai|por favor))*',
);

/** How it is to speak, said of itself. */
function howIn(said: string): AloudOrder | null {
  const paced = (Object.keys(PACED) as (keyof typeof PACED)[]).find((how) => PACED[how].test(said));
  return paced ?? (WHO.test(said) ? 'who' : null);
}
/** Whether it is told to speak, how, or to be quiet; null when it is none of it. `isNear` is whether it is surely for the
 * robot: written, with the button held, or right after something asked of it. */
export function aloudOrderIn(text: string, voice: Voice, isNear: boolean): AloudOrder | null {
  const said = wordsIn(text);
  const isToRobot = isNear || /\brobo(?:zinho)?\b/u.test(said);
  if (voice === 'off') {
    if (SPEAKS.test(said) || (isToRobot && SPEAKS_ROBOT.test(said))) return 'speak';
    return isToRobot ? howIn(said) : null;
  }
  const isHushed =
    voice === 'on'
      ? HUSHES.test(said)
      : STOPS.test(said) || (HUSHES_IN.test(said) && !CALLS.test(said));
  if (isHushed) return 'hush';
  return AGAIN.test(said) ? 'again' : howIn(said);
}
/** "Me fala em voz alta quem faltou": the request without it, or null when it is not said so. "Leitura em voz alta" is of
 * an activity. */
export function askedAloud(text: string): string | null {
  const own = text.replace(
    /(?<!\p{L})(fal[ae]|di(?:z|ga)|respond[ae]|l[êe](?:ia)?)((?: (?:pra|para) mim)?) em voz alta(?=[\s,:]+\S)/iu,
    '$1$2',
  );
  return own === text ? null : own;
}
