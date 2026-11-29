# Código morto, desnecessário e simplificações

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 311 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 11 · BAIXA: 295 · INFO: 5

Parte 2 de 4.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [ENX-066](04-codigo-morto-e-enxugamento-parte-2.md#enx-066--baixa--transportes-http-de-desempenho-v3-e-v4-continuam-servidos-mas-nenhum-cliente-os-chama) | BAIXA | Transportes HTTP de Desempenho v3 e v4 continuam servidos, mas nenhum cliente os chama | [`server/gradebook/http/performance-routes-v1.ts:154-208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L208) |
| [ENX-067](04-codigo-morto-e-enxugamento-parte-2.md#enx-067--baixa--graphdrivedeltav1-aceita-deltalink-null-varre-o-onedrive-inteiro-mas-a-produção-nunca-passa-null) | BAIXA | graphDriveDeltaV1 aceita deltaLink null (varre o OneDrive inteiro), mas a produção nunca passa null | [`server/gradebook/onedrive-sync/graph-drive-v1.ts:220-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/graph-drive-v1.ts#L220-L233) |
| [ENX-068](04-codigo-morto-e-enxugamento-parte-2.md#enx-068--baixa--leitores-biff12ooxml-duplicados-entre-formula-references-external-link-cache-e-recalc-já-com-tabelas-de-tokens-divergentes) | BAIXA | Leitores BIFF12/OOXML duplicados entre formula-references, external-link-cache e recalc, já com tabelas de tokens divergentes | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:76-352`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L76-L352) |
| [ENX-069](04-codigo-morto-e-enxugamento-parte-2.md#enx-069--baixa--regras-de-vínculos-duplicadas-no-coordenador-pasta-escolhida-e-marcação-de-removido) | BAIXA | Regras de vínculos duplicadas no coordenador (pasta escolhida e marcação de removido) | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:373-425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L373-L425) |
| [ENX-070](04-codigo-morto-e-enxugamento-parte-2.md#enx-070--baixa--exports-opções-e-parâmetros-sem-uso-no-motor-de-vínculos) | BAIXA | Exports, opções e parâmetros sem uso no motor de vínculos | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:794-796`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L794-L796) |
| [ENX-071](04-codigo-morto-e-enxugamento-parte-2.md#enx-071--baixa--rewrittenrecordv1-reinterpreta-o-tamanho-do-valor-salvo-sem-tratar-a-string-nula-embora-a-posição-já-seja-conhecida-pelo-modelo) | BAIXA | rewrittenRecordV1 reinterpreta o tamanho do valor salvo sem tratar a string nula, embora a posição já seja conhecida pelo modelo | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:748-788`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L748-L788) |
| [ENX-072](04-codigo-morto-e-enxugamento-parte-2.md#enx-072--baixa--ramos-inalcançáveis-e-partes-do-pacote-descompactadas-de-novo-sem-necessidade) | BAIXA | Ramos inalcançáveis e partes do pacote descompactadas de novo sem necessidade | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1014-1017`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1014-L1017) |
| [ENX-073](04-codigo-morto-e-enxugamento-parte-2.md#enx-073--baixa--sourcevaluesv1sheetnames-é-preenchido-e-nunca-lido-em-produção) | BAIXA | SourceValuesV1.sheetNames é preenchido e nunca lido em produção | [`server/gradebook/onedrive-sync/links/source-values-v1.ts:16-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/source-values-v1.ts#L16-L116) |
| [ENX-074](04-codigo-morto-e-enxugamento-parte-2.md#enx-074--baixa--conversão-de-endereço-a1-implementada-três-vezes-no-módulo-de-vínculos-source-values-external-link-cache-recalc) | BAIXA | Conversão de endereço A1 implementada três vezes no módulo de vínculos (source-values, external-link-cache, recalc) | [`server/gradebook/onedrive-sync/links/source-values-v1.ts:20-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/source-values-v1.ts#L20-L54) |
| [ENX-075](04-codigo-morto-e-enxugamento-parte-2.md#enx-075--baixa--regra-aluno-fora-da-relação-implementada-duas-vezes-server-audit-e-unbound-students-a-importação-manual-a-executa-em-dobro) | BAIXA | Regra 'aluno fora da Relação' implementada duas vezes (server-audit e unbound-students); a importação manual a executa em dobro | [`server/gradebook/onedrive-sync/server-audit-v1.ts:157-284`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L157-L284) |
| [ENX-076](04-codigo-morto-e-enxugamento-parte-2.md#enx-076--baixa--camada-de-compatibilidade-com-o-coordenador-antigo-e-com-o-modelo-uma-pasta-por-ano-continua-no-código-e-no-contrato) | BAIXA | Camada de compatibilidade com o coordenador antigo e com o modelo 'uma pasta por ano' continua no código e no contrato | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:158-238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L158-L238) |
| [ENX-077](04-codigo-morto-e-enxugamento-parte-2.md#enx-077--baixa--prepareteacherworkbookv1-serializa-o-pedido-canônico-inteiro-em-toda-leitura-só-para-um-campo-de-resumo-sem-consumidor) | BAIXA | prepareTeacherWorkbookV1 serializa o pedido canônico inteiro em toda leitura só para um campo de resumo sem consumidor | [`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:41-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L41-L117) |
| [ENX-078](04-codigo-morto-e-enxugamento-parte-2.md#enx-078--baixa--flag-legada-gradebook_storage_provider-d1postgres-anulação-do-binding-gradebook_d1-e-cabeçalho-x-gradebook-storage-provider-continuam-no-código-mas-o-valor-é-sempre-postgres) | BAIXA | Flag legada GRADEBOOK_STORAGE_PROVIDER ('d1'\|'postgres'), anulação do binding GRADEBOOK_D1 e cabeçalho X-Gradebook-Storage-Provider continuam no código, mas o valor é sempre 'postgres' | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:9-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L9-L76) |
| [ENX-079](04-codigo-morto-e-enxugamento-parte-2.md#enx-079--baixa--abertura-de-conexão-curta-ao-prod_db-copiada-em-4-módulos-tipo-hyperdrivebindingv1-validação-da-connection-string-e-helper-withdatabase) | BAIXA | Abertura de conexão curta ao PROD_DB copiada em 4 módulos (tipo HyperdriveBindingV1, validação da connection string e helper withDatabase) | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:10-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L10-L21) |
| [ENX-080](04-codigo-morto-e-enxugamento-parte-2.md#enx-080--baixa--normalizerow-ainda-reescreve-datas-a-partir-de-payload_jsonfile_payload_json-do-esquema-legado-streamsversions-que-não-existe-mais) | BAIXA | normalizeRow ainda reescreve datas a partir de payload_json/file_payload_json do esquema legado streams/versions, que não existe mais | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:164-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L164-L205) |
| [ENX-081](04-codigo-morto-e-enxugamento-parte-2.md#enx-081--baixa--opções-do-cliente-graph-sem-nenhum-chamador-prefer-credentialslotslot-e-attempttimeoutms) | BAIXA | Opções do cliente Graph sem nenhum chamador: `prefer`, `credentialSlot`/`slot` e `attemptTimeoutMs` | [`server/graph/client.ts:78-198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/client.ts#L78-L198) |
| [ENX-082](04-codigo-morto-e-enxugamento-parte-2.md#enx-082--baixa--respostas-410-para-contratos-retirados-performance-v1-workspace-v1-conselho-v1v2-mantêm-código-e-um-desvio-do-rate-limit-o-tombstone-de-relatórios-já-foi-removido-e-a-decisão-bn-dec-043-ficou-desatualizada) | BAIXA | Respostas 410 para contratos retirados (performance v1, workspace v1, conselho v1/v2) mantêm código e um desvio do rate limit; o tombstone de Relatórios já foi removido e a decisão BN-DEC-043 ficou desatualizada | [`server/http/admin-rate-limit-v1.ts:246-253`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L246-L253) |
| [ENX-083](04-codigo-morto-e-enxugamento-parte-2.md#enx-083--baixa--leitura-limitada-de-corpo-http-duplicada-entre-readboundedtextv1-e-readboundedbody-com-status-mensagens-e-cancelamento-divergentes) | BAIXA | Leitura limitada de corpo HTTP duplicada entre `readBoundedTextV1` e `readBoundedBody`, com status, mensagens e cancelamento divergentes | [`server/http/bounded-text-v1.ts:7-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/bounded-text-v1.ts#L7-L35) |
| [ENX-084](04-codigo-morto-e-enxugamento-parte-2.md#enx-084--baixa--recordv1-aceita-correlationid-que-nenhum-chamador-passa-e-a-ordem-do-spread-pode-gravar-null) | BAIXA | `recordV1` aceita `correlationId` que nenhum chamador passa, e a ordem do spread pode gravar NULL | [`server/platform/groups/groups-context-v1.ts:68-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-context-v1.ts#L68-L85) |
| [ENX-085](04-codigo-morto-e-enxugamento-parte-2.md#enx-085--baixa--groupnamev1-o-fallback-ao-graph-é-inalcançável-porque-reachname--reachrole-nunca-é-vazio) | BAIXA | `groupNameV1`: o fallback ao Graph é inalcançável, porque `reach.name ?? reach.role` nunca é vazio | [`server/platform/groups/groups-context-v1.ts:96-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-context-v1.ts#L96-L99) |
| [ENX-086](04-codigo-morto-e-enxugamento-parte-2.md#enx-086--baixa--lista-de-operações-de-leitura-de-grupos-repetida-no-handler-em-vez-de-usar-groups_read_operations_v1) | BAIXA | Lista de operações de leitura de Grupos repetida no handler em vez de usar `GROUPS_READ_OPERATIONS_V1` | [`server/platform/groups/groups-http-v1.ts:457-459`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L457-L459) |
| [ENX-087](04-codigo-morto-e-enxugamento-parte-2.md#enx-087--baixa--helper-de-conexão-ao-prod_db-copiado-em-três-módulos-abrindo-uma-conexão-nova-por-chamada-até-3-numa-gravação-de-regra) | BAIXA | Helper de conexão ao PROD_DB copiado em três módulos, abrindo uma conexão nova por chamada (até 3 numa gravação de regra) | [`server/platform/groups/groups-store-v1.ts:43-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L43-L180) |
| [ENX-088](04-codigo-morto-e-enxugamento-parte-2.md#enx-088--baixa--quatro-funções-quase-idênticas-para-as-leituras-de-monitoramento-em-system-health-http-v1) | BAIXA | Quatro funções quase idênticas para as leituras de monitoramento em system-health-http-v1 | [`server/platform/system-health-http-v1.ts:116-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L116-L165) |
| [ENX-089](04-codigo-morto-e-enxugamento-parte-2.md#enx-089--baixa--alias-classreferencev1-duplica-o-nome-de-reportclassreferencev1) | BAIXA | Alias classReferenceV1 duplica o nome de reportClassReferenceV1 | [`server/student-identity/reconciliation/prepare-v1.ts:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L38) |
| [ENX-090](04-codigo-morto-e-enxugamento-parte-2.md#enx-090--baixa--literal-text-montado-à-mão-em-preparereportv1-escapa-aspas-mas-não-barras-invertidas) | BAIXA | Literal text[] montado à mão em prepareReportV1 escapa aspas mas não barras invertidas | [`server/student-identity/reconciliation/prepare-v1.ts:286-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L286-L290) |
| [ENX-091](04-codigo-morto-e-enxugamento-parte-2.md#enx-091--baixa--regra-do-nome-adotado-reescrita-na-conciliação-queries-v1ts-em-vez-de-ler-student_presentation_v1-a-view-ainda-tem-um-left-join-sem-uso) | BAIXA | Regra do nome adotado reescrita na Conciliação (queries-v1.ts) em vez de ler student_presentation_v1; a view ainda tem um LEFT JOIN sem uso | [`server/student-identity/reconciliation/queries-v1.ts:71-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L71-L77) |
| [ENX-092](04-codigo-morto-e-enxugamento-parte-2.md#enx-092--baixa--ternário-morto-em-resolvereconciledsourcesv2-normalized-nunca-está-vazio-nesse-ponto) | BAIXA | Ternário morto em resolveReconciledSourcesV2: normalized nunca está vazio nesse ponto | [`server/student-identity/reconciliation/resolve-source-batch-v2.ts:43-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/resolve-source-batch-v2.ts#L43-L63) |
| [ENX-093](04-codigo-morto-e-enxugamento-parte-2.md#enx-093--baixa--sha-256-em-hexadecimal-implementado-5-vezes-no-módulo-de-fotos) | BAIXA | SHA-256 em hexadecimal implementado 5 vezes no módulo de fotos | [`server/student-photos/edit-service-v1.ts:72-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/edit-service-v1.ts#L72-L87) |
| [ENX-094](04-codigo-morto-e-enxugamento-parte-2.md#enx-094--baixa--guarda-de-transferência-do-storage-duplicada-entre-edição-e-recuperação-de-fotos) | BAIXA | Guarda de transferência do Storage duplicada entre edição e recuperação de fotos | [`server/student-photos/edit-service-v1.ts:185-211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/edit-service-v1.ts#L185-L211) |
| [ENX-095](04-codigo-morto-e-enxugamento-parte-2.md#enx-095--baixa--opções-de-produção-sempre-fixas-enabled-durablepayload-e-allowed-repetindo-requestallowed) | BAIXA | Opções de produção sempre fixas (enabled, durablePayload) e allowed() repetindo requestAllowed() | [`server/student-photos/http/admin-v1.ts:33-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/admin-v1.ts#L33-L95) |
| [ENX-096](04-codigo-morto-e-enxugamento-parte-2.md#enx-096--baixa--canwrite-do-catálogo-de-fotos-é-sempre-true-maywritev1-repete-a-mesma-checagem-e-a-flag-write-não-tem-efeito) | BAIXA | canWrite do catálogo de fotos é sempre true: mayWriteV1 repete a mesma checagem e a flag write não tem efeito | [`server/student-photos/http/runtime-v1.ts:108-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L108-L121) |
| [ENX-097](04-codigo-morto-e-enxugamento-parte-2.md#enx-097--baixa--upload-do-storage-pode-ler-o-mesmo-objeto-duas-vezes-seguidas-para-confirmar-existência) | BAIXA | upload() do Storage pode ler o mesmo objeto duas vezes seguidas para confirmar existência | [`server/student-photos/storage-v1.ts:200-203`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L200-L203) |
| [ENX-098](04-codigo-morto-e-enxugamento-parte-2.md#enx-098--baixa--leitura-acadêmica-ao-vivo-academic_student_query_v1-e-readofficial-é-código-de-produção-usado-só-por-testes) | BAIXA | Leitura acadêmica ao vivo (ACADEMIC_STUDENT_QUERY_V1 e readOfficial*) é código de produção usado só por testes | [`server/student-portal/academic/academic-reader-v1.ts:44-348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L44-L348) |
| [ENX-099](04-codigo-morto-e-enxugamento-parte-2.md#enx-099--baixa--adaptador-officialeditiontermv1-não-muda-nenhum-resultado-desde-a-bn-dec-042) | BAIXA | Adaptador officialEditionTermV1 não muda nenhum resultado desde a BN-DEC-042 | [`server/student-portal/academic/academic-reader-v1.ts:131-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L131-L147) |
| [ENX-100](04-codigo-morto-e-enxugamento-parte-2.md#enx-100--baixa--campo-interno-officialannual-e-situação-awaiting-council-sem-produtorconsumidor-no-contrato-acadêmico-do-portal) | BAIXA | Campo interno officialAnnual e situação 'awaiting-council' sem produtor/consumidor no contrato acadêmico do Portal | [`server/student-portal/academic/academic-reader-v1.ts:503`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L503) |
| [ENX-101](04-codigo-morto-e-enxugamento-parte-2.md#enx-101--baixa--evaluatetermprogressv1-reimplementa-closinglevelv1-em-vez-de-chamá-lo) | BAIXA | evaluateTermProgressV1 reimplementa closingLevelV1 em vez de chamá-lo | [`server/student-portal/academic/term-closing-v1.ts:190-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L190-L202) |
| [ENX-102](04-codigo-morto-e-enxugamento-parte-2.md#enx-102--baixa--o-parâmetro-write-de-verifiedpagescontextv1-não-muda-a-autorização-verificações-elevadas-maywritev1canwrite-e-checagens-duplas-são-redundantes) | BAIXA | O parâmetro write de verifiedPagesContextV1 não muda a autorização: verificações 'elevadas', mayWriteV1/canWrite e checagens duplas são redundantes | [`server/student-portal/admin-client/pages-context-v1.ts:25-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L36) |
| [ENX-103](04-codigo-morto-e-enxugamento-parte-2.md#enx-103--baixa--lógica-de-recibo-de-idempotência-copiada-em-11-comandos-3-neste-lote-com-delete-manual-do-recibo-expirado) | BAIXA | Lógica de recibo de idempotência copiada em 11 comandos (3 neste lote) com DELETE manual do recibo expirado | [`server/student-portal/admin/account-closure-v1.ts:89-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-closure-v1.ts#L89-L128) |
| [ENX-104](04-codigo-morto-e-enxugamento-parte-2.md#enx-104--baixa--consulta-administrativa-v1-sessions-não-é-usada-pela-interface-e-toma-o-lock-exclusivo-do-ano) | BAIXA | Consulta administrativa V1 'sessions' não é usada pela interface e toma o lock exclusivo do ano | [`server/student-portal/admin/api-v1.ts:180-208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L180-L208) |
| [ENX-105](04-codigo-morto-e-enxugamento-parte-2.md#enx-105--baixa--comandos-birth-writebirth-batch-sempre-recusados-seguem-no-contrato-só-para-fixtures-reexportação-e-comentário-soltos-em-api-v1) | BAIXA | Comandos birth-write/birth-batch, sempre recusados, seguem no contrato só para fixtures; reexportação e comentário soltos em api-v1 | [`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362) |
| [ENX-106](04-codigo-morto-e-enxugamento-parte-2.md#enx-106--baixa--adaptador-sql-unsafe-begin-op--optx-reescrito-à-mão-em-vez-de-usar-boundsqlv1) | BAIXA | Adaptador SQL `{unsafe, begin: (op) => op(tx)}` reescrito à mão em vez de usar boundSqlV1 | [`server/student-portal/admin/closing-preview-v2.ts:27-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/closing-preview-v2.ts#L27-L30) |
| [ENX-107](04-codigo-morto-e-enxugamento-parte-2.md#enx-107--baixa--consultas-v1-accounts-e-sessions-e-sessionservicev1readrevocationscope-sem-consumidor-o-adm-usa-accounts-read-e-sessions-read-v2) | BAIXA | Consultas V1 'accounts' e 'sessions' e SessionServiceV1.readRevocationScope sem consumidor: o ADM usa 'accounts-read' e 'sessions-read' V2 | [`server/student-portal/admin/queries-v1.ts:44-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L44-L172) |
| [ENX-108](04-codigo-morto-e-enxugamento-parte-2.md#enx-108--baixa--filtros-repetidos-aclosed_at-is-null-junto-de-enrolled_account_sql_v1-que-já-o-contém-e-a-revalidação-em-js-do-que-o-sql-já-filtrou) | BAIXA | Filtros repetidos: `a.closed_at IS NULL` junto de ENROLLED_ACCOUNT_SQL_V1 (que já o contém) e a revalidação em JS do que o SQL já filtrou | [`server/student-portal/admin/queries-v1.ts:155-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L155-L160) |
| [ENX-109](04-codigo-morto-e-enxugamento-parte-2.md#enx-109--baixa--readadminhealthv1-faz-uma-consulta-por-escopo-em-publication_job-que-nunca-altera-o-status-subconjunto-do-health-de-manutenção-e-lê-uma-tabela-legada-congelada) | BAIXA | readAdminHealthV1 faz uma consulta por escopo em publication_job que nunca altera o status (subconjunto do health de manutenção) e lê uma tabela legada congelada | [`server/student-portal/admin/queries-v1.ts:295-314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L295-L314) |
| [ENX-110](04-codigo-morto-e-enxugamento-parte-2.md#enx-110--baixa--fluxo-de-recibo-idempotente-ler-apagar-o-expirado-recusar-outro-digest-responder-replay-repetido-em-8-comandos-e-reimplementado-em-mais-2-helpers-school-bells-v1-e-school-calendar-v1-são-quase-idênticos) | BAIXA | Fluxo de recibo idempotente (ler, apagar o expirado, recusar outro digest, responder replay) repetido em 8 comandos e reimplementado em mais 2 helpers; school-bells-v1 e school-calendar-v1 são quase idênticos | [`server/student-portal/admin/school-bells-v1.ts:39-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-bells-v1.ts#L39-L100) |
| [ENX-111](04-codigo-morto-e-enxugamento-parte-2.md#enx-111--baixa--regra-de-validade-efetiva-da-sessão-implementada-três-vezes-js-no-sessions-read-sql-no-overview-js-na-verificação-real) | BAIXA | Regra de validade efetiva da sessão implementada três vezes (JS no sessions-read, SQL no overview, JS na verificação real) | [`server/student-portal/admin/sessions-read-v2.ts:121-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L121-L157) |
| [ENX-112](04-codigo-morto-e-enxugamento-parte-2.md#enx-112--baixa--leitura-settings-overrides-arquivo-inteiro-sem-consumidor-real-substituída-por-customizations-read) | BAIXA | Leitura 'settings-overrides' (arquivo inteiro) sem consumidor real, substituída por 'customizations-read' | [`server/student-portal/admin/settings-overrides-v1.ts:1-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/settings-overrides-v1.ts#L1-L94) |
| [ENX-113](04-codigo-morto-e-enxugamento-parte-2.md#enx-113--baixa--código-de-produção-da-autenticação-do-portal-e-do-coletor-usado-só-por-testes) | BAIXA | Código de produção da autenticação do Portal e do coletor usado só por testes | [`server/student-portal/auth/auth-service-v1.ts:438-460`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L438-L460) |
| [ENX-114](04-codigo-morto-e-enxugamento-parte-2.md#enx-114--baixa--authservicev1-resposta-de-rate-limit-do-burst-e-o-cálculo-de-riskpassed-repetidos-literalmente) | BAIXA | AuthServiceV1: resposta de rate-limit do burst e o cálculo de riskPassed repetidos literalmente | [`server/student-portal/auth/auth-service-v1.ts:473-482`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L473-L482) |
| [ENX-115](04-codigo-morto-e-enxugamento-parte-2.md#enx-115--baixa--sessionservicev1revocationscope-duplica-o-sql-de-accountsscopeversionv1-e-repete-o-texto-do-predicado-no-tipo-e-no-valor) | BAIXA | SessionServiceV1.revocationScope duplica o SQL de accountsScopeVersionV1 e repete o texto do predicado no tipo e no valor | [`server/student-portal/auth/session-service-v1.ts:79-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L79-L113) |
| [ENX-116](04-codigo-morto-e-enxugamento-parte-2.md#enx-116--baixa--modo-mensal-month-da-rota-de-frequência-não-é-usado-pelo-portal-só-por-testes) | BAIXA | Modo mensal '?month=' da rota de Frequência não é usado pelo Portal (só por testes) | [`server/student-portal/composition/frequency-v2.ts:102-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L102-L148) |
| [ENX-117](04-codigo-morto-e-enxugamento-parte-2.md#enx-117--baixa--self-v1-gate-de-serviço-monta-uma-response-só-para-testar-se-é-verdadeira-e-a-consulta-de-turma-da-sessão-está-duplicada) | BAIXA | self-v1: gate de serviço monta uma Response só para testar se é verdadeira, e a consulta de turma da sessão está duplicada | [`server/student-portal/composition/self-v1.ts:97-267`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L97-L267) |
| [ENX-118](04-codigo-morto-e-enxugamento-parte-2.md#enx-118--baixa--guardas-de-origemhost-copiadas-em-quatro-handlers-e-comparação-fixa-do-domínio-de-produção-repetida-apesar-de-validateenv-já-garantir) | BAIXA | Guardas de origem/host copiadas em quatro handlers e comparação fixa do domínio de produção repetida apesar de validateEnv já garantir | [`server/student-portal/http/admin/handler-v1.ts:29-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L29-L48) |
| [ENX-119](04-codigo-morto-e-enxugamento-parte-2.md#enx-119--baixa--adaptador-adm-do-portal-verifica-a-sessão-duas-vezes-por-requisição-a-segunda-chamada-só-troca-o-rótulo-de-capability) | BAIXA | Adaptador ADM do Portal verifica a sessão duas vezes por requisição; a segunda chamada só troca o rótulo de capability | [`server/student-portal/http/admin/handler-v1.ts:65-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L65-L160) |
| [ENX-120](04-codigo-morto-e-enxugamento-parte-2.md#enx-120--baixa--leitura-limitada-de-corpo-json-reimplementada-em-duas-rotas-do-portal-embora-readboundedjson-já-exista) | BAIXA | Leitura limitada de corpo JSON reimplementada em duas rotas do Portal, embora readBoundedJson já exista | [`server/student-portal/http/auth/handler-v1.ts:49-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/auth/handler-v1.ts#L49-L82) |
| [ENX-121](04-codigo-morto-e-enxugamento-parte-2.md#enx-121--baixa--academiceligibilityreaderpostgresv1readcurrent-e-a-porta-academiceligibilityportv1-são-usadas-só-por-testes-a-produção-passa-a-mesma-transação-duas-vezes) | BAIXA | AcademicEligibilityReaderPostgresV1.readCurrent e a porta AcademicEligibilityPortV1 são usadas só por testes; a produção passa a mesma transação duas vezes | [`server/student-portal/integration/lifecycle/academic-eligibility-v1.ts:19-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/lifecycle/academic-eligibility-v1.ts#L19-L57) |
| [ENX-122](04-codigo-morto-e-enxugamento-parte-2.md#enx-122--baixa--prelúdio-de-transação-de-leitura-de-saúde-isolamento-e-timeouts-copiado-em-quatro-lugares-embora-o-helper-boundedhealthtransactionv1-já-exista) | BAIXA | Prelúdio de transação de leitura de saúde (isolamento e timeouts) copiado em quatro lugares, embora o helper boundedHealthTransactionV1 já exista | [`server/student-portal/observability/capacity-v1.ts:13-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/capacity-v1.ts#L13-L16) |
| [ENX-123](04-codigo-morto-e-enxugamento-parte-2.md#enx-123--baixa--fila-legada-publication_job-está-congelada-desde-o-cutover-mas-continua-consultada-pela-saúde-do-sistema-recebe-updates-sem-efeito-e-aparece-como-métrica-fixa) | BAIXA | Fila legada publication_job está congelada desde o cutover, mas continua consultada pela Saúde do sistema, recebe UPDATEs sem efeito e aparece como métrica fixa | [`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84) |
| [ENX-124](04-codigo-morto-e-enxugamento-parte-2.md#enx-124--baixa--saúde-de-manutenção-monitora-a-fila-legada-publication_job-desativada-desde-a-publicação-scoped-v2) | BAIXA | Saúde de manutenção monitora a fila legada publication_job, desativada desde a publicação scoped-v2 | [`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84) |
| [ENX-125](04-codigo-morto-e-enxugamento-parte-2.md#enx-125--baixa--métrica-student-portal-db-lifecycle-v1-e-operação-publication-mantidas-só-para-testes-embora-não-sejam-mais-emitidas) | BAIXA | Métrica 'student-portal-db-lifecycle-v1' e operação 'publication' mantidas só para testes, embora não sejam mais emitidas | [`server/student-portal/observability/metrics-v1.ts:130-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L130-L140) |
| [ENX-126](04-codigo-morto-e-enxugamento-parte-2.md#enx-126--baixa--sete-emissores-de-métrica-idênticos-safeparse--trysink-poderiam-ser-uma-única-função-genérica) | BAIXA | Sete emissores de métrica idênticos (safeParse + try/sink) poderiam ser uma única função genérica | [`server/student-portal/observability/metrics-v1.ts:256-332`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L256-L332) |
| [ENX-127](04-codigo-morto-e-enxugamento-parte-2.md#enx-127--baixa--métodos-da-porta-de-persistência-sem-uso-em-produção-compareandsetsettings-enqueuepublication-appendrevision-insertaccount-findbylink-findsessionbyhash-withportalpersistencev1) | BAIXA | Métodos da porta de persistência sem uso em produção (compareAndSetSettings, enqueuePublication, appendRevision, insertAccount, findByLink, findSessionByHash, withPortalPersistenceV1) | [`server/student-portal/persistence/postgres-persistence-v1.ts:616-679`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L616-L679) |
| [ENX-128](04-codigo-morto-e-enxugamento-parte-2.md#enx-128--baixa--adaptador-bound-com-begin-falso-repetido-em-10-lugares-só-para-obter-um-studentportaltransaction) | BAIXA | Adaptador "bound" com begin falso repetido em 10 lugares só para obter um StudentPortalTransaction | [`server/student-portal/persistence/postgres-persistence-v1.ts:844-851`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L844-L851) |
| [ENX-129](04-codigo-morto-e-enxugamento-parte-2.md#enx-129--baixa--retrato-integridade-verificada-duas-vezes-sha-256-e-formato-e-bytes-copiados-três-vezes) | BAIXA | Retrato: integridade verificada duas vezes (SHA-256 e formato) e bytes copiados três vezes | [`server/student-portal/photos/read-v1.ts:29-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/read-v1.ts#L29-L52) |
| [ENX-130](04-codigo-morto-e-enxugamento-parte-2.md#enx-130--baixa--fila-legada-publication_job-sem-escritor-desde-o-cutover-v2-mas-cada-mudança-de-política-ainda-faz-update-nela) | BAIXA | Fila legada publication_job sem escritor desde o cutover V2, mas cada mudança de política ainda faz UPDATE nela | [`server/student-portal/policies/policy-service-v1.ts:474-485`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L474-L485) |
| [ENX-131](04-codigo-morto-e-enxugamento-parte-2.md#enx-131--baixa--código-de-produção-usado-só-por-testes-initializedefaultsdefaults-v1-e-selfprojectionreaderv1readreadauthorized) | BAIXA | Código de produção usado só por testes: initializeDefaults/defaults-v1 e SelfProjectionReaderV1.read/readAuthorized | [`server/student-portal/policies/policy-service-v1.ts:573-594`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L573-L594) |
| [ENX-132](04-codigo-morto-e-enxugamento-parte-2.md#enx-132--baixa--fluxo-de-decisão-de-publicação-duplicado-entre-inheritpublicationv1-e-scopedpublicationservicev2command-e-recibo-de-idempotência-repetido-em-11-arquivos) | BAIXA | Fluxo de decisão de publicação duplicado entre inheritPublicationV1 e ScopedPublicationServiceV2.command, e recibo de idempotência repetido em 11 arquivos | [`server/student-portal/publication/publication-inheritance-v1.ts:27-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-inheritance-v1.ts#L27-L89) |
| [ENX-133](04-codigo-morto-e-enxugamento-parte-2.md#enx-133--baixa--publicationservicev1-leitura-legada-de-publicação-v1-inalcançável-em-produção-junto-com-os-helpers-de-state-v1-que-só-ele-usa) | BAIXA | PublicationServiceV1 (leitura legada de publicação V1) inalcançável em produção, junto com os helpers de state-v1 que só ele usa | [`server/student-portal/publication/publication-service-v1.ts:13-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-service-v1.ts#L13-L69) |
| [ENX-134](04-codigo-morto-e-enxugamento-parte-2.md#enx-134--baixa--compatibilidade-com-schemas-antigos-via-to_jsonbrow-para-colunas-que-já-existem-inherit_version-assessment_names-e-comentáriofallback-obsoletos-em-readstudentkeyv2) | BAIXA | Compatibilidade com schemas antigos via to_jsonb(row) para colunas que já existem (inherit_version, assessment_names) e comentário/fallback obsoletos em readStudentKeyV2 | [`server/student-portal/publication/release-selection-v1.ts:13-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/release-selection-v1.ts#L13-L23) |
| [ENX-135](04-codigo-morto-e-enxugamento-parte-2.md#enx-135--baixa--withportalpersistencev1-é-export-de-produção-usado-somente-por-migrationspostgrests) | BAIXA | withPortalPersistenceV1 é export de produção usado somente por migrations.postgres.ts | [`server/student-portal/runtime/database-v1.ts:106-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/database-v1.ts#L106-L114) |
| [ENX-136](04-codigo-morto-e-enxugamento-parte-2.md#enx-136--baixa--checagens-de-origem-host-e-encaminhamento-duplicadas-entre-portalrequestoriginallowedv1-e-portaldocumentnavigationallowedv1) | BAIXA | Checagens de origem, host e encaminhamento duplicadas entre portalRequestOriginAllowedV1 e portalDocumentNavigationAllowedV1 | [`server/student-portal/runtime/http-v1.ts:75-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L75-L132) |
| [ENX-137](04-codigo-morto-e-enxugamento-parte-2.md#enx-137--baixa--contrato-de-diagnóstico-do-navegador-exige-areareleasecorrelationid-que-o-único-receptor-ignora-áreas-gradebook-e-platform-não-têm-emissor) | BAIXA | Contrato de diagnóstico do navegador exige area/release/correlationId que o único receptor ignora; áreas 'gradebook' e 'platform' não têm emissor | [`shared/frontend-diagnostic-v1.ts:4-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/frontend-diagnostic-v1.ts#L4-L50) |
| [ENX-138](04-codigo-morto-e-enxugamento-parte-2.md#enx-138--baixa--modelo-de-entidades-e-resumo-de-lote-v1-pré-613-calculados-em-produção-mas-lidos-só-por-testes) | BAIXA | Modelo de entidades e resumo de lote V1 (pré-#613) calculados em produção mas lidos só por testes | [`shared/gradebook-contracts/imports/import-contract-v1.ts:29-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-contract-v1.ts#L29-L167) |
| [ENX-139](04-codigo-morto-e-enxugamento-parte-2.md#enx-139--baixa--onedrive-ação-set-folder-statusfolders-e-campos-opcionais-de-registros-antigos-sobrevivem-à-migração-para-sources) | BAIXA | OneDrive: ação 'set-folder', status.folders e campos opcionais "de registros antigos" sobrevivem à migração para sources | [`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:20-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L20-L180) |
| [ENX-140](04-codigo-morto-e-enxugamento-parte-2.md#enx-140--baixa--analytics-v6-opções-includelearningincludestudentdimensions-sempre-ligadas-pelo-único-cliente-summarypartial-fixo-em-0-e-includerawsum-sempre-true) | BAIXA | Analytics V6: opções 'includeLearning'/'includeStudentDimensions' sempre ligadas pelo único cliente, 'summary.partial' fixo em 0 e 'includeRawSum' sempre true | [`shared/gradebook-contracts/performance/performance-analytics-v6.ts:42-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L42-L305) |
| [ENX-141](04-codigo-morto-e-enxugamento-parte-2.md#enx-141--baixa--ranking-do-painel-v5-implementado-duas-vezes-no-construtor-do-servidor-e-de-novo-na-validação-do-contrato) | BAIXA | Ranking do painel V5 implementado duas vezes: no construtor do servidor e de novo na validação do contrato | [`shared/gradebook-contracts/performance/performance-dashboard-v5.ts:168-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-dashboard-v5.ts#L168-L204) |
| [ENX-142](04-codigo-morto-e-enxugamento-parte-2.md#enx-142--baixa--transportes-http-v3-analysis-v4-term-comparison-e-a-operação-v2-matrix-não-têm-cliente-o-painel-usa-só-v5v6) | BAIXA | Transportes HTTP V3 (analysis), V4 (term-comparison) e a operação V2 'matrix' não têm cliente: o painel usa só V5/V6 | [`shared/gradebook-contracts/performance/performance-term-comparison-v4.ts:194-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-term-comparison-v4.ts#L194-L232) |
| [ENX-143](04-codigo-morto-e-enxugamento-parte-2.md#enx-143--baixa--mapa-de-células-e-semântica-de-source_contract_v1v2-não-são-lidos-pelo-leitor-real-que-repete-os-mesmos-endereços-à-mão) | BAIXA | Mapa de células e semântica de SOURCE_CONTRACT_V1/V2 não são lidos pelo leitor real, que repete os mesmos endereços à mão | [`shared/gradebook-contracts/source/source-contract-v1.ts:4-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v1.ts#L4-L153) |
| [ENX-144](04-codigo-morto-e-enxugamento-parte-2.md#enx-144--baixa--source-values-contract-v5ts-é-um-arquivo-sem-nenhum-importador-mas-a-documentação-o-trata-como-current-additive) | BAIXA | source-values-contract-v5.ts é um arquivo sem nenhum importador, mas a documentação o trata como CURRENT-ADDITIVE | [`shared/gradebook-contracts/source/source-values-contract-v5.ts:1-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-values-contract-v5.ts#L1-L18) |
| [ENX-145](04-codigo-morto-e-enxugamento-parte-2.md#enx-145--baixa--normalizador-de-nome-de-disciplina-idêntico-a-normalizestudentnamev1-e-catálogo-das-12-disciplinas-mantido-em-dois-contratos) | BAIXA | Normalizador de nome de disciplina idêntico a normalizeStudentNameV1 e catálogo das 12 disciplinas mantido em dois contratos | [`shared/gradebook-contracts/source/subject-abbreviations-v1.ts:9-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/subject-abbreviations-v1.ts#L9-L36) |
| [ENX-146](04-codigo-morto-e-enxugamento-parte-2.md#enx-146--baixa--eligibility-v1-a-regra-eligibleexitunresolved-está-escrita-duas-vezes-no-mesmo-arquivo-e-as-vinculações-são-validadas-até-três-vezes) | BAIXA | eligibility-v1: a regra eligible/exit/unresolved está escrita duas vezes no mesmo arquivo e as vinculações são validadas até três vezes | [`shared/gradebook-contracts/student-portal/eligibility-v1.ts:9-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/eligibility-v1.ts#L9-L85) |
| [ENX-147](04-codigo-morto-e-enxugamento-parte-2.md#enx-147--baixa--prazo-com-abortsignal-genérico-healthdeadlinev1-reimplementado-no-desempenho-e-no-bootstrap-do-centro) | BAIXA | Prazo com AbortSignal genérico (healthDeadlineV1) reimplementado no Desempenho e no bootstrap do Centro | [`shared/health-io-v1.ts:3-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/health-io-v1.ts#L3-L30) |
| [ENX-148](04-codigo-morto-e-enxugamento-parte-2.md#enx-148--baixa--capacidades-sem-uso-platformhealthread-platformauditread-campo-requiredrole-fixo-e-documentação-de-saúde-desatualizada) | BAIXA | Capacidades sem uso (platform.health.read, platform.audit.read), campo requiredRole fixo e documentação de Saúde desatualizada | [`shared/platform-contract.ts:8-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-contract.ts#L8-L57) |
| [ENX-149](04-codigo-morto-e-enxugamento-parte-2.md#enx-149--baixa--tipo-reconciliationresponsev1-escrito-à-mão-duplica-o-schema-zod-da-mesma-resposta) | BAIXA | Tipo ReconciliationResponseV1 escrito à mão duplica o schema zod da mesma resposta | [`shared/student-identity/reconciliation-v1.ts:240-508`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-v1.ts#L240-L508) |
| [ENX-150](04-codigo-morto-e-enxugamento-parte-2.md#enx-150--baixa--esquema-studentidentityresolutionv1-fica-no-código-compartilhado-mas-só-um-helper-de-teste-o-usa) | BAIXA | Esquema studentIdentityResolutionV1 fica no código compartilhado, mas só um helper de teste o usa | [`shared/student-identity/student-identity-v1.ts:26-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/student-identity-v1.ts#L26-L45) |
| [ENX-151](04-codigo-morto-e-enxugamento-parte-2.md#enx-151--baixa--fotos-a-regra-quais-variantes-cada-comando-carrega-está-copiada-em-três-funções-e-as-comparações-de-comandometadados-em-duas) | BAIXA | Fotos: a regra 'quais variantes cada comando carrega' está copiada em três funções, e as comparações de comando/metadados em duas | [`shared/student-photos/admin-http-v1.ts:119-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/admin-http-v1.ts#L119-L133) |
| [ENX-152](04-codigo-morto-e-enxugamento-parte-2.md#enx-152--baixa--leituras-administrativas-substituídas-sem-cliente-em-produção-v1-accounts-v1-sessions-e-v2-settings-overrides) | BAIXA | Leituras administrativas substituídas sem cliente em produção: V1 'accounts', V1 'sessions' e V2 'settings-overrides' | [`shared/student-portal-contracts/admin-read-v2.ts:53-109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L53-L109) |
| [ENX-153](04-codigo-morto-e-enxugamento-parte-2.md#enx-153--baixa--flag-de-compatibilidade-byclass-da-visão-geral-o-único-cliente-sempre-a-envia) | BAIXA | Flag de compatibilidade 'byClass' da Visão geral: o único cliente sempre a envia | [`shared/student-portal-contracts/admin-read-v2.ts:78-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L78-L88) |

## Achados

### ENX-066 · BAIXA · Transportes HTTP de Desempenho v3 e v4 continuam servidos, mas nenhum cliente os chama

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/performance-routes-v1.ts:154-208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L208) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/http/admin-rate-limit-v1.ts:180-183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L180-L183)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L260)<br>[`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L210) |

**Evidência**

`````ts
performance-routes-v1.ts:154-176
async function handlePerformanceTermComparisonV4(payload, env) { if (!hasCurrentPerformanceVersionV1(payload, 4)) return null; ... createPerformanceTermComparisonV4(database).execute(parsed.data) }
async function handlePerformanceAnalysisV3(payload, env) { ... createPerformanceAnalysisV3(database).execute(parsed.data) }
performance-routes-v1.ts:202-208 (lista de handlers com V6, V5, V4, V3, V2).
src/: só existem pedidos com transportVersion 2, 5 e 6 (use-relational-performance-v2.ts:114,195,222,287; use-performance-analytics-v6.ts:31); v3/v4 só aparecem como tipos dos painéis e dentro do dashboard v5 (performance-dashboard-v5.ts:18 usa buildPerformanceAnalysisV3; :261 monta pedido v3 internamente).
server/http/admin-rate-limit-v1.ts:180-183 ainda trata [2,3,4,5,6].
`````

**Problema**

Duas rotas de leitura acadêmica completas (validação, consulta, resposta) estão expostas sem consumidor (critério C4: versões antigas coexistindo). Elas ampliam a superfície autenticada e a manutenção (cada mudança de regra precisa manter v3/v4 coerentes) sem ganho.

**Correção necessária (passo a passo, linha a linha)**

1) performance-routes-v1.ts: remover handlePerformanceTermComparisonV4 e handlePerformanceAnalysisV3 (154-176), tirá-los de CURRENT_PERFORMANCE_HANDLERS_V1 (202-208) e remover os imports das linhas 3-4 e 7-8; versões 3/4 passam a cair em retiredGradebookRequestV1 (410).
2) server/http/admin-rate-limit-v1.ts:182: [2, 5, 6].includes(version).
3) Manter buildPerformanceAnalysisV3 e as funções de comparação usadas pelo dashboard v5/v6. createPerformanceAnalysisV3 (performance-analysis-v3.ts:260) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210) passam a ser usados só por testes (tests/gradebook/performance/*.test.ts, tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts): migrar esses testes para createPerformanceDashboardV5/createPerformanceAnalyticsV6 ou manter as fábricas marcadas como apoio de teste — decisão a registrar.
4) Testes: tests/gradebook/performance-http/performance-routes-v1.test.ts — casos v3/v4 passam a esperar 410.
5) Validação: abrir Desempenho (painel, comparação entre períodos e análise) em produção.

**Ganho**

Menos duas rotas acadêmicas expostas e menos código a manter coerente com o núcleo de cálculo.

**Risco / cuidados da correção**

Baixo: nenhum cliente envia v3/v4; um navegador com bundle antigo recebe 410 e recarrega.

---

### ENX-067 · BAIXA · graphDriveDeltaV1 aceita deltaLink null (varre o OneDrive inteiro), mas a produção nunca passa null

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/graph-drive-v1.ts:220-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/graph-drive-v1.ts#L220-L233) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1111-1120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1111-L1120)<br>[`tests/gradebook/onedrive-sync/graph-drive-v1.test.ts:120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/graph-drive-v1.test.ts#L120) |

**Evidência**

`````ts
graph-drive-v1.ts:220-233:
```
 * Changes since `deltaLink` (or the full current state when absent). ...
export async function graphDriveDeltaV1(
  env: GraphAppEnvV1,
  driveId: string,
  deltaLink: string | null,
  ...
  let next: string =
    deltaLink ?? `/drives/${encodeURIComponent(driveId)}/root/delta?$select=${ITEM_FIELDS_V1}`;
```
O único chamador de produção, server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1111-1120, descarta o null antes: `if (link === null) { await this.resyncSources(now, driveId, false); return; } ... graphDriveDeltaV1(this.env, driveId, link)`. O próprio graph-drive-v1.ts:170-171 avisa que 'asking for a cursor from scratch enumerates the whole OneDrive'. Só tests/gradebook/onedrive-sync/graph-drive-v1.test.ts:120 chama com `null`.
`````

**Problema**

O ramo `deltaLink ?? ...` existe só para teste e documenta, como comportamento suportado, justamente a enumeração completa do drive que o projeto quer evitar: até 500 páginas, depois DeltaResyncRequiredError. Uma chamada futura com null passaria no tipo e dispararia essa varredura cara.

**Correção necessária (passo a passo, linha a linha)**

1) graph-drive-v1.ts:227: mudar a assinatura para `deltaLink: string,`.
2) Linhas 232-233. ANTES: `let next: string = deltaLink ?? `/drives/.../root/delta?$select=${ITEM_FIELDS_V1}`;`. DEPOIS: `let next: string = deltaLink;`.
3) Linhas 220-223: atualizar o comentário para 'Changes since `deltaLink` (a cursor from graphLatestDeltaLinkV1 or a previous delta)'.
4) Se `driveId` ficar sem uso, mantê-lo por compatibilidade de assinatura ou removê-lo, ajustando sync-coordinator-v1.ts:1120.
5) Ajustar tests/gradebook/onedrive-sync/graph-drive-v1.test.ts:120 para passar 'https://graph.microsoft.com/v1.0/drives/d/root/delta?token=t' e validar com esse arquivo de teste e com `npm run verify`. O TypeScript confirma que sync-coordinator-v1.ts:1120 passa `string`, pois `link` é estreitado pelo `if (link === null)` da linha 1114.

**Ganho**

O tipo impede a varredura completa do OneDrive e o código morto sai.

**Risco / cuidados da correção**

Muito baixo.

---

### ENX-068 · BAIXA · Leitores BIFF12/OOXML duplicados entre formula-references, external-link-cache e recalc, já com tabelas de tokens divergentes

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:76-352`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L76-L352) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:127-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L127-L167)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:202-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L202-L250)<br>[`server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts:313-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts#L313-L363)<br>[`server/gradebook/onedrive-sync/links/external-link-cache-v1.ts:77-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/external-link-cache-v1.ts#L77-L87)<br>[`server/gradebook/onedrive-sync/links/external-link-cache-v1.ts:125-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/external-link-cache-v1.ts#L125-L132)<br>[`server/gradebook/onedrive-sync/links/external-link-cache-v1.ts:474-534`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/external-link-cache-v1.ts#L474-L534)<br>[`server/gradebook/onedrive-sync/links/source-values-v1.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/source-values-v1.ts#L24)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L296)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:424-438`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L424-L438) |

**Evidência**

`````ts
Relações do pacote: formula-references-v1.ts:91-109 relationshipsV1 ≈ recalc/workbook-model-v1.ts:150-167 relationshipsV1 (mesmo caminho _rels, mesma resolução de '..').
Livros/XTI/nomes: formula-references-v1.ts:232-254 xlsbBooksV1 (0x0163, 0x0165/0x0166/0x029b, 0x016a, 0x0027) ≈ workbook-model-v1.ts:202-250 workbookPartsV1 (mesmos registros, mesmo laço `16 + i * 12 <= d.length`).
Tamanho de tokens: formula-references-v1.ts:123-175 PTG_SIZE_V1/tokenSizeV1 x recalc/formula-tokens-v1.ts:313-363 READERS_V1 — o recalc lê 0x27 e 0x28 (formula-tokens-v1.ts:346-347 `[0x27, fixedV1(7, ...)], [0x28, fixedV1(7, ...)]`), a tabela de formula-references pula de 0x26 para 0x29 (:135-136).
XLWideString: external-link-cache-v1.ts:125-132, formula-references-v1.ts:216-221, workbook-model-v1.ts:127-134. Coluna A1: external-link-cache-v1.ts:528-534 e :664-695, formula-references-v1.ts:319-352, source-values-v1.ts:24, recalc/recalc-v1.ts:296. Códigos de erro: external-link-cache-v1.ts:77-87 x workbook-model-v1.ts:12-21. Decodificação XML: external-link-cache-v1.ts:474-486 (com entidades numéricas) x formula-references-v1.ts:76-83 (sem).
Efeito da divergência: refresh-links-v1.ts:429 `if (!use?.complete) return false;` — um único token 0x27/0x28 numa fórmula do destino marca tudo como incompleto e liga o preenchimento de buracos de todos os vínculos.
`````

**Problema**

O mesmo formato binário é decodificado por dois conjuntos de funções independentes (um para descobrir as células usadas, outro para recalcular), além de três leitores de string larga, quatro conversores de coluna A1 e dois decodificadores XML. As tabelas já divergem: PtgMemErr/PtgMemNoMem são lidos pelo recálculo, mas tornam 'incompleta' a leitura de uso, o que liga o preenchimento de buracos — justamente o que a documentação diz evitar porque 'regravaria à toa as planilhas dos professores' (NOTAS_ONEDRIVE_SYNC.md:108). Toda correção de formato precisa ser feita em dois lugares.

**Correção necessária (passo a passo, linha a linha)**

Sem criar camada nova, reaproveitar o que já existe no recalc:
1) recalc/workbook-model-v1.ts: exportar relationshipsV1 e workbookPartsV1; em formula-references-v1.ts remover relationshipsV1 (:91-109), wideTextV1 (:216-221), nameTokensV1 (:224-230) e xlsbBooksV1 (:232-254), usando `workbookPartsV1(workbook, await relationshipsV1(pkg, 'xl/workbook.bin'))` (books → part, xti, names[].rgce).
2) recalc/formula-tokens-v1.ts: exportar `formulaTokenSizeV1(rgce, at): number | null` baseada em READERS_V1 (sem lançar), e usá-la em xlsbFormulaRefsV1 no lugar de PTG_SIZE_V1/tokenSizeV1/extendedTokenSizeV1/attributeTokenSizeV1 (:122-175). Isso também passa a aceitar 0x27/0x28.
3) Coluna A1: usar parseA1V1 (já exportada em external-link-cache-v1.ts:528) em formula-references-v1.ts:319-323 (columnNumberV1), source-values-v1.ts:24 e recalc-v1.ts:296; unificar decodeXmlTextV1 (:76-83) com decodeXmlV1 (external-link-cache :474-486, exportando-a).
4) ERROR_TEXT_V1 (external-link-cache :77-87) passa a derivar de ERR_V1 (workbook-model :12-21).
Testes existentes cobrem os dois caminhos: tests/gradebook/onedrive-sync/links-v1.test.ts e recalc-v1.test.ts; acrescentar um caso com fórmula contendo PtgMemNoMem para confirmar `complete: true`. Validar com vitest nesses dois arquivos.

**Ganho**

Algumas centenas de linhas a menos, uma única tabela de tokens e de registros e fim da divergência que liga o preenchimento de buracos desnecessariamente.

**Risco / cuidados da correção**

Médio: parsing binário; mitigado pelos testes de vínculos/recálculo que comparam com arquivos do Excel.

---

### ENX-069 · BAIXA · Regras de vínculos duplicadas no coordenador (pasta escolhida e marcação de removido)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:373-425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L373-L425) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:612-623`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L612-L623)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1412-1421`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1412-L1421) |

**Evidência**

`````ts
link-rules-v1.ts:417-425 (linkTargetOfV1) tem o mesmo corpo que sync-coordinator-v1.ts:1413-1421 (sourceOfV1):
```ts
421  const own = targets[item.id];
422  if (own?.kind === 'file') return own;
423  const folder = item.parentId === null ? undefined : targets[item.parentId];
424  return folder?.kind === 'folder' ? folder : null;
```
link-rules-v1.ts:375-380 (observedLinkFileV1, ramo removido) repete o objeto de sync-coordinator-v1.ts:617-622 (applyLinkListing):
```ts
{ ...current, removed: true, state: current.state === 'working' ? 'working' : 'idle', dueAt: null }
```
`````

**Problema**

linkTargetOfV1 (link-rules-v1.ts:417-425) e sourceOfV1 (sync-coordinator-v1.ts:1413-1421) têm o mesmo corpo: o item escolhido por si mesmo ou pela pasta-mãe. A marcação de 'removido' aparece em três variantes:
- observedLinkFileV1 (link-rules-v1.ts:375-380);
- applyLinkListing (sync-coordinator-v1.ts:617-622), com o mesmo objeto da anterior;
- 'links-remove-target' (sync-coordinator-v1.ts:559), só com `removed: true`.
Mudar a regra num lugar, por exemplo para limpar pendingLinks ao remover, não muda os outros. O ganho é pequeno, de cerca de 15 linhas.

**Correção necessária (passo a passo, linha a linha)**

1) link-rules-v1.ts. Extrair e exportar:
```ts
/** A workbook that left the chosen folders: a running refresh still ends; nothing else is due. */
export function removedLinkFileV1(file: LinkFileV1): LinkFileV1 {
  return { ...file, removed: true, state: file.state === 'working' ? 'working' : 'idle', dueAt: null };
}
```
Usar em link-rules-v1.ts:375-380 (`return removedLinkFileV1(current);`), em sync-coordinator-v1.ts:617-622 (`this.saveLinkFile(removedLinkFileV1(file));`) e em sync-coordinator-v1.ts:559 (`this.saveLinkFile(removedLinkFileV1(file));`). O efeito é o mesmo para um arquivo em 'working', porque nextLinkWakeV1 e linkFilesToStartV1 ignoram os removidos. Acrescentar o import na lista de sync-coordinator-v1.ts:31-45.
2) link-rules-v1.ts:416-425. Tornar a regra genérica:
```ts
export function chosenOfV1<T extends { readonly kind: 'folder' | 'file' }>(
  item: { readonly id: string; readonly parentId: string | null },
  chosen: Readonly<Record<string, T>>,
): T | null {
  const own = chosen[item.id];
  if (own?.kind === 'file') return own;
  const folder = item.parentId === null ? undefined : chosen[item.parentId];
  return folder?.kind === 'folder' ? folder : null;
}
export const linkTargetOfV1 = (item: { id: string; parentId: string | null }, targets: Readonly<Record<string, LinkTargetV1>>) => chosenOfV1(item, targets);
```
Em sync-coordinator-v1.ts:1412-1421: `export const sourceOfV1 = (item: Pick<DriveWorkbookV1, 'id' | 'parentId'>, sources: Record<string, SourceV1>) => chosenOfV1(item, sources);`.
Os nomes exportados continuam, porque são usados em:
- sync-coordinator-v1.ts:34 (import) e :642 (linkTargetOfV1);
- sync-coordinator-v1.ts:1081 (sourceOfV1);
- tests/gradebook/onedrive-sync/links-v1.test.ts:27 e 1424-1426;
- tests/gradebook/onedrive-sync/relation-sync-v1.test.ts:24 e 293-296.
3) Validar com `npx vitest run tests/gradebook/onedrive-sync/links-v1.test.ts tests/gradebook/onedrive-sync/relation-sync-v1.test.ts` e com `npx tsc --noEmit`.

**Ganho**

Uma regra em um só lugar e cerca de 15 linhas a menos.

**Risco / cuidados da correção**

Nenhum. O comportamento é o mesmo.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe, mas a correção deixou para 'conferir com Grep' os pontos que referenciam o código. Os dois nomes são importados por testes e usados pelo coordenador, e há uma terceira variante da marcação de 'removido' que não foi citada. Completo a lista de referências abaixo.

</details>

---

### ENX-070 · BAIXA · Exports, opções e parâmetros sem uso no motor de vínculos

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:794-796`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L794-L796) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1079`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1079)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1009-1010`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1009-L1010)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:49-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L49-L52)<br>[`server/gradebook/onedrive-sync/links/link-rules-v1.ts:184-190`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L184-L190)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:680`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L680)<br>[`tests/gradebook/onedrive-sync/links-v1.test.ts:1364-1365`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/links-v1.test.ts#L1364-L1365) |

**Evidência**

`````ts
Grep no repositório inteiro (server, src, workers, tests, scripts, docs):
- functions-v1.ts:794-796 `export const supportedFunctionsV1 = …` não é usado em lugar nenhum, embora o comentário diga 'for the panel and the documentation'.
- recalc-v1.ts:1079 `export { ERR_V1 };` não tem nenhum import. O teste importa só recalculateLinkedCellsV1, LinkCachesV1 e RecalcReportV1.
- refresh-links-v1.ts:49-52 `export type DestinationLinksV1` não é usado, e readDestinationLinksV1 (179) tem outro tipo de retorno.
- recalc-v1.ts:1009-1010 `readonly traceAll?: boolean;` nunca é passado. Nenhum chamador nem teste o usa (965, 969, 1071).
- link-rules-v1.ts:184-190. O parâmetro `enabled` de linkFilesToStartV1 é sempre `true` em produção (sync-coordinator-v1.ts:680), e o coordenador já confere `this.linkSettings().enabled` na linha 676. Só o teste (links-v1.test.ts:1365) passa false.
`````

**Problema**

São APIs e ramos sem consumidor que aumentam a superfície a manter e a ler. `traceAll`, que existe para investigação local, fica no caminho de produção sem nunca ser usado.

**Correção necessária (passo a passo, linha a linha)**

1) functions-v1.ts:794-796. Apagar supportedFunctionsV1 e o comentário.
2) recalc-v1.ts:1079. Apagar `export { ERR_V1 };`. O import da linha 10 continua, porque é usado em 701-708.
3) refresh-links-v1.ts:49-52. Apagar DestinationLinksV1.
4) recalc-v1.ts:1009-1010, 961-978 e 1071. Remover `traceAll`. reasonsV1 perde o parâmetro `traceAll` e passa a usar `const limit = 5;`. A chamada fica `...reasonsV1(result.failed, units, model)`.
5) link-rules-v1.ts:184-190. Remover o parâmetro e a linha 190:
ANTES: `export function linkFilesToStartV1(files, now, enabled: boolean, max = LINK_PARALLEL_V1) { if (!enabled) return []; …`
DEPOIS: `export function linkFilesToStartV1(files: readonly LinkFileV1[], now: number, max = LINK_PARALLEL_V1): LinkFileV1[] { …`
Ajustar sync-coordinator-v1.ts:680 para `linkFilesToStartV1(this.linkFiles(), now)` e tests/gradebook/onedrive-sync/links-v1.test.ts:1364-1365, tirando o `true` e apagando a asserção com `false`.
6) `proveAll` (1012 e 1031) fica, porque é usado pelo teste 'one formula per function'.
7) Validar com `npx tsc --noEmit` (ou o lint do projeto), vitest de links-v1 e recalc-v1, e `npm run verify`.

**Ganho**

Menos código e uma API mais clara no motor de vínculos.

**Risco / cuidados da correção**

Nenhum. Nada em produção usa esses itens.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado por Grep no repositório inteiro (server, src, workers, tests, scripts, docs). supportedFunctionsV1 não tem uso e também está na lista de código morto. `export { ERR_V1 }` (recalc-v1.ts:1079) não tem import. DestinationLinksV1 (refresh-links-v1.ts:49-52) não é usado. traceAll nunca é passado. linkFilesToStartV1 recebe sempre `true` em produção (sync-coordinator-v1.ts:680), logo depois da checagem de `this.linkSettings().enabled` (676), e só links-v1.test.ts:1365 passa false. A lista de ajustes em chamadores e testes está completa.

</details>

---

### ENX-071 · BAIXA · rewrittenRecordV1 reinterpreta o tamanho do valor salvo sem tratar a string nula, embora a posição já seja conhecida pelo modelo

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:748-788`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L748-L788) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:39-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L39-L50)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:127-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L127-L134)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:314-327`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L314-L327) |

**Evidência**

`````ts
recalc-v1.ts:749-754 e 777:
```ts
749 function storedValueSizeV1(recordType: number, data: Uint8Array): number {
750   if (recordType === 0x09) return 8;
751   if (recordType === 0x08)
752     return 4 + 2 * new DataView(data.buffer, data.byteOffset + 8, 4).getUint32(0, true);
777  const tail = data.subarray(8 + storedValueSizeV1(formula.recordType, data));
```
workbook-model-v1.ts:130 trata a contagem 0xFFFFFFFF (string nula) como texto vazio, terminando em at+4, mas storedValueSizeV1 calcularia 4 + 2*0xFFFFFFFF. Em workbook-model-v1.ts:318-325, o modelo já sabe onde o valor termina: `rgceBoundsV1(d, valueEnd + 2)` e `rgceStart: start + rgce.start`. Um Grep mostra que `recordType` só é usado em storedValueSizeV1.
`````

**Problema**

Há dois parsers para o mesmo campo, e eles discordam num caso de borda. Se um BrtFmlaString viesse com string nula, o recálculo descartaria flags e fórmula ao regravar a célula e produziria um registro corrompido. É improvável pela especificação, mas a correção também simplifica o código.

**Correção necessária (passo a passo, linha a linha)**

1) recalc-v1.ts:776-777. O resto do registro, isto é, grbitFlags, cce, rgce e os dados extras, começa 6 bytes antes de rgceStart:
ANTES:
```ts
const data = bytes.subarray(formula.dataStart, formula.dataEnd);
const tail = data.subarray(8 + storedValueSizeV1(formula.recordType, data));
```
DEPOIS:
```ts
const data = bytes.subarray(formula.dataStart, formula.dataEnd);
const tail = bytes.subarray(formula.rgceStart - 6, formula.dataEnd); // flags (2) + cce (4) + rgce…
```
2) recalc-v1.ts:748-754. Apagar storedValueSizeV1.
3) workbook-model-v1.ts:40-41 e 320. Apagar o campo `recordType`, que fica sem uso, ou trocá-lo por `valueEnd` explícito se preferir ler assim.
4) Validar com vitest de recalc-v1.test.ts. O teste que confere os valores gravados célula a célula com o SheetJS cobre a regravação de números e textos.

**Ganho**

Uma função e um campo a menos, e a regravação passa a usar os mesmos limites que o leitor.

**Risco / cuidados da correção**

Baixo. A regravação é coberta pelos testes com planilhas geradas pelo Excel.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Como rgceStart = start + valueEnd + 6 (workbook-model-v1.ts:318-325), `bytes.subarray(formula.rgceStart - 6, formula.dataEnd)` é exatamente o resto do registro nos quatro tipos, com valor de 8, 4+2n ou 1 byte. Também trata a string nula do mesmo jeito que o leitor (wideV1, linha 130). Pelo Grep, recordType só é usado em storedValueSizeV1. A simplificação é real, e a regravação é coberta pelos testes com planilhas geradas pelo Excel. Severidade baixa adequada.

</details>

---

### ENX-072 · BAIXA · Ramos inalcançáveis e partes do pacote descompactadas de novo sem necessidade

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1014-1017`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1014-L1017) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:659-660`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L659-L660)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:179-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L179-L196)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:346-348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L346-L348) |

**Evidência**

`````ts
recalc-v1.ts:1014-1017:
```ts
1014  if (!(await readZipEntryV1(input.pkg, 'xl/workbook.bin')))
1015    return nothingRecalculatedV1('only .xlsb files are recalculated');
1016  const model = await readWorkbookModelV1(input.pkg);
1017  if (!model) return nothingRecalculatedV1('workbook could not be read');
```
readWorkbookModelV1 (workbook-model-v1.ts:347-348) lê o mesmo workbook.bin e só devolve null quando ele não existe. Por isso a linha 1017 nunca dispara, e 'workbook could not be read' nem tem tradução em REASONS_PT_V1. O workbook.bin é inflado e passa pelo CRC duas vezes.
refresh-links-v1.ts:659-660:
```ts
659  const content = await readZipEntryV1(pkg, link.part);
660  if (!content) return { status: 'same', changed: 0, bytes: null };
```
readDestinationLinksV1 (185-187) já leu essa parte e descartou as ausentes (`if (!content) continue;`). O ramo 660 é inalcançável, e cada parte de vínculo é descompactada duas vezes.
`````

**Problema**

Há duas leituras repetidas de partes do ZIP (descompressão e CRC) e dois ramos mortos que sugerem casos que não existem, gastando CPU sem ganho dentro do orçamento de 30 s da invocação.

**Correção necessária (passo a passo, linha a linha)**

1) recalc-v1.ts:1014-1017.
DEPOIS:
```ts
const model = await readWorkbookModelV1(input.pkg);
if (!model) return nothingRecalculatedV1('only .xlsb files are recalculated');
```
2) refresh-links-v1.ts:43-47. Acrescentar `readonly content: Uint8Array;` em LinkPartV1. Em 193, preencher com `links.push({ part, content, cache, targets: … })`. Em 659-660, usar `const content = link.content;` e apagar o `if (!content)`. Também é preciso ajustar o helper `link()` em tests/gradebook/onedrive-sync/links-v1.test.ts:500-511 com `content: new Uint8Array()`.
3) Validar com vitest de links-v1 e recalc-v1 e com `npm run verify`.

**Ganho**

Menos descompressões por atualização e dois ramos falsos a menos.

**Risco / cuidados da correção**

Muito baixo. O byte de cada parte de vínculo fica na memória durante a atualização, mas ele já estava na memória comprimido e a parte de vínculo é pequena perto das abas.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. readWorkbookModelV1 (workbook-model-v1.ts:346-348) só devolve null quando falta xl/workbook.bin, e isso já foi testado na linha 1014. Por isso a linha 1017 é inalcançável, e 'workbook could not be read' nem tem tradução. readZipEntryV1 (zip-package-v1.ts:118-127) descompacta e confere o CRC a cada chamada, então workbook.bin e cada parte de vínculo são descompactados duas vezes. O `if (!content)` de refresh-links-v1.ts:660 é inalcançável, porque readDestinationLinksV1 (186-187) já descartou as partes ausentes. O único lugar que monta LinkPartV1 à mão é o helper de links-v1.test.ts:500-511, já citado na correção.

</details>

---

### ENX-073 · BAIXA · SourceValuesV1.sheetNames é preenchido e nunca lido em produção

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/source-values-v1.ts:16-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/source-values-v1.ts#L16-L116) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`tests/gradebook/onedrive-sync/links-v1.test.ts:206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/links-v1.test.ts#L206),503 |

**Evidência**

`````ts
source-values-v1.ts:16  readonly sheetNames: readonly string[];
:116  sheetNames: workbook.SheetNames,
Os consumidores de SourceValuesV1 (refresh-links-v1.ts:291,353,386) usam só valueAt e cellsIn. O `sheetNames` lido no módulo é o do cache do vínculo (link.cache.sheetNames), outro tipo. Só os falsos de teste preenchem o campo (tests/gradebook/onedrive-sync/links-v1.test.ts:206,503).
`````

**Problema**

O tipo SourceValuesV1 declara `readonly sheetNames: readonly string[]` (linha 16), e readSourceValuesV1 o preenche com `workbook.SheetNames` (linha 116). Nenhum consumidor lê esse campo: refresh-links-v1.ts (linhas 291, 353 e 386) usa só valueAt e cellsIn, e o sheetNames da linha 486 é o do cache do vínculo (`link.cache.sheetNames`, tipo ExternalLinkCacheV1). Só os falsos de teste o preenchem (tests/gradebook/onedrive-sync/links-v1.test.ts:206 e tests/gradebook/onedrive-sync/recalc-v1.test.ts:352). O campo sem uso aumenta o contrato interno e dá a entender que o refresh consulta a lista de abas da fonte, o que não acontece: a aba ausente é detectada por `valueAt` devolvendo undefined.

**Correção necessária (passo a passo, linha a linha)**

1) source-values-v1.ts: remova a linha 16 (`readonly sheetNames: readonly string[];`) e a linha 116 (`sheetNames: workbook.SheetNames,`).
2) Testes: tire `sheetNames: sheets,` de tests/gradebook/onedrive-sync/links-v1.test.ts:206 (função sourceValues) e `sheetNames: cache.sheetNames,` de tests/gradebook/onedrive-sync/recalc-v1.test.ts:352 (sourceFromCache). NÃO mexa em links-v1.test.ts:503: aquele `sheetNames: []` pertence a um ExternalLinkCacheV1, cujo campo é usado (refresh-links-v1.ts:486, recalc-v1.ts:165-179).
3) Validação: `npx tsc --noEmit` e `npx vitest run tests/gradebook/onedrive-sync/links-v1.test.ts tests/gradebook/onedrive-sync/recalc-v1.test.ts`.

**Ganho**

Contrato interno menor e mais claro.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: O campo realmente não tem consumidor em produção: refresh-links-v1.ts usa só valueAt e cellsIn, e o `sheetNames` lido na linha 486 é o de `link.cache` (ExternalLinkCacheV1). A localização dos falsos de teste, porém, está errada. links-v1.test.ts:503 é um ExternalLinkCacheV1 (`cache: { sheetNames: [] ... }`), não um SourceValuesV1, e tirar esse campo quebraria o tipo do cache. O segundo falso de SourceValuesV1 fica em tests/gradebook/onedrive-sync/recalc-v1.test.ts:352 (sourceFromCache), que o achado não cita.

</details>

---

### ENX-074 · BAIXA · Conversão de endereço A1 implementada três vezes no módulo de vínculos (source-values, external-link-cache, recalc)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/source-values-v1.ts:20-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/source-values-v1.ts#L20-L54) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/gradebook/onedrive-sync/links/external-link-cache-v1.ts:528-534`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/external-link-cache-v1.ts#L528-L534),584-589<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:728-733`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L728-L733) |

**Evidência**

`````ts
source-values-v1.ts:20-26 addressV1: `/^([A-Z]{1,3})(\d+)$/u` + `col = col * 26 + (char.codePointAt(0)! - 64)`. É idêntica a external-link-cache-v1.ts:528-534 parseA1V1, que só difere por lançar erro em vez de devolver null.
source-values-v1.ts:49-54 columnLettersV1: `for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) letters = String.fromCodePoint(65 + ((n - 1) % 26)) + letters;`. O mesmo laço está em external-link-cache-v1.ts:584-589 (a1V1) e em recalc/recalc-v1.ts:728-733 (a1V1).
`````

**Problema**

Três cópias de um mesmo algoritmo (D1). Uma correção futura, como limitar a coluna XFD ou tratar `$A$1`, teria de ser feita em três lugares, com risco de divergência entre o que o cache de vínculo grava e o que a fonte lê.

**Correção necessária (passo a passo, linha a linha)**

1) external-link-cache-v1.ts (que source-values-v1.ts já importa, linha 5): exporte `columnLettersV1` (mova o laço das linhas 584-589) e `tryParseA1V1(ref): {row,col} | null` (o corpo de addressV1). Reescreva parseA1V1 (528-534) como `const at = tryParseA1V1(ref); if (!at) throw new UnsupportedLinkValueError(`cell reference ${ref}`); return at;` e a1V1 (584-589) como `return `${columnLettersV1(col)}${row + 1}`;`.
2) source-values-v1.ts: apague as linhas 19-26 e 49-54. Importe `columnLettersV1, tryParseA1V1` de './external-link-cache-v1' e use tryParseA1V1 na linha 31.
3) recalc/recalc-v1.ts:728-733: apague a1V1 local e importe do external-link-cache-v1 (ou defina `const a1V1 = (r, c) => `${columnLettersV1(c)}${r + 1}``).
4) Validação: tests/gradebook/onedrive-sync/links-v1.test.ts e recalc-v1.test.ts.

**Ganho**

Cerca de 20 linhas a menos e uma única implementação de A1 para leitura e escrita de vínculos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Há três cópias do mesmo algoritmo: addressV1 (source-values-v1.ts:20-26) é idêntica a parseA1V1 (external-link-cache-v1.ts:528-534), que só difere por lançar UnsupportedLinkValueError, e o laço de columnLettersV1 (source-values-v1.ts:49-54) se repete em a1V1 (external-link-cache-v1.ts:584-589) e em recalc/recalc-v1.ts:728-733. columnLettersV1 só é usada dentro de source-values-v1.ts (linha 64), então movê-la para external-link-cache-v1.ts, que source-values-v1 já importa (linha 5), não afeta outros chamadores. recalc-v1.ts já importa de '../external-link-cache-v1' (linha 5). O ganho é pequeno mas real e a severidade baixa é adequada.

</details>

---

### ENX-075 · BAIXA · Regra 'aluno fora da Relação' implementada duas vezes (server-audit e unbound-students); a importação manual a executa em dobro

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/server-audit-v1.ts:157-284`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L157-L284) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/application/import/unbound-students-v1.ts:9-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L9-L46)<br>[`server/gradebook/application/import/unbound-students-v1.ts:78-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L78-L87)<br>[`functions/api/gradebook/import-persistence.ts:165-168`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L165-L168) |

**Evidência**

`````ts
server-audit-v1.ts:227-232 `const numbers = new Set([...offer.trimestres.flatMap((term) => term.alunos.map(([numero]) => numero)), ...(offer.recuperacao ?? []).map(([numero]) => numero)]); return [...numbers].filter((numero) => !relationNames.has(studentKeyV1(offer.turmaCodigo, numero)))` e :270-283 `const present = (row) => !missing.has(row[0]); ... alunos: term.alunos.filter(present) ... recuperacao: offer.recuperacao?.filter(present)`.
server/gradebook/application/import/unbound-students-v1.ts:16-46 dropUnboundStudentsV1 repete o mesmo cálculo (mesmo Set de números de trimestres + recuperação, mesmo filtro de linhas), com outro formato de chave (:9 `${classCode}:${number}` contra `${classCode}|${number}`) e um conversor só para isso (:78-87 boundStudentsFromNamesV1).
functions/api/gradebook/import-persistence.ts:166-167 `const dropped = dropUnboundStudentsV1(canonical, boundStudentsFromNamesV1(relation)); const held = holdManualNameMismatchesV1(dropped.request, relation);` — holdManualNameMismatchesV1 chama holdNameMismatchesV1 (unbound-students-v1.ts:66), que roda studentsNotInRelationV1 de novo sobre o pedido já filtrado.
`````

**Problema**

A mesma regra acadêmica (tirar do pedido o aluno que a Relação não tem na turma, mantendo a turma inteira ausente para o banco recusar) existe em dois núcleos, com chaves diferentes, contrariando 'uma regra em um único núcleo' (AGENTS.md). Qualquer ajuste futuro (ex.: tratar situação 6/7) precisa ser feito nos dois lugares, com risco de a leitura do OneDrive e a importação manual divergirem. Na importação manual a verificação ainda roda duas vezes.

**Correção necessária (passo a passo, linha a linha)**

Manter holdNameMismatchesV1 (server-audit-v1.ts) como núcleo único e derivar os avisos da importação manual dos itens que ele já produz:
1) unbound-students-v1.ts: substituir dropUnboundStudentsV1 + holdManualNameMismatchesV1 por uma função `relationChecksV1(request, relationNames)` que: separa `nomes`; chama `holdNameMismatchesV1(rest, sheetNames /* new Map() quando não há nomes */, relationNames)`; converte os itens com studentNumber e code 'student-not-in-relation' ou 'student-name-mismatch' em GradebookRelationWarningV9 (classCode trim/upper), ordenando por número para manter a ordem atual. Remover keyV1 (:9), dropUnboundStudentsV1 (:16-46) e boundStudentsFromNamesV1 (:78-87).
2) import-persistence.ts:165-168 — ANTES (duas chamadas) → DEPOIS `const checked = relationChecksV1(canonical, relation); sent = checked.request; unbound = checked.warnings;` e ajustar o import (:16-20).
3) Testes: tests/gradebook/import/manual-name-check-v1.test.ts e tests/gradebook/import/relational-v10-current-class-filter.test.ts usam as funções removidas — portar os casos para relationChecksV1 (aluno fora da Relação sai e gera aviso; turma ausente permanece; nome diferente fica retido).
Validar com vitest nesses arquivos e em tests/gradebook/onedrive-sync/server-audit-v1.test.ts.

**Ganho**

Uma única implementação da regra da Relação para leitura automática e importação manual; menos código e uma passada a menos por pedido.

**Risco / cuidados da correção**

Baixo: holdNameMismatchesV1 já é usado pelos dois caminhos; atenção apenas à ordem dos avisos e ao caso sem `nomes`.

---

### ENX-076 · BAIXA · Camada de compatibilidade com o coordenador antigo e com o modelo 'uma pasta por ano' continua no código e no contrato

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:158-238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L158-L238) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:436-447`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L436-L447)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:833-858`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L833-L858)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:868-876`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L868-L876)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1034-1055`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1034-L1055)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1229)<br>[`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:21-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L21-L28)<br>[`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:148-156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L148-L156)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:1063-1072`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L1063-L1072)<br>[`src/adm-preview/onedrive-sync-preview-v1.ts:129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/onedrive-sync-preview-v1.ts#L129)<br>[`docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/NOTAS_ONEDRIVE_SYNC.md#L51) |

**Evidência**

`````ts
Coordenador aposentado: :158-159 `NOTAS_SYNC?: { idFromName(...) ... }` ('used only to recognise the retired first coordinator'), :166 `RETIRED_COORDINATOR_NAME_V1 = 'notas-onedrive-sync'`, :207, :216-218, :234-238 eraseRetired, :386 e :940 `if (this.retired) return this.eraseRetired();`. O Worker só endereça 'notas-onedrive-sync-sam' (workers/notas-onedrive-sync/index.ts:104-109); docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:51 (13/11/2026): 'a constante que o reconhece pode sair depois que ele sumir'.
Modelo antigo de pastas: :436-447 `case 'set-folder'` ('The older panel chose one folder per year') — o painel atual não envia mais (onedrive-sync-page-v1.tsx só envia 'add-source', :628; 'set-folder' resta no mock src/adm-preview/onedrive-sync-preview-v1.ts:129,189); :833-858 migração de sources() a partir de activeFolder(); :1034-1040 activeFolder() lê meta 'folders', que nenhum código grava; :1048-1055 fallback meta 'location' ('the first panel'), que nenhum código grava; :1229 `expectedYear: file.year ?? this.activeFolder()?.year ?? null`; :868-876 status.folders derivado de sources, consumido só pelo fallback do painel onedrive-sync-page-v1.tsx:1063-1072 `status.sources ?? status.folders.map(...)` — status() sempre devolve sources (:877).
`````

**Problema**

O primeiro coordenador só é acordado pelo próprio alarme; qualquer alarme pendente já disparou há mais de 10 dias (os alarmes ficam a minutos/horas no futuro) e, sem alarme, nada o chama — o código de autoapagamento não tem mais efeito. Da mesma forma, a migração para fontes roda só quando a meta 'sources' não existe; depois da primeira chamada ela fica gravada e o ramo nunca mais executa. Ficam ramos mortos no Durable Object, um comando e um campo no contrato compartilhado (set-folder, folders) e um fallback no painel, que precisam ser mantidos e testados (fixtures com `folders: []` em notas-sync-worker-v1.test.ts:36-37 e onedrive-sync-route-v1.test.ts:25-26).

**Correção necessária (passo a passo, linha a linha)**

Em PR próprio (com issue [BN][CONTRATO] para a parte compartilhada):
1) sync-coordinator-v1.ts: remover :158-159 (NOTAS_SYNC do SyncCoordinatorEnvV1 — o Worker mantém o binding no próprio NotasSyncEnvV1), :162-166, :207, :216-218 (deixar só as CREATE TABLE), :234-238 e as linhas :386 e :940.
2) :436-447 remover `case 'set-folder'`; em shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:21-28 remover o schema 'set-folder'; atualizar src/adm-preview/onedrive-sync-preview-v1.ts:129,189. Os rótulos de Histórico em onedrive-sync-page-v1.tsx:71 e :86 podem sair depois que os eventos antigos expirarem (EVENT_MAX_AGE_MS_V1 = 30 dias).
3) :833-858 → `private sources(): Record<string, SourceV1> { return this.meta<Record<string, SourceV1>>('sources', {}); }`; remover activeFolder() (:1034-1040), FolderConfigV1 (:170) e o fallback de :1229 (`expectedYear: file.year ?? null`).
4) :1048-1055 → `return this.meta<string | null>('driveId', null);`. Cuidado: se o estado de produção só tiver 'location', as leituras esperam o primeiro siteDriveId() (delta/relistagem); para evitar, no mesmo deploy gravar 'driveId' quando ausente (ex.: em siteDriveId) antes de retirar o fallback, ou aceitar uma chamada extra à Graph.
5) status (:868-876): remover `folders`; no contrato (:148-156) remover `folders` e tornar `sources` obrigatório; no painel (:1063-1072) usar `status.sources` direto; ajustar fixtures dos testes citados.
6) Atualizar docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:51.
Validar: `npm run verify`; após o deploy, conferir no painel as fontes, a leitura de uma planilha e o Histórico.

**Ganho**

Remove cerca de 80 linhas de ramos inalcançáveis, um comando e um campo do contrato e um fallback do painel; o coordenador passa a ter um único modelo (fontes).

**Risco / cuidados da correção**

Baixo a médio: depende de o estado do objeto 'sam' já ter 'sources' e 'driveId' gravados (tratado no passo 4); mudança de contrato exige issue própria.

---

### ENX-077 · BAIXA · prepareTeacherWorkbookV1 serializa o pedido canônico inteiro em toda leitura só para um campo de resumo sem consumidor

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:41-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L41-L117) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`workers/notas-onedrive-sync/index.ts:256-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L256-L268)<br>[`server/gradebook/onedrive-sync/process-workbook-v1.ts:151-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/process-workbook-v1.ts#L151-L171)<br>[`tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts:48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts#L48) |

**Evidência**

`````ts
teacher-workbook-preparation-v1.ts:114 `requestBytes: new TextEncoder().encode(JSON.stringify(request)).byteLength,`; :41-48 PreparationSummaryV1 { bytes, readMs, prepareMs, diagnostics, blocking, requestBytes }.
Consumidores em produção: process-workbook-v1.ts:151-171 não lê `summary`; workers/notas-onedrive-sync/index.ts:266-267 usa só `prepared.summary.prepareMs` e `prepared.summary.diagnostics` (prévia). `requestBytes` aparece apenas em tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts:48; `bytes`, `readMs` e `blocking` do resumo não são lidos (blocking só é usado localmente na linha 97).
`````

**Problema**

Em cada leitura automática (inclusive nas releituras em massa após mudança da Relação), o pedido canônico completo é convertido em JSON e codificado em bytes apenas para preencher `requestBytes`, que ninguém usa; o pedido ainda é serializado de novo logo depois para as impressões digitais (write-prepared-v1.ts:323-325). Os demais campos do resumo também não têm consumidor, mantendo tipo e código sem utilidade.

**Correção necessária (passo a passo, linha a linha)**

1) teacher-workbook-preparation-v1.ts:41-48 → `export type PreparationSummaryV1 = { readonly prepareMs: number; readonly diagnostics: number };`.
2) :69-76 remover `base` com bytes/readMs/blocking/requestBytes (manter `blocking` como variável local usada em :97); nos retornos (:80, :91-98, :105-117) montar `{ prepareMs: now() - started, diagnostics: diagnostics.length }` (ou 0 no caso 'unreadable').
3) Remover a linha 114.
4) tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts:48 — trocar a asserção de requestBytes por uma de `prepared.outcome === 'ready'`/`diagnostics`.
Chamadores: process-workbook-v1.ts:151 (não usa summary) e workers/notas-onedrive-sync/index.ts:256-268 (usa só prepareMs e diagnostics) — nada a ajustar. Validar com vitest no teste citado e `tsc`.

**Ganho**

Uma serialização completa a menos por leitura e um tipo de resumo enxuto.

**Risco / cuidados da correção**

Muito baixo: remove apenas campos sem leitura em produção.

---

### ENX-078 · BAIXA · Flag legada GRADEBOOK_STORAGE_PROVIDER ('d1'|'postgres'), anulação do binding GRADEBOOK_D1 e cabeçalho X-Gradebook-Storage-Provider continuam no código, mas o valor é sempre 'postgres'

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:9-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L9-L76) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/env.ts:17-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L17-L32),72-73<br>`server/gradebook/http/*-routes-v1.ts` (7 arquivos)<br>[`server/student-identity/reconciliation/http-v1.ts:67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L67)<br>[`server/student-photos/runtime-database-v1.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-database-v1.ts#L10)<br>[`wrangler.jsonc:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L30)<br>[`.github/workflows/deploy-cloudflare-pages.yml:184-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L184-L186) |

**Evidência**

`````ts
official-gradebook-database-v1.ts:48-49  const provider = env.GRADEBOOK_STORAGE_PROVIDER;
  const configured = provider === 'postgres';
:59  GRADEBOOK_D1: { value: undefined, enumerable: true, configurable: true },
:64-71  if (!configured && response.ok) return Response.json({ state: 'unavailable', ... 503 ...
:29  headers.set('X-Gradebook-Storage-Provider', provider);
O comentário da linha 39 diz: "PostgreSQL is the only supported provider in every environment". O deploy recusa outro valor (.github/workflows/deploy-cloudflare-pages.yml:184-186), wrangler.jsonc:30 fixa "postgres" e tests/cloudflare-paid-runtime.test.ts:32 garante que GRADEBOOK_D1 não existe na configuração. Grep de 'X-Gradebook-Storage-Provider' em src/: nenhum consumidor; aparece só no runbook histórico de cutover (docs/gradebook/postgres-cutover-runbook-v1.md:19-27) e nos testes. server/env.ts:31-32 e :72-73 ainda aceitam 'd1' e GRADEBOOK_D1.
`````

**Problema**

Sobrou da migração D1→PostgreSQL um caminho que nunca roda em produção:
- o tipo `GradebookStorageProviderV1` (linha 9);
- `configured = provider === 'postgres'` (linhas 48-49) e o throw da linha 51;
- a anulação do binding `GRADEBOOK_D1` (linha 59), que não existe mais (tests/cloudflare-paid-runtime.test.ts:32 garante que wrangler.jsonc não o declara);
- o ramo 503 'unconfigured' (linhas 64-71);
- o cabeçalho `X-Gradebook-Storage-Provider` (linha 29), que nenhum código de src/ lê e só aparece no runbook histórico docs/gradebook/postgres-cutover-runbook-v1.md:19-27 e em docs/agents/diagnostics/jules-system-diagnosis-2026-09-19.md:111.
Por causa do cabeçalho, withProviderHeader (linhas 23-37) recria toda Response do Banco. A mesma checagem `env.GRADEBOOK_STORAGE_PROVIDER` se repete em 9 rotas e serviços: assessment-names-routes-v1.ts:75, council-routes-v1.ts:77, import-diagnostic-treatment-routes-v1.ts:87, operational-workspace-routes-v1.ts:40, performance-routes-v1.ts:91, view-preferences-routes-v1.ts:60, year-reset-routes-v1.ts:76, student-identity/reconciliation/http-v1.ts:67 e student-photos/runtime-database-v1.ts:10. server/env.ts:31-32 e 72-73 ainda aceitam 'd1' e GRADEBOOK_D1. Em produção, o deploy já recusa outro valor (deploy-cloudflare-pages.yml:184-186). Em local/preview, um valor errado derruba as rotas para 503/null sem mensagem clara.

**Correção necessária (passo a passo, linha a linha)**

PR própria, curta e mecânica. Ela mexe em wrangler.jsonc e no workflow de deploy, o que deve ser registrado na PR.
1) official-gradebook-database-v1.ts: remova o tipo da linha 9, as linhas 48-49, o `if (!configured) throw` da linha 51, a linha 59 (GRADEBOOK_D1), as linhas 64-71 e o cabeçalho da linha 29. withProviderHeader (linhas 23-37) deixa de existir e a linha 72 passa a `return response;`, com o log do índice 3 se ele for aplicado.
2) server/env.ts: retire 'GRADEBOOK_D1' e 'GRADEBOOK_STORAGE_PROVIDER' do Omit (linhas 17 e 19), dos tipos (linhas 31-32) e do schema zod (linhas 72-73).
3) Remova as condições `env.GRADEBOOK_STORAGE_PROVIDER !== 'postgres' ||` / `=== 'postgres' &&` em assessment-names-routes-v1.ts:75, council-routes-v1.ts:77, import-diagnostic-treatment-routes-v1.ts:87, operational-workspace-routes-v1.ts:40, performance-routes-v1.ts:91, view-preferences-routes-v1.ts:60, year-reset-routes-v1.ts:76, student-identity/reconciliation/http-v1.ts:67 e student-photos/runtime-database-v1.ts:10. As demais condições (ambiente, GRADEBOOK_PRODUCTION_ENABLED, binding presente) ficam como estão.
4) Remova a variável de wrangler.jsonc:30, regenere worker-configuration.d.ts com `npx wrangler types`, tire a checagem de deploy-cloudflare-pages.yml:184-186 (mantendo a validação de Hyperdrive logo abaixo) e apague build/adm-preview-gradebook-v1.ts:158.
5) Testes: rode `grep -rn GRADEBOOK_STORAGE_PROVIDER tests` (25 ocorrências em 15 arquivos). Ajuste tests/cloudflare-paid-runtime.test.ts:35 e 41-46 (que exigem a checagem e a variável) e tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts (casos 'd1'/undefined/'unconfigured' e a leitura de X-Gradebook-Storage-Provider). Retire a propriedade das fixtures.
6) Documentação: marque como histórico ou atualize docs/gradebook/postgres-cutover-runbook-v1.md:19-27.
7) Validação: `npm run verify`. Depois do deploy, faça um smoke autenticado em /api/gradebook/* e em /api/student-reconciliation/v1.

**Ganho**

Remove código morto em cerca de 15 arquivos, elimina a cópia de cada Response do Banco e evita um modo de falha silencioso por configuração.

**Risco / cuidados da correção**

Médio-baixo: a mudança é ampla, mas mecânica. Mexe em wrangler.jsonc e no workflow de deploy, então registre isso na PR.

<details><summary>Notas da verificação</summary>

Verificador: O código morto existe, e as referências conferem: os 9 pontos `env.GRADEBOOK_STORAGE_PROVIDER` em rotas e serviços, server/env.ts:17,19,31-32,72-73, wrangler.jsonc:30, worker-configuration.d.ts:15,27, build/adm-preview-gradebook-v1.ts:158, e 25 ocorrências em 15 arquivos de testes. Uma afirmação, porém, está errada: em produção uma mudança acidental da variável não falha "em silêncio em vez de falhar no deploy". O workflow já recusa o deploy (.github/workflows/deploy-cloudflare-pages.yml:184-186, `throw new Error('Production requires the explicit PostgreSQL provider.')`). O 503 silencioso só aconteceria em local/preview. A correção também precisa citar a documentação histórica que menciona o cabeçalho.

</details>

---

### ENX-079 · BAIXA · Abertura de conexão curta ao PROD_DB copiada em 4 módulos (tipo HyperdriveBindingV1, validação da connection string e helper withDatabase)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:10-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L10-L21) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/auth/session-revocation-v1.ts:31-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L31-L47),82-87<br>[`server/auth/access-grants-v1.ts:58-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L58-L75),213-217<br>[`server/platform/groups/groups-store-v1.ts:43-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L43-L62),175-179<br>[`server/student-photos/runtime-database-v1.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-database-v1.ts#L7-L15) |

**Evidência**

`````ts
official-gradebook-database-v1.ts:10  type HyperdriveBindingV1 = { readonly connectionString: string };
:16-21  requireHyperdriveConnectionString(env) { const binding = env.PROD_DB as Partial<HyperdriveBindingV1> | undefined; if (!binding || typeof binding.connectionString !== 'string' || binding.connectionString === '') ...
A mesma validação aparece em server/auth/session-revocation-v1.ts:31,82-87, server/auth/access-grants-v1.ts:58,213-217, server/platform/groups/groups-store-v1.ts:43,175-179 e server/student-photos/runtime-database-v1.ts:7-15.
O helper withDatabase, com as mesmas opções `{ maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000 }` e `db.close().catch(() => undefined)`, está copiado em session-revocation-v1.ts:34-47, access-grants-v1.ts:62-75 e groups-store-v1.ts:49-62.
`````

**Problema**

Duplicação (D1) em código de infraestrutura sensível, ligado a autenticação e autorização. Um ajuste de timeout ou de tratamento de erro precisa ser repetido em 3 a 5 lugares. A validação de runtime-database-v1.ts já divergiu das outras: não recusa string vazia e exige o flag GRADEBOOK_STORAGE_PROVIDER.

**Correção necessária (passo a passo, linha a linha)**

1) postgres-database-v1.ts: exporte dois helpers.
  export function hyperdriveConnectionStringV1(binding: unknown): string | null {
    return binding && typeof binding === 'object' && 'connectionString' in binding && typeof binding.connectionString === 'string' && binding.connectionString !== '' ? binding.connectionString : null;
  }
  export async function withShortPostgresV1<T>(connectionString: string, run: (db: GradebookPostgresDatabaseV1) => Promise<T>): Promise<T> {
    const db = await createGradebookPostgresDatabaseV1(connectionString, { maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000 });
    try { return await run(db); } finally { await db.close().catch(() => undefined); }
  }
2) official-gradebook-database-v1.ts:10,16-21: troque por `const connectionString = hyperdriveConnectionStringV1(env.PROD_DB); if (!connectionString) throw new Error('gradebook-official-postgres-binding-missing');`.
3) session-revocation-v1.ts:31-47,82-87, access-grants-v1.ts:58-75,213-217 e groups-store-v1.ts:43-62,175-179: apague o tipo local e o withDatabase local e use os helpers.
4) student-photos/runtime-database-v1.ts:7-15: use hyperdriveConnectionStringV1 (e retire a checagem do flag, conforme o achado do GRADEBOOK_STORAGE_PROVIDER).
5) Validação: tests/admin-*.test.ts, tests/student-photos e `npm run verify`.

**Ganho**

Cerca de 50 linhas a menos e um único ponto para timeouts e fechamento de conexões curtas.

**Risco / cuidados da correção**

Baixo; o comportamento fica igual.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O tipo `HyperdriveBindingV1` e a validação da connection string se repetem em official-gradebook-database-v1.ts:10,16-21, session-revocation-v1.ts:31,82-87, access-grants-v1.ts:58,213-217 e groups-store-v1.ts:43,175-179. O helper withDatabase, com as mesmas opções (`maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000`) e `db.close().catch(() => undefined)`, está copiado em session-revocation-v1.ts:34-47, access-grants-v1.ts:61-75 e groups-store-v1.ts:48-62. student-photos/runtime-database-v1.ts:7-15 já diverge: não recusa string vazia (quem recusa é createGradebookPostgresDatabaseV1) e exige a flag. Os helpers propostos mantêm o comportamento, e a narrowing com `'connectionString' in binding` funciona no TypeScript do projeto. A severidade baixa e a categoria fazem sentido. Ao aplicar junto com o índice 0, a correção da consulta de revogação continua válida dentro de withShortPostgresV1.

</details>

---

### ENX-080 · BAIXA · normalizeRow ainda reescreve datas a partir de payload_json/file_payload_json do esquema legado streams/versions, que não existe mais

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:164-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L164-L205) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`migrations/postgres/0002_gradebook_production_v1.sql:286-341`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/postgres/0002_gradebook_production_v1.sql#L286-L341) |

**Evidência**

`````ts
postgres-database-v1.ts:168-203
  const parseObject = (column: string) => { ... JSON.parse(value) ... };
  const payload = parseObject('payload_json');
  const filePayload = parseObject('file_payload_json');
  ... setWhenPresent('received_at', payload.receivedAt); setWhenPresent('updated_at', ...); 'emitted_at', 'decided_at', manifest.lastModifiedAt/readAt, sourceFile.lastModifiedAt
:22-24  NUMERIC_COLUMNS = /(?:^|_)(?:count|version|term|year|size_bytes|sequence|index|write_count)$/u; JSON_COLUMNS = /(?:^|_)(?:json|intent)$/u;
Colunas received_at/emitted_at/read_at, file_payload_json, size_bytes, write_count e intent só existem no esquema legado migrations/postgres/0002_gradebook_production_v1.sql (import_batch_versions, source_file_versions, bulletin_snapshot_versions…), que o AGENTS.md declara substituído. Elas não estão em GRADEBOOK_CURRENT_TABLES_V1 nem no snapshot de produção. O único payload_json atual (student_portal.publication_source_v2) é lido pela persistência própria do Portal (StudentPortalPostgresQueryV1), não por esta fachada. Nenhum teste cobre a sobrescrita (grep receivedAt/file_payload_json em tests: 0).
`````

**Problema**

Sobrou código de compatibilidade (C3) que roda em toda linha de toda consulta da fachada, que é usada pelo Banco, frequência, fotos, identidade e ADM. São duas buscas de coluna por linha, além de padrões de regex para colunas que não existem. Ele ainda dá a impressão de que datas vindas de JSON prevalecem sobre as colunas, o que confunde quem dá manutenção.

**Correção necessária (passo a passo, linha a linha)**

1) postgres-database-v1.ts:164-205: reduza normalizeRow para
  function normalizeRow(row: PostgresRowV1): PostgresRowV1 {
    return Object.fromEntries(Object.entries(row).map(([column, value]) => [column, normalizeValue(column, value)]));
  }
(apague as linhas 168-203: parseObject, payload, filePayload, setWhenPresent e os dois blocos if).
2) Linhas 22-24: tire `size_bytes|` e `|write_count` de NUMERIC_COLUMNS (write_count já é coberto por `count`) e `|intent` de JSON_COLUMNS. Mantenha count, version, term, year, sequence e index, que têm uso atual (por exemplo, `sequence` nas consultas da reconciliação em server/student-identity/reconciliation/queries-v1.ts:223).
3) O teste tests/gradebook/postgres-adapters/postgres-database-v1.test.ts:176-201 continua válido: o payload_json lá só é serializado.
4) Validação: `npm run verify`, com atenção a tests/gradebook/postgres-adapters e tests/attendance (que usam colunas *_json).

**Ganho**

Cerca de 36 linhas a menos e menos trabalho por linha retornada em todas as consultas da fachada.

**Risco / cuidados da correção**

Baixo: nenhum consumidor atual depende da sobrescrita.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. normalizeRow (postgres-database-v1.ts:164-205) só reescreve valores quando a linha traz `payload_json` ou `file_payload_json`. No repositório, essas colunas só aparecem em migrations/postgres/0002 (esquema legado substituído) e nas tabelas do Portal (publication_source_v2), que são lidas pelo SQL próprio do Portal (StudentPortalPostgresQueryV1 em scoped-source-v2.ts, seal-source-batch-v1.ts e scoped-self-v2.ts), não pela fachada. size_bytes e write_count só existem em 0002, e não há coluna *_intent em nenhuma migration atual. `write_count` já é coberto por `(?:^|_)count`. O teste postgres-database-v1.test.ts:176-201 só confere a serialização de payload_json e continua válido. A correção é segura e o ganho, pequeno mas real: menos código de compatibilidade rodando em cada linha retornada.

</details>

---

### ENX-081 · BAIXA · Opções do cliente Graph sem nenhum chamador: `prefer`, `credentialSlot`/`slot` e `attemptTimeoutMs`

| Campo | Valor |
|---|---|
| Local | [`server/graph/client.ts:78-198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/client.ts#L78-L198) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/graph/request-policy-v1.ts:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/request-policy-v1.ts#L72)<br>[`server/graph/request-policy-v1.ts:106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/request-policy-v1.ts#L106)<br>[`server/auth/technical-identity.ts:85-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/technical-identity.ts#L85-L90) |

**Evidência**

`````ts
client.ts:81 `slot?: GraphCredentialSlot` em `getGraphToken`; linhas 84, 93, 98: `issueGraphTokenV1(env, dependencies, slot)`; linha 133: `if (slot) throw new GraphTokenError('assertion', credential.slot);`; linha 162: `lastAssertionSlot ?? slot ?? null`; linha 175: `prefer?: 'bypass-shared-lock';`; linha 181: `credentialSlot?: GraphCredentialSlot;`; linha 188: `getGraphToken(input.env, dependencies, input.credentialSlot)`; linha 198: `if (input.prefer) headers.set('Prefer', input.prefer);`; linha 166: `lastStatus || 503` (aqui `lastStatus` nunca é 0). request-policy-v1.ts:106 `attemptTimeoutMs?: number;` e 72 `input.attemptTimeoutMs ?? 12_000`.
Grep no repositório inteiro (server, functions, workers, scripts, tests): nenhuma chamada passa `prefer`, `credentialSlot`, um 3º argumento a `getGraphToken` (todas usam `getGraphToken(env, dependencies)`: graph-drive-v1.ts:107/195/230/285, tests/graph.test.ts:43) ou `attemptTimeoutMs`.
`````

**Problema**

Esses ramos nunca executam: o caminho de 'certificado forçado', o header SharePoint `Prefer: bypass-shared-lock` e o timeout configurável por tentativa. Eles ampliam a superfície do cliente que guarda o token de aplicação com permissões amplas e deixam a chave de cache (`tokenKeyV1`) e o tratamento de erro mais complexos do que o necessário.

**Correção necessária (passo a passo, linha a linha)**

1) client.ts:69-70: `const tokenKeyV1 = (env: RuntimeEnv) => `${env.TENANT_ID}|${env.GRAPH_CLIENT_ID}`;`. Em `forgetGraphTokensV1` (73-76), basta `tokenCacheV1.delete(tokenKeyV1(env))`.
2) client.ts:78-112: remova o parâmetro `slot` de `getGraphToken` e as passagens nas linhas 84, 93 e 98.
3) client.ts:114-167: remova `slot` de `issueGraphTokenV1`; use `graphCredentials(env)` na linha 122; apague a linha 133; linha 162 → `lastAssertionSlot ?? null`; linha 166 → `throw new GraphError(lastStatus, crypto.randomUUID());`.
4) client.ts:175 e 198: remova `prefer`. client.ts:181 e 188: remova `credentialSlot` (`await getGraphToken(input.env, dependencies)`).
5) request-policy-v1.ts:106: remova `attemptTimeoutMs`; na linha 72, use uma constante `const GRAPH_ATTEMPT_TIMEOUT_MS_V1 = 12_000;`.
6) Mantenha `graphCredentials(env, requestedSlot)` em server/auth/technical-identity.ts:85-90, que tem uso em tests/technical-identity.test.ts:46-47.
7) Validação: `npx tsc -p tsconfig.server.json` (o compilador acusa qualquer chamador esquecido) e `npm run verify`.

**Ganho**

Cerca de 15 linhas a menos no cliente que guarda o token de aplicação, cache com chave única e menos caminhos de erro para revisar.

**Risco / cuidados da correção**

Muito baixo: não há chamadores; o compilador confirma.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado com Grep em server, functions, workers, scripts, tests, shared e src. Nenhuma chamada a `graphRequest` passa `prefer` ou `credentialSlot`. A única chamada que espalha um objeto (server/collector/runtime-v1.ts:122, `{ env, ...input, budgetMs }`) recebe `input` tipado como `{ path; method?; body? }` (server/collector/directory-v1.ts:42). Todas as chamadas a `getGraphToken` usam 2 argumentos (graph-drive-v1.ts:107/195/230/285 e tests/graph.test.ts:43), e nenhum chamador de `graphFetchV1` (client.ts:202 e graph-drive-v1.ts:287) passa `attemptTimeoutMs`. Em `issueGraphTokenV1`, a linha 166 só é alcançada com `lastStatus !== 0` (por causa da linha 161), então `|| 503` é inalcançável. `graphCredentials(env, requestedSlot)` deve ser mantida, porque tem uso em teste, como o achado indica. A remoção é segura e o compilador acusa qualquer chamador esquecido. A severidade baixa é justa.

</details>

---

### ENX-082 · BAIXA · Respostas 410 para contratos retirados (performance v1, workspace v1, conselho v1/v2) mantêm código e um desvio do rate limit; o tombstone de Relatórios já foi removido e a decisão BN-DEC-043 ficou desatualizada

| Campo | Valor |
|---|---|
| Local | [`server/http/admin-rate-limit-v1.ts:246-253`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L246-L253) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`server/gradebook/http/retired-request-v1.ts:1-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/retired-request-v1.ts#L1-L13)<br>[`server/gradebook/http/operational-workspace-routes-v1.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/operational-workspace-routes-v1.ts#L14),84-94<br>[`server/gradebook/http/performance-routes-v1.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L28),228-236<br>[`server/gradebook/http/council-routes-v1.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/council-routes-v1.ts#L14),121-129<br>[`docs/gradebook/DECISIONS.md:308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md#L308)<br>[`docs/gradebook/REPORTS_RETIREMENT_20261010.md:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/REPORTS_RETIREMENT_20261010.md#L29) |

**Evidência**

`````ts
admin-rate-limit-v1.ts:246-253 `function retiredTransportV1(path, payload) { return (path === '/api/gradebook/performance' && payload.transportVersion === 1) || (path === '/api/gradebook/operational-workspace' && payload.contractVersion === 1) || (path === '/api/gradebook/council-workspace' && [1, 2].includes(Number(payload.contractVersion))); }` e :290 `if (retiredTransportV1(path, payload)) return null;` (sai do guard SEM consumir cota). Os handlers devolvem 410 via server/gradebook/http/retired-request-v1.ts:1-13, usado em operational-workspace-routes-v1.ts:14,94, performance-routes-v1.ts:28,231,236 e council-routes-v1.ts:14,129. Nenhum cliente atual envia essas versões (src usa performance 2/5/6, workspace 2, conselho 3). Já o tombstone de Relatórios descrito em docs/gradebook/DECISIONS.md:308 ('POST /api/gradebook/reports permanece somente como tombstone ... HTTP 410') e REPORTS_RETIREMENT_20261010.md:29 ('retired-reports-route.ts') não existe mais: grep por 'api/gradebook/reports' ou 'retired-reports-route' em server/functions/src não encontra nada (a rota hoje responde 404).
`````

**Problema**

Os 410 só servem a abas abertas antes de mudanças de contrato de semanas/meses atrás; o SPA recarrega index.html sem cache. Em troca, mantêm um arquivo, três ramos e um atalho que deixa requisições autenticadas com versão antiga passarem pelo middleware sem contar cota (cada uma ainda faz requireAuth/verificação de revogação). O próprio projeto já removeu o tombstone de Relatórios, mas a decisão e a documentação ainda afirmam que ele existe — divergência entre autoridade documental e código.

**Correção necessária (passo a passo, linha a linha)**

1. server/http/admin-rate-limit-v1.ts: apagar :246-253 (retiredTransportV1) e :290 (`if (retiredTransportV1(path, payload)) return null;`).
2. Apagar server/gradebook/http/retired-request-v1.ts e trocar os usos:
   - operational-workspace-routes-v1.ts:14 remover import; :94 ANTES `return retiredGradebookRequestV1(payload);` → DEPOIS `return noStoreJson({ contractVersion: 2, state: 'invalid-request' }, 400);` (o bloco :84-93 pode virar simplesmente `return handleRelationalWorkspaceV2(payload, env);`, que já devolve 400 para payload inválido).
   - performance-routes-v1.ts:28 remover import; :231 ANTES `return retiredGradebookRequestV1(null);` → DEPOIS `return unavailable(400);`; :236 ANTES `return retiredGradebookRequestV1(payload);` → DEPOIS `return noStoreJsonV1({ transportVersion: 1, state: 'invalid-request' }, 400);`.
   - council-routes-v1.ts:14 remover import; :129 ANTES `return retiredGradebookRequestV1(payload);` → DEPOIS `return noStoreJsonV1({ contractVersion: 3, state: 'invalid-request' }, 400);`.
3. Testes que esperam 410: tests/gradebook/http/legacy-retirement-1079.test.ts, tests/gradebook/performance-http/performance-routes-v1.test.ts, tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts, teacher-assignment-maintenance-http-v1.test.ts e tests/admin-rate-limit-v1.test.ts (caso do bypass) passam a esperar 400 e cota consumida.
4. Documentação: registrar em docs/gradebook/DECISIONS.md (nova entrada ou nota em BN-DEC-043, :308) e em REPORTS_RETIREMENT_20261010.md:29 que o tombstone de /api/gradebook/reports foi retirado e a rota responde 404.
Validação: `npm run typecheck` e testes de rotas; no site, Desempenho, Conselho e seletor de ano continuam funcionando.

**Ganho**

Remove 1 arquivo e ~25 linhas de ramos especiais, fecha um caminho autenticado que não consome cota e alinha decisão e código.

**Risco / cuidados da correção**

Baixo: só afeta clientes com contratos retirados há semanas.

---

### ENX-083 · BAIXA · Leitura limitada de corpo HTTP duplicada entre `readBoundedTextV1` e `readBoundedBody`, com status, mensagens e cancelamento divergentes

| Campo | Valor |
|---|---|
| Local | [`server/http/bounded-text-v1.ts:7-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/bounded-text-v1.ts#L7-L35) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/http/security.ts:69-115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/security.ts#L69-L115)<br>[`server/http/admin-rate-limit-v1.ts:78-120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L78-L120)<br>[`functions/api/gradebook/import-persistence.ts:108-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L108-L117)<br>[`functions/api/gradebook/import-diagnostics.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts) |

**Evidência**

`````ts
bounded-text-v1.ts:11-34: valida `content-length` com `/^\d+$/u` e responde 413 'Payload too large'; lê com `getReader()`, soma `size`, `await reader.cancel().catch(...)`, concatena os chunks; corpo ausente vira `{ text: '', bytes: 0 }`.
security.ts:69-100 (`readBoundedBody`): o mesmo laço, mas valida com `Number(lengthHeader)` (aceita '1e3', '0x10', ' '), responde 400 'Invalid Content-Length', 413 'Request body too large', `await reader.cancel()` sem catch, e corpo vazio vira 400.
admin-rate-limit-v1.ts:83-111 (`classificationPayload`): terceira cópia do laço e da concatenação, de novo com `/^\d+$/u`.
Consumidores de `readBoundedTextV1`: só functions/api/gradebook/import-persistence.ts:110 e import-diagnostics.ts.
`````

**Problema**

Os handlers usam duas implementações da mesma proteção contra corpo grande (A9):
- server/http/bounded-text-v1.ts:7-35 (`readBoundedTextV1`, usada só por functions/api/gradebook/import-persistence.ts:110 e import-diagnostics.ts:54): Content-Length validado com `/^\d+$/u`, resposta 413 'Payload too large', `await reader.cancel().catch(() => undefined)`, e corpo ausente vira `{ text: '', bytes: 0 }`.
- server/http/security.ts:69-100 (`readBoundedBody`, por trás de readBoundedJson/readBoundedBytes): Content-Length validado com `Number()`, resposta 400 'Invalid Content-Length' para valor inválido, 413 'Request body too large', `await reader.cancel()` sem catch (linha 86) e corpo vazio vira 400.
O laço de leitura e a concatenação dos chunks são idênticos. As diferenças (status para Content-Length inválido, texto da mensagem, tratamento de corpo vazio e de falha do `cancel()`) não são intencionais. Na versão de security.ts, um `cancel()` rejeitado troca o 413 por um erro genérico, que os handlers mapeiam para 503. Qualquer ajuste futuro (limite, cancelamento) precisa ser feito nos dois lugares. A terceira leitura, `classificationPayload` (admin-rate-limit-v1.ts:78-120), lê um clone (tee) e cancela sem aguardar de propósito (comentário da linha 99), por isso NÃO deve ser trocada por readBoundedJson.

**Correção necessária (passo a passo, linha a linha)**

1) server/http/security.ts:69-100, `readBoundedBody`: acrescente a opção `allowEmpty`.
   ANTES: `async function readBoundedBody(request: BoundedBodyRequest, maxBytes: number): Promise<Uint8Array> {`
   DEPOIS: `async function readBoundedBody(request: BoundedBodyRequest, maxBytes: number, allowEmpty = false): Promise<Uint8Array> {`
   - Linha 78, ANTES: `if (!reader) throw new HttpError(400, 'Missing request body');` DEPOIS: `if (!reader) { if (allowEmpty) return new Uint8Array(0); throw new HttpError(400, 'Missing request body'); }`
   - Linha 86, ANTES: `await reader.cancel();` DEPOIS: `void reader.cancel().catch(() => undefined);`. Assim o 413 nunca é substituído por uma rejeição do cancel e nunca se espera indefinidamente por um ramo de tee, como já faz admin-rate-limit-v1.ts:100.
   - Linha 91, ANTES: `if (size === 0) throw new HttpError(400, 'Missing request body');` DEPOIS: `if (size === 0 && !allowEmpty) throw new HttpError(400, 'Missing request body');`
   - Opcional (coerência): linhas 72-73, valide com `if (!/^\d+$/u.test(lengthHeader)) throw new HttpError(400, 'Invalid Content-Length');` e depois `if (Number(lengthHeader) > maxBytes) throw new HttpError(413, 'Request body too large');`.
2) security.ts:102-115, `readBoundedBytes`: acrescente `allowEmpty?: boolean` às opções e passe `readBoundedBody(request, maxBytes, options.allowEmpty ?? false)`.
3) server/http/bounded-text-v1.ts:7-35 vira um invólucro, o que mantém o teste tests/bounded-text-v1.test.ts e os dois imports sem mudança:
```ts
import { readBoundedBytes } from './security';
export async function readBoundedTextV1(request: Request, maxBytes: number) {
  const bytes = await readBoundedBytes(request, { maxBytes, allowEmpty: true });
  return { text: new TextDecoder().decode(bytes), bytes: bytes.byteLength };
}
```
   Consequência: um Content-Length não numérico em import-persistence/import-diagnostics passa a dar 400 em vez de 413. Nenhum cliente envia isso, e os dois handlers já tratam HttpError pelo status.
4) NÃO altere `classificationPayload` (admin-rate-limit-v1.ts:78-120). Ela lê `request.clone()` e precisa cancelar os dois ramos sem aguardar: no Node, aguardar o cancel de um ramo do tee não termina.
5) Testes: tests/bounded-text-v1.test.ts (verifica só `status: 413`, não a mensagem), tests/admin-rate-limit-v1.test.ts e os testes de importação devem continuar passando. Acrescente um caso em que `readBoundedBytes(..., { allowEmpty: true })` devolve 0 bytes para corpo ausente. Procure com Grep 'Payload too large' e 'Request body too large' nos testes antes de mudar mensagens: hoje nenhum teste as fixa.
6) Validação: `npx vitest run tests/bounded-text-v1.test.ts` e depois `npm run verify`.

**Ganho**

Uma única leitura limitada (cerca de 45 linhas a menos), com o mesmo comportamento de 413/400 em todas as rotas.

**Risco / cuidados da correção**

Baixo: algum teste pode fixar o texto 'Payload too large'; ajuste o teste ou preserve a mensagem.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação é real, mas o passo 3 da correção é inseguro e alguns detalhes estão imprecisos. classificationPayload (admin-rate-limit-v1.ts:78-120) lê de propósito um `request.clone()` (tee) e cancela SEM aguardar. O comentário da linha 99 avisa: "Awaiting only one branch of a tee's cancellation can wait forever for the other branch". Trocar o laço por `await readBoundedJson(request.clone(), maximum)` faz `readBoundedBody` aguardar `reader.cancel()` (security.ts:86) num ramo do tee. Reproduzi: no Node (ambiente dos testes), a promessa de cancelamento de um ramo continua pendente depois de 1 s; no workerd ela resolve. Esse ponto tem de ficar fora da unificação, ou o cancelamento tem de deixar de ser aguardado. Além disso, `Number(' ')`/'1e3' aceitos em security.ts:72-74 não abrem brecha, porque o tamanho real do fluxo continua limitado nas linhas 84-88. A divergência é só de status e mensagem. O arquivo bounded-text-v1.ts tem um teste próprio (tests/bounded-text-v1.test.ts), que precisa ser preservado. O ganho fica restrito a unificar as duas leituras usadas pelos handlers.

</details>

---

### ENX-084 · BAIXA · `recordV1` aceita `correlationId` que nenhum chamador passa, e a ordem do spread pode gravar NULL

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-context-v1.ts:68-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-context-v1.ts#L68-L85) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/platform/groups/groups-store-v1.ts:12-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L12-L21) |

**Evidência**

`````ts
groups-context-v1.ts:76 `correlationId?: string | null;`; 80-85:
```
await context.store?.record({
  actorOid: context.session.oid,
  actorName: context.session.name,
  correlationId: change.correlationId ?? context.correlationId,
  ...change,
});
```
Grep: as 14 chamadas de `recordV1` (groups-http-v1.ts:241, 250, 273, 282, 326, 340; groups-delete-v1.ts:154, 159, 189, 197; group-rules-v1.ts:156, 160, 177, 180) nenhuma passa `correlationId`.
`````

**Problema**

O parâmetro é morto. Além disso, como `...change` vem depois, uma chamada futura que passe `correlationId: undefined` ou `null` (por exemplo, repassando `change` de outro objeto) sobrescreve o valor calculado e grava o histórico sem correlação. Isso quebra a ligação entre a linha de `group_change_v1` e os logs da requisição.

**Correção necessária (passo a passo, linha a linha)**

1) groups-context-v1.ts:76: apague `correlationId?: string | null;`.
2) groups-context-v1.ts:80-85:
   ANTES: `correlationId: change.correlationId ?? context.correlationId,\n      ...change,`
   DEPOIS: `...change,\n      correlationId: context.correlationId,`
3) Nenhum chamador precisa mudar. Validação: `npx tsc -p tsconfig.server.json` e `npm run verify` (tests/admin-groups-v1.test.ts já verifica o registro do histórico).

**Ganho**

Remove um parâmetro morto e elimina a armadilha de sobrescrita da correlação no histórico.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Nenhuma das 14 chamadas de `recordV1` (groups-http-v1.ts:241, 250, 273, 282, 326, 340; groups-delete-v1.ts:154, 159, 189, 197; group-rules-v1.ts:156, 160, 177, 180) passa `correlationId`. Os objetos espalhados (`change` em groups-delete-v1.ts:146/177 e em group-rules-v1.ts:144-149/169-174) também não têm esse campo. Com `...change` depois da linha 83, um `correlationId: undefined` explícito sobrescreveria o valor calculado, e `clip(undefined, 64)` em groups-store-v1.ts:111 lançaria TypeError, que é engolido e só aparece no log. A armadilha é real, embora hipotética. A correção (remover o campo e colocar `correlationId: context.correlationId` depois do spread) é trivial e segura. A severidade baixa é adequada.

</details>

---

### ENX-085 · BAIXA · `groupNameV1`: o fallback ao Graph é inalcançável, porque `reach.name ?? reach.role` nunca é vazio

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-context-v1.ts:96-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-context-v1.ts#L96-L99) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/platform/groups/groups-http-v1.ts:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L25)<br>[`server/platform/groups/groups-http-v1.ts:237`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L237)<br>[`server/platform/groups/groups-http-v1.ts:265`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L265)<br>[`migrations/admin-access/0002_groups_v1.sql:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-access/0002_groups_v1.sql#L22) |

**Evidência**

`````ts
groups-context-v1.ts:96-99:
```
export async function groupNameV1(context: ContextV1, groupId: string, known: string | null) {
  if (known) return known;
  return (await context.graph.group(groupId).catch(() => null))?.name ?? null;
}
```
Os únicos chamadores são groups-http-v1.ts:237 e 265, sempre com `reach.name ?? reach.role`. `reachableV1` (groups-context-v1.ts:55-66) retorna `{ role, name: null }` com `role` não nulo, ou `{ role: null, name: managed.name }`, e caso contrário lança 403. Em migrations/admin-access/0002_groups_v1.sql:22, `name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120)`: o nome nunca é vazio.
`````

**Problema**

`known` é sempre uma string não vazia. A chamada ao Graph nunca acontece, e a função assíncrona é só uma indireção que sugere uma consulta inexistente.

**Correção necessária (passo a passo, linha a linha)**

1) Apague groups-context-v1.ts:96-99.
2) groups-http-v1.ts:237 e 265:
   ANTES: `const groupName = await groupNameV1(context, input.groupId, reach.name ?? reach.role);`
   DEPOIS: `const groupName = reach.name ?? reach.role;`
3) groups-http-v1.ts:25: remova `groupNameV1` do import.
4) Opcional: faça `reachableV1` retornar `name: string` (o papel para grupos de papel) e simplifique para `reach.name`.
5) Validação: `npm run verify` (tests/admin-groups-v1.test.ts cobre add-member e remove-member com o groupName registrado).

**Ganho**

Menos código e um await a menos em add-member e remove-member, sem mudar o comportamento.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Os únicos chamadores (groups-http-v1.ts:237 e 265) passam `reach.name ?? reach.role`. `reachableV1` (groups-context-v1.ts:55-66) devolve `{ role, name: null }` com `role` vindo de uma lista fixa de strings não vazias, `{ role: null, name: managed.name }`, ou lança 403. `managed_group_v1.name` é `NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120)` (migrations/admin-access/0002_groups_v1.sql:22), e o nome de criação passa por `.trim().min(1)` (groups-http-v1.ts:89). Logo `known` é sempre uma string não vazia e a chamada ao Graph da linha 98 nunca executa. Os testes (tests/admin-groups-v1.test.ts) usam nomes não vazios. A remoção não muda comportamento.

</details>

---

### ENX-086 · BAIXA · Lista de operações de leitura de Grupos repetida no handler em vez de usar `GROUPS_READ_OPERATIONS_V1`

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-http-v1.ts:457-459`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L457-L459) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`shared/platform-groups-v1.ts:123-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-groups-v1.ts#L123-L130)<br>[`server/http/admin-rate-limit-v1.ts:147-151`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L147-L151) |

**Evidência**

`````ts
groups-http-v1.ts:458:
```
if (!['list', 'members', 'find-people', 'history', 'rules'].includes(operation))
  console.log(JSON.stringify({ event: 'groups_changed', operation, correlationId }));
```
shared/platform-groups-v1.ts:123-130 já define `GROUPS_READ_OPERATIONS_V1 = ['list','members','find-people','history','rules']`, usada pelo limitador em admin-rate-limit-v1.ts:147-151.
`````

**Problema**

Duas fontes para a mesma classificação. Se uma leitura nova entrar no contrato e só uma das listas for atualizada, o limitador e o log de mudanças divergem: uma leitura passa a aparecer como `groups_changed`, ou o contrário.

**Correção necessária (passo a passo, linha a linha)**

1) groups-http-v1.ts:2-12: importe `GROUPS_READ_OPERATIONS_V1` de '../../../shared/platform-groups-v1'.
2) groups-http-v1.ts:458:
   DEPOIS: `if (!(GROUPS_READ_OPERATIONS_V1 as readonly string[]).includes(operation))`
3) Validação: `npm run verify` (tests/admin-groups-v1.test.ts:469-471 já cobre a classificação).

**Ganho**

Uma única fonte para quais operações de Grupos são leitura.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. groups-http-v1.ts:458 repete à mão `['list', 'members', 'find-people', 'history', 'rules']`, idêntica a `GROUPS_READ_OPERATIONS_V1` (shared/platform-groups-v1.ts:124-130), que o limitador já usa (admin-rate-limit-v1.ts:147-151). Uma operação de leitura nova incluída só no contrato faria o log `groups_changed` divergir da classificação do limitador. A correção é mínima. Observação: o teste citado (tests/admin-groups-v1.test.ts:468-471) cobre a classificação do limitador, não o log. O ganho é pequeno, mas real e sem risco.

</details>

---

### ENX-087 · BAIXA · Helper de conexão ao PROD_DB copiado em três módulos, abrindo uma conexão nova por chamada (até 3 numa gravação de regra)

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-store-v1.ts:43-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L43-L180) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/auth/session-revocation-v1.ts:31-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L31-L47)<br>[`server/auth/session-revocation-v1.ts:82-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L82-L88)<br>[`server/auth/access-grants-v1.ts:58-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L58-L75)<br>[`server/auth/access-grants-v1.ts:212-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L212-L218) |

**Evidência**

`````ts
groups-store-v1.ts:43 `type HyperdriveBindingV1 = { readonly connectionString: string };`; 49-62 `withDatabase` (createGradebookPostgresDatabaseV1 com `maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000` e depois `db.close()`); 174-180 leitura de `env.PROD_DB` igual.
Cópias idênticas em server/auth/session-revocation-v1.ts:31-47 e 82-88, e em server/auth/access-grants-v1.ts:58-75 e 212-218.
Cada método do store chama `withDatabase`. Num `save-rule`: `ruleGroupV1` → `managedGroups()` (conexão 1), `serializeRuleSaves` (conexão 2, aberta durante as chamadas ao Graph), `recordV1` → `record()` (conexão 3, aberta enquanto a 2 segura a trava).
`````

**Problema**

Três cópias da mesma infraestrutura (tipo do binding, validação da connection string, criação e fechamento) tendem a divergir: por exemplo, o ajuste de `lock_timeout` do achado anterior teria de ser repetido. Além disso, uma única requisição de grupos abre e fecha até três clientes postgres.js para o Hyperdrive, um deles enquanto outro mantém a transação da trava.

**Correção necessária (passo a passo, linha a linha)**

1) Em server/gradebook/persistence/postgres/postgres-database-v1.ts, ao lado de `createGradebookPostgresDatabaseV1`, exporte:
```
export function prodDbConnectionStringV1(env: { PROD_DB?: unknown }): string | null {
  const b = env.PROD_DB as { connectionString?: unknown } | undefined;
  return typeof b?.connectionString === 'string' && b.connectionString !== '' ? b.connectionString : null;
}
export async function withShortPostgresV1<T>(cs: string, run: (db: GradebookPostgresDatabaseV1) => Promise<T>, options: GradebookPostgresDatabaseOptionsV1 = {}) {
  const db = await createGradebookPostgresDatabaseV1(cs, { maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000, ...options });
  try { return await run(db); } finally { await db.close().catch(() => undefined); }
}
```
2) Substitua nas três cópias: groups-store-v1.ts:43-62 e 176-179; session-revocation-v1.ts:31-47 e 84-87; access-grants-v1.ts:58-75 e 214-217.
3) Opcional (desempenho): em `groupsContextV1` (groups-context-v1.ts:47-53), crie o store com uma conexão preguiçosa compartilhada durante a requisição e feche-a no fim de `handleGroupsRequestV1`. Isso evita a 3ª conexão dentro da trava.
4) Validação: `npm run verify` (os testes usam os ganchos `set*ForTestsV1`, que não mudam).

**Ganho**

Remove cerca de 40 linhas duplicadas, centraliza os timeouts das conexões administrativas e corta conexões redundantes por requisição.

**Risco / cuidados da correção**

Baixo: refatoração mecânica com o mesmo comportamento.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O tipo `HyperdriveBindingV1`, o `withDatabase` (com as mesmas opções `maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000` e o mesmo close) e a leitura de `env.PROD_DB` aparecem idênticos em groups-store-v1.ts:43-62/174-180, session-revocation-v1.ts:31-47/82-88 e access-grants-v1.ts:58-75/212-218. Num save-rule, `ruleGroupV1` abre uma conexão para `managedGroups()` (group-rules-v1.ts:52), `serializeRuleSaves` abre outra e a mantém durante as chamadas ao Graph, e `recordV1` → `record()` abre uma terceira enquanto a segunda segura a trava. São três abertas em sequência, até duas simultâneas, como o achado descreve. Os dois módulos de auth já importam `createGradebookPostgresDatabaseV1` de postgres-database-v1.ts, então centralizar ali não cria camada nova. Os ganchos de teste (`set*ForTestsV1`) não mudam. A severidade baixa é adequada.

</details>

---

### ENX-088 · BAIXA · Quatro funções quase idênticas para as leituras de monitoramento em system-health-http-v1

| Campo | Valor |
|---|---|
| Local | [`server/platform/system-health-http-v1.ts:116-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L116-L165) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/platform/system-health-http-v1.ts:166-192`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L166-L192)<br>[`server/platform/system-health-http-v1.ts:215-217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L215-L217) |

**Evidência**

`````ts
`historyReplyV1` (116-130), `signalsReplyV1` (131-145), `capacityReplyV1` (146-155) e `reviewReplyV1` (156-165) seguem o mesmo roteiro: `if (typeof binding?.X !== 'function') return reply(emptyX('unconfigured'));`, depois `const snapshot = await healthDeadlineV1(() => binding.X!(context, ...), 3000);`, depois `if (!isX(snapshot)) throw new Error('health-x-unavailable');` e por fim `return reply(snapshot);`.
`````

**Problema**

`historyReplyV1` (116-130), `signalsReplyV1` (131-145), `capacityReplyV1` (146-155) e `reviewReplyV1` (156-165) repetem o mesmo roteiro:
- `if (typeof binding?.X !== 'function') return reply(emptyX('unconfigured'));`
- `const snapshot = await healthDeadlineV1(() => binding.X!(context, ...), 3000);`
- `if (!isX(snapshot)) throw new Error('health-x-unavailable');`
- `return reply(snapshot);`
São cerca de 50 linhas com o mesmo prazo (3000 ms) e o mesmo tratamento, então mudar o prazo ou a validação exige quatro edições sincronizadas. Ao unificar, é preciso preservar a forma de chamada: `PORTAL_SERVICE` é um stub RPC (wrangler.jsonc:34-36, entrypoint PortalAdminEntrypoint), e no workerd `stub.metodo.call(stub, ...)` é interpretado como uma chamada remota a um método 'call', que não existe ("The RPC receiver does not implement the method \"call\""). O método tem de continuar sendo chamado como `binding.metodo(...)`.

**Correção necessária (passo a passo, linha a linha)**

1) Substitua as linhas 116-165 por uma função genérica que recebe a leitura pronta como closure:
```ts
async function monitorReplyV1(
  read: (() => Promise<unknown>) | null,
  empty: unknown,
  valid: (value: unknown) => boolean,
  failure: string,
): Promise<Response> {
  if (!read) return reply(empty);
  const snapshot = await healthDeadlineV1(read, 3000);
  if (!valid(snapshot)) throw new Error(failure);
  return reply(snapshot);
}
```
2) Linhas 216-217 (dentro de handleSystemHealthRequestV1), ANTES:
```ts
if (history) return await historyReplyV1(body, binding, context);
if (signals) return await signalsReplyV1(body, binding, context);
```
DEPOIS (o método é sempre chamado no próprio binding, nunca via `.call`):
```ts
if (history || signals) {
  if (!isHistoryRequestV1(body)) throw new HttpError(400, 'health-invalid-body');
  const before = body.before;
  return history
    ? await monitorReplyV1(
        typeof binding?.monitoringHistory === 'function' ? () => binding.monitoringHistory!(context, before) : null,
        emptyPortalHistoryV1('unconfigured'), isPortalHistoryV1, 'health-history-unavailable')
    : await monitorReplyV1(
        typeof binding?.monitoringSignals === 'function' ? () => binding.monitoringSignals!(context, before) : null,
        emptyPortalSignalsV1('unconfigured'), isPortalSignalsPageV1, 'health-signals-unavailable');
}
```
3) currentReplyV1, linhas 172-173, ANTES: `if (path === CAPACITY_ROUTE_V1) return capacityReplyV1(binding, context);` e `if (path === HEALTH_REVIEW_ROUTE_V1) return reviewReplyV1(binding, context);`. DEPOIS:
```ts
if (path === CAPACITY_ROUTE_V1)
  return monitorReplyV1(
    typeof binding?.monitoringCapacity === 'function' ? () => binding.monitoringCapacity!(context) : null,
    emptyPortalCapacityV1('unconfigured'), isPortalCapacitySampleV1, 'health-capacity-unavailable');
if (path === HEALTH_REVIEW_ROUTE_V1)
  return monitorReplyV1(
    typeof binding?.monitoringReview === 'function' ? () => binding.monitoringReview!(context) : null,
    emptyHealthReviewV1('unconfigured'), isHealthReviewV1, 'health-review-unavailable');
```
4) Não use `method.call(binding, ...)` nem extraia o método do stub para uma variável e o chame depois: no workerd isso vira a chamada RPC a 'call' e falha.
5) Testes: tests/observability/health-review-http-v1.test.ts e os demais testes de system-health cobrem as rotas com bindings simulados. Para cobrir o RPC real, há o padrão de tests/student-portal/runtime/system-health-public-entry.workerd.ts (Miniflare com serviceBindings para um WorkerEntrypoint), onde se pode incluir uma chamada a history/signals.
6) Validação: `npm run verify`. Depois do deploy, abra Saúde e confira Histórico, Sinais, Capacidade e Revisão.

**Ganho**

Cerca de 30 linhas a menos e um único lugar para prazo e validação das leituras de monitoramento.

**Risco / cuidados da correção**

Baixo: mesmo comportamento; atenção ao `this` do RPC, por isso o `method.call(binding, ...)`.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe (system-health-http-v1.ts:116-165), mas a correção proposta quebraria a produção. `PORTAL_SERVICE` é um binding RPC para `PortalAdminEntrypoint` (wrangler.jsonc:34-36). Testei no Miniflare/workerd do projeto: num stub de entrypoint, `const m = env.SVC.monitoringHistory; await m.call(env.SVC, ...)` lança "The RPC receiver does not implement the method \"call\"". A chamada direta e uma closure `() => env.SVC.monitoringHistory(...)` funcionam. Com `method.call(binding, ...)`, Histórico e Sinais da tela Saúde passariam a responder 503 sempre, e os testes em Node, com objetos simples, não detectariam. A simplificação continua válida se for feita com closures que chamam o método no próprio binding.

</details>

---

### ENX-089 · BAIXA · Alias classReferenceV1 duplica o nome de reportClassReferenceV1

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/prepare-v1.ts:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L38) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C16 |
| Outros locais | [`tests/student-identity/student-report-reader-v1.test.ts:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/student-report-reader-v1.test.ts#L9)<br>[`server/student-identity/reconciliation/domain-v1.ts:49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/domain-v1.ts#L49)<br>[`server/student-identity/reconciliation/domain-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/domain-v1.ts#L52)<br>[`server/student-identity/reconciliation/remove-v1.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L53) |

**Evidência**

`````ts
prepare-v1.ts:38: `export const classReferenceV1 = reportClassReferenceV1;`
Usos: prepare-v1.ts:78,146,302,303 e tests/student-identity/student-report-reader-v1.test.ts:9,73. server/attendance/student-report-v2.ts:15 importa direto `reportClassReferenceV1` de shared.
domain-v1.ts:49 `export type ReconciliationRuleV1`, :52 `export type ReconciliationPendingReasonV1`; remove-v1.ts:53 `export type RemovableStudentV1` (sem import fora do próprio arquivo, conforme grep e deadcode-unused.txt).
`````

**Problema**

prepare-v1.ts:38 exporta `export const classReferenceV1 = reportClassReferenceV1;`, um segundo nome para a regra compartilhada de chave de turma (shared/student-identity/reconciliation-normalization-v1). Em produção ele só aparece dentro do próprio arquivo (linhas 78, 146, 302 e 303) e é exportado apenas para um teste (tests/student-identity/student-report-reader-v1.test.ts:9 e :73). O outro consumidor da regra, server/attendance/student-report-v2.ts:15, importa o nome original. Ficam dois nomes para a mesma regra.

**Correção necessária (passo a passo, linha a linha)**

1) prepare-v1.ts:38: apague `export const classReferenceV1 = reportClassReferenceV1;`.
2) prepare-v1.ts:78, 146, 302 e 303: troque `classReferenceV1(` por `reportClassReferenceV1(`. A função já é importada na linha 13.
3) tests/student-identity/student-report-reader-v1.test.ts:9:
   ANTES: `import { classReferenceV1 } from '../../server/student-identity/reconciliation/prepare-v1';`
   DEPOIS: `import { reportClassReferenceV1 } from '../../shared/student-identity/reconciliation-normalization-v1';`
   e, na linha 73: `expect(item.key).toBe(reportClassReferenceV1(item.classLabel, item.shift, item.stageLabel));`
4) Não mexa nos `export` de ReconciliationRuleV1, ReconciliationPendingReasonV1 (domain-v1.ts:49 e :52) nem de RemovableStudentV1 (remove-v1.ts:53): eles fazem parte das assinaturas públicas de ReconciliationRowPlanV1 e removableStudentV1.
5) Validar com `npm run verify` (tsc, lint e testes) e rodar tests/student-identity/student-report-reader-v1.test.ts.

**Ganho**

Um só nome para a chave de turma no código e superfície pública menor no módulo.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: O alias classReferenceV1 (prepare-v1.ts:38) é real: dois nomes para a mesma regra. Em produção ele só é usado dentro do arquivo (linhas 78, 146, 302 e 303) e, fora dele, só em tests/student-identity/student-report-reader-v1.test.ts:9 e :73, enquanto server/attendance/student-report-v2.ts usa o nome original. A parte dos tipos não traz ganho. ReconciliationRuleV1 e ReconciliationPendingReasonV1 formam a interface exportada ReconciliationRowPlanV1 (domain-v1.ts:63-70), e RemovableStudentV1 é o tipo de retorno da função exportada removableStudentV1 (remove-v1.ts:65-69). Tirar o `export` só impede chamadores de nomear tipos que já fazem parte de assinaturas públicas, então essa parte sai da correção.

</details>

---

### ENX-090 · BAIXA · Literal text[] montado à mão em prepareReportV1 escapa aspas mas não barras invertidas

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/prepare-v1.ts:286-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L286-L290) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C16 |
| Outros locais | [`server/student-identity/reconciliation/apply-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L45)<br>[`tests/student-portal/runtime/reconciliation-prepare-response.postgres.ts:190-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-prepare-response.postgres.ts#L190-L202) |

**Evidência**

`````ts
prepare-v1.ts:286-290:
/** PostgreSQL text[] literal of the fixed difference sentences. */
function textArrayLiteralV1(values: readonly string[]): string {
  const quoted = values.map((value) => '"' + value.replaceAll('"', String.raw`\"`) + '"');
  return '{' + quoted.join(',') + '}';
}
prepare-v1.ts:362 e :377: `...,$14::text[],...` / `textArrayLiteralV1(differences),`
tests/student-portal/runtime/reconciliation-prepare-response.postgres.ts:196: `SET differences=ARRAY(SELECT jsonb_array_elements_text($2::text::jsonb))`
`````

**Problema**

O serializador próprio de array do PostgreSQL não escapa `\`: num literal de array, `\b` vira `b`. O teste de diferenças com barra invertida (reconciliation-prepare-response.postgres.ts:190-202) precisa gravar por outro caminho, jsonb_array_elements_text, para preservar o texto. Hoje as frases são fixas e só levam números, então não há dano atual, mas é uma função de escape incompleta mantida à mão, e o próprio código já usa o padrão seguro com JSON (apply-v1.ts:45).

**Correção necessária (passo a passo, linha a linha)**

1) prepare-v1.ts:362: troque `$14::text[]` por `ARRAY(SELECT jsonb_array_elements_text($14::text::jsonb))`.
2) prepare-v1.ts:377: troque `textArrayLiteralV1(differences)` por `JSON.stringify(differences)`.
3) Apague prepare-v1.ts:286-290 (textArrayLiteralV1); não há outros usos (grep).
4) Validar com tests/student-portal/runtime/reconciliation-prepare-response.postgres.ts (diferenças vazias, com acentos e com pontuação de literal) e reconciliation-pending.postgres.ts:397-416.

**Ganho**

Remove um escape caseiro incompleto e alinha com o padrão JSON → jsonb_array_elements_text do resto do módulo. Uma frase nova com texto livre (por exemplo, rótulo de turma) não corromperá a diferença gravada.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código. textArrayLiteralV1 (prepare-v1.ts:286-290) escapa `"` mas não `\`. Num literal de array do PostgreSQL, a barra invertida dentro de um elemento entre aspas escapa o caractere seguinte, então `\b` vira `b`, e uma barra no fim quebraria o literal. As frases atuais (prepare-v1.ts:253-275) só levam números, por isso o dano hoje é zero, como o próprio achado diz. A troca por `ARRAY(SELECT jsonb_array_elements_text($14::text::jsonb))` segue o padrão do módulo (apply-v1.ts:45) e, com lista vazia, produz '{}', não NULL, mantendo o comportamento de reconciliation-prepare-response.postgres.ts:160-170. textArrayLiteralV1 não tem outros usos. É uma simplificação de baixa severidade com risco muito baixo.

</details>

---

### ENX-091 · BAIXA · Regra do nome adotado reescrita na Conciliação (queries-v1.ts) em vez de ler student_presentation_v1; a view ainda tem um LEFT JOIN sem uso

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/queries-v1.ts:71-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L71-L77) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`server/student-identity/reconciliation/queries-v1.ts:71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L71)<br>[`server/student-identity/reconciliation/queries-v1.ts:77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L77)<br>[`migrations/student-portal/0025_reconciliation_credentials_v1.sql:508`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0025_reconciliation_credentials_v1.sql#L508)<br>[`docs/gradebook/DECISIONS.md:326`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md#L326) |

**Evidência**

`````ts
0015:167-174:
`CREATE VIEW gradebook.student_presentation_v1 WITH (security_barrier=true) AS`
`SELECT a.id AS student_id,a.ano AS academic_year,`
`  CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END AS name`
`FROM gradebook.aluno a`
`LEFT JOIN gradebook.student_reconciliation_scope_v1 s ...`
`LEFT JOIN gradebook.student_report_profile_v1 p ...`
`LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id`
`LEFT JOIN gradebook.student_source_link_v1 l ON l.academic_year=p.academic_year AND l.source_id=p.source_id AND l.student_uid=p.student_uid;`
O alias `l` não aparece no SELECT. Nenhuma migration posterior redefine a view (0025 só muda o owner, l.508). A mesma expressão está duas vezes em server/student-identity/reconciliation/queries-v1.ts:71 e :77: `CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END`. DECISIONS.md:326 diz que o nome adotado vale 'por gradebook.student_presentation_v1'.
`````

**Problema**

A DECISIONS.md:326 manda que o nome adotado (Relação ou Relatório) valha para Alunos, Portal, Desempenho e Conselho por gradebook.student_presentation_v1. Desempenho (relational-performance-v2.ts:241), Conselho (relational-council-v3.ts:248, 253) e Frequência (attendance/service-v2.ts:640) leem a view. A Conciliação/Alunos, porém, repete a expressão `CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END` duas vezes no CTE people de RECONCILIATION_ROWS_SQL_V1 (queries-v1.ts:71, no item JSON, e :77, na coluna usada em ordenação e filtro). Uma mudança futura na regra exigiria editar a view e esses dois pontos. Na view (0015:167-174), o `LEFT JOIN gradebook.student_source_link_v1 l` não é usado no SELECT. Como chega pela chave única UNIQUE(academic_year,source_id,student_uid) (0015:92), não multiplica linhas e o planejador o elimina, então não há custo, apenas uma leitura enganosa.

**Correção necessária (passo a passo, linha a linha)**

1) Principal, só código: em server/student-identity/reconciliation/queries-v1.ts, no CTE people, acrescentar depois do JOIN da l.79 (`LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id`):
```
    LEFT JOIN gradebook.student_presentation_v1 sp ON sp.student_id=a.id AND sp.academic_year=a.ano
```
Trocar na l.71 `'name',CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END,` por `'name',sp.name,`, e na l.77 `CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END AS name` por `sp.name AS name`. O resultado é o mesmo, porque a view usa as mesmas junções de escopo, perfil e observação. gradebook_app já tem SELECT na view (0015:176, preservado pela troca de dono da 0025:508). Os joins s, p e o continuam necessários para os outros campos.
2) Opcional, só legibilidade (o planejador já remove o join): recriar a view sem o join `l` numa migration, executada como dono e com CREATE temporário no schema, como na Portal 0025:496-497/525:
```
BEGIN; SET LOCAL lock_timeout='5s';
GRANT student_reconciliation_bridge_v1 TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;
GRANT CREATE ON SCHEMA gradebook TO student_reconciliation_bridge_v1;
SELECT set_config('gradebook.migration_role',current_user,true);
SET LOCAL ROLE student_reconciliation_bridge_v1;
CREATE OR REPLACE VIEW gradebook.student_presentation_v1 WITH (security_barrier=true) AS
SELECT a.id AS student_id,a.ano AS academic_year,
  CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END AS name
FROM gradebook.aluno a
LEFT JOIN gradebook.student_reconciliation_scope_v1 s ON s.academic_year=a.ano
LEFT JOIN gradebook.student_report_profile_v1 p ON p.academic_year=a.ano AND p.student_uid=a.student_uid
LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id;
DO $$ BEGIN EXECUTE format('SET LOCAL ROLE %I',current_setting('gradebook.migration_role')); END $$;
REVOKE CREATE ON SCHEMA gradebook FROM student_reconciliation_bridge_v1;
REVOKE student_reconciliation_bridge_v1 FROM CURRENT_USER;
COMMIT;
```
Colocar no fim de GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 e atualizar a lista exata em tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:77-83. As mesmas colunas preservam grants e a view dependente student_portal.academic_student_v1 (0025:145).
Validação: tests/student-portal/runtime/reconciliation-credentials.postgres.ts, que cobre listV1/pendingCountV1 e lê a view na l.586, no ambiente postgres descartável. Para o item 2, também tests/gradebook/performance/relational-performance-v2.test.ts e tests/gradebook/council-v3/relational-council-service-v3.test.ts.

**Ganho**

Uma view mais simples e honesta e a regra do nome adotado concentrada num único núcleo, como exige a DECISIONS.

**Risco / cuidados da correção**

Baixo. Mesmas colunas e mesmo resultado. A migration exige o padrão de troca de owner.

<details><summary>Notas da verificação</summary>

Verificador: Os dois fatos procedem: o alias l não é usado em student_presentation_v1 (0015:174), e a regra do nome adotado está reescrita duas vezes em queries-v1.ts:71 e :77, enquanto DECISIONS.md:326 diz que o nome vale para Alunos, Portal, Desempenho e Conselho 'por gradebook.student_presentation_v1'. Ajustes: (1) o LEFT JOIN sem uso não custa nada em execução, porque o PostgreSQL remove o join pela chave única UNIQUE(academic_year,source_id,student_uid) (0015:92); mexer na view rende só legibilidade e exige migration com troca de dono; (2) a migration proposta falharia: CREATE OR REPLACE VIEW exige CREATE no schema gradebook para student_reconciliation_bridge_v1, que só existiu temporariamente na Portal 0025:497/525. A correção principal passa a ser a mudança só de código em queries-v1.ts, e a âncora muda para lá.

</details>

---

### ENX-092 · BAIXA · Ternário morto em resolveReconciledSourcesV2: normalized nunca está vazio nesse ponto

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/resolve-source-batch-v2.ts:43-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/resolve-source-batch-v2.ts#L43-L63) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C16 |

**Evidência**

`````ts
resolve-source-batch-v2.ts:43: `if (!normalized.length) return inputs.map(() => ({ state: 'not_found', decisionVersion: 0 }));`
resolve-source-batch-v2.ts:50-63:
  const rows = normalized.length
    ? await tx.query(
        `WITH wanted AS ( ... ) ... ORDER BY w.ordinal,o.id`,
        [JSON.stringify(normalized)],
      )
    : [];
`````

**Problema**

A linha 43 já retorna quando `normalized` está vazio, então `normalized.length` na linha 50 é sempre verdadeiro e o ramo `: []` nunca executa. O ternário só torna o fluxo mais difícil de ler e sugere um caso que não existe.

**Correção necessária (passo a passo, linha a linha)**

resolve-source-batch-v2.ts:50-63:
   ANTES: `const rows = normalized.length
    ? await tx.query(`...`, [JSON.stringify(normalized)])
    : [];`
   DEPOIS: `const rows = await tx.query(`...`, [JSON.stringify(normalized)]);`
Não há chamadores a ajustar (server/attendance/service-v2.ts:214 e os testes usam só o retorno). Validar com tests/attendance/native-stack-v2.integration.test.ts e reconciliation-core.postgres.ts.

**Ganho**

Menos código e um caso fictício a menos para o leitor.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código. resolve-source-batch-v2.ts:43 retorna quando `normalized` está vazio, então em 50-63 `normalized.length` é sempre verdadeiro e o ramo `: []` é inalcançável. O único chamador de produção é server/attendance/service-v2.ts:214, e os testes usam só o retorno. A remoção não muda comportamento. O ganho é pequeno mas real (menos código e nenhum caso fictício), e a severidade baixa é adequada.

</details>

---

### ENX-093 · BAIXA · SHA-256 em hexadecimal implementado 5 vezes no módulo de fotos

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/edit-service-v1.ts:72-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/edit-service-v1.ts#L72-L87) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/write-coordinator-v1.ts:54-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L54-L65)<br>[`server/student-photos/storage-v1.ts:13-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L13-L16)<br>[`shared/student-photos/admin-http-v1.ts:190-199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/admin-http-v1.ts#L190-L199)<br>[`shared/student-photos/write-v1.ts:116-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/write-v1.ts#L116-L118) |

**Evidência**

`````ts
edit-service-v1.ts:79-82:
    const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', copy.buffer)), (byte) => byte.toString(16).padStart(2, '0')).join('');
write-coordinator-v1.ts:57-60: idem (metadataOf)
storage-v1.ts:13-16: const hex = ...; const sha256 = async (bytes) => hex(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer));
shared/student-photos/admin-http-v1.ts:192-195: idem
shared/student-photos/write-v1.ts:116-118: idem (photoWriteFingerprintV1)
`````

**Problema**

Cinco cópias do mesmo cálculo (digest e hex), três delas criando antes uma cópia do buffer. O hash é a base da integridade das fotos (assets, recibos, Storage), e qualquer ajuste, como zerar cópias ou aceitar subarray, precisa ser feito em cinco lugares. edit-service `metadata()` e write-coordinator `metadataOf()` montam inclusive o mesmo objeto PhotoVariantMetadataV1.

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-photos/write-v1.ts: exportar
export async function photoSha256HexV1(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes);
  try { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', copy)), (b) => b.toString(16).padStart(2, '0')).join(''); } finally { copy.fill(0); }
}
e usá-la em photoWriteFingerprintV1 (linhas 116-118).
2) edit-service-v1.ts:77-86 e write-coordinator-v1.ts:55-64: `const sha256 = await photoSha256HexV1(bytes)`. Melhor ainda: edit-service `metadata()` passa a reutilizar uma única função `photoVariantMetadataOfV1(bytes, width, height)` exportada do coordenador.
3) storage-v1.ts:13-16: apagar `hex` e `sha256` e importar photoSha256HexV1 (linhas 135 e 163).
4) shared/student-photos/admin-http-v1.ts:190-199: `if ((await photoSha256HexV1(bytes)) !== metadata.sha256) throw ...`.
Testes: tests/student-photos/write-contract-v1.test.ts, write-digest-lifetime-v1.test.ts e storage-v1.test.ts.

**Ganho**

Cerca de 25 linhas a menos e uma implementação única do hash usado em todas as verificações de integridade.

**Risco / cuidados da correção**

Baixo. Manter a cópia com zeragem, que write-digest-lifetime-v1.test.ts provavelmente verifica.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: o mesmo cálculo de SHA-256 em hexadecimal aparece em edit-service-v1.ts:77-86, write-coordinator-v1.ts:54-65, storage-v1.ts:13-16, shared/student-photos/admin-http-v1.ts:190-199 e shared/student-photos/write-v1.ts:116-118, e não existe helper compartilhado no repositório (grep). O teste write-digest-lifetime-v1.test.ts aceita tanto ArrayBuffer quanto Uint8Array na entrada do digest (linhas 24-27) e verifica que a cópia é zerada. O helper proposto, que copia, faz o digest e zera em finally, preserva isso. Ganho pequeno de manutenção, com severidade baixa adequada.

</details>

---

### ENX-094 · BAIXA · Guarda de transferência do Storage duplicada entre edição e recuperação de fotos

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/edit-service-v1.ts:185-211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/edit-service-v1.ts#L185-L211) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/runtime-service-v1.ts:164-188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L164-L188)<br>[`server/student-photos/edit-service-v1.ts:96-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/edit-service-v1.ts#L96-L100) |

**Evidência**

`````ts
edit-service-v1.ts:190-210:
    return async (action: PhotoStorageActionV1): Promise<void> => {
      await this.authorize(context, signal);
      if (action.kind === 'upload') {
        if (action.context.actorId !== context.actorId || action.context.studentUid !== context.studentUid || action.requestId !== command.requestId)
          throw new PhotoWriteErrorV1('receipt-conflict');
        await this.options.guard.assertTransfer(context, command.requestId, { kind: 'upload', variant: action.variant, metadata: action.metadata });
      } else
        await this.options.guard.assertTransfer(context, command.requestId, { kind: 'remove', asset: action.asset });
      signal.throwIfAborted();

runtime-service-v1.ts:164-182 (recover):
      const transport = storage(async (action) => {
        signal.throwIfAborted();
        await authorize(context);
        if (action.kind === 'upload') {
          if (action.requestId !== requestId || action.context.studentUid !== context.studentUid || action.context.actorId !== context.actorId)
            throw new PhotoWriteErrorV1('receipt-conflict');
          await guard.assertTransfer(context, requestId, { kind: 'upload', ... });
        } else await guard.assertTransfer(context, requestId, { kind: 'remove', asset: action.asset });
        signal.throwIfAborted();
`````

**Problema**

A mesma regra de segurança, que decide quais uploads e remoções o Storage aceita, existe em duas cópias quase idênticas. O mesmo vale para o wrapper de authorize com throwIfAborted antes e depois (edit-service-v1.ts:96-100 e runtime-service-v1.ts:184-188). Uma correção feita em uma cópia e esquecida na outra deixaria o caminho de recuperação com uma guarda diferente da gravação normal.

**Correção necessária (passo a passo, linha a linha)**

1) write-guard-v1.ts: exportar uma função
export function photoTransferAuthorizerV1(guard: Pick<PhotoWriteGuardV1,'assertTransfer'>, authorize: (c: PhotoWriteContextV1) => Promise<void>, context: PhotoWriteContextV1, requestId: string, signal: AbortSignal) {
  return async (action: PhotoStorageActionV1) => { signal.throwIfAborted(); await authorize(context); signal.throwIfAborted(); /* corpo atual de edit-service-v1.ts:192-208 usando requestId */ signal.throwIfAborted(); };
}
(o import de PhotoStorageActionV1 é só de tipo, então não cria ciclo de runtime).
2) edit-service-v1.ts:185-211: apagar transferGuard. Na linha 229: `const storage = this.options.storage(photoTransferAuthorizerV1(this.options.guard, this.options.authorize, context, command.requestId, signal));`.
3) runtime-service-v1.ts:164-182: `const transport = storage(photoTransferAuthorizerV1(guard, authorize, context, requestId, signal));`.
Testes: tests/student-photos/write-cleanup-authority-v1.test.ts, edit-service-v1.test.ts e runtime-publication-order-v1.test.ts.

**Ganho**

Cerca de 20 linhas a menos e uma única definição da guarda de transferência para os dois fluxos.

**Risco / cuidados da correção**

Baixo. Só move código. Conferir que a ordem throwIfAborted, authorize, verificações continua igual nos dois caminhos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: edit-service-v1.ts:185-211 (transferGuard) e runtime-service-v1.ts:164-182 têm a mesma regra (mesmo ator, aluno e requestId no upload, guard.assertTransfer para upload e remoção, throwIfAborted no fim). A única diferença é que a versão de edição chama throwIfAborted também depois do authorize (por meio de this.authorize, linhas 96-100). Unificar numa função que use a ordem throwIfAborted, authorize, throwIfAborted não perde nada e deixa os dois fluxos com a mesma guarda. O import de PhotoStorageActionV1 em write-guard-v1.ts seria só de tipo, sem ciclo em tempo de execução. Ganho pequeno e real, com severidade baixa adequada.

</details>

---

### ENX-095 · BAIXA · Opções de produção sempre fixas (enabled, durablePayload) e allowed() repetindo requestAllowed()

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/http/admin-v1.ts:33-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/admin-v1.ts#L33-L95) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/http/runtime-v1.ts:67-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L67-L83)<br>[`server/student-photos/http/runtime-v1.ts:277-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L277-L279)<br>[`server/student-photos/write-repository-v1.ts:35-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L35-L40)<br>[`server/student-photos/write-repository-v1.ts:104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L104)<br>[`tests/student-photos/admin-http-v1.test.ts:68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/admin-http-v1.test.ts#L68) |

**Evidência**

`````ts
admin-v1.ts:34-35: /** Server-controlled gate. Absent/false never consumes the image body. */ enabled: boolean;
admin-v1.ts:169: if (options.enabled !== true) return fail('disabled');
Único chamador (runtime-v1.ts:277-279): return await servePhotoAdminV1(request, env, { enabled: true, ...
enabled: false só em tests/student-photos/admin-http-v1.test.ts:68.

admin-v1.ts:82-94 (allowed) repete runtime-v1.ts:69-82 (requestAllowed): origin === OFFICIAL_ORIGIN, sem search/hash/credenciais, host, x-forwarded-host/x-original-url, Origin e X-Student-Photo-Request, sec-fetch-site.

write-repository-v1.ts:35-40: /** Production composition enables durablePayload; protocol-only fixtures may omit it. */ private readonly durablePayload = false,
Único uso em produção: runtime-service-v1.ts:32 new PhotoWriteRepositoryV1(database, true).
`````

**Problema**

`enabled` é sempre true em produção, então o estado 'disabled' (status 404) só existe para testes (C2). `durablePayload` é sempre true em produção e o default false só serve a fixtures, o que deixa em produção um modo sem payload durável que a recuperação (recover, que depende de write_payload_v1) não suporta. Em toda chamada de preview e save, as checagens de origem e cabeçalho rodam duas vezes, porque runtime-v1 já validou com requestAllowed antes de delegar. A única diferença de allowed() é a exigência de OFFICIAL_ORIGIN fixa em produção (linhas 75-76). Configuração duplicada facilita divergência: uma das funções já trata `url.search` de forma diferente para imagem.

**Correção necessária (passo a passo, linha a linha)**

1) admin-v1.ts: remover `enabled` de PhotoAdminHttpOptionsV1 (linhas 34-35) e a linha 169. Em runtime-v1.ts:278, remover `enabled: true,`. Em tests/student-photos/admin-http-v1.test.ts:68, apagar o caso `enabled: false`. Manter 'disabled' no contrato shared/student-photos/admin-http-v1.ts só se outro ponto usar (grep "'disabled'" em src/features/student-photos).
2) admin-v1.ts:72-95: reduzir allowed() à verificação exclusiva do ambiente (linhas 73-81) ou levar essa verificação para requestAllowed em runtime-v1.ts:67-83 e apagar allowed() e a chamada da linha 171. Os testes de admin-http-v1.test.ts que chamam servePhotoAdminV1 direto com cabeçalhos inválidos (linhas 80-130) passam a usar servePhotoRuntimeV1 ou um helper que aplique requestAllowed.
3) write-repository-v1.ts:37-40 e 104: remover o parâmetro durablePayload (sempre gravar o payload em claim), tornar `payload` obrigatório em claim() (linha 123) e ajustar os fixtures tests/student-portal/admin/photo-write-1119.postgres.ts:150 e photo-edit-guard-1119.postgres.ts:143 para passar os bytes. Em runtime-service-v1.ts:32: `new PhotoWriteRepositoryV1(database)`.
Validação: npm run verify.

**Ganho**

Menos ramos que nunca rodam em produção, uma única definição das regras de origem do módulo de fotos e o fim de um modo de gravação sem payload que impediria a recuperação.

**Risco / cuidados da correção**

Baixo. O impacto maior é nos testes, que deixam de exercitar modos inexistentes em produção.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado nos três pontos. (1) `enabled` é sempre true no único chamador (runtime-v1.ts:278); só tests/student-photos/admin-http-v1.test.ts:68 usa false, e o estado 'disabled' só existe no mapa de statuses e no enum compartilhado (shared/student-photos/admin-http-v1.ts:85). (2) allowed() (admin-v1.ts:72-95) repete as verificações de requestAllowed (runtime-v1.ts:67-83), que já rodou antes de delegar (runtime-v1.ts:267). A parte exclusiva de allowed() é a do ambiente e da origem fixa (73-81). (3) durablePayload é true em produção (runtime-service-v1.ts:32) e o padrão false só atende fixtures (photo-write-1119.postgres.ts:150, photo-edit-guard-1119.postgres.ts:143). Sem payload, recover não consegue reconstruir. A correção lista os testes afetados. Ao aplicar o passo 2, também é preciso atualizar docs/student-photos/ADMIN_HTTP_V1.md:65-71, que descreve as verificações feitas pelo handler. Severidade baixa adequada.

</details>

---

### ENX-096 · BAIXA · canWrite do catálogo de fotos é sempre true: mayWriteV1 repete a mesma checagem e a flag write não tem efeito

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/http/runtime-v1.ts:108-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L108-L121) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-portal/admin-client/pages-context-v1.ts:25-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L27)<br>[`server/student-photos/http/runtime-v1.ts:268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L268)<br>[`server/student-photos/http/runtime-v1.ts:313-318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L313-L318)<br>[`src/features/student-photos/catalog-client-v1.ts:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/catalog-client-v1.ts#L22)<br>[`src/features/student-photos/avatar-backfill-v1.ts:61-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/avatar-backfill-v1.ts#L61-L68) |

**Evidência**

`````ts
runtime-v1.ts:109-121:
async function mayWriteV1(request, env, traceId, reader) {
  const writeContext = await verifiedPagesContextV1(request, env, true, traceId, PHOTO_AREAS_V1);
  return typeof writeContext !== 'string' && writeContext.actorId.toLowerCase() === reader.actorId && writeContext.tenantId === reader.tenantId;
}
runtime-v1.ts:330-335:
    await authorize(context);
    const canWrite = await mayWriteV1(request, env, traceId, {...});
    return json({ version: 1, state: 'catalog', traceId, canWrite, catalog });

server/student-portal/admin-client/pages-context-v1.ts:25-27:
  const capability = write ? 'platform.settings.write' : 'platform.settings.read';
  const capabilities = capabilitiesForSession(session);
  if (!areas.some((area) => capabilities.includes(areaCapabilityV1(area)))) return 'forbidden';
`````

**Problema**

Em verifiedPagesContextV1, o parâmetro `write` só escolhe o texto de `capability` devolvido. A checagem real (sessão e área) é a mesma para leitura e escrita, e nenhum código de server/student-photos lê `capability` (grep). Assim, quando mayWriteV1 roda, logo depois de `authorize(context)` (linha 330), que já validou sessão, ator, tenant e área, ele sempre devolve true. A resposta `canWrite` é uma constante disfarçada. Também por isso o `write` calculado na linha 268 e passado a requirePagesContextV1 (linhas 130, 272, 299) não muda nada: open, recover, preview e save exigem exatamente a mesma permissão que state e image. Isso é coerente com a #1513, mas o código dá a impressão de uma separação leitura/escrita que não existe. Além disso, para a rota `state`, o serviço completo é montado (linhas 313-318: PhotoCatalogServiceV1, PhotoStorageV1, repositórios) sem ser usado, porque o catálogo vem de `repository.state` (linha 329). Com isso, até a leitura de estado falha se PHOTO_STORAGE_SERVICE_KEY estiver ausente (storage-v1.ts:74).

**Correção necessária (passo a passo, linha a linha)**

1) runtime-v1.ts:108-121: apagar mayWriteV1.
2) runtime-v1.ts:330-335:
ANTES: await authorize(context);
       const canWrite = await mayWriteV1(request, env, traceId, { actorId: context.actorId, tenantId: initial.tenantId });
       return json({ version: 1, state: 'catalog', traceId, canWrite, catalog });
DEPOIS: await authorize(context);
        return json({ version: 1, state: 'catalog', traceId, canWrite: true, catalog });
(Mantém o contrato de src/features/student-photos/catalog-client-v1.ts:22. Se quiser remover o campo, ajustar também avatar-backfill-v1.ts:61-68 e student-photo-panel-v1.tsx:154 e 164, onde o cliente já combina com `allowedByParent`.)
3) runtime-v1.ts:124-134 e 268: tirar o parâmetro `write` de requirePagesContextV1 (usar sempre `false`) e apagar a variável `write`, já que não há distinção de permissão. Se a distinção leitura/escrita for desejada, ela tem que ser implementada em verifiedPagesContextV1 (fora deste lote) com decisão do responsável.
4) runtime-v1.ts:313-318: criar o serviço só depois de tratar `path === paths.state` (ou só dentro dos ramos image, open e recover).
Testes: tests/student-photos/catalog-review-v1.test.ts e avatar-backfill-v1.test.ts. Validação: abrir o painel de foto e conferir que `canWrite` continua true.

**Ganho**

Uma verificação de sessão a menos por leitura de catálogo, a rota state sem montar serviços que não usa, e um código que não sugere uma autorização de escrita inexistente.

**Risco / cuidados da correção**

Baixo. O comportamento observável não muda.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. Em verifiedPagesContextV1 (pages-context-v1.ts:25-27), `write` só escolhe o texto de `capability`. A verificação real (cookie, sessão e área) é a mesma nos dois casos, e nenhum arquivo em server/student-photos lê `capability`. mayWriteV1 (runtime-v1.ts:109-121) roda logo depois de authorize (linha 330), que já exigiu `current.actorId.toLowerCase() === context.actorId` e o mesmo tenant, então sempre devolve true, salvo uma revogação que ocorra exatamente entre as duas chamadas. Também é verdade que createPhotoRuntimeServiceV1 (linhas 313-318) monta PhotoCatalogServiceV1 e, portanto, PhotoStorageV1, que lança exceção sem PHOTO_STORAGE_SERVICE_KEY (storage-v1.ts:74), mesmo na rota /state, que usa só repository.state. O cliente (catalog-client-v1.ts:22, avatar-backfill-v1.ts:61-68, student-photo-panel-v1.tsx:154 e 164) continua funcionando com `canWrite: true`. Severidade baixa e correção correta.

</details>

---

### ENX-097 · BAIXA · upload() do Storage pode ler o mesmo objeto duas vezes seguidas para confirmar existência

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/storage-v1.ts:200-203`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L200-L203) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/storage-v1.ts:180-192`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L180-L192) |

**Evidência**

`````ts
storage-v1.ts:200-203:
    await response.body?.cancel();
    if (!response.ok && !(await checkExisting())) throw new Error('student-photo-storage-upload');
    if (!(await checkExisting())) throw new Error('student-photo-storage-verify');
    return asset;

checkExisting (180-192): await this.authorize(action); ... const bytes = await this.read(asset, signal);
`````

**Problema**

Quando o POST falha (por exemplo 409 de objeto já existente, após uma corrida ou retomada) e o objeto existe, checkExisting roda duas vezes seguidas. Cada execução faz uma autorização completa (sessão, transação de resolve e transação do guard) e um GET de até 128 KB no Storage. A segunda chamada não acrescenta nada à primeira.

**Correção necessária (passo a passo, linha a linha)**

storage-v1.ts:200-203:
ANTES:
    if (!response.ok && !(await checkExisting())) throw new Error('student-photo-storage-upload');
    if (!(await checkExisting())) throw new Error('student-photo-storage-verify');
DEPOIS:
    if (!(await checkExisting()))
      throw new Error(response.ok ? 'student-photo-storage-verify' : 'student-photo-storage-upload');
A tabela de verdade é a mesma nos 4 casos (ok ou não, existe ou não), com a mesma mensagem de erro. Testes: tests/student-photos/storage-v1.test.ts. Se algum caso conta chamadas de fetch no caminho 409, ajustar a contagem esperada.

**Ganho**

Uma autorização e uma leitura do Storage a menos no caminho de retomada ou conflito, e duas linhas a menos.

**Risco / cuidados da correção**

Nulo. O comportamento é equivalente.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: em storage-v1.ts:201-202, quando o POST falha e o objeto existe, checkExisting() roda duas vezes seguidas. Cada execução faz uma autorização completa (transferGuard: sessão, resolve e uma transação do guard) e um GET de até 128 KB no Storage. A reescrita `if (!(await checkExisting())) throw new Error(response.ok ? 'student-photo-storage-verify' : 'student-photo-storage-upload');` tem a mesma tabela de verdade nos 4 casos, com as mesmas mensagens, e propaga as exceções de checkExisting do mesmo jeito. Correção segura e equivalente.

</details>

---

### ENX-098 · BAIXA · Leitura acadêmica ao vivo (ACADEMIC_STUDENT_QUERY_V1 e readOfficial*) é código de produção usado só por testes

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/academic/academic-reader-v1.ts:44-348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L44-L348) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`shared/student-portal-contracts/ports-v1.ts:160-169`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L160-L169)<br>[`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:174-181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L174-L181)<br>[`tests/student-portal/academic/academic-reader-v1.test.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/academic/academic-reader-v1.test.ts#L31)<br>[`tests/student-portal/runtime/migrations.postgres.ts:1644-1697`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L1644-L1697)<br>[`tests/student-portal/admin/atomic-publication-v2.postgres.ts:652-658`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/atomic-publication-v2.postgres.ts#L652-L658)<br>[`migrations/student-portal/0008_atomic_publication_v2.sql:55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L55) |

**Evidência**

`````ts
academic-reader-v1.ts:46-49 (activeInstrument), 51-76 (ACADEMIC_STUDENT_QUERY_V1), 303-348:
export class AcademicStudentReaderPostgresV1
  implements AcademicStudentReaderV1<StudentPortalPostgresQueryV1>, AcademicStudentReaderPortV1 {
  async readOfficial(link, expectedDataVersion) { const result = await this.snapshot(this.sql, ...
  async readOfficialInTransaction(tx, link, expectedDataVersion) {...}
  async readPublicationSourceInTransaction(tx, link, expectedDataVersion) {...}
  private async snapshot(...) { const rows = await tx.unsafe(ACADEMIC_STUDENT_QUERY_V1, ...

Único uso em produção (server/student-portal/publication/scoped-self-v2.ts:76):
  const source = reader.projectPreparedSourceV2(context.account.link!, revision, {
`````

**Problema**

Em produção, AcademicStudentReaderPostgresV1 só é usado por `projectPreparedSourceV2`, sobre a edição gravada (server/student-portal/publication/scoped-self-v2.ts:76, 249 e 381). Os métodos `readOfficial` (308-316), `readOfficialInTransaction` (318-324), `readPublicationSourceInTransaction` (327-336) e `snapshot` (338-348), a consulta `ACADEMIC_STUDENT_QUERY_V1` (51-76) e o adaptador `activeInstrument` (46-49) aparecem só em testes: tests/student-portal/academic/academic-reader-v1.test.ts (31-305), tests/student-portal/runtime/migrations.postgres.ts:1644-1697 (inclusive um EXPLAIN da consulta) e tests/student-portal/admin/atomic-publication-v2.postgres.ts:652-658, onde servem de oráculo para comparar com a captura SQL `publication_source_rows_v2`. As interfaces AcademicStudentReaderPortV1 (shared/student-portal-contracts/ports-v1.ts:160-169) e AcademicStudentReaderV1 (shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:174-181) só são implementadas (academic-reader-v1.ts:304) e nenhum código as consome. O resultado é código de produção mantido só como oráculo de teste, que sugere um segundo caminho de leitura acadêmica 'ao vivo' que o Portal não usa. A documentação ainda o descreve como consumidor ativo (docs/gradebook/CONSUMER_MAP.md:71 e docs/gradebook/CONTRACTS.md:172).

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/academic/live-academic-source-fixture-v1.ts com: o adaptador `activeInstrument` e a constante ACADEMIC_STUDENT_QUERY_V1 copiados de academic-reader-v1.ts:44-76 (importando ACTIVE_INSTRUMENT_PREDICATE_V1 de server/gradebook/persistence/postgres/active-instrument-predicate-v1); uma função `readLiveSourceV1(tx, link, expectedDataVersion)` que repete `snapshot` (338-348): `const rows = await tx.unsafe(ACADEMIC_STUDENT_QUERY_V1,[link.academicYear, link.studentId]); if (rows.length !== 1 || rows[0].data_version !== expectedDataVersion) return null; return new AcademicStudentReaderPostgresV1(tx).projectPreparedSourceV2(link, expectedDataVersion, rows[0]);`; e helpers `readOfficialV1(tx, link, version)`, que devolve `{ dataVersion, ...academicToSelfV1(result.student, result.accountId) }`, e `readOfficialInTransactionV1`, que devolve `result?.student ?? null`, com o mesmo comportamento dos métodos removidos.
2) server/student-portal/academic/academic-reader-v1.ts: apagar as linhas 44-76 e os métodos das linhas 308-348. Na linha 304, tirar `implements AcademicStudentReaderV1<StudentPortalPostgresQueryV1>, AcademicStudentReaderPortV1`. Remover os imports que ficarem sem uso: ACTIVE_INSTRUMENT_PREDICATE_V1 (linha 36), `type AcademicStudentReaderV1` (linha 8) e AcademicStudentReaderPortV1 (linha 19). Manter `AcademicStudentV1`, que a linha 410 usa. Manter o construtor `constructor(private readonly sql: StudentPortalPostgresQueryV1)` (ou torná-lo `_sql`) para não mexer em scoped-self-v2.ts:249 e 381 nem em tests/student-portal/academic/parallel-visibility-848.test.ts:22, approved-recovery-848.test.ts:54, tests/gradebook/performance/parallel-visibility-848-ui.test.tsx:48, parallel-quantitative-850.test.ts:167, tests/gradebook/student-experience/decimal-persistence-837.test.ts:184 e observations-names-v1.test.ts:256.
3) Testes que passam a usar o fixture: academic-reader-v1.test.ts (troca `reader.readOfficial(link, v)` por `readOfficialV1(sql, link, v)` e `reader.readOfficialInTransaction(sql, ...)` por `readOfficialInTransactionV1(sql, ...)`), runtime/migrations.postgres.ts:21-22 e 1644-1697 (import da constante e das funções) e admin/atomic-publication-v2.postgres.ts:652-654 (`readLiveSourceV1(portal, link, revision)` no lugar de `readPublicationSourceInTransaction`).
4) Interfaces: abrir antes uma issue de contrato ([BN][CONTRATO] para shared/gradebook-contracts, conforme o AGENTS.md) e então remover AcademicStudentReaderPortV1 (ports-v1.ts:160-169) e AcademicStudentReaderV1 (academic-student-reader-v1.ts:174-181).
5) Documentação: em docs/gradebook/CONSUMER_MAP.md:71, trocar a menção a `readOfficial` por `projectPreparedSourceV2` (leitura apenas da edição aprovada). Em docs/gradebook/CONTRACTS.md:172, registrar a retirada de AcademicStudentReaderV1. Não editar migrations/student-portal/0008_atomic_publication_v2.sql, que já está aplicada: o comentário da linha 55 pode continuar citando o nome, e o fixture deve ter um comentário dizendo que guarda a consulta de referência.
Validação: npm run verify no head final. Os testes de equivalência SQL × projetor (atomic-publication-v2.postgres.ts:650-665) continuam usando o mesmo oráculo, agora a partir do fixture.

**Ganho**

Cerca de 90 linhas a menos no bundle do Portal e um só caminho de leitura acadêmica em produção, o que deixa claro que o Portal lê apenas a edição aprovada.

**Risco / cuidados da correção**

Baixo: só move código entre produção e testes. Mexer nas interfaces compartilhadas exige a issue de contrato.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: readOfficial, readOfficialInTransaction, readPublicationSourceInTransaction, snapshot e ACADEMIC_STUDENT_QUERY_V1 só aparecem em testes (academic-reader-v1.test.ts, runtime/migrations.postgres.ts:1644-1697 e admin/atomic-publication-v2.postgres.ts:652-658). Em produção só se usa projectPreparedSourceV2 (scoped-self-v2.ts:76, 249 e 381), e as interfaces AcademicStudentReaderPortV1 e AcademicStudentReaderV1 só são implementadas. A correção, porém, precisa de ajustes: (a) propunha editar o comentário da migration já aplicada 0008_atomic_publication_v2.sql:55, e alterar uma migration aplicada fere a integridade de migrations exigida no AGENTS.md; o comentário deve ficar como está ou ser explicado na documentação; (b) faltavam as referências em docs/gradebook/CONSUMER_MAP.md:71 (cita `readOfficial`) e docs/gradebook/CONTRACTS.md:172 (cita AcademicStudentReaderV1); (c) o construtor precisa ser mantido, porque 9 pontos instanciam a classe (scoped-self-v2.ts:249 e 381 e 6 arquivos de teste com `new AcademicStudentReaderPostgresV1({ unsafe })`). O ganho no bundle é pequeno (cerca de 3 KB de texto). O ganho real é ficar claro que existe um único caminho de leitura em produção.

</details>

---

### ENX-099 · BAIXA · Adaptador officialEditionTermV1 não muda nenhum resultado desde a BN-DEC-042

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/academic/academic-reader-v1.ts:131-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L131-L147) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C17, X9 |
| Outros locais | [`server/student-portal/academic/term-closing-v1.ts:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L79-L81)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:288-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L288-L290)<br>[`docs/gradebook/PARALLEL_VISIBILITY_848.md:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PARALLEL_VISIBILITY_848.md#L30) |

**Evidência**

`````ts
academic-reader-v1.ts:134-146:
function officialEditionTermV1(term) {
  const missingSlots = term.coverage.missingSlots.filter((slot) => slot !== 3);
  return { ...term, coverage: { ...term.coverage,
      requiredSlots: ...filter((slot) => slot !== 3),
      resolvedSlots: ...filter(...), missingSlots,
      complete: term.coverage.complete,
      reasons: ...filter((reason) => reason !== 'missing-slot:3') } };
}
linha 392: const officialTerms = terms.map(officialEditionTermV1) as unknown as typeof terms;
linhas 488-491: officialTerms.every((term) => term.coverage.complete && offer.closure?.[`am${term.term}`] === term.roundedMilli)

Motor (resolve-simplified-academic-engine-v1.ts:288-290):
      // BN-DEC-042: ... every term result is final as it stands.
      complete: true,
term-closing-v1.ts:79-80: const total = input.officialTotalMilli ?? (outcome.coverage.complete ? outcome.roundedMilli : null);
`````

**Problema**

officialEditionTermV1 (academic-reader-v1.ts:134-146) filtra o slot 3 de `requiredSlots`, `resolvedSlots`, `missingSlots` e `reasons` e copia `complete` sem alteração. O resultado (`officialTerms`, linha 392, com o cast `as unknown as typeof terms`) só é consumido em dois lugares: (a) resolveSimplifiedComponentRecoveryV1 (linhas 405-409), que no motor (resolve-simplified-academic-engine-v1.ts:374-437, com orderedTerms, recoveryWarningsV1 e recoveryReplacementV1) lê apenas `coverage.complete`, `roundedMilli`, `termMaximumMilli` e `term`; (b) `sourceAgrees` (linhas 486-492), que lê `coverage.complete` e `roundedMilli`. Nenhum desses consumidores lê as listas de slots que o adaptador filtra. Assim, `officialTerms` dá exatamente o mesmo resultado que `terms`. O comentário (linhas 131-133) e a documentação (docs/gradebook/PARALLEL_VISIBILITY_848.md:30) dizem que o adaptador 'conserva a completude regular preexistente da edição oficial', mas desde a BN-DEC-042 (DECISIONS.md:280-288) o motor devolve `complete: true` (resolve-simplified-academic-engine-v1.ts:288-290) e o adaptador apenas copia esse valor. Quem mantém o código pode achar que existe ali uma segunda regra de cobertura no Portal. As leituras de `coverage.complete` em sourceAgrees (linha 490) e em term-closing-v1.ts:80 não fazem parte do problema: são a ligação correta com o motor e devem ficar.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-portal/academic/academic-reader-v1.ts:131-147: apagar a função officialEditionTermV1 e o comentário dela.
2) academic-reader-v1.ts:392: apagar `const officialTerms = terms.map(officialEditionTermV1) as unknown as typeof terms;`.
3) academic-reader-v1.ts:405-406:
ANTES: const recovery = resolveSimplifiedComponentRecoveryV1({
        terms: officialTerms,
DEPOIS: const recovery = resolveSimplifiedComponentRecoveryV1({
        terms,
4) academic-reader-v1.ts:488-490: trocar só o nome da coleção e manter a leitura da cobertura do motor:
ANTES: officialTerms.every(
          (term) =>
            term.coverage.complete && offer.closure?.[`am${term.term}`] === term.roundedMilli,
DEPOIS: terms.every(
          (term) =>
            term.coverage.complete && offer.closure?.[`am${term.term}`] === term.roundedMilli,
Não alterar term-closing-v1.ts:79-81: a condição `outcome.coverage.complete ? ... : null` deve continuar seguindo o motor, que é o núcleo único, caso a BN-DEC-042 seja substituída um dia.
5) docs/gradebook/PARALLEL_VISIBILITY_848.md:30: tirar a frase 'REC e autoridade conservam a completude regular preexistente da edição oficial pelo adaptador privado `officialEditionTermV1`' e escrever que REC e autoridade usam a cobertura devolvida pelo motor (BN-DEC-042).
Referências (grep officialEditionTermV1): só academic-reader-v1.ts:134 e 392 e o documento citado.
Testes: tests/student-portal/academic/approved-recovery-848.test.ts, parallel-visibility-848.test.ts, academic-reader-v1.test.ts e tests/gradebook/performance/parallel-quantitative-850.test.ts devem passar sem mudança, porque a saída é idêntica. Rodar npm run verify no head final.

**Ganho**

Cerca de 20 linhas e dois casts a menos, além de um único caminho de cobertura (o do motor), de acordo com 'uma regra acadêmica em um único núcleo'.

**Risco / cuidados da correção**

Muito baixo. A saída é idêntica enquanto o motor mantiver complete=true. Se um dia a BN-DEC-042 for substituída, a regra deve continuar no motor, que é o núcleo único, e não neste adaptador.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X9** — Adaptador officialEditionTermV1 e ramos de 'cobertura incompleta' são código morto desde a BN-DEC-042 (coverage.complete é sempre true) ([`server/student-portal/academic/academic-reader-v1.ts:131-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L131-L147))

  Correção proposta por esse lote:

  1) server/student-portal/academic/academic-reader-v1.ts: apagar as linhas 131-147 (officialEditionTermV1) e a 392; na 405-409 passar `terms` diretamente: `resolveSimplifiedComponentRecoveryV1({ terms, minimumApprovalMilli: minimum, recovery: {...} })`; nas linhas 486-491 ANTES `officialTerms.every((term) => term.coverage.complete && offer.closure?.[`am${term.term}`] === term.roundedMilli)` DEPOIS `terms.every((term) => offer.closure?.[`am${term.term}`] === term.roundedMilli)`. Grep `officialEditionTermV1|officialTerms` deve ficar vazio.
  2) server/student-portal/academic/term-closing-v1.ts:79-81: ANTES `const total = input.officialTotalMilli ?? (outcome.coverage.complete ? outcome.roundedMilli : null); if (!assessmentsRecorded || total === null) return null;` DEPOIS `if (!assessmentsRecorded) return null; const total = input.officialTotalMilli ?? outcome.roundedMilli;`.
  3) Motor: os valores 'in-progress' (classificação) e o código 'parallel-present-when-not-applicable' aparecem em contratos de transporte (shared/gradebook-contracts/council/relational-council-v3.ts:121 e performance/relational-performance-v2.ts:124), então sua retirada exige issue [BN][CONTRATO] própria; até lá, não remover do enum, apenas registrar na issue que `coverage.complete`, `originalComplete` e os ramos de null são constantes desde a BN-DEC-042.
  4) Testes: tests/student-portal/academic/academic-reader-v1.test.ts e tests de term-closing devem passar sem mudança (comportamento idêntico).

</details>

<details><summary>Notas da verificação</summary>

Verificador: O adaptador não tem efeito. Ele só filtra o slot 3 das listas requiredSlots, resolvedSlots, missingSlots e reasons e copia `complete` sem alterar (academic-reader-v1.ts:134-146). resolveSimplifiedComponentRecoveryV1 lê apenas coverage.complete, roundedMilli, termMaximumMilli e term (resolve-simplified-academic-engine-v1.ts:374-437), e sourceAgrees lê complete e roundedMilli. Por isso officialTerms dá o mesmo resultado que terms. A correção proposta, porém, vai além: retira as leituras de `coverage.complete` em academic-reader-v1.ts:490 e em term-closing-v1.ts:79-81. Essas leituras são a ligação correta com o núcleo único (o motor). Hoje o valor é sempre true por causa da BN-DEC-042 (DECISIONS.md:280-288), mas apagá-las fixaria a BN-DEC-042 fora do motor: se a regra de cobertura mudar no motor, o Portal deixaria de acompanhá-la, o que contraria 'uma regra acadêmica em um único núcleo'. Esses passos devem sair da correção. A documentação também precisa ser atualizada.

</details>

---

### ENX-100 · BAIXA · Campo interno officialAnnual e situação 'awaiting-council' sem produtor/consumidor no contrato acadêmico do Portal

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/academic/academic-reader-v1.ts:503`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L503) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:62-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L62-L64)<br>[`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L127)<br>[`shared/student-portal-contracts/self-v1.ts:105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L105)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:119-120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L119-L120)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:366-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L366-L369) |

**Evidência**

`````ts
503          officialAnnual: mark(offer.closure?.annual ?? null, null, minimum),

shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:62-64
    // U is an official fact; never use a computed replacement if missing.
    officialAnnual: academicMarkSchemaV1,
academic-student-reader-v1.ts:127  'awaiting-council',
shared/student-portal-contracts/self-v1.ts:105  'awaiting-council',
student-workspace-v1.tsx:119-120   // Not emitted any more; older payloads read as EM RECUPERAÇÃO.
    'awaiting-council': { label: 'Em recuperação', tone: 'danger' },
student-workspace-v1.tsx:367       data.profile.annualSituation === 'awaiting-council'
`````

**Problema**

`officialAnnual` é calculado para cada disciplina (chamando resolveStudentMarkPresentationV1 com máximo nulo, que sempre devolve null) e validado pelo schema, mas academicToSelfV1 (linhas 246-301) não o projeta e nenhum outro código o lê (`grep -rn officialAnnual src server shared` só acha a escrita e o schema). A situação 'awaiting-council' não é emitida por annualSituationV1 (linhas 214-226 nunca a produzem; o comentário 212 confirma) e o Self não é persistido no navegador (não há localStorage/IndexedDB para o Self), então os ramos de compatibilidade no workspace não têm origem possível com o servidor atual.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-portal/academic/academic-reader-v1.ts:503 — apagar a linha.
2) shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:62-64 — remover `officialAnnual` (contrato interno de servidor; abrir [BN][CONTRATO] conforme AGENTS.md) e, na linha 127, remover 'awaiting-council'.
3) shared/student-portal-contracts/self-v1.ts:105 — remover 'awaiting-council' numa segunda publicação (depois que o servidor novo estiver no ar, para não recusar respostas de servidor antigo durante o deploy).
4) src/features/student-portal/workspace/student-workspace-v1.tsx:119-120 e 366-369 — remover a entrada do mapa e o ternário (`const situation = data.profile.annualSituation;`).
5) Testes: ajustar os 13 usos de `officialAnnual` em tests/ (grep) removendo a expectativa; testes de UI que montam 'awaiting-council'.

**Ganho**

Menos cálculo por disciplina em cada leitura do Self e contrato sem campos/valores fantasmas.

**Risco / cuidados da correção**

Baixo; contrato interno e enum sem produtor.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: `officialAnnual` (academic-reader-v1.ts:503) é calculado por disciplina com mark(..., null, minimum), e resolveStudentMarkPresentationV1 devolve null com máximo nulo, mas nenhum código de produção o lê. O grep em src, server, shared, functions e workers só encontra a escrita e o schema (academic-student-reader-v1.ts:64). Os testes chegam a verificar que ele não vaza para o Self (bn-contract/contracts-v1.test.ts:176; academic-reader-v1.test.ts:161). 'awaiting-council' não tem produtor: annualSituationV1 (212-226) usa COUNCIL_SITUATION_V1 e VISIBLE_ANNUAL_SITUATION_V1 (190-205), nenhum dos quais o produz. O Self também não é persistido: publication_release_v2 guarda só revisão e escopo (scoped-publication-service-v2.ts:122-128), e o localStorage do Portal guarda só o selo do fechamento e os avisos. A remoção do enum do Self em segunda publicação é prudente. Severidade baixa justa.

</details>

---

### ENX-101 · BAIXA · evaluateTermProgressV1 reimplementa closingLevelV1 em vez de chamá-lo

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/academic/term-closing-v1.ts:190-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L190-L202) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-portal/academic/term-closing-v1.ts:61-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L61-L69)<br>[`server/student-portal/academic/term-closing-v1.ts:98-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L98-L102) |

**Evidência**

`````ts
term-closing-v1.ts:61-69:
function closingLevelV1(totalRatio, minimumRatio, hasPoint) {
  if (totalRatio < minimumRatio) return 'attention';
  if (totalRatio < minimumRatio + POINT_BAND_MARGIN || hasPoint) return 'point';
  return 'good';
}

term-closing-v1.ts:190-202:
  let level: TermClosingV1['level'];
  if (totalRatio < minimumRatio) {
    level = 'attention';
  } else if (
    totalRatio < minimumRatio + POINT_BAND_MARGIN || notDone || weakAssessments || weakActivities
  ) {
    level = 'point';
  } else {
    level = 'good';
  }
`````

**Problema**

A regra do nível (atenção, ponto, bom) aparece em dois lugares do mesmo arquivo. evaluateTermClosingV1 (linhas 98-102) usa a função, e evaluateTermProgressV1 reescreve o mesmo if/else. Se a faixa POINT_BAND_MARGIN ou a regra de 'ponto' mudar, as duas leituras podem divergir sem que ninguém perceba.

**Correção necessária (passo a passo, linha a linha)**

term-closing-v1.ts:190-202:
ANTES: o bloco `let level ...; if ... else if ... else ...` (13 linhas)
DEPOIS: const level = closingLevelV1(totalRatio, minimumRatio, notDone || weakAssessments || weakActivities);
O restante (linha 203 em diante) continua igual. Testes: tests/student-portal/academic/term-closing-v1.test.ts sem alteração.

**Ganho**

12 linhas a menos e uma só definição da regra de nível para as leituras 'conclusion' e 'progress'.

**Risco / cuidados da correção**

Nulo. A lógica é idêntica.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: term-closing-v1.ts:190-202 repete exatamente a lógica de closingLevelV1 (linhas 61-69): `< minimumRatio` dá 'attention'; `< minimumRatio + POINT_BAND_MARGIN || hasPoint` dá 'point'; senão 'good'. evaluateTermClosingV1 já chama a função (98-102) com `notDone || weakAssessments || weakActivities`. A troca por `const level = closingLevelV1(totalRatio, minimumRatio, notDone || weakAssessments || weakActivities);` mantém o comportamento, inclusive com NaN, porque as comparações são as mesmas, e tests/student-portal/academic/term-closing-v1.test.ts continua válido.

</details>

---

### ENX-102 · BAIXA · O parâmetro write de verifiedPagesContextV1 não muda a autorização: verificações 'elevadas', mayWriteV1/canWrite e checagens duplas são redundantes

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin-client/pages-context-v1.ts:25-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L36) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/student-portal/http/admin/handler-v1.ts:65-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L65-L103)<br>[`server/student-portal/http/admin/handler-v1.ts:153-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L153-L155)<br>[`server/student-photos/http/runtime-v1.ts:109-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L109-L121)<br>[`server/student-photos/http/runtime-v1.ts:331-335`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L331-L335)<br>[`server/student-identity/reconciliation/http-v1.ts:206-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L206-L232) |

**Evidência**

`````ts
pages-context-v1.ts:25-27
  const capability = write ? 'platform.settings.write' : 'platform.settings.read';
  const capabilities = capabilitiesForSession(session);
  if (!areas.some((area) => capabilities.includes(areaCapabilityV1(area)))) return 'forbidden';
server/student-portal/http/admin/handler-v1.ts:75-78 (elevated → segunda chamada) e :153-155 (primeira chamada) — mesma sessão verificada duas vezes por pedido.
server/student-photos/http/runtime-v1.ts:109-121 (mayWriteV1) e :331-335: canWrite = mesma checagem de área já aprovada em requirePagesContextV1 (:272) → sempre true.
server/student-identity/reconciliation/http-v1.ts:206-232: readContext + segunda verificação para escrita.
`````

**Problema**

Quem tem a área recebe sempre o mesmo resultado com write true ou false; só o rótulo enviado ao Worker muda. O código sugere uma separação leitura/escrita para pessoas com área que não existe (risco de interpretação errada em auditoria) e repete readSession/verificação 2–4 vezes por pedido. canWrite devolvido ao navegador é constante true.

**Correção necessária (passo a passo, linha a linha)**

1) handler-v1.ts:153-158 e 65-103: verificar uma vez antes do corpo com write = kind === 'command'; depois do parse, para consultas elevadas, apenas ajustar o rótulo: const context = elevated ? { ...first, capability: 'platform.settings.write' } : first; remover as chamadas de verifiedPagesContextV1 em queryBindingV1 (76-78) e commandBindingV1 (96) recebendo o contexto por parâmetro.
2) student-photos/http/runtime-v1.ts:109-121 e 331-335: remover mayWriteV1 e devolver canWrite: true (ou derivar do rótulo do contexto inicial); alterar o contrato para remover canWrite exige issue [CONTRATO] — por isso manter o campo.
3) reconciliation/http-v1.ts:227-230: reutilizar readContext com { ...readContext, capability: write ? 'platform.settings.write' : 'platform.settings.read' } quando as áreas forem as mesmas; manter a segunda verificação apenas quando a operação exige PANEL_AREAS_V1 e a primeira foi aprovada por 'importacao'.
4) Documentar no comentário de pages-context-v1.ts:9-10 que write é só o rótulo para o Worker.
5) Testes: tests/student-portal/admin/http-v1.test.ts, tests/student-photos/*, tests/student-identity/reconciliation-http-v1.test.ts devem passar; acrescentar caso de pessoa só com 'importacao' tentando operação do Painel → 403 (regressão da regra #1530 A2).

**Ganho**

Menos verificações repetidas por pedido e código que mostra a regra real de autorização (área = leitura e escrita).

**Risco / cuidados da correção**

Baixo; atenção ao caso da Conciliação, onde a segunda checagem de área é real e deve permanecer.

---

### ENX-103 · BAIXA · Lógica de recibo de idempotência copiada em 11 comandos (3 neste lote) com DELETE manual do recibo expirado

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/account-closure-v1.ts:89-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-closure-v1.ts#L89-L128) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-portal/admin/batches-v1.ts:117-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L117-L125)<br>[`server/student-portal/admin/batches-v1.ts:178-183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L178-L183)<br>[`server/student-portal/admin/batches-v1.ts:237-262`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L237-L262)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:570-585`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L570-L585)<br>[`server/student-portal/admin/population-v1.ts:69-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L69-L78)<br>[`server/student-portal/admin/school-bells-v1.ts:52-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-bells-v1.ts#L52-L61)<br>[`server/student-portal/admin/school-calendar-v1.ts:51-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-calendar-v1.ts#L51-L60)<br>[`server/student-portal/auth/qr-service-v1.ts:157-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/qr-service-v1.ts#L157-L162)<br>[`server/student-portal/auth/session-service-v1.ts:138-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L138-L147)<br>[`server/student-portal/policies/policy-service-v1.ts:367-372`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L367-L372)<br>[`server/student-portal/publication/publication-inheritance-v1.ts:39-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-inheritance-v1.ts#L39-L48)<br>[`server/student-portal/publication/scoped-publication-service-v2.ts:103-112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-publication-service-v2.ts#L103-L112) |

**Evidência**

`````ts
account-closure-v1.ts:92-103 e 120-127:
    const receiptActor = `account-close:${actor}`;
    const receipt = await store.readIdempotency(command.idempotencyKey, receiptActor);
    if (receipt && Date.parse(receipt.expiresAt) > now.getTime()) {
      if (receipt.requestDigest !== digest) throw new Error('student-portal-account-close-conflict');
      return { operationId: receipt.operationId, version: receipt.version };
    }
    if (receipt)
      await tx.unsafe('DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2', [command.idempotencyKey, receiptActor]);
    ...
    await store.saveIdempotency({ ..., expiresAt: new Date(now.getTime() + 86_400_000).toISOString() });

batches-v1.ts:119-125, 179-183, 220-227 (qr-batch) e 240-251, 254-261 (links-close): o mesmo bloco.

postgres-persistence-v1.ts:570-576 (saveIdempotency): ... ON CONFLICT (idempotency_key,actor_id) DO NOTHING
`````

**Problema**

O ciclo 'ler recibo, comparar validade e digest, apagar o expirado, gravar com TTL de 86.400.000 ms' está copiado em account-closure-v1.ts, batches-v1.ts (2 vezes), population-v1.ts:69-78, school-bells-v1.ts:52-61, school-calendar-v1.ts:51-60, qr-service-v1.ts:157-162, session-service-v1.ts:138-147, policy-service-v1.ts:367-372, publication-inheritance-v1.ts:39-48 e scoped-publication-service-v2.ts:103-112. Só existe o DELETE manual porque saveIdempotency usa `DO NOTHING`. Se um comando esquecer o DELETE, o recibo expirado continua lá e o novo não é gravado em silêncio. Mudar o TTL ou a regra exige 11 edições.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-portal/persistence/postgres-persistence-v1.ts:570-585: tornar saveIdempotency capaz de substituir um recibo expirado:
  ON CONFLICT (idempotency_key,actor_id) DO UPDATE SET request_digest=EXCLUDED.request_digest,operation_id=EXCLUDED.operation_id,version=EXCLUDED.version,expires_at=EXCLUDED.expires_at
  WHERE student_portal.operation_receipt.expires_at <= statement_timestamp()
Um recibo ainda válido continua intocado, como hoje.
2) Apagar os 11 blocos `if (receipt) await tx.unsafe('DELETE FROM student_portal.operation_receipt ...')`, por exemplo account-closure-v1.ts:99-103, batches-v1.ts:179-183 e 247-251.
3) Opcional: criar em server/student-portal/auth/transaction-v1.ts um helper `validReceiptV1(store, key, actor, digest, now, conflictMessage)` que devolve o recibo válido ou null e lança o conflito, e uma constante `RECEIPT_TTL_MS_V1 = 86_400_000`. qrBatchV1 continua usando o retorno para o replay que reemite os cartões (linhas 121-124 e 178).
A interface PortalTransactionV1.saveIdempotency (shared/student-portal-contracts/ports-v1.ts:134) não muda de assinatura.
Testes: tests/student-portal/admin/admin-v1.test.ts (replays e conflitos), bulk-v1.test.ts e os postgres de comandos. A tarefa de retenção (server/student-portal/maintenance/retention-v1.ts:18) continua funcionando.

**Ganho**

Cerca de 50 linhas a menos e uma regra única de idempotência para todos os comandos do Portal, sem depender de um DELETE manual em cada um.

**Risco / cuidados da correção**

Baixo. Testar em Postgres real o replay depois do vencimento (recibo expirado sendo substituído).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado por grep: há 11 cópias de `DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2` (batches-v1.ts:181 e 249, population-v1.ts:77, school-bells-v1.ts:60, account-closure-v1.ts:101, school-calendar-v1.ts:59, session-service-v1.ts:146, qr-service-v1.ts:161, policy-service-v1.ts:371, scoped-publication-service-v2.ts:111 e publication-inheritance-v1.ts:47) e 11 cópias do TTL `86_400_000`. saveIdempotency usa `ON CONFLICT ... DO NOTHING` (postgres-persistence-v1.ts:570-576), e o DELETE manual só existe por isso. A única implementação de saveIdempotency é a do Postgres (grep), então a troca para `DO UPDATE ... WHERE expires_at <= statement_timestamp()` não exige mudar fakes nem a interface (ports-v1.ts:134). authNowV1 usa statement_timestamp() (transaction-v1.ts:48-50), coerente com o critério de expiração no banco. Na corrida entre duas transações, o resultado é o mesmo de hoje.

</details>

---

### ENX-104 · BAIXA · Consulta administrativa V1 'sessions' não é usada pela interface e toma o lock exclusivo do ano

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/api-v1.ts:180-208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L180-L208) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/admin/queries-v1.ts:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L65)<br>[`server/student-portal/admin/queries-v1.ts:89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L89)<br>[`server/student-portal/admin/queries-v1.ts:150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L150)<br>[`shared/student-portal-contracts/admin-v1.ts:261`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L261)<br>[`shared/student-portal-contracts/admin-v1.ts:442`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L442)<br>[`server/student-portal/auth/session-service-v1.ts:115-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L115-L121) |

**Evidência**

`````ts
api-v1.ts:180-185: `const yearMode = query.operation === 'sessions' || query.operation === 'links-preview' ? 'exclusive' : 'shared';` e 198-208 atendem 'sessions' (V1). A tela de Sessões usa a V2: student-sessions-v1.tsx:175-178 `{ contractVersion: 2, operation: 'sessions-read', ... }`. `grep "operation: 'sessions'"` em src não encontra chamador. A V1 continua no contrato (shared/student-portal-contracts/admin-v1.ts:261 e :442) e em queries-v1.ts:65, 89 e 150.
`````

**Problema**

É código e contrato de uma versão antiga coexistindo com a V2. Se for chamado, segura o advisory lock EXCLUSIVO do ano durante a leitura e bloqueia nesse período todos os logins, ativações e leituras de sessão dos alunos, que usam o lock compartilhado (transaction-v1.ts:21-42).

**Correção necessária (passo a passo, linha a linha)**

1) api-v1.ts: remover `query.operation === 'sessions' ||` de 183, o case 'sessions' (198-208) e 'sessions' do array em 273.
2) queries-v1.ts: remover os ramos `if (query.operation === 'sessions')` em 65 e 89 e o ternário em 150 (`const key = 'a.id'`).
3) shared/student-portal-contracts/admin-v1.ts: remover 'sessions' do enum de adminQueryV1 (261) e a variante de resposta `state: z.literal('sessions')` (442). É contrato compartilhado: abrir issue [CONTRATO] antes.
4) SessionServiceV1.readRevocationScope (session-service-v1.ts:115-121) fica sem chamador: remover também, depois de conferir com grep.
5) Testes: apagar ou ajustar os casos V1 'sessions' em tests/student-portal/admin. Rodar typecheck (npm run verify) para achar referências restantes.

**Ganho**

Menos código e contrato antigo, e remove um caminho que poderia travar os logins da escola.

**Risco / cuidados da correção**

Baixo, desde que nenhum cliente externo use a V1 (o grep em src, server e workers não encontrou nenhum).

---

### ENX-105 · BAIXA · Comandos birth-write/birth-batch, sempre recusados, seguem no contrato só para fixtures; reexportação e comentário soltos em api-v1

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`shared/student-portal-contracts/admin-v1.ts:55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L55)<br>[`shared/student-portal-contracts/admin-v1.ts:107-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L107-L124)<br>[`shared/student-portal-contracts/admin-v1.ts:218-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L218-L222)<br>[`server/student-portal/admin/api-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L45)<br>[`server/student-portal/admin/api-v1.ts:55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L55)<br>[`tests/student-portal/admin/birth-fast-ack-v1.postgres.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/birth-fast-ack-v1.postgres.ts#L73) |

**Evidência**

`````ts
api-v1.ts:360-362:
        case 'birth-write':
        case 'birth-batch':
          return this.failure(context.requestId, 'invalid-request');
api-v1.ts:293-294:
    const parsed = adminCommandV1.safeParse(input);
    if (!parsed.success) return this.failure(context.requestId, 'invalid-request');
api-v1.ts:45: export { trustedAdminContextV1 } from '../../../shared/student-portal-contracts/admin-v1';
api-v1.ts:55: /** Only the dedicated server-to-server ADM binding may invoke this facade. Shape validation is not authentication. */ (comentário sem declaração associada)
shared/student-portal-contracts/admin-v1.ts:107-124: variantes 'birth-write' e 'birth-batch' do adminCommandV1, e 218-222 (superRefine de birth-batch).
`````

**Problema**

Os comandos 'birth-write' e 'birth-batch' continuam no contrato compartilhado adminCommandV1 (shared/student-portal-contracts/admin-v1.ts:107-124, birthWriteV1 a partir da linha 55 e a regra de birth-batch no superRefine, linhas 218-227), mas PortalAdminApiV1.command só os recusa com 'invalid-request' (api-v1.ts:360-362). Nenhum código de produção ou do frontend envia esses comandos (grep em src/, server/, functions/ e workers/). Sem as variantes, o resultado para um cliente antigo seria o mesmo 'invalid-request', pela falha de parse em api-v1.ts:293-294 e server/student-portal/composition/admin-v1.ts:39-41. Hoje as variantes só servem ao fixture sintético tests/student-portal/birth-year/legacy-birth-fixture-v1.ts ('Production has no manual birth writer'), que usa adminCommandV1.parse para comandos de nascimento, e aos testes que dependem dele. Em api-v1.ts há ainda dois restos: a reexportação `export { trustedAdminContextV1 } ...` (linha 45), que ninguém importa (os consumidores importam direto de shared: bulk-v1.ts:17 e live-v1.ts:2), e um JSDoc solto na linha 55, sem declaração associada.

**Correção necessária (passo a passo, linha a linha)**

Etapa 1 (imediata, sem impacto em testes):
- server/student-portal/admin/api-v1.ts:45: apagar `export { trustedAdminContextV1 } from '../../../shared/student-portal-contracts/admin-v1';`. O import da linha 16 continua, porque é usado na linha 75.
- api-v1.ts:55: mover o comentário `/** Only the dedicated server-to-server ADM binding may invoke this facade. ... */` para cima de `export class PortalAdminApiV1` (linha 63), ou apagá-lo.
Etapa 2 (exige mexer no contrato do Portal, registrar em issue própria de contrato):
1) Mover para tests/student-portal/birth-year/legacy-birth-fixture-v1.ts as definições de `birthWriteV1` (shared/student-portal-contracts/admin-v1.ts:55 em diante) e de um schema local `legacyBirthCommandV1` com as duas variantes (admin-v1.ts:107-124) e a regra de contagem e duplicidade (218-227), usando `commandMetaV1`, `portalIdV1` e `versionV1` exportados do contrato. Trocar `adminCommandV1.parse(input)` nas linhas 159 e 232 do fixture por `legacyBirthCommandV1.parse(input)`.
2) Remover do contrato as variantes (admin-v1.ts:107-124), o trecho de birth-batch no superRefine (218-227) e birthWriteV1, que no código de produção só esse arquivo usa.
3) Remover os case de api-v1.ts:360-362. Isso só compila depois do passo 2, porque o switch não tem default.
4) Ajustar os testes que tipam ou montam esses comandos pelo contrato: tests/student-portal/ui/birth-year/fixtures-v1.ts:69, 99 e 119 (trocar `Extract<AdminCommandV1, { operation: 'birth-write' }>` pelo tipo exportado do fixture); auth-service-v1.test.ts:118-135, birth-year-service-v1.test.ts:100-130, load/birth-budget-v1.test.ts:85, load/harness-scenarios-v1.ts:116, admin/birth-fast-ack-v1.postgres.ts:73 e 130 e runtime/migrations.postgres.ts:1560, 1615, 1768, 1888 e 1913, que passam a usar o fixture (alguns só montam objetos literais e não precisam mudar). tests/student-portal/admin/admin-v1.test.ts:553-580 continua esperando 'invalid-request', agora por falha de parse. tests/student-portal/admin/operation-limit-v1.test.ts:159 só usa a string e pode ficar. Atualizar tests/student-portal/admin/README-read-v2.md:3, que cita birth-batch.
Validação: npm run verify (tipos e testes) no head final. Se a etapa 2 não compensar o volume de mudanças em testes, aplicar só a etapa 1.

**Ganho**

Contrato menor e honesto, e um switch de comandos sem ramos mortos.

**Risco / cuidados da correção**

Baixo. A resposta ao cliente antigo continua 'invalid-request'.

<details><summary>Notas da verificação</summary>

Verificador: O código morto é real: os case 'birth-write' e 'birth-batch' só recusam (api-v1.ts:360-362), a reexportação de trustedAdminContextV1 (linha 45) não é importada em lugar nenhum (grep) e o comentário da linha 55 está solto. A correção, porém, estava incompleta. Remover só os case quebra a compilação: o switch não tem default e o método é async com tipo de retorno que exclui undefined, o que gera TS2366. Remover as variantes do contrato quebra o fixture de testes tests/student-portal/birth-year/legacy-birth-fixture-v1.ts, que importa adminCommandV1 e birthWriteV1 (linhas 5-6, 20, 159 e 232), e todos os seus consumidores: auth-service-v1.test.ts:118-135, birth-year-service-v1.test.ts:100-130, load/birth-budget-v1.test.ts:85, admin/birth-fast-ack-v1.postgres.ts, runtime/migrations.postgres.ts:1560-1913, smoke/legacy-seed-fixture-v1.ts e ui/birth-year/fixtures-v1.ts:69-119 (tipo Extract<AdminCommandV1,...>). Na prática, as variantes do contrato são código de produção mantido só para testes, e é preciso movê-las para o fixture.

</details>

---

### ENX-106 · BAIXA · Adaptador SQL `{unsafe, begin: (op) => op(tx)}` reescrito à mão em vez de usar boundSqlV1

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/closing-preview-v2.ts:27-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/closing-preview-v2.ts#L27-L30) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/seals-read-v1.ts:111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seals-read-v1.ts#L111)<br>[`server/student-portal/auth/read-snapshot-v2.ts:18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/read-snapshot-v2.ts#L18)<br>[`server/student-portal/auth/transaction-v1.ts:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/transaction-v1.ts#L27)<br>[`server/student-portal/admin/common-v1.ts:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/common-v1.ts#L9)<br>[`server/student-portal/policies/policy-service-v1.ts:610`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L610)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L145) |

**Evidência**

`````ts
common-v1.ts:9-12 já exporta:
  export const boundSqlV1 = (tx) => ({ unsafe: (query, parameters) => tx.unsafe(query, parameters), begin: (operation) => operation(tx) });
Cópias idênticas: closing-preview-v2.ts:27-30, seals-read-v1.ts:111-114, auth/read-snapshot-v2.ts:18-21, auth/transaction-v1.ts:27-30 e, fora do lote, integration/lifecycle/link-closure-v1.ts:88-89, policies/policy-service-v1.ts:610-611, publication/publication-inheritance-v1.ts:34-35, publication/scoped-publication-service-v2.ts:97-98, publication/self-projection-reader-v1.ts:145-146.
`````

**Problema**

O mesmo adaptador aparece em 10 lugares (D1). Se a interface StudentPortalPostgresSqlV1 mudar, por exemplo ganhando um terceiro método, todas as cópias precisam ser achadas. closing-preview-v2 e seals-read-v1 estão na mesma pasta de common-v1 e não o reutilizam.

**Correção necessária (passo a passo, linha a linha)**

Mover boundSqlV1 para persistence/postgres-persistence-v1.ts (ao lado do tipo StudentPortalPostgresSqlV1), reexportando-o de common-v1 para os imports atuais, ou importá-lo de common-v1 nos arquivos de admin. Substituições:
- closing-preview-v2.ts:27-30: `const sql = boundSqlV1(tx);`
- seals-read-v1.ts:111-114: idem. Se o achado do caminho individual dos selos for aplicado, este trecho some.
- read-snapshot-v2.ts:18-21: `return new StudentPortalPostgresPersistenceV1(boundSqlV1(tx)).transaction(...)`
- transaction-v1.ts:27-30: `new StudentPortalPostgresPersistenceV1(boundSqlV1(tx)).transaction(...)`
- E as 5 cópias fora do lote.
Validar com tsc e npm run verify (sem mudança de comportamento).

**Ganho**

Cerca de 30 linhas e 9 cópias a menos; um único ponto de adaptação.

**Risco / cuidados da correção**

Muito baixo (refatoração mecânica).

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: common-v1.ts:9-12 já exporta boundSqlV1, e api-v1.ts:189 e batches-v1.ts:252 o usam. Há cópias equivalentes em closing-preview-v2.ts:27-30, seals-read-v1.ts:111-114, auth/read-snapshot-v2.ts:18-21, auth/transaction-v1.ts:27-30, policies/policy-service-v1.ts:609-612, integration/lifecycle/link-closure-v1.ts:87-90, publication/scoped-publication-service-v2.ts:96-99, publication/publication-inheritance-v1.ts:33-36 e publication/self-projection-reader-v1.ts:144-147. Mover para persistence/postgres-persistence-v1.ts, ao lado do tipo, evita dependência auth→admin. A refatoração é mecânica e de risco mínimo, e baixa é justa.

</details>

---

### ENX-107 · BAIXA · Consultas V1 'accounts' e 'sessions' e SessionServiceV1.readRevocationScope sem consumidor: o ADM usa 'accounts-read' e 'sessions-read' V2

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/queries-v1.ts:44-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L44-L172) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/api-v1.ts:182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L182)<br>[`server/student-portal/admin/api-v1.ts:192`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L192)<br>[`server/student-portal/auth/session-service-v1.ts:115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L115)<br>[`shared/student-portal-contracts/admin-v1.ts:260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L260)<br>[`shared/student-portal-contracts/admin-v1.ts:433`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L433) |

**Evidência**

`````ts
queries-v1.ts:65-69 (forma 'sessions'), 76-80 (forma 'accounts'), 89-98 (resultado 'sessions'), 119-135 (resultado 'accounts'), 59-61 (cursor por uuid), 150 `const key = query.operation === 'sessions' ? 'ss.id' : 'a.id'`. api-v1.ts:192-209 trata `case 'accounts'` e `case 'sessions'`, este chamando `new SessionServiceV1(...).readRevocationScope(...)`, definido em session-service-v1.ts:115-121. Grep em src/, workers/, functions/ e server/ por `operation: 'accounts'|'sessions'` não encontra chamadas; o ADM usa `operation: 'accounts-read'` (student-accounts-v1.tsx:154 e outros) e `'sessions-read'` (student-sessions-v1.tsx:104,174,449). Só 'birth-years' (birth-read-v1.ts:51) usa readAccountListV1.
`````

**Problema**

Dois caminhos V1 completos continuam ao lado dos V2 que os substituíram (C4). No frontend (src/features/student-portal-admin), as operações de leitura de contas e sessões são só 'accounts-read' (8 usos) e 'sessions-read' (3 usos). Não há nenhum `operation: 'accounts'` nem `operation: 'sessions'` em src/, workers/, functions/ ou scripts/. Fica no servidor: queries-v1.ts:59-61 (cursor por uuid), 65-69 e 76-80 (formas), 89-98 e 119-135 (resultados) e 150 (`key = 'ss.id'`); api-v1.ts:192 (`case 'accounts'`) e 198-209 (`case 'sessions'`, que chama `SessionServiceV1.readRevocationScope`, session-service-v1.ts:115-121, usado só aqui). O contrato também mantém as duas operações (shared/student-portal-contracts/admin-v1.ts:260-261) e as variantes de resposta (433-458). O ramo 'sessions' ainda usa a trava exclusiva do ano (api-v1.ts:182-185) por motivo que só vale para ele. O único consumidor de readAccountListV1 em produção é 'birth-years'. A prévia local tem um stub para 'accounts' (src/student-portal-admin-preview/preview-fetch-v1.tsx:739-760).

**Correção necessária (passo a passo, linha a linha)**

Abrir issue de contrato própria, como manda o AGENTS.md, antes de mexer no contrato.
1) shared/student-portal-contracts/admin-v1.ts: tirar 'accounts' e 'sessions' do enum de adminQueryV1 (260-261) e as variantes state 'accounts' e 'sessions' de adminResponseV1 (433-458). Manter accountSummaryV1, que adminAccountReadV2 estende.
2) server/student-portal/admin/api-v1.ts: apagar `case 'accounts':` (192) e o bloco `case 'sessions'` (198-209). Linhas 182-185 → `const yearMode = query.operation === 'links-preview' ? 'exclusive' : 'shared';` e ajustar o comentário 179-181. Linha 273 → `const accountList = query.operation === 'birth-years';`.
3) server/student-portal/admin/queries-v1.ts: renomear readAccountListV1 para readBirthYearsV1. Em accountListShape, deixar só o ramo birth-years (70-75). Em accountListResultV1, só 99-118. Em accountListCursorClause, remover 59-61 e os parâmetros `key`/`nameOrder` que sobrarem (linha 150 sai). Remover `closedFilter` (155 e 159), redundante com ENROLLED_ACCOUNT_SQL_V1 (achado 11). Atualizar o import em api-v1.ts.
4) server/student-portal/auth/session-service-v1.ts: remover readRevocationScope (115-121).
5) src/student-portal-admin-preview/preview-fetch-v1.tsx:739-760: remover o bloco `if (query.operation === 'accounts')`. Sem isso, o tsc acusa comparação sem sobreposição (TS2367) depois da mudança no enum.
6) Testes que usam as operações removidas e devem migrar para 'birth-years' ou V2, ou virar asserções de 'invalid-request': tests/student-portal/admin/admin-v1.test.ts:370, 409 e 800; cursor-v1.test.ts:15; operation-limit-v1.test.ts:29; read-cases-v2.ts:128-134 (o teste 'legacy' passa a esperar falha); contracts/admin-read-v2.test.ts:84; runtime/migrations.postgres.ts:2015, 2069 e 2141; security/audit-entities-1102.test.ts:158; smoke/boundaries-v1.test.ts:73.
7) Validar: `grep -rnE "operation: '(accounts|sessions)'"` sem ocorrências fora de docs/histórico, tsc, os testes acima e npm run verify no head final.

**Ganho**

Cerca de 60 linhas de servidor, 30 de contrato e um ponto de trava exclusiva a menos. Menos superfície de API e de testes para manter.

**Risco / cuidados da correção**

Médio-baixo: quebra apenas clientes que ainda enviem V1 'accounts'/'sessions'; nenhum no repositório. Uma aba antiga aberta antes do deploy recebe invalid-request, como já acontece em outras remoções.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: não há chamador de V1 'accounts' nem 'sessions' em src, workers, functions ou scripts. O ADM usa 'accounts-read' e 'sessions-read', e readRevocationScope só é chamado em api-v1.ts:200. As linhas e o diagnóstico estão corretos. O ajuste é de completude: a correção não citava o stub da prévia (preview-fetch-v1.tsx:739-760), que quebraria o tsc depois da mudança no enum, nem o teste read-cases-v2.ts, que verifica explicitamente a resposta 'legacy'. Fica fora de escopo nenhum.

</details>

---

### ENX-108 · BAIXA · Filtros repetidos: `a.closed_at IS NULL` junto de ENROLLED_ACCOUNT_SQL_V1 (que já o contém) e a revalidação em JS do que o SQL já filtrou

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/queries-v1.ts:155-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L155-L160) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/bulk-v1.ts:137`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/bulk-v1.ts#L137)<br>[`server/student-portal/admin/seals-read-v1.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seals-read-v1.ts#L42)<br>[`server/student-portal/admin/seal-source-batch-v1.ts:83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seal-source-batch-v1.ts#L83) |

**Evidência**

`````ts
queries-v1.ts:24: `ENROLLED_ACCOUNT_SQL_V1 = `(a.closed_at IS NULL AND NOT EXISTS(...))``; accountFilter (34) sempre inclui ENROLLED_ACCOUNT_SQL_V1, mas 155 acrescenta `const closedFilter = alphabetical ? 'AND a.closed_at IS NULL' : ''`. bulk-v1.ts:137-138: `a.academic_year=2026 AND a.closed_at IS NULL AND a.gradebook_student_id IS NOT NULL AND b.class_id=$1::integer AND ${ENROLLED_ACCOUNT_SQL_V1}`. seals-read-v1.ts:42-43: `WHERE a.academic_year=2026 AND a.closed_at IS NULL AND ${ENROLLED_ACCOUNT_SQL_V1}`. seal-source-batch-v1.ts:74-75 filtra `a.closed_at IS NULL AND NOT a.blocked AND a.eligibility='eligible' AND a.gradebook_student_id IS NOT NULL`, e as linhas 83-89 refazem em JS `!account.link || account.closedAt !== null || account.blocked || account.eligibility !== 'eligible'`.
`````

**Problema**

Condições redundantes (D5) dão a falsa impressão de que ENROLLED_ACCOUNT_SQL_V1 não cobre contas encerradas e se espalham pelos call sites. No lote de selos, a mesma regra de elegibilidade fica escrita duas vezes (SQL e JS) e pode divergir em silêncio.

**Correção necessária (passo a passo, linha a linha)**

- queries-v1.ts: remover a linha 155 e a interpolação `${closedFilter}` (159).
- bulk-v1.ts:137: `const filter = `a.academic_year=2026 AND a.gradebook_student_id IS NOT NULL AND b.class_id=$1::integer AND ${ENROLLED_ACCOUNT_SQL_V1}`;`
- seals-read-v1.ts:42: `WHERE a.academic_year=2026 AND ${ENROLLED_ACCOUNT_SQL_V1} AND b.class_id=$1`
- seal-source-batch-v1.ts:83-89: manter apenas `if (!account.link) continue;`, que o TypeScript precisa para o narrowing, deixando a regra de elegibilidade só no WHERE (73-75), ou o contrário, mas não as duas.
Validar: os planos não mudam (o otimizador já elimina predicados repetidos); rodar tests/student-portal/admin/seal-source-batch-v1.test.ts e npm run verify.

**Ganho**

Leitura mais clara da regra de matrícula e um único ponto para a elegibilidade do lote de selos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: ENROLLED_ACCOUNT_SQL_V1 (queries-v1.ts:24) já começa com `a.closed_at IS NULL`, e accountFilter sempre o inclui (34). Por isso `closedFilter` (155 e 159) é redundante, assim como `a.closed_at IS NULL` em bulk-v1.ts:137 e seals-read-v1.ts:42. Em seal-source-batch-v1.ts, o WHERE (73-75) já filtra closed_at, blocked, eligibility e gradebook_student_id, e as linhas 83-89 repetem a regra em JS. Só `!account.link` é necessário para o narrowing. A remoção é segura, o otimizador já descarta predicados repetidos, e o ganho é de legibilidade. Baixa é justa.

</details>

---

### ENX-109 · BAIXA · readAdminHealthV1 faz uma consulta por escopo em publication_job que nunca altera o status (subconjunto do health de manutenção) e lê uma tabela legada congelada

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/queries-v1.ts:295-314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L295-L314) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/queries-v2.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L99)<br>[`server/student-portal/admin/api-v1.ts:172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L172)<br>[`server/student-portal/observability/maintenance-health-v1.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74) |

**Evidência**

`````ts
queries-v1.ts:299-313:
  tx.unsafe(`SELECT COALESCE(bool_or(j.state='failed' AND j.attempts>=5),false) AS intervention,
    COALESCE(bool_or(j.state IN ('queued','running') AND j.next_attempt_at<statement_timestamp()-interval '5 minutes'
      AND (j.lease_until IS NULL OR j.lease_until<statement_timestamp())),false) AS attention
    ${ACCOUNT_JOIN_V1} JOIN student_portal.publication_job j ON j.account_id=a.id WHERE ${filter}`, ...),
  portalMaintenanceHealthV1(tx)
maintenance-health-v1.ts:74-76 calcula, para a escola toda e com os mesmos predicados, `exhausted` (→ 'intervention', linha 24) e `backlog` (→ 'attention', linha 28).
`````

**Problema**

O resultado por escopo é sempre um subconjunto do resultado escolar: se `intervention` for verdadeiro no escopo, `exhausted` também é, e o status de manutenção já é 'intervention'; o mesmo vale para attention/backlog. Logo, `status` sempre é igual a `maintenance.status`, e a primeira consulta (ACCOUNT_JOIN_V1 com LATERAL por conta + join em publication_job) é trabalho perdido em cada 'health' V1 e em cada 'overview' V2 (queries-v2.ts:99-101). Além disso, em produção (PORTAL_PUBLICATION_MODE=scoped-v2) a tabela publication_job não recebe INSERT: o trigger guard_legacy_publication_writer_v2 da migration 0009 bloqueia. A consulta lê dados congelados.

**Correção necessária (passo a passo, linha a linha)**

queries-v1.ts:295-314 ANTES (20 linhas com Promise.all) → DEPOIS:
  export async function readAdminHealthV1(tx: StudentPortalPostgresQueryV1) {
    return { status: (await portalMaintenanceHealthV1(tx)).status };
  }
Chamadores: api-v1.ts:176 `...(await readAdminHealthV1(tx))`; queries-v2.ts:99-101 `query.operation === 'overview' ? readAdminHealthV1(tx) : Promise.resolve(null)`. Isso também elimina o spread artificial `{ ...query, contractVersion: 1, operation: 'health' }`. Remover `accountFilter` de readAdminHealthV1. Se o achado das consultas V1 'accounts'/'sessions' também for aplicado, accountFilter fica restrito a birth-years.
Testes: ajustar mocks de health que contam consultas (grep 'readAdminHealthV1\|operation: .health.' em tests/student-portal). Validar com npm run verify.

**Ganho**

Uma consulta com junção lateral sobre todas as contas do escopo a menos em cada abertura da Visão geral e do health V1, e cerca de 15 linhas a menos.

**Risco / cuidados da correção**

Baixo: o resultado é idêntico por construção (a diferença de microssegundos no statement_timestamp entre as duas consultas é irrelevante).

<details><summary>Notas da verificação</summary>

Verificador: Confirmei a dedução lógica. A consulta por escopo (queries-v1.ts:301-305) usa os mesmos predicados de maintenance-health-v1.ts:74 (`exhausted`: state='failed' AND attempts>=5) e 75-76 (`backlog`), só que restritos às contas do escopo. Por isso é sempre um subconjunto: intervention no escopo implica exhausted e, portanto, status de manutenção 'intervention' (linha 24); attention no escopo implica backlog, portanto pelo menos 'attention' (linha 28). O status final das linhas 310-312 é sempre igual a `maintenance.status`, e a primeira consulta, com ACCOUNT_JOIN_V1 e LATERAL por conta, é trabalho perdido em cada 'health' V1 e em cada 'overview' V2 (queries-v2.ts:99-101). O guard da migration 0009 (BEFORE INSERT em publication_job) confirma que a tabela não recebe jobs novos com o corte ativo. A diferença de statement_timestamp entre as duas consultas é irrelevante. A correção é segura e a severidade baixa é adequada.

</details>

---

### ENX-110 · BAIXA · Fluxo de recibo idempotente (ler, apagar o expirado, recusar outro digest, responder replay) repetido em 8 comandos e reimplementado em mais 2 helpers; school-bells-v1 e school-calendar-v1 são quase idênticos

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/school-bells-v1.ts:39-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-bells-v1.ts#L39-L100) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/school-calendar-v1.ts:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-calendar-v1.ts#L38)<br>[`server/student-portal/admin/population-v1.ts:69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L69)<br>[`server/student-portal/auth/session-service-v1.ts:138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L138)<br>[`server/student-portal/auth/qr-service-v1.ts:157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/qr-service-v1.ts#L157)<br>[`server/student-portal/admin/account-closure-v1.ts:101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-closure-v1.ts#L101)<br>[`server/student-portal/admin/batches-v1.ts:181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L181)<br>[`server/student-portal/policies/policy-service-v1.ts:371`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L371) |

**Evidência**

`````ts
school-bells-v1.ts:48-99 e school-calendar-v1.ts:47-99 diferem apenas no nome da tabela/coluna, no prefixo do erro e na ordenação dos dias (calendar:68). O mesmo bloco
  const receipt = await store.readIdempotency(command.idempotencyKey, receiptActor);
  if (receipt && Date.parse(receipt.expiresAt) > now.getTime()) { if (receipt.requestDigest !== digest) throw ...-idempotency-conflict; return {...}; }
  if (receipt) await tx.unsafe('DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2', ...);
aparece em population-v1.ts:69-79, school-bells-v1.ts:52-62, school-calendar-v1.ts:51-61, session-service-v1.ts:138-148, qr-service-v1.ts:157-165 e, fora do lote, account-closure-v1.ts:101, batches-v1.ts:181 e 249, policy-service-v1.ts:371, publication-inheritance-v1.ts:47, scoped-publication-service-v2.ts:111. `expiresAt: new Date(now.getTime() + 86_400_000)` aparece 11 vezes.
`````

**Problema**

O mesmo bloco aparece inline em 8 comandos: `const receipt = await store.readIdempotency(key, receiptActor); if (receipt && Date.parse(receipt.expiresAt) > now.getTime()) { if (receipt.requestDigest !== digest) throw ...; return { operationId, version }; } if (receipt) await tx.unsafe('DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2', ...)`. Os locais são population-v1.ts:69-79, school-bells-v1.ts:52-62, school-calendar-v1.ts:51-61, session-service-v1.ts:138-148, account-closure-v1.ts:93-103, batches-v1.ts:241-251 (links-close), scoped-publication-service-v2.ts:103-113 e publication-inheritance-v1.ts:39-49. Há ainda duas funções próprias com a mesma lógica: policy-service-v1.ts:360-378 e qr-service-v1.ts:157-167, esta com uma extensão de replay de cartão. `expiresAt: new Date(now.getTime() + 86_400_000)` aparece 11 vezes. As mensagens de conflito não seguem um padrão único: account-closure usa 'student-portal-account-close-conflict', e as demais usam '<prefixo>-idempotency-conflict'. O qr-batch (batches-v1.ts:120-124) tem outro fluxo, porque o replay continua o processamento, e não se encaixa no helper. Além disso, school-bells-v1.ts e school-calendar-v1.ts diferem só na coluna (bells_json/days_json), no prefixo do erro, no nome da propriedade e na ordenação dos dias (calendar:68). Ajustar a validade do recibo ou a resposta de replay exige cerca de 10 edições coordenadas.

**Correção necessária (passo a passo, linha a linha)**

1) Não alterar a porta compartilhada PortalTransactionV1 (shared/student-portal-contracts/ports-v1.ts:111): acrescentar um método ali seria mudança de contrato e exigiria issue própria. Criar um helper de servidor em server/student-portal/persistence/postgres-persistence-v1.ts, ou num módulo vizinho, generalizando o que já existe em policy-service-v1.ts:360-378:
   export const RECEIPT_TTL_MS_V1 = 86_400_000;
   export async function replayReceiptV1(tx, store, key: string, actor: string, digest: string, now: Date, conflictMessage: string) {
     const receipt = await store.readIdempotency(key, actor);
     if (!receipt) return null;
     if (Date.parse(receipt.expiresAt) <= now.getTime()) {
       await tx.unsafe('DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2', [key, actor]);
       return null;
     }
     if (receipt.requestDigest !== digest) throw new Error(conflictMessage);
     return { operationId: receipt.operationId, version: receipt.version };
   }
   A mensagem é passada inteira, e não só o prefixo, para preservar 'student-portal-account-close-conflict' e as demais.
2) Substituir os 8 blocos inline por `const replay = await replayReceiptV1(tx, store, command.idempotencyKey, receiptActor, digest, now, '<mensagem atual>'); if (replay) return replay;`. Trocar a função de policy-service-v1.ts:360-378 pelo helper. Em qr-service-v1.ts:157-167, usar o helper para a parte comum e manter a extensão de cartão (170 em diante). Não mexer em batches-v1.ts:120-124 (qr-batch).
3) Trocar os 11 `86_400_000` por RECEIPT_TTL_MS_V1.
4) school-bells-v1.ts e school-calendar-v1.ts: extrair `setSchoolDocumentV1({ table, column, prefix, value })` e `readSchoolDocumentV1`. Tabela e coluna vêm só de literais do código, nunca do cliente. O calendário ordena os dias antes de chamar. Chamadores sem mudança: api-v1.ts (comandos school-bells-set/school-calendar-set e leituras 'school-bells'/'school-calendar').
5) Testes: os de idempotência existentes (grep 'idempotency-conflict\|account-close-conflict' em tests/student-portal) devem passar sem alteração. Acrescentar um teste unitário do helper com recibo ausente, expirado (verifica o DELETE), válido com o mesmo digest (replay) e válido com outro digest (erro). Fazer em PR próprio e rodar npm run verify no head final.

**Ganho**

Cerca de 150 linhas a menos e um único ponto para a política de idempotência.

**Risco / cuidados da correção**

Médio-baixo: refatoração transversal. Fazer em PR próprio e conferir as mensagens de erro, porque adminFailureStateV1 depende do sufixo '-conflict'.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe e as linhas estão corretas. As 11 ocorrências de 86_400_000 foram conferidas, e o diff entre bells e calendar mostra só as diferenças apontadas. Dois pontos da correção precisam de ajuste. (1) Criar `replayIdempotencyV1` na porta PortalTransactionV1 muda um contrato compartilhado (ports-v1.ts:111), o que o AGENTS.md proíbe sem issue própria; um helper de servidor resolve o mesmo problema. (2) 'Lançando <prefixo>-idempotency-conflict' mudaria a mensagem de account-closure ('student-portal-account-close-conflict'). O qr-batch e o qr-service têm fluxos diferentes e não podem ser substituídos inteiros. Severidade baixa mantida.

</details>

---

### ENX-111 · BAIXA · Regra de validade efetiva da sessão implementada três vezes (JS no sessions-read, SQL no overview, JS na verificação real)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/sessions-read-v2.ts:121-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L121-L157) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/queries-v2.ts:198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L198)<br>[`server/student-portal/auth/session-service-v1.ts:229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L229) |

**Evidência**

`````ts
sessions-read-v2.ts:130-137: `Math.min(Date.parse(expiresAt), end, created + durationSeconds * 1000)` com `end = accessEndV1(...)`, e 151-155 (security_version e created<=now). queries-v2.ts:183-191 e 205-209 (SQL): `LEAST(s.expires_at,p."end",s.created_at+make_interval(secs=>CASE WHEN s.persistent THEN p.persistent ELSE p.short END))>$2 AND s.security_version=p.security AND s.created_at<=$2`. session-service-v1.ts:229-240 (autoridade real): `tokenEnd = Math.min(expires_at, created_at + ttl*1000)`; `end = Math.min(tokenEnd, accessEndV1(...))`, sem a condição created_at<=now.
`````

**Problema**

O ADM mostra "sessões válidas" (overview e Sessões) com duas reimplementações da regra que o Portal aplica em withSession. Já há uma diferença: as cópias do ADM exigem created_at<=now e a verificação real não. Qualquer mudança futura (outro limite de duração, regra do calendário) precisa ser repetida em três lugares, senão o painel passa a contar sessões que o Portal recusa, ou o contrário (D1).

**Correção necessária (passo a passo, linha a linha)**

1) Extrair em session-service-v1.ts (ou policies/calendar-v1.ts) uma função pura: `export function sessionEffectiveEndV1(policy, now, createdAt: number, expiresAt: number, persistent: boolean): number` = `Math.min(expiresAt, createdAt + ttl*1000, accessEndV1(policy, now))`, com `ttl = persistent ? risk.persistentSeconds : risk.shortSeconds`.
2) Usá-la em session-service-v1.ts:229-240 e em sessions-read-v2.ts:121-138 (effectiveSessionExpiryV2 vira um wrapper ou some).
3) Em queries-v2.ts:204-210, a agregação SQL pode continuar por desempenho. Documentar no próprio countValidSessionsV2 que ela espelha sessionEffectiveEndV1 e cobri-la com um teste de equivalência (mesmas sessões sintéticas avaliadas pelos dois caminhos).
4) Decidir se `created_at<=now` vale para todos e aplicar igual nos três.
Validar com os testes de sessões (tests/student-portal/admin/*sessions*, tests/student-portal/auth/*session*) e npm run verify.

**Ganho**

Uma única definição de "sessão válida" para o Portal e o ADM, menos risco de números divergentes no painel.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei três implementações do fim efetivo da sessão: sessions-read-v2.ts:121-138 e 151-155 (JS, com `created <= now`); queries-v2.ts:183-191 e 205-209 (SQL `LEAST(s.expires_at,p."end",s.created_at+make_interval(...))` com `s.created_at<=$2`); e session-service-v1.ts:229-240 (a autoridade real, sem a condição created_at<=now). A diferença apontada existe. A correção é proporcional: uma função pura compartilhada entre o JS do ADM e o withSession, mantendo a agregação SQL por desempenho e cobrindo-a com um teste de equivalência. Baixa é justa.

</details>

---

### ENX-112 · BAIXA · Leitura 'settings-overrides' (arquivo inteiro) sem consumidor real, substituída por 'customizations-read'

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/settings-overrides-v1.ts:1-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/settings-overrides-v1.ts#L1-L94) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/queries-v2.ts:49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L49)<br>[`server/student-portal/admin/cursor-v1.ts:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/cursor-v1.ts#L11)<br>[`shared/student-portal-contracts/admin-read-v2.ts:57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L57)<br>[`src/student-portal-admin-preview/preview-fetch-v1.tsx:516`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L516) |

**Evidência**

`````ts
export async function readSettingsOverridesV1(...) — único chamador: queries-v2.ts:49-50 `if (query.operation === 'settings-overrides') return readSettingsOverridesV1(...)`. Grep por 'settings-overrides' fora de server/ e tests/: só src/student-portal-admin-preview/preview-fetch-v1.tsx:516 (stub da prévia local) e docs/gradebook/STUDENT_PANEL_UX_819.md:33. As telas reais usam 'customizations-read' (customized-settings-v1.tsx:59, personalized-publication-v1.tsx:23).
`````

**Problema**

Uma leitura V2 completa (CTE com junção ACCOUNT_JOIN_V1, cursor próprio e rótulo 'Aluno indisponível', diferente do 'Aluno sem vínculo atual' de customizations-read) continua no contrato e no dispatcher sem nenhuma tela consumidora (C1/C4). Também mantém o ramo `scopedInventory` do cursor (cursor-v1.ts:10-11) e refinamentos do contrato.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar server/student-portal/admin/settings-overrides-v1.ts.
2) queries-v2.ts: remover o import (linha 4) e as linhas 49-50.
3) cursor-v1.ts:10-11: `const scopedInventory = (query: Query) => query.operation === 'customizations-read';`.
4) Contrato (issue de contrato): shared/student-portal-contracts/admin-read-v2.ts — tirar 'settings-overrides' do enum (57), do refinamento (106: `value.operation !== 'sessions-read' || ...`) e a variante de resposta (315).
5) Remover o stub src/student-portal-admin-preview/preview-fetch-v1.tsx:516-533.
6) Testes: apagar tests/student-portal/admin/settings-overrides-819.test.ts e ajustar tests/student-portal/admin/shift-policies-v1.test.ts:94 e 286 para iterar só 'customizations-read'.
7) docs/gradebook/STUDENT_PANEL_UX_819.md:33: registrar que a leitura foi substituída por customizations-read.
Validar com grep 'settings-overrides' (só histórico em docs) e npm run verify.

**Ganho**

Cerca de 94 linhas de servidor, uma variante de contrato, um stub e um teste a menos, além de um rótulo divergente para o mesmo estado.

**Risco / cuidados da correção**

Baixo; nenhuma tela de produção chama a operação.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. Fora de server/, tests/ e docs/, o único uso de 'settings-overrides' é o stub da prévia (src/student-portal-admin-preview/preview-fetch-v1.tsx:516). As telas reais usam 'customizations-read' (customized-settings-v1.tsx:59, personalized-publication-v1.tsx:23). O despacho está em queries-v2.ts:49-50 e o import na linha 4. O cursor tem o ramo em cursor-v1.ts:10-11 e o contrato tem o enum, o refinamento e a resposta em admin-read-v2.ts:57, 106 e 315. Os testes citados existem (settings-overrides-819.test.ts e shift-policies-v1.test.ts:94 e 286). A correção lista todos os pontos e menciona registrar a mudança em STUDENT_PANEL_UX_819.md. Mexer no contrato exige issue própria, e a correção já diz isso. Baixa é a severidade certa.

</details>

---

### ENX-113 · BAIXA · Código de produção da autenticação do Portal e do coletor usado só por testes

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/auth-service-v1.ts:438-460`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L438-L460) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/composition/self-v1.ts:107-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L107-L108)<br>[`server/student-portal/composition/self-v1.ts:132-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L132-L140)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:278-316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L278-L316)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:784-861`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L784-L861)<br>[`server/student-portal/runtime/database-v1.ts:106-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/database-v1.ts#L106-L114)<br>[`server/collector/pairing-store-v1.ts:32-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L32-L56)<br>[`shared/student-portal-contracts/ports-v1.ts:116-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L116-L148) |

**Evidência**

`````ts
AuthServiceV1 recebe `private readonly burst?: AuthBurstGuardV1` (445) e o testa em 473-479, 576-582 e 655-661. A única construção em produção passa `undefined` (composition/self-v1.ts:132-140), porque o burst é aplicado antes, na composição (self-v1.ts:122, qrBurstV1). O mesmo vale para `qrAccount` (453-460), que refaz o HMAC do QR já verificado em self-v1.ts:107-108. Em persistence/postgres-persistence-v1.ts, só testes chamam `findSessionByHash` (853-861), `insertAccount` (290-316), `findByLink` (278-288), `appendRevision` (784-818) e `enqueuePublication` (820-841). Este último grava na tabela legada publication_job, protegida pela trigger guard_legacy_publication_writer_v2 (migrations/student-portal/0009:18-20), que levanta exceção com a publicação scoped ativa. runtime/database-v1.ts:106-114 `withPortalPersistenceV1` só aparece em tests/student-portal/runtime/migrations.postgres.ts. server/collector/pairing-store-v1.ts:32-56 `create`: a produção usa `createAdmitted` (routes-v1.ts:421).
`````

**Problema**

São ramos e métodos sem caminho de produção, que dão a falsa impressão de proteções ativas (o burst dentro do serviço nunca roda). enqueuePublication falharia em produção, se fosse chamado, por causa da guarda do legado. Tudo isso aumenta a superfície de manutenção dos módulos mais sensíveis (autenticação e persistência).

**Correção necessária (passo a passo, linha a linha)**

1) auth-service-v1.ts: remover o parâmetro `burst` (445), o import do tipo (6) e os três blocos `if (this.burst && ...)` (473-479, 576-582, 655-661). Atualizar tests/student-portal/auth/auth-service-v1.test.ts:999 e tests/student-portal/load/harness-worker.ts:104-110 para aplicar portalAuthBurstV1 fora do serviço, como a composição faz. Opcional: como self-v1.ts:107-108 já verifica o HMAC, AuthServiceV1 pode receber o QR já analisado. Se preferir manter a defesa em profundidade para chamadores diretos, apenas documentar.
2) postgres-persistence-v1.ts: remover findSessionByHash (853-861) e os métodos insertAccount, findByLink, appendRevision e enqueuePublication, mais bumpPortalLinkRevision se ficar só com closeAcademicLinks/closeUnusedAccountLink (que o usam: manter). Ajustar a interface PortalTransactionV1/PersistencePortV1 em shared/student-portal-contracts/ports-v1.ts:116-148. É contrato compartilhado: abrir issue [CONTRATO]. Ajustar tests/student-portal/persistence/postgres-persistence-v1.test.ts e migrations.postgres.ts.
3) runtime/database-v1.ts: remover withPortalPersistenceV1 (106-114) e o import de createStudentPortalPostgresPersistenceV1 (5), se ficar sem uso. Mover o helper para o arquivo de teste.
4) collector/pairing-store-v1.ts: remover `create` (32-56). Os testes tests/collector/pairing-store-v1.test.ts:51 e pairing-admission-v2.integration.test.ts:83/146 passam a usar createAdmitted com escopo sintético `client:` + 64 hex.
5) Validação: npm run verify (typecheck acusa referências restantes) e grep de cada nome removido.

**Ganho**

Menos código nos módulos de autenticação e persistência, e acaba a falsa impressão de proteções que não rodam em produção.

**Risco / cuidados da correção**

Baixo; envolve contrato compartilhado (ports-v1), por isso pede issue própria.

---

### ENX-114 · BAIXA · AuthServiceV1: resposta de rate-limit do burst e o cálculo de riskPassed repetidos literalmente

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/auth-service-v1.ts:473-482`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L473-L482) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |

**Evidência**

`````ts
Três cópias idênticas, em 473-479, 576-582 e 655-661:
  if (this.burst && !(await this.burst(request.qr)))
    return { contractVersion: 1 as const, requestId, state: 'rate-limited' as const, retryAfterSeconds: 60 };
e duas de `const riskPassed = request.riskToken === undefined ? false : await this.risk.verify(request.riskToken);` (481-482 e 662-663). O arquivo já tem helpers para os outros estados: `denied` (40-44) e `accessClosed` (45-49).
`````

**Problema**

Duplicação (D1/E) no ponto de entrada de autenticação pública. Mudar o retryAfter ou a forma da resposta exige três edições coordenadas; esquecer uma faz os três passos (card/PIN, criação de senha, login) responderem de forma diferente ao mesmo limite.

**Correção necessária (passo a passo, linha a linha)**

Acrescentar junto de `denied`:
  const burstLimited = (requestId: string): FailureV1 => ({ contractVersion: 1, requestId, state: 'rate-limited', retryAfterSeconds: 60 });
  private async overBurst(subject: string) { return this.burst !== undefined && !(await this.burst(subject)); }
  private async riskPassed(token: string | undefined) { return token === undefined ? false : this.risk.verify(token); }
E substituir: 473-479 → `if (await this.overBurst(request.qr)) return burstLimited(requestId);`; 576-582 → `if (await this.overBurst(request.challenge)) return burstLimited(requestId);`; 655-661 → como o primeiro; 481-482 e 662-663 → `const riskPassed = await this.riskPassed(request.riskToken);`.
Conferir que authResultV1 continua classificando 'rate-limited' como 'blocked'. Validar com tests/student-portal/auth/auth-service-v1.test.ts e npm run verify.

**Ganho**

Cerca de 15 linhas a menos e uma única forma para a resposta de limite nos três passos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei três cópias idênticas da resposta de limite do burst (auth-service-v1.ts:473-479, 576-582 e 655-661) e duas do cálculo de `riskPassed` (481-482 e 662-663), enquanto o arquivo já tem helpers como `denied` (40-44) e `accessClosed` (45-49). A correção é mecânica e não muda o comportamento. O ganho é pequeno, e a severidade baixa é adequada.

</details>

---

### ENX-115 · BAIXA · SessionServiceV1.revocationScope duplica o SQL de accountsScopeVersionV1 e repete o texto do predicado no tipo e no valor

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/session-service-v1.ts:79-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L79-L113) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/common-v1.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/common-v1.ts#L17)<br>[`server/student-portal/admin/sessions-read-v2.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L44) |

**Evidência**

`````ts
session-service-v1.ts:108-110:
  SELECT (r.academic_counter+r.portal_link_counter+COALESCE((SELECT sum(version) FROM student_portal.account WHERE academic_year=2026),0))::text AS version FROM student_portal.academic_revision r WHERE r.academic_year=2026
é o mesmo SQL de admin/common-v1.ts:18-20 (accountsScopeVersionV1). Nas linhas 81-97, o predicado de turma aparece duas vezes, uma como tipo literal (84-87) e outra como valor (93-96).
`````

**Problema**

Duas fontes para o "version do escopo" que o ADM lê (sessions-read-v2 usa accountsScopeVersionV1) e que o comando de revogação compara (expectedVersion). Se uma das fórmulas mudar sozinha, todo encerramento de sessões por turma ou escola passa a dar 'version-conflict'. O tipo literal duplicado só aumenta a chance de divergência.

**Correção necessária (passo a passo, linha a linha)**

1) session-service-v1.ts:107-112 ANTES: o bloco `const revision = await tx.unsafe(...); if (revision.length !== 1) throw ...; return { accounts, version: versionV1.parse(...) };` → DEPOIS: `return { accounts, version: await accountsScopeVersionV1(tx) };` (import de '../admin/common-v1', ou mover accountsScopeVersionV1 para um módulo neutro em persistence/ se a dependência auth→admin incomodar).
2) Linhas 81-97 → `const predicate = scope.kind === 'account' ? 'a.id=$1::uuid' : scope.kind === 'school' ? 'true' : `a.id IN (SELECT a2.id ... WHERE b.class_id=$1 AND b.status IS DISTINCT FROM 6)`;` sem anotação de tipo literal.
Observação: o erro lançado muda de 'student-portal-session-scope-unavailable' para 'student-portal-admin-unavailable'; os dois são mapeados para 'unavailable' por adminFailureStateV1. Conferir testes que comparam a mensagem (grep 'session-scope-unavailable' em tests).
Validar com npm run verify.

**Ganho**

Uma única fórmula de versão do escopo para leitura e comando e cerca de 15 linhas a menos.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: o SQL em session-service-v1.ts:108-110 é o mesmo de accountsScopeVersionV1 (common-v1.ts:17-20), só com o alias `r`. sessions-read-v2 usa accountsScopeVersionV1 (linha 44) para entregar a `version` que o comando de revogação compara em session-service-v1.ts:150. O tipo literal do predicado repete o valor (84-87 e 93-96). A troca da mensagem de erro não muda o estado devolvido: adminFailureStateV1 (common-v1.ts:48-59) mapeia as duas para 'unavailable', e não há teste que compare 'session-scope-unavailable'. A correção é segura e a severidade baixa é adequada.

</details>

---

### ENX-116 · BAIXA · Modo mensal '?month=' da rota de Frequência não é usado pelo Portal (só por testes)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/frequency-v2.ts:102-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L102-L148) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/attendance/service-v2.ts:485-506`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L485-L506)<br>[`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L73)<br>[`tests/attendance/native-stack-v2.integration.test.ts:334`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/native-stack-v2.integration.test.ts#L334)<br>[`src/student-portal/demo-data-v3.ts:179`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L179) |

**Evidência**

`````ts
frequency-v2.ts:106-111: `const month = url.searchParams.get('month') ... const asMonth = params.length === 1 && params[0] === 'month' && /^2026-(0[1-9]|1[0-2])$/u.test(month ?? '');` e linha 148: `if (!asYear) return portalFrequencySummaryV2(read, month!, schoolDays);`. O único cliente (src/features/student-portal/frequency/client-v2.ts:221-231) expõe só `readYear` e chama `'/api/student/frequency?year=2026'`. O grep por 'frequency?month' acha apenas testes: tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:73 e 240, e tests/public-demo/public-demo.workerd.ts:181 (que só espera 404). `portalFrequencySummaryV2` (server/attendance/service-v2.ts:485-506) só é usado por esse ramo e por tests/attendance/native-stack-v2.integration.test.ts:334.
`````

**Problema**

Um segundo formato de resposta (FrequencySummaryV2 de um mês) continua público e mantido sem consumidor. Ele também diverge do modo anual: não traz `comment` (limite de faltas calculado sobre os dias letivos) nem `schoolYear`/`grid`, então qualquer uso futuro daria um resultado diferente para a mesma regra. É código, validação e superfície de API sem uso.

**Correção necessária (passo a passo, linha a linha)**

1) frequency-v2.ts:102-111: aceite só `?year=2026`. ANTES: `const asMonth = ...; const asYear = ...; if (!asMonth && !asYear) return fail('invalid-request', 400);`. DEPOIS: `const asYear = params.length === 1 && params[0] === 'year' && url.searchParams.get('year') === '2026'; if (!asYear) return fail('invalid-request', 400);` (o ano fixo é a trava atual e não muda). 2) frequency-v2.ts:148: apague a linha e tire o import de `portalFrequencySummaryV2` (linha 13). 3) server/attendance/service-v2.ts:485-506: remova `portalFrequencySummaryV2` e o comentário. 4) Testes: em tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:73 e 240, troque a URL para `?year=2026` e ajuste as asserções ao formato anual. Em :388, mantenha os casos inválidos e acrescente '?month=2026-10' como 400. Em tests/attendance/native-stack-v2.integration.test.ts:334, passe a verificar `portalFrequencyYearV2(...).months[0]`. 5) Atualize o comentário em src/student-portal/demo-data-v3.ts:179. Validação: `npm run verify` e abertura da Frequência no Portal.

**Ganho**

Uma rota e uma função de domínio a menos, sem um segundo cálculo divergente de frequência.

**Risco / cuidados da correção**

Baixo: nenhum cliente de produção usa o modo mensal.

---

### ENX-117 · BAIXA · self-v1: gate de serviço monta uma Response só para testar se é verdadeira, e a consulta de turma da sessão está duplicada

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/self-v1.ts:97-267`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L97-L267) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/maintenance/serving-gate-v1.ts:7-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/serving-gate-v1.ts#L7-L9)<br>[`server/student-portal/composition/frequency-v2.ts:112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L112) |

**Evidência**

`````ts
self-v1.ts:97, 149, 202 e 250: `if (portalServingGateV1(env.PORTAL_SERVING_ENABLED)) ...`. A função (maintenance/serving-gate-v1.ts:7-9) constrói `portalJsonV1(portalFailureV1('unavailable'), 503)`, que é descartada nesses quatro pontos, enquanto frequency-v2.ts:112, schedule-v1.ts:102 e incidents-v1.ts:89 usam `env.PORTAL_SERVING_ENABLED !== 'true'`. A mesma consulta `SELECT class_id FROM student_portal.academic_binding_v1 WHERE academic_year=2026 AND student_id=$1 AND status IS DISTINCT FROM 6 ORDER BY class_id LIMIT 2` e a mesma checagem `if (classes.length > 1) throw new Error('student-portal-live-class-ambiguous')` aparecem em self-v1.ts:167-173 e 221-227. O comentário das linhas 262-263 se repete nas linhas 266-267.
`````

**Problema**

Criar uma Response (com cabeçalhos e serialização) só para testar se ela existe é trabalho inútil e confunde. Há duas formas de checar o mesmo gate no mesmo módulo. A consulta de turma duplicada pode divergir: se a regra de status 6 mudar, o canal de segurança e a renovação podem passar a discordar sobre a turma do aluno.

**Correção necessária (passo a passo, linha a linha)**

1) maintenance/serving-gate-v1.ts: exporte `export const portalServingV1 = (enabled: unknown) => enabled === 'true';` e escreva `portalServingGateV1` com ela. Em self-v1.ts:97, 149, 202 e 250, troque por `if (!portalServingV1(env.PORTAL_SERVING_ENABLED))`. Em frequency-v2.ts:112, schedule-v1.ts:102 e incidents-v1.ts:89, use a mesma função. 2) self-v1.ts: extraia `async function liveClassIdV1(tx: StudentPortalPostgresQueryV1, studentId: number): Promise<number | null> { const classes = await tx.unsafe(<consulta das linhas 168-170>, [studentId]); if (classes.length > 1) throw new Error('student-portal-live-class-ambiguous'); return classes[0]?.class_id === undefined ? null : Number(classes[0].class_id); }`. Use em 167-179 e 221-239 (`classId: await liveClassIdV1(tx, context.account.link.studentId)`). 3) Apague as linhas 266-267 (comentário repetido). 4) Testes: os de self/live (tests/student-portal/runtime/*, tests/student-portal/security/auth-burst-v1.test.ts, que usa portalServingGateV1) devem continuar passando. Validação: `npm run verify`.

**Ganho**

Menos alocações por requisição negada, uma única regra de turma para o canal de segurança e cerca de 15 linhas a menos.

**Risco / cuidados da correção**

Muito baixo: refatoração local sem mudança de comportamento.

---

### ENX-118 · BAIXA · Guardas de origem/host copiadas em quatro handlers e comparação fixa do domínio de produção repetida apesar de validateEnv já garantir

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/http/admin/handler-v1.ts:29-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L29-L48) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/student-photos/http/admin-v1.ts:72-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/admin-v1.ts#L72-L95)<br>[`server/student-photos/http/runtime-v1.ts:67-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L67-L83)<br>[`server/platform/system-health-http-v1.ts:52-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L52-L81)<br>[`server/collector/routes-v1.ts:504`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L504)<br>[`server/collector/http-v1.ts:178`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L178)<br>[`server/collector/frequency-http-v2.ts:119-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/frequency-http-v2.ts#L119-L121)<br>[`server/env.ts:113-120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L113-L120) |

**Evidência**

`````ts
server/student-portal/http/admin/handler-v1.ts:29-48 (allowed)
  if (environment === 'production' && env.OFFICIAL_ORIGIN !== 'https://admin.escolaieda.com') return false;
  if (environment !== 'production' && (environment !== 'local' || ![...].includes(url.hostname))) return false;
  if (url.origin !== env.OFFICIAL_ORIGIN || url.search || url.hash || url.username || url.password) return false;
  const host = request.headers.get('host'); ... x-forwarded-host / x-original-url ... origin ... sec-fetch-site
Cópias quase idênticas: server/student-photos/http/admin-v1.ts:72-95, server/student-photos/http/runtime-v1.ts:67-83, server/platform/system-health-http-v1.ts:52-81.
Domínio fixo também em server/collector/routes-v1.ts:504, server/collector/http-v1.ts:178/270, server/collector/frequency-http-v2.ts:119-121, server/collector/runtime-v1.ts:61,92.
server/env.ts:113-120 já recusa produção com origem diferente de PRODUCTION_ORIGIN, e todos esses handlers recebem env validado.
`````

**Problema**

A mesma regra de segurança está escrita 4 vezes com pequenas diferenças (uma exige x-student-photo-request, outra não olha url.search) e o domínio de produção aparece literal em 9 pontos. Uma correção futura (ex.: novo cabeçalho a recusar) precisa ser replicada à mão e uma cópia esquecida vira lacuna.

**Correção necessária (passo a passo, linha a linha)**

1) server/http/security.ts: criar export function enforceAdminFetchV1(request: Request, env: RuntimeEnv, options: { write: boolean; header?: string }): boolean com o corpo de handler-v1.ts:29-48 (Origin exigido só quando options.write; header opcional exigido igual a '1'), sem a comparação literal do domínio (já garantida por validateEnv).
2) Substituir: handler-v1.ts:29-48 → enforceAdminFetchV1(request, env, { write: true }); student-photos/http/admin-v1.ts:72-95 → { write: true, header: 'x-student-photo-request' }; student-photos/http/runtime-v1.ts:67-83 → manter a regra de GET de imagem chamando enforceAdminFetchV1 com write: !image; system-health-http-v1.ts:52-75 → { write: true } mais as checagens próprias de método/corpo.
3) Nos arquivos do Coletor, trocar 'https://admin.escolaieda.com' por env.OFFICIAL_ORIGIN (validado) ou por uma constante exportada de server/env.ts (PRODUCTION_ORIGIN).
4) Testes existentes de cada rota (tests/student-portal/admin/http-v1.test.ts, tests/student-photos/admin-http-v1.test.ts, tests de system-health) devem passar sem mudança de expectativa; acrescentar um teste unitário de enforceAdminFetchV1.
5) Validação: npm run verify.

**Ganho**

Uma única implementação da guarda de origem do Centro (~70 linhas a menos) e menor chance de divergência de segurança.

**Risco / cuidados da correção**

Baixo, desde que cada chamador mantenha o mesmo conjunto de opções (rodar os testes de cada rota).

---

### ENX-119 · BAIXA · Adaptador ADM do Portal verifica a sessão duas vezes por requisição; a segunda chamada só troca o rótulo de capability

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/http/admin/handler-v1.ts:65-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L65-L160) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/admin-client/pages-context-v1.ts:11-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L11-L37) |

**Evidência**

`````ts
handler-v1.ts:153-155: `const first = await verifiedPagesContextV1(request, env, kind === 'command', requestId, ['painel-do-aluno']);`. Depois, de novo em queryBindingV1 (75-78, `verifiedPagesContextV1(request, env, elevated, requestId, ['painel-do-aluno'])`) e em commandBindingV1 (96, `verifiedPagesContextV1(request, env, true, ...)`). Em admin-client/pages-context-v1.ts:25-27, a capability é apenas derivada do parâmetro (`const capability = write ? 'platform.settings.write' : 'platform.settings.read';`), e a única verificação real é a área (`areas.some(...)`), idêntica nas duas chamadas.
`````

**Problema**

Para comandos, a segunda chamada repete exatamente a primeira. Para consultas, só troca o rótulo `capability` quando `elevated`. Isso relê a sessão (com cache), recalcula as áreas e gera um segundo `authenticatedAt`. É código a mais que dá a impressão de uma reautorização elevada que não existe: a área 'painel-do-aluno' é tudo ou nada.

**Correção necessária (passo a passo, linha a linha)**

1) servePortalAdminV1 (handler-v1.ts:151-160): mantenha a primeira verificação (antes de ler o corpo) e passe `first` para `invokeBindingV1`. 2) queryBindingV1 (65-85): troque as linhas 76-79 por `const context = elevated ? { ...first, capability: 'platform.settings.write' as const } : first;` e remova os parâmetros `request`/`env` que deixarem de ser usados. 3) commandBindingV1 (87-103): use `first` direto, porque na primeira chamada `kind === 'command'` já resultou em 'platform.settings.write', e apague a linha 96. 4) Testes: os testes do adaptador ADM (tests/student-portal/admin/*, tests/student-portal/runtime/admin-pages-rate-limit.workerd.ts) devem continuar passando. Confira que um comando sem a área segue 'forbidden' e que uma consulta 'audit-detail' leva capability 'platform.settings.write' ao RPC. Validação: `npm run verify`.

**Ganho**

Menos código e menos I/O de sessão por chamada, com a regra real de acesso explícita.

**Risco / cuidados da correção**

Baixo: mesma decisão de acesso, com uma leitura de sessão a menos.

---

### ENX-120 · BAIXA · Leitura limitada de corpo JSON reimplementada em duas rotas do Portal, embora readBoundedJson já exista

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/http/auth/handler-v1.ts:49-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/auth/handler-v1.ts#L49-L82) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/composition/incidents-v1.ts:42-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/incidents-v1.ts#L42-L79)<br>[`server/http/security.ts:69-129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/security.ts#L69-L129)<br>[`shared/health-io-v1.ts:32-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/health-io-v1.ts#L32-L62) |

**Evidência**

`````ts
handler-v1.ts:49-82 (`readBody`: Content-Length, `getReader()`, soma de chunks, `reader.cancel()`, concatenação, `TextDecoder('utf-8', { fatal: true })`) é praticamente igual a incidents-v1.ts:44-79 (`acknowledgedIdOf`) e a server/http/security.ts:69-129 (`readBoundedBody`/`readBoundedJson`). Este último já é usado no mesmo diretório por http/admin/handler-v1.ts:157: `const body = await readBoundedJson(request, ADMIN_BODY_BYTES_V1);`. Há ainda uma quarta variante, `readHealthJsonV1` (shared/health-io-v1.ts:32-62), usada em observed-self-v1.ts:61-65.
`````

**Problema**

São três cópias de cerca de 30 linhas de código sensível (limite de bytes contra DoS), com diferenças sutis: decodificação fatal ou não, erro 400 para corpo vazio ou não, mensagens de erro diferentes. Uma correção futura de limite ou de cancelamento precisa ser feita em vários lugares.

**Correção necessária (passo a passo, linha a linha)**

1) handler-v1.ts (auth): importe `{ HttpError, readBoundedJson } from '../../../http/security'`, apague `readBody` (49-82) e, na linha 209, use `const input = await readBoundedJson(request, AUTH_BODY_BYTES_V1);`. A verificação de content-type nas linhas 204-208 fica redundante, porque readBoundedJson devolve 415, e pode ser removida. 2) Em `authFailureV1` (153-159), mapeie: `if (error instanceof HttpError) return fail(error.status === 413 ? 'body-too-large' : 'invalid-request');`. 3) incidents-v1.ts:42-79: `async function acknowledgedIdOf(request: Request) { try { const parsed = bodySchema.safeParse(await readBoundedJson(request, ACK_BODY_BYTES)); return parsed.success ? parsed.data.id : null; } catch { return null; } }`. 4) Para manter a rejeição de UTF-8 inválido, troque em server/http/security.ts:125 por `new TextDecoder('utf-8', { fatal: true })`. Isso também deixa as rotas do ADM mais estritas, o que é desejável. Confirme com os testes delas. 5) Testes: os de auth (tests/student-portal/security/*) e de ocorrências devem continuar passando. Acrescente um caso de corpo com mais de AUTH_BODY_BYTES_V1 (413 → 'body-too-large'). Validação: `npm run verify`.

**Ganho**

Cerca de 60 linhas a menos e um único ponto de controle para o limite de corpo.

**Risco / cuidados da correção**

Baixo: o comportamento observável se mantém. O único ponto de atenção é o `fatal: true` nas rotas do ADM.

---

### ENX-121 · BAIXA · AcademicEligibilityReaderPostgresV1.readCurrent e a porta AcademicEligibilityPortV1 são usadas só por testes; a produção passa a mesma transação duas vezes

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/integration/lifecycle/academic-eligibility-v1.ts:19-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/lifecycle/academic-eligibility-v1.ts#L19-L57) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`shared/student-portal-contracts/ports-v1.ts:153-159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L153-L159)<br>[`server/student-portal/auth/transaction-v1.ts:67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/transaction-v1.ts#L67)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L47)<br>[`tests/student-portal/lifecycle/academic-eligibility-v1.test.ts:54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/lifecycle/academic-eligibility-v1.test.ts#L54) |

**Evidência**

`````ts
academic-eligibility-v1.ts:22: `constructor(private readonly sql: StudentPortalPostgresQueryV1) {}` e 50-57: `async readCurrent(link) { const current = await this.readInTransaction(this.sql, link); ... }`. `readCurrent` só é chamado em tests/student-portal/lifecycle/academic-eligibility-v1.test.ts:54-102 e tests/student-portal/runtime/migrations.postgres.ts:1373. A interface `AcademicEligibilityPortV1` (shared/student-portal-contracts/ports-v1.ts:153-159) só é implementada aqui e não é consumida. Na produção: auth/transaction-v1.ts:67 `new AcademicEligibilityReaderPostgresV1(tx).readInTransaction(tx, ...)` e publication/self-projection-reader-v1.ts:47, idem.
`````

**Problema**

Um método público, uma porta de contrato e um campo do construtor existem só para os testes. A produção instancia a classe com `tx` só para depois passar `tx` de novo, o que confunde sobre qual executor é usado.

**Correção necessária (passo a passo, linha a linha)**

1) academic-eligibility-v1.ts: remova o construtor (linha 22), `readCurrent` (50-57) e `AcademicEligibilityPortV1` do `implements` (linha 20) e do import (linha 13). Mantenha `readInTransaction`, que implementa o contrato BN `AcademicEligibilityReaderV1`. 2) Chamadores: auth/transaction-v1.ts:67 e publication/self-projection-reader-v1.ts:47 passam a `new AcademicEligibilityReaderPostgresV1().readInTransaction(tx, ...)`. 3) shared/student-portal-contracts/ports-v1.ts:153-159: remova `AcademicEligibilityPortV1`. Isso é mudança de contrato compartilhado, então registre na issue de contrato conforme AGENTS.md. 4) Testes: em academic-eligibility-v1.test.ts e migrations.postgres.ts:1373, troque `reader.readCurrent(link)` por `reader.readInTransaction(sql, link)` e ajuste as asserções para `{ state, current: { classId } }` (o campo é `current?.classId`). Validação: `npm run verify`.

**Ganho**

Menos API morta e construção mais clara do leitor de elegibilidade.

**Risco / cuidados da correção**

Baixo: só os testes chamam o método removido.

---

### ENX-122 · BAIXA · Prelúdio de transação de leitura de saúde (isolamento e timeouts) copiado em quatro lugares, embora o helper boundedHealthTransactionV1 já exista

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/capacity-v1.ts:13-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/capacity-v1.ts#L13-L16) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/observability/health-review-v1.ts:11-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/health-review-v1.ts#L11-L13)<br>[`server/student-portal/composition/monitoring-v1.ts:45-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/monitoring-v1.ts#L45-L47)<br>[`server/student-portal/observability/signal-store-v1.ts:16-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/signal-store-v1.ts#L16-L19)<br>[`server/student-portal/observability/health-history-v1.ts:77-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/health-history-v1.ts#L77-L78) |

**Evidência**

`````ts
As mesmas três instruções `await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY'); await tx.unsafe("SET LOCAL statement_timeout = '1500ms'"); await tx.unsafe("SET LOCAL lock_timeout = '250ms'");` estão em observability/capacity-v1.ts:14-16, observability/health-review-v1.ts:11-13 e composition/monitoring-v1.ts:45-47. Os dois SET LOCAL já existem como `boundedHealthTransactionV1` (observability/signal-store-v1.ts:16-19), usado por health-history-v1.ts:27, 42 e 78.
`````

**Problema**

Os limites de proteção das leituras de saúde (1500 ms e 250 ms) estão espalhados em quatro cópias e podem divergir. Cada leitura também gasta três idas ao banco só com configuração da transação.

**Correção necessária (passo a passo, linha a linha)**

1) observability/signal-store-v1.ts:16-19: deixe o helper cobrir também o modo somente leitura numa única ida: `export async function boundedHealthTransactionV1(tx, readOnly = false) { if (readOnly) await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY'); await tx.unsafe("SELECT set_config('statement_timeout','1500ms',true), set_config('lock_timeout','250ms',true)"); }`. O SET TRANSACTION precisa ser a primeira instrução da transação, como já é hoje. 2) Troque as três cópias por `await boundedHealthTransactionV1(tx, true);` em observability/capacity-v1.ts:14-16, observability/health-review-v1.ts:11-13 e composition/monitoring-v1.ts:45-47. 3) observability/health-history-v1.ts:77-78: `await boundedHealthTransactionV1(tx, true)` no lugar das linhas 77 e 78. 4) Testes: tests/observability/portal-capacity-v1.test.ts, health-review-v1.test.ts e os testes de histórico e monitoramento que verificam a sequência de SQL precisam ter as expectativas de consulta atualizadas. Validação: `npm run verify`.

**Ganho**

Uma única definição dos limites das leituras de saúde e uma ida ao banco a menos por leitura.

**Risco / cuidados da correção**

Baixo: mesmos limites, aplicados por set_config local à transação.

---

### ENX-123 · BAIXA · Fila legada publication_job está congelada desde o cutover, mas continua consultada pela Saúde do sistema, recebe UPDATEs sem efeito e aparece como métrica fixa

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`migrations/student-portal/0002_policy_publication_revision_v1.sql:86-110`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0002_policy_publication_revision_v1.sql#L86-L110)<br>[`migrations/student-portal/0008_atomic_publication_v2.sql:185-226`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L185-L226)<br>[`migrations/student-portal/0019_remove_legacy_projection_v1.sql:110-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0019_remove_legacy_projection_v1.sql#L110-L113)<br>[`migrations/observability/0001_portal_health_history_v1.sql:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/observability/0001_portal_health_history_v1.sql#L14)<br>[`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84)<br>[`server/student-portal/admin/queries-v1.ts:300-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L300-L306)<br>[`server/student-portal/admin/population-v1.ts:98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L98)<br>[`server/student-portal/policies/policy-service-v1.ts:483`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L483)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:820-841`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L820-L841)<br>[`shared/student-portal-contracts/ports-v1.ts:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L144)<br>[`server/student-portal/maintenance/retention-v1.ts:27-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L27-L31)<br>[`src/platform/system-health-page-v1.tsx:300-352`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L300-L352)<br>[`src/platform/system-health-history-panel-v1.tsx:248`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L248) |

**Evidência**

`````ts
0009:7-8: `IF EXISTS(SELECT 1 FROM student_portal.publication_control_v2 WHERE academic_year=2026 AND enabled) THEN RAISE EXCEPTION 'student-portal-scoped-cutover-conflict'`; :18-20: `CREATE TRIGGER student_portal_legacy_job_guard_v2 BEFORE INSERT ON student_portal.publication_job`. O cutover está ativo em produção: a 0019 (aplicada em 23/09/2026) aborta se `enabled` não for true (0019:16-17), e a aplicação só tem `GRANT UPDATE(version)` em publication_control_v2 (0008:236), então não consegue desligá-lo. activate_scoped_publication_v2 marcou todos os jobs queued/running como 'failed' (0008:221-222). Mesmo assim: maintenance-health-v1.ts:74-84 consulta publication_job (exhausted, backlog, publication_due, oldest_publication_due_ms); queries-v1.ts:300-306 idem; population-v1.ts:98 e policy-service-v1.ts:483 fazem `UPDATE student_portal.publication_job SET state='failed' ... WHERE state IN ('queued','running')` (sempre zero linhas); synchronize_profiles_v1 faz o mesmo (0019:110-113); postgres-persistence-v1.ts:820-841 `enqueuePublication` não tem chamador. A métrica aparece na UI como 'Publicações aguardando' (src/platform/system-health-page-v1.tsx:307-308) e 'Publicações prontas para processamento' (:348-349), e é gravada a cada 5 minutos em system_health.portal_sample_v1.publication_due (migrations/observability/0001_portal_health_history_v1.sql:14).
`````

**Problema**

Desde o cutover V2, nenhuma linha nova pode entrar em student_portal.publication_job: o trigger student_portal_legacy_job_guard_v2 (migrations/student-portal/0009_publication_cutover_guard_v2.sql:18-20) rejeita INSERT quando publication_control_v2.enabled é true. A 0019:16-17 só roda com o cutover ativo, e a aplicação só tem GRANT UPDATE(version) nessa tabela (0008:236). activate_scoped_publication_v2 marcou como 'failed' todos os jobs queued/running (0008:221-222). Mesmo assim: (a) a cada amostra de saúde, maintenance-health-v1.ts:74-84 executa quatro subconsultas sobre essa tabela (exhausted, backlog, publication_due e oldest_publication_due_ms), e readAdminHealthV1 (server/student-portal/admin/queries-v1.ts:300-306) faz um JOIN com ela para calcular intervention/attention; (b) population-v1.ts:97-99, policy-service-v1.ts:481-484 e synchronize_profiles_v1 (0019:110-113) fazem UPDATE ... WHERE state IN ('queued','running'), que sempre afeta zero linhas; (c) enqueuePublication (server/student-portal/persistence/postgres-persistence-v1.ts:820-841) e a assinatura em shared/student-portal-contracts/ports-v1.ts:144 não têm chamador; (d) a tela mostra 'Publicações aguardando' (src/platform/system-health-page-v1.tsx:298-317) e 'Publicações prontas para processamento' (:345-351), sempre em 0, e o histórico grava system_health.portal_sample_v1.publication_due a cada 5 minutos (server/student-portal/observability/health-history-v1.ts:54-62). Além disso, `exhausted` (state='failed' AND attempts>=5) e `intervention` dependem só de dados congelados. Se algum job legado ficou com 5 ou mais tentativas, a Saúde exibe 'intervention/critical' permanentemente (maintenance-health-v1.ts:24; system-health-page-v1.tsx:303) até a família 'jobs' da retenção (retention-v1.ts:28-31) apagar a linha, 12 meses depois da ativação, sem nenhuma ação possível do operador.

**Correção necessária (passo a passo, linha a linha)**

Antes de tudo, confirmar em leitura: `SELECT state,count(*),max(attempts) FROM student_portal.publication_job GROUP BY state;` (espera-se nenhum queued/running).

Etapa 1, só código e sem mudança de contrato (Worker e Centro continuam compatíveis):
a) server/student-portal/observability/maintenance-health-v1.ts:74-84: trocar as quatro subconsultas por constantes. ANTES: `EXISTS(SELECT 1 FROM student_portal.publication_job WHERE state='failed' AND attempts>=5) AS exhausted, EXISTS(...) AS backlog, (SELECT count(*) ...) AS publication_due, COALESCE(...)::double precision AS oldest_publication_due_ms,` → DEPOIS: `false AS exhausted, false AS backlog, 0::integer AS publication_due, 0::double precision AS oldest_publication_due_ms,`. As chaves continuam existindo porque isPortalMaintenanceSampleV1 (shared/system-health-v1.ts:86-98) exige o conjunto exato, tanto no Worker (server/student-portal/composition/monitoring-v1.ts:66) quanto no Centro (server/platform/system-health-source-v1.ts:32).
b) server/student-portal/admin/queries-v1.ts:295-313: remover a consulta com JOIN em publication_job (linhas 300-306) e o Promise.all, deixando `const maintenance = await portalMaintenanceHealthV1(tx); return { status: maintenance.status };`.
c) Remover os UPDATEs sem efeito em server/student-portal/admin/population-v1.ts:97-99 e server/student-portal/policies/policy-service-v1.ts:481-484 (ajustar tests/student-portal/policies/policy-service-v1.test.ts:282, se verificar esse SQL).
d) Remover enqueuePublication (postgres-persistence-v1.ts:820-841) e a assinatura em shared/student-portal-contracts/ports-v1.ts:144. Remover também o tipo PublicationJobV1, se o grep não encontrar outro uso. Por ser contrato compartilhado, abrir a issue de contrato correspondente.

Etapa 2, contrato e UI (só depois da etapa 1 publicada nos dois lados): primeiro tornar o validador tolerante (aceitar as quatro chaves presentes ou ausentes) e publicar o Centro. Em seguida, remover as chaves backlog, exhausted, publicationDue e oldestPublicationDueMs de shared/system-health-v1.ts:8-11, 75-78 e 90-97, maintenance-health-v1.ts (schema nas linhas 9-12, maintenanceStatusV1 nas linhas 24 e 28, retorno nas linhas 97-100), shared/system-health-history-v1.ts:14,59,79, src/platform/system-health-page-v1.tsx:298-317 (componente PublicationMetric e seu uso) e 345-351 (linha 'publication' da QueueTable), src/platform/system-health-history-panel-v1.tsx:226 e 248 e src/adm-preview/main.tsx:55-56. Em health-history-v1.ts:54-62, gravar 0 em publication_due até a etapa 3. Pela regra #846, não pôr nenhum texto no lugar dos cards removidos.

Etapa 3, migration (student-portal/00NN_drop_legacy_publication_job_v1.sql, depois do deploy das etapas anteriores): `BEGIN; SET LOCAL lock_timeout='5s';`, abortar com RAISE EXCEPTION se existir `state IN ('queued','running')`. Recriar synchronize_profiles_v1 sem 0019:110-113. O corpo dessa função é opaco em produção (docs/infra/supabase-current-baseline-v1/README.md:11-17): exportá-lo com pg_get_functiondef exige aprovação específica de uma exportação restrita e revisada. Fazer essa recriação uma única vez, na mesma migration da remoção de lifecycle_snapshot.data_version (achado 5). Depois: `DROP FUNCTION student_portal.activate_scoped_publication_v2();` (cutover único já executado, que lê publication_job em 0008:198-222) e `DROP TABLE student_portal.publication_job;` (o trigger cai junto). Retirar a família 'jobs' de server/student-portal/maintenance/retention-v1.ts:28-31. Opcional: observability/0003 com `ALTER TABLE system_health.portal_sample_v1 DROP COLUMN publication_due` e o ajuste correspondente em health-history-v1.ts:54-62 e 87.

Testes: trocar `SELECT student_portal.activate_scoped_publication_v2()` por `UPDATE student_portal.publication_control_v2 SET enabled=true WHERE academic_year=2026` (executado como owner) em tests/student-portal/admin/production-concurrency-v3.postgres.ts:153, import-auto-update.postgres.ts:195, atomic-publication-v2.postgres.ts:260, 688 e 683 (asserção de negação) e runtime/migrations.postgres.ts:2445; ajustar a lista de tabelas em tests/student-portal/admin/rls-859.postgres.ts e as expectativas de chaves da retenção. Validar com npm run verify, com o job postgres de deploy-student-portal.yml e, em produção, com a Saúde do sistema exibindo o Portal como disponível depois de cada etapa.

**Ganho**

Remove uma fila morta (tabela, trigger, função de cutover, quatro consultas por amostra de saúde, UPDATEs sem efeito, um método de porta e duas métricas de UI fixas em 0) e elimina o risco de um alerta 'critical' permanente e falso na Saúde do sistema.

**Risco / cuidados da correção**

A etapa 2 é destrutiva para as cerca de 1.119 linhas legadas, sem rollback por código; só fazer depois de confirmar que nenhum consumidor lê a tabela. Mudar o contrato de saúde exige atualizar ADM e preview juntos.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: o guard 0009:18-20 bloqueia INSERT, a 0019:16-17 exige o cutover ativo e a ativação marcou como failed todos os jobs queued/running (0008:221-222). Mesmo assim, a fila continua consultada em maintenance-health-v1.ts:74-84 e queries-v1.ts:300-306 e recebe UPDATEs sem efeito em population-v1.ts:97-99 e policy-service-v1.ts:481-484, e enqueuePublication não tem chamador. Duas correções eram necessárias. (1) O contrato de saúde é validado com chaves exatas (shared/system-health-v1.ts:70-98, 'exact'), tanto no Worker (server/student-portal/composition/monitoring-v1.ts:66) quanto no Centro (server/platform/system-health-source-v1.ts:32), que são publicados separadamente. Remover as chaves num só deploy deixaria a Saúde do Portal como 'unavailable'. A primeira etapa deve manter as chaves com constantes. (2) Recriar synchronize_profiles_v1 exige exportar um corpo marcado como opaco na baseline, e o README da baseline exige aprovação específica para isso. Essa recriação deve ser feita uma única vez, junto com o achado 5, que altera a mesma função.

</details>

---

### ENX-124 · BAIXA · Saúde de manutenção monitora a fila legada publication_job, desativada desde a publicação scoped-v2

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/persistence/postgres-persistence-v1.ts:820`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L820)<br>[`shared/system-health-v1.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L10)<br>[`shared/system-health-history-v1.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-history-v1.ts#L14)<br>[`src/platform/system-health-page-v1.tsx:308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L308)<br>[`migrations/student-portal/0009_publication_cutover_guard_v2.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0009_publication_cutover_guard_v2.sql)<br>[`migrations/student-portal/0019_remove_legacy_projection_v1.sql:1-4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0019_remove_legacy_projection_v1.sql#L1-L4) |

**Evidência**

`````ts
maintenance-health-v1.ts:74-84: `EXISTS(SELECT 1 FROM student_portal.publication_job WHERE state='failed' AND attempts>=5) AS exhausted, EXISTS(... state IN ('queued','running') ...) AS backlog, (SELECT count(*) ... publication_job ...) AS publication_due, ... oldest_publication_due_ms`. Nenhum código cria jobs: `enqueuePublication` (persistence/postgres-persistence-v1.ts:820) não tem chamador (grep '.enqueuePublication('). O trigger da migration 0009 bloqueia INSERT em publication_job quando o scoped-v2 está ativo, e a produção usa `PORTAL_PUBLICATION_MODE: scoped-v2`. A migration 0019 registra: "deploy the Worker without the legacy reader/jobs FIRST". Não há executor da fila. Snapshot: publication_job com 1119 linhas e del 0 (legado congelado).
`````

**Problema**

Os campos `exhausted`, `backlog`, `publicationDue` e `oldestPublicationDueMs` descrevem um materializador que não existe mais. O resultado é sempre 0/falso, ou então fica preso ao estado de linhas antigas congeladas: uma linha legada 'failed' com attempts>=5 deixaria o status em 'intervention' para sempre. A publicação real (scoped-v2) não é observada aqui. O painel de saúde (system-health-page-v1.tsx:308 e 349) e o histórico a cada 5 min (portal_sample_v1.publication_due) exibem e gravam um indicador sem significado, e cada leitura custa quatro subconsultas.

**Correção necessária (passo a passo, linha a linha)**

1) maintenance-health-v1.ts:74-84: remova as quatro subconsultas de publication_job. Escolha uma opção: (a) substitua por um indicador da publicação V2, se houver um equivalente existente (por exemplo, o estado de preparação já mantido em student_portal.publication_preparation_metrics_v3/publication_source_head_v2), sem criar tabela nova; ou (b) retire os campos. 2) Na opção (b), ajuste o contrato e os consumidores: shared/system-health-v1.ts:10 e 77-94 (`publicationDue`, `backlog`, `exhausted`), shared/system-health-history-v1.ts:14, 59 e 79, server/student-portal/observability/health-history-v1.ts:55-62 (coluna publication_due no INSERT), src/platform/system-health-page-v1.tsx:308 e 349, src/platform/system-health-history-panel-v1.tsx:248 e src/adm-preview/main.tsx:55. Ajuste também `maintenanceStatusV1` (linhas 23-35), tirando `row.exhausted` e `row.backlog`. 3) Remova o método morto `enqueuePublication` (postgres-persistence-v1.ts:820-840). 4) Testes: tests/student-portal/observability/maintenance-health-v1.test.ts, tests/observability/* (fixtures com publicationDue) e tests/student-portal/smoke/monitoring-969.postgres.ts. Como é um contrato compartilhado de saúde, registre a mudança na issue. Validação: `npm run verify` e o painel de saúde no ADM.

**Ganho**

O status de manutenção passa a refletir só o que existe, sem 'intervenção' fantasma vinda de linhas legadas. São quatro subconsultas a menos por leitura e por amostra.

**Risco / cuidados da correção**

Baixo a médio: muda o contrato de saúde entre ADM e Portal. O deploy deve ser backend-first, como os demais RPCs de saúde.

---

### ENX-125 · BAIXA · Métrica 'student-portal-db-lifecycle-v1' e operação 'publication' mantidas só para testes, embora não sejam mais emitidas

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/metrics-v1.ts:130-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L130-L140) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/observability/metrics-v1.ts:282-293`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L282-L293)<br>[`server/student-portal/observability/metrics-v1.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L17)<br>[`tests/student-portal/security/metrics-v1.test.ts:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/metrics-v1.test.ts#L8)<br>[`docs/student-portal/POST_PRODUCTION_MONITORING.md:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/POST_PRODUCTION_MONITORING.md#L65) |

**Evidência**

`````ts
metrics-v1.ts:130-140 (`portalDbLifecycleMetricV1`, `PortalDbLifecycleMetricV1`) e 282-293 (`emitPortalDbLifecycleMetricV1`) só são importados por tests/student-portal/security/metrics-v1.test.ts:8, 15, 66-73. A documentação confirma em docs/student-portal/POST_PRODUCTION_MONITORING.md:65: "desde a issue #1426 (22c), esses três campos vêm na própria linha student-portal-operation-v1; o evento não é mais emitido". Em composition/database-v1.ts:61-67 o ciclo de vida é mesclado na linha da operação. Além disso, metrics-v1.ts:17 lista a operação 'publication', mas nenhum `portalDatabaseV1(env, ...)` usa esse valor (grep: só auth, self, admin-query, admin-command, cleanup, live e live-drain); era do materializador legado.
`````

**Problema**

O esquema e o emissor de um evento aposentado continuam em produção e nos testes, e sugerem a quem lê o código que o evento ainda existe. O valor 'publication' no enum aceita uma operação que não ocorre mais.

**Correção necessária (passo a passo, linha a linha)**

1) metrics-v1.ts: apague as linhas 130-140 e 282-293. 2) metrics-v1.ts:17: remova 'publication' do enum `operation`. Confirme antes com grep `portalDatabaseV1(env, 'publication'` e `operation: 'publication'` em server/ e workers/; hoje não há uso. 3) tests/student-portal/security/metrics-v1.test.ts: remova os imports das linhas 8 e 15 e o bloco `lifecycle` (cerca das linhas 57-73), mantendo a asserção de `burst`. Garanta que o teste de `portalMetricV1` continua cobrindo os campos `openRoleMs`, `applicationMs` e `attempts`. Validação: `npm run verify`.

**Ganho**

Cerca de 25 linhas a menos e um contrato de log que corresponde ao que é emitido de fato.

**Risco / cuidados da correção**

Nenhum em produção: o evento não é emitido.

---

### ENX-126 · BAIXA · Sete emissores de métrica idênticos (safeParse + try/sink) poderiam ser uma única função genérica

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/metrics-v1.ts:256-332`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L256-L332) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/observability/metrics-v1.ts:71-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L71-L82)<br>[`server/student-portal/observability/metrics-v1.ts:117-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L117-L128) |

**Evidência**

`````ts
`emitPortalRiskVerifyMetricV1` (71-82), `emitPortalOperationBurstMetricV1` (117-128), `emitPortalMetricV1` (256-267), `emitPortalAuthBurstMetricV1` (269-280), `emitPortalLiveCloseMetricV1` (295-306), `emitPortalEdgeResultMetricV1` (308-319) e `emitPortalAuthResultMetricV1` (321-332) têm o mesmo corpo: `const parsed = X.safeParse(metric); if (!parsed.success) return; try { sink(parsed.data); } catch { /* ... */ }`.
`````

**Problema**

Repetir o padrão de emissão sanitizada sete vezes aumenta o código e o risco de alguém criar um oitavo emissor sem a validação, que é justamente o que impede vazar PII ou SQL para os logs.

**Correção necessária (passo a passo, linha a linha)**

1) Em metrics-v1.ts, crie `function emitValidatedV1<T>(schema: z.ZodType<T>, metric: unknown, sink: (value: T) => void = console.info): void { const parsed = schema.safeParse(metric); if (!parsed.success) return; try { sink(parsed.data); } catch { /* Telemetria nunca altera o resultado. */ } }`. 2) Reescreva cada emissor como uma linha, preservando os nomes exportados para não mexer nos chamadores: `export const emitPortalMetricV1 = (metric: PortalMetricV1, sink?: (v: PortalMetricV1) => void) => emitValidatedV1(portalMetricV1, metric, sink);` (e assim para os demais). Chamadores que continuam iguais: auth/turnstile-v1.ts, observability/operation-burst-v1.ts, live/live-close-v1.ts, workers/student-portal/edge/[[path]].ts, auth/auth-service-v1.ts, observability/auth-burst-v1.ts, composition/database-v1.ts. 3) tests/student-portal/security/metrics-v1.test.ts continua válido sem alterações. Validação: `npm run verify`.

**Ganho**

Cerca de 55 linhas a menos e um único ponto que garante a sanitização dos logs.

**Risco / cuidados da correção**

Muito baixo: refatoração mecânica com a mesma assinatura.

---

### ENX-127 · BAIXA · Métodos da porta de persistência sem uso em produção (compareAndSetSettings, enqueuePublication, appendRevision, insertAccount, findByLink, findSessionByHash, withPortalPersistenceV1)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/persistence/postgres-persistence-v1.ts:616-679`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L616-L679) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/persistence/postgres-persistence-v1.ts:820-841`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L820-L841)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:784-818`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L784-L818)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:278-316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L278-L316)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:853-868`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L853-L868)<br>[`server/student-portal/runtime/database-v1.ts:106-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/database-v1.ts#L106-L114)<br>[`shared/student-portal-contracts/ports-v1.ts:64-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L64-L80)<br>[`shared/student-portal-contracts/ports-v1.ts:136-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L136-L149)<br>[`migrations/student-portal/0009_publication_cutover_guard_v2.sql:18-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0009_publication_cutover_guard_v2.sql#L18-L20) |

**Evidência**

`````ts
Grep no repositório: `compareAndSetSettings` só aparece em ports-v1.ts:136 e na implementação (linhas 616-679), sem chamador nem teste. `enqueuePublication` (820-841) também só aparece em ports-v1.ts:144. `appendRevision` (784-818) só é usado em tests/student-portal/persistence/postgres-persistence-v1.test.ts:117. `insertAccount` (290-316) e `findByLink` (278-288) só aparecem em testes (postgres-persistence-v1.test.ts e runtime/migrations.postgres.ts:454,468). `findSessionByHash` (853-861) só em testes (linhas 248 e 362). `withPortalPersistenceV1` (runtime/database-v1.ts:106-114) e `createStudentPortalPostgresPersistenceV1` (864-868) só em tests/student-portal/runtime/migrations.postgres.ts. Os auxiliares scopeKey/scopeColumns (129-151) só servem a compareAndSetSettings, e sessionFromRow (176-186) só a findSessionByHash. Além disso, o INSERT de enqueuePublication em student_portal.publication_job é recusado em produção pelo trigger `student_portal_legacy_job_guard_v2` (migration 0009: BEFORE INSERT ... RAISE 'student-portal-scoped-cutover-conflict' quando publication_control_v2.enabled).
`````

**Problema**

São cerca de 220 linhas de persistência e de contrato de porta que nenhum fluxo de produção executa, mantidas e testadas à toa. compareAndSetSettings tem semântica divergente do serviço oficial de políticas: faz DELETE+INSERT de todos os campos, grava `source_scope_json = parsed.sources[field]` (origem herdada) e omite flags falsas com comentários de "migration 0021/0027/0028/0032 may not be applied yet" já obsoletos. Se for reutilizado, criaria linhas "anotadas" que resolvedValuesV1 ignora (policy-service-v1.ts:239), mas que SCOPED_SELECTION_V2 usa para autoUpdate (scoped-source-v2.ts:52-57), ou seja, comportamento divergente. enqueuePublication falharia sempre por causa do trigger.

**Correção necessária (passo a passo, linha a linha)**

1) postgres-persistence-v1.ts: remova compareAndSetSettings (616-679), appendRevision (784-818), enqueuePublication (820-841), findByLink (278-288), insertAccount (290-316), findSessionByHash (853-861), createStudentPortalPostgresPersistenceV1 (864-868), scopeKey/scopeColumns (129-151) e sessionFromRow (176-186). Limpe os imports que sobrarem (PolicyScopeV1, effectiveSettingsV1/EffectiveSettingsV1, PublicationJobV1, RevisionEventV1, scopeV1 se não for mais usado, PersistencePortV1). Mantenha bumpPortalLinkRevision, que ainda é usado por closeAcademicLinks e closeUnusedAccountLink.
2) shared/student-portal-contracts/ports-v1.ts: remova as assinaturas 116-117, 136, 143-144, a interface PersistencePortV1 (146-149) e os tipos RevisionEventV1/PublicationJobV1 (64-80). É uma mudança de contrato compartilhado e deve ir em issue própria, como o AGENTS.md pede.
3) runtime/database-v1.ts: remova withPortalPersistenceV1 (106-114) e o import de createStudentPortalPostgresPersistenceV1.
4) Testes: em tests/student-portal/persistence/postgres-persistence-v1.test.ts (linhas 110, 117, 135-140, 178, 248, 273, 351, 362) e tests/student-portal/runtime/migrations.postgres.ts (44, 46, 73, 454, 468, 564, 579, 593, 2217, 2243), troque os fixtures por INSERT SQL direto, como já faz tests/student-portal/admin/read-fixture-v2.ts:53, e por `withPortalSqlV1` + `new StudentPortalPostgresPersistenceV1(sql).transaction(...)`.
Validação: `npm run verify` e os testes postgres de persistência e migrations.

**Ganho**

Cerca de 220 linhas a menos na camada de persistência e na porta, e somem um escritor de settings com semântica divergente e um escritor sempre bloqueado por trigger.

**Risco / cuidados da correção**

Baixo para produção, porque não há chamadores. O trabalho fica na adaptação dos fixtures de teste e na issue de contrato para ports-v1.ts.

---

### ENX-128 · BAIXA · Adaptador "bound" com begin falso repetido em 10 lugares só para obter um StudentPortalTransaction

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/persistence/postgres-persistence-v1.ts:844-851`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L844-L851) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/policies/policy-service-v1.ts:609-613`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L609-L613)<br>[`server/student-portal/publication/publication-inheritance-v1.ts:33-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-inheritance-v1.ts#L33-L37)<br>[`server/student-portal/publication/scoped-publication-service-v2.ts:96-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-publication-service-v2.ts#L96-L100)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:144-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L144-L147)<br>[`server/student-portal/auth/read-snapshot-v2.ts:18-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/read-snapshot-v2.ts#L18-L21)<br>[`server/student-portal/auth/transaction-v1.ts:27-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/transaction-v1.ts#L27-L30)<br>[`server/student-portal/integration/lifecycle/link-closure-v1.ts:87-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/lifecycle/link-closure-v1.ts#L87-L90)<br>[`server/student-portal/admin/common-v1.ts:9-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/common-v1.ts#L9-L12) |

**Evidência**

`````ts
postgres-persistence-v1.ts:847-850: `async transaction<T>(operation) { return this.sql.begin(async (transactionSql) => operation(new StudentPortalTransaction(transactionSql))); }`. Para reaproveitar uma transação já aberta, os chamadores montam um sql falso cujo begin só executa o callback: policy-service-v1.ts:609-613 (`new StudentPortalPostgresPersistenceV1({ unsafe: (query, parameters) => tx.unsafe(query, parameters), begin: (operation) => operation(tx) }).transaction(...)`), publication-inheritance-v1.ts:33-37, scoped-publication-service-v2.ts:96-100, self-projection-reader-v1.ts:144-147, read-snapshot-v2.ts:18-21, transaction-v1.ts:27-30, link-closure-v1.ts:87-90, seals-read-v1.ts:113 e closing-preview-v2.ts:29. Já existe `boundSqlV1` em admin/common-v1.ts:9-12 com o mesmo corpo, e ninguém fora do admin o reutiliza.
`````

**Problema**

Há duas camadas de indireção (sql falso e begin fictício) para construir um objeto que só precisa de `tx`. O código fica mais longo, é fácil errar (um begin fictício não abre savepoint), e o padrão se repete. É uma abstração sem ganho (D2) somada a duplicação (D1).

**Correção necessária (passo a passo, linha a linha)**

1) postgres-persistence-v1.ts: exporte `export const portalStoreV1 = (tx: StudentPortalPostgresQueryV1): PortalTransactionV1 => new StudentPortalTransaction(tx);`.
2) Substitua nos chamadores. Exemplo em policy-service-v1.ts:609-613. ANTES: `const store = new StudentPortalPostgresPersistenceV1({ unsafe: ..., begin: (operation) => operation(tx) }); return store.transaction(async (persistence) => { ... });`. DEPOIS: `const persistence = portalStoreV1(tx); ...corpo...`. Faça o mesmo em publication-inheritance-v1.ts:33-37, scoped-publication-service-v2.ts:96-100, self-projection-reader-v1.ts:144-151, auth/read-snapshot-v2.ts:18-22, auth/transaction-v1.ts:27-33, integration/lifecycle/link-closure-v1.ts:87-90, admin/seals-read-v1.ts:110-114 e admin/closing-preview-v2.ts:27-31.
3) Onde for preciso um StudentPortalPostgresSqlV1 ligado a tx (por exemplo PolicyServiceV1(sql)), reutilize boundSqlV1, movido de admin/common-v1.ts para persistence.
Validação: `npm run verify`. Não há mudança de SQL.

**Ganho**

Cerca de 40 linhas a menos e uma forma única e explícita de usar o store dentro de uma transação existente.

**Risco / cuidados da correção**

Baixo. Troca mecânica sem efeito em SQL nem em transações.

---

### ENX-129 · BAIXA · Retrato: integridade verificada duas vezes (SHA-256 e formato) e bytes copiados três vezes

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/photos/read-v1.ts:29-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/read-v1.ts#L29-L52) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/photos/http-v1.ts:61-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/http-v1.ts#L61-L64)<br>[`server/student-photos/storage-v1.ts:133-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L133-L143) |

**Evidência**

`````ts
storage-v1.ts:133-143 já faz `if (bytes.length !== asset.byteSize || (await sha256(bytes)) !== asset.sha256) throw ...; const shape = probePhotoSourceV1(bytes); if (shape.type !== 'image/webp' || shape.width !== asset.width || shape.height !== asset.height) throw ...`. Depois, read-v1.ts:102 chama storedPortraitBytesV1, que repete limites de tamanho, tags RIFF/WEBP, `createHash('sha256').update(value).digest('hex') !== checksum` (linha 48) e copia com `return new Uint8Array(value);` (51). photos/http-v1.ts:62-64 copia de novo: `const bytes = new Uint8Array(result.bytes.byteLength); bytes.set(result.bytes); return reply(200, bytes.buffer, 'image/webp');`.
`````

**Problema**

Validação redundante (D5): cada retrato servido calcula SHA-256 duas vezes e aloca três buffers de até 128 KB, sem nenhuma garantia nova, porque PhotoStorageV1.read é o único leitor de produção e já valida hash, tipo e dimensões.

**Correção necessária (passo a passo, linha a linha)**

1) read-v1.ts: deixe storedPortraitBytesV1 (32-52) só com a checagem barata de tipo e limite (Uint8Array, 20 ≤ len ≤ STUDENT_PHOTO_MAX_BYTES_V1) e devolva `value` sem copiar. Ou remova a função e confie no contrato de PhotoStorageV1.read, documentando no tipo PortraitStorageReaderV1 que o leitor entrega bytes verificados.
2) photos/http-v1.ts:61-64: `return reply(200, result.bytes, 'image/webp');` (Uint8Array é BodyInit).
3) Testes: tests/student-portal/photos/authorized-read-v1.test.ts e http-v1.test.ts. Se algum teste injeta storageRead sem verificação, troque por um stub que já entregue bytes válidos.
Validação: `npm run verify`.

**Ganho**

Um SHA-256 e duas cópias de até 128 KB a menos por retrato, e uma única verificação de integridade.

**Risco / cuidados da correção**

Baixo. A verificação forte continua em PhotoStorageV1.read, que também é usada pelo ADM.

---

### ENX-130 · BAIXA · Fila legada publication_job sem escritor desde o cutover V2, mas cada mudança de política ainda faz UPDATE nela

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/policies/policy-service-v1.ts:474-485`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L474-L485) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/admin/population-v1.ts:96-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L96-L99)<br>[`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84)<br>[`server/student-portal/maintenance/retention-v1.ts:28-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L28-L31)<br>[`server/student-portal/observability/OPERATIONS_V1.md:51-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/OPERATIONS_V1.md#L51-L59)<br>[`server/student-portal/policies/policy-service-v1.ts:600`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L600)<br>[`migrations/student-portal/0008_atomic_publication_v2.sql:221-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L221-L222) |

**Evidência**

`````ts
policy-service-v1.ts:481-484: `// Preserve the last published payload; the new policyVersion invalidates its authorization.` seguido de `await tx.unsafe("UPDATE student_portal.publication_job SET state='failed',lease_until=NULL,updated_at=statement_timestamp() WHERE state IN ('queued','running')");`, executado em toda mutação com changed=true (linha 653). Desde o cutover, activate_scoped_publication_v2 (migration 0008:221-222) marcou todos os jobs queued/running como failed, e o trigger 0009:18-20 bloqueia qualquer INSERT na tabela enquanto publication_control_v2.enabled. Nenhum código liga enabled=false de novo, porque só existe GRANT UPDATE(version) (0008:236) e a 0019 exige enabled. O único INSERT em TS é enqueuePublication, sem chamadores. Snapshot do banco: publication_job com 1119 linhas e del 0, "legacy".
`````

**Problema**

O UPDATE sempre afeta 0 linhas, mas faz seq scan em 1119 linhas (0,7 MB) a cada alteração de política. O mesmo vale para population-v1.ts:97-99. maintenance-health-v1.ts:74-84 calcula 4 agregados (exhausted, backlog, publicationDue, oldestPublicationDueMs) sobre essa tabela congelada em todo health check, e OPERATIONS_V1.md documenta sinais e reações para uma fila que não existe mais. O docstring de mutateInTransaction (linha 600, "Composition can enqueue publication work...") também descreve o pipeline removido.

**Correção necessária (passo a passo, linha a linha)**

1) policy-service-v1.ts:481-484: remova o comentário e o UPDATE em publication_job. advancePolicyEpochV1 fica só com o UPDATE das linhas 'school:2026' e a checagem schoolFieldCountValidV1. Atualize o docstring da linha 600 ("Composition can enqueue publication work...").
2) admin/population-v1.ts:96-99: remova o UPDATE equivalente.
3) observability/maintenance-health-v1.ts:74-84: em issue própria (os campos fazem parte de shared/system-health-v1.ts e do histórico), retire exhausted/backlog/publication_due/oldest_publication_due_ms, ou devolva false/0 constantes até mudar o contrato.
4) observability/OPERATIONS_V1.md:51-52, 57, 59 e 70: remova as linhas de "Job sem lease", "Job esgotado", "Fila de publicação devida" e o item de claim/lease.
5) Depois que não houver mais leitores, e com autorização explícita, uma migration nova pode remover a família `jobs` de retention-v1.ts:28-31 e fazer DROP TABLE student_portal.publication_job, recriando antes activate_scoped_publication_v2 sem referência à tabela (ou removendo essa função, já executada).
Validação: testes de política (tests/student-portal/policies/*) e de saúde (tests/student-portal/**/maintenance*), mais `npm run verify`.

**Ganho**

Uma instrução a menos em cada mutação de política e de população, sinais de monitoramento que deixam de medir uma tabela morta, e caminho aberto para remover uma tabela legada.

**Risco / cuidados da correção**

Baixo para os passos 1, 2 e 4. O passo 3 mexe em contrato de saúde e o 5 em schema, e por isso exigem issue e autorização.

---

### ENX-131 · BAIXA · Código de produção usado só por testes: initializeDefaults/defaults-v1 e SelfProjectionReaderV1.read/readAuthorized

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/policies/policy-service-v1.ts:573-594`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L573-L594) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/policies/defaults-v1.ts:8-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/defaults-v1.ts#L8-L37)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:132-137`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L132-L137)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:152-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L152-L161)<br>[`shared/student-portal-contracts/ports-v1.ts:170-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L170-L172) |

**Evidência**

`````ts
Grep: `initializeDefaults` só é chamado em tests/student-portal/academic/open-school-fixture-v1.ts, tests/student-portal/admin/read-fixture-v2.ts e tests/student-portal/admin/shift-policies-v1.test.ts. `initialPolicyDefaultsV1` (defaults-v1.ts:8-37) só é importado em produção por esse método e em cerca de 20 testes. Em self-projection-reader-v1.ts, `readAuthorized` (152-161) não tem nenhum chamador, e `read` (132-137) só aparece em testes (production-concurrency-v3.postgres.ts:203, import-auto-update.postgres.ts:101, atomic-publication-v2.postgres.ts:170). A interface PublishedProjectionPortV1 (ports-v1.ts:170-172) só é implementada por essa classe. Em produção as linhas da escola já existem (snapshot: setting com 14 linhas), e nenhum script ou comando chama o bootstrap.
`````

**Problema**

A superfície de produção guarda fixtures de teste. initializeDefaults ainda repete uma lista de campos a pular (583-589) que precisa acompanhar cada nova opção de política, e readAuthorized compara revisões sem nenhum consumidor. Isso aumenta o custo de cada mudança de contrato (C2/C1).

**Correção necessária (passo a passo, linha a linha)**

1) Mova initializeDefaults (policy-service-v1.ts:573-594) e defaults-v1.ts para um helper de teste, por exemplo tests/student-portal/policies/policy-defaults-fixture.ts. O helper grava as linhas 'school:2026' com o mesmo INSERT de writeField (policy-service-v1.ts:125-141) e version 1. Atualize os imports dos cerca de 20 testes listados pelo Grep de `initialPolicyDefaultsV1`.
2) self-projection-reader-v1.ts: remova readAuthorized (152-161) e o import de revisionsV1/RevisionsV1. Remova `implements PublishedProjectionPortV1` e a interface em ports-v1.ts:170-172 (mudança de contrato, registrar em issue). Mova `read` (132-137) para um helper de teste: `readPortalSnapshotV2(sql, (tx) => reader.readInTransaction(tx, id, requestId, true))`.
Validação: `npm run verify`.

**Ganho**

Menos código de produção para manter a cada nova opção de política, e uma porta sem consumidor a menos.

**Risco / cuidados da correção**

Baixo. Só reorganiza testes, sem mudar comportamento de produção.

---

### ENX-132 · BAIXA · Fluxo de decisão de publicação duplicado entre inheritPublicationV1 e ScopedPublicationServiceV2.command, e recibo de idempotência repetido em 11 arquivos

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/publication/publication-inheritance-v1.ts:27-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-inheritance-v1.ts#L27-L89) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/publication/scoped-publication-service-v2.ts:89-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-publication-service-v2.ts#L89-L157)<br>[`server/student-portal/policies/policy-service-v1.ts:359-379`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L359-L379)<br>[`server/student-portal/policies/policy-service-v1.ts:499-526`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L499-L526)<br>[`server/student-portal/auth/session-service-v1.ts:135-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L135-L147)<br>[`server/student-portal/admin/school-calendar-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-calendar-v1.ts#L59) |

**Evidência**

`````ts
Blocos idênticos: lock do controle (inheritance 28-32 e scoped-publication-service-v2 91-95: `SELECT enabled,version::text FROM student_portal.publication_control_v2 WHERE academic_year=2026 FOR UPDATE` + `throw new Error('student-portal-scoped-publication-unavailable')`); adaptador bound (33-37 / 96-100); replay de recibo (38-49 / 101-113: readIdempotency, checagem de expiresAt, conflito de digest, `DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2`); CAS de versão (50-52 / 114-116); `UPDATE student_portal.publication_control_v2 SET version=$1` (62-65 / 130-133); appendAudit + saveIdempotency com `86_400_000` (66-87 / 134-155). O mesmo DELETE de recibo aparece em 11 arquivos (Grep: batches-v1.ts:181,249, population-v1.ts:77, school-bells-v1.ts:60, account-closure-v1.ts:101, school-calendar-v1.ts:59, session-service-v1.ts:146, qr-service-v1.ts:161, policy-service-v1.ts:371 e os dois deste lote).
`````

**Problema**

A disciplina de concorrência e idempotência das decisões de publicação está copiada. Uma correção (por exemplo, no prazo do recibo ou na ordem de checagens) precisa ser aplicada em vários lugares, com risco de divergência numa área sensível (decisões duplicadas, conflitos de versão).

**Correção necessária (passo a passo, linha a linha)**

1) Em scoped-publication-service-v2.ts, extraia `async function withPublicationDecisionV2(sql, input: { actor: string; scope: ScopeV1; idempotencyKey: string; receiptActor: string; digest: string; expectedVersion: number; kind: 'published'|'unpublished'|'settings-changed' }, apply: (tx, store, now: Date, version: number) => Promise<void>)`. Ela executa as linhas 91-116 (lock, receipt, CAS), chama `apply`, faz o UPDATE do controle (130-133), appendAudit e saveIdempotency (134-155) e devolve `{ operationId, version }`.
2) ScopedPublicationServiceV2.command passa como `apply` o scopedSummaryV2 + checkPublicationDecisionV2 + INSERT de release (117-129). inheritPublicationV1 passa o UPDATE de inherit_version (53-60). publication-inheritance-v1.ts fica com cerca de 20 linhas.
3) Para os demais 9 locais, mova receiptReplayV1 (policy-service-v1.ts:359-379, já parametrizável pelo erro de conflito) para persistence/postgres-persistence-v1.ts como `replayReceiptV1(tx, store, key, actor, digest, now, conflictMessage)`, mais `saveReceiptV1(store, {...}, now)` com o TTL de 24 h numa constante única, e substitua as cópias.
Validação: tests/student-portal/admin/customizations-827*.ts, atomic-publication-v2.postgres.ts, production-concurrency-v3.postgres.ts e `npm run verify`.

**Ganho**

Cerca de 45 linhas a menos nos dois serviços de publicação e um ponto único para recibo, CAS e auditoria das decisões. A parte de recibos remove mais cerca de 60 linhas repetidas no restante do Portal.

**Risco / cuidados da correção**

Médio-baixo. É refatoração sem mudar SQL nem a ordem das operações, e os testes de concorrência existentes cobrem o comportamento.

---

### ENX-133 · BAIXA · PublicationServiceV1 (leitura legada de publicação V1) inalcançável em produção, junto com os helpers de state-v1 que só ele usa

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/publication/publication-service-v1.ts:13-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-service-v1.ts#L13-L69) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/admin/api-v1.ts:215-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L215-L219)<br>[`server/student-portal/composition/admin-v1.ts:68-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-v1.ts#L68-L69)<br>[`server/student-portal/publication/state-v1.ts:16-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/state-v1.ts#L16-L57)<br>[`wrangler.student-portal.jsonc:48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L48) |

**Evidência**

`````ts
O próprio arquivo diz na linha 13: "Read-only legacy publication states. Publishing is owned by ScopedPublicationServiceV2." O único chamador é admin/api-v1.ts:215-219 (`case 'publication': ... new PublicationServiceV1(sql).read(...)`), alcançado apenas quando `this.options.scopedPublication` é falso (api-v1.ts:161-165 usa ScopedPublicationServiceV2 nos outros casos). Em composition/admin-v1.ts:68-69 está `const capable = env.PORTAL_PUBLICATION_MODE === 'scoped-v2'; const scopedPublication = capable && (await scopedPublicationEnabledV2(sql));`. Produção define PORTAL_PUBLICATION_MODE "scoped-v2" (wrangler.student-portal.jsonc:48), e enabled não pode voltar a false: só há GRANT UPDATE(version) (migration 0008:236), e a 0019 exige enabled. Os comandos de publicação já falham sem scopedPublication (api-v1.ts:368-371). publicationAccountsV1, publicationScopeVersionV1 e currentRevisionV1 (state-v1.ts:16-57) só têm este chamador em produção.
`````

**Problema**

São cerca de 110 linhas de um segundo modelo de estado de publicação (tabela legada student_portal.publication) que só aparece em ambiente local sem PORTAL_PUBLICATION_MODE. Nesse ambiente o ADM vê um estado que não consegue publicar. É uma versão V1 convivendo com a V2 (C4) e duplica regras de elegibilidade (`bool_and(status IS NULL OR status IN (1,2,7))`) que também estão em scoped-source-v2.ts:31-38.

**Correção necessária (passo a passo, linha a linha)**

1) Apague server/student-portal/publication/publication-service-v1.ts.
2) admin/api-v1.ts:33 e 215-219: remova o import e o `case 'publication'` do switch V1. Na linha 161, trate 'publication' sempre via ScopedPublicationServiceV2 ou devolva `this.failure(context.requestId, 'unavailable')` quando `!this.options.scopedPublication`, coerente com os comandos (linhas 368-371).
3) publication/state-v1.ts: remova currentRevisionV1 (16-22), publicationScopeVersionV1 (23-32) e publicationAccountsV1 (33-57). Mantenha scopeParametersV1 (usado em session-service-v1.ts:22), PERIODS_V1, publicationDigestV1 e dataVectorV1. currentRevisionV1 é importado por tests/student-portal/admin/import-auto-update.postgres.ts e atomic-publication-v2.postgres.ts: mova-o para um helper de teste.
4) Os testes tests/student-portal/admin/publication-reliability.postgres.ts:106-131 e tests/student-portal/frontend-integration/composition.postgres.ts:215 exercitam a leitura legada: ajuste o fixture para scopedPublication=true ou espere 'unavailable'.
Validação: `npm run verify` e os testes postgres do admin.

**Ganho**

Um único modelo de estado de publicação no ADM, cerca de 110 linhas a menos e o fim da leitura da tabela legada fora do piso histórico.

**Risco / cuidados da correção**

Baixo em produção, que não usa o caminho. Em ambiente local sem PORTAL_PUBLICATION_MODE a aba de publicação passa a responder 'unavailable', como já acontece com os comandos.

---

### ENX-134 · BAIXA · Compatibilidade com schemas antigos via to_jsonb(row) para colunas que já existem (inherit_version, assessment_names) e comentário/fallback obsoletos em readStudentKeyV2

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/publication/release-selection-v1.ts:13-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/release-selection-v1.ts#L13-L23) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/publication/self-projection-reader-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L61)<br>[`server/student-portal/academic/academic-reader-v1.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L53)<br>[`server/student-portal/admin/seal-source-batch-v1.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seal-source-batch-v1.ts#L58)<br>[`server/student-portal/publication/scoped-source-v2.ts:280-288`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-source-v2.ts#L280-L288)<br>[`server/student-portal/admin/customizations-read-v1.ts:140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/customizations-read-v1.ts#L140) |

**Evidência**

`````ts
release-selection-v1.ts:13: `AND release.version>COALESCE((to_jsonb(release)->>'inherit_version')::bigint,0)` e linha 23: `AND COALESCE((to_jsonb(inherited)->>'inherit_version')::bigint,0)>0`. A coluna existe desde a migration 0013:6 (`ADD COLUMN inherit_version bigint NOT NULL DEFAULT 0`) e já é usada direto em publication-inheritance-v1.ts:55-57 (`SET inherit_version=version ... AND inherit_version<version`) e em customizations-read-v1.ts:140 (`r.inherit_version`). self-projection-reader-v1.ts:61 usa `COALESCE(to_jsonb(y)->'assessment_names','{}'::jsonb)`, embora a view academic_year_policy_v1 exponha assessment_names desde a 0012:7-10 (coluna jsonb NOT NULL, gradebook-simplified 0009:20). scoped-source-v2.ts:281 diz "to_jsonb keeps older disposable schemas (before 0018) readable", mas a consulta (283) não usa mais to_jsonb, e o fallback `account:${accountId}` (287) só ocorre se a conta não existir, porque student_uid é NOT NULL desde a 0018:46-52.
`````

**Problema**

São ramos de compatibilidade com formatos que não existem mais (C3). O to_jsonb serializa a linha inteira de publication_release_v2 em cada avaliação do LATERAL de SCOPED_SELECTION_V2, que roda por aluno×período em Self e nos resumos da escola, além de esconder do planejador uma comparação simples entre colunas. O código também fica inconsistente: o mesmo campo é lido de duas formas.

**Correção necessária (passo a passo, linha a linha)**

1) release-selection-v1.ts:13: ANTES `AND release.version>COALESCE((to_jsonb(release)->>'inherit_version')::bigint,0)`, DEPOIS `AND release.version>release.inherit_version`. Linha 23: ANTES `AND COALESCE((to_jsonb(inherited)->>'inherit_version')::bigint,0)>0`, DEPOIS `AND inherited.inherit_version>0`.
2) self-projection-reader-v1.ts:61: `y.assessment_names AS assessment_names`. Faça o mesmo em academic/academic-reader-v1.ts:53 e admin/seal-source-batch-v1.ts:58.
3) scoped-source-v2.ts:281: apague o comentário obsoleto.
Validação: tests/student-portal/admin/customizations-827.postgres.ts, atomic-publication-v2.postgres.ts, scoped-summary-partial-period-a7-a11.test.ts e published-labels-v1.test.ts. Os testes postgres aplicam todas as migrations, então as colunas existem.

**Ganho**

SQL mais simples e direto no caminho quente de seleção de publicação, e menos código de compatibilidade para manter.

**Risco / cuidados da correção**

Baixo. As colunas são NOT NULL com DEFAULT nas migrations aplicadas e já são referenciadas diretamente por outros módulos.

---

### ENX-135 · BAIXA · withPortalPersistenceV1 é export de produção usado somente por migrations.postgres.ts

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/runtime/database-v1.ts:106-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/database-v1.ts#L106-L114) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/runtime/migrations.postgres.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L44)<br>[`tests/student-portal/runtime/migrations.postgres.ts:564`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L564)<br>[`tests/student-portal/runtime/migrations.postgres.ts:579`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L579)<br>[`tests/student-portal/runtime/migrations.postgres.ts:593`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L593) |

**Evidência**

`````ts
database-v1.ts:106-114:
/** Existing persistence port delegates to the same connection/role/timeout lifecycle. */
export function withPortalPersistenceV1<T>(binding, operation) {
  return withPortalSqlV1(binding, (sql) => operation(createStudentPortalPostgresPersistenceV1(sql)));
}
`grep -rn withPortalPersistenceV1` → apenas a definição e tests/student-portal/runtime/migrations.postgres.ts:44, 564, 579, 593 (também listado em deadcode-unused.txt como 'Exports usados SOMENTE por testes').
`````

**Problema**

Código de produção mantido apenas para três testes (C2). O runtime real usa withPortalSqlV1 diretamente; o wrapper aumenta a superfície pública sem consumidor.

**Correção necessária (passo a passo, linha a linha)**

1) Em server/student-portal/runtime/database-v1.ts remover as linhas 106-114 e, se ficar sem uso, o import `createStudentPortalPostgresPersistenceV1` (linhas 4-7: manter `type StudentPortalPostgresSqlV1`).
2) Em tests/student-portal/runtime/migrations.postgres.ts trocar o import da linha 44 por `import { withPortalSqlV1 } from '../../../server/student-portal/runtime/database-v1';` (createStudentPortalPostgresPersistenceV1 já é importado na linha 46).
3) ANTES (:564): `withPortalPersistenceV1({ connectionString }, (port) => port.transaction((tx) => tx.findAccount(ACCOUNT)))` → DEPOIS: `withPortalSqlV1({ connectionString }, (sql) => createStudentPortalPostgresPersistenceV1(sql).transaction((tx) => tx.findAccount(ACCOUNT)))`; idem em :579 (callback sem uso de port) e :593 (`tx.lockAccounts([ACCOUNT])`).
4) Validar: `npm run typecheck`, `npx vitest run tests/student-portal/runtime/database-v1.test.ts` e o gate PostgreSQL.

**Ganho**

Remove export de produção sem consumidor e mantém a cobertura do ciclo de conexão.

**Risco / cuidados da correção**

Muito baixo: comportamento idêntico (o wrapper só compunha as duas funções).

---

### ENX-136 · BAIXA · Checagens de origem, host e encaminhamento duplicadas entre portalRequestOriginAllowedV1 e portalDocumentNavigationAllowedV1

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/runtime/http-v1.ts:75-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L75-L132) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/runtime/http-v1.ts:117-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L117-L131) |

**Evidência**

`````ts
As linhas 81 e 83-85 (`if (environment === 'production' && origin !== 'https://aluno.escolaieda.com') return false; ... if (environment !== 'local' && environment !== 'production') return false; if (environment === 'local' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return false;`) repetem as linhas 119-122. As linhas 94-99 (host, x-forwarded-host, x-original-url e origin) repetem as 124-129. A linha 82, `if (environment === 'preview') return false;`, é redundante, porque a 83 já recusa qualquer ambiente diferente de local ou production.
`````

**Problema**

Regras de segurança críticas (anti host-header e anti encaminhamento) estão copiadas em duas funções. Uma futura correção numa delas (por exemplo, um novo cabeçalho de encaminhamento) pode não chegar à outra, abrindo um caminho de bypass só na navegação de documento ou só nas APIs.

**Correção necessária (passo a passo, linha a linha)**

Em runtime/http-v1.ts, crie `function portalBaseRequestAllowedV1(request: Request, url: URL, environment: string, origin: string): boolean` com as linhas 81, 83-85, `url.origin !== origin || url.username || url.password` e as linhas 94-99. Depois:
- portalRequestOriginAllowedV1 = `portalBaseRequestAllowedV1(...) && securityQueryAllowedV1(url) && !url.hash && (site === null || site === 'same-origin' || site === 'none')`;
- portalDocumentNavigationAllowedV1 = checagem de path (118) + `portalBaseRequestAllowedV1(...)` + sec-fetch-dest (130-131).
Remova a linha 82. Validação: tests/student-portal/security/document-navigation-v1.test.ts, os testes de origem do Portal e `npm run verify`.

**Ganho**

Uma única implementação das regras de origem, cerca de 15 linhas a menos e menor risco de divergência entre API e navegação.

**Risco / cuidados da correção**

Baixo, desde que a ordem das checagens e os retornos false sejam preservados. Os testes de segurança existentes cobrem os dois caminhos.

---

### ENX-137 · BAIXA · Contrato de diagnóstico do navegador exige area/release/correlationId que o único receptor ignora; áreas 'gradebook' e 'platform' não têm emissor

| Campo | Valor |
|---|---|
| Local | [`shared/frontend-diagnostic-v1.ts:4-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/frontend-diagnostic-v1.ts#L4-L50) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`server/student-portal/composition/observed-self-v1.ts:69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/observed-self-v1.ts#L69)<br>[`src/student-portal/diagnostics-v1.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostics-v1.ts#L28) |

**Evidência**

`````ts
4: const FRONTEND_DIAGNOSTIC_AREAS_V1 = ['gradebook', 'student-portal', 'platform'] as const;
15:  /** Published application version/SHA label only. No URL or route. */
16:  readonly release: string;
17:  /** Opaque UUID only. ... */
18:  readonly correlationId: string;

Receptor único: server/student-portal/composition/observed-self-v1.ts:69 e 76-77
  if (!inspectFrontendDiagnosticSubmissionV1(input) || input.area !== 'student-portal') return reply(400);
  // Ignore correlation/release after validation. Only a fixed enum crosses the accumulator boundary.
Emissor único: src/student-portal/diagnostics-v1.ts:28-34 → area: 'student-portal', release: 'portal-signals-v1' (constante), correlationId: crypto.randomUUID().
`````

**Problema**

O contrato valida três campos e duas áreas sem nenhum efeito. O emissor sempre manda a mesma área e o mesmo 'release' constante; o receptor rejeita qualquer área diferente de 'student-portal' e descarta release e correlationId. O resultado são regex de UUID e de release, `exactObject` e enum de áreas mantidos só como cerimônia, e um contrato que sugere telemetria do ADM ('gradebook'/'platform') inexistente.

**Correção necessária (passo a passo, linha a linha)**

1) shared/frontend-diagnostic-v1.ts. ANTES (linhas 4, 11-19, 21-23, 42-48): versão, área, categoria, release, correlationId. DEPOIS:
  const EXACT_KEYS_V1 = ['version', 'category'] as const;
  interface FrontendDiagnosticSubmissionV1 { readonly version: 1; readonly category: FrontendDiagnosticCategoryV1 }
  export function inspectFrontendDiagnosticSubmissionV1(value: unknown): value is FrontendDiagnosticSubmissionV1 {
    return exactObject(value) && value.version === 1 && member(value.category, FRONTEND_DIAGNOSTIC_CATEGORIES_V1);
  }
Remova `FRONTEND_DIAGNOSTIC_AREAS_V1`, `RELEASE_V1` e `UUID_V1`.
2) server/student-portal/composition/observed-self-v1.ts:69: remova `|| input.area !== 'student-portal'`.
3) src/student-portal/diagnostics-v1.ts:28-34: envie `body: JSON.stringify({ version: 1, category })`.
4) Durante a troca, um Portal antigo em cache pode enviar o formato anterior e receber 400. Como é telemetria descartável, isso é aceitável. Se preferir, aceite os dois formatos por um deploy.
5) Testes: atualize tests/observability/frontend-diagnostic-v1.test.ts. Validar com `npx vitest run tests/observability/frontend-diagnostic-v1.test.ts`.

**Ganho**

Menos código e validação sem efeito. O contrato passa a dizer o que realmente é coletado, o que é útil para a revisão de privacidade.

**Risco / cuidados da correção**

Baixo. É telemetria agregada; uma janela de rejeição de formatos antigos não afeta o Portal.

---

### ENX-138 · BAIXA · Modelo de entidades e resumo de lote V1 (pré-#613) calculados em produção mas lidos só por testes

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-contract-v1.ts:29-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-contract-v1.ts#L29-L167) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`shared/gradebook-contracts/entities/index.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/entities/index.ts#L23)<br>[`src/features/gradebook/import/import-batch.ts:253`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L253)<br>[`src/features/gradebook/import/use-import-batch.ts:1326`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L1326)<br>[`tests/gradebook/entity-contracts/entities.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/entity-contracts/entities.test.ts#L1)<br>[`docs/gradebook/CONTRACT_VERSION_MAP.md:48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACT_VERSION_MAP.md#L48) |

**Evidência**

`````ts
31: export type AuditEntityReferenceV1 =
32:   | { readonly kind: 'academic-year'; readonly id: AcademicYearId }  ... (13 variantes)
111:   readonly entity?: AuditEntityReferenceV1;
112:   readonly sourceEvidence?: SourceCellEvidenceV1;
123: export interface ImportBatchSummaryV1 { ... }
159: export type ImportBatchResultV1 = ...

Produção: entity/sourceEvidence nunca preenchidos (grep vazio). src/features/gradebook/import/import-batch.ts:253-297 (createBatchResult) calcula status e summary, mas o único leitor é use-import-batch.ts:1326 (`result.batch?.files...forEach((file, index) => sourcePositions.current.set(file.id, index))`). approvedFileCount, blockingErrorCount etc. só aparecem em tests/gradebook/import-manifest/import-manifest.test.ts:187-194 e import-audit-contract-v1.test.ts.
shared/gradebook-contracts/entities/index.ts:35-113 (AcademicYearV1, TeacherV1, ClassGroupV1, SubjectV1, TeachingAssignmentV1, StudentV1, EnrollmentV1, StudentStatusEventV1 e tipos de status) só são importados por tests/gradebook/entity-contracts/entities.test.ts.
`````

**Problema**

O contrato de lote/manifesto V1 e o modelo de entidades descrevem o domínio anterior à reconstrução relacional (#613). Em produção só são usados SourceFileManifestV1, SourceFileDescriptorV1, ImportFileDiagnosticV1 (o `code`, lido em teacher-workbook-preparation-v1.ts:79), ImportBatchFileResultV1 (o `id`) e as marcas de ID. Mesmo assim, a cada lote o navegador calcula status e resumo que ninguém lê, e o repositório mantém 13 tipos de referência de entidade, 8 interfaces de domínio e um teste de 187 linhas só para tipos sem consumidor. Isso contradiz CONTRACT_VERSION_MAP.md:48, que afirma serem 'os únicos tipos ainda usados'.

**Correção necessária (passo a passo, linha a linha)**

Abrir issue [BN][CONTRATO].
1) shared/gradebook-contracts/entities/index.ts: mantenha só `EntityIdV1` e os aliases de ID usados (linhas 1-21). Remova as linhas 23-113 (tipos de status e interfaces). Apague tests/gradebook/entity-contracts/entities.test.ts.
2) shared/gradebook-contracts/imports/import-contract-v1.ts: remova `AuditEntityReferenceV1` (31-44) e os campos `entity?`/`sourceEvidence?` (111-112), o que elimina o import de `SourceCellEvidenceV1`. Remova também `ImportBatchSummaryV1`, `ImportBatchApprovedSummaryV1`, `ImportBatchResultBaseV1`, `ImportBatchResultV1` e `IMPORT_BATCH_STATUSES_V1` (82-91, 123-167). Os aliases de ID não usados em entities saem junto.
3) src/features/gradebook/import/import-batch.ts:85-90: troque `batch: ImportBatchResultV1;` por `fileIds: readonly ImportFileId[];`. Apague `createBatchResult` (253-297) e, na linha 487, retorne `fileIds: fileResults.map((file) => file.id)`. Se `fileResults` não tiver outro uso, troque o acúmulo por um array de ids.
4) src/features/gradebook/import/use-import-batch.ts:1326. ANTES: `result.batch?.files.slice(0, 50).forEach((file, index) => sourcePositions.current.set(file.id, index));` DEPOIS: `result.fileIds.slice(0, 50).forEach((id, index) => sourcePositions.current.set(id, index));`.
5) Testes: ajuste tests/gradebook/import-manifest/import-manifest.test.ts:187-194 para verificar `fileIds`. Reduza tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts ao que restar.
6) Docs: docs/gradebook/CONTRACT_VERSION_MAP.md:48 e SOURCE_CONTRACT.md:329.
7) Validar: `npx vitest run tests/gradebook/import-manifest` e `npm run verify`.

**Ganho**

Remove cerca de 200 linhas de contrato e teste sem consumidor e um cálculo por lote no navegador. O contrato passa a refletir o modelo relacional vigente.

**Risco / cuidados da correção**

Baixo a médio. Toca contrato compartilhado (issue própria) e o hook de importação, mas só no ponto que lê `files[].id`.

---

### ENX-139 · BAIXA · OneDrive: ação 'set-folder', status.folders e campos opcionais "de registros antigos" sobrevivem à migração para sources

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:20-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L20-L180) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:436`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L436)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:833`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L833)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:868`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L868)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1034`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1034)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:1063`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L1063)<br>[`src/adm-preview/onedrive-sync-preview-v1.ts:189`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/onedrive-sync-preview-v1.ts#L189) |

**Evidência**

`````ts
Contrato: linhas 20-27 (`action: z.literal('set-folder')`), 88-89 (`lastAppliedAt: z.number().nullable().optional()` "absent in older records"), 149-157 (`folders: z.array(...)`), 158-170 (`sources ... .optional()` "absent before sources existed"), 173-175 (`codeVersion`/`parallelCeiling` opcionais) e 179-180 (`links ... .optional()`).
O Worker sempre envia todos esses campos: sync-coordinator-v1.ts:868-879 (`folders: sources.filter(...)`, `sources`, `codeVersion`, `parallelCeiling`), :896 (`lastAppliedAt: file.lastAppliedAt ?? null`) e :898 (`links: this.linksStatus()`), com `recalc` em :911.
A ação legada é tratada em sync-coordinator-v1.ts:436-447 ("The older panel chose one folder per year; it is now one more source.").
A tela atual não envia 'set-folder' (as ações estão em onedrive-sync-page-v1.tsx:320-1105). Ela só mantém o fallback em onedrive-sync-page-v1.tsx:1063-1072: `status.sources ?? status.folders.map((item) => ({...}))`.
`````

**Problema**

A compatibilidade de transição continua no contrato, no Worker, na tela e no preview: uma ação que nenhum cliente envia, uma lista `folders` que duplica `sources` em toda resposta de status, um fallback impossível na tela e campos opcionais que o servidor sempre preenche. Isso aumenta o código e a superfície da Durable Object sem uso.

**Correção necessária (passo a passo, linha a linha)**

1) Contrato: remover o ramo 'set-folder' (linhas 20-27) e `folders` (149-157). Tornar obrigatórios `sources` (remover `.optional()` na linha 170), `codeVersion` (173), `parallelCeiling` (175), `links` (180), `recalc` (129) e `lastAppliedAt` (89, só `.nullable()`).
2) Worker: sync-coordinator-v1.ts, remover `case 'set-folder'` (436-447) e `folders:` do status (868-875). Depois de confirmar que o status de produção já traz `sources` (a migração em `sources()` grava a meta na primeira chamada), remover a migração de 833-858 e `activeFolder()` (1034-1040), deixando `sources()` como `return this.meta('sources', {})`.
3) Tela: onedrive-sync-page-v1.tsx:1063-1072 → `const sources: SourceV1[] = status.sources;`. As linhas 71 e 86 (rótulos de eventos 'set-folder') podem sair, pois o histórico mostra só os 50 eventos mais recentes.
4) Preview: src/adm-preview/onedrive-sync-preview-v1.ts:37, 129 e 189-198, trocar 'set-folder' por 'add-source' e remover `folders`.
5) Ordem de publicação: Pages e Worker publicam separadamente. Primeiro publicar o contrato com `folders` opcional e a tela sem fallback; depois o Worker sem `folders`.
Validação: `npm run verify` e, no Centro, abrir Leitura automática, adicionar e remover uma fonte.

**Ganho**

Remove o ramo legado, a migração já concluída e a duplicação folders/sources em cada status, e simplifica tela e contrato.

**Risco / cuidados da correção**

Baixo, desde que a ordem de publicação Pages → Worker seja respeitada para o parse da rota (onedrive-sync-routes-v1.ts:77) não recusar a resposta.

---

### ENX-140 · BAIXA · Analytics V6: opções 'includeLearning'/'includeStudentDimensions' sempre ligadas pelo único cliente, 'summary.partial' fixo em 0 e 'includeRawSum' sempre true

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/performance/performance-analytics-v6.ts:42-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L42-L305) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L268)<br>[`src/features/gradebook/performance/use-performance-analytics-v6.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-performance-analytics-v6.ts#L36)<br>[`shared/gradebook-contracts/performance/performance-learning-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-learning-v1.ts#L59)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L77)<br>[`src/features/gradebook/performance/relational-performance-client-v2.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L17) |

**Evidência**

`````ts
Contrato: linha 47 `partial: count,` e linha 73 (`value.complete + value.partial + value.missing + value.unavailable !== value.readings`); linhas 95-102 ("Opt-in preserves the strict response accepted by already-open older browser clients", `includeLearning: z.literal(true).optional()`, `includeStudentDimensions: z.literal(true).optional()`); linha 194 `learning: performanceLearningSchemaV1.optional()`; linhas 302-304 (matching condicional).
O servidor fixa o campo: server/.../performance-analytics-v6.ts:268-272 `complete: results.length, // BN-DEC-042 ... partial: 0,`.
O único cliente sempre liga as duas opções: use-performance-analytics-v6.ts:36-37 `includeLearning: true, includeStudentDimensions: true,`. A tela não lê `summary.partial` (Grep: só `teacher.students[].partial` e `StudentItem.partial`).
performance-learning-v1.ts:18-20 e 59 (`dimensions: studentDimensions.optional()`) e 110-117 tratam o caso sem dimensões. No V2, relational-performance-v2.ts:77 `includeRawSum: z.literal(true).optional()`, mas relational-performance-client-v2.ts:17 sempre envia `includeRawSum: true`.
`````

**Problema**

Flags e campos de transição para abas abertas antes de deploys antigos viraram permanentes. O contrato mantém ramos que nunca ocorrem (learning ausente, dimensões ausentes, resposta sem rawMilli) e um contador que é sempre 0 só para fechar uma soma de validação. Isso dificulta entender o contrato e mantém código condicional no servidor (performance-analytics-v6.ts:548-594).

**Correção necessária (passo a passo, linha a linha)**

Abrir issue [BN][CONTRATO]. Depois:
1) analytics-v6.ts: remover `partial` (linha 47) e da soma (linha 73). Tornar `learning` obrigatório (linha 194). Retirar `includeLearning`/`includeStudentDimensions` do request (linhas 95-102) e as condições das linhas 302-304. Para não quebrar abas já abertas por um ciclo, pode-se manter os campos aceitos e ignorados até a publicação seguinte.
2) learning-v1.ts: `dimensions: studentDimensions` obrigatório (linha 59), removendo `extended`/`dimensionsInvalid` condicionais (110-117).
3) Servidor: performance-analytics-v6.ts, remover `partial: 0` (272), os parâmetros `includeLearning`/`includeStudentDimensions` (389-390, 548-551, 564, 581, 593-594) e o parâmetro equivalente em performance-learning-v1.ts:229 e 260.
4) Cliente: use-performance-analytics-v6.ts:36-37 remove as flags. relational-performance-client-v2.ts:16-17 envia o request direto; em relational-performance-v2.ts:77, rawMilli passa a vir sempre no cell-detail (ajustar o servidor onde lê `includeRawSum`).
5) Testes que montam respostas sem learning, sem dimensions ou com partial (Grep `partial: 0`, `includeLearning` em tests/gradebook/performance).
Validação: `npm run verify` e abrir o Analytics de uma turma.

**Ganho**

Contrato e servidor sem ramos mortos e um campo a menos em cada resumo (há um resumo por aluno, componente e professor em cada resposta).

**Risco / cuidados da correção**

Baixo. Abas abertas antes do deploy recebem 'invalid-request' até recarregar, salvo se os campos forem mantidos aceitos e ignorados por um ciclo.

---

### ENX-141 · BAIXA · Ranking do painel V5 implementado duas vezes: no construtor do servidor e de novo na validação do contrato

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/performance/performance-dashboard-v5.ts:168-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-dashboard-v5.ts#L168-L204) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-dashboard-v5.ts:46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-dashboard-v5.ts#L46) |

**Evidência**

`````ts
Contrato (linhas 168-190): `analysis.matrix.rows.filter((row) => row.student.indicatorEligible && row.cells.length > 0 && row.cells.every((cell) => cell.valueMilli !== null)).map((row) => ({ studentId: row.student.id, total: row.cells.reduce((total, cell) => total + BigInt(cell.valueMilli!), 0n), partial: row.cells.some((cell) => cell.state === 'partial'), number: row.student.number })).sort(...)`, seguido de `rankingCutV5(expectedRanking, (entry) => entry.total)`.
Servidor (server/.../performance-dashboard-v5.ts:46-75): o mesmo filtro, a mesma soma BigInt com o mesmo teste de estouro, o mesmo critério de desempate (`right.totalMilli - left.totalMilli || left.number - right.number || left.studentId - right.studentId`) e o mesmo `rankingCutV5(...)`.
`````

**Problema**

A regra de classificação (quem entra, soma, desempate, corte no décimo lugar com empates) existe em duas cópias. Se uma delas mudar (por exemplo, o desempate), toda resposta do painel falha na validação e a tela mostra 'unavailable' para todas as turmas, sem indicar a causa.

**Correção necessária (passo a passo, linha a linha)**

1) Em performance-dashboard-v5.ts, exportar uma função única:
`export function dashboardRankingV5(rows: readonly PerformanceRowV2[]) { const sorted = rows.filter(...).map(...).sort(...); if (sorted.some((e) => e.total > BigInt(Number.MAX_SAFE_INTEGER))) return null; return rankingCutV5(sorted, (e) => e.total).map(({ studentId, total, partial }) => ({ studentId, totalMilli: Number(total), partial })); }`
2) checkDashboardV5 (linhas 168-204): antes, todo o bloco de recomputação; depois `const expected = dashboardRankingV5(analysis.matrix.rows); if (expected === null || expected.length !== value.overview.ranking.length || expected.some((e, i) => { const a = value.overview.ranking[i]!; return a.studentId !== e.studentId || a.totalMilli !== e.totalMilli || a.partial !== e.partial; })) fail('inconsistent overview ranking');`.
3) Servidor, performance-dashboard-v5.ts:46-75: `const ranking = dashboardRankingV5(analysis.matrix.rows); if (ranking === null) throw new Error('performance-ranking-overflow');`.
4) Testes de desempenho existentes (tests/gradebook/performance/*dashboard*) devem continuar verdes sem alteração.
Validação: `npm run verify`.

**Ganho**

Uma só implementação do ranking, cerca de 30 linhas a menos e nenhum risco de as duas cópias divergirem e derrubarem o painel.

**Risco / cuidados da correção**

Baixo: o comportamento é idêntico e os testes existentes cobrem o resultado.

---

### ENX-142 · BAIXA · Transportes HTTP V3 (analysis), V4 (term-comparison) e a operação V2 'matrix' não têm cliente: o painel usa só V5/V6

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/performance/performance-term-comparison-v4.ts:194-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-term-comparison-v4.ts#L194-L232) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`server/gradebook/http/performance-routes-v1.ts:154`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154)<br>[`server/gradebook/http/performance-routes-v1.ts:186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L186)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L260)<br>[`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L210)<br>[`shared/gradebook-contracts/performance/performance-analysis-v3.ts:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analysis-v3.ts#L199)<br>[`shared/gradebook-contracts/performance/performance-analysis-v3.ts:208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analysis-v3.ts#L208)<br>[`shared/gradebook-contracts/performance/performance-analysis-v3.ts:219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analysis-v3.ts#L219)<br>[`docs/gradebook/CONTRACT_VERSION_MAP.md:78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACT_VERSION_MAP.md#L78) |

**Evidência**

`````ts
Os únicos `fetch('/api/gradebook/performance')` do projeto estão em relational-performance-client-v2.ts:19 (operações classes/student-detail/cell-detail; use-relational-performance-v2.ts:115, 195, 296-297), performance-dashboard-client-v5.ts:17 e performance-analytics-client-v6.ts:17. Grep por `operation: 'analysis'`, `'term-comparison'` e `transportVersion: 3|4` em src/, workers/ e functions/ não encontra nada.
Mesmo assim, server/gradebook/http/performance-routes-v1.ts:154-177 ainda despacha `handlePerformanceTermComparisonV4` e `handlePerformanceAnalysisV3`.
Nos contratos, só esse caminho isolado usa: term-comparison-v4.ts:194-200 (`failure` e união), 220-232 (`performanceTermComparisonMatchesV4`); analysis-v3.ts:199-205 (`failure` e união), 208-218 (`analysisMatrixRequestV2`), 219-231 (`performanceAnalysisMatchesV3`). O V5 consome apenas `.options[0]` dessas uniões (dashboard-v5.ts:132-133).
`````

**Problema**

Duas leituras HTTP completas (cada uma lê a matriz da turma em transação REPEATABLE READ) seguem expostas e mantidas, além da operação 'matrix' no transporte V2, sem nenhum consumidor. Isso mantém as uniões com failure, as funções de matching e cerca de 100 linhas de serviço (createPerformanceAnalysisV3/createPerformanceTermComparisonV4), e 6 arquivos de teste exercitam o caminho isolado em vez do caminho real (dashboard V5). docs/gradebook/CONTRACT_VERSION_MAP.md §6 classifica V3/V4 como CURRENT-ADDITIVE, o que não corresponde mais ao uso.

**Correção necessária (passo a passo, linha a linha)**

Abrir issue [BN][CONTRATO]. Depois:
1) performance-routes-v1.ts: remover os imports das linhas 3-4 e 7-8, as funções das linhas 154-177 e as entradas `handlePerformanceTermComparisonV4` e `handlePerformanceAnalysisV3` em CURRENT_PERFORMANCE_HANDLERS_V1 (linhas 186-192). Ajustar `type CurrentPerformanceVersionV1 = 2 | 5 | 6`. Pedidos 3/4 passam a cair em `retiredGradebookRequestV1` (410), que é o padrão de retirada do projeto. Na linha 184, rejeitar `operation === 'matrix'` no V2 HTTP: `if (parsed.data.operation === 'matrix') return currentPerformanceFailureV1(2, 'invalid-request', 400);`.
2) server/.../performance-analysis-v3.ts:260-296: remover `createPerformanceAnalysisV3`. server/.../performance-term-comparison-v4.ts:210-250: remover `createPerformanceTermComparisonV4`.
3) Contratos: em analysis-v3.ts, exportar `export const performanceAnalysisSchemaV3 = ready;` e remover as linhas 199-205 (`failure` e união), 208-218 e 219-231. Em term-comparison-v4.ts, exportar `export const performanceTermComparisonSchemaV4 = ready;` e remover as linhas 194-204 e 220-232. Em dashboard-v5.ts:132-133, `performanceAnalysisResponseSchemaV3.options[0]` → `performanceAnalysisSchemaV3`; idem para V4. Em server/.../performance-term-comparison-v4.ts:122, `.options[0].parse` → `performanceTermComparisonSchemaV4.parse`.
4) server/http/admin-rate-limit-v1.ts:208: conferir se o classificador de payload cita versões 3/4.
5) Testes que usam o caminho isolado (Grep: tests/gradebook/performance/relational-performance-v2.test.ts, parallel-visibility-848-sql.test.ts, parallel-recovery-844.test.ts, performance-analysis-bounds-v3.test.ts, performance-learning-read-v1.test.ts e tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts): migrar para `createPerformanceDashboardV5(db).execute({... transportVersion: 5, operation: 'dashboard', referencePeriod })` e ler `dashboardAnalysisV5`/`dashboardComparisonV5`.
6) Atualizar CONTRACT_VERSION_MAP.md §6.
Validação: `npm run verify`, e conferir no Centro que o painel (V5) e o Analytics (V6) continuam carregando.

**Ganho**

Menos superfície HTTP autenticada e cerca de 150 linhas de produção a menos (serviço, rotas e uniões), e os testes passam a exercitar o caminho que a tela usa de fato.

**Risco / cuidados da correção**

Médio por causa da migração de testes. Sem cliente, não há risco funcional. Uma aba antiga não envia V3/V4.

---

### ENX-143 · BAIXA · Mapa de células e semântica de SOURCE_CONTRACT_V1/V2 não são lidos pelo leitor real, que repete os mesmos endereços à mão

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/source/source-contract-v1.ts:4-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v1.ts#L4-L153) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`shared/gradebook-contracts/source/source-contract-v2.ts:122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v2.ts#L122)<br>[`shared/gradebook-contracts/source/source-contract-v2.ts:138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v2.ts#L138)<br>[`shared/gradebook-contracts/imports/import-contract-v1.ts:63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-contract-v1.ts#L63)<br>[`shared/gradebook-contracts/imports/import-contract-v1.ts:112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-contract-v1.ts#L112)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L28)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:749`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L749)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:809`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L809)<br>[`src/features/gradebook/import/file-manifest.ts:50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/file-manifest.ts#L50)<br>[`docs/gradebook/CONTRACT_VERSION_MAP.md:40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACT_VERSION_MAP.md#L40) |

**Evidência**

`````ts
Em produção, deste arquivo só se usam os tipos `SourceCellRawValueV1`/`SourceCellProvenanceV1`, `SourceFileExtensionV1` (file-manifest.ts:4) e o tipo `SourceContractV1['version']` (import-contract-v1.ts:63). `SOURCE_CONTRACT_V1` (126-150), `SOURCE_STAGES_V1` (4) e `SOURCE_CELL_CLASSIFICATIONS_V1` (47-59) só aparecem em tests/gradebook/source-contract/*.test.ts, synthetic-source.test.ts e import-audit-contract-v1.test.ts. `SourceCellEvidenceV1` (62-124) só tipa `sourceEvidence?` em import-contract-v1.ts:112, que nunca é preenchido (Grep `sourceEvidence` não encontra escrita).
Em source-contract-v2.ts:122-167, de `SOURCE_CONTRACT_V2` a produção lê apenas `.version` (file-manifest.ts:50), igual a `SOURCE_CONTRACT_VERSION_V2`.
Enquanto isso, o reconhecedor fixa os mesmos endereços: spreadsheet-recognizer.ts:749 `textAt(sheet, 'K3')`, 752 `'K2'`, 753 `'K4'`, 754 `numberAt(sheet, 'J1')`, 809-827 (`'T'`, `'Z'`, `'AK'`, `'AM'`, `'AN'`, `['R','S','T','U','X','Y','AA',...]`). spreadsheet-recognizer.ts:28 `export const ACCEPTED_EXTENSIONS = ['xlsx', 'xlsb', 'xls'] as const;` duplica `SOURCE_FILE_EXTENSIONS_V1` (linha 1).
`````

**Problema**

Cerca de 150 linhas de constantes de contrato funcionam só como documentação testada: os testes afirmam que o mapa diz 'K2', mas nada garante que o leitor real usa o mapa. Uma mudança no modelo da planilha corrigida só no reconhecedor (ou só no contrato) diverge em silêncio. A documentação (CONTRACT_VERSION_MAP §2) declara v1 como 'COMPATIBILITY/Core' com consumidores que não existem.

**Correção necessária (passo a passo, linha a linha)**

Abrir issue [BN][CONTRATO]. Recomendação (menos código):
1) source-contract-v1.ts: manter só `SOURCE_FILE_EXTENSIONS_V1`, `SourceFileExtensionV1`, `SourceCellRawValueV1` e `SourceCellProvenanceV1`. Remover `SOURCE_STAGES_V1`, `SOURCE_CELL_MAP_V1`, `SOURCE_CELL_CLASSIFICATIONS_V1`, `SourceCellEvidenceV1`, `SOURCE_CONTRACT_V1` e `SourceContractV1`.
2) source-contract-v2.ts: remover `SOURCE_TERM_STAGES_V2`, `SOURCE_CELL_MAP_V2`, `SOURCE_CONTRACT_V2` e `SourceContractV2` (linhas 13 e 122-169). Manter slots, tipos de definição, classificadores e `SOURCE_CONTRACT_VERSION_V2`.
3) Chamadores: file-manifest.ts:3 e :50, `SOURCE_CONTRACT_V2.version` → `SOURCE_CONTRACT_VERSION_V2`. import-contract-v1.ts:16-21 e :63, `SourceContractV1['version'] | SourceContractV2['version']` → `1 | typeof SOURCE_CONTRACT_VERSION_V2`. Remover `sourceEvidence?` (linha 112). spreadsheet-recognizer.ts:28, `ACCEPTED_EXTENSIONS = SOURCE_FILE_EXTENSIONS_V1` (ou importar direto em import-batch.ts:17 e :354).
4) Testes: mover o mapa usado por tests/gradebook/fixtures/synthetic-teacher-workbooks.ts:1,28 para dentro da própria fixture. Reduzir tests/gradebook/source-contract/source-contract-v1.test.ts e source-contract-v2.test.ts:23,80 ao que restar. Ajustar synthetic-source.test.ts:3,110-112, import-audit-contract-v1.test.ts:4-5,34,44,54-55 e import-manifest.test.ts:5,87.
Alternativa, se a intenção for manter o mapa: fazer spreadsheet-recognizer.ts:749-754 e 809-834 lerem `SOURCE_CELL_MAP_V2.metadata.*` e `SOURCE_CELL_MAP_V2.term.*` em vez de literais.
Validação: `npm run verify` e uma importação real de uma planilha de professor e da Relação.

**Ganho**

Um único lugar para os endereços da planilha (ou nenhum código de contrato morto), menos cerca de 150 linhas de constantes e testes de constantes, e a documentação deixa de enganar.

**Risco / cuidados da correção**

Baixo: só tipos e constantes sem leitura em produção. A retirada de `sourceEvidence?` é aditiva-negativa num campo nunca preenchido.

---

### ENX-144 · BAIXA · source-values-contract-v5.ts é um arquivo sem nenhum importador, mas a documentação o trata como CURRENT-ADDITIVE

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/source/source-values-contract-v5.ts:1-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-values-contract-v5.ts#L1-L18) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`docs/gradebook/CONTRACT_VERSION_MAP.md:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACT_VERSION_MAP.md#L44)<br>[`docs/gradebook/CONTRACT_VERSION_MAP.md:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACT_VERSION_MAP.md#L41) |

**Evidência**

`````ts
O arquivo inteiro declara só dois tipos: `export type SnapshotSourceEvidenceV5 = ...` (linha 6) e `export type CompatibleSourceCellEvidenceV5 = SourceCellEvidenceV1 | SnapshotSourceEvidenceV5;` (linha 17).
Grep por `source-values-contract-v5|CompatibleSourceCellEvidenceV5|SnapshotSourceEvidenceV5` no repositório inteiro encontra apenas o próprio arquivo e docs/gradebook/CONTRACT_VERSION_MAP.md:44: "| `source-values-contract-v5.ts` | **CURRENT-ADDITIVE** | interpretação de célula, audit/results, adapters de importação |".
O relatório de análise estática também lista o arquivo como 'Arquivos sem importador' (cfgRef=false).
`````

**Problema**

Tipos sem uso e documentação canônica errada. O mapa de versões afirma consumidores ("interpretação de célula, audit/results, adapters de importação") que não existem, e ainda lista source-contract-v3/v4, import-persistence-transport-v5/v6/v7 e performance-transport-v1, arquivos que também não existem mais em shared/gradebook-contracts/. Isso induz a manter código morto por "compatibilidade".

**Correção necessária (passo a passo, linha a linha)**

1) Apagar shared/gradebook-contracts/source/source-values-contract-v5.ts (sem nenhum chamador a ajustar; o Grep não encontra import).
2) docs/gradebook/CONTRACT_VERSION_MAP.md §2 (linhas 38-44): marcar a linha do v5 como `REMOVIDO <data>` e retirar ou marcar como removidas as linhas de `source-contract-v3.ts`/`source-contract-v4.ts` (inexistentes). Revisar também §1 (v5-v7), §5 (`operational-workspace-transport-v1.ts`) e §6 (`performance-transport-v1.ts`), que citam arquivos já apagados.
Validação: `npm run verify` (tsc/lint), mais `ls shared/gradebook-contracts/source` para conferir.

**Ganho**

Remove um arquivo morto e corrige a fonte de verdade que as regras do projeto mandam consultar antes de retirar código.

**Risco / cuidados da correção**

Nulo: são só tipos, sem importador.

---

### ENX-145 · BAIXA · Normalizador de nome de disciplina idêntico a normalizeStudentNameV1 e catálogo das 12 disciplinas mantido em dois contratos

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/source/subject-abbreviations-v1.ts:9-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/subject-abbreviations-v1.ts#L9-L36) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`shared/student-identity/reconciliation-normalization-v1.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-normalization-v1.ts#L1)<br>[`shared/student-portal-contracts/official-subjects-v1.ts:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/official-subjects-v1.ts#L8) |

**Evidência**

`````ts
subject-abbreviations-v1.ts:29-36: `function normalizeSourceSubjectNameV1(name: string): string { return name.normalize('NFD').replace(/[̀-ͯ]/gu, '').trim().replace(/\s+/gu, ' ').toUpperCase(); }`. Corpo idêntico ao de shared/student-identity/reconciliation-normalization-v1.ts:1-8 (`normalizeStudentNameV1`).
O catálogo SOURCE_SUBJECT_PRESENTATION_V1 (linhas 9-22: PORTUGUES, MATEMATICA, HISTORIA, ..., COMPUTACAO) repete as mesmas 12 disciplinas de shared/student-portal-contracts/official-subjects-v1.ts:8-21 (`OFFICIAL_SUBJECTS_2026_V1`: 'PORTUGUÊS', 'MATEMÁTICA', ..., 'COMPUTAÇÃO').
`````

**Problema**

Há duas cópias da mesma normalização e duas listas institucionais da mesma grade. Uma disciplina nova ou renomeada precisa ser incluída nos dois catálogos; se faltar num deles, a ordem e a sigla no Banco (relational-performance-v2.ts:109/116) e o nome oficial no Portal (frequency-page-v3.tsx:1192, schedule-page-v3.tsx:162) divergem.

**Correção necessária (passo a passo, linha a linha)**

1) subject-abbreviations-v1.ts:29-36: remover a função local e importar `import { normalizeStudentNameV1 as normalizeSourceSubjectNameV1 } from '../../student-identity/reconciliation-normalization-v1';`. Melhor ainda: renomear a função compartilhada para algo neutro (`normalizeInstitutionalNameV1`) num módulo comum e reexportá-la com o nome atual em reconciliation-normalization-v1.ts, para não tocar os chamadores do nome do aluno.
2) Catálogo: acrescentar o nome de exibição acentuado a cada tupla (`['PORTUGUES', 'P', 'PORTUGUÊS']`) e fazer official-subjects-v1.ts:8 derivar `OFFICIAL_SUBJECTS_2026_V1 = SOURCE_SUBJECT_PRESENTATION_V1.map(([, , display]) => display)`. Ou o inverso, com uma única lista.
3) Testes: tests/gradebook/source/qualitative-template-evidence-v1.test.ts:31-51 e os testes de officialSubjectV1 continuam cobrindo.
Validação: `npm run verify`.

**Ganho**

Uma normalização e uma lista institucional de disciplinas, sem risco de sigla, ordem e nome oficial divergirem.

**Risco / cuidados da correção**

Muito baixo: a função é idêntica. Unificar o catálogo é aditivo.

---

### ENX-146 · BAIXA · eligibility-v1: a regra eligible/exit/unresolved está escrita duas vezes no mesmo arquivo e as vinculações são validadas até três vezes

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/student-portal/eligibility-v1.ts:9-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/eligibility-v1.ts#L9-L85) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`server/student-portal/admin/seal-source-batch-v1.ts:90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seal-source-batch-v1.ts#L90)<br>[`server/student-portal/admin/account-read-context-v2.ts:87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-read-context-v2.ts#L87)<br>[`server/student-portal/integration/lifecycle/academic-eligibility-v1.ts:47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/lifecycle/academic-eligibility-v1.ts#L47)<br>[`server/student-portal/academic/academic-reader-v1.ts:360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L360) |

**Evidência**

`````ts
Linhas 9-12: `function eligibilityStateOfV1(status, unresolved) { if (unresolved) return 'unresolved'; return [3, 4, 5].includes(status ?? 0) ? 'exit' : 'eligible'; }`.
Linhas 50-57 repetem a mesma regra no superRefine: `let state: ...; if (current === null) { state = 'unresolved'; } else if ([3, 4, 5].includes(current.status ?? 0)) { state = 'exit'; } else { state = 'eligible'; }`.
resolveEligibilityV1 faz `portalAcademicLinkSchemaV1.parse(link)` (69), `bindings.map((item) => academicBindingSchemaV1.parse(item))` (71) e `eligibilitySchemaV1.parse(...)` (79). Os chamadores já entregam as vinculações validadas: seal-source-batch-v1.ts:93 `bindingsV1.parse(row.bindings)`, account-read-context-v2.ts:43, academic-eligibility-v1.ts:16 e academic-reader-v1.ts:359.
`````

**Problema**

Duas cópias da regra de saída (status 3/4/5) no mesmo módulo podem divergir numa futura correção, por exemplo ao acrescentar um status, e o schema passaria a recusar a resposta do próprio resolvedor. O parse repetido roda por conta em lotes de até 200 contas (seal-source-batch-v1), um custo pequeno mas inútil.

**Correção necessária (passo a passo, linha a linha)**

1) eligibility-v1.ts:50-59: antes, o bloco `let state ... if/else if/else`; depois `if (value.state !== eligibilityStateOfV1(current?.status, current === null)) ctx.addIssue({ code: 'custom', message: 'Inconsistent eligibility', path: ['state'] });`.
2) resolveEligibilityV1 (64-86): receber o tipo já validado e remover o parse por item na linha 71 (`.map((item) => academicBindingSchemaV1.parse(item))` → usar `bindings` direto). A linha 69 só é necessária se algum chamador não validar o link (academic-eligibility-v1.ts:28 e academic-reader-v1.ts:343/356 já validam). Manter o `eligibilitySchemaV1.parse` final como invariante, ou trocá-lo pelo objeto literal tipado.
3) Testes: tests/student-portal/bn-contract/contracts-v1.test.ts continua cobrindo os estados.
Validação: `npm run verify`.

**Ganho**

Uma única definição da regra de elegibilidade e menos validação repetida no caminho quente do Portal e da selagem em lote.

**Risco / cuidados da correção**

Muito baixo: mesma lógica e mesma saída.

---

### ENX-147 · BAIXA · Prazo com AbortSignal genérico (healthDeadlineV1) reimplementado no Desempenho e no bootstrap do Centro

| Campo | Valor |
|---|---|
| Local | [`shared/health-io-v1.ts:3-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/health-io-v1.ts#L3-L30) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`src/features/gradebook/performance/performance-read-deadline-v1.ts:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-read-deadline-v1.ts#L7)<br>[`src/platform/platform-data-v2.ts:93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L93) |

**Evidência**

`````ts
shared/health-io-v1.ts:4-25
export async function healthDeadlineV1<T>(run: (signal: AbortSignal) => Promise<T>, ms: number, parent?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const signal = parent ? AbortSignal.any([parent, controller.signal]) : controller.signal;
  ...
  const timer = setTimeout(() => controller.abort(), ms);
  ... return await Promise.race([ ...run(signal)..., new Promise<never>(... reject(new Error('health-read-aborted')) ...) ]);

Cópias do mesmo padrão (timer + abort do pai + Promise.race + remoção do listener):
- src/features/gradebook/performance/performance-read-deadline-v1.ts:7-36 (withPerformanceReadDeadlineV1)
- src/platform/platform-data-v2.ts:93-140 (read(): AbortSignal.any([parent, timeout.signal]) + Promise.race + removeEventListener)
`````

**Problema**

Três implementações do mesmo controle de prazo, com pequenas diferenças: motivo da rejeição genérico ('health-read-aborted') em uma e `signal.reason` (TimeoutError ou AbortError) nas outras, além da ordem de checagem do pai. Correções de vazamento de listener ou de corrida precisam ser feitas três vezes, e as três já divergem na semântica do erro.

**Correção necessária (passo a passo, linha a linha)**

1) shared/health-io-v1.ts:4-30: generalize para preservar o motivo. Troque `const timer = setTimeout(() => controller.abort(), ms);` por `controller.abort(new DOMException('timeout', 'TimeoutError'))` e `rejectAbort = () => reject(new Error('health-read-aborted'))` por `reject(signal.reason ?? new Error('health-read-aborted'))`. Se quiser preservar a mensagem atual dos chamadores de Saúde, aceite um parâmetro opcional `reason`. Ajuste tests/observability/system-health-core-v1.test.ts:234 e 263, que esperam /health-read-aborted/.
2) src/features/gradebook/performance/performance-read-deadline-v1.ts:7-36: substitua o corpo por `return healthDeadlineV1(read, PERFORMANCE_READ_TIMEOUT_V1, parent);`, mantendo a mensagem 'A consulta excedeu o prazo de espera.' via o parâmetro de motivo. Os 7 chamadores não mudam.
3) src/platform/platform-data-v2.ts:93-140: envolva o corpo assíncrono em `healthDeadlineV1(async (signal) => {...}, PLATFORM_BOOTSTRAP_TIMEOUT_MS_V2, parent)` e remova `timeout`, `timer`, `onAbort` e o Promise.race manual. Se o helper ficar mais genérico, renomeie-o para `deadlineV1`.
4) Validar: `npx vitest run tests/observability/system-health-core-v1.test.ts` e os testes de desempenho e de platform-data; depois `npm run verify`.

**Ganho**

Uma implementação de prazo e cancelamento, com semântica de erro única. Menos código em três módulos.

**Risco / cuidados da correção**

Baixo a médio. É preciso preservar a mensagem de timeout mostrada no Desempenho e as expectativas dos testes de Saúde.

---

### ENX-148 · BAIXA · Capacidades sem uso (platform.health.read, platform.audit.read), campo requiredRole fixo e documentação de Saúde desatualizada

| Campo | Valor |
|---|---|
| Local | [`shared/platform-contract.ts:8-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-contract.ts#L8-L57) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3, C21 |
| Outros locais | [`server/auth/capabilities.ts:12-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/capabilities.ts#L12-L13)<br>[`docs/observability/SYSTEM_HEALTH_969_V1.md:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/observability/SYSTEM_HEALTH_969_V1.md#L17)<br>[`server/platform/manifest.ts:13-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/manifest.ts#L13-L43)<br>[`shared/platform-snapshot-v2.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-snapshot-v2.ts#L24)<br>[`src/platform/notes-module.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-module.ts#L10) |

**Evidência**

`````ts
shared/platform-contract.ts:10-11  'platform.health.read', 'platform.audit.read',
server/auth/capabilities.ts:12-13 (concedidas ao ADMINISTRADOR) — grep em server/, src/, functions/, workers/: nenhum requireCapability/hasCapability usa essas duas.
server/platform/system-health-http-v1.ts:205  requireCapability(capabilities, 'area.saude');
docs/observability/SYSTEM_HEALTH_969_V1.md:17  '... exige `platform.health.read` e `platform.settings.read`'
shared/platform-contract.ts:47 e :57, server/platform/manifest.ts:19,31,40, shared/platform-snapshot-v2.ts:24, src/platform/notes-module.ts:10: requiredRole: 'ADMINISTRADOR' — nunca lido para decidir acesso; buildPlatformSnapshot (snapshot.ts:58-60) filtra só por capabilities e entrega Saúde/Painel a quem tem a área.
`````

**Problema**

Duas capacidades distribuídas a todo administrador não protegem nada, a documentação descreve uma regra de autorização que não existe mais (Saúde é area.saude) e o campo requiredRole afirma 'somente ADMINISTRADOR' em módulos que são entregues a pessoas com áreas abertas — informação enganosa para quem audita permissões. manifest.ts:23 ainda valida com zod, a cada carga do módulo, um array constante escrito no próprio arquivo.

**Correção necessária (passo a passo, linha a linha)**

1) shared/platform-contract.ts:10-11 e server/auth/capabilities.ts:12-13: remover as duas capacidades.
2) Remover requiredRole de CoreModuleContract (platform-contract.ts:47), de STUDENT_PORTAL_MODULE (:57), do schema e dos módulos em manifest.ts (19, 31, 40), de shared/platform-snapshot-v2.ts:24 e de src/platform/notes-module.ts:10. Como platform-snapshot-v2 é contrato compartilhado, registrar a mudança (AGENTS.md: contrato compartilhado exige issue própria) ou manter o campo e só corrigir o valor/documentação.
3) manifest.ts:13-23: trocar z.array(coreModuleSchema).parse([...]) por um array tipado (as const satisfies CoreModuleContract[]); o tipo já garante a forma.
4) docs/observability/SYSTEM_HEALTH_969_V1.md:17: corrigir para 'exige area.saude (o administrador tem todas as áreas)'.
5) Testes que citam platform.health.read: tests/observability/portal-capacity-composition-v1.test.ts:53, health-review-composition-v1.test.ts:39, system-health-ui-v1.test.tsx:42, tests/capabilities.test.ts:31, tests/platform-search.test.ts:29 — trocar por uma capacidade existente (ex.: 'area.saude' ou 'platform.settings.read').
6) Validação: npm run verify; menu do Centro idêntico para administrador e para pessoa com área.

**Ganho**

Modelo de permissões menor e fiel ao que o código faz; documentação de segurança correta.

**Risco / cuidados da correção**

Baixo; a remoção de requiredRole do snapshot V2 precisa seguir o rito de contrato.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C21** — Capabilities 'platform.health.read' e 'platform.audit.read' são concedidas mas nenhuma rota as exige; a documentação ainda as cita ([`shared/platform-contract.ts:8-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-contract.ts#L8-L20))

  Correção proposta por esse lote:

  1) shared/platform-contract.ts:10-11: remova `'platform.health.read',` e `'platform.audit.read',`.
  2) server/auth/capabilities.ts:12-13: remova as mesmas duas linhas de `capabilityGrantsByRole.ADMINISTRADOR`.
  3) Testes: tests/capabilities.test.ts:31 troque para `hasCapability(['area.saude'], 'area.saude')`. tests/platform-search.test.ts:29 troque o módulo fictício para `capabilities: ['area.saude']`. Em tests/observability/portal-capacity-composition-v1.test.ts:53 e tests/observability/health-review-composition-v1.test.ts:39 a string é usada como capability inválida e pode continuar (ou troque por 'area.saude').
  4) Docs: corrija docs/observability/SYSTEM_HEALTH_969_V1.md:17 e docs/observability/PORTAL_CAPACITY_1095.md:22 para 'exige `area.saude` (rota) e `platform.settings.read` (contexto RPC)'.
  5) Validar: `npx vitest run tests/capabilities.test.ts tests/platform-search.test.ts` e `npm run verify`. O schema `z.enum(PLATFORM_CAPABILITIES)` em server/platform/manifest.ts e shared/platform-snapshot-v2.ts continua válido, porque nenhum módulo usa essas capabilities.

</details>

---

### ENX-149 · BAIXA · Tipo ReconciliationResponseV1 escrito à mão duplica o schema zod da mesma resposta

| Campo | Valor |
|---|---|
| Local | [`shared/student-identity/reconciliation-v1.ts:240-508`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-v1.ts#L240-L508) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:28-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L28-L29)<br>[`src/features/student-portal-admin/shared/reconciliation-client-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts) |

**Evidência**

`````ts
reconciliation-v1.ts:240-252 tipos ReconciliationContextV1 e ReconciliationValidationErrorV1 escritos à mão; :253-341 união ReconciliationResponseV1 escrita à mão (10 variantes).
:343-350 reconciliationContextV1 e :351-508 'export const reconciliationResponseV1: z.ZodType<ReconciliationResponseV1> = z.union([...])' repetem as mesmas 10 variantes, agora com os limites (ex.: pending .max(RECONCILIATION_PENDING_CAP_V1 + 1), classes .max(200), items .max(100)).
:488-498 repete os campos de ReconciliationValidationErrorV1.
`````

**Problema**

Cerca de 100 linhas descrevem duas vezes a mesma resposta. A anotação z.ZodType<...> só garante que a saída do schema cabe no tipo, não o inverso: o tipo manual aceita valores que o schema rejeita (pending > 51, mais de 200 turmas, history.id que não é UUID), então o servidor pode montar com tipagem correta uma resposta que o cliente recusará. Toda mudança de campo precisa ser feita em dois lugares.

**Correção necessária (passo a passo, linha a linha)**

1) Mover reconciliationContextV1 (343-350) para antes do uso e declarar 'export type ReconciliationContextV1 = z.infer<typeof reconciliationContextV1>;' removendo o tipo manual (240-245).
2) Extrair o objeto de erro (489-497) para 'const reconciliationValidationErrorV1 = z.object({...}).strict();' e declarar 'export type ReconciliationValidationErrorV1 = z.infer<typeof reconciliationValidationErrorV1>;' removendo 246-252.
3) Apagar a união manual (253-341), tirar a anotação ': z.ZodType<ReconciliationResponseV1>' da linha 351 e declarar depois do schema 'export type ReconciliationResponseV1 = z.infer<typeof reconciliationResponseV1>;'. Manter os comentários úteis (pending, automatic-report, removable, accountClosed) como comentários nos campos do schema.
4) Consumidores usam Extract<ReconciliationResponseV1, { operation: ... }> (src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:28-29, reconciliation-client-v1.ts, server/student-identity/reconciliation/*.ts): o tipo inferido mantém a mesma forma. Se o tsconfig usar exactOptionalPropertyTypes, conferir removable/accountClosed. Rodar npm run verify (typecheck aponta qualquer divergência real).

**Ganho**

~100 linhas a menos e uma única fonte para a resposta da conciliação; servidor e cliente passam a compartilhar exatamente os mesmos limites.

**Risco / cuidados da correção**

Baixo: mudança só de tipos; o typecheck revela pontos em que o servidor hoje monta valores fora dos limites do schema.

---

### ENX-150 · BAIXA · Esquema studentIdentityResolutionV1 fica no código compartilhado, mas só um helper de teste o usa

| Campo | Valor |
|---|---|
| Local | [`shared/student-identity/student-identity-v1.ts:26-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/student-identity-v1.ts#L26-L45) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`tests/student-identity/resolve-student-identity-helper.ts:1-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/resolve-student-identity-helper.ts#L1-L5) |

**Evidência**

`````ts
student-identity-v1.ts:26-45
  export const studentIdentityResolutionV1 = z.discriminatedUnion('source', [ ... ]);
  export type StudentIdentityResolutionV1 = z.infer<typeof studentIdentityResolutionV1>;
Grep: únicos importadores são tests/student-identity/resolve-student-identity-helper.ts:3-4 (o antigo leitor resolveStudentIdentitiesV1 hoje vive só nos testes). studentIdentityRequestV1 (9-24) continua usado em produção por shared/student-photos/admin-http-v1.ts:17.
`````

**Problema**

Código de produção compartilhado mantido apenas para um utilitário de teste (critério C2). Sugere a quem lê o contrato que existe um resolvedor de identidade em produção, o que não é verdade, e dificulta saber o que é contrato vivo.

**Correção necessária (passo a passo, linha a linha)**

1) Mover o bloco das linhas 26-45 de shared/student-identity/student-identity-v1.ts para tests/student-identity/resolve-student-identity-helper.ts (definição local, usando studentUidV1 importado).
2) Ajustar o import do helper (linhas 1-5) para trazer só studentIdentityRequestV1 e studentUidV1.
3) Nenhum outro arquivo referencia o export (Grep 'studentIdentityResolutionV1|StudentIdentityResolutionV1'). Rodar os testes que usam o helper: tests/student-portal/admin/student-identity-1114.postgres.ts e tests/student-identity/identity-migration-v1.test.ts, depois npm run verify.

**Ganho**

Contrato compartilhado só com o que a produção usa; ~20 linhas a menos em shared/.

**Risco / cuidados da correção**

Muito baixo.

---

### ENX-151 · BAIXA · Fotos: a regra 'quais variantes cada comando carrega' está copiada em três funções, e as comparações de comando/metadados em duas

| Campo | Valor |
|---|---|
| Local | [`shared/student-photos/admin-http-v1.ts:119-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/admin-http-v1.ts#L119-L133) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`shared/student-photos/preview-v1.ts:53-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/preview-v1.ts#L53-L87)<br>[`shared/student-photos/write-v1.ts:79-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/write-v1.ts#L79-L84)<br>[`shared/student-photos/write-v1.ts:134-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/write-v1.ts#L134-L141)<br>[`src/features/student-photos/admin-client-v1.ts:91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/admin-client-v1.ts#L91) |

**Evidência**

`````ts
admin-http-v1.ts:127-133 assertPresence:
  (kind === 'replace') !== (images.portrait !== null) || (kind !== 'remove') !== (images.avatar !== null)
preview-v1.ts:57-61 assertPhotoQualitiesV1:
  (command.kind === 'replace') !== (qualities.portrait !== null) || (command.kind !== 'remove') !== (qualities.avatar !== null)
write-v1.ts:80-84 assertPhotoWritePlanV1: a mesma expressão sobre plan.portrait/plan.avatar.
admin-http-v1.ts:119-126 sameCommand compara requestId/expectedRevision/kind; preview-v1.ts:82-84 (assertPhotoPreviewContextV1) repete as mesmas três comparações.
preview-v1.ts:64-71 samePhotoMetadataV1 compara sha256/byteSize/width/height; write-v1.ts:136-140 (assertPhotoUploadedAssetsV1) repete as quatro comparações em vez de chamar a função.
`````

**Problema**

A regra de quais imagens acompanham 'replace' (retrato + avatar), 'avatar' (só avatar) e 'remove' (nada) aparece três vezes; as comparações de comando e de metadados, duas vezes cada. Se um novo tipo de comando ou um novo campo de metadado for criado, é fácil atualizar uma cópia e esquecer outra, gerando aceitação inconsistente entre preview, salvamento e gravação.

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-photos/write-v1.ts: criar
   export function assertPhotoVariantsV1(kind: PhotoWriteCommandV1['kind'], pair: { portrait: unknown; avatar: unknown }): void {
     if ((kind === 'replace') !== (pair.portrait !== null) || (kind !== 'remove') !== (pair.avatar !== null)) throw new PhotoWriteErrorV1('invalid');
   }
   e usar em assertPhotoWritePlanV1 (substituir 80-84 por assertPhotoVariantsV1(command.kind, plan)).
2) preview-v1.ts:57-61 -> assertPhotoVariantsV1(command.kind, qualities); admin-http-v1.ts: apagar assertPresence (127-133) e chamar assertPhotoVariantsV1(value.command.kind, value.images) nas linhas 54 e 64.
3) Mover samePhotoMetadataV1 de preview-v1.ts:64-71 para write-v1.ts (preview já importa de write-v1) e trocar write-v1.ts:135-140 por '!actual || !samePhotoMetadataV1(actual, wanted)'; manter o re-export em preview-v1 ou atualizar os imports em server/student-photos/edit-service-v1.ts:16 e write-guard-v1.ts:14.
4) Renomear sameCommand para samePhotoCommandV1 (convenção do repositório) e usá-lo em assertPhotoPreviewContextV1: 'if (approval.context.actorId !== context.actorId || approval.context.studentUid !== context.studentUid || !samePhotoCommandV1(approval.command, command)) throw ...'; atualizar src/features/student-photos/admin-client-v1.ts:10 e :91.
5) Testes existentes de fotos (tests/student-photos/**) cobrem os contratos; rodar npm run verify.

**Ganho**

Uma única definição de cada regra de consistência das fotos; menos ~25 linhas e menos chance de divergência entre preview, save e gravação.

**Risco / cuidados da correção**

Baixo: refatoração sem mudança de comportamento; os tipos de 'pair' aceitam images, qualities e plan.

---

### ENX-152 · BAIXA · Leituras administrativas substituídas sem cliente em produção: V1 'accounts', V1 'sessions' e V2 'settings-overrides'

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/admin-read-v2.ts:53-109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L53-L109) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`shared/student-portal-contracts/admin-v1.ts:259-261`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L259-L261)<br>[`shared/student-portal-contracts/admin-v1.ts:430-458`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L430-L458)<br>[`server/student-portal/admin/api-v1.ts:182-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L182-L207)<br>[`server/student-portal/admin/settings-overrides-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/settings-overrides-v1.ts)<br>[`server/student-portal/admin/queries-v2.ts:49-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L49-L50)<br>[`server/student-portal/admin/cursor-v1.ts:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/cursor-v1.ts#L11) |

**Evidência**

`````ts
admin-read-v2.ts:57 'settings-overrides' no enum; :201-214 customizedSettingsRowV1; :312-320 resposta 'settings-overrides'.
admin-v1.ts:259-261 operation z.enum(['accounts','sessions', ...]); respostas 'accounts' (430-438) e 'sessions' (439-458).
Grep em src/ (fora do preview src/student-portal-admin-preview/preview-fetch-v1.tsx:516 e :739): nenhuma chamada com operation 'accounts', 'sessions' ou 'settings-overrides'. As telas usam 'accounts-read' (19 ocorrências), 'sessions-read' (student-sessions-v1.tsx:104/174/449) e 'customizations-read' (customized-settings-v1.tsx:59).
Servidor ainda mantém os caminhos: api-v1.ts:182-207 (o 'sessions' V1 ainda pega o lock exclusivo do ano), queries-v1.ts:65/89/150, queries-v2.ts:49-50, server/student-portal/admin/settings-overrides-v1.ts (93 linhas), cursor-v1.ts:11.
`````

**Problema**

As versões novas (V2 'accounts-read'/'sessions-read' e 'customizations-read') substituíram estas leituras, mas o contrato e o servidor continuam aceitando e implementando as antigas. É superfície HTTP autenticada sem consumidor (inclui uma leitura que bloqueia o ano em modo exclusivo), código SQL e cursores a manter, e um terceiro regex de dono de personalização duplicado (customizedSettingsRowV1 repete o de customizations-v1.ts:40 e cursor-v1.ts:14-17).

**Correção necessária (passo a passo, linha a linha)**

1) admin-read-v2.ts: remover 'settings-overrides' do enum (linha 57) e da refine das linhas 104-109 (fica só 'sessions-read'), remover customizedSettingsRowV1 (201-214) e a variante de resposta (312-320).
2) admin-v1.ts: remover 'accounts' e 'sessions' do enum (259-261) e as variantes de resposta 'accounts' (430-438) e 'sessions' (439-458); manter accountSummaryV1 (usado por adminAccountReadV2).
3) server/student-portal/admin/api-v1.ts: remover case 'accounts' (192) e o case 'sessions' (198-207); simplificar yearMode (182-185) para só 'links-preview'; ajustar queryFieldsAllowed (273) para ['birth-years'].
4) server/student-portal/admin/queries-v1.ts:65, :89 e :150: retirar os ramos de 'sessions'.
5) server/student-portal/admin/queries-v2.ts:4 e :49-50: remover import e despacho; apagar server/student-portal/admin/settings-overrides-v1.ts; cursor-v1.ts:11 deixar só 'customizations-read'.
6) Preview: src/student-portal-admin-preview/preview-fetch-v1.tsx:516-520 e :739-742.
7) Testes a adaptar (Grep): tests/student-portal/admin/settings-overrides-819.test.ts, shift-policies-v1.test.ts, cursor-v1.test.ts, read-cases-v2.ts, http-v1.test.ts, admin-v1.test.ts, operation-limit-v1.test.ts, runtime/migrations.postgres.ts, load/harness-diagnostics-v1.test.ts, smoke/boundaries-v1.test.ts, contracts/admin-read-v2.test.ts, contracts/contracts-v1.test.ts, security/audit-entities-1102.test.ts (trocar 'accounts' por 'birth-years' ou 'accounts-read' conforme o caso).
8) Issue de contrato própria; validar com npm run verify.

**Ganho**

Remove ~150 linhas de servidor e contrato sem uso, uma leitura com lock exclusivo e uma cópia do regex de dono; reduz a superfície autenticada do ADM.

**Risco / cuidados da correção**

Baixo-médio: muitos testes usam 'accounts' V1 como requisição genérica; uma aba aberta antes do deploy que ainda chamasse a operação receberia invalid-request (as telas atuais já não a chamam).

---

### ENX-153 · BAIXA · Flag de compatibilidade 'byClass' da Visão geral: o único cliente sempre a envia

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/admin-read-v2.ts:78-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L78-L88) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`server/student-portal/admin/queries-v2.ts:133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L133)<br>[`server/student-portal/admin/queries-v2.ts:251-263`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L251-L263)<br>[`src/features/student-portal-admin/overview/student-overview-v1.tsx:82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-overview-v1.tsx#L82) |

**Evidência**

`````ts
admin-read-v2.ts:78-80
  // Visão geral: only a client that asks gets the per-class totals, so a tab opened
  // before the deploy keeps reading the summary it knows.
  byClass: z.literal(true).optional(),
admin-read-v2.ts:83-88 refine exclusiva da flag; :370-380 classes .optional().
Único cliente: src/features/student-portal-admin/overview/student-overview-v1.tsx:78-84 envia sempre 'byClass: true'.
Servidor: server/student-portal/admin/queries-v2.ts:133 'query.byClass === true' e :255-262 inclui classes só com a flag.
`````

**Problema**

A flag existia só para abas abertas antes de um deploy antigo continuarem lendo o resumo sem totais por turma. Hoje toda requisição real manda byClass: true, então o ramo sem a flag é fallback legado (critério C3): uma refine, um campo opcional na resposta e um parâmetro no servidor sem utilidade.

**Correção necessária (passo a passo, linha a linha)**

1) admin-read-v2.ts: remover byClass (78-80) e a refine 83-88; tornar 'classes' obrigatório na resposta 'overview' (370-380, tirar .optional()); remover byClass da lista da refine 'account-origin' (linha 129).
2) server/student-portal/admin/queries-v2.ts:133 e :251-263: overviewResponseV2 sempre inclui classes: overviewClassesV2(items); remover o parâmetro byClass.
3) src/features/student-portal-admin/overview/student-overview-v1.tsx:82: remover 'byClass: true'; src/student-portal-admin-preview/preview-fetch-v1.tsx:827: incluir classes sempre.
4) Testes que mencionam byClass (Grep 'byClass' em tests/) devem ser ajustados. Registrar em issue de contrato; npm run verify.

**Ganho**

Contrato e servidor mais simples, sem ramo de compatibilidade que ninguém exercita.

**Risco / cuidados da correção**

Baixo: após o deploy, uma aba antiga que ainda mande 'byClass' receberia invalid-request por causa do .strict(); para transição, pode-se aceitar e ignorar o campo por um ciclo.

---
