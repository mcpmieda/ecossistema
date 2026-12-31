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
/** What it takes to pass, and to get there: "chegar na média", "atingir os 60%", "passar". */
const LEAST = '(?:media|minimo|60(?: por cento)?)';
const LINKS = '(?: (?:para|pra|pro|de|da|do|na|no|nos|a|o|os|em|com|ser))*';
const PASS =
  '(?:(?:pass|cheg|ating|alcanc|bat|consegu|complet|fech|fic|peg|tir)(?:ar|er|ir|ando|endo|indo|ou|eu|iu|aram|eram|iram)|ter|aprovad[oa]s?|aprovacao)';
export const TO_PASS = `${LINKS}(?: ${PASS}${LINKS}(?: ${LEAST})?| ${LEAST})`;
const GET = '(?:ating|alcanc|bat|cheg|consegu|peg|tir|f)(?:ou|eu|iu|ez|aram|eram|iram|izeram)';
/** How long there is until a trimester closes, and the grades still to be typed, are something else. */
const NOT_WORK =
  '(?! (?:(?:para|pra|pro|o|a|os|as|eu|de|que|alguma|algumas|mais) )*(?:fim|final|acab|fech|termin|encerr|lanc|digit|coloc|bot|tri|recup|ferias|nota|prova|tempo|dia|semana|algo|algum|alguem|coisa|aula d))';
