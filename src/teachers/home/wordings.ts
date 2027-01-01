/*
 * The many ways teachers say the same thing, each as the words the questions are read with. Nobody has to know
 * them: with a word that is in none of these the request goes to Claude, and what goes there over and over is
 * written here. A way is only here when it can be nothing else.
 *
 * What is said with a verb is read with one, "esta abaixo", so that somebody has to be asked about: "foi mal",
 * alone, is said to the robot.
 */
/** Some words, each of them whole. */
export const asWords = (some: string) => new RegExp(String.raw`\b(?:${some})\b`, 'u');
/** Those words, one by one. */
export const setOf = (words: string) => new Set(words.split(/\s+/u));
/** With nothing before them. */
export const asStart = (some: string) => new RegExp(String.raw`^ *(?:${some})\b`, 'u');

const any = (...ways: string[]) => `(?:${ways.join('|')})`;
const BE = '(?:esta|ta|estao|tao)';
const ARE = '(?:esta|ta|estao|tao|vai|vao|anda|andam|foi|foram|ficou|ficaram|indo)';
const VERY = '(?:(?:muito|bem|tao|super|meio) )?';
const ONLY = '(?:(?:so|apenas|somente|muito|bem|uns|umas|um|uma|de) )*';
const TERM = '(?:tri(?:mestre)?|unidade)';
const BEFORE = '(?:passado|passada|anterior)';
const POINTS = '(?:pontos?|pontinhos?)';
const LITTLE = 'pou(?:co|ca|cos|cas|quinho|quinhos|quissimo)';
/** Above the average of the class is something else. */
const NOT_OF_CLASS = '(?! da (?:minha )?(?:turma|sala|classe))';
/** What it takes to pass, and to get there: "chegar na média", "atingir os 60%", "passar". */
const LEAST = `(?:media|minimo|60(?: por cento)?)${NOT_OF_CLASS}`;
/** "Tirou 60", alone, is a grade. */
const PASSING = `(?:media|60(?: por cento|(?=%)))(?! (?:mais|geral))${NOT_OF_CLASS}`;
const LINKS = '(?: (?:para|pra|pro|de|da|do|na|no|nos|a|o|os|em|com|ser))*';
const REACH =
  '(?:cheg|ating|alcanc|bat|consegu|complet|fech|fic|peg|tir|t)(?:ar|er|ir|ando|endo|indo|ou|eu|iu|aram|eram|iram)';
const PASS = '(?:pass(?:ar|ando|ou|aram|a|am)|aprovad[oa]s?|aprovacao)';
export const TO_PASS = `${LINKS}(?: ${PASS}| ${REACH}${LINKS} ${LEAST}| ${LEAST})`;
const GET = '(?:ating|alcanc|bat|cheg|consegu|peg|tir|f)(?:ou|eu|iu|ez|aram|eram|iram|izeram)';
/** How long there is until a trimester closes, the grades still to be typed and who is still to come are
 * something else. */
const NOT_WORK =
  '(?! (?:(?:para|pra|pro|o|a|os|as|eu|de|mais) )*(?:fim|final|acab|fech(?!ar a media)|termin|encerr|lanc|digit|coloc|bot|tri|recup|ferias|nota|prova|tempo|dia|semana|alg|coisa|aula d|ainda|que|quem|qual|quais|quant|gente|pessoa|alun|menin|materia|um|uma))';
/** And so is who goes without the final recovery. */
const NOT_LAST = '(?! (?:a |de )?(?:recuperacao|final))';
/** "Falta demais às aulas", "não vem pra escola". */
const AT_SCHOOL = '(?: (?:(?:n|d)?as?|em|pra|para a) (?:minhas? )?(?:aulas?|escola)| aulas?)?';
const OF_GRADES =
  '(?: (?:as?|o|de|da|n?d?as|na|no|em) (?:minha )?(?:notas?|rendimento|desempenho|aproveitamento|media))?';
