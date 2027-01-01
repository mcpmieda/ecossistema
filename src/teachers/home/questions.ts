import type {
  ActionV1,
  AssistantActionV1,
  MeasureV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm } from '../school';
import { subjectName } from '../subjects';
import { ALL, asCondition, inTerm } from './answers';
import { begun, capital, IN_IT, isEnding, isOfEnd, together, tookIt } from './measures';
import {
  AGAIN,
  AROUND,
  ASKS,
  changedIn,
  COUNTED,
  EACH,
  FINAL,
  GOES_ON,
  isSaid,
  pieces,
  placesIn,
  RECOVERY,
  samePlaces,
  sameWhen,
  severalOf,
  spokenOf,
  THIS_CLASS_SAID,
  whenIn,
  WHOLE_YEAR,
  type At,
  type Pieces,
} from './question-text';
import { NEAR } from './tips';
import { classIn, notTaughtIn } from './understand';
import { asStart, asWords, TO_PASS, setOf } from './wordings';
import { DAYS, HELP, isOfRoomToo, OF_LESSONS, plainIn, roomsIn, workIn } from './work-questions';

/*
 * What teachers ask the most, understood here: at once and for nothing. As with the grades, every word has
 * to be known. With one that is not, it may be asking something else, and Claude reads it.
 */
/** Without it "as notas do 8A" are a page to open, and not the question before. */
const CLEARS_UP = /\b(?:fal[eo]i?|digo|quis|relacao)\b/u;
/** And with the name of a student: never what may be a grade of theirs, or of what to do with one. */
const OF_SOMEBODY = setOf(
  `como vai indo situacao resumo falta faltam faltas faltando faltado faltosos presenca sumiu passar passando passou nao ou
  precisa pontos ponto nota notas media abaixo quase subiu caiu soma tudo ficha cartao boletim abre abra abrir
  aluna bem mal fica ficar passaram aprovado aprovada aprovados reprovado reprovada reprovados reprovou
  reprovaram ja sobre desempenho rendimento aproveitamento`,
);
const TO_SEE = /\b(?:abr\w+|ficha|cartao|boletim|ver|veja|mostr\w+)\b/u;
/** Unless it says that they did not, which may be the grade: "a Ana não fez a prova". */
const DID = setOf('fez fizeram entregou');
/** And around who passed: "quem já passou", "ninguém reprovou?". */
const OF_THE_END = setOf(
  `depois apos fez fizeram fazer pegou pegaram precisou precisaram precisa vai vao fica ficam ficar ja fim final
  todos todas todo mundo ninguem ao total precisando precisam`,
);

const WHY = /\b(?:e )?(?:por ?que|(?:qual )?o? ?motivo)\b/u;
const THIS_MONTH = /\b(?:n?d?es[st]e|n?d?o) mes\b/u;
/** "Os 10 melhores", "3 piores", "os 5 que mais faltaram", "top 5": as many as were asked for. "Os 8", alone, are of
 * the ones that were just told. */
const TOP = /\btop (\d{1,2})\b/u;
const TOP_OF =
  /\b[oa]s (\d{1,2})(?= [a-z])(?! (?:esta|nao|foram|ficaram|passaram|reprovaram|tirou|subiu|caiu)\b)/u;
const TOP_ALONE = /\b(\d{1,2})(?= (?:melhor|pior|maior|menor)es\b)/u;
const topIn = (text: Pieces) =>
  Number((text.take(TOP) ?? text.take(TOP_OF) ?? text.take(TOP_ALONE))?.[1] ?? 0);
const ABSENT = /\b(?:falt(?:ou|aram) )?mais de (\d{1,2}) (?:faltas?|vezes|dias|aulas)\b/u;
/** "Falta 1 ponto", "precisa de até 3 pontos pra passar". */
const FAR = new RegExp(
  String.raw`\b(?:fic(?:ou|aram) por|(?:esta|ta|estao|tao|fic(?:ou|aram)) a|(?:falt|precis)(?:a|am|ando|ou|aram))(?: (?:de|so|ate|uns|umas|apenas|no maximo|menos de|(mais) de))* (?:(?:um|\d) ou )?(\d{1,2}(?:[.,]\d+)?|um|meio) (?:pontos?|pontinhos?)\b(?:${TO_PASS}\b)?`,
  'u',
);
/** Said of an assessment, of whoever did not do it: "faltou na prova", "perdeu o simulado". */
const MISSED = asWords(
  'nao trouxe|(?:falt(?:ou|aram)|nao (?:veio|vieram|foi|foram|compareceu|compareceram)) (?:n?[ao]s?|pra|pro)',
);
/** And of a test, "perdeu a prova". Who lost the notebook may have done it. */
const LOST_IT = asWords('perd(?:eu|eram) [ao]s?');
const IS_TEST = /prova|teste|simulado|avalia/u;
/** "Tirou mais de 8", and not "60%". */
const THAN = '(mais|menos|acima|abaixo|maior|menor) (?:de|do que|que)';
const SCORE = new RegExp(
  String.raw`\b(?:tirou|tiraram|com|nota)(?: ${THAN})? (\d{1,2}(?:[.,]\d+)?)(?: pontos?)?\b(?!\s?%)`,
  'u',
);
const OF_WHOM = /\b(?:quem|qua(?:l|is)|quantos|alunos?|alguem)\b/u;
/** "Os alunos tiraram 8" is a grade. */
const WHOSE = /\b(?:quem|qua(?:l|is)|quantos|alguem|alunos? (?:que|com))\b/u;
/** Shown on the page, and not only told: "bota na tela". */
const ON_SCREEN =
  /(?:(?:bot|coloc|jog|mostr|abr)[ae]\s+(?:a[ií]\s+)?)?(?<![\p{L}\d])na tela(?![\p{L}\d])/iu;
/** "Quantos por cento", "qual a taxa de": every count says how much of everybody it is. */
const PART_OF = '(?:porcentage(?:m|ns)|percentua(?:l|is)|taxas?|indices?)';
const SHARE = new RegExp(
  String.raw`\bquant[oa]s? (?:por ?cento|%)(?! d[oa] (?:tri(?:mestre)?|unidade|ano|mes)\b)|\bem ${PART_OF}|(?:\bqua(?:l|is) (?:(?:e|foi|sao|foram) )?(?:[oa]s? )?)?\b${PART_OF}(?= (?:d[aeo]s?|abaixo|acima|que|com|sem)\b)`,
  'gu',
);
const SIGNS: Record<string, '>' | '<'> = {
  mais: '>',
  acima: '>',
  maior: '>',
  menos: '<',
  abaixo: '<',
  menor: '<',
};
/** Who passed and who did not: in a trimester or, once the final recovery begins, in the year. */
const PASSED = '(?:pass(?:ou|aram)|aprov(?:ei|ou|ad[oa]s?)|promovid[oa]s?|se salv(?:ou|aram))';
const DID_NOT = `nao (?:(?:fo(?:i|ram)|fic(?:ou|aram)) )?${PASSED}`;
const LOST = 'repet(?:iu|iram)|retid[oa]s?|perd(?:eu|eram) o ano';
const FAILED = `(?:${DID_NOT}|reprov(?:ou|ei|aram|ad[oa]s?)|va(?:i|o) reprovar|${LOST})`;
/** Who took none: "direto", "por média", "pelo regimento", "não foi pra recuperação". */
const DIRECT = '(?:direto|por media|pelo regimento)';
const NEEDED_NONE =
  'nao (?:fo(?:i|ram)|fic(?:ou|aram|am?)|precis(?:ou|aram|am?)|peg(?:ou|aram)) (?:(?:pra|para|de|em) (?:a )?)?';
const WITHOUT = `(?:sem (?:ficar de |fazer |precisar de )?(?:a )?|${NEEDED_NONE})(?:recuperacao|final)`;
/** Who has no grade in it yet, and who did not come: "sem nota", "não fez", "faltou". */
const NO_GRADE = '(?:sem|nao tem|falt(?:a|am|ando)(?: lancar)?)(?: [ao]s?)? notas?';
const WAITS = 'aguardando(?: a)? notas?';
const NO_SHOW = String.raw`n ?\/? ?c`;
const NOT_YET = `${NO_GRADE}|${WAITS}|falt(?:a|am) fazer|ainda nao (?:fez|fizeram|fo(?:i|ram))`;
const CAME = '(?:fez|fizeram|fo(?:i|ram)|veio|vieram|compareceu|compareceram|apareceu|apareceram)';
const END = {
  failed: asWords(`${FAILED}|reprovac(?:ao|oes)`),
  passed: asWords(`${PASSED}|aprovac(?:ao|oes)`),
  /** Whoever was not direct took it, or failed, and who already took it has a grade: Claude reads it. */
  other: asWords(`${DID_NOT} ${DIRECT}|ja (?:fez|fizeram)`),
  without: asWords(`${DIRECT}|${WITHOUT}`),
  pending: asWords(NOT_YET),
  missed: asWords(`nao ${CAME}|falt(?:ou|aram)|${NO_SHOW}`),
  /** Whoever took it, and not the page of it to be opened: "mostra a recuperação". */
  taken: asWords('(?:de|em) recuperacao'),
  toTake: asWords('(?:de|em|pra|para a|peg(?:ou|aram)) recuperacao'),
  how: asWords('como (?:foi|foram|esta|ta)'),
  whole: asWords('resumo|resultados?(?: fina(?:l|is))?|como (?:termin|acab|fic)(?:ou|aram)'),
};
/** Said only of the final recovery: while it is open, every other grade is in. */
const onlyOfIt = () => asWords(SCHOOL.recovery.state === 'open' ? NOT_YET : `${WAITS}|${NO_SHOW}`);
/** Some of whom the question before is of. */
const OF_THESE = /\b(?:(?:dentre|entre) )?(?:d?ess[ea]s|d?est[ea]s|d?el[ea]s)\b/giu;

