/*
 * The many ways teachers say the same thing, each as the words the questions are read with. Nobody has to know
 * them: with a word that is in none of these the request goes to Claude, and what goes there over and over is
 * written here. A way is only here when it can be nothing else.
 */
const any = (...ways: string[]) => `(?:${ways.join('|')})`;
const ARE = '(?:esta|ta|estao|tao|vai|vao|anda|andam|foi|foram|ficou|ficaram|indo)';
const VERY = '(?:(?:muito|bem|tao|super|meio) )?';
const ONLY = '(?:(?:so|apenas|somente|muito|bem|uns|umas|um|uma|de) )*';
const TERM = '(?:tri(?:mestre)?|unidade)';
const BEFORE = '(?:passado|passada|anterior)';
const POINTS = '(?:pontos?|pontinhos?)';
const LITTLE = `pou(?:co|ca|cos|cas|quinho|quinhos|quissimo)(?: (?:${POINTS}|nota|coisa))?`;
/** What it takes to pass, and to get there: "chegar na média", "atingir os 60%", "passar". */
const LEAST = '(?:media|minimo|60(?: por cento)?)';
/** "Tirou 60", alone, is a grade. */
const PASSING = '(?:media|minimo|60(?: por cento|(?=%)))';
const LINKS = '(?: (?:para|pra|pro|de|da|do|na|no|nos|a|o|os|em|com|ser))*';
const PASS =
  '(?:(?:pass|cheg|ating|alcanc|bat|consegu|complet|fech|fic|peg|tir)(?:ar|er|ir|ando|endo|indo|ou|eu|iu|aram|eram|iram)|ter|aprovad[oa]s?|aprovacao)';
export const TO_PASS = `${LINKS}(?: ${PASS}${LINKS}(?: ${LEAST})?| ${LEAST})`;
/** Above the average of the class is something else. */
const NOT_OF_CLASS = '(?! da (?:minha )?(?:turma|sala|classe))';
const GET = '(?:ating|alcanc|bat|cheg|consegu|peg|tir|f)(?:ou|eu|iu|ez|aram|eram|iram|izeram)';
/** How long there is until a trimester closes, and the grades still to be typed, are something else. */
const NOT_WORK =
  '(?! (?:(?:para|pra|pro|o|a|os|as|eu|de|que|alguma|algumas|mais) )*(?:fim|final|acab|fech(?!ar a media)|termin|encerr|lanc|digit|coloc|bot|tri|recup|ferias|nota|prova|tempo|dia|semana|algo|algum|alguem|coisa|aula d))';
/** And so is who goes without the final recovery. */
const NOT_LAST = '(?! (?:a |de )?(?:recuperacao|final))';
/** "Falta demais às aulas", "não vem pra escola". */
const AT_SCHOOL = '(?: (?:(?:n|d)?as?|em|pra|para a) (?:minhas? )?(?:aulas?|escola)| aulas?)?';
const OF_GRADES =
  '(?: (?:as?|o|de|da|n?d?as|na|no|em) (?:minha )?(?:notas?|rendimento|desempenho|aproveitamento|media))?';
const THAN_BEFORE = `(?: agora| hoje)? (?:do )?que (?:antes|(?:n?o |era n?o )?${TERM} ${BEFORE})`;
const ROSE = any(
  '(?:melhor|aument|avanc)(?:ou|aram|ando)',
  '(?:sub|evolu|progred)(?:iu|iram|indo)',
  'cresc(?:eu|eram|endo)',
  'em alta|se recuper(?:ou|aram)',
  '(?:teve|tiveram|deu|deram) (?:um |uma )?(?:melhora|melhorada|evolucao|crescimento|avanco|salto|guinada)',
);
const FELL = any(
  '(?:pior|baix|despenc|desand|relax)(?:ou|aram|ando)',
  '(?:ca|regred|diminu|deca)(?:iu|iram|indo)',
  'desc(?:eu|eram|endo)|em queda',
  '(?:teve|tiveram|deu|deram) (?:um |uma )?(?:queda|piora|piorada|caida|relaxada)',
);
const ROOM = '(?:turma|sala|classe)';
/** "O desempenho da turma", and not "o melhor desempenho da turma". */
const WHOLE =
  '(?<!(?:maior|melhor|menor|pior|baixo|de|em) )(?:panorama|balanco|situacao|visao|relatorio|resuminho|resumao|desempenho|rendimento)(?: geral)?';

/** What is read and, after it, the other ways it is said. Of two that begin at the same word, it is the one
 * that comes first. */
