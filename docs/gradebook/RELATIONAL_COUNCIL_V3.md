# Conselho relacional V3 — contrato #648

Execução FINAL-3 #635. A autoridade desta superfície é
`calculated-eligibility-explicit-human-decision`: o sistema calcula e explica a
elegibilidade a partir do mesmo read model relacional de Desempenho, mas nunca
transforma esse cálculo em deliberação humana. O nome continua valendo como princípio;
o campo `authority` saiu do contrato em 23/11/2026, por não ter leitor.

## Semântica vigente

- contexto único e explícito por pedido: um ano letivo, de 2000 a 9999
  (`academic-year-v2`), que já exista no Banco;
- o que o Conselho registra, um registro por aluno em `conselho_decisao`: as
  decisões 1 (aprovado pelo Conselho), 2 (reprovado pelo Conselho) e 3 (reprovado
  por falta), e o registro da recuperação em branco, 4 (não compareceu, N/C)
  (BN-DEC-052). O Conselho mostra a decisão em vigor, a mesma que o cálculo do
  Desempenho honra: a decisão registrada antes de uma nota mudar o caso do aluno
  deixa de contar, e as duas abas nunca divergem. A exceção é o reprovado por falta
  (3), que vale até o Conselho mudá-lo e mantém o aluno entre os que o Conselho
  delibera, quaisquer que sejam as notas (BN-DEC-108). O contrato traz só o código; a
  tela escreve o rótulo;
- os votos (BN-DEC-052): quantos votaram a favor e contra, em `conselho_votacao`;
  a maioria decide (1 ou 2) e o empate, ou nenhum voto, não decide;
- o desempate do diretor é da votação ao vivo
  ([CONSELHO_AO_VIVO.md](CONSELHO_AO_VIVO.md)); aqui chega só a contagem final, sem
  identidade, campo ou histórico de desempate;