type OfStudents = MeasureV1 & Pick<ActionV1<'students'>, 'first' | 'where'>;
const by = (
  of: MeasureV1['of'],
  first: 'most' | 'least' = 'most',
  where: OfStudents['where'] = [],
): OfStudents => ({ of, part: '', first, where });
const is = (
  of: MeasureV1['of'],
  value: number,
  sign: OfStudents['where'][number]['is'] = '=',
): OfStudents['where'] => [{ of, part: '', is: sign, value }];
const GRADES = '(?:notas?|medias?|somas?|pontuac(?:ao|oes)|desempenhos?|rendimentos?|resultados?)';
/** "Maior nota", "melhores alunos", "notas mais altas". "O maior aluno" may be the tallest. */
const endOf = (more: string, best: string, over: string) =>
  asWords(
    `(?:[oa]s? )?(?:(?:${more}|${best})(?:es)? ${GRADES}|${best}(?:es)? alunos?)|${GRADES} mais ${over}[ao]s?`,
  );
/** "Os melhores", "o pior": of what, the question before may say. */
const alone = (one: string) =>
  new RegExp(
    String.raw`\b(?:${one})(?:es| d[ao]s?)\b|\b(?:[oa]|(?:quem|que|alunos?|alguem) (?:esta|ta|e|foi)(?: indo)?) (?:${one})\b`,
    'u',
  );
const BEST = by('sum');
const WORST = by('sum', 'least');
const ABSENTEES = by('absences');
const BELOW = by('missing', 'most', is('below', 1));
const ABOVE = by('sum', 'most', is('below', 0));
const NEARLY = by('missing', 'least', [...is('missing', 0, '>'), ...is('missing', NEAR, '<=')]);
const UNDONE = by('undone', 'most', is('undone', 0, '>'));
/** The first that is there is the question. Each is said in many other ways (`wordings`). */
const OF_STUDENTS: readonly (readonly [words: RegExp, asked: OfStudents])[] = [
  [/\bquase(?: n[oa]s? \d{1,2}(?:[.,]\d)?)?\b/u, NEARLY],
  [/\bfaltosos\b/u, ABSENTEES],
  [/\bnunca faltou\b/u, by('absences', 'least', is('absences', 0))],
  [endOf('maior', 'melhor', 'alt'), BEST],
  [endOf('menor', 'pior', 'baix'), WORST],
  [/\babaixo\b/u, BELOW],
  [/\bna media\b/u, ABOVE],
  [/\bnao fez(?: (?:as? )?(?:atividades?|tarefas?|algo))?\b/u, UNDONE],
  [
    /\bsem nota(?: em algo)?\b|\bem branco\b|\bfalt(?:a|am|ando) (?:lancar )?(?:as? )?notas?\b|\bfalta lancar\b/u,
    by('blank', 'most', is('blank', 0, '>')),
  ],
  [/\bzer(?:ou|aram)\b/u, by('mark', 'most', is('mark', 0))],
  [/\bmais subiu\b/u, by('change')],
  [/\bmais caiu\b/u, by('change', 'least')],
  // "Subiu de turma" is nothing of grades.
  [/\bsubiu\b(?! (?:para|pra|pro|de)\b)/u, by('change', 'most', is('change', 0, '>'))],
  [/\bcaiu\b(?! (?:para|pra|pro|de)\b)/u, by('change', 'least', is('change', 0, '<'))],
  [/\b(?<!quantas )faltas\b/u, ABSENTEES],
];
const ENDS: typeof OF_STUDENTS = [
  [alone('maior|melhor'), BEST],
  [alone('menor|pior'), WORST],
];
/** "O maior da turma", with nothing before it, may be the tallest. */
const ALONE: typeof OF_STUDENTS = [
  [alone('melhor'), BEST],
  [alone('pior'), WORST],
];
const QUAL = String.raw`\b(?:qual|quais|que)(?: (?:e|foi))?(?: a)?(?: minhas?)? turmas?`;
const SEEMS = '(?:minha )?(?:que )?(?:esta |ta |vai |foi |ficou |e )?(?:indo )?(?:a )?';
const PEOPLE = '(?:alunos? |gente )?(?:que )?(?:esta )?';
/** "Qual turma tem", "a turma com". */
const WHICH = `(?:${QUAL}(?: minha)?|^ *(?:a )?turma(?= (?:que|com|mais|faltosos) )) (?:e )?(?:que )?(?:tem |ha |teve |com |esta com |ta com |ficou com |esta |tirou )?(?:[ao]s? )?`;
const IS = '(?:esta|ta|vai|anda|foi|fica|ficou)';
const ARE = '(?:estao|tao|vao|andam|foram|ficam|ficaram)';
type OfClasses = Pick<ActionV1<'classes'>, 'of' | 'first'> & { isAll: boolean };
/** Which class, or how all of them are, is of all, whatever is in sight. */
const OF_CLASSES: readonly (readonly [words: RegExp, asked: OfClasses])[] = [
  [
    new RegExp(
      String.raw`\bmelhor(?:es)? turmas?\b|${QUAL} ${SEEMS}melhor(?: (?:de|em|na) nota)?\b(?! alun)|${WHICH}(?:(?:maior|melhor)(?:es)? ${GRADES}|${GRADES} mais alt[ao]s?|na media)\b`,
      'u',
    ),
    { of: 'share', first: 'most', isAll: true },
  ],
  [
    new RegExp(
      String.raw`\bpior(?:es)? turmas?\b|${QUAL} ${SEEMS}pior(?: (?:de|em|na) nota)?\b(?! alun)|${WHICH}(?:(?:menor|pior)(?:es)? ${GRADES}|${GRADES} mais baix[ao]s?|abaixo)\b`,
      'u',
    ),
    { of: 'share', first: 'least', isAll: true },
  ],
  [
    new RegExp(
      String.raw`${WHICH}(?:alunos? )?(?:(?:esta|ta|estao|tao) )*(?:faltosos|mais falta)\b`,
      'u',
    ),
    { of: 'absences', first: 'most', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}(?:alunos? )?(?:menos faltas?|faltas? menos)\b`, 'u'),
    { of: 'absences', first: 'least', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}mais ${PEOPLE}abaixo\b`, 'u'),
    { of: 'below', first: 'most', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}mais ${PEOPLE}na media\b`, 'u'),
    { of: 'below', first: 'least', isAll: true },
  ],
  ...(
    [
      ['mais', 'recovery', '(?:(?:de|em|na) )?recuperacao(?: final)?'],
      ['mais', 'failed', `(?:${FAILED}|reprovac(?:ao|oes))`],
      ['menos', 'failed', `(?:${FAILED}|reprovac(?:ao|oes))`],
      ['mais', 'passed', `(?:${PASSED}|aprovac(?:ao|oes))`],
      ['menos', 'passed', `(?:${PASSED}|aprovac(?:ao|oes))`],
    ] as const
  ).map(
    ([more, of, some]) =>
      [
        new RegExp(String.raw`${WHICH}(?:${more} ${PEOPLE}${some}|${some} ${more})\b`, 'u'),
        { of, first: more === 'mais' ? 'most' : 'least', isAll: true },
      ] as const,
  ),
  [
    new RegExp(String.raw`${WHICH}(?:mais )?subiu\b`, 'u'),
    { of: 'change', first: 'most', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}(?:mais )?caiu\b`, 'u'),
    { of: 'change', first: 'least', isAll: true },
  ],
  // "A turma melhorou?" is of how much it changed.
  [
    asStart('(?:e )?(?:(?:a|essa|minha) )?turma (?:subiu|caiu)|(?:e )?o {2,}(?:subiu|caiu)'),
    { of: 'change', first: 'most', isAll: false },
  ],
  [
    /\bcomo (?:estao|tao|vao|andam|foram) (?:as )?minhas turmas\b/u,
    { of: 'share', first: 'least', isAll: true },
  ],
  [
    new RegExp(
      String.raw`\b(?:(?:media|resumo|aproveitamento) da )?como (?:${IS}|${ARE})(?: indo)? (?:(?:[ao]s?|es[st]a|minha|meus) )?(?:turma|alunos)\b|\b(?:como (?:esta|ta) [oa] )?(?:media|resumo|aproveitamento) da (?:minha )?turma\b`,
      'u',
    ),
    { of: 'share', first: 'least', isAll: false },
  ],
  [
    asStart(
      '(?:quantas )?faltas (?:(?:teve|tem|houve|foram) )?(?:d?es[st]e|nes[st]e|[dn]?o) mes|quantas faltas',
    ),
    { of: 'absences', first: 'most', isAll: false },
  ],
  [
    asStart('(?:(?:e|a|qual|como|ta|esta|mostra|ver|quero) )*presenca'),
    { of: 'absences', first: 'most', isAll: false },
  ],
  // "Como está o 8A", without the class, "como estão o 8A e o 8B" and "qual a média do 8A".
  [
    new RegExp(
      String.raw`\bcomo (?:${IS}(?: indo)?(?: [oa])?(?=\s{2,}|[\s.?!]*$|\s(?:${WHOLE_YEAR})\b)|${ARE}(?: indo)?(?: [oa]s?)?(?=\s{2,}|[\s.?!]*$|\s(?:${WHOLE_YEAR})\b))`,
      'u',
    ),
    { of: 'share', first: 'least', isAll: false },
  ],
  [
    asStart(
      '(?:(?:qual|quanto|me|diz|diga|fala|mostra|ver|quero|queria|voce|pode|poderia|como|esta|ta|da|dar|faz|faca|foi|e|as?|o|um|uma) )*(?:medias?(?: gera(?:l|is))?|resumo|aproveitamento)(?! mais| alta| baixa| final)',
    ),
    { of: 'share', first: 'least', isAll: false },
  ],
];