const WAYS: readonly (readonly [read: string, ...said: string[]])[] = [
  // Good manners, and what is of every request.
  [
    '',
    'por (?:favor|gentileza)|(?:muito )?obrigad[oa]|bo[am] (?:dia|tarde|noite)|oi|ola|opa|robo(?:zinho)?',
    '(?:na|da|em|pra|com a) (?:minha )?(?:materia|disciplina)|comigo',
    'ate (?:agora|o momento|aqui)|n(?:o|esse|este) momento|atualmente|por enquanto',
    '(?:(?:voce )?(?:pode|poderia|consegue|tem como) )?(?:me )?(?:verificar|verifique|verifica|conferir|checar|checa)(?: (?:para|pra) mim)?(?: se)?|tem como|da (?:pra|para)(?= (?:voce|me|eu|ver|mostrar|dizer|saber) )|(?:da|de) uma olhada(?: em)?',
    'me (?:da|dar|de|passa|passe|passar|manda|mande|mandar|informa|informe|informar|traz|traga|conta|conte|contar|lembra|lembre)',
    '(?<=(?:prova|teste|simulado|avaliacao|atividade|trabalho) )de (?:ontem|hoje|anteontem)|de tod[oa]s(?! as)|ou (?:ta |esta |ainda )*falt(?:a|ando) (?:alguma|alguma coisa|algo)',
    '(?:puxa|busca|procura|confere|confira|olha)(?: ai)?(?: (?:para|pra) mim)?|a relacao(?= d[aeo]s? )',
    'tod[oa]s?(?= (?:os que|os nomes|quem|os alunos que) )',
  ],
  // From the trimester before to this one is what changed, when nothing else is said.
  [
    '',
    `(?:em relacao|comparad[oa]s?|comparando) (?:ao?|com o) (?:(?:ultimo )?${TERM} )?(?:${BEFORE}|ultimo ${TERM})`,
    `(?:desde o|do) ${TERM} ${BEFORE} (?:para|pra|pro)(?: o)? (?:ca|esse|este|atual|agora)(?: ${TERM})?`,
    `de um ${TERM} (?:para|pra|pro)(?: o)? outro|compar(?:a|e|ando) os (?:trimestres|tris)(?: e)?`,
  ],
  [
    'quase',
    String.raw`quase(?! n[oa]s? \d| nao )(?: (?:que|la|ali))?(?:${TO_PASS})?|nao (?:pass(?:ou|aram)|fo(?:i|ram)) por ${LITTLE}`,
    `(?:fic(?:ou|aram) )?por (?:muito )?${LITTLE}(?: que)?(?: nao)?(?:${TO_PASS})?`,
    `(?:por um triz|raspando|beirando|(?:na|no|pela) (?:beira|beirinha|porta|limite|trave|risca)|bat(?:eu|eram|endo) na trave)(?:${TO_PASS})?`,
    `${VERY}(?:mais )?(?:perto|pertinho|proxim[oa]s?)${TO_PASS}|pertinho|cheg(?:ou|aram) ${VERY}perto(?:${TO_PASS})?(?:%? mas nao [a-z]+)?`,
    `(?:falt|precis)(?:a|am|ando|ou|aram) ${ONLY}${LITTLE}(?: (?:para|pra) quem(?: pass(?:ar|a))?|${NOT_WORK}(?:${TO_PASS})?)`,
  ],
  [
    'faltosos',
    '(?:(?:mais|os|as) )*(?:faltos[oa]s?|infrequentes?|ausentes?|sumid[oa]s?|desaparecid[oa]s?)',
    `(?:sum|desaparec)(?:iu|iram|indo|eu|eram)${AT_SCHOOL}|(?:vive|vivem|anda|andam) faltando${AT_SCHOOL}`,
    String.raw`(?:mais falt(?:ou|aram)|(?<!(?<![a-z])o que )mais (?:faltam?|(?:esta|estao|ta|tao) faltando)|(?:tem )?falt(?:ou|aram|am?|ando|ado) (?:mais(?! de \d)|muito|demais|bastante|direto|sempre|tanto))${NOT_WORK}${AT_SCHOOL}`,
    `nao (?:esta|ta|estao|tao) (?:vindo|aparecendo|frequentando)${AT_SCHOOL}`,
    '(?:tem|teve|tiveram|com) (?:mais|muita|bastante|tanta) (?:falta|ausencia)s?|(?:(?:tem|teve|tiveram|com) )?(?:(?:mais|muitas|tantas|bastantes?|excesso de) (?:falta|ausencia)s|(?:falta|ausencia)s? demais)',
    '(?:com )?(?:o )?(?:maior|alto) (?:numero|indice|quantidade) de (?:faltas?|ausencias?)',
    '(?:campeao|campea|campeoes|campeas|recordistas?|ranking) (?:de|das|em) (?:faltas?|ausencias?)',
    '(?:(?:quase|mal) )?nao (?:vem|aparecem?|comparecem?|frequentam?)(?: (?:muito|direito|mais|(?:n?as?|pra|para a) (?:aulas?|escola)|(?:faz|ha)(?: muito)? tempo))*',
    '(?:mais )?mat(?:ou|aram|am?|ando) (?:(?:mais|muita|muitas) )?aulas?',
    '(?:baixa|pouca|menor|pior) (?:frequencia|presenca)|(?:frequencia|presenca) (?:baixa|ruim)',
  ],
  [
    'nunca faltou',
    '(?:nunca|nao) falt(?:ou|aram|am?)(?: nunca)?(?! (?:n?[ao]s?|a) )|(?:(?:com|tem) )?nenhuma falta|sem (?:nenhuma )?faltas?',
  ],
  [
    'faltas',
    '(?<=(?:tem|teve|tiveram|com) )falta(?! d)|quant[oa]s (?:vezes|aulas|dias)(?: +(?:[oa]|ja|que))* +(?:faltou|perdeu)|faltou quantas vezes|frequencia|presencas?|ausencias?',
  ],
  [
    'abaixo',
    `(?:${ARE} )+${VERY}(?:mal|ruim|ruins|frac[oa]s?|perdendo|ficando (?:para|pra) tras)(?: (?:de|em|nas?) notas?)?|se sa(?:iu|iram) ${VERY}mal`,
    `nao (?:se )?(?:(?:${ARE}|sa(?:iu|iram)|mand(?:ou|aram)) )+${VERY}(?:bem|legal|(?:na|com a|acima da) media|(?:conseguindo )?acompanh(?:ar|ando)|(?:conseguindo|alcancando|atingindo|batendo)(?: (?:os? |a )?(?:nota|${LEAST}))?|rendendo)`,
    `nao (?:${GET}|tem|teve|tiveram|(?:ficou|ficaram|esta|ta) com)(?: (?:n?[ao]s?))? ${LEAST}|nao (?:acompanham?|rendem?)`,
    `(?:(?:com|tirou|tiraram|tem) )?(?:abaixo|menos|menor|inferior) (?:d[aeo]s?|que|do que|a) ${LEAST}${NOT_OF_CLASS}|abaixo|(?:fora da|sem) media`,
    '(?:(?:com|tirou|tiraram|tem|tirando) )?(?:as? )?notas? (?:(?:muito|bem|tao) )?(?:vermelhas?|baixas?|ruim|ruins|fracas?)',
    '(?:(?:com|em|tem|tendo) )(?:muitas? )?dificuldades?|situacao (?:ruim|critica|dificil|complicada|preocupante)',
    '(?:com )?baix[oa] (?:rendimento|desempenho|aproveitamento)|(?:rendimento|desempenho|aproveitamento) (?:baixo|ruim|fraco)',
    `precis(?:am?|ando) (?:de )?(?:mais )?(?:uma |um )?(?:ajuda|reforco|atencao|apoio|forca|notas?|${POINTS}|melhorar|recuperar(?: (?:a )?notas?)?)`,
    'nao tem nota (?:para|pra) passar|(?:esta|ta|estao|tao) devendo (?:pontos?|notas?)|(?:(?:no|de|em|os?) )?vermelh[oa]s?',
    `(?:com )?(?:a )?notas? mais baixas? (?:do )?que ${LEAST}`,
    '(?:mais )?(?:frac[oa]s?|fraquinh[oa]s?)|perd(?:eu|eram)(?: a media|(?= n[ao]s? ))',
  ],
  [
    'vai ficar de recuperacao',
    'va(?:i|o) (?:precisar (?:de|fazer)|pegar|fazer) (?:a )?recuperacao',
  ],
  [
    'vai reprovar',
    '(?:(?:esta|ta|estao|tao|com|em|tem) )*(?:correndo )?(?:o )?risco(?: de (?:reprovar|reprovacao|nao passar|repetir|perder o ano|ser reprovad[oa]))?|(?:pode|podem|periga|perigam) (?:de )?(?:reprovar|repetir)|va(?:i|o) (?:perder o|repetir(?: de| o)?) ano',
  ],
  [
    'na media',
    `(?:(?:${ARE} )+|se sa(?:iu|iram) |mand(?:ou|aram) )${VERY}bem(?! (?:abaixo|acima|mal|ruim|pert|longe|baix|frac|pior|melhor|proxim))`,
    `(?:(?:com|tirou|tiraram|tem) )?(?:acima d[aeo]s?|mais de|pelo menos|no minimo) ${LEAST}${NOT_OF_CLASS}|60(?: por cento)? (?:ou mais|(?:para|pra) cima)`,
    `(?:(?:${GET}|com|consegu(?:iu|iram) (?:ating|alcanc|bat|cheg|tir|fic)(?:ir|ar|er)) (?:n?[ao]s? )?|n[ao]s? |(?:dentro|passou|passaram) d[ao]s? )${PASSING}(?! (?:mais|geral))${NOT_OF_CLASS}|notas? azu(?:l|is)`,
  ],
  [
    'nao fez',
    'nao (?:(?:me|nos) )?(?:(?:entreg|apresent|mand|realiz|complet)(?:ou|aram)|troux(?:e|eram)|respond(?:eu|eram)|fez|fizeram)',
    `deix(?:ou|aram) de (?:fazer|entregar|apresentar|mandar)|(?:(?:ficou|ficaram) )?sem (?:fazer|entregar|apresentar)${NOT_LAST}`,
    '(?:esta|ta|estao|tao|ficou|ficaram) (?:me )?devendo|pul(?:ou|aram)|(?:com )?nf|nao particip(?:ou|aram)(?: d[aeo])?|(?:precisam? )?(?:(?:de|fazer|da) )*(?:segunda|2[aª]?) chamada(?: d[aeo])?',
    `falt(?:a|am) (?:quem )?(?:entregar|fazer|apresentar|trazer)${NOT_LAST}`,
    // Whoever did not is what is asked: "todos fizeram a prova?".
    '(?:tod[oa]s?(?: os)?(?: alunos)?|todo mundo)(?: d?n?[oa])? *(?:ja )?(?:me )?(?:fez|fizeram|entreg(?:ou|aram)|apresent(?:ou|aram))',
  ],
  [
    'sem nota',
    'nao (?:tem|teve|tiveram|recebeu|receberam) (?:(?:a|as|nenhuma) )?notas?(?: lancadas?)?',
    'sem (?:(?:a|as|nenhuma) )?(?:notas?|pontuacao)(?: lancadas?)?|com (?:as? )?notas? (?:em branco|faltando|pendentes?)',
  ],
  [
    'notas em branco',
    '(?:campos?|espacos?|lacunas?|celulas?|quadrinhos?) (?:em branco|vazi[oa]s?)',
  ],
  ['em branco', 'vazi[oa]s?'],
  ['pendencias', 'pendencias? (?:de|das?) notas?'],
  [
    'alguma nota',
    'alguma (?:avaliacao|atividade|prova)(?= (?:em branco|sem nota|pendente|faltando))',
  ],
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
    '(?:(?:tirou|tiraram|fez|fizeram|tem|com|somou|somaram) )?mais pontos?|pontu(?:ou|aram) mais|mais pontu(?:ou|aram)',
    '(?:(?:com|tirou|tiraram|tem|fechou com|fecharam com) )?(?:notas? (?:(?:muito|bem|tao) )?(?:altas?|boas?|otimas?|excelentes?)|(?:boas|otimas) notas)|notas? (?:esta|ta|estao|tao|sao|foram) mais (?:altas?|boas?)',
    '(?:as )?(?:notas )?(?:(?:em )?orde(?:m|na|ne|nar) )?d[ao] maior (?:nota )?(?:para|pra|pro) (?:[ao] )?menor(?: nota)?',
    String.raw`(?:(?:em|no) )?primeir[oa]s? (?:lugar|lugares|colocad[oa]s?)|primeiros(?= d[ao] (?:turma|sala|classe)|[\s?.!]*$)`,
    'destaques?|(?:mais )?se destac(?:ou|aram|am?)|na frente|em primeir[oa](?! (?:tri|unidade|aula|dia))|lider(?:am?|es|ando)?|(?:tirou|tiraram) mais(?! (?:de|que|do) )|arras(?:ou|aram|ando)|arrebent(?:ou|aram|ando)|brilh(?:ou|aram|ando)|voando|feras?|craques?',
  ],
  [
    'menor nota',
    '(?:(?:tirou|tiraram|fez|fizeram|tem|com|somou|somaram) )?menos pontos?|pontu(?:ou|aram) menos|menos pontu(?:ou|aram)',
    String.raw`notas? (?:(?:esta|ta|estao|tao|sao|foram) mais (?:baixas?|fracas?|ruim|ruins)|mais (?:fracas?|ruim|ruins))|(?:la )?embaixo(?: na (?:lista|classificacao))?|(?:em )?ultim[oa]s? (?:lugar|lugares|colocad[oa]s?)|em ultimo|(?:tirou|tiraram) menos(?! (?:de|que|do) )|ultimos(?= d[ao] (?:turma|sala|classe)|[\s?.!]*$)`,
    'lantern(?:as?|inhas?)|(?:as )?(?:notas )?(?:(?:em )?orde(?:m|na|ne|nar) )?d[ao] menor (?:nota )?(?:para|pra|pro) (?:[ao] )?maior(?: nota)?',
  ],
  // The classes.
  [
    'qual turma',
    '(?:qual|quais)(?: (?:e|foi))? (?:das|dentre as|entre as) (?:minhas )?(?:turmas|salas|classes)',
    '(?:das|dentre as|entre as) (?:minhas )?(?:turmas|salas|classes) qual',
    'onde(?: e que)?(?= (?:tem|ha) mais | (?:os? )?(?:pessoal|povo|alunos|galera) (?:mais )?falt)',
  ],
  ['qual turma tem faltosos', '(?:a )?turma campea (?:de|em) faltas?(?: qual e)?'],
  [
    'como ta a turma',
    `(?:(?:a|essa|minha) )?${ROOM} (?:como (?:esta|ta|vai|anda)|(?:esta|ta|vai|anda) como)`,
    `como (?:e )?(?:que )?(?:(?:(?:a|essa|minha) )?${ROOM}|o(?= {2})) *(?:(?:esta|ta|vai|anda|foi|ficou|indo|se saiu) ?)+(?![a-z])`,
    String.raw`(?:(?:[ao]|essa|esta|minha) )?(?:${ROOM} )? *(?:(?:esta|ta|vai|anda|foi|indo) )+${VERY}(?:bem|mal)(?: ou (?:(?:foi|ta|esta|vai) )?(?:bem|mal))?(?=[\s?.!]*$| n[ao] )`,
  ],
  ['como', 'como e que'],
  ['resumo da turma', `(?:me )?(?:fal[ae]|cont[ae]) (?:da|sobre a) ${ROOM}`],
  ['resumo do', '(?:me )?(?:fal[ae]|cont[ae]) (?:d[ao]|sobre [ao])(?= {2})'],
  ['resumo da', `${WHOLE} da`],
  ['resumo do', `${WHOLE} do`],
  [
    'pior turma',
    `(?:(?:qual|que) )?${ROOM} (?:que )?(?:eu )?(?:mais )?(?:precis[ao]|merece)(?: (?:de|dar|ter))?(?: mais)? (?:ajuda|atencao|reforco|cuidado)`,
  ],
  [
    'melhor turma',
    'ranking (?:das|de) (?:minhas )?(?:turmas|salas)|(?:minhas )?(?:turmas|salas) da melhor (?:para|pra) (?:a )?pior',
  ],
  [
    'como estao as minhas turmas',
    'medias? (?:d[ae]|das|por|em|de cada) (?:tod[oa]s as )?(?:minhas )?(?:turmas|salas)|medias? (?:por|de cada|da cada) (?:turma|sala)',
    'compar(?:a|e|ar|acao|ativo)(?: (?:das|entre as|as))?(?: minhas)? (?:turmas|salas)(?: entre si)?',
  ],
  // "O ranking da turma" is of who has the most.
  ['maior nota', '(?:ranking|classificacao)(?: d[ae]s? notas?)?'],
  [
    'alunos',
    'pesso(?:al|as)|povo|galera|meninada|garotada|criancada|criancas?|estudantes?|(?<!(?:quantos|mais|menos) )meninos|jovens',
  ],
  ['turmas', '(?:salas|classes)(?! d[ei])'],
  ['turma', String.raw`(?:sala|classe)(?! (?:de |\d))|turminha`],
];
const EACH = WAYS.map(([, ...ways]) => `(${ways.join('|')})`).join('|');
const SAID = new RegExp(String.raw`(?<![a-z\d])(?:${EACH})(?![a-z\d])`, 'gu');
/** A request, in small letters and without accents, in the words that are read here. */
export const plainly = (text: string) =>
  text.replace(SAID, (...found) => WAYS[found.slice(1).findIndex((way) => way !== undefined)]![0]);
