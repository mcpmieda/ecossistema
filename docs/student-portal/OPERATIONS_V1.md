# Operação e integração H → I

## Estado final e responsabilidade — #760

O Portal está publicado. Acesso, períodos e resultado são de cada ano letivo, em Políticas. Cada aluno entra pelo acesso do ano que o Portal abre para ele; com ele desligado, a sessão não lê nada, nem dos outros anos. Desligar o de um ano anterior esconde de quem já está no seguinte tudo daquele ano: notas, Frequência, Horário e Ocorrências. `PORTAL_SERVING_ENABLED=true` mantém o software disponível para operação controlada; não substitui essas políticas nem o bloqueio de uma conta.

Responsável institucional: autoriza por escrito calendário, turmas/contas, períodos e distribuição privada. Responsável técnico: executa o menor escopo autorizado, acompanha saúde e conserva rollback. Suporte registra uma issue nova com horário, rota/ação, estado esperado e observado, sem nome, nota, nascimento, QR, PIN, senha, cookie, token, IP ou captura com PII.

### Abrir um ano letivo

1. Com o ano criado em Configurações ([SCHOOL_YEARS](../gradebook/SCHOOL_YEARS.md)) e a lista de alunos aplicada, confirmar autorização institucional e o calendário completo (200 dias letivos). O primeiro deles começa o ano; até lá, o Portal segue no anterior.
2. Confirmar `healthz=ok`, deploy esperado, filas sem atraso e ausência de lock/statement timeout recorrente.
3. Conferir as políticas: o ano nasce com o acesso aberto, Frequência, Horário e Ocorrências ligados (BN-DEC-147) e nenhum trimestre nem resultado liberado. Fechar os escopos que ainda não devem entrar.
4. Publicar somente os períodos aprovados.
5. Emitir os cartões, que abrem as contas, e distribuir por canal privado; nunca por issue, log, captura ou repositório.
6. Exercitar uma conta de verificação: entrada, leitura autorizada, saída e reentrada. Interromper a abertura se houver mistura de identidade, repetição de erro transitório ou redirecionamento indevido.
7. Ampliar somente após a amostra estável. Registrar contagens e tempos agregados, sem identificadores.

### Contenção e rollback operacional

Na ordem mais segura aplicável: impedir novas entradas desligando acesso no escopo afetado (para a escola inteira, em todos os anos abertos); retirar períodos se a visibilidade acadêmica estiver incorreta; revogar sessões; usar `PORTAL_SERVING_ENABLED` apenas para manutenção ou incidente amplo. Rollback de código usa o workflow oficial e preserva schema, chaves, revogações, contas e liberações; depois da migration `0057`, o código anterior a ela não funciona, e a correção é para a frente. Não voltar a D1, limpar histórico ou reativar credenciais antigas.

Depois da contenção, confirmar por agregados: acesso habilitado=0 no escopo, sessões válidas=0 e períodos ativos=0 quando retirados. Recovery de dados segue o roteiro técnico existente; backup gerenciado/RPO/RTO continua fora da garantia.

### Monitoramento e escalonamento

`/healthz` prova liveness/estado agregado, não login nem integridade acadêmica. Leituras podem repetir 503 de forma limitada. Comandos administrativos fazem no máximo uma repetição de confirmação apenas para resposta ambígua, preservando exatamente corpo, CAS e chave de idempotência; recusas, conflitos, autenticação e rate limit não repetem. Lock timeout/55P03 indica contenção; identificar a operação concorrente antes de considerar capacidade. Não aumentar Hyperdrive, plano ou timeouts sem evidência, medição e autorização específica.

## Logs e auditoria

`metrics-v1.ts` aceita somente operação enumerada, resultado enumerado e contagens/tempos. O emissor recusa campos extras e falha de logging não altera o resultado de um commit. Não passar Error, Request, URL, headers, parâmetros SQL ou DTOs ao logger. Manter invocation logs desativados; URLs podem conter informação sensível. O schema de métricas não aceita identificadores de aluno, nome, notas, nascimento, PIN, senha, QR, cookie, token ou IP.

P-10/P-11 adicionam dois eventos igualmente fechados:
- `student-portal-auth-burst-v1`: somente `allowed | global-limited | subject-limited | invalid-subject | unavailable`; nunca inclui subject, QR, challenge, IP ou hash;
- `student-portal-db-lifecycle-v1`: não é emitido desde a issue #1426 (22c, 14/11/2026), e o esquema saiu do código na auditoria de 25/11/2026 (ENX-093). Os campos `openRoleMs`, `applicationMs` e attempts (1–2) vêm em `student-portal-operation-v1`. `openRoleMs` cobre a primeira consulta `SELECT current_user` **mais** eventual estabelecimento lazy da conexão postgres.js; não representa custo puro do SQL nem deve ser usado para remover a role check.

Esses eventos servem para volume/correlação. Sem collector/dashboard/threshold externo, log emitido não equivale a alerta operacional.

O IP de rede é metadata, nunca identidade. Pages deve obter o header da requisição original entregue pela Cloudflare antes do binding; o contexto privado transporta esse valor. Em subrequests, ele pode representar o Worker intermediário. Não inferir usuário a partir do endereço, de `x-forwarded-for` ou de claims do body. `withAuditSqlV1` usa SET LOCAL na mesma transação do evento; a máscara é /24 no IPv4 e /48 no IPv6. Sistemas sem requisição têm IP nulo.