/** Once the year ends, how a class ended, or was in the final recovery, is of the end of it. */
const HOW_IT_ENDED = /\bcomo fic(?:ou|aram)\b/u;
const isOfItsEnd = (text: Pieces) => isEnding() && (text.has(HOW_IT_ENDED) || text.has(RECOVERY));
const ofClasses = (text: Pieces) =>
  OF_CLASSES.find(([words, { isAll }]) => text.has(words) && (isAll || !isOfItsEnd(text)));
/** With a verb, somebody does it. Without them it is said to the robot, or of the screen: "foi mal", "tá quase",
 * "melhorou!". */
const DOES = asWords(
  'esta|ta|estao|tao|foi|foram|fic(?:a|am|ou|aram)|andam?|vai|vao|vivem?|tirou|tiraram|fez|fizeram|trouxe|falt(?:ou|aram)|subiu|caiu|pass(?:ou|aram)|reprov(?:ou|aram)|repetiu|aprovei|zer(?:ou|aram)|precisam?',
);
const WHOM = asWords(
  'quem|qua(?:l|is)|quantos|alunos?|alguem|ninguem|todos|todo mundo|aqueles|d?[oa]s (?:que|[0-9]{1,2})|(?:tem|mais|muita|tanta) gente|como',
);
/** What it is, or in what: "o que é NF?", "em que prova a turma foi mal?". */
const OF_WHAT = asWords(
  String.raw`(?<!quem e )(?:o|em|no|na|de|a) que(?! (?:alunos?|turma|(?:ainda )?falta lancar)\b)|que tipo|(?:para|pra) quem (?:esta )?falt\w*|quanto e(?= abaixo)`,
);
/** "Em que prova o Davi foi mal?": which of them. */
const WHICH_PART = asWords(
  '(?:qual|quais|que)(?: foi)?(?: [ao]s?)?(?: (?:pior|melhor)(?:es)?)? (?:avaliac(?:ao|oes)|atividades?|provas?|trabalhos?)',
);
/** Than what: "pior que no 1º trimestre", "melhor que a turma". */
const THAN_WHAT = asWords(
  String.raw`do que|(?:mais|menos|(?:melhor|pior|maior|menor)(?:es)?|faltosos|baixas?|altas?|pontos|notas?) que (?:[nd]?[oa]s?|em|antes|eu|el[ea]s?|quem)(?! (?:eu tenho|mais|menos)\b)|que n[oa] (?:\S+ )?tri(?:mestre)?`,
);
/** "O segundo melhor" is one of them, and nothing of a trimester. */
const NTH_OF = /\b(?:primeir|segund|terceir)[oa] (?:melhor|pior|maior|menor|mais)\b/u;
/** Of the teacher's own, or as many as there may be. */
const OF_MINE = asWords(
  'minhas faltas|eu tenho faltosos|falt(?:as|osos) (?:(?:que )?eu tenho|pode|podem|posso)',
);
/** "Que reprovou", as the microphone writes "quem reprovou". */
const THAT_DID = /^ *que (?:reprovou|passou|ficou|tirou|faltou)\b/u;
/** Whether nobody of a class is asked about. */
const isOfNobody = (text: Pieces) =>
  (text.has(DOES) && !text.has(WHOM) && !text.has(MISSED) && !text.has(THAT_DID)) ||
  [OF_WHAT, WHICH_PART, THAN_WHAT, NTH_OF, OF_MINE].some((words) => text.has(words));
/** "Que nota boa!", "que turma fraca!". */
const EXCLAIMED = /^ *que (?:turma|sala|notas?|situacao) [a-z]+(?:,? gente)?[ !.]*$/u;
/** "Na turma A", which is of a year that was not said. */
const LETTER_ALONE = /\b(?:turma|sala|n[ao]) [a-e]\b(?=[ ?.!,]*$)/u;
/** Said to the class, "gente, alguém precisa de ajuda?", and not "gente que faltou". */
const TO_THE_CLASS =
  /^ *(?:(?:ei|oi|olha),? )?(?:gente|pessoal|galera|meninos|criancas)\b(?! (?:qu[aei]|com |sem |d[oa] ))/u;
const TO_THE_GROUP = /^ *turma *,/u;
/** "Você é o melhor", "o melhor é você". */
const TO_THE_ROBOT = /\bvoce (?:e|foi|esta|ta)\b|\be voce\b/u;
/** "Aprovado!" */
const CRIED = /^(?!.*\b(?:quem|qual|quais|quantos|alunos?)\b).*! *$/u;
function isUnclear(said: string): boolean {
  const plain = plainV1(said);
  return [EXCLAIMED, LETTER_ALONE, TO_THE_CLASS, TO_THE_GROUP, TO_THE_ROBOT, CRIED].some((words) =>
    words.test(plain),
  );
}
/** "A turma e o 8A" are two of them. */
const AND_CLASS = /\b(?:turma|sala|aqui),? e (?:[nd]?[oa]\s|\s)\s+/iu;

/** The same question as a count, and whether it was of how much of everybody. */
function countIn(said: string): { said: string; isShare: boolean } {
  const plain = plainV1(said);
  const count = plain.replace(SHARE, ' quantos ').replace(/quantos\s+quantos/u, 'quantos');
  return count === plain ? { said, isShare: false } : { said: count, isShare: true };
}

/** What is said of a student, or to them, asks for nothing of theirs: "fala com o Davi", "a turma do Davi", "não mostra
 * o Davi". Nor is it of them to be the measure of others: "quem faltou mais que o Davi?". */
