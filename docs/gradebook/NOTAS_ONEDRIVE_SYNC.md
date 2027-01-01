# Leitura automática das planilhas de notas (OneDrive)

O Worker `notas-onedrive-sync` lê as planilhas de notas dos professores na pasta do OneDrive da secretaria e lança só o que mudou, alguns segundos depois do salvamento. Usa o mesmo leitor, a mesma Auditoria e a mesma importação autoritativa do botão de importação.

## Como funciona

1. A Graph avisa (webhook) que algo mudou no OneDrive; a consulta *delta* diz quais arquivos da pasta mudaram.
2. Cada arquivo tem uma leitura por vez. Um salvamento durante a leitura faz o arquivo ser relido logo depois. Arquivo com o mesmo *hash* da última leitura é pulado sem download.
3. A leitura grava primeiro a Auditoria (com a origem `onedrive:<id do item>`, para não apagar a de outra planilha de mesmo nome; #1462) e depois as notas. Pelo bloqueio parcial (BN-DEC-045), um problema segura só a nota, o resultado ou a turma afetada; o resto é lançado.
4. Depois de gravar, o Portal recebe o aviso ao vivo; a publicação continua sendo decidida na tela de publicação.
5. Rede de segurança: *delta* a cada 15 min em dia letivo e de hora em hora nos demais (a cada minuto se o webhook não estiver ativo) e conferência completa da pasta às 03:00. Se o OneDrive fica 6 horas sem uma leitura bem-sucedida (com a sincronização ligada, sem pausa e com fontes), o coordenador manda um e-mail à secretaria, e outro quando volta a ler (`syncStaleNoticeV1`; envio pelo binding `ALERT_EMAIL`, ver `docs/observability/SYSTEM_HEALTH_969_V1.md`). Um envio que falha espera 1 hora para tentar de novo.
6. Disjuntor: 5 leituras de planilha com falha seguidas pausam a leitura por 15 minutos. Erro ao listar o OneDrive só espera 1 min (ou o `Retry-After`) e não conta para o disjuntor; uma leitura que desiste de esperar a vez de gravar (`WRITE-QUEUE-DEADLINE`) também não conta. Durante o disjuntor ou a espera da Graph o coordenador só acorda no fim deles (e no fim das leituras em andamento); um arquivo removido da pasta nunca o acorda nem volta à fila por "Ler agora" (auditoria BUG-012).
7. Cursor do delta recusado pela Microsoft (410) ou antigo demais: a leitura volta a listar as fontes a partir do cursor atual (`delta-resync`) e confere todos os vínculos. Religar a leitura também começa do cursor atual.
8. A Relação só é gravada quando vem de uma fonte de arquivo único; uma Relação dentro de uma pasta de planilhas fica `ignored` com `RELATION-OUTSIDE-SOURCE`. Ela não é baixada de novo a cada conferência: só volta a ser lida quando muda ou quando passa a vir por outra fonte (por exemplo, cadastrada como fonte de arquivo único; auditoria DES-020).

Apagar um arquivo da pasta **não apaga notas**: o arquivo só fica marcado como removido. Ele aparece como "Removido da pasta" por 30 dias e depois a conferência das 03:00 apaga o registro (auditoria BD-013); uma planilha com vínculos que sai da pasta deixa o registro na hora, porque o painel já não a mostrava. Se o arquivo voltar, é lido inteiro.

## Estado

O estado operacional (configuração, status por arquivo, posição do *delta*, assinatura do webhook, disjuntor e registro de alterações) fica no armazenamento SQLite do Durable Object `NotasSyncCoordinatorV1`. Notas e Auditoria ficam no PostgreSQL, como hoje. Não há migration de banco.

## Operação

O Worker começa **desligado**. Toda a operação fica no Centro de Administração, em **Banco de notas › Importação › OneDrive**, para quem tem a área Importação:

1. **Fontes:** "Adicionar" navega no OneDrive da secretaria e escolhe uma pasta inteira (com prévia: quantas planilhas, uma leitura de teste sem gravar e o teste do aviso da Graph) ou um arquivo só, como a Relação. Cada fonte fica ligada a um ano letivo e é guardada pelo ID da Graph (renomear não quebra nada). Todas as fontes são lidas do mesmo jeito; para um ano parar de ser lido, remova as fontes dele. Remover uma fonte não apaga notas.
2. **Ligar, desligar, pausar, retomar e "Conferir tudo".**
3. **Leituras ao mesmo tempo:** ajustadas pela própria leitura (até 6).
4. **Planilhas:** situação de cada arquivo, horários, tempo do salvamento ao lançamento e "Ler de novo". Os números do alto contam as planilhas por situação; tocar num deles deixa na lista só as daquela situação.
5. **Histórico:** quem mudou o quê e quando.

A escolha **Notas | Vínculos** troca o que o painel e a lista mostram: a leitura das notas (acima) ou a atualização dos vínculos entre planilhas (seção própria, abaixo).

O Pages confere a sessão e a área Importação e chama o Worker pela ligação `NOTAS_SYNC_SERVICE` (entrada `NotasSyncAdminV1`). O Worker não tem nenhuma rota pública de operação; a única rota pública recebe os avisos da Graph.

Ao ligar pela primeira vez, ou depois de trocar a pasta, todas as planilhas da pasta são lidas e lançadas uma vez (como uma importação completa).

## Retiradas e ajustes da auditoria (30/11/2026)

Peças sem uso retiradas do contrato `shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts` e do coordenador (decisão D19 do responsável; auditoria ENX-056 e ENX-140):

- comando `set-folder` (o painel antigo de uma pasta por ano; o painel atual só usa `add-source`) e campo `folders` do status, que só repetia `sources`;
- `sources`, `parallelCeiling` e `links` passam a ser obrigatórios no status: o coordenador sempre os envia;
- migração do estado de antes das fontes (meta `folders`/`activeYear` → `sources`) e leitura da meta `location` do primeiro painel: o coordenador atual já tem `sources` gravado. Um coordenador que guardou o drive só em `location` (sem a meta `driveId`) resolve o `driveId` na Graph na próxima passagem, antes de ler planilhas ou atualizar vínculos; até lá nada é lido e, se a Graph falhar, a nova tentativa espera a pausa da Graph (1 min ou o `Retry-After`), sem alarmes seguidos;
- código do primeiro coordenador (`RETIRED_COORDINATOR_NAME_V1`, `eraseRetired`).

Os rótulos de Histórico das ações antigas (`set-folder`, `set-wait`, `set-parallel`) ficam na tela até os eventos expirarem (30 dias, `EVENT_MAX_AGE_MS_V1`).

Uma aba do painel aberta antes da publicação continua com o cliente anterior, que ainda exige `folders`: cada consulta da situação mostra "A leitura automática não respondeu agora" até recarregar a página, também depois da publicação das Pages, e um comando enviado dessa aba é aplicado, mas aparece como falha.

Outros ajustes: a prévia da pasta e o coordenador leem `NOTAS_MAX_WORKBOOK_BYTES` pela mesma regra (inteiro positivo, senão 8 MiB; MAN-091); o seletor de pastas lista cada pasta uma vez só na Graph (DES-047); o teste do aviso da Graph só depende da criação da assinatura, e uma falha ao apagá-la fica no log `notas-sync-webhook-test-delete-failed` (BUG-114); falhas do painel ficam no log `notas-sync-admin-failed` com a ação e o status da Graph (BUG-115); os achados que o servidor acrescenta à Auditoria são cortados aos limites do contrato da Auditoria como os do leitor (BUG-061).

## Segredos

`GRAPH_CREDENTIAL_A`/`B` são gravados pelo `entra-maintenance.yml` ao rotacionar a Graph. `NOTAS_SYNC_CLIENT_STATE` é um valor aleatório definido uma vez no Worker. `NOTAS_SYNC_READ_TOKEN` é um valor aleatório definido uma vez no Worker (veja Leitura perto do banco). O Worker é publicado pelo `deploy-cloudflare-pages.yml`.

A mesma permissão no OneDrive (`Sites.Selected`, `write`) e o mesmo `NOTAS_SITE_ID` servem à Nuvem do Portal do Professor, que roda no site e não neste Worker ([`docs/teachers`](../teachers/README.md#a-nuvem-bn-dec-195)).

## Privacidade

Logs e respostas de status têm só contagens, tempos, códigos e nomes de arquivo; nunca nomes de alunos ou notas.

## Velocidade (13/11/2026)

Medido em produção: uma leitura gastava 11–15 s, sendo mais de 70% no banco (Auditoria ~3,5 s, gravação ~6,5 s).

- **Memória da última gravação:** o coordenador guarda, por planilha, uma impressão digital da Auditoria e de cada turma/disciplina gravada. A Auditoria só é regravada se mudou, e só as turmas/disciplinas que mudaram são enviadas (no V9, uma oferta fora do pedido fica como está). Sem mudança, o banco nem é tocado. "Ler agora" e a conferência noturna apagam a memória: a próxima leitura grava tudo.
- **Relação em paralelo:** a conexão e a consulta da Relação começam junto com o download.
- **Gravações em fila:** a Auditoria usa um bloqueio por ano no banco. Pelo Hyperdrive, o tempo de espera pedido na conexão não vale, então a gravação que encontra o bloqueio ocupado (`55P03`, `40P01`, `40001`) é repetida até 6 vezes com espera crescente. Cada gravação é uma transação inteira, então repetir é seguro. Do lado do Portal, nem as leituras do Painel do Aluno nem as entradas dos alunos usam esse bloqueio do ano: só espera por ele quem grava no ano.
- **Distância do banco:** o banco fica em São Paulo. O leitor roda onde o coordenador está: o primeiro coordenador nasceu em San José (EUA); o atual (`notas-onedrive-sync-sam`, `locationHint: "sam"`) ficou em Miami. Fixar a região do worker (`placement targeted`) não valeu nem por RPC nem por `SELF.fetch` (medido em 13/11/2026). O primeiro coordenador (`notas-onedrive-sync`) já se apagou; o código que o reconhecia saiu em 30/11/2026 (auditoria ENX-056).
- **Testado sem ganho (desfeito):** comandos sem nome no banco (`prepare: false`) e região fixa do worker.
- **Desligado ou pausado:** arquivos pendentes não acordam mais o coordenador.
- O log `notas-sync-stages` mostra o tempo de cada etapa.

## Teste real e fila de gravação (14/11/2026)

Teste com planilhas reais (restauradas no fim, banco conferido igual ao de antes):

- **Excel do computador:** 28–48 s do salvamento ao banco; ~33–36 s disso é o envio do OneDrive e o aviso da Microsoft.
- **Excel online:** 25 s a 2,7 min; o Excel online demora a gravar o que foi digitado no arquivo. Abrir sem editar gera uma leitura que não grava nada (memória).
- **Massivo:** gravações simultâneas disputavam o bloqueio do ano no banco (15–68 s) e algumas esgotavam as tentativas.

Mudanças:

- **Fila de gravação no coordenador:** as leituras correm em paralelo; cada uma pede a vez (`beginWrite`/`endWrite`) antes de gravar Auditoria e notas. Vez não devolvida em 2 min é retomada. A repetição em `55P03` continua como reserva (a importação manual também grava).
- **O coordenador não fica preso esperando um lote:** enquanto as leituras rodam, ele olha o aviso da Microsoft a cada 2 s e dispara novas leituras.
- **Consulta direta a cada 10 s** depois que uma planilha de notas ou uma origem de vínculo é salva: por 25 min em dia letivo e 10 min nos demais, contados do último salvamento (dia letivo pelo calendário do Portal, fuso America/Bahia; sem resposta do Portal, seg–sex). Sem salvamento, nada é consultado.
- O log `gradebook_import_performance` (`source: notas-sync`) mostra só números da gravação (comandos, linhas, milissegundos).

## Leitura perto do banco (14/11/2026)

O banco fica em São Paulo. O coordenador (Durable Object) ficou em Miami, e uma leitura chamada por ele (`SELF`) também rodava lá: ~250 ms por consulta. Gravar pelo Pages não resolveu: chamado do Worker, o Pages também rodou em Miami (gravação 3,8 s em vez de 4,4 s).

O que resolveu: o Worker tem posicionamento por região (`aws:sa-east-1`), que vale só para pedidos HTTP. O coordenador pede cada leitura pelo endereço público do próprio Worker (`POST /ler`, segredo `NOTAS_SYNC_READ_TOKEN`), e essa leitura roda em São Paulo (provado com um Worker de teste: chamado de Miami, rodou em GRU, `cf-placement: remote-GRU`). O flag `global_fetch_strictly_public` permite o Worker chamar o próprio endereço. Se `/ler` recusar antes de ler (401/404/405), o coordenador lê pelo `SELF` como antes.

O Portal do aluno aproveita o mesmo caminho para o trabalho de cada minuto (limpezas, eventos ao vivo, histórico e sinais). O endereço público do Portal passa pelo edge do aluno (com checagem de origem), então quem pede é este Worker: o cron daqui chama `POST /portal-agendado` no próprio endereço (mesmo segredo), que roda em São Paulo e aciona o Portal pela ligação `PORTAL_SCHEDULER` (entrada `PortalSchedulerEntrypoint`). Com `PORTAL_SCHEDULER=notas-onedrive-sync` nas variáveis do Portal, o cron do próprio Portal descansa; tirar essa variável devolve o trabalho a ele. Se o endereço recusar antes de trabalhar, o cron daqui aciona o Portal direto (longe do banco, como antes).

## Relação pela leitura automática (14/11/2026)

A Relação do ano (por exemplo `ADMINISTRATIVO/LINHA DO TEMPO/2026/RELAÇÃO 2026.xlsb`) entra como fonte de um arquivo só. Ela é gravada pela mesma importação canônica da importação manual, que só adiciona e atualiza alunos, nunca tira; o salvamento seguinte traz o que vier de novo.

- **Troca de turma clara:** passa direto, mesmo várias no mesmo dia.
- **Troca com dúvida** (o banco não consegue ligar saída e entrada sozinho, ou há sinal de outro aluno na posição): aquela Relação não é lançada e vira um achado `class-move-review` ("Troca de turma a conferir") na **Auditoria**, um por troca. A confirmação é a da importação manual da Relação. A aba OneDrive só recebe dados; nada é confirmado nela.
- **Relação mudou:** as planilhas dos professores do mesmo ano são lidas de novo, inteiras, para entrar a nota de aluno novo que antes ficou de fora. De 2027 em diante não há Relação (BN-DEC-131): o mesmo acontece quando o relatório de alunos é aplicado ou uma decisão é gravada na Conciliação.
- Relação igual à última gravada não toca o banco (memória por arquivo).

## Coordenador sempre no código novo (14/11/2026)

Uma publicação nem sempre reinicia o Durable Object coordenador: em 14/11 ele ficou na versão anterior até a publicação ser refeita. Agora o Worker tem a ligação `CF_VERSION_METADATA`, e o cron de cada minuto manda ao coordenador a versão do próprio código. Se o cron já roda uma publicação **mais nova** (pela data da versão) e nada está sendo lido ou gravado, o coordenador chama `ctx.abort()` e volta no código novo na chamada seguinte. Um cron mais antigo nunca reinicia um coordenador mais novo, então não há laço durante a troca de versão. O registro `notas-sync-coordinator-restart` mostra quando isso acontece.

## Vínculos entre planilhas (19/11/2026, #1541)

O Worker também mantém em dia os vínculos entre planilhas do OneDrive da secretaria: Relação e simulados → planilhas dos professores. Faz o mesmo que o "Atualizar vínculos" do Excel com as origens fechadas:

- regrava só a cópia das células da origem que o Excel guarda em cada vínculo (`xl/externalLinks/externalLinkN.bin` ou `.xml`), com os valores salvos na origem;
- marca "recalcular tudo ao abrir" (BrtCalcProp `recalcID=0` + `fFullCalcOnLoad`; no `.xlsx`, `calcPr fullCalcOnLoad="1"`) só quando alguma fórmula ficou para o Excel calcular (BN-DEC-096).

Fórmulas, macros, proteção, formato e o resto do pacote não mudam. As partes do ZIP que não mudam são copiadas byte a byte.

**Quando.**
- Uma origem salva (conteúdo novo, não a própria gravação do Worker) agenda as planilhas que dependem dela para 1 min depois do último salvamento.
- A planilha de destino só é gravada se estiver sem salvar há 1 min e se o cache realmente mudar.
- Cada vez só os vínculos das origens que mudaram são relidos. Relêem todos: a conferência das 03:00 (marca própria, separada da conferência das notas), "Conferir tudo", ligar os vínculos, religar a leitura automática e cursor perdido (410).
- O Excel não guarda no cache uma célula usada que estava vazia na última atualização. Quando ela ganha valor na origem, o Worker a acrescenta, como o Excel faria. Quais células são usadas sai do próprio destino:
  - das fórmulas e dos nomes definidos que apontam para a origem;
  - dos nomes da origem usados pelo destino. As planilhas dos professores leem os simulados por nomes, um por turma, como `SEXTOA` = `RELAÇÃO!$J$3:$J$48`.
- Uma área grande, como coluna inteira ou `PROCV`, é percorrida pelas células que a origem tem.
- Uma aba sem nenhuma célula no cache ganha a sua tabela: no `.xlsb`, o par de registros de início e fim; no `.xlsx`, abre o `<sheetData/>`.
- Se as fórmulas não explicam todas as células do cache, também se preenchem os buracos de cada coluna, entre a primeira e a última linha guardada. Isso acontece com fórmula não lida até o fim ou com célula guardada que nenhuma fórmula usa. Fora disso, o preenchimento não roda: entre os blocos de turmas dos simulados ele acrescentaria células que nenhuma fórmula usa e regravaria à toa as planilhas dos professores.
- Mais de 50.000 células novas num vínculo é tratado como algo fora do esperado. Nenhuma célula nova entra, as já guardadas continuam atualizadas, e o vínculo aparece como sem origem acessível.
- A origem é procurada pelos ids que o Excel guarda e, se tiver sido apagada e enviada de novo, pelo endereço.
- No máximo 2 planilhas são atualizadas ao mesmo tempo, cada uma numa invocação própria (`SELF` → `/vinculos`, sem banco). Falha da Graph nos vínculos espera pelo menos 1 min sem atrasar a leitura de notas.

**Gravação segura.**
- A versão (eTag) é tirada antes do download e o envio é condicional: `createUploadSession` com `if-match`. Se alguém salvou no meio (412), nada é gravado e a planilha volta para a fila.
- Arquivo aberto no Excel para a Web ou no Excel do PC, mesmo com salvamento automático desligado, recebe 423 do servidor. Testado em 19/11/2026. O Worker tenta de novo depois de 2, 4, 8 e a cada 15 min; nessas novas tentativas pergunta antes se o arquivo continua aberto (abre e descarta uma sessão de envio, sem gravar) e só então baixa. Nunca usa `bypass-shared-lock` nem check-out.
- A versão de uma pessoa sempre vence; o Worker nunca apaga nem mescla. O histórico de versões do OneDrive guarda a versão anterior.
- Não usar a rota REST `$value` do SharePoint para isso: no teste de 19/11 ela ignorou o `If-Match` e gravou por cima de uma edição.

**Depois.**
- Com a marca, o Excel recalcula tudo com os valores novos ao abrir, sem pedir para atualizar vínculos. Sem ela, a planilha já tem os resultados novos (seção "Recálculo das células").
- O Excel para a Web salva o recálculo ao fechar, mesmo sem edição (testado em 19/11/2026).
- Até alguém abrir, quem lê a planilha fechada (por exemplo, a leitura automática) vê os resultados do último salvamento.
- Por isso a gravação do Worker não faz a leitura automática reler uma planilha de professor cujas notas já tinham sido lidas na versão sobrescrita; o salvamento do recálculo, ao abrir, é lido normalmente.
- A gravação que recalculou células (seção abaixo) é lida como qualquer salvamento.

**Painel.** Banco de notas › Importação › OneDrive › **Vínculos**:
- ligar e desligar;
- escolher pastas ou planilhas de destino;
- "Conferir tudo";
- por planilha: situação, hora da última conferência e da última atualização, e "Atualizar agora".

A atualização só roda com a leitura automática ligada e não pausada.

**Em uso (19/11/2026).**
- Os vínculos estão ligados só na pasta `PEDAGÓGICO/CONTROLE DE NOTAS/CONTROLE DE NOTAS 2026`, com as 18 planilhas dos professores. As origens delas são a Relação 2026 e os 3 simulados.
- O Banco de Notas 2026 (`.xlsb`) não é mais usado: o Ecossistema o substituiu, e ele fica fora dos vínculos.
- Na primeira conferência, as 18 planilhas ficaram sem mudança, como na previsão feita em cópias.

**Teste em produção (19/11/2026), na pasta sintética já apagada:**
- **Gravação:** cerca de 70 s depois de a origem ser salva, mudando só 2 partes do arquivo.
- **Arquivo aberto:** 423 com o arquivo aberto no Excel para a Web e no Excel do PC (documento da nuvem, com AutoSave); o Worker tentou de novo depois de 2 e de 4 min.
- **Versão de uma pessoa:** depois de o arquivo ser fechado, a gravação partiu da versão salva pelo Excel para a Web.
- **"Atualizar agora" e "Conferir tudo":** esperaram o arquivo ficar 1 min sem salvar e terminaram sem mudança.

**Escritor único.** Planilhas atualizadas por aqui não devem estar também numa tarefa do Atualizador de Planilhas do PC: os dois desfariam um ao outro.

**Permissão.** Papel `write` do app Graph Backend (`Sites.Selected`) no site do OneDrive da secretaria, concedido em 19/11/2026 com autorização do responsável.

**Validação.**
- Medido nas planilhas reais, só leitura: as 18 de professores estavam em dia, e o Banco tinha 4.998 células atrasadas, confirmadas uma a uma no Excel (88.082 células iguais).
- O Excel abre os arquivos remontados sem reparo, com macros e vínculos.
- Conferência de 19/11/2026 à tarde, feita em cópias e só com leitura:
  - Nos 88 vínculos das 19 planilhas, toda célula do cache está entre as usadas pelas fórmulas e pelos nomes. As exceções são 2 células antigas de uma planilha, que nenhuma fórmula usa mais.
  - Banco: o cache montado pelo Worker é igual ao gravado pelo próprio Excel ao atualizar os vínculos, em 88.082 de 88.082 células, com 6.402 mudanças.
  - Banco: os valores recalculados das 10 abas são iguais em 139.382 células.
  - Uma planilha de professor atualizada pelo Excel não muda, e o Worker também não a regrava.
- Arquivos sintéticos feitos no Excel, em `.xlsb` e `.xlsx`, deram resultado idêntico ao do Excel nestes casos:
  - célula nova num nome;
  - nome de uma célula só;
  - aba sem células no cache;
  - `PROCV` em coluna inteira;
  - célula vazia preenchida depois.
- Ler as 18 origens do Banco leva cerca de 6 s de processamento. Só a última origem lida fica na memória, porque guardar todas ocuparia cerca de 40 MB. É o caso mais pesado, e o Banco já não é usado.

**Limites.**
- Origem fora do OneDrive da secretaria ou maior que 8 MiB fica como está e aparece como "vínculo sem origem acessível".
- Cópia de conflito numa pasta de fontes: vale a planilha dona de cada turma/disciplina (BN-DEC-072, seção abaixo).
- A escola não reorganiza a Relação; reordenar a lista desalinharia nomes e notas, como no próprio Excel.
- No `.xlsb`, um nome da origem que passe da linha 65.536 é gravado pelo Excel como erro, sem a área. As células dele só são atualizadas se já estiverem no cache.
- No `.xlsx`, uma referência a várias abas de outra pasta (`[1]A:C!B2`) não é lida. Então vale o preenchimento de buracos.

## Planilha dona da turma/disciplina (14/12/2026, BN-DEC-072)

Duas planilhas da mesma pasta e do mesmo ano com a mesma turma e disciplina (a cópia de um conflito
de sincronização, um "Salvar como") gravariam a mesma turma no Banco, e valeria a lida por último.

- A primeira a lançar uma turma/disciplina é a **dona**. Na outra, essa parte fica **retida**: não é
  lançada, a linha da planilha mostra "Turma/disciplina de outra planilha — ver Histórico", o
  Histórico diz qual é a dona e a Auditoria mostra o achado "Planilha repetida". O resto da planilha
  é lançado normalmente.
- Antes da regra, vale a criada primeiro no OneDrive. Na primeira vez depois da publicação, as
  planilhas já lidas são lidas de novo uma vez (o Histórico registra "planilha dona: N planilha(s)
  relida(s) para registrar").
- A dona continua dona enquanto estiver na pasta. Para trocar, apague a planilha que não vale ou
  tire-a da pasta: se saiu a dona, a outra é lida de novo e passa a lançar (o Histórico registra); se
  saiu a cópia, os achados dela saem da Auditoria.
- Duas leituras ao mesmo tempo da original e da cópia: quem perde é lida de novo (mostra a retenção)
  e quem ganha grava de novo, para as notas dela ficarem por último.
- Uma planilha que sai da pasta tem os achados dela apagados da Auditoria (todas as planilhas, não só
  as cópias). Voltando, é lida inteira.

## Recálculo das células (19/11/2026, #1541) — adotado de vez em 29/11/2026 (D10)

Ao atualizar um vínculo, o Worker recalcula também as fórmulas que dependem dele e grava os resultados novos na planilha. Assim a leitura automática recebe as notas sem ninguém abrir o arquivo. Só grava o que tem certeza de que o Excel daria igual. As fórmulas nunca mudam: só o resultado guardado de cada uma.

**Como decide (sem nenhum endereço de planilha no código).**
- Parte das células do vínculo que mudaram e segue, pelas próprias fórmulas do arquivo, tudo o que depende delas, em qualquer aba e em qualquer planilha com vínculos.
- **Prova:** antes de gravar, recalcula tudo com os valores antigos do vínculo. Cada resultado tem de ser igual ao que o Excel salvou. Fórmula que não bate fica como estava, e tudo o que a lê também.
- Fica como estava, e aparece no painel e no Histórico: função que o motor não calcula (por exemplo `TEXTO`, `VALOR`, `PROCX`, `MÁXIMOSES`), função volátil (`HOJE`, `AGORA`), referência circular, matriz que mudaria de tamanho, fórmula que o motor não consegue ler (constante de matriz `{…}`, referência a tabela) e o que depende de qualquer uma delas.
- Texto que o Excel poderia converter em número numa conta (data, hora, `1E3`, moeda) não é adivinhado: a fórmula fica como estava. O mesmo vale para `CONT.SE`/`SOMASE` com critério numérico (`7` ou `"7"`) quando a faixa tem esse número guardado como texto: nenhuma planilha salva pelo Excel mostra ainda se ele conta essa célula (falta acrescentar `=CONT.SE(faixa com 7 e "7";7)` à planilha `FUNCOES`).
- `INDIRETO` ou `DESLOC` com endereço calculado, fora da cadeia, pode ler uma célula que mudou: aí nada é recalculado naquele arquivo (o vínculo é atualizado como antes).
- Só `.xlsb`. `.xlsx` e outros formatos ficam como antes, e o painel avisa.
- **Célula que só repete o vínculo e foi salva errada (BN-DEC-096):** uma fórmula que é apenas uma célula da origem (`=[1]Folha!A1`) e tem outro valor salvo recebe o valor da cópia do vínculo que está no próprio arquivo, e o que depende dela é recalculado com a mesma prova. Cada fórmula é vista por si: outra que repete a mesma célula e foi salva certa não muda nem fica de lado. Isso é conferido na atualização que relê todos os vínculos (conferência das 03:00, "Conferir tudo") e 1 min depois de uma leitura que reteve aluno pelo nome. Sem diferença, nada é gravado.
- Funções calculadas: `SOMA`, `MÉDIA`, `MÍNIMO`, `MÁXIMO`, `CONT.NÚM`, `CONT.VALORES`, `CONTAR.VAZIO`, `E`, `OU`, `NÃO`, `SE`, `SEERRO`, `SENÃO.DISP`, `SES`, `É.CÉL.VAZIA` e demais `É…`, `INT`, `ABS`, `MOD`, `ARRED`, `ARREDONDAR.PARA.CIMA`, `ARREDONDAR.PARA.BAIXO`, `NÚM.CARACT`, `ARRUMAR`, `MAIÚSCULA`, `MINÚSCULA`, `ESQUERDA`, `DIREITA`, `EXT.TEXTO`, `CONCATENAR`, `&`, `CONT.SE`, `CONT.SES`, `SOMASE`, `SOMASES`, `PROCV`, `CORRESP`, `ÍNDICE`, `MAIOR`, `MENOR`, `ESCOLHER`, `SOMARPRODUTO`, `LIN`, matrizes (`{=…}` e `A1#`) e nomes definidos. Texto e números seguem o Excel em português (vírgula decimal, `VERDADEIRO`/`FALSO`).

**Painel.** Em **Vínculos** não há liga/desliga do recálculo (D10). Em cada planilha aparece "N célula(s) recalculada(s)" e, quando algo ficou como estava, a linha "Recálculo: …" com o motivo principal e uma célula de exemplo. O mesmo texto vai para o Histórico.

**Validação (19/11/2026), em cópias apagadas depois.**
- Prova nas 18 planilhas dos professores: as 446.415 fórmulas que dependem dos vínculos, recalculadas com os valores atuais, deram todas o que o Excel salvou (nenhuma deixada de lado, nenhuma diferença).
- Mudança simulada nos vínculos das 18 cópias (de 17 a 517 células por planilha): o motor gravou 55.658 células (de 72 a 5.109 por planilha). Depois o Excel recalculou os mesmos arquivos do zero e comparou 1.027.856 células: a única diferença foi `CONFIGURAÇÃO!G7` (`HOJE()`), que o motor nunca grava.
- Testes automáticos com planilhas sintéticas feitas no Excel (`tests/gradebook/onedrive-sync/recalc-v1.test.ts`): resultado igual ao do Excel célula a célula; `TEXTO` deixado de lado e informado; valor salvo adulterado não é confiado; `INDIRETO` bloqueia; uma fórmula por função.

**Limites do Worker (20/11/2026).** Cada atualização de vínculo roda numa invocação própria, com 30 s de CPU e 128 MB de memória.
- **Na primeira versão:** o motor guardava todas as fórmulas decodificadas e precisava de 104 a 182 MB nas planilhas reais. O recálculo foi desligado antes de passar por uma planilha real.
- **Na versão atual:**
  - Cada fórmula é decodificada só na hora do cálculo.
  - As dependências ficam num vetor numérico único, e as chaves dos mapas são números.
  - O modelo da planilha guarda posições em vez de recortes de bytes.
- **Medição nas cópias das 18 planilhas e das 4 origens de 2026:** a invocação inteira (baixar, ler as origens, atualizar o vínculo e recalcular), com metade das notas das origens mudadas, coube com 40 a 80 MB de memória. Só o vínculo cabe com 32 MB. A CPU ficou entre 2,1 e 5,3 s por planilha.
- **Resultado:** igual ao do motor anterior, byte a byte, nas 18 cópias e em 3 cenários.
- **Proteção:** se uma tentativa com recálculo não terminar (CPU ou memória da invocação, ou sem resposta), a próxima tentativa daquela planilha atualiza só o vínculo e avisa no Histórico ("Nada recalculado: a tentativa anterior não terminou"). A mudança seguinte tenta o recálculo de novo.

**Valores pendentes para o Excel (20/11/2026).** Às vezes uma gravação muda o vínculo sem recalcular: recálculo bloqueado ou tentativa que não terminou. Nesse caso, os resultados salvos continuam sendo os da última conta do Excel. A gravação devolve, só para as células do vínculo que mudaram, o valor que o Excel usou, mantendo sempre o mais antigo. O coordenador guarda essa lista na planilha (`pendingLinks`), junto com a versão que gravou.
- **Uso:** a próxima atualização com recálculo faz a prova com esses valores.
- **Caso que motivou:** um nome incluído e depois tirado da Relação enquanto o recálculo estava desligado. Antes, a prova recusava tudo, com "N fórmula(s) não bateram com o Excel". Agora não há o que recalcular nem aviso.
- **Descarte:** se alguém salvar a planilha, o Excel a recalculou ao abrir, e a lista é descartada pela versão. Ela também some quando um recálculo deixa os resultados em dia.
- **Fórmulas deixadas como estavam (29/11/2026):** um recálculo parcial guarda na mesma lista (`stale`) o endereço das fórmulas que deixou como estavam. Nas gravações seguintes elas e o que as lê continuam como estavam ("deixada como estava numa atualização anterior"), até alguém salvar a planilha. Assim uma gravação seguinte nunca calcula sobre um resultado antigo. Fórmula que o motor não lê (ou com `INDIRETO`/`DESLOC` de endereço calculado) e o que a lê não entram na lista: toda gravação já as deixa de lado sozinha, e elas não contam para o limite.
- **Limite:** acima de 2.000 células pendentes, a planilha espera o Excel recalcular ("a planilha espera o Excel recalcular uma atualização anterior").
- **Formato:** só vale para `.xlsb`.

**Rastreamento.** Tudo o que esta entrega acrescentou (a liga/desliga saiu em 29/11/2026, D10):
- Motor: pasta `server/gradebook/onedrive-sync/links/recalc/` (`workbook-model-v1.ts`, `formula-tokens-v1.ts`, `values-v1.ts`, `evaluate-v1.ts`, `functions-v1.ts`, `recalc-v1.ts`).
- `links/refresh-links-v1.ts`: entrada `recalculate`, campo `recalc` do resultado e a função `recalculateCellsV1`.
- `links/run-link-refresh-v1.ts`: entrada `recalculate`, campo `recalc` do resultado, `recalcSummaryV1` e os textos em português dos motivos.
- `links/link-rules-v1.ts`: a regra `recalculateOnThisTryV1` (sem recálculo depois de uma tentativa que não terminou) e, em cada planilha, `recalcCells`, `recalcSkipped`, `recalcNote` e `pendingLinks` (valores pendentes para o Excel).
- `links/refresh-links-v1.ts` e `links/run-link-refresh-v1.ts`: `PendingLinkValuesV1`, a prova com os valores pendentes e `pendingForVersionV1` (descarte quando outra pessoa salva).
- `sync-coordinator-v1.ts`: o evento `links-recalc-skipped`; a regra de reler a planilha quando houve recálculo (`acknowledgeLinkWrite`); os campos `recalcCells`, `recalcSkipped` e `recalcMismatches` no log `notas-sync-links`.
- `workers/notas-onedrive-sync/index.ts`: aceita `recalculate` na rota interna `/vinculos`.
- Contrato `shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts`: os três campos por planilha (todos opcionais). As ações `links-recalc-on`/`links-recalc-off` e `links.recalc` saíram em 29/11/2026 (D10); uma marca `linkSettings.recalc` que sobrar no armazenamento do coordenador é ignorada.
- Painel `src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx`: linhas por planilha e textos do Histórico. Prévia local em `src/adm-preview/onedrive-sync-preview-v1.ts`.
- Testes: `tests/gradebook/onedrive-sync/recalc-v1.test.ts`, planilhas em `tests/gradebook/fixtures/recalc-excel-v1.ts` e casos novos em `onedrive-sync-links-page-v1.test.tsx` e `notas-sync-worker-v1.test.ts`.

**Adoção (29/11/2026, D10).** O recálculo deixou de ser opcional: não há botão para desligar. Desligar os **Vínculos** continua parando a atualização inteira. Nada fica no banco.