- só o estado atual é guardado (BN-DEC-049, #1558): a sessão e a decisão de cada
  aluno. Uma informação nova substitui a atual; não há linha do tempo, histórico
  nem fotografia de fechamento;
- quem o Conselho delibera (`relationalCouncilVotableV3`): o aluno elegível pelo
  cálculo e o aluno com recuperação ainda não lançada (`recovery-pending`);
- quem o Conselho só vê, "para conhecimento" (`relationalCouncilInformedV3`): o
  aluno já reprovado por não comparecer à recuperação (N/C, `failed-no-show`),
  pelo regimento (`failed-repeat`), acima do limite de disciplinas
  (`above-limit`) ou com uma perdida depois do Conselho anterior
  (`previous-council`). Não é deliberado e não entra nas contagens da turma;
- a reunião de uma turma abre sem justificativa (`open`) e nenhum comando a fecha
  (BN-DEC-066); a que ficou fechada antes disso reabre com o mesmo `open`. A decisão
  pode mudar a qualquer momento com a reunião aberta;
- antes de a reunião estar aberta, e enquanto está fechada, nada pode ser
  inserido, só visualizado: `vote` e `reason` respondem `invalid-request`;
- a turma pode ser zerada a qualquer momento (`reset`, BN-DEC-061, com
  confirmação na tela): saem os votos, as decisões e os motivos de todos os
  alunos da turma e a linha da reunião, e a turma volta a `not-opened`, como se o
  Conselho nunca tivesse começado. O aluno que foi para outra turma
  ("Foi para") mantém o que o Conselho da turma nova registrou. Não há
  histórico nem desfazer;
- a escola inteira pode ser zerada (`reset-school`, BN-DEC-105), com `{ year,
  confirmation: 'ZERAR ESCOLA' }`: numa transação só, saem os votos, as decisões,
  os motivos e as reuniões de todas as turmas do ano. A frase é conferida no
  servidor. Outros anos e a marca feita à mão nos Cadastros não mudam; a que o
  ano seguinte tira destas decisões, de 2027 em diante, muda com elas. A
  resposta traz só o ano; a tela relê as turmas;
- turma sem ninguém a deliberar não tem reunião a abrir. A aba lista só as turmas
  que têm alguém para o Conselho, a deliberar ou para conhecimento;
- a elegibilidade é calculada na hora, pelas notas, sem trava no sistema: uma
  nota corrigida que chegue durante o Conselho muda a lista. O controle é
  operacional e fora do sistema (ver a seção de 23/11/2026);
- a lista de turmas traz sempre a contagem de cada turma: aprovados, reprovados
  (pelo Conselho ou por falta) e pendentes entre os alunos a deliberar, e os
  alunos para conhecimento; só fica sem ela a turma que não pôde ser lida;
- aprovado no conselho anterior (BN-DEC-070/099/100): com a chave do ano ligada, o
  aluno marcado nos Cadastros, à mão ou, de 2027 em diante, pelo que o Conselho do
  ano anterior decidiu (`gradebook.previous_council_v1`; se uma nota mudou depois
  daquele voto, só à mão), com uma disciplina perdida é REPROVADO APÓS
  RECUPERAÇÃO, mesmo com outra recuperação em branco, e fica para conhecimento
  (`previous-council`). Sem nenhuma perdida e com recuperação em branco continua
  EM RECUPERAÇÃO e vai a voto como os demais (`recovery-pending`, com
  `previousCouncil`, que escreve "Aprovado no conselho anterior" sob o selo);
- a rota exige autenticação server-side e a área `desempenho` do Centro
  (`authorizeGradebookRuntimeV1(session, ['desempenho'])`; ADMINISTRADOR tem
  todas as áreas), sempre com `Cache-Control: no-store`.

## Sessão e concorrência

Uma turma começa em `not-opened`. Os comandos de escrita são `open`, `vote`,
`reason`, `reset` e `reset-school`. `open`, com `{ year, classId }`, não leva
versão esperada, chave de idempotência nem justificativa, e o contrato estrito
recusa esses campos. Ele grava a linha de `conselho_sessao` com estado 1; abrir de
novo não grava nada e responde a reunião já aberta, portanto o comando é
idempotente e duas aberturas simultâneas terminam as duas em `ready`. A turma é
lida antes de a linha ser gravada: turma inexistente ou ilegível não ganha sessão.
Uma linha com estado 2, fechada pela versão anterior, é lida como `closed`, e
`open` a passa para 1. Ele roda em transação `READ COMMITTED`, sob o bloqueio de
quem escreve no ano, que já põe as escritas dele em fila (BN-DEC-089), esperando por
ele até 15 s e com uma nova tentativa em SQLSTATE 40001; leituras usam
`REPEATABLE READ, READ ONLY`.

Abrir invalida a prévia da exclusão do ano, sem mudança acadêmica: a versão de
dados do Portal não muda e a rota não dispara o aviso pós-commit ao Portal. Uma
decisão nova substitui a anterior: não há histórico de sessão, decisão ou votação.

`vote` e `reason` (BN-DEC-052) rodam como `open`: `READ COMMITTED`, na mesma fila
de quem escreve no ano, esperando até 15 s e com uma nova tentativa em 40001. Eles
exigem a reunião aberta e conferem o pedido antes de gravar, lendo só as notas do
aluno, com o mesmo cálculo da leitura da turma (BN-DEC-091); a resposta lê a turma.
`vote` só vale para quem é deliberado; `absence` também; `no-show`, só para o aluno
com recuperação em branco ou já marcado assim; `reason: null` limpa votos e decisão
de qualquer aluno da pauta. Votos e motivo nunca coexistem: um apaga o outro. Toda
escrita invalida a prévia da exclusão do ano e, quando o código em vigor do aluno
muda, conta como mudança acadêmica dele, para o Portal o publicar de novo. Depois de
`vote`, `reason`, `reset` ou `reset-school` gravados, a rota dispara o aviso
pós-commit, como as demais gravações acadêmicas; `open` não.

Requests, todos estritos: `classes` com `{ year }` e, opcionais, `whole` e
`recorded`; `workspace`, `open` e `reset` com `{ year, classId }`; `reset-school`
com `{ year, confirmation }`; `vote` com
`{ year, classId, studentId, approve, reject }` (0 a 99 cada) e, no resultado da
votação ao vivo, `live` com o código da sala; `reason` com
`{ year, classId, studentId, reason }` (`absence`, `no-show` ou `null`). Qualquer
outro campo (`offset`, `limit`, `tally`, justificativa, versão, chave de
idempotência) é `invalid-request`. O contrato segue `contractVersion: 3`.

Resposta de `classes`: `{ year, classes: [{ id, label, tally?, workspace?, recorded? }] }`,
sem paginação. `tally` é `{ approved, rejected, pending, forInformation }`, tirado da
própria leitura da turma (`rejected` soma os reprovados pelo Conselho e os por
falta), e falta só na turma que não pôde ser lida. `workspace` é a turma inteira,
pedida com `whole`, enquanto cabe na resposta; `recorded`, também só quando pedido,
diz se o Conselho gravou algo nela. Um ano com mais turmas que o limite (100)
responde `scope-too-large` inteiro; a lista nunca é cortada.

Resposta de `workspace`, `open`, `reset`, `vote` e `reason`:
`{ context: { year }, classGroup: { id, label, name }, session: { state }, summary, students }`,
com `session.state` `not-opened | open | closed` e
`summary: { total, decided, pending, approved, rejected, absence, forInformation }`.
`total` conta a turma inteira; `students` traz só quem está diante do Conselho
(a deliberar ou para conhecimento), não a turma toda; `forInformation` conta os
alunos para conhecimento; os demais números contam só os alunos a deliberar. O
contrato recusa a resposta cujo resumo não bate com a lista de alunos, ou que
traga um aluno fora desses dois grupos.

Aluno: `{ id, name, eligibility: { eligible, code, failedComponentCount, regiment?, aboveLimit?, previousCouncil? }, decision: { code } | null, votes: { approve, reject } | null, components }`.
`decision` é a decisão em vigor (1 a 3) de quem é deliberado, ou o registro do
Conselho (4) de quem está para conhecimento por causa dele; `votes`, os
votos gravados enquanto são eles o registro do aluno.
`eligibility.code` é um de `eligible`, `recovery-pending`, `failed-no-show`,
`failed-repeat`, `above-limit` e `previous-council`, os seis casos que chegam ao
Conselho; com o regimento e N/C no mesmo aluno vale `failed-repeat`, a ordem do
próprio cálculo. Componente:
`{ offerId, subject, terms[3], termRecoveries[3], annual, recovery, result }`:
as notas de cada trimestre, a REC de cada trimestre, o total do ano antes da
recuperação e o total depois dela. Nota: `{ valueMilli, state, level }`, com
`level` `at-or-above | below | not-classified` (alcança ou não o mínimo do ano,
em proporção ao máximo da própria nota), do mesmo cálculo do Desempenho. Limites:
150 alunos e 40 ofertas por turma.

Falhas: `invalid-request`, `not-authorized`, `not-found`, `unavailable`,
`scope-too-large` e `superseded` (resultado que a sala ao vivo já não tem, ou de
aluno com motivo registrado; BN-DEC-118). HTTP: 200, 400, 404, 409 (`superseded`),
422 (`scope-too-large`) e 503; a rota responde 401 ou 403, sem corpo, a quem não
está autenticado ou autorizado, e o cliente lê isso como `not-authorized`.

Saíram do contrato em 23/11/2026:

- `close`, `reopen`, `decision`, `vote` no formato da versão anterior (com
  `favoraveis`, `contrarios` e justificativa; um `vote` novo voltou em 03/12/2026),
  o campo `vote`, `reviewReference`,
  `session.version`, `sessionVersion`, `currentVersion`, `expectedVersion`,
  `idempotencyKey`, `timeline`, `closures`, `session.closedAt`,
  `session.snapshotCount` e `decision.version`;
- as falhas `version-conflict`, `idempotency-conflict`, `session-not-open`,
  `session-already-open`, `session-closed`, `closure-blocked`, `review-conflict`
  e `student-not-eligible`;
- campos que nenhuma tela lia: `offset`, `limit` e `nextOffset` de `classes`; o
  nome (`name`) e `sessionState` de cada turma da lista; `readAt`, `authority`, `context.minimumApprovalMilli` e
  `context.maxCouncilComponents`; `summary.eligible` e `summary.notEligible`; do
  aluno, `statusLabel`, `calculatedResult`, `eligibility.label` e, da decisão,
  `label`, `justification` e `updatedAt`; da nota, `maximumMilli`; do componente,
  o `id` e a abreviação da disciplina (`subject` passou a ser só o nome); em
  03/12/2026, o `number` do aluno (a foto ficou no lugar dele na fila e a turma por
  extenso no cartão).

## Persistência mínima

O serviço grava em `conselho_sessao` ao abrir a reunião (estado 1), em
`conselho_votacao` os votos do aluno e em `conselho_decisao` a decisão ou o motivo; um
registro novo substitui o anterior e limpar apaga as duas linhas do aluno. Depois da
`0032` o Conselho tem três tabelas: `conselho_sessao`, `conselho_votacao` e
`conselho_decisao`.

`migrations/gradebook-simplified/0003_council_session_v3.sql` acrescentou oito
tabelas e quatro sequências ao schema relacional da época; a `0023` remove cinco
dessas tabelas e as quatro sequências (ver a seção de 23/11/2026). A migration é
transacional, não remove ou converte colunas, não altera linhas acadêmicas, não
faz backfill e concede acesso somente à role backend `gradebook_app`.
`0004_council_v3_least_privilege.sql` neutraliza permissões DML herdadas dos
default privileges do proprietário e preserva somente SELECT/INSERT e os UPDATEs
necessários às duas tabelas correntes; históricos e fotografias não recebem
UPDATE/DELETE.

A aplicação exige preflight com as oito tabelas ausentes, cópia recuperável do
estado anterior e revisão do SQL exato. Depois da aplicação, validar as tabelas,
sequências, FKs, ACLs, contagens centrais e a permanência exclusiva do ano 2026.
Falha antes do `COMMIT` reverte a migration inteira. Reexecução depois de sucesso
deve falhar de forma visível; não há `IF NOT EXISTS` que mascare drift.

## Aplicação controlada em 11/09/2026

O plano Free não oferecia backup gerenciado. Antes do DDL foi criado um export
lógico local das 20 tabelas e 8 sequências existentes; os 21 conjuntos, payloads
JSON, contagens e checksum foram validados. Isso reduz risco operacional, mas não
é prova de restore institucional nem substitui o gate de recuperação #406/#596.

O preflight encontrou somente 2026, 384 alunos, 15 turmas, zero decisões e as
oito tabelas-alvo ausentes. Após `0003` e a correção de ACL `0004`, o catálogo
tem 28 tabelas, 214 colunas, 188 constraints, 58 índices, 48 FKs e 12 sequências;
funções e triggers anteriores permaneceram 4 e 3. As oito tabelas novas estavam
vazias. Contagens de aluno/turma/nota/fechamento/importação e o único registro de
2026 permaneceram iguais; nenhum outro ano foi criado.

O postflight também confirmou 18 grants de tabela esperados para
`gradebook_app`, zero ausentes ou adicionais, USAGE/SELECT sem UPDATE nas quatro
sequências novas, zero privilégios `PUBLIC` e ausência de campos de
presentes/diretor/desempate.

## Só o estado atual — 23/11/2026

Decisão do responsável na BN-DEC-049 (#1558).
`migrations/gradebook-simplified/0023_council_current_state_only_v1.sql` remove a
coluna `conselho_sessao.fechamento_atual_id` e seis tabelas:
`conselho_fechamento_item`, `conselho_fechamento`, `conselho_sessao_historico`,
`conselho_votacao_historico` e `conselho_decisao_comando` (da `0003`) e
`conselho_decisao_historico` (da baseline). Nenhuma view, função ou trigger
depende delas e nenhum outro módulo as lê. As linhas são descartadas junto, com
autorização do responsável; em 23/11/2026 uma contagem somente leitura mostrou
zero linhas em todas as tabelas do Conselho na produção.

A migration está na árvore, no plano de recuperação
(`GRADEBOOK_CURRENT_SCHEMA_PLAN_V1`) e em produção
([estado das migrations](../../migrations/gradebook-simplified/README.md)).

Catálogo depois dela, das `0024` e `0026` da main e das `0027` e `0028`, medido
em banco descartável (04/12/2026): 20 tabelas, 129 colunas, 123 constraints, 42 índices, 35 FKs, 8 sequências, 4 funções e 3 triggers. Ficam `conselho_sessao` e
`conselho_votacao` (da `0003`), além de `conselho_decisao` e
`conselho_anterior_historico` (baseline); a `0028` apaga `conselho_idempotencia`.

Exclusão do ano e de aluno, verificação PostgreSQL do CI e catálogo de
recuperação já seguem a nova lista de tabelas.

Depois da `0031` e da `0032` (BN-DEC-070), medido em banco descartável
(11/12/2026): 20 tabelas e 131 colunas no plano atual do Banco; a `0032` tira
`conselho_anterior_historico` do plano candidato.

Em 23/11/2026 (BN-DEC-049) as funções de registrar decisão, registrar contagem e listar não
elegíveis saíram da tela, do contrato e do serviço, para serem refeitas. Dos não elegíveis, só
voltaram aos cartões, no mesmo dia, os reprovados por N/C ou R/R na planilha, "para
conhecimento" (seção própria, abaixo). Decisão e votos voltaram em 03/12/2026 (seção da
votação, abaixo).

## A reunião só abre — 23/11/2026

Complemento do responsável à BN-DEC-049 (#1558, PR rascunho #1559), no mesmo dia:

- a reunião de uma turma só abre. "Fechar" e "Reabrir" não existem mais; a turma
  aparece como concluída sozinha quando todos os alunos a deliberar têm decisão,
  e a decisão pode mudar a qualquer momento, mesmo depois disso (substituído em
  04/12/2026 pela BN-DEC-053: a reunião fecha e reabre);
- antes de a reunião estar aberta, nada pode ser inserido, só visualizado;
- turma sem ninguém a deliberar não tem reunião a abrir;
- a elegibilidade continua calculada na hora, pelas notas. Se uma nota corrigida
  chegar durante o Conselho, a lista muda. Não há trava no sistema: os alunos
  serão reconferidos antes de a decisão terminar e a escola combinou não enviar
  notas ao sistema nesse período;
- sem histórico, não há como desfazer uma troca de decisão por engano: risco
  aceito pelo responsável;
- divulgação ao aluno: como a decisão vale assim que registrada, haverá
  futuramente um controle interno para mostrar o resultado no Portal a partir de
  uma data. **Não implementado**; só registrado como intenção.

Tela (como ficou em 03/12/2026): quando o próprio Conselho tem ao menos 52rem de
largura (medida da página, não da janela), a coluna da direita fica presa e do
tamanho da tela, com os botões de turma compactos no alto, os números e a reunião
numa faixa azul-clara e a fila rolando dentro dela (sem passar a rolagem para a
página), e o cartão do aluno ocupa o resto desde o topo; em telas menores, turmas,
números e fila ficam acima do cartão, com a fila em faixas que deslizam. A linha da
reunião mostra o estado (Ainda não iniciada, Aberta ou Concluída) e o botão "Abrir
reunião" só enquanto ela não está aberta. A fila tem até três grupos: "Para
conhecimento", "A deliberar" e "Decididos", nesta ordem, com o título preso no alto enquanto a lista
rola, a foto de cada aluno e a contagem de quem ainda é daquele grupo. Cada botão
de turma mostra quantos faltam decidir (ponto âmbar e número) ou um ✓ verde quando
não falta ninguém, e lê em voz alta todas as contagens; código de turma longo
ocupa duas vagas e termina em reticências. As últimas turmas lidas ficam guardadas
enquanto o Centro está aberto e aparecem de imediato ao voltar à aba.

As contagens das outras turmas são atualizadas ao entrar na aba e ao voltar a
ela (no máximo uma vez a cada 30 segundos, sem esconder a lista em tela); a turma
aberta se atualiza sozinha. Foi mantido assim porque reler todas as turmas custa
uma leitura inteira por turma: em 23/11/2026, no banco de produção com os dados
de 2025 (medição somente leitura), de 45 a 70 ms só na consulta das notas de cada
turma, fora as demais consultas e o transporte. A #1560 avaliou acelerar essa
consulta e foi encerrada sem mudança.

## Só turmas com elegíveis, em botões independentes — 23/11/2026

Novo complemento do responsável à BN-DEC-049 (#1558, PR rascunho #1559), no
mesmo dia:

- a aba lista somente as turmas que têm alguém para o Conselho. O pedido era
  "só turmas com elegíveis"; no mesmo dia entraram também as turmas com alunos
  para conhecimento (seção seguinte). Turma sem ninguém não aparece e nada a
  marca: saíram o travessão ao lado da turma e o aviso de turma sem elegíveis;
- cada turma é um botão independente (`aria-pressed` na turma aberta); saiu o
  trilho contínuo de abas;
- turma que não pôde ser lida continua listada, com o aviso "Contagem
  indisponível", para não ser tomada por turma sem ninguém;
- ano sem nenhuma turma listada mostra "Nenhuma turma com alunos para o
  Conselho"; com turmas listadas e nenhuma aberta, "Escolha uma turma para abrir
  a pauta".

Leitura: o pedido `classes` traz sempre as contagens (o campo `tally` do pedido
saiu) e é feito ao entrar na aba e ao voltar a ela, sem leitura separada das
contagens. O servidor lê o ano inteiro de uma vez, em 9 consultas (BN-DEC-113). A
turma que não pôde ser lida não derruba a lista: vem sem contagem. A
lista fica guardada enquanto o Centro está aberto. Em segundo plano só a turma
aberta é relida; se essa releitura vier sem ninguém para o Conselho (nota
corrigida), a turma sai da lista e é fechada. Falha de leitura mostra "Tentar
novamente", que relê a turma aberta ou, sem turma aberta, as turmas.

Nenhuma migration nova naquele dia; o destino das tabelas que ficaram sem uso foi
decidido em 03/12/2026 (seção da votação).

## Para conhecimento e recuperação em branco — 23/11/2026

Complementos do responsável à BN-DEC-049 (#1558, PR rascunho #1559), no mesmo
dia:

- **para conhecimento.** O aluno que a planilha já reprova por não comparecer à
  recuperação (N/C) ou pelo regimento (R/R) aparece nos cartões, num grupo "Para
  conhecimento", sem voto e fora das contagens da turma: o Conselho precisa ver
  as notas dele para confirmar a situação. A turma que só tem alunos assim
  aparece na lista, sem contagem no botão e sem "Abrir reunião";
- **recuperação em branco.** O aluno com recuperação ainda não lançada é
  deliberado: entra na fila "A deliberar" e nas contagens da turma, com a
  situação "Recuperação pendente", porque nem sempre é possível lançar na
  planilha que ele não compareceu. Só o N/C já lançado fica para conhecimento.
  O aluno que um N/C em outro componente, ou mais componentes reprovados que o
  limite, já reprova não vai a voto: a recuperação que falta não muda o ano dele
  (fica para conhecimento pelo N/C, ou como REPROVADO APÓS RECUPERAÇÃO acima do
  limite, BN-DEC-070).

No contrato, as duas regras têm nome: `relationalCouncilVotableV3` (elegível ou
`recovery-pending`) e `relationalCouncilInformedV3` (`failed-no-show`,
`failed-repeat`, `above-limit` ou `previous-council`). `summary.forInformation` e `tally.forInformation` contam os
alunos para conhecimento; `decided`, `pending`, `approved`, `rejected` e
`absence` contam só quem é deliberado. Um aluno para conhecimento fica nesse
grupo mesmo que exista uma decisão antiga gravada para ele. Os demais não
elegíveis (aprovado, em curso, situação de matrícula, definições incompletas)
não são enviados: contam só em
`summary.total`.

A regra de cálculo não mudou: R/R e N/C continuam reprovação pela planilha, e a
elegibilidade vem do mesmo read model do Desempenho.

## Cartão do aluno — 23/11/2026

Pedidos do responsável no mesmo dia (#1558), em várias iterações no preview:

- o aluno em pauta é um cartão num palco ao centro; atrás dele ficam desenhados
  cartões à esquerda, se há alunos antes na fila, e à direita, se há depois. O
  aluno é escolhido na fila à direita (as setas dos lados saíram em 03/12/2026) ou
  num ponto por aluno sob o cartão, na cor do grupo dele. Ao trocar, o cartão sai
  para um lado e o novo entra pelo outro, no sentido da fila (transição do
  navegador; sem ela, a troca é imediata);
- a ordem dos alunos é a da fila: para conhecimento, a deliberar, decididos (desde
  15/12/2026, BN-DEC-098);
- o cartão traz a foto, o nome, a turma por extenso (`classGroup.name`, "6º ANO A",
  que voltou ao contrato em 03/12/2026 no lugar do número) e a situação de fim de
  ano num selo:
  "Reprovado" até o Conselho decidir, depois a decisão ("Aprovado pelo Conselho",
  "Reprovado pelo Conselho", "Reprovado por falta"). Sob o selo vai o motivo,
  quando há: "Pelo regimento" (R/R). Desde 16/12/2026 (BN-DEC-099) o N/C é o próprio
  selo, "Reprovado por não comparecimento", também nos celulares. A recuperação em
  branco mostra "Recuperação pendente". Não aparecem "Em curso", transferência
  nem a etiqueta "Elegível";
- a tabela segue o boletim da escola: os componentes em colunas; em linhas, a
  nota e a REC de cada trimestre; ao pé, a nota final. As notas sempre têm
  decimal (18,0); N/C e R/R aparecem escritos;
- cada nota tem fundo próprio: azul quando alcança o mínimo, vermelho quando
  fica abaixo (`level`). A coluna do componente não aprovado, ou com a
  recuperação ainda por lançar (pedido de 03/12/2026), fica destacada em vermelho
  do nome até a nota final. A REC que o aluno deve e a planilha ainda não trouxe
  tem uma marca amarela, sem número;
- a nota final é o total com a recuperação só quando ela está completa; até lá,
  e quando o aluno não a fez, é o total das notas como estão.

## Revisão do código — 23/11/2026

Correções de uma revisão independente, sem mudança de regra:

- leitura: a lista de turmas é relida ao voltar à aba; a leitura interrompida
  não deixa a tela em "Carregando…"; a lista e a turma aberta têm cada uma a sua
  marca de dado antigo; o aviso de falha some quando a leitura seguinte dá certo;
  a resposta de "Abrir reunião" é ignorada se a turma aberta já é outra; ano
  ainda não definido não mostra carregamento;
- serviço: os itens acima sobre a decisão em vigor, a ordem R/R antes de N/C, a
  leitura antes da abertura e o envio só de quem está diante do Conselho;
- acessibilidade: a tabela do cartão diz "(abaixo do mínimo)", "(não aprovado)"
  e "(recuperação pendente)" a quem usa leitor de tela, a marca amarela tem nome
  ("Recuperação ainda não lançada") e os pontos sob o cartão saem da leitura e do
  teclado, porque repetem a fila.

Ficou como está, para decidir com o responsável: `summary.total` ("alunos") conta a turma inteira
da Relação, inclusive transferidos e desistentes; depois de "Abrir reunião" o
foco do teclado não é reposicionado.

## Votação — 03/12/2026

Decisões do responsável na PR #1559 (BN-DEC-052), que implementam os votos
definidos em 23/11/2026:

- embaixo do cartão, só com a reunião aberta: "Aprovar − n +" e "Reprovar − n +",
  com a quantidade de votos de cada lado. A maioria decide; o empate (ou nenhum
  voto) não decide e a tela diz "Empate". Cliques seguidos não se perdem: a tela
  mostra o número na hora e as gravações (votos, motivos e abertura) seguem uma a
  uma, na ordem dos cliques, cada uma com a turma e o aluno em que foi feita; os
  cliques seguidos na mesma contagem que ainda espera viram um só. Uma gravação
  que falha descarta o que esperava naquela turma e a tela mostra o registrado;
- no lugar dos votos, "Reprovado por falta" (3), "Reprovado por não
  comparecimento" (4) e "Reprovado pelo regimento" (5). Os dois últimos só
  aparecem para o aluno com recuperação em branco e valem como o N/C e o R/R da
  planilha em todas as recuperações dele que valem e estão em branco; o aluno
  passa a "Para conhecimento". Pressionar de novo um motivo marcado, ou "Limpar
  votação" (só presente quando há algo gravado), apaga votos e motivo;
- o cartão e a linha da fila ficam verdes (aprovado) ou vermelho-claros
  (reprovado), em gradiente; a cor entra com um anel quando um voto a traz, respira
  devagar enquanto fica e some num esmaecido quando o voto a tira. Um cartão já
  decidido não repete a entrada ao voltar a ele;
- depois do voto o aluno fica no lugar da fila, na sua cor; muda de grupo quando a
  turma é lida de novo (recarregar ou trocar de turma). Não há avanço automático
  para o próximo;
- regra de cálculo (um núcleo): `councilRecordV1` separa decisão (1–3) de registro
  de recuperação (4 → N/C, 5 → R/R); `resolveSimplifiedComponentRecoveryV1` aplica
  o registro só onde a recuperação vale e está em branco (a nota da planilha
  vence); `effectiveCouncilDecisionV1` passa a honrar a decisão também com a
  recuperação em branco. Desempenho, Conselho e Portal usam o mesmo cálculo;
- dados que chegam depois ou corrigidos durante o Conselho: a planilha vence e o
  Conselho só preenche lacunas; votos e motivos não são apagados sozinhos, só
  deixam de valer enquanto o aluno não está diante do Conselho;
- o Portal mostra o resultado assim que registrado; a data de liberação é a
  configuração do Portal.

Persistência: votos em `conselho_votacao`, decisão ou motivo em `conselho_decisao`.
`0027` (aplicar antes do deploy) alarga o CHECK da decisão para 1–5 e põe valores
padrão nas colunas que o código deixou de gravar; `0028` (aplicar depois do
deploy, com a `0023`) apaga `conselho_idempotencia` e as colunas `versao` e
`justificativa`.

## Preview local

Só o preview do admin usa: `build/adm-preview-gradebook-v1.ts` atende o Banco, o
Painel do Aluno, a Conciliação e a Biblioteca pelas rotas de verdade, sobre um
PGlite com o schema inteiro da escola e dados inventados. O banco fica em disco,
em `node_modules/.cache/adm-preview-gradebook` (pasta ignorada pelo git; mudar
uma migration ou o seed recomeça dos dados inventados). O resto do Centro
responde com o que `src/adm-preview/` inventa. Nada sai da máquina.

## Publicação

Ordem (autorizada pelo responsável em 03/12/2026): aplicar a `0027`, publicar o
código pelo workflow oficial e depois aplicar a `0023` e a `0028`. O código
publicado funciona antes e depois das duas últimas: deixou de ler e gravar o que
elas apagam, e a `0027` dá valor padrão às colunas enquanto existem.

## Limites do aceite

Testes PGlite/HTTP/React cobrem contrato, grants, abertura da reunião (inclusive
repetida), votos e motivos (maioria, empate, limpar, recusas sem reunião aberta ou
fora do caso), o registro do Conselho no cálculo e no Portal, contagens por
turma, autorização e estados da interface, inclusive a votação na tela. Eles não
substituem restauração institucional, ensaio de contenção PostgreSQL
multi-sessão, aceite acadêmico #347 nem a validação visual única com o
responsável.

## Telas — 16/12/2026

A BN-DEC-105 mudou a tela do Conselho e vale por cima das descrições acima: a fila é de fotos (não de
linhas), com botões de aluno anterior e próximo ao lado da votação; a faixa de contagens é da escola,
somada das contagens de cada turma (`tally`), e o `summary.total` deixou de ser mostrado; Zerar turma e
Zerar escola ficam sempre à vista, apagados quando não há o que zerar. Depois de zerar, a turma em tela
volta a agrupar os alunos do começo.