const OF_OTHERS = asWords(
  String.raw`(?<!\be )quem(?! e\b)|alguem|aqueles|alunos|gente|quantos(?! (?:pontos|faltas?))|turmas?|falar? com|(?:fala|fale|diz|diga|avisa) (?:para|pra|pro|ao?)(?! mim)|dar? (?:uma )?(?:faltas?|notas?)|dar? (?:um|uma|[0-9]+) (?:para|pra|pro)|um ponto|me lembr[ae]|n?a porta|(?<!quant[oa]s )faltam? [oa]`,
);
/** Said to the student, or of where they are: "muito bem, Davi", "o Davi tá aí?", "Davi, me mostra o caderno". */
const TO_THEM = asWords(
  String.raw`pode (?:falar|ficar|sair|ir|vir|entrar|sentar)|(?:diz|fala|mostra) (?:ai|aqui)(?=[\s.?!]*$)|vai la|(?:muito|tudo) bem|voces?(?! (?:pode|poderia|consegue|sabe))|que foi|(?:qual e|(?<=^ *)foi [oa])(?=[\s.?!]*$)|fic(?:a|ar) (?:aqui|com|quieto)|(?:esta|ta|fica) (?:(?:ainda )?(?:ai|aqui|la)|com(?: [oa])?(?=[\s.?!]*$))|passar aqui|fala (?:demais|muito)|da (?:(?:muito|tanto|bastante) )?trabalho|pass(?:ou|aram) a (?:prova|lista|folha)|e o que d[ao]|faltando [oa]`,
);
/** With the name first, the rest is said to them: "Davi, me mostra o caderno". */
const CALLS = /^(?:me|deixa|mostra|passa|quero|preciso|fica|vem|senta|aqui)\b/iu;
const isCalled = (said: string, withoutNames: string) =>
  /^\s*\{/u.test(said) && CALLS.test(withoutNames.replace(/^(?:[\s,|]|e\s)+/u, ''));
const NO = /(?<!\bou )\bnao\b(?! (?:fez|passou|reprovou)\b)/u;
const isOfOthers = (text: Pieces, said: string) =>
  // "Quem passou, o Davi ou a Camila?" is of both.
  (text.has(OF_OTHERS) && !text.has(/\bou\b/u)) ||
  text.has(NO) ||
  text.has(TO_THEM) ||
  text.has(WHICH_PART) ||
  (text.has(/\bquem\b/u) && text.has(THAN_WHAT)) ||
  said.includes('!') ||
  // "Bom dia, Davi."
  (!text.has(/[a-z]/u) && /\p{L}/u.test(said));
/** Only of the absences of somebody, and not "como tá o Davi, e as faltas?". */
const OF_ABSENCES = /\b(?:faltas|faltou|faltado|faltosos|presenca|sumiu|de falta)\b/u;
const OF_THEM_ALL = asWords(
  'notas?|media|pontos?|situacao|resumo|bem|mal|pass[a-z]+|abaixo|quase|aprov[a-z]+|reprov[a-z]+|boletim|cartao|ficha|soma|tudo|precisa|(?<!de )falta|(?<=[a-z] +)e (?:as |quantas )?faltas',
);
/** Also "e o Davi?", after who is absent the most. */
function onlyOf(text: Pieces, said: string, last: At['last']): '' | 'absences' {
  const isOfThat = text.has(OF_ABSENCES) && !text.has(OF_THEM_ALL);
  const isSame = last !== null && 'of' in last && last.of === 'absences';
  return isOfThat || (isSame && GOES_ON.test(said) && text.knows(AGAIN)) ? 'absences' : '';
}
/** The same of a student, in another period or of an assessment: then it is no more of the absences. */
const goneOn = (last: ActionV1<'student'>, when: WhenV1, part: string): typeof last => ({
  ...last,
  when: when || last.when,
  part: part || last.part,
  of: part ? '' : last.of,
});
/** "A Camila do 8A", where there is none. */
const isElsewhere = (who: readonly string[], named: string) =>
  who.some((one) => !one.includes(named.split(' ')[0]!));
function ofSomebody(said: string, who: string[], at: At): AssistantActionV1 | null {
  const { shown, last } = at;
  const text = pieces(said);
  if (isOfOthers(text, said) || isElsewhere(who, at.named)) return null;
  const isOfRecovery = text.take(RECOVERY) !== null;
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  // Of the recovery there is how the year ended. And "quanto falta pro Davi na prova?", "a prova do Davi sumiu",
  // are not of the grade in it.
  const isOther = part
    ? isOfRecovery || text.has(/\b(?:falta|precisa|sumiu)\b/u)
    : isOfRecovery && Number(when) > 0;
  if (isOther) return null;
  // "E a Ana?": the same of somebody else.
  if (last?.do === 'student' && !isOfRecovery && text.knows(AGAIN))
    return { ...goneOn(last, when, part), who };
  // Whoever asks to see it sees the student's card.
  const open = text.has(TO_SEE);
  const isAsked = said.includes('?') || !text.has(/\bnao\b/u);
  const known = [AROUND, OF_SOMEBODY, ...(isAsked ? [DID] : [])];
  if (!text.knows(...known)) return null;
  return { do: 'student', who, when, part, of: part ? '' : onlyOf(text, said, last), open };
}
/** "Do 7C", after a name that is of students of several classes: whoever of them is of that one. */
function whoseIn(said: string, { named, all, last }: At): AssistantActionV1 | null {
  if (!named || all || !pieces(said).knows(AGAIN)) return null;
  const [label] = named.split(' ');
  const ofIt = (who: string) =>
    who
      .split('|')
      .filter((one) => one.includes(`${label}:`))
      .join('|');
  const isApart = (who: string) => new Set(who.match(/\b\w+(?=:)/gu)).size > 1;
  const isAnswer = (all: readonly string[]) => all.some(isApart) && all.every((who) => ofIt(who));
  if (last?.do === 'student' && isAnswer(last.who)) return { ...last, who: last.who.map(ofIt) };
  if (last?.do === 'grade' && isAnswer(last.marks.map(({ who }) => who)))
    return { ...last, marks: last.marks.map((mark) => ({ ...mark, who: ofIt(mark.who) })) };
  return null;
}
/** "A turma tá melhor que no 1º?" is of two things. */
const COMPARES = /\b(?:melhor|pior)(?:es)? (?:do )?que\b/u;
const OF_THE_CLASS = asWords(`turmas?|alunos|${WHOLE_YEAR}`);
const OF_ONE_OF_THEM = /\b(?:quem|alguem)\b/u;
/** What has a class in it, and is nothing of how it is. */
function isOfElse(text: Pieces, said: string, named: string): boolean {
  // "Como vai?" is said to the robot, and "como vai a turma?" is not.
  const isGreeting = text.has(/\bcomo\b/u) && !named && !text.has(OF_THE_CLASS);
  const others = [OF_WHAT, WHICH_PART, THAN_WHAT, OF_MINE, WHICH_TERM, COMPARES, OF_ONE_OF_THEM];
  // "Quantos alunos tem na minha pior turma?" is of its size.
  others.push(/\bquantos\b.* (?:melhor|pior|maior|menor) turma\b/u);
  return (
    isGreeting || isUnclear(said) || AND_CLASS.test(said) || others.some((words) => text.has(words))
  );
}
function classesIn(said: string, at: At): AssistantActionV1 | null {
  const { named, shown } = at;
  const text = pieces(said);
  if (isOfElse(text, said, named)) return null;
  const part = text.part(shown);
  const [words, asked] = ofClasses(text) ?? [];
  if (!words || !asked) return null;
  text.take(words);
  const { of, first, isAll } = asked;
  takeToday(text, of);
  const why = text.take(WHY) !== null;
  const places = placesIn(text, at);
  if (!places) return null;
  const all = places.length ? places : [ALL];
  const classes = isAll ? all : samePlaces(said, places, at);
  const before = sameWhen(said, at, of);
  const when = of === 'change' ? changedIn(text, shown) : whenIn(text, shown, before);
  // "Quantas faltas?", after a student, is of them, and "quantas faltas tem a turma?" is not.
  const isOfStudent =
    at.last?.do === 'student' && of === 'absences' && !named && !OF_CLASS.test(said);
  // Of an assessment there is the average.
  const isOther = (part && of !== 'share') || (isAll && named) || isOfStudent;
  if (when === null || isOther || !text.knows(AROUND)) return null;
  return { do: 'classes', classes, when, of: part ? 'mark' : of, part, first, why, open: false };
}
/** What is said around classes side by side: "o 7A tá melhor que o 7B?", "compara o 7A, o 7B e o 7C". */
const OF_SOME_CLASSES = setOf(
  `a o as os e ou com que do da de entre qual quais quem foi ta esta vai melhor pior maior menor compara compare comparar
  comparando turma turmas nota notas media na no em`,
);
const COMPARED = /\b(?:melhor|pior|compar\w+|entre)\b|\bou\b.*\bmedia\b|\bmedia\b.*\bou\b/u;
/** "A maior turma" is of how many they are, and "a maior nota" of somebody. */
const OF_ELSE = /\b(?:maior|menor)\b(?! media)|\b(?:melhor|pior) nota\b/u;
/** And "quem é o melhor do 7A e do 7B?" is of who is there. */
const WHO_IS_THERE =
  /(?:\bquem\b|^ *(?:e )?o (?:melhor|pior)\b)(?!.*\b(?:entre|turmas?)\b).*\b[dn][ao]\s{3,}/u;
/** Classes side by side, the best first or, for who asks for it, the worst. */
function comparedIn(said: string, { named, all, shown }: At): AssistantActionV1 | null {
  if (!named || (all && WHO_IS_THERE.test(plainV1(said)))) return null;
  const classes = [...(all ?? [named])];
  let other = classIn(said, SCHOOL.classes[0]!);
  for (; other.isSaid && other.group; other = classIn(other.rest, SCHOOL.classes[0]!))
    classes.push(named.replace(/^\S+/u, other.label));
  const text = pieces(other.rest);
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  if (classes.length < 2 || !text.has(COMPARED) || text.has(OF_ELSE)) return null;
  if (!text.knows(OF_SOME_CLASSES)) return null;
  const first = text.has(/\b(?:pior|menor)\b/u) ? 'least' : 'most';
  const of = part ? 'mark' : 'share';
  return { do: 'classes', classes, when, of, part, first, why: false, open: false };
}
type Question = ActionV1<'students'> | ActionV1<'classes'>;
/** With a measure of its own it is another question, and "as notas do 8A" are a page to open. */
function isAnother(text: Pieces, last: Question): boolean {
  const isOfGrades = !['absences', 'undone', 'blank'].includes(last.of);
  // How many there are, and what is to be typed, say nothing of how a class is.
  const isOfWork = last.do === 'classes' && ['size', 'blank'].includes(last.of);
  return (
    OF_STUDENTS.some(([words]) => text.has(words)) ||
    // "E direto?" is of who passed so.
    text.has(/\bdireto\b/u) ||
    (text.has(/\bnotas\b/u) && !text.has(CLEARS_UP)) ||
    (text.has(/\bnota\b/u) && !isOfGrades) ||
    (isOfWork && text.has(/\bcomo\b|\bfic\w+|\bnota\b/u))
  );
}
/** The same question from the other end, or of an assessment, where that is still the same question: the
 * best of who is below is not. And how many there are is of no trimester. */
function changedBy(
  last: Question,
  { end, part, when }: { end: 'most' | 'least' | undefined; part: string; when: WhenV1 },
) {
  if (last.of === 'size' && when !== last.when) return null;
  const where = last.do === 'students' ? last.where : [];
  const hasEnds = ['sum', 'mark', 'share'].includes(last.of) && !where.length;
  const isOfPart = last.part !== '' || hasEnds;
  if ((end && !hasEnds) || (part && !isOfPart)) return null;
  const first = end ?? last.first;
  const of = part && !last.part ? ('mark' as const) : last.of;
  if (last.do === 'classes') return { ...last, when, first, of, part: part || last.part };
  const own = where.map((one) => (part && one.part ? { ...one, part } : one));
  return { ...last, when, first, of, part: part || last.part, where: own };
}
/** "E na prova?", "e no 2º?", "e na recuperação?", "quantas faltas?", of the student before. */
function againOf(
  last: ActionV1<'student'>,
  text: Pieces,
  { named, shown }: At,
): AssistantActionV1 | null {
  if (named) return null;
  const isOfEnding = isEnding() && text.take(RECOVERY) !== null;
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  // "Qual deles faltou mais?" is of more than one.
  const isOfOther = part !== '' || [OF_MANY, OF_CLASS, /\bqual\b/u].some((one) => text.has(one));
  if (!isOfOther && text.has(OF_ABSENCES) && text.knows(AROUND, OF_SOMEBODY))
    return { ...last, when, part, of: 'absences' };
  if (!text.knows(AGAIN)) return null;
  if (isOfEnding) return when || part ? null : { ...last, when, part, of: '' };
  // "E a nota?", after the absences.
  const isOfGrades = last.of !== '' && text.has(/\bnotas?\b/u);
  if (isOfGrades) return { ...goneOn(last, when, part), of: '' };
  return when || part ? goneOn(last, when, part) : null;
}
const THE_CLASS = setOf('turma');
const ONE_MORE = /^\s*e com [oa]s?\s/iu;
/** The classes that are said, or the ones there were. "Compara o 7A e o 7B", and then "e com o 7C?", is one more. */
function withMore(last: Question, classes: string[], said: string): string[] {
  if (!classes.length) return last.classes;
  const isMore = last.do === 'classes' && ONE_MORE.test(said);
  return [...new Set([...((isMore && severalOf(last)) || []), ...classes])];
}
/** Only when, where, of what assessment or from the other end: the same question, changed by it, and
 * nothing of it in another one. */
/** "Mostre mais", "mais 5", "e os outros?", after the first of a list. */
const ASKS_MORE = setOf(
  'e ok agora entao me quero queria pode robo ver mostra mostre mostrar traz diz fala lista tem so os as o a',
);
const MORE =
  /^mais(?: (\d{1,2}))?(?: (?:alguns|algumas|aluno|alunos|nome|nomes|gente|alguem|ai|aqui))*(?: (?:alem|fora) dess[ea]s)?$/u;
const THE_REST = /^(?:outros|resto|demais|todos|toda|inteira|completa)(?: alunos)?$/u;
const A_FEW = { usual: 5, more: 10, rest: 40 };
function moreIn(said: string, { named, all, last }: At): AssistantActionV1 | null {
  if (last?.do !== 'students' || named || all) return null;
  const words = pieces(said).whole().split(' ');
  const asked = words.slice(words.findIndex((word) => !ASKS_MORE.has(word))).join(' ');
  const [isMore, many = A_FEW.more] = MORE.exec(asked) ?? [];
  if (!isMore && !THE_REST.test(asked)) return null;
  // Everybody who meets something is in the answer already, and is seen.
  if (last.where.length) return { ...last, open: true };
  return { ...last, top: (last.top || A_FEW.usual) + (isMore ? Number(many) : A_FEW.rest) };
}
function againIn(said: string, at: At): AssistantActionV1 | null {
  const { named, all, shown, last } = at;
  if (last?.do !== 'students' && last?.do !== 'classes' && last?.do !== 'student') return null;
  // "Não, no 8A" puts it right, and "não no 8A" is what is not to be shown.
  const text = pieces(said.replace(/^\s*n[aã]o(?=\s*[,.]|\s+eu\s)/iu, ' '));
  if (last.do === 'student') return againOf(last, text, at);
  if (isAnother(text, last)) return null;
  // "E no trimestre?", after an assessment, is of all of them.
  if (last.part && text.has(/\bno tri(?:mestre)?\b/u)) return null;
  const classes = placesIn(text, at);
  const [when, part] = [whenIn(text, shown) || last.when, text.part(shown)];
  // "8A", alone, is a class to open, and "e a sala do 8A?" is of it.
  const isToOpen = named !== '' && !all && !text.has(/[a-z]/u);
  const end = ENDS.find(([words]) => text.take(words))?.[1].first;
  const isChanged = when !== last.when || part || classes?.length || end;
  if (!classes || isToOpen || !isChanged || !text.knows(AGAIN, THE_CLASS)) return null;
  // Of one class there is no other end.
  if (end && last.do === 'classes' && last.classes[0] !== ALL && last.classes.length < 2)
    return null;
  const changed = changedBy(last, { end, part, when });
  return changed && { ...changed, classes: withMore(last, classes, said) };
}
/** "Mesmo se tirar 40 no terceiro": who is further than that from the least of the year. */
const EVEN_WITH = asWords(
  String.raw`mesmo (?:que |se )?(?:el[ea]s? )?(?:tir|faz|fiz|ganh)[a-z]+ (\d{1,2}(?:[.,]\d+)?)(?: pontos?)? no (?:ultimo|terceiro|3[ºo°]? tri(?:mestre)?)(?: tri(?:mestre)?)?`,
);
const NOT_PASSING = asWords(
  '(?:vao|vai|fica[mr]?|ficarao) (?:(?:ficar )?(?:de|pra|para|em|na|a) )*recuperac(?:ao|oes)|(?:nao|vao nao) passa[mr]?|(?:vao |vai )?reprova[mr]?|nao (?:vao|vai) passar',
);
function evenWith(text: Pieces): OfStudents | null {
  // With grades in the last one already, what is missing is not all that it has to give.
  const isLastAhead = begun().at(-1)!.id === SCHOOL.terms.length - 1;
  if (!isLastAhead || !text.has(NOT_PASSING)) return null;
  const points = text.take(EVEN_WITH, 'ano')?.[1];
  if (!points) return null;
  text.take(NOT_PASSING);
  return by('missing', 'most', is('missing', Number(points.replace(',', '.')), '>'));
}
/** "Quem tem mais chance de passar?" is who is ahead in the year. */
const CHANCE = asWords(
  `(?:a )?(mais|maior(?:es)?|boas?|menos|menor(?:es)?|poucas?) chances?(?:${TO_PASS}|( de (?:ser )?(?:reprova(?:r|d[oa])|repetir|perder o ano|ficar de recuperacao)))`,
);
function chanceIn(text: Pieces): OfStudents | null {
  if (isEnding()) return null;
  const [found, much = '', isToFail] = text.take(CHANCE, 'ano') ?? [];
  if (!found) return null;
  const isLess = /^(?:men|pouc)/u.test(much);
  return by('sum', isLess === Boolean(isToFail) ? 'most' : 'least');
}
/** Who has more, or less, than a number that was said. */
function countedIn(text: Pieces): OfStudents | null {
  const ofYear = evenWith(text) ?? chanceIn(text);
  if (ofYear) return ofYear;
  const absent = text.take(ABSENT)?.[1];
  if (absent) return by('absences', 'most', is('absences', Number(absent), '>'));
  const [, isMore, points] = text.take(FAR) ?? [];
  if (points) {
    const far = { um: 1, meio: 0.5 }[points] ?? Number(points.replace(',', '.'));
    if (isMore) return by('missing', 'most', is('missing', far, '>'));
    return by('missing', 'least', [...is('missing', 0, '>'), ...is('missing', far, '<=')]);
  }
  // "Tirou 7 na prova" is the grade of somebody.
  const [, words = '', value] = (text.has(WHOSE) && text.take(SCORE)) || [];
  if (!value) return null;
  const sign = SIGNS[words] ?? '=';
  const score = is('mark', Number(value.replace(',', '.')), sign);
  return by('mark', sign === '<' ? 'least' : 'most', score);
}
/** What is asked of an assessment: its grade, who is below in it, who did not do it and who has none. The rest is of
 * the whole trimester, and a grade is of an assessment. Null when it cannot be. */
function inPart(
  asked: OfStudents,
  { part, when, term }: { part: string; when: WhenV1 | null; term: ClassTerm },
): OfStudents | null {
  const { of, first, where } = asked;
  // "Menos de 24 pontos", more than any of them is worth, is of the whole trimester.
  const most = Math.max(...term.parts.map(({ max }) => max ?? 0));
  const isOfTerm = where.every(
    ({ value }) => value > most && (value <= term.max || when === 'year'),
  );
  if (!part) return of === 'mark' && !isOfTerm ? null : asked;
  const isBelow = asked === BELOW;
  const isThere =
    !['absences', 'change', 'missing'].includes(of) && where.every((one) => one.of === of);
  if (!isThere && !isBelow && asked !== ABOVE) return null;
  return {
    of: isBelow || of === 'sum' ? 'mark' : of,
    part,
    first: isBelow ? 'least' : first,
    where: where.map((one) => ({ ...one, part })),
  };
}
/** "Qual o melhor 6º ano?" */
const BEST_YEAR = /\b(?:melhor|pior|maior|menor) (?:[6-9][ºo°]? ano|sexto|setimo|oitavo|nono)\b/u;
const OF_WHICH_CLASS = asWords(
  '(?:qual|quais|que|quantas|alguma|tem|melhor|pior|maior|menor) turmas?|e a turma (?:(?:que|com) )?(?:tem )?(?:mais|menos|maior|menor|melhor|pior|faltosos)|(?:abaixo|faltosos|nota) na turma (?:que|esta|tirou)|media d[ae] (?:turma|sala|classe)',
);
/** Of the classes, or beside what the class has: Claude reads it. */
const isOfClasses = (text: Pieces) =>
  ofClasses(text) !== undefined ||
  text.has(OF_WHICH_CLASS) ||
  text.has(/\bqua(?:l|is) dos (?:sexto|setimo|oitavo|nono)s\b/u);
/** What is asked of the final recovery alone: who waits for a grade in it, who did not come or who took it. */
function takenIn(text: Pieces, asks: number, isAsked: boolean): OfStudents['where'] | null {
  const isPending = text.take(END.pending) !== null;
  const isMissed = text.take(END.missed) !== null;
  // "Quem fez e quem não fez" is everybody who took it.
  if (asks < 2 && isPending) return is('pending', 1);
  if (asks < 2 && isMissed) return is('missed', 1);
  return isAsked ? is('recovery', 1) : null;
}
const ifSo = (isSo: boolean, where: OfStudents['where']) => (isSo ? where : []);
/** What is said of how the year ended: of the final recovery, of what came of it and of it all. */
function saidOfEnd(text: Pieces) {
  const isOut = isEnding() && text.take(END.without) !== null;
  const isInIt = text.take(RECOVERY) !== null || (isEnding() && text.has(onlyOfIt()));
  const isHow = isInIt && text.take(END.how) !== null;
  return {
    isOut,
    isInIt,
    isWhole: text.take(END.whole) !== null || isHow,
    took: [...ifSo(isOut, is('recovery', 0)), ...ifSo(isInIt && !isOut, is('recovery', 1))],
    came: [
      ...ifSo(text.take(END.failed) !== null, is('failed', 1)),
      ...ifSo(text.take(END.passed) !== null, is('passed', 1)),
    ],
  };
}
/** Who is asked about, of how the year ended; none when it is how it ended for all, and null when it is
 * nothing of it. */
function endingIn(text: Pieces, isEach: boolean): OfStudents['where'] | null {
  if (text.has(END.other)) return null;
  const asks = text.many(ASKS);
  const isAsked = isEach || text.has(OF_WHOM) || text.has(END.taken);
  const { isOut, isInIt, isWhole, took, came } = saidOfEnd(text);
  const things = took.length + came.length;
  // "Quem passou e quem reprovou": who did not pass, and how many did.
  if (came.length === 2 && things === 2 && text.many(/\bquem\b/u) === 2) return is('failed', 1);
  // "Quantos passaram e quantos ficaram de recuperação" is not who did both.
  if (things > 1 && asks >= things) return [];
  if (came.length > 1) return ifSo(isInIt && !isOut, took);
  // "E direto?" is of whoever was just told.
  if (isOut && !came.length && !isAsked) return null;
  if (came.length || isOut) return [...took, ...came];
  if (isInIt) return takenIn(text, asks, isAsked || isWhole);
  return isWhole ? [] : null;
}
/** What there is of a trimester too: who is below in it is to recover, and who is not passed. */
const OF_A_TERM = new Set<MeasureV1['of']>(['recovery', 'failed', 'passed']);
type Look = OfStudents['where'][number];
/** The year ends in no trimester. Whoever is to take the final recovery, or to fail, is so by the whole of
 * it: "quem vai ficar de recuperação", in the last trimester, is of that one. */
function periodOf(said: string, when: WhenV1, look: Look | undefined, shown: ClassTerm): WhenV1 {
  if (isEnding() && !Number(when)) return '';
  const isToCome = /\bv(?:ai|ão|ao)\b|\brisco\b|\bperigam?\b|\bpodem? (?:reprov|repet)/iu.test(
    said,
  );
  const isLast = isToCome && shown.id === SCHOOL.terms.at(-1)!.id;
  const isOfYear: Partial<Record<MeasureV1['of'], boolean>> = {
    recovery: isLast || /\bfinal\b/iu.test(said),
    failed: isToCome,
  };
  return when || (look && isOfYear[look.of] ? 'year' : '');
}
type Asks = { classes: string[]; top: number; isEach: boolean };
/** "Quem já passou?", before the year ends: who has all it takes. Nobody failed yet. */
const ALREADY = /\bja\b/u;
const HAS_ENOUGH: OfStudents = by('sum', 'most', is('missing', 0));
const enoughAsked = (look: Look, { classes, top, isEach }: Asks): Question | null =>
  look.of === 'passed' && !isEach
    ? { do: 'students', classes, when: 'year', ...HAS_ENOUGH, top, open: false }
    : null;
/** The students asked about, how many there are in each class or, of nobody in particular, how the year ended. */
function endingAsked(
  where: OfStudents['where'],
  when: WhenV1,
  { classes, top, isEach }: Asks,
): Question {
  const rest = { when, part: '', open: false } as const;
  if (where.length && !isEach) {
    const first = where.at(-1)!.of === 'failed' ? 'least' : 'most';
    return { do: 'students', classes, ...by('final', first, where), top, ...rest };
  }
  const all = isEach && !classes.length ? [ALL] : classes;
  const of = where[0]?.of ?? 'final';
  return { do: 'classes', classes: all, of, first: 'most', why: false, ...rest };
}
const OF_MANY = /\b(?:quem|quantos|quais|alunos?)\b/u;
const OF_CLASS = /\b(?:turma|sala|classe)\b/iu;
const WHICH_TERM = /\b(?:qual|quais|que) (?:(?:e|foi) )?(?:o )?(?:tri(?:mestre)?|unidade)\b/u;
const RESULT = `(?:${PASSED}|${FAILED}|aprovac(?:ao|oes)|reprovac(?:ao|oes))`;
const OF_RESULT = asWords(RESULT);
/** "Passou na recuperação": of whoever took it. "Aprovação com a recuperação" is of everybody. */
const IN_IT_SAID = asWords(`${RESULT} na ${FINAL}`);
/** "Dos aprovados", "de quem ficou de recuperação": of some, and not of everybody. */
const OF_SOME = asWords(
  String.raw`d[eoa]s? (?:quem|que|turmas)|d[oa]s (?:nao )?(?:aprov|reprov|passa)\w*`,
);
/** Whether a share is plainly of everybody in some classes: after a list, without a class, it may be of
 * whoever is in it, and "aprovação e recuperação" are two things. */
const isOfAll = (text: Pieces, said: string, { named, last }: At): boolean =>
  !text.has(OF_SOME) &&
  text.many(ASKS) < 2 &&
  (text.has(IN_IT_SAID) || !text.has(RECOVERY) || !text.has(OF_RESULT)) &&
  (named !== '' || GOES_ON.test(said) || last?.do !== 'students' || !last.where.length);
/** Who, or how many, is asked; null when it is of the classes, or how much of something else. */
function manyIn(request: string, at: At) {
  const { said, isShare } = countIn(request);
  const text = pieces(said);
  if (isOfNobody(text) || isUnclear(request) || AND_CLASS.test(request)) return null;
  if (BEST_YEAR.test(plainV1(request))) return null;
  if (isOfClasses(text) || (isShare && !isOfAll(text, said, at))) return null;
  // "Já tá de recuperação?", "ainda falta nota?", after a student, are of them.
  const isOfStudent = at.last?.do === 'student' && !text.has(OF_MANY);
  return { said, text, isShare, isOfStudent };
}
/** "Quem são os outros?", after "e mais 3": all of them, on the page. */
const THE_OTHERS = [
  /^(?:e )?(?:(?:quem|quais) (?:sao )?)?(?:os )?(?:outros|demais)(?: \d+)?$/u,
  /^(?:mostra|lista|diz|fala) (?:todos(?: eles)?|a lista (?:toda|completa|inteira))$/u,
];
/** "Quantos são?", "e quantos por cento?": the answer before says how many, and how much of everybody. */
function shareIn(said: string, { last }: At): AssistantActionV1 | null {
  if (last?.do !== 'students' || !last.where.length) return null;
  const text = pieces(countIn(said).said);
  if (THE_OTHERS.some(text.is)) return { ...last, open: true };
  return text.is(/^(?:e )?quantos(?: sao| foram)?$/u) ? last : null;
}
/** Whether it can be told: in each class only how many are one thing and, of a trimester or before the final
 * recovery begins, only who is below in it. */
function isTold(
  [look, ...more]: OfStudents['where'],
  when: WhenV1,
  { isEach, isToTake }: { isEach: boolean; isToTake: boolean },
): boolean {
  const isOne = look !== undefined && !more.length;
  if (isEnding() && !Number(when)) return isOne || !isEach;
  return isOne && OF_A_TERM.has(look.of) && (look.of !== 'recovery' || isToTake);
}
/** Once the year ends, who may still fail is who has a grade to come. */
const MAY_STILL = /\bpodem?\b(?: ainda)? (?:reprov|repet|pass)/u;
/** Who passed, who failed and who took the final recovery: in some classes, or how many in each. */
function endedIn(asked: string, at: At): Question | null {
  const many = manyIn(asked, at);
  if (!many || many.isOfStudent) return null;
  const { said, text } = many;
  const isEach = text.take(EACH) !== null;
  const places = placesIn(text, at);
  if (!places) return null;
  const top = topIn(text);
  const isToTake = text.has(END.toTake);
  // The final recovery is of no trimester, whatever was asked before.
  const usual = text.has(RECOVERY) ? '' : sameWhen(said, at);
  const where = endingIn(text, isEach);
  const when = whenIn(text, at.shown, usual);
  const isLate = isEnding() && MAY_STILL.test(plainV1(said));
  if (!where || isLate || !text.knows(AROUND, OF_THE_END)) return null;
  if (!isTold(where, when, { isEach, isToTake })) return null;
  const asks = { classes: samePlaces(said, places, at), top, isEach };
  if (!isEnding() && !when && text.has(ALREADY)) return enoughAsked(where[0]!, asks);
  return endingAsked(where, periodOf(said, when, where[0], at.shown), asks);
}
/** What is asked of them, with every word it is said in. Whoever missed an assessment did not do it. */
function measureIn(text: Pieces, part: string, ends: typeof OF_STUDENTS): OfStudents | undefined {
  const missed = [MISSED, ...(IS_TEST.test(plainV1(part)) ? [LOST_IT] : [])];
  const all = [
    ...OF_STUDENTS,
    ...ends,
    ...(part ? missed.map((words) => [words, UNDONE] as const) : []),
  ];
  const asked = countedIn(text) ?? all.find(([words]) => text.has(words))?.[1];
  // "Quem foi mal na prova e está abaixo da média" is of two things.
  const isSaidTwice = all.some(([words, same]) => same === asked && text.many(words) > 1);
  if (part && isSaidTwice) return undefined;
  // Said in another way it is still the same.
  for (const [words, same] of all) if (same === asked) text.take(words);
  // "Quem tá abaixo, quem não passou": so far, it is one question.
  if ((asked === BELOW || asked === NEARLY) && !isEnding()) text.take(END.failed);
  if (asked === ABOVE) text.take(END.passed);
  return asked;
}
/** "Quem tá abaixo hoje?" is so far. Who is absent, or did nothing, today is something else. */
function takeToday(text: Pieces, of: MeasureV1['of']): void {
  if (['sum', 'missing', 'share', 'below'].includes(of)) text.take(/\bhoje\b/u);
}
/** What is asked, and of how many: "top 5" is of who has the most and, after a list, of that one. "As 3 menores" are
 * grades. */
function topIt(text: Pieces, part: string, isAfterList: boolean) {
  const isTop = !isAfterList && text.has(TOP);
  const top = topIn(text);
  const measure = measureIn(text, part, top ? ENDS : ALONE) ?? (isTop ? BEST : undefined);
  return { measure, top };
}
/** "Quem quase passou?", once the year ends, is not of its last trimester. */
const isTooLate = (measure: OfStudents, when: WhenV1) =>
  measure === NEARLY && isEnding() && !Number(when);
/** What is asked, with the assessment and the period of the question it goes on from: "e quem foi mal?". What is of no
 * assessment, as the absences, is of none. */
function measuredIn(text: Pieces, said: string, { shown, last }: At): Asked | null {
  const isOfList = last?.do === 'students' || last?.do === 'classes';
  const before = isOfList && GOES_ON.test(said) ? last : null;
  const own = text.part(shown);
  const { measure, top } = topIt(text, own, isOfList);
  const now = measure?.of === 'change' ? changedIn(text, shown) : whenIn(text, shown);
  if (!measure || now === null || isTooLate(measure, now)) return null;
  takeToday(text, measure.of);
  const when = now || (before && measure.of !== 'absences' ? before.when : '');
  const inIt = (part: string) => inPart(measure, { part, when, term: shown });
  const asked = (!own && before?.part && inIt(before.part)) || inIt(own);
  return asked && { ...asked, when, top };
}
type Asked = OfStudents & Pick<ActionV1<'students'>, 'when' | 'top'>;
/** "Quantos têm falta?" is how many have any. Of who has the most of something there is no number. */
function countedOf(asked: Asked, text: Pieces): Asked | null {
  if (asked.where.length || !text.has(/\bquantos\b/u)) return asked;
  return asked.of === 'absences' ? { ...asked, where: is('absences', 0, '>') } : null;
}
/** Of the classes that were just told, "e de faltas?", "qual a pior?"; of the students, "quem é melhor?", and of some
 * of a list, "os 2 estão abaixo?". */
function isOfLast(text: Pieces, last: At['last']): boolean {
  if (last?.do === 'classes')
    return !spokenOf(last) && (!text.has(WHOM) || text.has(/\bqual (?:(?:e|foi) )?a \w+\W*$/u));
  if (last?.do === 'student')
    return last.who.length > 1 && text.has(/\bquem (?:e|ta|esta|foi) (?:o )?(?:melhor|pior)\W*$/u);
  return (
    last?.do === 'students' && text.has(/^ *(?:e )?[oa]s \d{1,2} (?:est\w+|t[ao]o?|tirou|nao)\b/u)
  );
}
const AND_IN_TERM = /\be no tri(?:mestre)?\b/u;
function studentsIn(request: string, at: At): Question | null {
  const many = manyIn(request, at);
  if (!many || many.text.has(WHICH_TERM)) return null;
  const { said, text, isShare, isOfStudent } = many;
  if (isOfLast(text, at.last)) return null;
  const places = placesIn(text, at);
  const isOfMonth = text.take(THIS_MONTH) !== null;
  const isOfTwo = text.has(AND_IN_TERM);
  const measured = measuredIn(text, said, at);
  const asked = measured && countedOf(measured, text);
  if (!places || !asked) return null;
  const { of, where } = asked;
  const isOther =
    (isOfMonth && of !== 'absences') ||
    (isOfStudent && (where.length > 0 || of === 'absences')) ||
    // "Na prova e no trimestre" are two of them.
    (isOfTwo && asked.part !== '') ||
    // How much of something is not how much of everybody.
    (isShare && of === 'change');
  if (isOther || !text.knows(AROUND)) return null;
  // "E quem faltou mais?" goes on in the same class.
  const classes = samePlaces(said, places, at, [GOES_ON]);
  return { do: 'students', classes, ...asked, open: false };
}

/** What came of a year is one thing: who failed is none of those who passed. */
const RESULTS = new Set<MeasureV1['of']>(['passed', 'failed', 'pending', 'missed']);
/** Right after them, it is in it that they have no grade. */
const NOT_DONE = /\bsem nota\b|\bfaltam? (?:a )?nota\b|\bn[aã]o (?:fez|fizeram)\b/iu;
/** Whether a condition is said again in another way, or better. */
const takesPlaceOf = (look: Look, other: Look) =>
  (isOfEnd(look) && look.of === other.of) ||
  (RESULTS.has(look.of) && RESULTS.has(other.of)) ||
  (IN_IT.has(look.of) && other.of === 'recovery');
/** Of two periods at once, or of who both is and is not below, Claude reads it. */
function isOfBoth(now: ActionV1<'students'>, { where, when }: ActionV1<'students'>): boolean {
  const isSaidTwice = now.where.some(
    (look) => look.is === '=' && !isOfEnd(look) && where.some(({ of }) => of === look.of),
  );
  const isTooSoon = !isEnding() && now.where.some(isOfEnd);
  const isFirst = now.of === 'change' && when === '1';
  return isSaidTwice || isTooSoon || isFirst || (now.when !== '' && now.when !== when);
}
/** "Desses, quem passou?", or "e quem passou?" after who took the final recovery: of whoever answers the
 * question before, when it says who they are. */
function amongIn(said: string, at: At): AssistantActionV1 | null {
  if (at.last?.do !== 'students') return null;
  const last = inTerm(asCondition(at.last));
  const rest = said.replace(OF_THESE, ' alunos ');
  const isOfThese = rest !== said;
  const isOfIt = last.where.some(tookIt);
  // After "ninguém", it is of the class again.
  const goesOn = isOfIt && !at.isNobody && isSaid(said, [GOES_ON, ...COUNTED, NOT_DONE]);
  if (!last.where.length || !(isOfThese || goesOn)) return null;
  // The share is of everybody or, of what came of the final recovery, of whoever took it.
  if (countIn(said).isShare && last.where.some(({ of }) => of !== 'recovery')) return null;
  const inIt = isOfIt ? endedIn(`${rest} na recuperação`, at) : null;
  const now = inIt ?? (isOfThese ? (endedIn(rest, at) ?? studentsIn(rest, at)) : null);
  if (now?.do !== 'students' || isOfBoth(now, last)) return null;
  const others = last.where.filter((one) => !now.where.some((look) => takesPlaceOf(look, one)));
  return {
    ...now,
    when: last.when,
    classes: now.classes.length ? now.classes : last.classes,
    where: [...others, ...now.where],
  };
}

const AS_SAID: Partial<Record<MeasureV1['of'], readonly [same: string, other: string]>> = {
  passed: ['quem passou', 'quem reprovou'],
  failed: ['quem reprovou', 'quem passou'],
};
const NOT_THEM = /^\s*(?:[eé] )?(?:quem|os que) n[aã]o[\s.?!]*$/iu;
/** "E na recuperação?": of who passed, or did not, in it. And "e quem não?" is who did the other. */
function goesOnIn(said: string, at: At): AssistantActionV1 | null {
  const look = at.last?.do === 'students' ? at.last.where.at(-1) : undefined;
  const [same, other] = (look && AS_SAID[look.of]) ?? [];
  if (!same) return null;
  if (NOT_THEM.test(said)) return amongIn(`e ${other}`, at) ?? endedIn(`e ${other}`, at);
  return GOES_ON.test(said) ? endedIn(`e ${same} ${said}`, at) : null;
}

/** What the questions above look for. */
const LOOKED_FOR = setOf(
  `maior maiores melhor melhores menor menores pior piores mais menos alta altas baixa baixas abaixo acima vermelho
  vermelha azul ajuda faltou faltaram fez fizeram sem passaram lancar trimestre tri unidade mes ano primeiro segundo
  melhorou subiu aumentou cresceu evoluiu piorou caiu zerou quase recuperacao final aprovado aprovados aprovada
  porcentagem percentual taxa cento aprovacao reprovacao tela disciplina disciplinas materia materias total cada
  falta faltam faltando lancar lancei lancado lancadas digitar pendencias branco devendo terminei prazo limite fecha
  fechou fechar acaba acabou termina terminou abre abriu comeca comecou aberto fechado estamos dias semanas tempo
  aprovadas reprovado reprovados reprovou reprovaram passou direto desses dessas deles delas resultado
  faltoso faltosos faltando sumido sumidos dificuldade dificuldades reforco risco destaque destaques ranking perto pouco
  pontinhos entregou entregaram apresentou apresentaram devendo queda rendimento desempenho resumo situacao compara
  terceiro ${DAYS.join(' ')} hoje amanha essa esse nessa nesse dessa desse`,
);
/** Whether a word is one of those a question is asked with. */
export const isAsking = (word: string) =>
  [AROUND, AGAIN, OF_SOMEBODY, OF_LESSONS, LOOKED_FOR].some((words) => words.has(plainV1(word)));

/** Whoever was just talked about: "quantas faltas ele tem?". */
const THEM = /(?<!\p{L})d?el[ea](?!\p{L})/giu;
/** After several classes, "deles" are they. */
const THEM_ALL = /(?<!\p{L})([dn]?)el[ea]s(?!\p{L})/giu;
/** "O Davi e o 7A", or the other way round, are two things. */
function isWithClass(said: string): boolean {
  const [before = ''] = said.split('{', 1);
  return (
    /\}\s*(?:e|ou) (?:[dn]?[ao] )?\s\s/iu.test(said) ||
    /\s{3}(?:e|ou)(?: [dn]?[ao])?$/iu.test(before.trimEnd())
  );
}
const WITH_THEM = /(?<!\p{L})(?:el[ea] e|e el[ea])(?!\p{L})/iu;
const withClasses = (said: string, { last }: At): string =>
  last?.do !== 'students' && severalOf(last) ? said.replace(THEM_ALL, '$1essas turmas') : said;