/** What it was in the trimester before: "que no trimestre passado", "em relação ao anterior". */
const SINCE = any(
  `(?:em relacao|comparad[oa]s?|comparando) (?:ao?|com o) (?:(?:ultimo )?${TERM} )?(?:${BEFORE}|ultimo ${TERM})`,
  `(?:desde o|do) ${TERM} ${BEFORE} (?:para|pra|pro)(?: o)? (?:ca|esse|este|atual|agora)(?: ${TERM})?`,
  `de um ${TERM} (?:para|pra|pro)(?: o)? outro`,
);
const THAN_BEFORE = `(?: agora| hoje)? (?:(?:do )?que (?:antes|(?:n?o |era n?o )?${TERM} ${BEFORE})|${SINCE})`;
/** Up the stairs, or to another class, is nothing of grades. */
const NOT_THERE = String.raw`(?! (?:para|pra|pro|de (?:sala|turma|ano))\b)`;
const ROSE = any(
  '(?:melhor|aument|avanc)(?:ou|aram|ando)',
  `(?:sub|evolu|progred)(?:iu|iram|indo)${NOT_THERE}`,
  'cresc(?:eu|eram|endo)|em alta',
  '(?:teve|tiveram|deu|deram) (?:um |uma )?(?:melhora|melhorada|evolucao|crescimento|avanco|salto|guinada)',
);
const FELL = any(
  '(?:pior|baix|despenc|desand|relax)(?:ou|aram|ando)',
  `(?:ca|regred|diminu|deca)(?:iu|iram|indo)${NOT_THERE}`,
  `desc(?:eu|eram|endo)${NOT_THERE}|em queda`,
  '(?:teve|tiveram|deu|deram) (?:um |uma )?(?:queda|piora|piorada|caida|relaxada)',
);
const ROOM = '(?:turma|sala|classe)';
/** "O desempenho da turma", and not "o melhor desempenho da turma". */
const WHOLE =
  '(?<!(?:maior|melhor|menor|pior|baixo|de|em) )(?:panorama|balanco|situacao|visao|relatorio|resuminho|resumao|desempenho|rendimento)(?: geral)?';
/** Nothing but "e", "me diz" before it. */
const FIRST = '(?<=^ *(?:(?:e|ai|mas|entao|agora|me|diz|diga|fala|ve|se|sera que) )*)';

/** What is read and, after it, the other ways it is said. Of two that begin at the same word, it is the one
 * that comes first. */