Listas nunca retornam IP bruto. Detalhe exige capability write e prazo válido; a leitura já oculta IP após90dias e eventos após12meses. `cleanupPortalV1` remove fisicamente até100 registros por família/passagem e retorna apenas contagens. Agendar a limpeza, acompanhar backlog e repetir passagens limitadas para drenar atrasos. Uma indisponibilidade de cron exige intervenção: ocultação na leitura não prova que o expurgo físico ocorreu dentro do prazo.

O ledger `revision_event` e a autoridade de revisões são dados de integridade, não a auditoria de acesso sujeita a essa limpeza. Não ampliar DELETE nem contornar ACL para eliminá-los. A limpeza não apaga contas: elas só saem por Excluir contas (Políticas), junto com o único ano letivo do aluno ou com o aluno lançado por engano. Não apagar revogações necessárias para impedir reativação. As sessões saem 5 meses após o login, só depois de revogadas ou vencidas (decisão D06 de 29/11/2026); sem a linha, o token não autentica.

## Sinais e reação

| Sinal | Limiar | Reação |
|---|---|---|
| IP expirado/auditoria antiga | há mais de 15 min (passou uma limpeza, que roda a cada 10 min, sem levar) | attention; executar mais passagens de cleanup e confirmar redução |
| IP expirado | há mais de 35 min (passaram três limpezas) | intervention; restabelecer expurgo, investigar falha de cron e verificar retenção |
| Consulta aguardando lock | idade da consulta≥1000ms | attention; verificar operação concorrente; não retirar locks nem excluir ano para liberar |
| Lock timeout/statement timeout | contador>0 | observar SQLSTATE agregado55P03/57014, reduzir concorrência e investigar; resposta deve continuar503 sem detalhes do driver |
| Falha de chave, driver ou integridade | unavailable | manter fail-closed; conferir configuração/versões, sem fallback ou reativação |
| Outbox live pendente | profundidade agregada + idade do item devido mais antigo | observar drenagem; >5min sem lease válido entra em attention; aviso sem entrega após 20 tentativas ou 1 dia deixa de ser tentado e sai na limpeza (a reconexão já relê) |

`livePending`, `liveRetrying` e `oldestLiveDueMs` são agregados sanitizados e limitados. Contagens são capadas em 1001 para diagnóstico operacional; não são inventário exato acima desse teto. Idade é calculada a partir do próximo instante devido, não tempo de CPU. Nenhum desses campos contém conta, aluno, turma, payload ou erro bruto. Eles tornam backlog observável no endpoint interno, mas **não criam dashboard nem alerta externo** por si só.

`oldestWaitingQueryMs` é idade da consulta atualmente aguardando lock, não medição exata do início da espera. `pg_stat_activity` consulta apenas sessões do próprio papel e retorna agregados. O endpoint health não adquire o lock anual que precisa diagnosticar.

A fila legada `student_portal.publication_job` não recebe trabalho desde a publicação V2 (o gatilho da migration 0009 recusa INSERT). Desde a auditoria de 25/11/2026 (ENX-004) o código não a lê nem grava, e a Saúde deixou de mostrar `backlog`, `exhausted`, `publicationDue` e `oldestPublicationDueMs`. O Portal deixou de emitir essas quatro chaves e `publicationDue` nos pontos do histórico (#1569); os validadores do Centro ainda aceitam a amostra com ou sem elas e só passam a estritos numa publicação seguinte. A coluna `system_health.portal_sample_v1.publication_due` não é mais gravada nem lida pelo Worker: recebe o valor padrão 0 da migration `observability/0003` (aplicada em produção em 30/11/2026 como `20261130074706`) até ser removida por migration própria. Depois da `0057`, nenhuma função do banco usa a tabela: tirá-la só pede uma migration própria.

## Composição obrigatória na #715

- Transportar IP original explicitamente e usar os serviços reais; nenhum mock no caminho habilitado.
- Emitir métricas sanitizadas fora do resultado transacional. Falhas de factory/conexão também precisam produzir unavailable, sem log do driver.
- Aplicar o gate externo de manutenção antes do negócio e da materialização; a ausência do valor explícito `true` mantém fechado. Liveness/diagnóstico autorizado permanecem úteis.
- Fornecer bindings de rate limit com namespaces únicos na conta. Limites vigentes em `wrangler.student-portal.jsonc` (`PORTAL_AUTH_GLOBAL` e `PORTAL_AUTH_SUBJECT`). O guard é aplicado na composição, antes de abrir a conexão, sobre payload previamente limitado/validado; o serviço de autenticação não tem guard próprio.
- Rate limit de borda é local à região e eventual. O contador por conta no PostgreSQL continua autoritativo. Não usar IP como único limitador para evitar bloquear toda a escola atrás de NAT.
- Planejar frequência/volume de cron contra o backlog do escopo piloto. A carga H mede até5 chamadas simultâneas e5 contas nos fluxos de autenticação e de leitura própria (self); não é prova de throughput ilimitado da escola inteira.

O lock anual exclusivo é de quem muda algo do ano; a entrada e a leitura do aluno não o pegam. A carga delimitada ficou dentro do orçamento e a prova de timeout/diagnóstico cobre contenção. Escala além da amostra requer nova medição; não introduzir upgrade de lock compartilhado/exclusivo sem prova de corridas com escritores e com a exclusão de ano.