function askedIn(request: string, at: At): AssistantActionV1 | null {
  const said = withClasses(request, at);
  const who = said.match(/\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu) ?? [];
  const rest = said.replace(/\{\w+:\d+\}\|?/gu, ' ');
  const alone = rest.replace(THEM, ' ');
  // "Ele e a Camila" are two of them.
  const isTwo = who.length > 0 && (WITH_THEM.test(said) || isWithClass(said) || at.isOfSeveral);
  if (isTwo || isCalled(said, rest)) return null;
  if (who.length) return ofSomebody(alone, who, at);
  if (at.last?.do === 'student' && alone !== rest) return ofSomebody(alone, at.last.who, at);
  if (at.isOfSeveral && !at.all) return comparedIn(rest, at);
  // "Essa turma", with none in sight, nor just talked about.
  if (!at.named && !at.inSight && THIS_CLASS_SAID.test(rest) && !spokenOf(at.last))
    return whichOf(rest, at);
  const plain = plainIn(rest, at);
  if (plain) return plain;
  const rooms = roomsIn(rest, at);
  if (rooms || isOfRoomToo(rest, at)) return rooms;
  return (
    whoseIn(rest, at) ??
    shareIn(rest, at) ??
    comparedIn(rest, at) ??
    workIn(rest, at) ??
    classesIn(rest, at) ??
    moreIn(rest, at) ??
    againIn(rest, at) ??
    // "Quais deles são do 8A?"
    againIn(rest.replace(OF_THESE, ' '), at) ??
    amongIn(rest, at) ??
    endedIn(rest, at) ??
    goesOnIn(rest, at) ??
    studentsIn(rest, at) ??
    notTaught(rest)
  );
}
const labelsOf = () => [...new Set(SCHOOL.classes.map(({ label }) => label))];
/** "Quantas faltas tem nessa turma?", on a page of all of them: the page asks of which one, when that is all it has to
 * know. */