const WAYS: readonly (readonly [read: string, ...said: string[]])[] = [
  // Good manners, and what is of every request.
  [
    '',
    'por (?:favor|gentileza)|(?:muito )?obrigad[oa]|robo(?:zinho)?',
    '(?:bo[am] (?:dia|tarde|noite)|oi|ola|opa)(?: robo(?:zinho)?)?(?: tudo (?:bem|bom))?',
    '(?:na|da|em|pra|com a) minha (?:materia|disciplina)|na (?:materia|disciplina)|comigo',
    'ate (?:agora|o momento|aqui)|n(?:o|esse|este) momento|atualmente|por enquanto',
    '(?:(?:voce )?(?:pode|poderia|consegue|tem como) )?(?:me )?(?:verificar|verifique|verifica|conferir|checar|checa)(?: (?:para|pra) mim)?(?: se)?|tem como|da (?:pra|para)(?= (?:voce|me|eu|ver|mostrar|dizer|saber) )|(?:da|de) uma olhada(?: em)?',
    'me (?:da|dar|de|passa|passe|passar|manda|mande|mandar|informa|informe|informar|traz|traga|conta|conte|contar)(?! (?:(?:muito|tanto|bastante) )?trabalho)|me lembr[ae](?= (?:o que|quem|quais|qual) )',
    '(?<=(?:prova|teste|simulado) )de (?:ontem|hoje|anteontem)|(?<=notas?(?: mais [a-z]+)? )de tod[oa]s(?! [oa]s)|ou (?:ta |esta |ainda )*falt(?:a|ando) (?:alguma|alguma coisa|algo)',
    '(?:puxa|busca|procura|confere|confira|olha)(?: ai)?(?: (?:para|pra) mim)?(?= (?:quem|quais|qual|quantos|os|as|a lista|o nome|se|como) )|a relacao(?= d(?:os|as|e) )',
    '(?:para|pra) mim|me (?:diz|diga|fala) uma coisa|(?:(?:me tira|tira|eu tenho|tenho) )?(?:so )?(?:uma|outra) (?:pergunta|duvida)|deixa eu (?:te )?perguntar(?: uma coisa)?',
    'deixa eu ver(?= (?:quem|quais|qual|quant[oa]s) )',
    'tod[oa]s?(?= (?:os que|os nomes|quem|os alunos que) )|so(?= (?:os|as|quem) )',
  ],
  // What changed is from the trimester before to this one. Nothing else is.
  ['desde antes', `${SINCE}|compar(?:a|e|ando) os (?:trimestres|tris)(?: e)?`],
  [
    'quase',
    String.raw`quase(?! n[oa]s? \d| nao )(?: (?:que|la|ali))?${TO_PASS}|por (?:muito )?${LITTLE}(?: ${POINTS})?(?: que)?(?: nao)?${TO_PASS}`,
    `(?:por um triz|raspando|beirando|(?:na|no|pela) (?:beira|beirinha|limite|trave|risca))${TO_PASS}`,
    `${VERY}(?:mais )?(?:perto|pertinho|proxim[oa]s?)${TO_PASS}|cheg(?:ou|aram) ${VERY}perto${TO_PASS}(?:%? mas nao [a-z]+)?`,
    `(?:falt|precis)(?:a|am|ando|ou|aram) ${ONLY}${LITTLE}(?: (?:${POINTS}|nota|coisa))?${NOT_WORK}${TO_PASS}`,
  ],
  // And who has the best chance of it, which is who lacks the least.
  ['quase', `(?:a )?(?:(?:mais|maior(?:es)?|boas?) )+chances?${TO_PASS}`],
  [
    'quem quase',
    `falt(?:a|am|ando) ${ONLY}${LITTLE}(?: ${POINTS})? (?:para|pra) quem(?: pass(?:ar|a))?|(?:para|pra) quem falta ${LITTLE}`,
  ],
  [
    'esta quase',
    String.raw`quase(?! n[oa]s? \d| nao )(?: (?:que|la|ali))?|(?:fic(?:ou|aram) )?por (?:muito )?${LITTLE}(?: ${POINTS})?`,
    'por um triz|raspando|beirando|(?:na|no|pela) (?:beira|beirinha|limite|trave|risca)|bat(?:eu|eram|endo) na trave|pertinho(?! d[aeo] )',
    `(?:falt(?:a|am|ando)|precis(?:a|am|ando|ou|aram)) ${ONLY}${LITTLE}(?: ${POINTS})?(?! (?:nota|coisa|para|pra))${NOT_WORK}`,
  ],
  [
    'faltosos',
    '(?:(?:mais|os|as) )*(?:faltos[oa]s?|infrequentes?|sumid[oa]s?|desaparecid[oa]s?)|mais ausentes?',
    '(?:tem|teve|tiveram|com) (?:mais|muita|bastante|tanta) (?:falta|ausencia)s?|(?:(?:tem|teve|tiveram|com) )?(?:(?:mais|muitas|tantas|bastantes?|excesso de) (?:falta|ausencia)s|(?:falta|ausencia)s? demais)',
    '(?:com )?(?:o )?(?:maior|alto) (?:numero|indice|quantidade) de (?:faltas?|ausencias?)',
    '(?:campeao|campea|campeoes|campeas|recordistas?|ranking) (?:de|das|em) (?:faltas?|ausencias?)(?! das turmas)',
    '(?:baixa|pouca|menor|pior) (?:frequencia|presenca)|(?:frequencia|presenca) (?:baixa|ruim)',
  ],
  // As the microphone writes "quem mais faltou".
  ['quem faltosos', 'o que mais faltou(?= n[ao]s? )'],
  [
    'esta faltosos',
    `(?<=(?:quem|alguem|que) (?:[a-z]+ )?)(?:sum|desaparec)(?:iu|iram|indo|eu|eram)(?! (?:d?n?[ao]s? (?:lista|tela|nome)|d?aqui))${AT_SCHOOL}|(?:vive|vivem|anda|andam) faltando${AT_SCHOOL}`,
    `(?:mais falt(?:ou|aram)|(?<!^ *(?:(?:e|o|mas) )*(?:que|qual) )mais (?:faltam?|(?:esta|estao|ta|tao) faltando))(?! (?:do )?que )${NOT_WORK}${AT_SCHOOL}`,
    String.raw`(?:tem )?falt(?:ou|aram|am?|ando|ado) (?:mais(?! de \d)|muito|demais|bastante|direto|sempre|tanto)(?! (?:para|pra|pro) (?!(?:a )?(?:aula|escola)))${NOT_WORK}${AT_SCHOOL}`,
    `(?:(?:quase|mal) )?nao (?:vem|frequentam?|(?:esta|ta|estao|tao) (?:vindo|frequentando))(?! mais)(?: (?:muito|direito))?${AT_SCHOOL}|nao (?:aparecem?|comparecem?|(?:esta|ta|estao|tao) aparecendo)(?: (?:muito|direito|(?:n?as?|pra|para a) (?:aulas?|escola)|(?:faz|ha)(?: muito)? tempo))+`,
    '(?:mais )?mat(?:ou|aram|am?|ando) (?:(?:mais|muita|muitas) )?aulas?',
  ],
  [
    'nunca faltou',
    '(?:nunca|nao) falt(?:ou|aram|am?)(?: nunca)?(?! (?:n?[ao]s?|a|muito|demais|tanto|bastante|pouco|mais|nada|nota) )(?! (?:muito|demais|tanto|bastante|pouco|mais|nada|nota)[?.!]*(?: |$))|(?:(?:com|tem) )?nenhuma falta|sem (?:nenhuma )?faltas?',
  ],
  [
    'faltas',
    '(?<=(?:tem|teve|tiveram|com) )falta(?! d)|quant[oa]s (?:vezes|aulas|dias)(?: +(?:[oa]|ja|que))* +(?:faltou|perdeu)|faltou quantas vezes|ausencias?',
  ],
  ['presenca', 'frequencia|presencas?'],
  [
    'abaixo',
    `(?:(?:com|tirou|tiraram|tem) )?(?:abaixo|menos|menor|inferior) (?:d[aeo]s?|que|do que|a) ${LEAST}|abaixo|(?:fora da|sem) media${NOT_OF_CLASS}`,
    String.raw`(?<!(?:alguma|algumas|uma|muita|muitas|quantas) )(?:(?:com|tirou|tiraram|tem|tirando) )?(?:as? )?notas? (?:(?:muito|bem|tao) )?(?:vermelhas?|baixas?|ruim|ruins|fracas?)|(?:no|em|de) vermelho|(?<=(?:mostr[ae]|ver|cade|quais|quem sao|list[ae]) )[oa]s? vermelh[oa]s?(?= *(?:[dn][ao])?[\s?.!]*$)`,
    `(?:com )?baix[oa] (?:rendimento|desempenho|aproveitamento)|(?:rendimento|desempenho|aproveitamento) (?:baixo|ruim|fraco)|(?:com )?(?:a )?notas? mais baixas? (?:do )?que ${LEAST}`,
  ],
  [
    'esta abaixo',
    `(?:${ARE} )+${VERY}(?:mal|ruim|ruins|frac[oa]s?|perdendo|vermelh[oa]s?|ficando (?:para|pra) tras)(?: (?:de|em|nas?) notas?)?|se sa(?:iu|iram) ${VERY}mal`,
    `nao (?:se )?(?:(?:${ARE}|sa(?:iu|iram)|mand(?:ou|aram)) )+${VERY}(?:bem(?! assim)|(?:na|com a|acima da) media${NOT_OF_CLASS}|(?:conseguindo )?acompanh(?:ar|ando)|(?:conseguindo|alcancando|atingindo|batendo)(?: (?:os? |a )?(?:nota|${LEAST}))?|rendendo)`,
    `nao (?:${GET}|tem|teve|tiveram|(?:ficou|ficaram|esta|ta) com)(?: (?:n?[ao]s?))? ${LEAST}|nao (?:acompanham?|rendem?)|nao tem nota (?:para|pra) passar`,
    '(?:(?:com|em|tem|tendo) )(?:(?:as? )?(?:muitas?|mais|maior(?:es)?|bastante) )?dificuldades?(?: hoje)?(?! (?:para|pra|de) )|situacao (?:ruim|critica|dificil|complicada|preocupante)',
    `precis(?:am?|ando) (?:de )?(?:mais )?(?:(?:uma |um )?(?:ajuda|reforco|atencao|apoio|forca)(?! (?:para|pra) )|notas?|${POINTS}|melhorar|recuperar(?: (?:a )?notas?)?)|${BE} devendo (?:pontos?|notas?)`,
    '(?:mais )?(?:frac[oa]s?|fraquinh[oa]s?)|perd(?:eu|eram)(?: a media|(?= n[ao]s? ))',
  ],
  [
    'vai ficar de recuperacao',
    'va(?:i|o) (?:precisar (?:de|fazer)|pegar|fazer) (?:a )?recuperacao',
  ],
  [
    'vai reprovar',
    '(?:(?:esta|ta|estao|tao|com|em|tem) )*(?:corre(?:m|ndo)? )?(?:o )?risco(?: de (?:reprovar|reprovacao|nao passar|repetir|perder o ano|ser reprovad[oa]))?|(?:pode|podem|periga|perigam) (?:de )?(?:reprovar|repetir (?:de|o) ano)|va(?:i|o) (?:perder o|repetir(?: de| o)?) ano',
  ],
  [
    'na media',
    `(?:(?:com|tirou|tiraram|tem) )?(?:acima d[aeo]s?|mais de|pelo menos) ${LEAST}|60(?: por cento)? (?:ou mais|(?:para|pra) cima)`,
    `(?:n[ao]s?|dentro d[ao]s?) ${PASSING}|notas? azu(?:l|is)`,
  ],
  [
    'esta na media',
    `(?:(?:${ARE} )+|se sa(?:iu|iram) |mand(?:ou|aram) )${VERY}bem(?! (?:abaixo|acima|mal|ruim|pert|longe|baix|frac|pior|melhor|proxim|assim))`,
    `(?:${GET}|com|passou d|passaram d|consegu(?:iu|iram) (?:ating|alcanc|bat|cheg|tir|fic)(?:ir|ar|er)) ?(?:n?[ao]s? )?${PASSING}`,
  ],
  // Whoever did not is what is asked: "todos fizeram a prova?".
  [
    'quem nao fez',
    '(?:tod[oa]s?(?: os)?(?: alunos)?|todo mundo)(?: d?n?[oa])? *(?:ja )?(?:me )?(?:fez|fizeram|entreg(?:ou|aram)|apresent(?:ou|aram))',
    `(?<=^ *)nf|falta quem (?:entregar|fazer|apresentar)${NOT_LAST}|(?:quem )?(?:precisam? )?(?:(?:de|fazer) )*(?<!(?:tem|ha|ter|e a|quando) )(?:segunda|2[aª]?) chamada(?: d[aeo])?`,
  ],
  [
    'nao fez',
    'nao (?:(?:me|nos) )?(?:(?:entreg|apresent)(?:ou|aram)|fez|fizeram)',
    `deix(?:ou|aram) de (?:fazer|entregar|apresentar|mandar)|(?:(?:ficou|ficaram) )?sem (?:fazer|entregar|apresentar)${NOT_LAST}`,
    `(?:esta|ta|estao|tao|ficou|ficaram) (?:me )?devendo|(?:com )?nf|falt(?:a|am) (?:entregar|fazer|apresentar)${NOT_LAST}|pul(?:ou|aram)(?= (?:as?|alguma) (?:atividades?|tarefas?))`,
  ],
  // Of an assessment alone: of who did not bring it nobody knows what.
  [
    'nao trouxe',
    'nao (?:(?:me|nos) )?(?:(?:mand|realiz|complet)(?:ou|aram)|troux(?:e|eram)|particip(?:ou|aram)(?: d[aeo])?)|pul(?:ou|aram)|falt(?:a|am) trazer',
  ],
  ['esta sem nota', 'nao (?:tem|teve|tiveram|recebeu|receberam) (?:as? )?notas?(?: lancadas?)?'],
  [
    'sem nota',
    'sem (?:as? )?(?:notas?|pontuacao)(?: lancadas?)?|com (?:as? )?notas? (?:em branco|faltando|pendentes?)',
  ],
  [
    'notas em branco',
    '(?:campos?|espacos?|lacunas?|celulas?|quadrinhos?) (?:em branco|vazi[oa]s?)',
  ],
  ['em branco', `(?<=(?:notas?|avaliac(?:ao|oes)|atividades?)(?: ${BE})? )vazi[oa]s?`],
  ['pendencias', 'pendencias? (?:de|das?) notas?'],
  // Any of them, and not the test.
  [
    'alguma nota',
    'alguma (?:avaliacao|atividade|prova)(?= (?:em branco|sem nota|pendente|faltando))',
  ],
  ['algo', '(?:alguma|algumas|qualquer) (?:avaliacao|avaliacoes|atividades?|provas?)'],
  ['uma analise', 'uma avaliacao'],
  [
    'mais subiu',
    `mais ${ROSE}${OF_GRADES}|${ROSE} mais${OF_GRADES}`,
    'maior (?:melhora|evolucao|crescimento|avanco)',
  ],
  [
    'subiu',
    `${ROSE}${OF_GRADES}|(?:${ARE} )*melhor(?:es)?${THAN_BEFORE}|(?:tava|estava|tavam|estavam) mal e (?:agora )?${ARE} bem`,
  ],
  ['mais caiu', `mais ${FELL}${OF_GRADES}|${FELL} mais${OF_GRADES}`, 'maior (?:queda|piora)'],
  [
    'caiu',
    `${FELL}${OF_GRADES}|(?:${ARE} )*pior(?:es)?${THAN_BEFORE}|(?:tava|estava|tavam|estavam) bem e (?:agora )?${ARE} mal`,
  ],
  ['melhores', 'mais fortes'],
  ['melhor', 'mais forte'],
  ['foi melhor', '(?:se sa(?:iu|iram)|foram) melhor|melhor se sa(?:iu|iram)'],
  ['foi pior', '(?:se sa(?:iu|iram)|foram) pior|pior se sa(?:iu|iram)'],
  [
    'maior nota',
    '(?:as )?notas (?:em ordem )?d[ao] maior (?:para|pra|pro) (?:[ao] )?menor|orde(?:m|na|ne|nar) d[ao] maior (?:nota )?(?:para|pra|pro) (?:[ao] )?menor nota',
    'os (?:feras|craques)|primeir[oa]s? (?:lugar|lugares|colocad[oa]s?) d[ao]|primeiros(?= d[ao] (?:turma|sala|classe))|destaques?',
  ],
  [
    'tirou maior nota',
    '(?:(?:tirou|tiraram|fez|fizeram|tem|com|somou|somaram) )?mais pontos?|pontu(?:ou|aram) mais|mais pontu(?:ou|aram)|(?:tirou|tiraram) mais(?! (?:de|que|do) )',
    '(?:(?:com|tirou|tiraram|tem|fechou com|fecharam com) )?(?:notas? (?:(?:muito|bem|tao) )?(?:altas?|boas?|otimas?|excelentes?)|(?:boas|otimas) notas)|notas? (?:esta|ta|estao|tao|sao|foram) mais (?:altas?|boas?)',
    'em primeir[oa](?: lugar)?(?! (?:tri|unidade|aula|dia))|(?:mais )?se destac(?:ou|aram|am?)|lider(?:a|am|ando)|arras(?:ou|aram|ando)|arrebent(?:ou|aram|ando)|brilh(?:ou|aram|ando)|voando|feras?|craques?',
  ],
  [
    'menor nota',
    'notas? (?:(?:esta|ta|estao|tao|sao|foram) mais (?:baixas?|fracas?|ruim|ruins)|mais (?:fracas?|ruim|ruins))',
    '(?:as )?notas (?:em ordem )?d[ao] menor (?:para|pra|pro) (?:[ao] )?maior|orde(?:m|na|ne|nar) d[ao] menor (?:nota )?(?:para|pra|pro) (?:[ao] )?maior nota',
    String.raw`ultim[oa]s? (?:lugar|lugares|colocad[oa]s?)|ultimos(?= d[ao] (?:turma|sala|classe)|[\s?.!]*$)|lanterninhas?`,
  ],
  [
    'tirou menor nota',
    '(?:(?:tirou|tiraram|fez|fizeram|tem|com|somou|somaram) )?menos pontos?|pontu(?:ou|aram) menos|menos pontu(?:ou|aram)|(?:tirou|tiraram) menos(?! (?:de|que|do) )',
    '(?:la )?embaixo na (?:lista|classificacao)|em ultimo(?: lugar)?',
  ],
  // The classes.
  [
    'qual turma',
    '(?:qual|quais)(?: (?:e|foi))? (?:das|dentre as|entre as) (?:minhas )?(?:turmas|salas|classes)',
    '(?:das|dentre as|entre as) (?:minhas )?(?:turmas|salas|classes) qual',
    'onde(?: e que)?(?= (?:tem|ha) mais | (?:os? )?(?:pessoal|povo|alunos|galera) (?:mais )?falt)',
  ],
  [
    'qual turma tem faltosos',
    '(?:a )?turma campea (?:de|em) faltas?(?: qual e)?|ranking de faltas das (?:minhas )?turmas',
  ],
  [
    'como ta a turma',
    `(?:(?:a|essa|minha) )?${ROOM} (?:como (?:esta|ta|vai|anda)|(?:esta|ta|vai|anda) como)`,
    `como (?:e )?(?:que )?(?:(?:a|essa|minha) )?${ROOM} (?:(?:esta|ta|vai|anda|foi|ficou|indo|se saiu) ?)+(?![a-z])`,
    String.raw`${FIRST}(?:(?:a|essa|esta|minha) )?${ROOM}(?: (?:toda|inteira))? *(?:(?:esta|ta|vai|anda|foi|indo) )+${VERY}(?:bem|mal)(?: ou (?:(?:foi|ta|esta|vai) )?(?:bem|mal))?(?=[\s?.!]*$| n[ao] )`,
  ],
  // Of whoever, or the class, was taken from its place.
  [
    'como ta o ',
    `como (?:e )?(?:que )?[oa] {2,}(?:(?:esta|ta|vai|anda|foi|ficou|indo|se saiu) ?)+(?![a-z])`,
    String.raw`${FIRST}[oa] {2,}(?:(?:esta|ta|vai|anda|foi|indo) )+${VERY}(?:bem|mal)(?: ou (?:(?:foi|ta|esta|vai) )?(?:bem|mal))?(?=[\s?.!]*$| n[ao] )`,
  ],
  ['como', 'como e que|como que(?= (?:esta|ta|estao|tao|vai|vao|foi|foram|fic(?:ou|aram)) )'],
  ['onde', 'aonde|onde e que'],
  ['qual', 'qual que(?: e)?|qual e que'],
  ['quem faltou', 'falt(?:ou|aram) quem'],
  ['precisa', 'precis(?:a|aria) (?:de )?tirar'],
  ['nota do ano', 'nota final'],
  ['passou', 'consegu(?:iu|iram) passar'],
  // "Que horas a gente sai?" is of the teacher's own lessons.
  ...[
    'saio sai',
    'entro entra',
    'chego chega',
    'comeco comeca',
    'termino termina',
    'acabo acaba',
  ].map((both): readonly [string, string] => {
    const [mine, ours] = both.split(' ');
    const we = `a gente ${ours}`;
    return [`eu ${mine}`, `(?<=que horas? (?:e )?(?:que )?)${we}|${we}(?= (?:a |de )?que horas?)`];
  }),
  ['resumo da turma', `(?:me )?(?:fal[ae]|cont[ae]) (?:da|sobre a) ${ROOM}`],
  // "Qual a fala do 8A" is its "sala", as the microphone writes it.
  ['resumo do', '(?<!qual (?:e )?a )(?:me )?(?:fal[ae]|cont[ae]) (?:d[ao]|sobre [ao])(?= {2})'],
  ['resumo da', `${WHOLE} da`],
  ['resumo do', `${WHOLE} do`],
  [
    'pior turma',
    `(?:qual|que)(?: (?:e|foi))?(?: a)?(?: minha)? ${ROOM} (?:que )?(?:eu )?(?:mais )?(?:precis[ao]|merece)(?: (?:de|dar|ter))?(?: mais)? (?:ajuda|atencao|reforco|cuidado)`,
  ],
  [
    'melhor turma',
    'ranking (?:das|de) (?:minhas )?(?:turmas|salas)|(?:minhas )?(?:turmas|salas) da melhor (?:para|pra) (?:a )?pior',
  ],
  [
    'como estao as minhas turmas',
    'medias? (?:geral )?(?:d[ae]|das|por|em|de cada) (?:tod[oa]s as )?(?:minhas )?(?:turmas|salas)|medias? (?:por|de cada|da cada) (?:turma|sala)',
    'compar(?:a|e|ar|acao|ativo)(?: (?:das|entre as|as))?(?: minhas)? (?:turmas|salas)(?: entre si)?',
  ],
  // "O ranking da turma" is of who has the most.
  ['maior nota', '(?:ranking|classificacao)(?: d[ae]s? notas?)?'],
  [
    'alunos',
    'pesso(?:al|as)|povo|galera|meninada|garotada|criancada|criancas?|estudantes?|(?<=(?:^| )(?:os|uns|aqueles) )(?<!so os )meninos(?! e )|jovens',
  ],
  ['turmas', '(?:salas|classes)(?! d[ei])'],
  ['turma', String.raw`(?:sala|classe)(?! (?:de |\d))|turminha`],
];
const EACH = WAYS.map(([, ...ways]) => `(${ways.join('|')})`).join('|');
const SAID = new RegExp(String.raw`(?<![a-z\d])(?:${EACH})(?![a-z\d])`, 'gu');
/** What says nothing goes with the space after it: more than one of them is where the class was. */
const GONE = '\0';
let [lastSaid, lastRead] = ['', ''];
/** A request, in small letters and without accents, in the words that are read here. Each question reads the same
 * one again: it is put in them once. */
export function plainly(text: string): string {
  if (text !== lastSaid) {
    lastSaid = text;
    const read = text.replace(
      SAID,
      (...found) => WAYS[found.slice(1).findIndex((way) => way !== undefined)]![0] || GONE,
    );
    lastRead = read.replaceAll(`${GONE} `, '').replaceAll(GONE, '');
  }
  return lastRead;
}
