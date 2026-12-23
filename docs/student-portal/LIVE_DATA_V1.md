# Sincronização automática e confirmação rápida V1 (#808)

## Três mecanismos, três alcances

1. **Recuperação periódica (retirada):** os leitores do ADM revalidavam a cada 30 segundos e a cada aviso de mudança. O modo ficou desligado em 03/11/2026 e seu código saiu em 11/12/2026, por decisão do responsável (PR #1660, decisão 7.2). Ficou o que já valia com ele desligado: o leitor relê quando a janela volta (foco, volta à aba, conexão de volta), com pausa em aba oculta ou offline, respeito a `Retry-After` e uma consulta por leitor; depois de uma falha, tenta de novo sozinho com espera crescente (30 segundos, ou 120 nas leituras pesadas do Desempenho e dos selos, dobrando até 5 minutos). É recuperação e não recebe o nome de tempo real.
2. **Aviso local:** `BroadcastChannel` envia somente `{type: "invalidate", domain}` entre abas da mesma origem. Não carrega dados acadêmicos, credenciais ou rascunhos, não usa storage persistente e não atravessa dispositivos.
3. **Push remoto (só segurança, desde a auditoria de 25/11/2026, ENX-003):** o único socket é o canal de segurança do aluno (`/api/student/live?purpose=security`), que chega ao Durable Object via Worker. Ele recebe somente `security-connected` e `reauthorize`; um aviso de segurança (ativação, redefinição, QR trocado, bloqueio, sessão encerrada, conta excluída, mudança na lista de alunos ou de política) invalida a presença e dispara a conferência da `/session`. Notas, nascimento, QR, senha, escopo interno e identificadores de roteamento nunca são enviados no socket. O canal acadêmico do aluno (avisos `change`/`resync` com retomada por cursor) e o socket do ADM (`PortalAdminEntrypoint.fetch`) foram retirados: não tinham cliente. Saíram junto os contratos `liveResumeV1` e `liveAdminContextV1` (`live-v1.ts`) e a operação `live` de `AdminOperationV1` (`ports-v1.ts`).

Sem a recuperação periódica, os leitores das telas do ADM não fazem polling. Não há promessa de tempo real entre dispositivos baseada no `BroadcastChannel`.

**ADM desde 03/11/2026:** o Painel do Aluno e o Banco de Notas não usam mais a recuperação periódica nem o push remoto; o ADM não abre WebSocket. A chave que desligava o modo (`ADMIN_AUTOMATIC_READS_V1`) saiu junto com ele em 11/12/2026: o modo não pode ser religado. A tela relê quando a janela volta, depois de cada escrita do próprio administrador e no F5 (área, turma, turno e ficha ficam no endereço). Essa releitura é silenciosa (`silent` em `createLatestPortalRequestV1`): não mostra "carregando", não desabilita controles, mantém a tela com o aviso de sincronização numa falha passageira e só redesenha quando a resposta muda. As escritas continuam conferindo versão (`expectedVersion`), e a publicação mantém seu acompanhamento próprio. O motivo foi a tela piscando a cada volta da janela e o custo de leituras sem uso para poucos administradores. Um aviso de mudança (`notifyLiveChangeV1`, local ou de outra aba) não faz outro leitor reler: ele só alimenta o aviso "Há atualizações a conferir" dos formulários com rascunho (apenas para mudança vinda de outra aba, desde a auditoria de 25/11/2026, BUG-108) e o cache dos selos. Os contadores da coluna lateral (Auditoria, Conciliação, Saúde) têm relógio próprio (ENX-119).

## Durabilidade, autorização e retomada

`0011_live_event_outbox_v1.sql` deriva eventos mínimos, na mesma transação, de `revision_event` e dos eventos Portal confirmados em `audit_event`; desde a `0044_live_outbox_security_only_v1.sql`, só os avisos de segurança do aluno entram no outbox (sem linhas `admin` nem avisos acadêmicos). Uma importação produz o evento de revisão agrupado já existente, não uma fila por aluno. O dispatcher reivindica lotes com lease/`SKIP LOCKED`, publica fora da transação PostgreSQL e marca entrega ou agenda retry exponencial. Uma execução agendada por minuto recupera falhas e gravações feitas fora do Worker do Portal.

Há um Durable Object SQLite por audiência, o mesmo para todos os anos letivos. O do aluno usa WebSocket hibernável com attachment de autorização derivado pelo servidor; o do ADM só guarda os sinais operacionais. A identidade do aluno vem da sessão Portal lida no PostgreSQL. Nenhum navegador mantém conexão PostgreSQL. O limite de taxa `PORTAL_ADMIN_LIVE` deixou de ser usado; retirar o binding de `wrangler.student-portal.jsonc` é mudança em recurso Cloudflare e depende de autorização.

Expiração ou negação limpa conteúdo protegido pelo leitor proprietário. Sockets expirados são encerrados na próxima interação/evento, e eventos de revogação provocam a conferência da `/session`. O navegador não escolhe tenant, capacidade, conta, aluno ou turma.

## Preservação de interface

Leituras do mesmo contexto atualizam dados sem remontar por `readAt`: seleção, filtros, paginação, detalhe aberto, foco e rolagem permanecem. Mudança real de ano, turma, conta ou autorização invalida o conteúdo anterior. Respostas antigas são canceladas/ignoradas.

Conselho, configurações e demais editores suspendem a aplicação de leituras enquanto houver valor digitado, revisão sensível ou comando em curso. O conflito é local e mantém o rascunho. Em Boletins, somente a prévia acompanha a fonte; emissão e reimpressão continuam usando o snapshot imutável.

## Confirmação rápida de nascimento (retirada)

O comando `birth-write`, a opção `includeSavedBirth` e o campo de resposta `savedBirth` saíram do contrato ADM (auditoria 2026-11-25, ENX-115): o nascimento vem do relatório pela conciliação e a ficha é somente leitura.

## Origem recuperada e autoria desta entrega

Da árvore candidata `07cf7bce2026fb0cde341f1a216b31d31aae2236` foram recuperados seletivamente: contrato/serviço de confirmação de nascimento, consumo no editor, cancelamento de leitura preservando conteúdo, aviso de leitura desatualizada, controlador de publicação, reconexão do Portal, adaptação da visão geral e teste PostgreSQL inicial. O acesso ao mapa do editor foi corrigido para `record.account.accountId` após conferência dos tipos.

Foram implementados nesta branch: consumidores restantes e proteção de rascunhos, outbox transacional, dispatcher recuperável, Durable Object hibernável, handshakes ADM/aluno, cliente WebSocket com retomada/offline, testes de segurança/rollback/idempotência/workerd e ensaio local de fan-out. A árvore candidata não foi aplicada inteira.

## Limite da evidência de carga

A prova workerd abre aproximadamente 600 sockets no mesmo objeto e exige que um aviso agrupado chegue a todos sem nova consulta PostgreSQL por socket. Isso mede o runtime local e detecta regressão de fan-out; não homologa 600 usuários simultâneos em produção. Capacidade produtiva depende de métricas reais de conexão, latência, erro, backlog/retry do outbox, CPU e limites da conta Cloudflare.