function whichOf(rest: string, at: At): AssistantActionV1 | null {
  const labels = labelsOf();
  if (!askedIn(rest.replace(THIS_CLASS_SAID, '    '), { ...at, named: labels[0]! })) return null;
  const choices = labels.map((one) => capital(rest.replace(THIS_CLASS_SAID, `no ${one}`).trim()));
  return { do: 'ask', line: 'De qual turma?', choices };
}
/** "Abre Arte", of who does not teach it: what they teach, or where, a touch away. */
function notTaught(rest: string): AssistantActionV1 | null {
  const name = notTaughtIn(rest);
  if (!name) return null;
  const own = [...new Set(SCHOOL.classes.map(({ subject }) => subjectName(subject)))];
  return {
    do: 'ask',
    line: `Você não dá aula de ${name}, só de ${together.format(own)}. Quer abrir?`,
    choices:
      own.length > 1 ? own.map((one) => `Abre ${one}`) : labelsOf().map((one) => `Abre o ${one}`),
  };
}
/** "Deixa eu ver as notas dos alunos, quais turmas eu tenho?" asks only for what comes last. */
const TO_LOOK =
  /^\s*(?:(?:(?:deixa )?eu )?ver )?as notas(?: dos(?: meus)? alunos)?,?\s+(?=(?:quem|quais|qual|quant[oa]s)\s)/iu;
