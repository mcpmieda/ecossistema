# Arquitetura e contratos V1

## Mudanças de contrato — auditoria 2026-11-25 (grupo contratos do Portal)

- ADM V1 (`admin-v1.ts`): saíram `birth-write`, `birth-batch`, a resposta `batch` e `savedBirth` (ENX-115); o parse recusa esses comandos como `invalid-request` antes da cota de escrita. `settings-set` aceita no máximo 40 ações por agenda salva; o plano derivado escola + turma/aluno pode ter até 80 (`accessScheduleV1`, BUG-023).
- Busca por nome (`nameSearch` na V2 e `search` da conciliação) recusa NUL como pedido inválido (BUG-074).
- Visão geral V2: a resposta `overview` sempre traz `classes`; o campo `byClass` saiu do contrato (ENX-114).
- Self (`self-v1.ts`): saiu `closingSummary`; vale só `closingSummaries`, sem trimestre repetido. `termClosingSummaryV1` exige mensagem do mesmo modo (ENX-116, BUG-118).
- Portas (`ports-v1.ts`): saiu `PersistencePortV1`, junto com a classe `StudentPortalPostgresPersistenceV1`, que só os testes usavam; o servidor abre a transação com `sql.begin` e `portalStoreV1` (#1569).
- Leitor acadêmico (`academic-student-reader-v1.ts`): saiu a situação `awaiting-council`, sem produtor (ENX-074), também retirada do Self (`self-v1.ts`).
- `term-closing-v1.ts`: `termClosingMessageV1` deixou de ser exportado (sem consumidor externo) e `renderTermClosingMessageV1` não muda mais a caixa da frase; toda frase do catálogo começa maiúscula (ENX-117).
- Fixtures sintéticas do contrato saíram de `shared/` para `tests/student-portal/fixtures/contracts-fixtures-v1.ts` (ENX-245).
- Rótulo de atividade acima de 120 caracteres chega encurtado ao Portal (`academicLabelV1`); o Banco aceita a descrição até o limite da importação, 512 (BUG-022).

Desde a PR #1122, Self lê somente edições preparadas V2 e falha fechado quando o ano lido não tem a publicação V2 ligada. A migração destrutiva `0019_remove_legacy_projection_v1.sql` tirou a antiga tabela de cópias por aluno (23/09/2026).

## Concorrência de contas — #782

A conta não é de um ano. `accountTransactionV1` (entrada, saída e ciência de ocorrência) usa só o global compartilhado (613,0), que espera apenas a exclusão de um ano; a trava da própria conta (`FOR UPDATE`) vem antes de credenciais e sessões e põe em ordem quem a muda. As leituras do aluno são um retrato só de leitura (`readPortalSnapshotV2`), sem trava. `yearTransactionV1` (cartões, senhas, sessões, contas, calendário e horário das aulas, no Centro) e as políticas usam global compartilhado → ano exclusivo (613,ano) → revisão `FOR UPDATE` → contas; as limpezas da noite (`prune_publication_source_v1`) e da Conciliação (`cleanup_reconciliation_pending_v1`) também pegam o ano exclusivo; a publicação trava só o próprio controle do ano. Ver PA-DEC-008, com a substituição da BN-DEC-132, e a ordem das travas em `docs/gradebook/SCHOOL_YEARS.md`.

## Publicação manual e atualização automática — #1112

A primeira liberação de um período continua explícita: `autoUpdate` nunca publica um período que ainda não possui decisão de publicação. Depois da primeira liberação, `autoUpdate=true` seleciona imediatamente a revisão acadêmica mais recente preparada para aquele aluno/período, sem comando adicional, job ou polling da página. Ao desligar, a última revisão já aprovada fica congelada; uma revisão posterior aparece como `update-pending` e exige `publish-update`.

A UI espelha essa autoridade: `Publicar as notas novas` aparece na primeira publicação e, depois dela, somente quando `autoUpdate=false` e o servidor devolve `update-pending`; período já atual não oferece republicação redundante. O backend recusa `publish-update` sem pendência, protegendo contra aba obsoleta e corrida de política. O comando `publish` continua disponível para decisões explícitas de escopo/personalização, mas a UI comum não o oferece como republicação redundante.

## Composição corrente — #757

Aluno: entrada própria consome e remove o fragmento de /access antes do React/widget; QR e senha ficam em memória transitória. StudentPortalShellV1 recebe children/onLogout; StudentPortalPageV1 recebe o estado Self, e perfil e notas saem da mesma resposta. Session precede me; expiração, saída e retorno do histórico limpam dados. Saída com falha mantém a tela protegida vazia e permite tentar a saída novamente. Cancelar/ocultar autenticação também descarta o QR na composição.

ADM: Painel do Aluno integra manifesto, rota, pesquisa e shell existentes, para quem tem a área Painel do Aluno (`area.painel-do-aluno`, #1513; o administrador tem todas). /api/me fornece identityKey e expiresAt da mesma sessão Entra; esses campos só delimitam a vida da UI, sem conceder autoridade. Os módulos recebem clientes estáveis e o ano escolhido no topo do Centro; outro ano é outro Painel, sem nada do anterior. Troca/perda/expiração de identidade desmonta dados e artefatos privados; 401/403 das APIs invalida a composição. Ficha oferece slots sob demanda; um slot já aberto continua montado quando outro é escolhido.

Contas, visão geral, sessões, personalizações, turnos, selos, prévia do fechamento e contas a excluir usam leitura V2 (`admin-read-v2.ts`); comandos e demais consultas V1 permanecem. Auditoria de 25/11/2026 (D19): retiradas as consultas V1 `accounts` e `sessions` (com `SessionServiceV1.readRevocationScope`), a consulta V2 `settings-overrides` (substituída por `customizations-read`), a porta `PublishedProjectionPortV1` e `SelfProjectionReaderV1.read`/`readAuthorized`, `PolicyServiceV1.initializeDefaults` (as linhas da escola vêm por SQL, as de um ano novo por `open_school_year_v1`; os testes usam fixture própria), `PortalTransactionV1.compareAndSetSettings` (as políticas são gravadas por `PolicyServiceV1`) e `withPortalPersistenceV1`; nenhuma tinha consumidor de produção. O total revogável de Sessões segue o escopo de `sessions-revoke` e só conta sessões ainda não expiradas, que são as únicas que a revogação altera. Cursor assinado delimita ator/operação/filtro/contrato/TTL, não substitui CAS. Validade de sessão usa política efetiva; contagem de revogações é observação e não lock. Publicação aceita não equivale a projeção já observada. Cada editor preserva intenção/idempotência e revisão; QR emitido entrega PNG privado, sem reemitir silenciosamente quando falha a renderização. IP de auditoria mantém retenção própria.

Topologia, origem, cookies, headers, roles SQL e bindings permanecem. O harness de composição usa os handlers Pages, Worker/RPC e PostgreSQL reais com massa exclusivamente inventada; o selo Entra sintético é limite explícito, nunca prova de autenticação institucional.

## Desenho histórico da preparação #743 (interfaces substituídas pela composição acima)

O backend existente e a topologia Pages aluno → PORTAL_SELF → Worker/PORTAL_DB e ADM Entra → PORTAL_SERVICE privado permanecem. #744 acrescenta build estudantil separado; #757 monta o produto. HTML/assets têm headers próprios, separados do JSON default-src none. A permissão de câmera pertence ao host aluno; no ADM, só as páginas (`public/_headers`) liberam camera=(self), para o leitor de códigos da Biblioteca; as respostas da API conservam camera=(). /access usa fragmento QR local, não o roteamento de hash do ADM. Nada de bundle Entra/SQL/BN no navegador estudantil, API administrativa pública ou binding produtivo em preview.

Interfaces de UI (somente composição, sem nova autoridade HTTP):

- Shell recebe `profile: SelfResponseV1['profile'] | null`, `content: ReactNode`, estado visual e `onLogout: () => Promise<void>`. Perfil e tabela vêm da mesma resposta/revisão; conteúdo é slot e domínio nunca importa React.
- Grades recebe `SelfResponseV1`, sem callback para recalcular nota/publicação; mapeia somente marks/officialOutcome autorizados. `no-publication` é distinto de erro/carregamento.
- Auth recebe cliente tipado e `onAuthenticated`; servidor escolhe credential-required/password-creation. Segredos/QR ficam em memória temporária, nunca storage; tracks/URLs de objetos são encerrados no ciclo da tela.
- Módulos ADM recebem `scope` do contrato, cliente e callbacks de composição. AccountId/classId são identidade; rótulo, posição e ano global BN não definem escopo. Ficha usa slots para nascimento/QR/sessões/publicação/auditoria.
- Cliente self separa `session`, `me`, `challenge`, `activate`, `login`, `logout`; ADM separa `query`/`command` e só envia schemas públicos. Contexto confiável Pages/tenant/capability/IP não é parâmetro da UI. #746 define a extensão compatível antes de #757 integrá-la.
- Estado de carregamento: idle/loading/ready/error; payload protegido só no ready do escopo corrente. Nova seleção aborta request anterior e incrementa geração; resposta atrasada não confirma edição nem devolve nota de outra conta. Logout/401 esvazia dados e exige sessão fresca ao retornar.
- Mutações mantêm idempotencyKey, versão e intenção enquanto retomam a mesma operação; conflito exige recarga/revisão, não troca silenciosa de versão.

#744 implementa shared UI/clientes nesses limites; telas não editam essa fundação. #757 recebe ownership explicitamente. #745 contrato BN → #747 helper único/adapter; #746 contrato/queries ADM; testes e paths próprios por issue. Nenhum DDL nesta fila sem lacuna e escopo dedicados. [DAG e reservas](ISSUE_MAP.md).

## Delta integrado #703–#714 e composição publicada #715

A descrição original abaixo é o registro de desenho da #702, não inventário atual. Runtime, DNS, schema/ACL, KDF e módulos isolados foram implementados; inventário/evidência atual em PRODUCTION_READINESS. Locks ratificados: global compartilhado(613,0)→ano exclusivo(613,ano)→revisão→contas ordenadas; exclusão de ano com o global exclusivo. Migrations0001–0007 aplicadas. API/DTOs complementares #732/CAS e #735/IP integram contratosV1.

A composição usa adapters HTTP já validados e conexões por invocação; métodos auth são lazy para validar bytes/schema e rate limit antes de SQL. Self lê sessão/projeção na mesma transação autorizada. Contexto ADM é criado da sessão Entra selada no Pages, transportado apenas pelo binding nomeado e revalidado no Worker. IP é metadata Cloudflare, nunca identidade; fonte em subrequest pode ser o Worker intermediário. SQL de toda operação ADM recebe contexto IP, inclusive configurações/publicação.

Cron e manutenção estão delimitados na prontidão e em [OPERATIONS_V1.md](OPERATIONS_V1.md). Naquele checkpoint P1 ainda não havia interface P2; a composição corrente está descrita acima.

## Registro de arquitetura na fundação #702

Baseline auditada: ad38a7847eb49462818dca554e225155a57f49b4. Leitura fonte: server/auth/{roles,capabilities,session}.ts, functions/[[path]].ts, server/env.ts, wrangler.jsonc e workflows; BN import-relational-service-v9/v10/v11, relational-import-write-buffer-v11, relational-council-v3, year-reset-v1, relational-bulletin-v2 e projeções oficiais. Sem alteração desses arquivos em #702. Contrato acadêmico compartilhado é exclusivamente #703.

## Mapa e topologia

```mermaid
flowchart LR
  Student[Browser aluno] -->|HTTPS mesma origem| Edge[Pages Portal entrada mínima]
  Edge -->|binding self sem contexto ADM| Worker[Worker Portal]
  Admin[Browser ADM] -->|cookie Entra| Pages[Pages ADM atual]
  Pages -->|PORTAL_SERVICE: PortalAdminEntrypoint| Worker
  Pages -->|PROD_DB gradebook_app| PG[(Supabase gradebook)]
  Worker -->|PORTAL_DB student_portal_app sem cache| SP[(Supabase student_portal)]
  Worker -->|SELECT autorizado| PG
  Worker -->|Siteverify| Turnstile[Turnstile]
  Cron[scheduled] --> Worker
```

**Desde 12/12/2026 o DNS é o da Cloudflare** (zona `escolaieda.com`); o que segue é de quando era o da GoDaddy, sem zona na Cloudflare. Worker custom domain direto exige zona ativa. Escolha técnica PA-DEC-002: Pages mínimo somente como entrada HTTPS para manter aluno.escolaieda.com e backend Worker, com bindings self/admin distintos. Equivalência de segurança é contratada, prova de suporte/custo real permanece T-01/T-02/#705: não declarar domínio operacional sem ela. Não usar Pages ADM como host do aluno, CNAME para workers.dev, mudança de nameservers ou partial setup pago. Destino pages.dev ainda não existe; criar/associar primeiro, inserir CNAME real no Edge autorizado e encerrar automação depois, na #705.

Worker público/default expõe apenas rotas self e health; métodos admin não existem nele. Entrada Pages aluno tem somente binding self; Pages ADM tem PORTAL_SERVICE para entrypoint nomeado. Request original conserva URL/origin e cookie; rejeitar host inesperado, X-Forwarded/claims do cliente e preview produtivo. Chamadas RPC são awaitadas; service binding é capacidade de acesso, não dispensa validar contexto/escopo. Credenciais não passam por URLs de queries. HTTPS/TLS/origem/cookie/negativas precisam de smoke real em #705/#713/#715.

## HTTP/RPC

| Método/rota | Schema request → resposta | Autoridade |
|---|---|---|
| POST /api/student/auth/challenge | challengeRequestV1 → challengeResponseV1 | QR/HMAC+estado; PIN só ativação/reset, contra o ano de nascimento do cadastro; risco antes do PIN |
| POST /api/student/auth/activate | activateRequestV1 → sessionResponseV1 | desafio único e versões válidas; cookie após commit |
| POST /api/student/auth/login | loginRequestV1 → sessionResponseV1 | QR+senha+política+eligibilidade fresca |
| POST /api/student/auth/logout | logoutRequestV1 → logoutResponseV1 | sessão própria/origem; idempotente |
| GET /api/student/session | sem body → sessionResponseV1 | sessão PG sem cache |
| GET /api/student/me | sem body, `?year=AAAA` opcional → selfResponseV1; selfWaitingV1 (`not-started`) antes do primeiro dia de aula | projeção própria autorizada/revisões vigentes, do ano que o Portal abre ou do pedido |
| GET /healthz | sem body → healthV1 | só estado, nunca inventário/DB/secrets |
| POST /api/student-portal/admin/query | adminQueryV1 → adminResponseV1; adminReadQueryV2 → adminReadResponseV2 | Pages Entra, área `painel-do-aluno` |
| POST /api/student-portal/admin/command | adminCommandV1 → adminResponseV1 | Pages Entra, área `painel-do-aluno`, com a regra de escrita `areaWriteAllowedV1` |
| RPC PortalAdminEntrypoint.query/command | mesmos DTOs + TrustedAdminContextV1 | contexto exclusivo servidor Pages autenticado |

Sem endpoints GET mutantes. Falha usa failureV1 e ERROR_HTTP_V1. Resposta success genérica por operação deve ser verificada contra state permitido: o de uma consulta é o nome da operação (birth-year→birth-year, removable-accounts→removable-accounts). Comandos QR→qr; demais→committed. `/me`, `/frequency`, `/schedule`, `/incidents` e `/incidents/acknowledge` aceitam `?year=`; ano fora dos do aluno é400, nunca401. Falha DB não é409, mas503. Credenciais inválidas compartilham401 genérico; só QR válido determina próximo passo sem identidade. Auth max8KiB; ADM64KiB antes parse; query cursor opaco estável escopado+expiração; limite1…100 (contas, até400), default50. Unknown keys são rejeitadas, não silently stripped. Todos responses protegidos no-store; corpo/cookie não são logados.

Mutações CAS verificam expectedVersion agregado e item quando aplicável; idempotencyKey é escopada por ator/operação+digest canônico. Retry mesmo payload retorna referência de resultado comprometido, outro payload409. Retenção de recibos24h (técnica); tokens/senhas não entram no recibo. Perda de resposta de ativação não armazena token para replay: desafio consumido recusa reuso; novo login seguro gera sessão. QR batch limitado100 e escopo/classe rechecados; resposta somente operador autorizado. Efeito imediato e exclusão de contas (`accounts-remove`, até200 por comando) exigem confirmação do escopo atual, não booleano sem preview/contagem.

## Estados e transações

| Evento | Conta/QR/senha | Sessão/desafio/matrícula |
|---|---|---|
| primeiro cartão | a conta nasce em pending-activation, uma por pessoa, com o id dela (`student_uid`) | sem sessão; sem ano de nascimento não há cartão nem primeiro acesso |
| ativação | active, mesmo QR, senha verifier | desafio consumido e sessão criada mesmo commit |
| reset senha | reset-required, QR igual, senha inválida | revoga sessões/desafios |
| regenerar QR | conta/senha iguais, QR anterior revogado | incrementa securityVersion/revoga sessões/desafios |
| reset conta | pending-activation, QR novo, senha inválida | revoga sessões/desafios |
| nascimento corrigido no Smecel | mesmo estado/QR/senha | vale no próximo PIN, lido na hora; sessão preservada |
| bloqueio | blocked=true | revoga; desbloquear não restaura tokens antigos |
| saída da escola | conta/QR/senha iguais | recusa já na requisição seguinte, pela matrícula no ano que o Portal abre; não revoga no banco |
| troca turma | conta/QR/senha iguais | política/projeção antigo escopo inválidas |
| começo de um ano | conta/QR/senha iguais | o Portal passa a abrir o ano novo para quem tem turma nele; os anteriores ficam para leitura (`?year=`) |
| exclusão da conta | apaga conta, QR, senha e as regras e liberações próprias | apaga sessões/desafios; notas, foto e livros ficam, e a auditoria guarda o nome |

Ordem dos locks: global (613,0)→ano (613,ano)→tabelas acadêmicas quando exclusão de ano→revisão do ano→contas em UUID ordenado→credenciais/sessões; nunca em ordem inversa ([SCHOOL_YEARS](../gradebook/SCHOOL_YEARS.md)).

## Modelo físico e slots de migration (autoria #704)

| Tabela student_portal | Campos/constraints mínimos e índices |
|---|---|
| account | UUID PK, `student_uid` único com FK para `gradebook.student_identity`, authState, blocked, version/securityVersion; de ano nenhum |
| student_year_v1 (view) | por pessoa e ano: aluno, conta, nome, turma, turno e situação, do BN |
| student_birth_v1 (view) | ano de nascimento do cadastro mais novo do Smecel que não espera conferência; é o PIN |
| qr_credential | credentialId aleatório único, account FK, keyVersion, active/revoked/timestamps; único ativo parcial por conta; nunca payload completo |
| password_credential | account única, verifier da senha nullable, salt/algoritmo/parâmetros/pepperVersion; sem credenciais plaintext |
| session | UUID PK, tokenHash único, account/securityVersion, expires/revoked/persistent; índices hash, conta, expiração |
| setting | scope+field key única, o scope com o ano (`school:AAAA`, `class:AAAA:id`, `shift:AAAA:TURNO`, `account:AAAA:id`), valor validado e versão; índice escopo |
| publication | scope/período, revisão aprovada/disponível, estado e versão; chave única escopo/período. Legada e só de 2026, sem escritor desde a publicação V2, que guarda as decisões de cada ano em `publication_release_v2` |
| auth_attempt / auth_challenge | conta/credencial+janela/counter/bloqueio; tokenHash único, expires/consumed e securityVersion; índices expiry |
| publication_job | unique conta/revisões/ação, lease/estado/tentativas/nextAt; índice estado/nextAt. Sem escritor desde a publicação V2 e sem leitor no código desde a auditoria ENX-004 (25/11/2026); o Worker não emite mais as chaves legadas da fila na Saúde (#1569); fica congelada até ser removida |
| academic_revision / revision_event | revisão durável e evento idempotente na mesma transação de produtor BN; não readAt |
| audit_event | UUID/ator/escopo/tipo/resultado/correlação/versão/timestamp, IP restrito com expiry; índice data/conta/tipo |
| operation_receipt | idempotência+digest sem secrets |

Slots reservados:0001 schema/role/identidade/credenciais/ACL;0002 políticas/calendário/publicação/jobs/revisões;0003 auditoria/recibos/encerramento/índices de integração;0004 validação adicional aditiva se necessária. Somente #704 escreve migrations; #705 aplica. DDL real final precisa satisfazer invariantes e ledger atual; nunca reaplicar migrations BN antigas. Role Portal sem DDL/BYPASSRLS/superuser, sem writeBN; leitura por views/colunas aprovadas em #703. gradebook_app só função estreita de integração com search_path fixo, sem DML geral de credenciais; PUBLIC/anon/authenticated sem acesso. Separar role DDL, secrets próprios e inventário de versões de chaves.

Fontes: [Pages DNS externo](https://developers.cloudflare.com/pages/configuration/custom-domains/), [Worker custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/), [RPC](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/rpc/). Provas operacionais pendentes na #705; essa documentação não comprova assinatura/custo.