/** And so is who goes without the final recovery. */
const NOT_LAST = '(?! (?:a |de )?(?:recuperacao|final))';
const OF_GRADES =
  '(?: (?:as?|o|de|da|na|no|em) (?:minha )?(?:notas?|rendimento|desempenho|aproveitamento|media))?';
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
    'por (?:favor|gentileza)|(?:muito )?obrigad[oa]|bo[am] (?:dia|tarde|noite)|oi|ola|opa',
    '(?:na|da|em|pra|com a) (?:minha )?(?:materia|disciplina)|comigo',
    'ate (?:agora|o momento|aqui)|n(?:o|esse|este) momento|atualmente|por enquanto',
    'tem como|da (?:pra|para)(?= (?:voce|me|eu|ver|mostrar|dizer|saber) )|(?:da|de) uma olhada(?: em)?',
    'me (?:da|de|passa|passe|passar|manda|mande|mandar|informa|informe|informar|traz|traga|conta|conte|contar|lembra|lembre)',
    '(?<=(?:prova|teste|simulado|avaliacao|atividade|trabalho) )de (?:ontem|hoje|anteontem)|de tod[oa]s(?! as)',
    '(?:puxa|busca|procura|confere|confira|olha)(?: ai)?(?: (?:para|pra) mim)?|a relacao(?= d[aeo]s? )',
    'tod[oa]s? (?=(?:os|as) (?:alunos|que|nomes) |quem )',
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
    `quase(?! n[oa]s? \\d| nao )(?: (?:que|la|ali))?(?:${TO_PASS})?|por (?:muito )?pouco(?: que)?(?: nao)?(?:${TO_PASS})?`,
    `(?:por um triz|raspando|(?:na|no|pela) (?:beira|beirinha|porta|limite|trave|risca)|bat(?:eu|eram|endo) na trave)(?:${TO_PASS})?`,
    `${VERY}(?:mais )?(?:perto|pertinho|proxim[oa]s?)${TO_PASS}|cheg(?:ou|aram) ${VERY}perto(?:${TO_PASS})?(?:%? mas nao [a-z]+)?`,
    `(?:falt|precis)(?:a|am|ando|ou|aram) ${ONLY}pou(?:co|ca|cos|cas|quinho|quinhos|quissimo)(?: (?:${POINTS}|nota|coisa))?${NOT_WORK}(?:${TO_PASS})?`,
  ],
  [
    'faltosos',
    '(?:(?:mais|os|as) )*(?:faltos[oa]s?|infrequentes?|ausentes?|sumid[oa]s?|desaparecid[oa]s?)',
    '(?:sum|desaparec)(?:iu|iram|indo|eu|eram)(?: d?n?as? (?:aulas?|escola))?|(?:vive|vivem|anda|andam) faltando',
    `(?:(?<!(?<![a-z])o que )mais falt(?:ou|aram|am?)|falt(?:ou|aram|am?|ando) (?:mais|muito|demais|bastante|direto|sempre|tanto))${NOT_WORK}(?: aulas?)?`,
    '(?:(?:tem|teve|tiveram|com) )?(?:(?:mais|muitas?|tantas?|bastantes?|excesso de) (?:faltas?|ausencias?)|(?:faltas?|ausencias?) demais)',
    '(?:o )?(?:maior|alto) (?:numero|indice|quantidade) de (?:faltas?|ausencias?)',
    '(?:campeao|campea|campeoes|campeas|recordistas?|ranking) (?:de|das|em) (?:faltas?|ausencias?)',
    '(?:(?:quase|mal) )?nao (?:vem|aparecem?|comparecem?|frequentam?)(?: (?:muito|direito|mais|(?:n?as?|pra|para a) (?:aulas?|escola)|(?:faz|ha)(?: muito)? tempo))*',
    '(?:mais )?mat(?:ou|aram|am?|ando) (?:(?:mais|muita|muitas) )?aulas?',
    '(?:baixa|pouca|menor|pior) (?:frequencia|presenca)|(?:frequencia|presenca) (?:baixa|ruim)',
  ],
  [
    'faltas',
    'quantas (?:vezes|aulas)(?: +(?:[oa]|ja|que))* +(?:faltou|perdeu)|frequencia|presencas?|ausencias?',
  ],
  [
    'abaixo',
    `(?:${ARE} )+${VERY}(?:mal|ruim|ruins|frac[oa]s?|perdendo)|se sa(?:iu|iram) ${VERY}mal`,
    `nao (?:se )?(?:(?:${ARE}|sa(?:iu|iram)|mand(?:ou|aram)) )+${VERY}(?:bem|legal|(?:na|com a|acima da) media|(?:conseguindo )?acompanh(?:ar|ando)|conseguindo(?: (?:a )?(?:nota|media))?|rendendo)`,
    `nao (?:${GET}|tem|teve|tiveram|(?:ficou|ficaram|esta|ta) com)(?: (?:n?[ao]s?))? ${LEAST}|nao (?:acompanham?|rendem?)`,
    `(?:(?:com|tirou|tiraram|tem) )?(?:abaixo|menos|menor|inferior) (?:d[aeo]s?|que|do que|a) ${LEAST}|abaixo|(?:fora da|sem) media`,
    '(?:(?:com|tirou|tiraram|tem|tirando) )?(?:as? )?notas? (?:(?:muito|bem|tao) )?(?:vermelhas?|baixas?|ruim|ruins|fracas?)|(?:no|de|em) vermelho',
    '(?:(?:com|em|tem|tendo) )(?:muitas? )?dificuldades?|situacao (?:ruim|critica|dificil|complicada|preocupante)',
    '(?:com )?baix[oa] (?:rendimento|desempenho|aproveitamento)|(?:rendimento|desempenho|aproveitamento) (?:baixo|ruim|fraco)',
    `precis(?:am?|ando) (?:de )?(?:mais )?(?:uma |um )?(?:ajuda|reforco|atencao|apoio|forca|notas?|${POINTS}|melhorar|recuperar(?: (?:a )?notas?)?)`,
    'frac[oa]s?|fraquinh[oa]s?',
  ],
  [
    'vai reprovar',
    '(?:(?:esta|ta|estao|tao|com|em|tem) )*(?:correndo )?(?:o )?risco(?: de (?:reprovar|reprovacao|nao passar|repetir|perder o ano|ser reprovad[oa]))?|(?:pode|podem|periga|perigam) (?:de )?(?:reprovar|repetir)',
  ],
  [
    'na media',
    `(?:(?:${ARE} )+|se sa(?:iu|iram) |mand(?:ou|aram) )${VERY}bem(?! (?:abaixo|acima|mal|ruim|pert|longe|baix|frac|pior|melhor|proxim))`,
    `(?:(?:com|tirou|tiraram|tem) )?(?:acima d[aeo]s?|mais de|pelo menos|no minimo) ${LEAST}|60(?: por cento)? (?:ou mais|(?:para|pra) cima)`,
    `(?:(?:${GET}|com) (?:n?[ao]s? )?|n[ao]s? |(?:dentro|passou|passaram) d[ao]s? )${LEAST}(?! (?:mais|geral))|notas? azu(?:l|is)`,
  ],
  [
    'nao fez',
    'nao (?:(?:me|nos) )?(?:(?:entreg|apresent|mand|realiz|complet)(?:ou|aram)|troux(?:e|eram)|respond(?:eu|eram)|fez|fizeram)',
    `deix(?:ou|aram) de (?:fazer|entregar|apresentar|mandar)|(?:(?:ficou|ficaram) )?sem (?:fazer|entregar|apresentar)${NOT_LAST}`,
    '(?:esta|ta|estao|tao|ficou|ficaram) (?:me )?devendo|pul(?:ou|aram)',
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
    'mais subiu',
    `mais ${ROSE}${OF_GRADES}|${ROSE} mais${OF_GRADES}`,
    'maior (?:melhora|evolucao|crescimento|avanco)',
  ],
  ['subiu', `${ROSE}${OF_GRADES}|(?:${ARE} )*melhor(?:es)?${THAN_BEFORE}`],
  ['mais caiu', `mais ${FELL}${OF_GRADES}|${FELL} mais${OF_GRADES}`, 'maior (?:queda|piora)'],
  [
    'caiu',
    `${FELL}${OF_GRADES}|(?:${ARE} )*pior(?:es)?${THAN_BEFORE}|(?:tava|estava|tavam|estavam) bem e (?:agora )?${ARE} mal`,
  ],
  ['foi melhor', '(?:se sa(?:iu|iram)|foram) melhor|melhor se sa(?:iu|iram)'],
  ['foi pior', '(?:se sa(?:iu|iram)|foram) pior|pior se sa(?:iu|iram)'],
  [
    'maior nota',
    '(?:(?:tirou|tiraram|fez|fizeram|tem|com|somou|somaram) )?mais pontos?|pontu(?:ou|aram) mais|mais pontu(?:ou|aram)',
    '(?:(?:com|tirou|tiraram|tem|fechou com|fecharam com) )?(?:notas? (?:(?:muito|bem|tao) )?(?:altas?|boas?|otimas?|excelentes?)|(?:boas|otimas) notas)|notas? (?:esta|ta|estao|tao|sao|foram) mais (?:altas?|boas?)',
    '(?:(?:em )?orde(?:m|na|ne|nar) )?d[ao] maior (?:nota )?(?:para|pra|pro) (?:[ao] )?menor(?: nota)?',
    '(?:(?:em|no) )?primeir[oa]s? (?:lugar|lugares|colocad[oa]s?)|primeiros(?= d[ao] (?:turma|sala|classe)|[\\s?.!]*$)',
    'destaques?|(?:mais )?se destac(?:ou|aram|am?)|na frente|lider(?:am?|es)?|arras(?:ou|aram|ando)|brilh(?:ou|aram|ando)|voando|feras?|craques?',
  ],
  [
    'menor nota',
    '(?:(?:tirou|tiraram|fez|fizeram|tem|com|somou|somaram) )?menos pontos?|pontu(?:ou|aram) menos|menos pontu(?:ou|aram)',
    'notas? (?:(?:esta|ta|estao|tao|sao|foram) mais (?:baixas?|fracas?|ruim|ruins)|mais (?:fracas?|ruim|ruins))|(?:la )?embaixo(?: na (?:lista|classificacao))?|(?:em )?ultim[oa]s? (?:lugar|lugares|colocad[oa]s?)|em ultimo|ultimos(?= d[ao] (?:turma|sala|classe)|[\\s?.!]*$)',
    'lantern(?:as?|inhas?)|(?:(?:em )?orde(?:m|na|ne|nar) )?d[ao] menor (?:nota )?(?:para|pra|pro) (?:[ao] )?maior(?: nota)?',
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
    `[ao] (?:${ROOM} )? *(?:(?:esta|ta|vai|anda|indo) )+${VERY}(?:bem|mal)(?=[\\s?.!]*$)`,
  ],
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
    'compar(?:a|e|ar|acao|ativo)(?: (?:das|entre as|as))?(?: minhas)? (?:turmas|salas)(?: entre si)?',
  ],
  // "O ranking da turma" is of who has the most.
  ['maior nota', 'ranking|classificacao'],
  [
    'alunos',
    'pesso(?:al|as)|povo|galera|meninada|garotada|criancada|criancas?|estudantes?|(?<!(?:quantos|mais|menos) )meninos?|jovens',
  ],
  ['turmas', '(?:salas|classes)(?! d[ei])'],
  ['turma', '(?:sala|classe)(?! (?:de |\\d))|turminha'],
];
const SAID = new RegExp(
  String.raw`(?<![a-z\d])(?:${WAYS.map(([, ...ways]) => `(${ways.join('|')})`).join('|')})(?![a-z\d])`,
  'gu',
);
/** A request, in small letters and without accents, in the words that are read here. */
export const plainly = (text: string) =>
  text.replace(SAID, (...found) => WAYS[found.slice(1).findIndex((way) => way !== undefined)]![0]);