const ONLY_TO_SEE = setOf(
  `deixa eu quero queria ver me mostra mostre mostrar pra para mim ai agora entao poe ponha bota bote botar coloca coloque
  colocar joga jogue desenha desenhe desenhar isso essa resposta`,
);
/** "Quero ver isso", "desenha isso", with no page in it. */
const SEE_IT =
  /(?<!\p{L})(?:(?:ver|mostr[ae]|mostrar) (?:isso|essa resposta)|desenh[ae]r?)(?!\p{L})/iu;
/** The question of a request, with every name as "{6A:4}" and without its class; null when it is none of
 * these. */
export function questionIn(request: string, at: At): AssistantActionV1 | null {
  const said = request.replace(TO_LOOK, '');
  const rest = said.replace(ON_SCREEN, ' ');
  if (rest === said && !SEE_IT.test(said)) return askedIn(said, at);
  // "Mostra na tela", alone, is what was just asked.
  const words = plainV1(rest).match(/[a-z\d]+/gu) ?? [];
  const isAlone = words.every((word) => ONLY_TO_SEE.has(word));
  const action = isAlone
    ? (at.last ?? { ...HELP, line: 'O que você quer ver?' })
    : askedIn(rest, at);
  return action && 'open' in action ? { ...action, open: true } : action;
}
