# Testes

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 96 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 16 · BAIXA: 79 · INFO: 1

Parte 1 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [TST-001](07-testes.md#tst-001--média--teste-de-fuso-da-coleta-depende-do-relógio-o-caminho-de-rejeição-só-roda-entre-0000-e-0659-de-brasília) | MÉDIA | Teste de fuso da coleta depende do relógio: o caminho de rejeição só roda entre 00:00 e 06:59 de Brasília | [`tests/attendance/postgres-v2.test.ts:185-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L185-L224) |
| [TST-002](07-testes.md#tst-002--média--teste-de-vazamento-do-dry-run-entra-passa-mesmo-quando-nada-falha-o-erro-sentinela-é-capturado-pelo-próprio-catch) | MÉDIA | Teste de vazamento do dry-run Entra passa mesmo quando nada falha: o erro-sentinela é capturado pelo próprio catch | [`tests/entra/maintenance-plan.test.ts:259-277`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/maintenance-plan.test.ts#L259-L277) |
| [TST-003](07-testes.md#tst-003--média--294-linhas-idênticas-de-fixture-e-harness-duplicadas-entre-os-dois-testes-de-ui-do-conselho-v3-com-espera-real-de-20-ms-a-cada-interação) | MÉDIA | 294 linhas idênticas de fixture e harness duplicadas entre os dois testes de UI do Conselho V3, com espera real de 20 ms a cada interação | [`tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:12-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts#L12-L305) |
| [TST-004](07-testes.md#tst-004--média--testes-f9-leem-o-código-fonte-e-fixam-strings-de-implementação-e-textos-explicativos-de-erro-contra-a-regra-846-e-duplicando-testes-de-comportamento) | MÉDIA | Testes F9 leem o código-fonte e fixam strings de implementação e textos explicativos de erro, contra a regra #846 e duplicando testes de comportamento | [`tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:68-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts#L68-L114) |
| [TST-005](07-testes.md#tst-005--média--laboratório-de-leitor-candidato-testa-um-acessor-denso-que-a-produção-nunca-adotou-reescrevendo-o-fonte-de-produção-por-regex-a-cada-execução) | MÉDIA | Laboratório de 'leitor candidato' testa um acessor denso que a produção nunca adotou, reescrevendo o fonte de produção por regex a cada execução | [`tests/gradebook/fixtures/reader-candidate-v1.ts:14-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/reader-candidate-v1.ts#L14-L117) |
| [TST-006](07-testes.md#tst-006--média--testes-continuam-exercitando-o-leitor-denso-d1s1-candidato-rejeitado-por-um-bundle-que-reescreve-o-código-de-produção-com-regex) | MÉDIA | Testes continuam exercitando o leitor 'denso' (D1/S1), candidato rejeitado, por um bundle que reescreve o código de produção com regex | [`tests/gradebook/fixtures/reader-candidate-v1.ts:14-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/reader-candidate-v1.ts#L14-L117) |
| [TST-007](07-testes.md#tst-007--média--testes-que-comparam-texto-do-código-fonte-do-importador-triplicados-e-sem-verificar-comportamento) | MÉDIA | Testes que comparam texto do código-fonte do importador, triplicados e sem verificar comportamento | [`tests/gradebook/import-structure/import-structure.test.ts:64-211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-structure/import-structure.test.ts#L64-L211) |
| [TST-008](07-testes.md#tst-008--média--suíte-de-567-linhas-testa-o-patch-do-sheetjs-escola-ref1-candidato-rejeitado-e-nunca-publicado) | MÉDIA | Suíte de 567 linhas testa o patch do SheetJS 'escola-ref1', candidato rejeitado e nunca publicado | [`tests/gradebook/import/sheetjs-reference-copy-v1.test.ts:1-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/sheetjs-reference-copy-v1.test.ts#L1-L567) |
| [TST-009](07-testes.md#tst-009--média--current-project-state-v1-obriga-o-project_state-a-manter-um-estado-de-migrations-desatualizado-e-precisa-ser-editado-a-cada-migration-nova) | MÉDIA | current-project-state-v1 obriga o PROJECT_STATE a manter um estado de migrations desatualizado e precisa ser editado a cada migration nova | [`tests/gradebook/integration/current-project-state-v1.test.ts:46-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/current-project-state-v1.test.ts#L46-L251) |
| [TST-010](07-testes.md#tst-010--média--final-1-documentation-fixa-o-hash-git-do-workflow-de-ci-e-textos-históricos-e-cada-mudança-de-ci-exige-editar-um-teste-do-banco-de-notas) | MÉDIA | final-1-documentation fixa o hash Git do workflow de CI e textos históricos, e cada mudança de CI exige editar um teste do Banco de Notas | [`tests/gradebook/integration/final-1-documentation.test.ts:192-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L192-L204) |
| [TST-011](07-testes.md#tst-011--média--testes-de-nota-inválida-aceitam-o-comportamento-anterior-à-bn-dec-045-e-não-detectam-regressão-ao-bloqueio-total) | MÉDIA | Testes de nota inválida aceitam o comportamento anterior à BN-DEC-045 e não detectam regressão ao bloqueio total | [`tests/gradebook/onedrive-sync/process-workbook-v1.test.ts:103-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/process-workbook-v1.test.ts#L103-L124) |
| [TST-012](07-testes.md#tst-012--média--teste-fixa-documento-que-cita-teste-apagado-e-afirma-socket-único-por-sessão-adm--provado-em-teste) | MÉDIA | Teste fixa documento que cita teste apagado e afirma 'socket único por sessão ADM — PROVADO EM TESTE' | [`tests/live-data/live-resilience-current-state-v1.test.ts:19-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-resilience-current-state-v1.test.ts#L19-L35) |
| [TST-013](07-testes.md#tst-013--média--testes-de-escrita-de-foto-rodam-sobre-schema-0001-0002-e-com-durablepayloadfalse-configuração-que-produção-não-usa-produção-0001-0006--staging-obrigatório) | MÉDIA | Testes de escrita de foto rodam sobre schema 0001-0002 e com durablePayload=false, configuração que produção não usa (produção: 0001-0006 + staging obrigatório) | [`tests/student-portal/admin/photo-write-1119.postgres.ts:99-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-write-1119.postgres.ts#L99-L150) |
| [TST-014](07-testes.md#tst-014--média--teste-de-rlsacl-de-fotos-valida-schema-montado-à-mão-mais-permissivo-que-a-migration-0005) | MÉDIA | Teste de RLS/ACL de fotos valida schema montado à mão, mais permissivo que a migration 0005 | [`tests/student-portal/admin/student-photo-1119.postgres.ts:67-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/student-photo-1119.postgres.ts#L67-L180) |
| [TST-015](07-testes.md#tst-015--média--gate-de-deploy-reprova-por-p95p99-de-relógio-real-em-login-5-com-scrypt-concorrente) | MÉDIA | Gate de deploy reprova por p95/p99 de relógio real em login-5 com scrypt concorrente | [`tests/student-portal/load/harness-scenarios-v1.ts:364-382`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-scenarios-v1.ts#L364-L382) |
| [TST-016](07-testes.md#tst-016--média--sete-suítes-postgresql-de-conciliação-repetem-o-bootstrap-e-aplicam-subconjuntos-divergentes-de-migrations-nunca-a-cadeia-de-produção) | MÉDIA | Sete suítes PostgreSQL de conciliação repetem o bootstrap e aplicam subconjuntos divergentes de migrations, nunca a cadeia de produção | [`tests/student-portal/runtime/reconciliation-core.postgres.ts:46-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-core.postgres.ts#L46-L87) |
| [TST-017](07-testes.md#tst-017--baixa--frequency-postgresql-v2-não-dispara-quando-muda-o-teste-nativo-testscollectorpairing-admission-v2-e-não-tem-concurrency) | BAIXA | Frequency PostgreSQL V2 não dispara quando muda o teste nativo tests/collector/pairing-admission-v2 (e não tem concurrency) | [`.github/workflows/frequency-postgres-v2.yml:3-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L3-L26) |
| [TST-018](07-testes.md#tst-018--baixa--teste-de-ci-valida-o-schema-legado-streamsversions-removido-do-banco-migrationspostgres) | BAIXA | Teste de CI valida o schema legado streams/versions, removido do banco (migrations/postgres) | [`migrations/postgres/0002_gradebook_production_v1.sql:1-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/postgres/0002_gradebook_production_v1.sql#L1-L30) |
| [TST-019](07-testes.md#tst-019--baixa--código-de-produção-do-dashboard-moldado-por-um-teste-que-lê-o-texto-fonte-comentário-e-nosonar) | BAIXA | Código de produção do Dashboard moldado por um teste que lê o texto-fonte (comentário e NOSONAR) | [`server/gradebook/application/read-models/performance/performance-dashboard-v5.ts:40-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-dashboard-v5.ts#L40-L45) |
| [TST-020](07-testes.md#tst-020--baixa--readsealsv1-o-caminho-individual-sealsofv1-e-o-lote-sem-cache-são-inalcançáveis-em-produção-e-só-os-testes-os-exercitam) | BAIXA | readSealsV1: o caminho individual (sealsOfV1) e o lote sem cache são inalcançáveis em produção e só os testes os exercitam | [`server/student-portal/admin/seals-read-v1.ts:103-184`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seals-read-v1.ts#L103-L184) |
| [TST-021](07-testes.md#tst-021--baixa--classificação-de-leituraescrita-do-limitador-do-adm-testada-em-quatro-arquivos-com-casos-sobrepostos-e-uma-asserção-redundante) | BAIXA | Classificação de leitura/escrita do limitador do ADM testada em quatro arquivos, com casos sobrepostos e uma asserção redundante | [`tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:68-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts#L68-L82) |
| [TST-022](07-testes.md#tst-022--baixa--helpers-do-comentário-de-frequência-duplicados-em-dois-arquivos-de-teste-que-podem-ser-fundidos) | BAIXA | Helpers do comentário de frequência duplicados em dois arquivos de teste que podem ser fundidos | [`tests/attendance/frequency-comment-open-day-v2.test.ts:10-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/frequency-comment-open-day-v2.test.ts#L10-L37) |
| [TST-023](07-testes.md#tst-023--baixa--asserções-rejectstobedefined-aceitam-qualquer-erro-inclusive-falha-de-fixture-ou-typeerror) | BAIXA | Asserções `rejects.toBeDefined()` aceitam qualquer erro, inclusive falha de fixture ou TypeError | [`tests/attendance/postgres-v2.test.ts:1658-1682`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L1658-L1682) |
| [TST-024](07-testes.md#tst-024--baixa--testes-de-voltar-do-celular-dormem-cerca-de-14-s-de-tempo-real-ticks-de-450600-ms-e-um-deles-vaza-stub-global-quando-falha) | BAIXA | Testes de 'voltar' do celular dormem cerca de 14 s de tempo real (ticks de 450/600 ms) e um deles vaza stub global quando falha | [`tests/back-heroui-windows-v1.test.tsx:8-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/back-heroui-windows-v1.test.tsx#L8-L201) |
| [TST-025](07-testes.md#tst-025--baixa--checagens-textuais-do-workflow-de-deploy-d1-histórico-duplicam-o-teste-que-executa-o-próprio-script-do-workflow) | BAIXA | Checagens textuais do workflow de deploy (D1 histórico) duplicam o teste que executa o próprio script do workflow | [`tests/cloudflare-paid-runtime.test.ts:28-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/cloudflare-paid-runtime.test.ts#L28-L40) |
| [TST-026](07-testes.md#tst-026--baixa--teste-do-workflow-oidc-do-entra-fixa-detalhes-cosméticos-horário-do-cron-e-textos-do-resumo-que-não-são-propriedades-de-segurança) | BAIXA | Teste do workflow OIDC do Entra fixa detalhes cosméticos (horário do cron e textos do resumo) que não são propriedades de segurança | [`tests/entra/operations-oidc-workflow.test.ts:29-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/operations-oidc-workflow.test.ts#L29-L81) |
| [TST-027](07-testes.md#tst-027--baixa--testes-dependentes-da-ordem-estado-criado-num-it-é-exigido-em-outro-conselho-v3-e-tratamento-de-diagnósticos) | BAIXA | Testes dependentes da ordem: estado criado num `it` é exigido em outro (Conselho V3 e Tratamento de diagnósticos) | [`tests/gradebook/council-v3/relational-council-service-v3.test.ts:359-449`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-service-v3.test.ts#L359-L449) |
| [TST-028](07-testes.md#tst-028--baixa--fixture-sql-student-presentation-relation-substitui-a-view-real-por-uma-versão-legada-divergente-em-8-suítes) | BAIXA | Fixture SQL 'student-presentation-relation' substitui a view real por uma versão legada divergente em 8 suítes | [`tests/gradebook/fixtures/student-presentation-relation.sql:1-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/student-presentation-relation.sql#L1-L10) |
| [TST-029](07-testes.md#tst-029--baixa--import-audit-contract-v1-só-afirma-valores-de-literais-montados-no-próprio-teste) | BAIXA | import-audit-contract-v1 só afirma valores de literais montados no próprio teste | [`tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts:1-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts#L1-L172) |
| [TST-030](07-testes.md#tst-030--baixa--testes-de-importworkbookbatch-duplicados-em-três-arquivos-cada-um-com-seu-próprio-sheetjs-falso) | BAIXA | Testes de importWorkbookBatch duplicados em três arquivos, cada um com seu próprio SheetJS falso | [`tests/gradebook/import-structure/import-structure.test.ts:146-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-structure/import-structure.test.ts#L146-L196) |
| [TST-031](07-testes.md#tst-031--baixa--testes-dependentes-da-ordem-de-execução-no-mesmo-arquivo-estado-pglite-herdado-do-teste-anterior) | BAIXA | Testes dependentes da ordem de execução no mesmo arquivo (estado PGlite herdado do teste anterior) | [`tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts:215-225`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts#L215-L225) |
| [TST-032](07-testes.md#tst-032--baixa--bugs-nos-próprios-testes-ternário-sempre-null-e-assert-condicional-que-pode-nunca-rodar) | BAIXA | Bugs nos próprios testes: ternário sempre null e assert condicional que pode nunca rodar | [`tests/gradebook/import/authoritative-snapshot-862.test.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/authoritative-snapshot-862.test.ts#L30) |
| [TST-033](07-testes.md#tst-033--baixa--ferramental-de-benchmark-dentro-de-testes-de-ci-ramo-legado-morto-consolelog-em-toda-execução-escrita-em-arquivo-e-perfil-baseline) | BAIXA | Ferramental de benchmark dentro de testes de CI: ramo legado morto, console.log em toda execução, escrita em arquivo e perfil 'baseline' | [`tests/gradebook/import/bounded-import-queue.test.ts:535-588`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/bounded-import-queue.test.ts#L535-L588) |
| [TST-034](07-testes.md#tst-034--baixa--oráculos-com-as-regex-antigas-nosonar-rodam-cerca-de-84-mil-iterações-por-ci-para-provar-equivalência-já-verificada) | BAIXA | Oráculos com as regex antigas (NOSONAR) rodam cerca de 84 mil iterações por CI para provar equivalência já verificada | [`tests/gradebook/import/regex-replacements-s8786.test.ts:6-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/regex-replacements-s8786.test.ts#L6-L83) |
| [TST-035](07-testes.md#tst-035--baixa--bootstrap-pglite-do-schema-repetido-em-8-arquivos-do-lote-15-no-repositório-e-atomicity-v11-reimplementa-a-fixture-de-idempotência) | BAIXA | Bootstrap PGlite do schema repetido em 8 arquivos do lote (15 no repositório), e atomicity-v11 reimplementa a fixture de idempotência | [`tests/gradebook/import/relational-import-atomicity-v11.test.ts:86-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-atomicity-v11.test.ts#L86-L180) |
| [TST-036](07-testes.md#tst-036--baixa--relational-import-native-v9-compara-sql-literal-com-quebras-de-linha-e-indentação-e-o-número-exato-de-chamadas) | BAIXA | relational-import-native-v9 compara SQL literal, com quebras de linha e indentação, e o número exato de chamadas | [`tests/gradebook/import/relational-import-native-v9.test.ts:117-209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-native-v9.test.ts#L117-L209) |
| [TST-037](07-testes.md#tst-037--baixa--testes-congelam-que-a-guarda-da-resposta-v9-aceita-qualquer-summary-enquanto-a-ui-lê-summarycommittedwrites-sem-checagem-o-resumo-carrega-cerca-de-19-campos-constantes) | BAIXA | Testes congelam que a guarda da resposta V9 aceita qualquer 'summary', enquanto a UI lê summary.committedWrites sem checagem; o resumo carrega cerca de 19 campos constantes | [`tests/gradebook/import/relational-v10-current-class-filter.test.ts:88-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-v10-current-class-filter.test.ts#L88-L96) |
| [TST-038](07-testes.md#tst-038--baixa--historical-memory-boundary-exige-que-o-arquivo-de-memória-declare-como-autoridade-atual-um-arquivo-que-não-existe) | BAIXA | historical-memory-boundary exige que o arquivo de memória declare como 'autoridade atual' um arquivo que não existe | [`tests/gradebook/integration/historical-memory-boundary-v1.test.ts:29-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/historical-memory-boundary-v1.test.ts#L29-L34) |
| [TST-039](07-testes.md#tst-039--baixa--testes-do-adaptador-postgresql-espalhados-e-redundantes-portas-nativas-json-oid-25-diagnóstico) | BAIXA | Testes do adaptador PostgreSQL espalhados e redundantes (portas nativas, JSON OID 25, diagnóstico) | [`tests/gradebook/integration/retired-d1-boundary-v1.test.ts:80-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/retired-d1-boundary-v1.test.ts#L80-L102) |
| [TST-040](07-testes.md#tst-040--baixa--testes-waveretired-666-comparam-texto-de-código-fonte-e-documentos-históricos-com-asserções-vazias-e-duplicadas) | BAIXA | Testes 'wave'/'retired-666' comparam texto de código-fonte e documentos históricos, com asserções vazias e duplicadas | [`tests/gradebook/integration/wave-17-final-integration.test.ts:29-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-17-final-integration.test.ts#L29-L88) |
| [TST-041](07-testes.md#tst-041--baixa--chave-rsa-2048-gerada-13-vezes-por-execução-e-helper-de-credencial-graph-duplicado) | BAIXA | Chave RSA-2048 gerada 13 vezes por execução e helper de credencial Graph duplicado | [`tests/gradebook/onedrive-sync/links-v1.test.ts:1131-1155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/links-v1.test.ts#L1131-L1155) |
| [TST-042](07-testes.md#tst-042--baixa--teste-do-coordenador-chama-métodos-privados-ligando-o-protótipo-a-um-objeto-falso) | BAIXA | Teste do coordenador chama métodos privados ligando o protótipo a um objeto falso | [`tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts:418-486`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts#L418-L486) |
| [TST-043](07-testes.md#tst-043--baixa--testes-http-de-transporte-v1-aposentado-duplicam-legacy-retirement-1079) | BAIXA | Testes HTTP de transporte V1 aposentado duplicam legacy-retirement-1079 | [`tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts:62-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts#L62-L157) |
| [TST-044](07-testes.md#tst-044--baixa--performance-dashboard-v5-ui-e-o-teste-de-css-do-learning-conferem-classes-regex-de-jsx-e-valores-de-css-em-vez-de-comportamento) | BAIXA | performance-dashboard-v5-ui e o teste de CSS do learning conferem classes, regex de JSX e valores de CSS em vez de comportamento | [`tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:21-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts#L21-L96) |
| [TST-045](07-testes.md#tst-045--baixa--testes-pglite-de-desempenho-reconstroem-o-schema-com-alters-manuais-sem-os-checks-reais-e-repetem-o-mesmo-adaptador) | BAIXA | Testes PGlite de Desempenho reconstroem o schema com ALTERs manuais, sem os CHECKs reais, e repetem o mesmo adaptador | [`tests/gradebook/performance/parallel-recovery-844.test.ts:29-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-recovery-844.test.ts#L29-L83) |
| [TST-046](07-testes.md#tst-046--baixa--cenários-de-para-bn-dec-035-testados-em-dobro-entre-848-e-850-e-o-marcador--de-gradevalue-também) | BAIXA | Cenários de PARA (BN-DEC-035) testados em dobro entre 848 e 850, e o marcador '*' de GradeValue também | [`tests/gradebook/performance/parallel-visibility-848.test.ts:31-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-visibility-848.test.ts#L31-L94) |
| [TST-047](07-testes.md#tst-047--baixa--variável-morta-no-oráculo-de-contagens-852-hasgain--void-hasgain) | BAIXA | Variável morta no oráculo de contagens #852 (hasGain / void hasGain) | [`tests/gradebook/performance/performance-count-proof-852.test.ts:116-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-count-proof-852.test.ts#L116-L123) |
| [TST-048](07-testes.md#tst-048--baixa--teste-de-recusa-de-1010-pares-e-orçamento-de-2-mb-repetidos-entre-arquivos-de-desempenho) | BAIXA | Teste de recusa de 1.010 pares e orçamento de 2 MB repetidos entre arquivos de Desempenho | [`tests/gradebook/performance/relational-performance-bounds-v2.test.ts:93-109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-bounds-v2.test.ts#L93-L109) |
| [TST-049](07-testes.md#tst-049--baixa--storage-runtime-boundary-v1testts-é-inteiramente-redundante-config-texto-do-seletor-e-documentação) | BAIXA | storage-runtime-boundary-v1.test.ts é inteiramente redundante (config, texto do seletor e documentação) | [`tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts:10-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts#L10-L38) |
| [TST-050](07-testes.md#tst-050--baixa--current-cross-schema-indexes-v1testts-repete-literalmente-current-gradebook-schema-v1testts99-118) | BAIXA | current-cross-schema-indexes-v1.test.ts repete literalmente current-gradebook-schema-v1.test.ts:99-118 | [`tests/gradebook/postgres-schema/current-cross-schema-indexes-v1.test.ts:16-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-schema/current-cross-schema-indexes-v1.test.ts#L16-L35) |
| [TST-051](07-testes.md#tst-051--baixa--postgres-production-schema-v1testts-valida-a-migration-streamsversions-aposentada-em-vez-de-proteger-sua-imutabilidade) | BAIXA | postgres-production-schema-v1.test.ts valida a migration streams/versions aposentada em vez de proteger sua imutabilidade | [`tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts:56-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts#L56-L117) |
| [TST-052](07-testes.md#tst-052--baixa--testes-que-leem-código-fonte-ou-executam-git-grep-em-vez-de-testar-comportamento-inclui-a-confirmação-do-reset-irreversível-sem-teste-de-ui) | BAIXA | Testes que leem código-fonte ou executam git grep em vez de testar comportamento (inclui a confirmação do reset irreversível, sem teste de UI) | [`tests/gradebook/settings/year-reset-http-ui-v1.test.ts:128-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-http-ui-v1.test.ts#L128-L146) |
| [TST-053](07-testes.md#tst-053--baixa--source-contract-v1testts-tem-asserts-tautológicos-e-a-matriz-de-testes-ainda-descreve-01-como-zero-oficial-ao-contrário-do-comportamento-837) | BAIXA | source-contract-v1.test.ts tem asserts tautológicos, e a matriz de testes ainda descreve 0,1 como zero oficial, ao contrário do comportamento #837 | [`tests/gradebook/source-contract/source-contract-v1.test.ts:58-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/source-contract/source-contract-v1.test.ts#L58-L161) |
| [TST-054](07-testes.md#tst-054--baixa--testes-e-documento-de-resiliência-descrevem-cadência-e-leitura-por-aviso-que-o-adm-mantém-desligadas-admin_automatic_reads_v1--false) | BAIXA | Testes e documento de resiliência descrevem cadência e leitura por aviso que o ADM mantém desligadas (ADMIN_AUTOMATIC_READS_V1 = false) | [`tests/live-data/read-resilience-839.test.ts:25-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/read-resilience-839.test.ts#L25-L48) |
| [TST-055](07-testes.md#tst-055--baixa--esperas-em-tempo-real-deixam-testes-lentos-e-uma-margem-curta-pode-falhar-com-a-ci-carregada) | BAIXA | Esperas em tempo real deixam testes lentos e uma margem curta pode falhar com a CI carregada | [`tests/mobile-navigation-v1.test.tsx:17-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/mobile-navigation-v1.test.tsx#L17-L73) |
| [TST-056](07-testes.md#tst-056--baixa--matriz-de-origemcookie-do-monitoramento-repetida-em-quatro-arquivos-http-que-passam-pelo-mesmo-handler-e-pelo-mesmo-guarda) | BAIXA | Matriz de origem/cookie do monitoramento repetida em quatro arquivos HTTP que passam pelo mesmo handler e pelo mesmo guarda | [`tests/observability/system-health-history-http-v1.test.ts:99-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/system-health-history-http-v1.test.ts#L99-L111) |
| [TST-057](07-testes.md#tst-057--baixa--platform-navigation-v2-fixa-por-regex-de-código-fonte-o-comportamento-que-já-é-testado-em-runtime) | BAIXA | platform-navigation-v2 fixa por regex de código-fonte o comportamento que já é testado em runtime | [`tests/platform-navigation-v2.test.ts:127-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-navigation-v2.test.ts#L127-L163) |
| [TST-058](07-testes.md#tst-058--baixa--platform-session-settings-uitestts-só-compara-texto-de-pagestsx-e-fixa-uma-frase-explicativa-de-interface) | BAIXA | platform-session-settings-ui.test.ts só compara texto de pages.tsx e fixa uma frase explicativa de interface | [`tests/platform-session-settings-ui.test.ts:6-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-session-settings-ui.test.ts#L6-L19) |
| [TST-059](07-testes.md#tst-059--baixa--asserts-lápide-sobre-textos-rotas-e-mocks-que-não-existem-mais-em-lugar-nenhum-e-por-isso-não-podem-falhar) | BAIXA | Asserts 'lápide' sobre textos, rotas e mocks que não existem mais em lugar nenhum e por isso não podem falhar | [`tests/platform-settings-and-navigation-1287.test.tsx:123-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L123-L140) |
| [TST-060](07-testes.md#tst-060--baixa--identity-migration-v1-cria-e-valida-a-tabela-aposentada-student_portalprofile_photo-sharepoint) | BAIXA | identity-migration-v1 cria e valida a tabela aposentada student_portal.profile_photo (SharePoint) | [`tests/student-identity/identity-migration-v1.test.ts:73-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/identity-migration-v1.test.ts#L73-L77) |
| [TST-061](07-testes.md#tst-061--baixa--teste-por-regex-no-texto-fonte-congela-três-construções-idênticas-de-photostoragev1-com-cache) | BAIXA | Teste por regex no texto-fonte congela três construções idênticas de PhotoStorageV1 com cache | [`tests/student-photos/adm-photo-cache-v1.test.ts:5-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/adm-photo-cache-v1.test.ts#L5-L18) |
| [TST-062](07-testes.md#tst-062--baixa--cabeçalho-webp-sintético-copiado-em-três-arquivos-de-teste) | BAIXA | Cabeçalho WebP sintético copiado em três arquivos de teste | [`tests/student-photos/codec-proof/guards.test.ts:13-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/codec-proof/guards.test.ts#L13-L25) |
| [TST-063](07-testes.md#tst-063--baixa--rejeições-verificadas-de-forma-genérica-tothrowtobedefined-onde-o-código-lança-erro-específico) | BAIXA | Rejeições verificadas de forma genérica (toThrow()/toBeDefined()) onde o código lança erro específico | [`tests/student-photos/edit-service-v1.test.ts:328-349`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/edit-service-v1.test.ts#L328-L349) |
| [TST-064](07-testes.md#tst-064--baixa--panel-retry-e-panel-review-duplicam-mocks-fixture-e-o-mesmo-fluxo-de-remoção) | BAIXA | panel-retry e panel-review duplicam mocks, fixture e o mesmo fluxo de remoção | [`tests/student-photos/panel-retry-v1.test.tsx:8-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/panel-retry-v1.test.tsx#L8-L85) |
| [TST-065](07-testes.md#tst-065--baixa--política-e-contexto-do-self-copiados-três-vezes-em-dois-arquivos-de-teste-com-cast-as-unknown-as) | BAIXA | Política e contexto do Self copiados três vezes em dois arquivos de teste, com cast as unknown as | [`tests/student-portal/academic/approved-recovery-848.test.ts:152-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/academic/approved-recovery-848.test.ts#L152-L304) |
| [TST-066](07-testes.md#tst-066--baixa--photo-fetch-runtime-1119-está-na-suíte-postgresql-não-usa-banco-e-testa-um-script-inline-de-upload-sharepoint-que-não-existe-mais) | BAIXA | photo-fetch-runtime-1119 está na suíte PostgreSQL, não usa banco e testa um script inline de upload SharePoint que não existe mais | [`tests/student-portal/admin/photo-fetch-runtime-1119.postgres.ts:17-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-fetch-runtime-1119.postgres.ts#L17-L82) |
| [TST-067](07-testes.md#tst-067--baixa--publication-reliability-atribui-ao-leitor-de-publicação-de-produção-uma-barreira-de-ano-que-só-o-modo-com-publicação-por-escopo-desligada-tem) | BAIXA | publication-reliability atribui ao leitor de publicação de produção uma barreira de ano que só o modo com publicação por escopo desligada tem | [`tests/student-portal/admin/publication-reliability.postgres.ts:107-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/publication-reliability.postgres.ts#L107-L131) |
| [TST-068](07-testes.md#tst-068--baixa--suíte-read-cases-v2-roda-em-pglite-e-em-postgresql-nativo-incluindo-o-cenário-de-5001-contas-25-s-e-há-um-teste-trivial-de-select-1) | BAIXA | Suíte read-cases-v2 roda em PGlite e em PostgreSQL nativo, incluindo o cenário de 5.001 contas (~25 s), e há um teste trivial de 'SELECT 1' | [`tests/student-portal/admin/read-v2.test.ts:33-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-v2.test.ts#L33-L44) |
| [TST-069](07-testes.md#tst-069--baixa--rls-859-asserções-sempre-verdadeiras-count--0-arrayisarray-não-detectam-linhas-ocultadas-por-rls) | BAIXA | rls-859: asserções sempre verdadeiras (count >= 0, Array.isArray) não detectam linhas ocultadas por RLS | [`tests/student-portal/admin/rls-859.postgres.ts:177-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/rls-859.postgres.ts#L177-L201) |
| [TST-070](07-testes.md#tst-070--baixa--testes-de-nascimento-cobrem-só-o-escritor-legado-da-fixture-que-a-produção-recusa) | BAIXA | Testes de nascimento cobrem só o escritor legado da fixture, que a produção recusa | [`tests/student-portal/birth-year/birth-year-service-v1.test.ts:1-412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/birth-year-service-v1.test.ts#L1-L412) |
| [TST-071](07-testes.md#tst-071--baixa--codecs-v1testts-testa-só-bibliotecas-de-terceiros-já-cobertas-via-código-do-produto) | BAIXA | codecs-v1.test.ts testa só bibliotecas de terceiros, já cobertas via código do produto | [`tests/student-portal/frontend-foundation/codecs-v1.test.ts:1-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/codecs-v1.test.ts#L1-L34) |
| [TST-072](07-testes.md#tst-072--baixa--suítes-compostas-com-postgresql-repetem-provas-de-assetsfronteiras-e-de-sessão-ausente) | BAIXA | Suítes compostas com PostgreSQL repetem provas de assets/fronteiras e de sessão ausente | [`tests/student-portal/frontend-integration/composition.postgres.ts:337-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/composition.postgres.ts#L337-L360) |
| [TST-073](07-testes.md#tst-073--baixa--harness-diagnostics-v1testts-testa-infraestrutura-de-teste-e-duplica-o-cálculo-de-percentis) | BAIXA | harness-diagnostics-v1.test.ts testa infraestrutura de teste e duplica o cálculo de percentis | [`tests/student-portal/load/harness-diagnostics-v1.test.ts:9-432`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-diagnostics-v1.test.ts#L9-L432) |
| [TST-074](07-testes.md#tst-074--baixa--asserção-nottoequalarraycontaining-não-detecta-campos-proibidos) | BAIXA | Asserção 'not.toEqual(arrayContaining)' não detecta campos proibidos | [`tests/student-portal/observability/maintenance-health-v1.test.ts:61-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/observability/maintenance-health-v1.test.ts#L61-L63) |
| [TST-075](07-testes.md#tst-075--baixa--integration-acl-v1testts-repete-a-montagem-de-migrations-v1testts-e-parte-da-checagem-de-privilégios) | BAIXA | integration-acl-v1.test.ts repete a montagem de migrations-v1.test.ts e parte da checagem de privilégios | [`tests/student-portal/persistence/integration-acl-v1.test.ts:8-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/integration-acl-v1.test.ts#L8-L79) |
| [TST-076](07-testes.md#tst-076--baixa--live-outbox-v1testts-duplica-live-coverage-839testts-mesmo-banco-e-mesmos-roteamentos) | BAIXA | live-outbox-v1.test.ts duplica live-coverage-839.test.ts (mesmo banco e mesmos roteamentos) | [`tests/student-portal/persistence/live-outbox-v1.test.ts:1-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/live-outbox-v1.test.ts#L1-L131) |
| [TST-077](07-testes.md#tst-077--baixa--testes-que-não-exercitam-código-do-produto-ou-repetem-validação-já-coberta) | BAIXA | Testes que não exercitam código do produto ou repetem validação já coberta | [`tests/student-portal/photos/portrait-client-v1.test.ts:28-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/photos/portrait-client-v1.test.ts#L28-L61) |
| [TST-078](07-testes.md#tst-078--baixa--capacity-1095workerdts-e-review-1097workerdts-são-o-mesmo-teste-com-outro-nome-de-rpc) | BAIXA | capacity-1095.workerd.ts e review-1097.workerd.ts são o mesmo teste com outro nome de RPC | [`tests/student-portal/runtime/capacity-1095.workerd.ts:1-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/capacity-1095.workerd.ts#L1-L64) |
| [TST-079](07-testes.md#tst-079--baixa--teste-de-600-sockets-tem-asserção-de-tempo-redundante-e-promete-verificar-leituras-de-banco-que-não-verifica) | BAIXA | Teste de 600 sockets tem asserção de tempo redundante e promete verificar leituras de banco que não verifica | [`tests/student-portal/runtime/live-updates.workerd.ts:187-226`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-updates.workerd.ts#L187-L226) |
| [TST-080](07-testes.md#tst-080--baixa--bloco-historical-owner-fixture-birth-cas-and-pin-invalidation-testa-apenas-a-fixture-de-teste-não-código-de-produção) | BAIXA | Bloco 'historical owner fixture birth CAS and PIN invalidation' testa apenas a fixture de teste, não código de produção | [`tests/student-portal/runtime/migrations.postgres.ts:1521-1641`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L1521-L1641) |
| [TST-081](07-testes.md#tst-081--baixa--anonymous-peer-qr-revisao-e-logout-and-anonymous-limit-revisao-duplicam-o-helper-portalenvcontador-e-a-mesma-asserção-de-ipv4-mapeado) | BAIXA | anonymous-peer-qr-revisao e logout-and-anonymous-limit-revisao duplicam o helper portalEnv/contador e a mesma asserção de IPv4 mapeado | [`tests/student-portal/security/anonymous-peer-qr-revisao.test.ts:15-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/anonymous-peer-qr-revisao.test.ts#L15-L149) |
| [TST-082](07-testes.md#tst-082--baixa--security-outbox-1102testts-pglite-é-cópia-literal-da-suíte-nativa-adminsecurity-outbox-1102postgrests) | BAIXA | security-outbox-1102.test.ts (PGlite) é cópia literal da suíte nativa admin/security-outbox-1102.postgres.ts | [`tests/student-portal/security/security-outbox-1102.test.ts:1-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/security-outbox-1102.test.ts#L1-L124) |
| [TST-083](07-testes.md#tst-083--baixa--smokecompositionpostgrests-depende-do-esquema-e-do-estado-deixados-por-migrationspostgrests-em-outra-execução-do-vitest) | BAIXA | smoke/composition.postgres.ts depende do esquema e do estado deixados por migrations.postgres.ts em outra execução do vitest | [`tests/student-portal/smoke/composition.postgres.ts:62-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/smoke/composition.postgres.ts#L62-L83) |
| [TST-084](07-testes.md#tst-084--baixa--testes-de-layout-comparam-regex-sobre-o-texto-do-css-parte-já-é-coberta-com-o-css-real-em-navigation-822) | BAIXA | Testes de layout comparam regex sobre o texto do CSS; parte já é coberta com o CSS real em navigation-822 | [`tests/student-portal/ui-quality/layout-819.test.ts:5-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/layout-819.test.ts#L5-L37) |
| [TST-085](07-testes.md#tst-085--baixa--testes-de-ui-de-studentbulkv1-criam-e-descartam-um-controller-que-o-componente-nunca-usa) | BAIXA | Testes de UI de StudentBulkV1 criam e descartam um controller que o componente nunca usa | [`tests/student-portal/ui/accounts/student-bulk-v1.test.tsx:336-496`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/student-bulk-v1.test.tsx#L336-L496) |
| [TST-086](07-testes.md#tst-086--baixa--mesmo-cenário-pagehidepageshow-de-usestudentsessionv1-testado-em-três-arquivos) | BAIXA | Mesmo cenário pagehide→pageshow de useStudentSessionV1 testado em três arquivos | [`tests/student-portal/ui/auth/student-auth-v1.test.ts:282-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-auth-v1.test.ts#L282-L306) |
| [TST-087](07-testes.md#tst-087--baixa--espera-real-de-13-s-e-150-ms-no-afterall-em-student-auth-v1testts) | BAIXA | Espera real de 1,3 s (e 150 ms no afterAll) em student-auth-v1.test.ts | [`tests/student-portal/ui/auth/student-auth-v1.test.ts:333-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-auth-v1.test.ts#L333-L360) |
| [TST-088](07-testes.md#tst-088--baixa--continuous-819-testa-defaults-de-collectcursorpagesv1-orçamento-de-20-páginas-que-a-produção-nunca-usa) | BAIXA | continuous-819 testa defaults de collectCursorPagesV1 (orçamento de 20 páginas) que a produção nunca usa | [`tests/student-portal/ui/continuous-819.test.tsx:70-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/continuous-819.test.tsx#L70-L77) |
| [TST-089](07-testes.md#tst-089--baixa--teste-do-qr-promete-cannot-export-after-expiry-mas-não-tem-nenhuma-asserção-sobre-o-download) | BAIXA | Teste do QR promete 'cannot export after expiry' mas não tem nenhuma asserção sobre o download | [`tests/student-portal/ui/credentials/qr-operation-v1.test.ts:198-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/qr-operation-v1.test.ts#L198-L215) |
| [TST-090](07-testes.md#tst-090--baixa--testes-das-composições-do-servidor-frequência-horário-ocorrências-repetem-60-linhas-de-vimock-estão-em-testsui-e-não-verificam-o-snapshot-somente-leitura) | BAIXA | Testes das composições do servidor (frequência, horário, ocorrências) repetem ~60 linhas de vi.mock, estão em tests/…/ui e não verificam o snapshot somente-leitura | [`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:7-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L7-L70) |
| [TST-091](07-testes.md#tst-091--baixa--estado-global-vaza-entre-testes-e-cria-dependência-de-ordem-showschedule-relógio-do-portal-datenow) | BAIXA | Estado global vaza entre testes e cria dependência de ordem (showSchedule, relógio do Portal, Date.now) | [`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:74-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L74-L77) |
| [TST-092](07-testes.md#tst-092--baixa--testes-que-esperam-tempo-real-1-s-de-retry-after-300-ms-120-ms-e-timeouts-ampliados-que-tornam-as-falhas-lentas) | BAIXA | Testes que esperam tempo real (1 s de Retry-After, 300 ms, 120 ms) e timeouts ampliados que tornam as falhas lentas | [`tests/student-portal/ui/publication/student-publication-v1.test.ts:323-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/student-publication-v1.test.ts#L323-L369) |
| [TST-093](07-testes.md#tst-093--baixa--one-preview-v3-valida-a-prévia-do-portal-por-regex-sobre-o-código-fonte-e-o-nome-do-segundo-teste-contradiz-a-asserção) | BAIXA | one-preview-v3 valida a prévia do Portal por regex sobre o código-fonte, e o nome do segundo teste contradiz a asserção | [`tests/student-portal/ui/redesign/one-preview-v3.test.ts:6-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/one-preview-v3.test.ts#L6-L29) |

## Achados

### TST-001 · MÉDIA · Teste de fuso da coleta depende do relógio: o caminho de rejeição só roda entre 00:00 e 06:59 de Brasília

| Campo | Valor |
|---|---|
| Local | [`tests/attendance/postgres-v2.test.ts:185-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L185-L224) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |

**Evidência**

`````ts
188        `SELECT (clock_timestamp() AT TIME ZONE 'America/Sao_Paulo')::date::text AS base,
189        (clock_timestamp() AT TIME ZONE 'Pacific/Kiritimati')::date::text AS ahead,
190        (clock_timestamp() AT TIME ZONE 'Pacific/Pago_Pago')::date::text AS behind`,
193    const ahead = clock!.ahead > clock!.base;
194    const zone = ahead ? 'Pacific/Kiritimati' : 'Pacific/Pago_Pago';
...
220    if (ahead)
221      await expect(service.execute(input, actor)).resolves.toMatchObject({ state: 'committed' });
222    else
223      await expect(service.execute(input, actor)).rejects.toMatchObject({ code: 'source-invalid' });
`````

**Problema**

Kiritimati é UTC+14 e São Paulo UTC-3: a data de Kiritimati só passa à frente quando são 07:00 ou mais em São Paulo. Por isso, de 07:00 a 23:59 o teste roda apenas o ramo 'aceita' (zona Kiritimati), e o ramo 'rejeita data civil futura no fuso configurado' (Pago Pago) só é exercitado se o CI rodar entre 00:00 e 06:59. Na prática, a rejeição por fuso (B4, regra central da frequência da escola em America/Bahia) fica sem teste na maioria das execuções, e um defeito nesse ramo passaria verde em PRs diurnos.

**Correção necessária (passo a passo, linha a linha)**

Torne os dois ramos determinísticos no mesmo teste, usando o fato de Kiritimati estar sempre 25 h à frente de Pago Pago (a data de Kiritimati é sempre posterior à de Pago Pago):
1) Leia uma vez `ahead` (data de Kiritimati).
2) Caso aceito: `save-settings` com timezone 'Pacific/Kiritimati' e expectedRevision 0, depois `collection({ observedAt: new Date(Date.now()-5000).toISOString(), rosterComplete: false, coverage: [{ recordKey: 'r1', date: clock.ahead, slots: [1], complete: false }], marks: [] })` => `resolves.toMatchObject({ state: 'committed' })`.
3) Caso rejeitado: `save-settings` com timezone 'Pacific/Pago_Pago' e expectedRevision 1 (revisão incrementada no passo 2), a mesma data `clock.ahead` e `expectedRevision: 1` na coleta => `rejects.toMatchObject({ code: 'source-invalid' })`.
Remova as linhas 193-195 e o if/else 220-223. Para validar, rode o arquivo duas vezes, com `TZ=UTC` e com o relógio do sistema; o resultado não deve depender da hora.

**Ganho**

A rejeição de data civil futura pelo fuso configurado passa a ser testada em toda execução, e não só de madrugada.

**Risco / cuidados da correção**

Baixo. Confira se a segunda coleta precisa de outro sourceVersion para não cair em idempotência.

---

### TST-002 · MÉDIA · Teste de vazamento do dry-run Entra passa mesmo quando nada falha: o erro-sentinela é capturado pelo próprio catch

| Campo | Valor |
|---|---|
| Local | [`tests/entra/maintenance-plan.test.ts:259-277`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/maintenance-plan.test.ts#L259-L277) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/entra/operations-audit.test.ts:697-708`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/operations-audit.test.ts#L697-L708) (try/catch sem expect.assertions: se a segunda chamada resolver, as asserções nem rodam. Hoje está coberto pela asserção .rejects das linhas 682-695, mas o bloco é redundante e pode ser removido) |

**Evidência**

`````ts
264    try {
265      await buildMaintenancePlan({ accessToken: TOKEN, ... fetcher });
272      throw new Error('Expected maintenance plan to fail');
273    } catch (error) {
274      expect(String(error)).not.toContain(TOKEN);
275      expect(String(error)).not.toContain('MUST-NOT-LEAK');
276    }
`````

**Problema**

Se `buildMaintenancePlan` passar a resolver em vez de rejeitar (por exemplo, numa regressão que ignore o 403 ou devolva um plano parcial), o `throw new Error('Expected maintenance plan to fail')` acontece dentro do `try` e é capturado pelo mesmo `catch`. Aí `String(error)` vale 'Error: Expected maintenance plan to fail', que não contém TOKEN nem 'MUST-NOT-LEAK', e o teste passa. Ou seja, o teste não prova que o dry-run falha fechado nem que o erro é o sanitizado. Os testes equivalentes no mesmo diretório não têm essa falha porque checam o tipo do erro: maintenance-rotate.test.ts:285 usa `toBeInstanceOf(MaintenanceRotationError)` e validate-runtime-credential.test.ts:199 usa `toBeInstanceOf(ExactRuntimeCredentialError)`, o que reprova o sentinela.

**Correção necessária (passo a passo, linha a linha)**

Em tests/entra/maintenance-plan.test.ts:259-277, troque o try/catch por uma asserção de rejeição explícita.
ANTES (264-276): `try { await buildMaintenancePlan({...}); throw new Error('Expected maintenance plan to fail'); } catch (error) { expect(String(error)).not.toContain(TOKEN); ... }`
DEPOIS:
```ts
const error = await buildMaintenancePlan({ accessToken: TOKEN, maintenanceClientId: MAINTENANCE_CLIENT_ID, webApplicationObjectId: WEB_OBJECT_ID, graphApplicationObjectId: GRAPH_OBJECT_ID, fetcher }).then(() => null, (cause: unknown) => cause);
expect(error).toBeInstanceOf(EntraMaintenancePlanError);
expect(error).toMatchObject({ status: 403 });
expect(String(error)).not.toContain(TOKEN);
expect(String(error)).not.toContain('MUST-NOT-LEAK');
```
Na linha 3, acrescente `EntraMaintenancePlanError` ao import (a classe já é exportada em scripts/entra/maintenance-plan.ts:94 e hoje nenhum arquivo a importa). Pela leitura de scripts/entra/maintenance-plan.ts:138-140, o 403 na primeira chamada gera `new EntraMaintenancePlanError(stage, 403)`. Para validar, rode só este arquivo de teste e confira que ele reprova ao trocar temporariamente o fetcher por `json({ value: [] })`.

**Ganho**

O teste passa a detectar regressão no tratamento sanitizado de erros do Graph em um script que usa token de manutenção com Application.ReadWrite.OwnedBy. Também dá uso à classe exportada EntraMaintenancePlanError, hoje sem importador.

**Risco / cuidados da correção**

Nenhum para a produção. Só o teste muda.

---

### TST-003 · MÉDIA · 294 linhas idênticas de fixture e harness duplicadas entre os dois testes de UI do Conselho V3, com espera real de 20 ms a cada interação

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:12-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts#L12-L305) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:14-307`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L14-L307) (cópia idêntica)<br>[`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:252-263`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L252-L263) (settle/waitFor com setTimeout 20 ms) |

**Evidência**

`````ts
`diff <(sed -n 12,305p relational-council-review-fixes-v3.test.ts) <(sed -n 14,307p relational-council-ui-v3.test.ts)` => IDENTICAL

250 async function settle() {
251   await act(async () => {
252     await new Promise((resolve) => setTimeout(resolve, 20));
253   });
254 }
255 async function waitFor(predicate: () => boolean) {
256   for (let attempt = 0; attempt < 100; attempt++) {
257     if (predicate()) return;
258     await settle();
`````

**Problema**

Os dois arquivos repetem byte a byte `grade`, `student`, `nonEligible`, `workspace()`, o `fetchMock` que simula open/decision/vote, os beforeEach/afterEach com stubs de matchMedia e ResizeObserver, e os helpers `settle`, `waitFor`, `mount`, `select`, `click` e `fill`. Qualquer mudança no contrato do Conselho V3 ou no comportamento do mock tem de ser feita duas vezes, e um lado pode divergir sem ninguém notar. Além disso, `settle()` dorme 20 ms reais em cada `select`/`click`/`fill` e em cada volta do `waitFor` caseiro (até 100 voltas, ou 2 s). O resultado é tempo real desperdiçado e testes sensíveis à carga da máquina de CI, quando o repositório já usa `waitFor` do @testing-library em outros lugares (centers-retirement-v1.test.tsx:4).

**Correção necessária (passo a passo, linha a linha)**

1) Crie tests/gradebook/council-v3/council-page-harness-v3.ts. O nome não termina em .test.ts, então o vitest não o coleta. Mova para ele as linhas 12-305 de relational-council-review-fixes-v3.test.ts, exportando `grade`, `student`, `nonEligible`, `workspace` e uma função `setupCouncilPageV3()` que registra o beforeEach/afterEach e devolve `{ host: () => host, requests: () => requests, fetchMock: () => fetchMock, getCurrent: () => current, setCurrent: (w) => { current = w; }, mount, select, click, fill, waitFor, reply }`. O `setCurrent` é necessário porque `decidedElsewhere()` (review-fixes:389-408) reatribui `current`.
2) Em relational-council-review-fixes-v3.test.ts, troque as linhas 12-305 por `const page = setupCouncilPageV3();` e ajuste os usos (`requests` -> `page.requests()`, `current = workspace(...)` -> `page.setCurrent(workspace({...page.getCurrent(), ...}))`).
3) Em relational-council-ui-v3.test.ts, troque as linhas 14-307 pelo mesmo import. As linhas 1-13 e 309-397 ficam.
4) No harness, troque `settle()` por `await act(async () => {})` e o `waitFor` caseiro por `waitFor` de '@testing-library/react' (antes: loop de 100 x 20 ms; depois: `await waitFor(() => expect(predicate()).toBe(true))`).
Para validar, rode os dois arquivos e compare o tempo antes e depois. `wc -l` deve cair cerca de 290 linhas.

**Ganho**

Cerca de 290 linhas a menos, um único ponto de manutenção do mock do Conselho e menos espera real nos testes de UI.

**Risco / cuidados da correção**

Baixo. A troca do sleep real por act/waitFor pode expor dependência de timing do HeroUI Select. Se acontecer, mantenha um `await new Promise(r => setTimeout(r, 0))` dentro do act.

---

### TST-004 · MÉDIA · Testes F9 leem o código-fonte e fixam strings de implementação e textos explicativos de erro, contra a regra #846 e duplicando testes de comportamento

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:68-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts#L68-L114) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts:58-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts#L58-L63) (lê o fonte do contrato para achar 'presentes !== value.favoraveis + value.contrarios')<br>[`tests/attendance/collection-events-source-lineage-v2.test.ts:53-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/collection-events-source-lineage-v2.test.ts#L53-L54) e 111 (fixam o texto SQL 'DISTINCT ON(p.record_key,...' e 'b.class_id<>$2')<br>[`tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts#L23) (fixa a frase 'a próxima importação tira o problema da lista') |

**Evidência**

`````ts
77    expect(shell).toContain('tabIndex={selected ? 0 : -1}');
78    expect(shell).toContain("event.key !== 'ArrowLeft'");
79    expect(shell).toContain("event.key === 'ArrowRight'");
...
92    expect(notesPage).toContain(
93      'O carregamento desta área falhou isoladamente. O restante do Centro continua disponível.',
94    );
...
97    expect(shell).toContain(
98      'Esta experiência falhou isoladamente. As demais áreas do Banco continuam disponíveis.',
99    );
...
110    expect(shell).toContain('max-w-full');
111    expect(shell).toContain('overflow-x-auto');
`````

**Problema**

Os blocos das linhas 68-85, 87-103 e 105-114 não exercitam comportamento: comparam trechos literais de src/platform/gradebook-workspace-shell.tsx, notes-page.tsx e styles.css. Qualquer refatoração equivalente quebra o teste, como trocar a ordem do `if` de teclado, extrair o handler ou trocar uma classe Tailwind. Ao mesmo tempo, o teste não detectaria um bug real se a string continuasse no arquivo. A navegação por teclado já é testada por renderização em centers-retirement-v1.test.tsx:124-140 (ArrowRight/End/Home). As linhas 92-99 ainda obrigam o código a manter duas frases de justificativa técnica ('falhou isoladamente... continua disponível'), exatamente o tipo de texto que a regra #846 do AGENTS.md manda evitar. Assim, aplicar a regra ou reutilizar o AreaErrorBoundaryV1 (que já envolve o Banco em src/platform/pages.tsx:315-317) quebra o teste.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts, apague os `it` das linhas 68-85 (strings de ARIA/teclado, já cobertas por render em tests/gradebook/centers-retirement-v1.test.tsx:124-140), 87-103 (textos dos boundaries) e 105-114 (classes CSS). Mantenha 37-66 (code splitting) e 117-176 (guardas de privacidade/no-store/auth), que protegem propriedades difíceis de testar por render.
2) Para manter a cobertura do isolamento de falha, acrescente em tests/gradebook/centers-retirement-v1.test.tsx um teste que mocka '../../src/features/gradebook/audit-workspace/gradebook-audit-surface' para lançar erro, seleciona a aba 'Auditoria' e espera `screen.getByRole('button', { name: 'Voltar à Importação' })`, sem fixar a frase explicativa.
3) Com os textos liberados, o responsável pode enxugar as frases de src/platform/notes-page.tsx:42 e gradebook-workspace-shell.tsx:193 conforme a #846, em PR próprio.
4) Pelo mesmo motivo, troque em tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts:58-63 a leitura do fonte por comportamento: `expect(relationalCouncilResponseSchemaV3.safeParse(respostaComVoto({ favoraveis: 2, contrarios: 2, presentes: 3 })).success).toBe(false)`. A regra está em shared/gradebook-contracts/council/relational-council-v3.ts:152-156.
Para validar, rode os dois arquivos alterados.

**Ganho**

Refatorações do shell e a limpeza de textos pedida pela #846 deixam de quebrar testes sem relação com comportamento. A cobertura vira comportamental e deixa de ser textual.

**Risco / cuidados da correção**

Baixo. O teste novo de boundary precisa do mock correto do import dinâmico (o arquivo já mocka esse módulo nas linhas 24-26).

---

### TST-005 · MÉDIA · Laboratório de 'leitor candidato' testa um acessor denso que a produção nunca adotou, reescrevendo o fonte de produção por regex a cada execução

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/fixtures/reader-candidate-v1.ts:14-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/reader-candidate-v1.ts#L14-L117) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/gradebook/import/workbook-reader-equivalence-v1.test.ts:8-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-equivalence-v1.test.ts#L8-L20)<br>[`tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts#L7),22-25,36-57,78-87<br>[`tests/gradebook/fixtures/worksheet-cell-access-v1.ts:1-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/worksheet-cell-access-v1.ts#L1-L42) |

**Evidência**

`````ts
14 function removeFunction(source: string, name: string, path: string): string {
15   const expression = new RegExp(`^function ${name}\\([\\s\\S]*?^}\\r?\\n?`, 'gm');
...
29     const withoutCell = removeFunction(source, 'cellAt', path);
30     const adapted = removeFunction(withoutCell, 'a1Coordinates', path);
31     return `import { a1CoordinatesV1 as a1Coordinates, worksheetCellAtV1 as cellAt } from './worksheet-cell-access-v1';\n${adapted}`;
...
42   const { build } = createRequire(import.meta.url)('esbuild') as typeof import('esbuild');
...
86   const { stdout: contents } = await promisify(execFile)(process.execPath, ['--experimental-strip-types', '--input-type=module', '--eval', script], ...);
...
92   runInNewContext(contents, { module, exports: module.exports, File, ... });

Produção: src/features/gradebook/import/spreadsheet-recognizer.ts:247-250 `function cellAt(sheet, address) { const value = sheet[address]; ... }` (só esparso); `grep -rn dense src/features/gradebook/import` => nada.
`````

**Problema**

A fixture abre um subprocesso Node, empacota o leitor com esbuild, apaga por regex as funções `cellAt`/`a1Coordinates` (spreadsheet-recognizer.ts) e `cell` (master-relation-v9.ts) da produção e injeta `worksheet-cell-access-v1`. Esse acessor existe só em tests/gradebook/fixtures e lê planilhas densas ('!data'). A produção nunca lê em modo denso (não há 'dense' em src/features/gradebook/import), então os casos D1/S1 de workbook-reader-real-codecs-v1.test.ts e todo o workbook-reader-equivalence-v1.test.ts (que usa só o candidato) verificam código que não roda em produção. O custo aparece em todo `npm test`: subprocesso, bundle e VM. O laboratório também amarra a forma do código de produção: se `cellAt` virar arrow function, ganhar `export` ou mudar de nome, `removeFunction` lança 'Expected one original cellAt' sem que nada tenha mudado no comportamento. E depende de esbuild, que não é dependência declarada (ver achado próprio).

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável, com duas saídas mínimas:
(A) Remover o laboratório, recomendado enquanto a leitura densa não for adotada:
1. Em tests/gradebook/import/workbook-reader-equivalence-v1.test.ts:8 e 17-20, troque `loadCandidateReaderV1()` por `import { readWorkbookData } from '../../../src/features/gradebook/import/workbook-reader'`. Remova os casos que usam `densifyFixtureV1` (dependem do acessor denso).
2. Em tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts, remova as variantes 'S1'/'D1' (linhas 36-57 e 92-111) e a comparação densa das linhas 78-87, mantendo a leitura S0 e as asserções de dimensões e idempotência.
3. Apague tests/gradebook/fixtures/reader-candidate-v1.ts, tests/gradebook/fixtures/worksheet-cell-access-v1.ts e tests/gradebook/import/worksheet-cell-access-v1.test.ts. Ajuste tests/gradebook/fixtures/workbook-reader-equivalence-v1.ts:12, que importa o acessor, removendo `densifyFixtureV1`.
(B) Adotar o acessor: mova worksheet-cell-access-v1.ts para src/features/gradebook/import/, importe-o em spreadsheet-recognizer.ts e master-relation-v9.ts no lugar de `cellAt`/`cell`, e teste a produção diretamente, apagando reader-candidate-v1.ts.
Para validar: `npx vitest run tests/gradebook/import` e `npm run typecheck`.

**Ganho**

Elimina um subprocesso com bundle esbuild por arquivo de teste a cada CI e remove a dependência da forma textual do código de produção. Os testes passam a cobrir o leitor que realmente roda.

**Risco / cuidados da correção**

Médio. A opção A reduz a cobertura do modo denso, que só importa se a leitura densa for adotada. A opção B muda código de produção do importador homologado e exige uma issue [BN] própria.

---

### TST-006 · MÉDIA · Testes continuam exercitando o leitor 'denso' (D1/S1), candidato rejeitado, por um bundle que reescreve o código de produção com regex

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/fixtures/reader-candidate-v1.ts:14-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/reader-candidate-v1.ts#L14-L117) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/fixtures/worksheet-cell-access-v1.ts:1-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/worksheet-cell-access-v1.ts#L1-L43)<br>[`tests/gradebook/import/worksheet-cell-access-v1.test.ts:1-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/worksheet-cell-access-v1.test.ts#L1-L114)<br>[`tests/gradebook/import/workbook-reader-equivalence-v1.test.ts:7-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-equivalence-v1.test.ts#L7-L20)<br>[`tests/gradebook/import/workbook-reader-equivalence-v1.test.ts:84-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-equivalence-v1.test.ts#L84-L93)<br>[`tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts:7-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts#L7-L42)<br>[`tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts:80-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-real-codecs-v1.test.ts#L80-L111)<br>[`tests/gradebook/fixtures/workbook-reader-equivalence-v1.ts:306-328`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/workbook-reader-equivalence-v1.ts#L306-L328)<br>[`scripts/gradebook/benchmark-workbook-reader-v1.mjs:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-reader-v1.mjs#L7)<br>[`docs/gradebook/IMPORT_PERFORMANCE_V11.md:393-412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/IMPORT_PERFORMANCE_V11.md#L393-L412) |

**Evidência**

`````ts
reader-candidate-v1.ts:14-21 `function removeFunction(source, name, path) { const expression = new RegExp(`^function ${name}\\([\\s\\S]*?^}\\r?\\n?`, 'gm'); ... if (matches.length !== 1) throw new Error(`Expected one original ${name} ...`)`; :28-31 remove `cellAt` e `a1Coordinates` de spreadsheet-recognizer.ts e injeta `worksheetCellAtV1`; :84-89 `promisify(execFile)(process.execPath, ['--experimental-strip-types', '--input-type=module', '--eval', script])` (processo filho + esbuild + runInNewContext). workbook-reader-equivalence-v1.test.ts:17-20 `beforeAll(async () => { ({ readWorkbookData } = await loadCandidateReaderV1()); })`, ou seja, TODO o arquivo usa o bundle candidato, não o módulo real. :84-93 compara sparse x dense; :137,138,175,192,204 `output(densifyFixtureV1(fixture(...)))`: as asserções detalhadas (zero, fórmula sem cache, fullref, AZ48) passam só pela representação densa, que a produção nunca recebe. workbook-reader-real-codecs-v1.test.ts:40-41 `variant === 'D1' ? { ...options, dense: true }` e :80-86. Produção: workbook-reader.ts:6-15 `WORKBOOK_READ_OPTIONS` sem `dense`, e spreadsheet-recognizer.ts:247-250 `cellAt` só esparso. Decisão: docs/gradebook/IMPORT_PERFORMANCE_V11.md:393-399 '**Não promover D1** ... Nenhum `dense:true` ou acessor experimental permanece no runtime produtivo'.
`````

**Problema**

Cerca de 400 linhas de teste/fixture (worksheet-cell-access-v1.ts, o teste dele com 114 linhas, reader-candidate-v1.ts, densifyFixtureV1, comparações S1/D1) só servem a um experimento rejeitado. O worksheet-cell-access-v1.test.ts testa apenas código de fixture, sem nenhum código de produção. O equivalence test valida o leitor real só de forma indireta, via uma cópia reescrita por regex. Basta renomear ou dividir `cellAt`, `a1Coordinates` (spreadsheet-recognizer) ou `cell` (master-relation-v9) para os testes quebrarem com 'Expected one original ...', sem nenhuma regressão real. Isso trava refatorações. A cada CI, dois arquivos sobem um processo Node com bundle esbuild, e o real-codecs ainda roda três formatos com PGlite completo para comparar S0, S1 e D1.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/gradebook/fixtures/reader-candidate-v1.ts, tests/gradebook/fixtures/worksheet-cell-access-v1.ts e tests/gradebook/import/worksheet-cell-access-v1.test.ts.
2) workbook-reader-equivalence-v1.test.ts: trocar as linhas 7-8 e 17-20 (ANTES `import type { readWorkbookData as OriginalReadWorkbookData } ...; import { loadCandidateReaderV1 } from '../fixtures/reader-candidate-v1'; let readWorkbookData...; beforeAll(...)`) por DEPOIS `import { readWorkbookData } from '../../../src/features/gradebook/import/workbook-reader';` e tirar `beforeAll` do import do vitest. Nas linhas 84-93 remover `dense`, `beforeDense`, `denseOutput` e `expect(denseOutput).toStrictEqual(sparseOutput)`, mantendo as asserções sobre `sparseOutput`. Nas linhas 137, 138, 175, 192 e 204: ANTES `output(densifyFixtureV1(fixture('teacher')))` → DEPOIS `output(fixture('teacher'))`. Remover `densifyFixtureV1` do import (linha 12).
3) tests/gradebook/fixtures/workbook-reader-equivalence-v1.ts: remover `densifyFixtureV1` (306-328) e os imports 8-12. Substituir `WorksheetV1` por um tipo local (`type FixtureSheetV1 = { '!ref'?: string; '!fullref'?: string; [address: string]: unknown }`). Em `createFixtureSheetJsV1` (339-343), trocar `a1CoordinatesV1(address)` por um parse local, por exemplo exportando `decodeCellAddress` de synthetic-teacher-workbooks.ts:373-377 e reutilizando.
4) workbook-reader-real-codecs-v1.test.ts: remover a linha 7 e `candidate` (21 e 24). Em `prepareReader` (37-42) manter só a leitura S0 com `readWorkbookData`. Remover as linhas 80-86 (bloco `dense`), 97-98, 100-101 e as variantes S1/D1 do laço 108-112. Manter as asserções S0 de dimensão 120/captura 50 e de reimportação sem DML.
5) Chamadores fora do lote: scripts/gradebook/benchmark-workbook-reader-v1.mjs (linha 7 importa adaptWorksheetConsumersV1; 107-108 resolvem worksheet-cell-access-v1). É o comparador do experimento rejeitado: apagar ou arquivar no SHA histórico já citado no doc. scripts/gradebook/benchmark-workbook-workers-v1.mjs:573 usa apenas WORKBOOK_READER_EQUIVALENCE_CASES_V1, que continua existindo.
6) Atualizar docs/gradebook/IMPORT_PERFORMANCE_V11.md:409-412 e 505-508/514, que citam esses arquivos.
Validar com `npx vitest run tests/gradebook/import tests/gradebook/onedrive-sync`, `npm run typecheck` e `npm run lint`, e confirmar com grep que não restou referência a reader-candidate-v1, worksheet-cell-access-v1 ou densifyFixtureV1.

**Ganho**

Remove ~400 linhas de teste/fixture e dois spawns de Node+esbuild por CI, e corta 2/3 das execuções de codec real do real-codecs. O teste de equivalência passa a cobrir o módulo de produção de verdade, e refatorar spreadsheet-recognizer/master-relation deixa de quebrar testes por texto.

**Risco / cuidados da correção**

Baixo. Só testes e fixtures mudam. Quem quiser reproduzir o benchmark histórico usa o SHA 3ed7bd1 já registrado no doc.

---

### TST-007 · MÉDIA · Testes que comparam texto do código-fonte do importador, triplicados e sem verificar comportamento

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import-structure/import-structure.test.ts:64-211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-structure/import-structure.test.ts#L64-L211) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/import-manifest/import-manifest.test.ts:256-277`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-manifest/import-manifest.test.ts#L256-L277)<br>[`tests/gradebook/import/auth-resume-v1.test.ts:59-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/auth-resume-v1.test.ts#L59-L76)<br>[`tests/gradebook/import/import-diagnostics-current-state-v1.test.ts:12-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-diagnostics-current-state-v1.test.ts#L12-L86)<br>[`tests/gradebook/import/import-diagnostic-texts-v1.test.ts:59-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-diagnostic-texts-v1.test.ts#L59-L64)<br>[`tests/gradebook/import/synthetic-import-batch.test.ts:519-530`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L519-L530)<br>[`src/features/gradebook/import/use-import-batch.ts:810-828`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L810-L828) |

**Evidência**

`````ts
import-structure.test.ts:89-92 `expect(shell).toContain("import { NotesImportPanel } from '../features/gradebook/import/import-panel';")`; :120 `expect(presentation.match(/from '@heroui\/react'/gu)).toHaveLength(1)`; :124-125 'Sem mudança'/'Notas novas'; :206 `expect(workbookReader).not.toMatch(/\bfetch\s*\(/u)`. A mesma regex de fetch/localStorage aparece em import-manifest.test.ts:260-262 e synthetic-import-batch.test.ts:527-529. auth-resume-v1.test.ts:70-75 `expect(hook).toContain("return 'auth-required'")`. import-diagnostics-current-state-v1.test.ts:65-85 usa regex sobre functions/api/gradebook/import-diagnostics.ts. import-diagnostic-texts-v1.test.ts:62-63 `expect(hook).toContain("warning.code === 'student-not-in-relation'")`, que ainda passa porque a linha 812 de use-import-batch.ts virou a condição composta `warning.code === 'student-not-in-relation' || warning.code === 'student-name-mismatch'`.
`````

**Problema**

Esses asserts não verificam comportamento: passam com código quebrado que mantém a substring e quebram em refatorações neutras (renomear import, extrair função, mudar formatação). Parte já está coberta por testes reais: import-result-rows-v1.test.tsx:93-101 renderiza 'Notas novas (12)'/'Sem mudança'; bounded-import-queue.test.ts:837 e 958 garantem auditoria com diagnóstico vazio; bounded-import-queue.test.ts:1086-1094 e 1474-1490 cobrem a pausa em auth-required; import-commit-diagnostics-v1.test.ts:309-318 verifica o POST para '/api/gradebook/import-persistence'. O primeiro teste de import-diagnostics-current-state-v1 (12-60) repete, com mock tautológico (o mock devolve `unchanged: 1`), o que import-diagnostics-snapshot-v1.test.ts:521-558 prova em PGlite real. Já o caminho warnings→Auditoria (use-import-batch.ts:810-828), incluindo 'student-name-mismatch', não tem nenhum teste comportamental.

**Correção necessária (passo a passo, linha a linha)**

1) Remover import-structure.test.ts:64-144 e 198-211 (manter 146-196 só se a duplicação do achado de testes duplicados não for resolvida). Remover import-manifest.test.ts:256-262 e 265-277; auth-resume-v1.test.ts:59-76; synthetic-import-batch.test.ts:519-530 (e o helper `importerSource`, 60-62); import-diagnostic-texts-v1.test.ts:59-64. Apagar import-diagnostics-current-state-v1.test.ts inteiro.
2) Adicionar em bounded-import-queue.test.ts um teste comportamental: `mocks.persist.mockResolvedValueOnce({ response: { transportVersion: 9, state: 'applied', summary: confirmed().response.summary, warnings: [{ code: 'student-not-in-relation', classCode: '6A', number: 7 }, { code: 'student-name-mismatch', classCode: '6A', number: 8 }] }, serverMs: null })` e verificar que `mocks.audit` é chamado novamente com diagnósticos de códigos 'student-not-in-relation' e 'student-name-mismatch'. Para isso, a factory de vi.mock de import-diagnostics-v1 (linhas 44-58) precisa exportar `studentNotInRelationDiagnosticV1` e `studentNameMismatchDiagnosticV1`, por exemplo com `importOriginal`.
3) Se quiserem manter a garantia de que a origem 'manual' é gravada, acrescentar no teste HTTP de import-diagnostics-snapshot-v1.test.ts:602-610 `expect((await pg.query('SELECT origem FROM gradebook.importacao_diagnostico')).rows)` antes do POST vazio.
Validar com `npx vitest run tests/gradebook/import tests/gradebook/import-structure tests/gradebook/import-manifest`.

**Ganho**

Menos ~200 linhas de asserts frágeis, refatorações do importador sem falso vermelho e cobertura real do caminho de avisos para a Auditoria, que hoje só existe como substring.

**Risco / cuidados da correção**

Baixo, desde que o teste comportamental do item 2 entre no mesmo PR.

---

### TST-008 · MÉDIA · Suíte de 567 linhas testa o patch do SheetJS 'escola-ref1', candidato rejeitado e nunca publicado

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/sheetjs-reference-copy-v1.test.ts:1-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/sheetjs-reference-copy-v1.test.ts#L1-L567) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`scripts/gradebook/patch-sheetjs-reference-v1.mjs:1-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.mjs#L1-L66)<br>[`scripts/gradebook/patch-sheetjs-reference-v1.d.mts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.d.mts)<br>[`docs/gradebook/IMPORT_PERFORMANCE_V11.md:906-925`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/IMPORT_PERFORMANCE_V11.md#L906-L925) |

**Evidência**

`````ts
Linhas 7-13 importam `patchSheetJsReferenceV1` de '../../../scripts/gradebook/patch-sheetjs-reference-v1.mjs'. :94 `it('reproduces the reviewed rejected derivative in memory ...')`; :285-298 `it('documents the rejected candidate limitation ...') ... // The rejected lab candidate is not a universally equivalent replacement for Ar.` Em :466-565, para cada um dos 3 formatos e 20 casos, o teste grava o arquivo com o codec real, faz 4 parses (original e derivado) e monta manifesto, diagnóstico e canônico. docs/gradebook/IMPORT_PERFORMANCE_V11.md:910-913: '**Resultado B: candidato implementado, medido e rejeitado; nenhuma aceleração adicional incorporada ao produto.** ... Nenhum artefato candidato é emitido no site.' Busca por `patch-sheetjs-reference|escolaCopyRef1|PATCH_VERSION`: as únicas referências estão no próprio script, no teste e no doc.
`````

**Problema**

O CI paga a cada execução: carrega o bundle completo do SheetJS em dois contextos VM e roda cerca de 70 casos com codec real para validar um derivado que não existe no produto (C2/C4). O teste não protege nenhum comportamento de produção e prende ao repositório o script patch-sheetjs-reference-v1.mjs (66 linhas) e seu .d.mts.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/gradebook/import/sheetjs-reference-copy-v1.test.ts, scripts/gradebook/patch-sheetjs-reference-v1.mjs e scripts/gradebook/patch-sheetjs-reference-v1.d.mts. Com grep, confirmar que não restam outras referências: hoje só existem o teste e o doc.
2) Em docs/gradebook/IMPORT_PERFORMANCE_V11.md:917-925, trocar 'scripts/gradebook/patch-sheetjs-reference-v1.mjs preserva a reprodução isolada' por um link para o arquivo no SHA histórico 3ed7bd1, que já guarda proveniência e amostras.
3) A cobertura de codec real continua em workbook-fast-read-v1.test.ts (xlsb/xlsx) e em workbook-reader-real-codecs-v1.test.ts.
Validar com `npm run typecheck` (tsconfig.server inclui scripts), `npm run lint` e `npx vitest run tests/gradebook/import`.

**Ganho**

Menos ~630 linhas e uns 70 casos pesados de codec real por CI. A árvore deixa de ter um derivado do SheetJS que nunca vai para o produto.

**Risco / cuidados da correção**

Baixo. Nada em produção importa o patch.

---

### TST-009 · MÉDIA · current-project-state-v1 obriga o PROJECT_STATE a manter um estado de migrations desatualizado e precisa ser editado a cada migration nova

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/current-project-state-v1.test.ts:46-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/current-project-state-v1.test.ts#L46-L251) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`docs/gradebook/PROJECT_STATE.yaml:38-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PROJECT_STATE.yaml#L38-L45)<br>[`docs/gradebook/PROJECT_STATE.yaml:97-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PROJECT_STATE.yaml#L97-L99) |

**Evidência**

`````ts
:100 `expect(latest).toBe('0014_function_execute_hardening_v1.sql');`; :141 `expect(latest).toBe('0024_seal_count_cache_v1.sql');`; :146 `student_portal_candidate_migrations_status: 'none-pending'`; :209 `it('accounts for every unapplied reconciliation candidate ...')`, e as linhas 210-239 exigem que a lista de arquivos >0014 e >0025 seja exatamente a das constantes 46-81. Os próprios comentários contradizem a tese: :50 '0017 ... applied as 20261108091103' e :64 '0027 ... applied as 20261020115021 (POSTFLIGHT_0027)'. No banco de produção (db-snapshot.md) já existem gradebook.student_reconciliation_decision_v1 (392 linhas), student_portal.school_bells_v1 e attendance.incident_v2, o que mostra 0015/0025/0030/0032 aplicadas, e gradebook.ano_letivo_historico já não existe (0017 aplicada).
`````

**Problema**

O teste congela no PROJECT_STATE.yaml um estado falso: 'última aplicada 0014/0024' e 'nenhuma candidata pendente', embora a lista trate 0015-0022 e 0025-0035 como 'não aplicadas' que já estão em produção. Isso contraria a regra do AGENTS.md de registrar o estado real ao publicar. Toda migration nova quebra o CI até alguém acrescentar uma constante aqui, e o teste não protege comportamento nenhum.

**Correção necessária (passo a passo, linha a linha)**

1) Remover as constantes 46-81 e os testes 84-116 ('preserves the latest applied Gradebook migration...') e 209-251 ('accounts for every unapplied reconciliation candidate...').
2) No teste 118-207, remover o cálculo de `latest` (123-141) e as asserções que fixam 0024 e 'none-pending' (144-160). Manter, se for útil, só a checagem de que os arquivos de evidência citados existem e contêm a versão: `identityStateSchema`/`projectionStateSchema` e linhas 195-206.
3) Ajustar docs/gradebook/PROJECT_STATE.yaml (linhas 38-45 e 97-99) e docs/student-portal/PROJECT_STATE.yaml para o estado real na próxima publicação, como manda o AGENTS.md. É tarefa de documentação, fora deste lote.
Validar com `npx vitest run tests/gradebook/integration/current-project-state-v1.test.ts`.

**Ganho**

O CI deixa de bloquear a criação de migrations e de exigir que a documentação continue errada. São cerca de 150 linhas a menos.

**Risco / cuidados da correção**

Baixo. Só testes e documentação mudam.

---

### TST-010 · MÉDIA · final-1-documentation fixa o hash Git do workflow de CI e textos históricos, e cada mudança de CI exige editar um teste do Banco de Notas

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/final-1-documentation.test.ts:192-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L192-L204) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/integration/final-1-documentation.test.ts:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L13)<br>[`tests/gradebook/integration/final-1-documentation.test.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L45)<br>[`tests/gradebook/integration/final-1-documentation.test.ts:129-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L129-L180) |

**Evidência**

`````ts
:192-204 `const integrationGate = source('.github/workflows/validate-pull-request.yml'); ... expect(integrationGate).toContain('needs: [scope, static, unit-tests, verify]'); expect(integrationGate).toContain('run: npx vitest run --shard=${{ matrix.shard }}/4'); expect(blobHash('.github/workflows/validate-pull-request.yml')).toBe('c575634fb58dcdb9099edf00f1cfa94dc90ccf88');`. `git log` mostra que os commits 7966951 e 47b4ce4 alteraram o workflow e, junto, este teste. Em :13 `const state = currentState.split(/^historical_checkpoint_668:\r?\n/mu)[1]!.replace(...)` já lança erro no carregamento se a seção faltar, então `expect(state).toBeDefined()` em :45 nunca falha. :15-19 depende de `execFileSync('git', ['hash-object', ...])`. :129-180 fixam IDs de deploy, commits auditados e strings de status de um checkpoint histórico.
`````

**Problema**

Teste de texto que trava a evolução (critério 9): mexer em qualquer coisa no YAML de CI (ordem, shards, actions) quebra um teste de documentação do BN sem relação com comportamento. O assert da linha 45 é tautológico. As linhas 129-180 só repetem strings do YAML, e qualquer correção do documento obriga a reescrever o teste.

**Correção necessária (passo a passo, linha a linha)**

1) Remover as linhas 192-204 (substrings e blobHash do workflow). Se for desejado manter o invariante do gate, colocá-lo em um teste de CI (scripts/ci) que leia o YAML e verifique `needs`, sem hash.
2) Remover a linha 45 (`expect(state).toBeDefined()`).
3) Avaliar a remoção de 129-180 e 47-77, que repetem strings de um checkpoint histórico. Manter o verificador de links (206-242) e os hashes dos blobs imutáveis de history/ (86-96), que guardam a imutabilidade do histórico.
4) Se `blobHash` continuar só para history/, manter o execFileSync. Caso contrário, removê-lo.
Validar com `npx vitest run tests/gradebook/integration/final-1-documentation.test.ts`.

**Ganho**

Mudanças de CI deixam de exigir edição de teste do BN, e somem asserts tautológicos e de cópia de texto.

**Risco / cuidados da correção**

Baixo.

---

### TST-011 · MÉDIA · Testes de nota inválida aceitam o comportamento anterior à BN-DEC-045 e não detectam regressão ao bloqueio total

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/onedrive-sync/process-workbook-v1.test.ts:103-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/process-workbook-v1.test.ts#L103-L124) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts:51-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts#L51-L65) |

**Evidência**

`````ts
```
// Before BN-DEC-045 the whole file is blocked; with it, only that grade and its AM are held.
if (!calls.includes('persist')) {
  expect(result.outcome).toBe('blocked');
  return;
}
expect(written[0]).not.toContain('-1000');
expect(written[0]).toContain('["u"]');
```
O mesmo padrão aparece em teacher-workbook-preparation-v1.test.ts:58-62 (`if (prepared.outcome !== 'ready') { expect(prepared.outcome).toBe('blocked'); return; }`). A BN-DEC-045 (DECISIONS.md:332) está implementada: teacher-workbook-preparation-v1.ts:87 `// BN-DEC-045: the builder holds only the cells...`.
`````

**Problema**

Os dois testes passam tanto com o comportamento atual (bloqueio parcial, só a nota e o AM ficam segurados) quanto com o antigo (o arquivo inteiro bloqueado). Se uma mudança no montador canônico ou no try/catch de prepareTeacherWorkbookV1 (linhas 85-97) voltar a recusar o arquivo todo, a sincronização do OneDrive deixa de lançar as notas válidas da planilha e nenhum dos dois testes falha. Essa é justamente a regressão que a decisão do responsável proibiu. O ramo `if` é compatibilidade com um estado que não existe mais.

**Correção necessária (passo a passo, linha a linha)**

1) process-workbook-v1.test.ts:117-121, ANTES o bloco `if (!calls.includes('persist')) { expect(result.outcome).toBe('blocked'); return; }`. DEPOIS `expect(result.outcome).not.toBe('blocked'); expect(calls).toContain('persist');`, mantendo as linhas 122-123 (sem '-1000' e com `["u"]`). Opcional: conferir também que `written[0]` contém outro aluno da mesma turma com nota numérica.
2) teacher-workbook-preparation-v1.test.ts:58-62, ANTES o bloco condicional. DEPOIS `expect(prepared.outcome).toBe('ready'); if (prepared.outcome !== 'ready') throw new Error('unexpected');` seguido das linhas 63-64.
3) Validar com `npx vitest run tests/gradebook/onedrive-sync/process-workbook-v1.test.ts tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts`. Se algum falhar, a regressão já existe e precisa ser corrigida no montador, não no teste.

**Ganho**

Protege de fato a regra BN-DEC-045 no caminho da sincronização do OneDrive. Hoje essa regra só é coberta no montador (canonical-partial-hold-v1).

**Risco / cuidados da correção**

Baixo: só deixa a asserção mais rígida.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. process-workbook-v1.test.ts:117-121 e teacher-workbook-preparation-v1.test.ts:58-62 aceitam os dois desfechos ('blocked' ou gravação parcial), então uma volta ao bloqueio do arquivo inteiro passaria sem falha. A BN-DEC-045 (DECISIONS.md:332-336) substitui expressamente o bloqueio da planilha inteira, e prepareTeacherWorkbookV1 (teacher-workbook-preparation-v1.ts:85-99) ainda tem o ramo `if (blocking > 0) return { outcome: 'blocked' ... }` no catch, que é justamente a regressão possível. A correção proposta (exigir 'ready'/'persist') é correta e segura.

</details>

---

### TST-012 · MÉDIA · Teste fixa documento que cita teste apagado e afirma 'socket único por sessão ADM — PROVADO EM TESTE'

| Campo | Valor |
|---|---|
| Local | [`tests/live-data/live-resilience-current-state-v1.test.ts:19-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-resilience-current-state-v1.test.ts#L19-L35) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md#L41)<br>[`tests/live-data/live-consumer-inventory-970.test.ts:75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-consumer-inventory-970.test.ts#L75)<br>[`tests/live-data/administrative-shell-839.test.tsx:115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/administrative-shell-839.test.tsx#L115) |

**Evidência**

`````ts
live-resilience-current-state-v1.test.ts:21-31 `for (const evidence of [ 'live-coverage-839.test.ts', …, 'administrative-live-resilience-839.test.tsx', 'draft-and-cadence-839.test.tsx', … ]) { expect(current).toContain(evidence); }`
docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md:41 `| socket único por sessão ADM | tests/live-data/administrative-live-resilience-839.test.tsx | PROVADO EM TESTE |` (as linhas 42-45 citam o mesmo arquivo).
`find . -name administrative-live-resilience-839.test.tsx` não acha nada: o arquivo não existe.
tests/live-data/administrative-shell-839.test.tsx:110 `it('the real App opens no live channel …'` e :115 `expect(Socket.instances).toHaveLength(0);`
`````

**Problema**

O teste não verifica código. Ele exige que o documento continue citando um arquivo de teste que não existe mais e que sustenta afirmações já falsas: não há socket no ADM (o próprio administrative-shell-839 prova o contrário) e não há fallback de 30 s (ver o achado sobre ADMIN_AUTOMATIC_READS_V1). Quem corrigir a documentação quebra o CI. Ou seja, o teste preserva documentação de código removido (C5) e atrapalha a evolução sem proteger comportamento. O primeiro teste (linhas 10-17) também só verifica uma frase em markdown. O padrão se repete em tests/live-data/live-consumer-inventory-970.test.ts:75-91, que testa se outros arquivos de teste existem e contêm 'expectedVersion' e 'live_event_outbox_v1'.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/live-data/live-resilience-current-state-v1.test.ts inteiro. Com Grep, confirmar que nenhum arquivo o referencia.
2) Corrigir docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md:41-45, trocando as cinco linhas por uma: `| ADM sem canal live (nenhum WebSocket) | tests/live-data/administrative-shell-839.test.tsx | PROVADO EM TESTE |`. Ajustar também 49-52 conforme a decisão sobre o modo automático. A seção 'Invariantes' (linhas 56-66), que menciona 'conexão live', deve ser marcada como histórica ou atualizada.
3) Apagar tests/live-data/live-consumer-inventory-970.test.ts:75-91, o meta-teste sobre existência de arquivos de teste.
4) Se o responsável quiser uma guarda de documentação, ela deve ser genérica: um único teste que extrai os caminhos `tests/...` citados em docs/gradebook/*.md e confirma com existsSync que existem, sem fixar frases.
Validação: `npx vitest run tests/live-data` e `npm run verify`.

**Ganho**

A documentação de evidências pode voltar a refletir o sistema real, e a CI deixa de travar correções de texto.

**Risco / cuidados da correção**

Baixo. Só remove testes de texto e edita markdown.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. tests/live-data/live-resilience-current-state-v1.test.ts:21-31 exige que docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md cite 'administrative-live-resilience-839.test.tsx', e o documento cita esse arquivo nas linhas 41-45. O arquivo não existe (find e grep não o encontram). As linhas 41-45 afirmam 'socket único por sessão ADM', mas administrative-shell-839.test.tsx:115 prova que o App não abre socket. O terceiro teste (37-43) também fixa invariantes já falsas ('uma conexão live não elimina fallback de leitura', 'não há polling zero prometido'), o que reforça a remoção do arquivo. live-consumer-inventory-970.test.ts:75-91 é de fato um meta-teste sobre a existência de outros arquivos de teste. Nenhum outro arquivo referencia o teste. A correção (apagar o teste e corrigir o markdown) tem risco baixo.

</details>

---

### TST-013 · MÉDIA · Testes de escrita de foto rodam sobre schema 0001-0002 e com durablePayload=false, configuração que produção não usa (produção: 0001-0006 + staging obrigatório)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/photo-write-1119.postgres.ts:99-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-write-1119.postgres.ts#L99-L150) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-portal/admin/photo-edit-guard-1119.postgres.ts:134-144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-edit-guard-1119.postgres.ts#L134-L144)<br>[`server/student-photos/write-repository-v1.ts:34-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L34-L40)<br>[`server/student-photos/write-repository-v1.ts:104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L104)<br>[`server/student-photos/runtime-service-v1.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L32)<br>[`migrations/student-photos/0005_supabase_storage_v1.sql:31-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L31-L40) |

**Evidência**

`````ts
photo-write-1119.postgres.ts:141 `for (const migration of ['0001_private_delivery_v1.sql', '0002_write_journal_v1.sql'])` e :150 `repository = new PhotoWriteRepositoryV1(database(db));`; :99-108 `seedApprovedDelivery` grava bytes em `portal_delivery_v1 ... image_webp` e :109-115 `deliveryBytes` testa `image_webp IS NOT NULL`. photo-edit-guard-1119.postgres.ts:136 idem (só 0001-0002) e :143 `new PhotoWriteRepositoryV1(database())`. Produção: write-repository-v1.ts:34-40 `/** ... Production composition enables durablePayload; protocol-only fixtures may omit it. */ ... private readonly durablePayload = false` e :104 `if (!this.durablePayload || receipt.phase !== 'prepared') return;`; runtime-service-v1.ts:32 `new PhotoWriteRepositoryV1(database, true)`. migrations/student-photos/0005_supabase_storage_v1.sql:31-40 substitui `revoke_changed_portrait_v1` (agora limpa `storage_path`) e 0005:74 exige `driveId 'student-photos'`; os testes usam `driveId: 'synthetic-drive'`. Snapshot do banco: write_payload_v1 ins 344/del 344 (staging sempre usado). Só photo-runtime-catalog-1119.postgres.ts:109-116 aplica 0001-0006 e passa `true` (:93).
`````

**Problema**

Dois arquivos (≈790 linhas) validam o diário de escrita contra funções/triggers já substituídas (0002) e um modo sem staging de payload que só existe para eles; a entrega por bytes no banco (image_webp) não é mais o caminho de produção (storage_path). Os testes podem passar enquanto a combinação real (0004 stage_payload_v1 + 0005 Storage) quebra. O parâmetro `durablePayload=false` é código de produção mantido só para testes.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/admin/photo-db-fixture-1119.ts com o setup de photo-runtime-catalog-1119.postgres.ts:96-130 (schemas mínimos gradebook.aluno/student_portal.account + migrations 0001..0006) e o helper `asset()` de :50-70 (driveId 'student-photos', etag=sha256, itemId `write/<uid>/<request>/<variant>-<sha>.webp`).
2) photo-write-1119.postgres.ts:117-151 e photo-edit-guard-1119.postgres.ts:115-145: usar essa fixture; construir `new PhotoWriteRepositoryV1(database(db), true)` e passar o payload em cada `claim(ctx, cmd, plan, { portrait, avatar })` (como runtime-catalog :162). Trocar `seedApprovedDelivery` (:99-108) por `new PhotoCatalogRepositoryV1(...).publish(ctx,'portrait',asset)` e `deliveryBytes` (:109-115) por `SELECT storage_path IS NOT NULL AS available FROM student_photos.portal_delivery_v1 ...`.
3) Depois, remover o modo de teste da produção: write-repository-v1.ts:39 ANTES `private readonly durablePayload = false,` → DEPOIS remover o parâmetro; :104 ANTES `if (!this.durablePayload || receipt.phase !== 'prepared') return;` → DEPOIS `if (receipt.phase !== 'prepared') return;`; ajustar runtime-service-v1.ts:32 para `new PhotoWriteRepositoryV1(database)` e photo-runtime-catalog-1119.postgres.ts:93. Atualizar o comentário :34-35.
Validação: `npm run test:student-portal-postgres`; `npx tsc -b tsconfig.server.json`.

**Ganho**

Testes de escrita de foto passam a refletir o schema e o modo reais; some um flag de produção usado apenas por testes.

**Risco / cuidados da correção**

Médio: reescrita das fixtures dos dois arquivos; o passo 3 é trivial depois disso.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: photo-write-1119.postgres.ts:141 e photo-edit-guard-1119.postgres.ts:136 aplicam só 0001-0002 e constroem `new PhotoWriteRepositoryV1(database(db))` sem staging. write-repository-v1.ts:39 tem `durablePayload = false` e :104 desvia `stage_payload_v1` (criada na 0004). A produção usa `new PhotoWriteRepositoryV1(database, true)` (runtime-service-v1.ts:32). A 0005:31-40 substitui `revoke_changed_portrait_v1` (passa a limpar storage_path) e os testes verificam `image_webp`. O padrão `false` só é usado pelos dois testes (grep). photo-runtime-catalog-1119 cobre parte da combinação real, mas não a serialização e a coalescência concorrente com staging, então a severidade média se justifica. O roteiro é aplicável: `claim(ctx, cmd, plan, { portrait, avatar })` já é usado em runtime-catalog:162.

</details>

---

### TST-014 · MÉDIA · Teste de RLS/ACL de fotos valida schema montado à mão, mais permissivo que a migration 0005

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/student-photo-1119.postgres.ts:67-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/student-photo-1119.postgres.ts#L67-L180) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/photos/authorized-read-v1.test.ts:42-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/photos/authorized-read-v1.test.ts#L42-L45)<br>[`tests/student-portal/photos/authorized-read-v1.test.ts:142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/photos/authorized-read-v1.test.ts#L142)<br>[`migrations/student-photos/0005_supabase_storage_v1.sql:17-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L17-L29)<br>[`tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts:102-119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts#L102-L119) |

**Evidência**

`````ts
student-photo-1119.postgres.ts:67-73
await exec(readFileSync('migrations/student-photos/0001_private_delivery_v1.sql', 'utf8'));
await exec(`ALTER TABLE student_photos.portal_delivery_v1 ADD COLUMN storage_path text; ...
  ADD CONSTRAINT photo_revoked_storage_test CHECK(revoked_at IS NULL OR storage_path IS NULL);
  DROP POLICY portal_delivery_runtime_read_v1 ON student_photos.portal_delivery_v1;
  CREATE POLICY ... USING(image_use_authorized AND approved_at IS NOT NULL AND revoked_at IS NULL AND storage_path IS NOT NULL);`);

migrations/student-photos/0005_supabase_storage_v1.sql:26-29 (policy real)
  USING (image_use_authorized AND approved_at IS NOT NULL
    AND authorized_at <= statement_timestamp() AND approved_at <= statement_timestamp()
    AND approved_source_revision=source_revision AND revoked_at IS NULL AND storage_path IS NOT NULL);

student-photo-1119.postgres.ts:169-172
it('rejects oversized or foreign content at the database boundary', async () => {
  ... 'UPDATE student_photos.portal_delivery_v1 SET image_webp=$1 ...'
`````

**Problema**

O arquivo diz testar a migration: 'keeps the migration private and read-only for runtime, with no Data API grants' (135-153), RLS lida como student_portal_app (108-133) e constraints (155-167). Mas o beforeAll aplica só migrations/student-photos/0001_private_delivery_v1.sql e depois recria à mão, nas linhas 68-73, as colunas `storage_path` e `byte_size`, a constraint `photo_revoked_storage_test` e a policy `portal_delivery_runtime_read_v1` com `USING(image_use_authorized AND approved_at IS NOT NULL AND revoked_at IS NULL AND storage_path IS NOT NULL)`. A policy real, de migrations/student-photos/0005_supabase_storage_v1.sql:26-29, também exige `authorized_at <= statement_timestamp() AND approved_at <= statement_timestamp()` (além de `approved_source_revision=source_revision`, que o CHECK da 0001 já garante). Os grants e objetos de 0002-0004 e o CHECK de byte_size da 0005 (`byte_size BETWEEN 20 AND 131072`) também não entram. Resultado: um defeito na policy, nos privilégios ou nas constraints reais de produção não seria detectado por estes testes. A suíte que aplica 0001-0006 (photo-runtime-catalog-1119.postgres.ts:102-119) não verifica a RLS e os privilégios de portal_delivery_v1 para anon/authenticated/service_role. Além disso, o teste 169-180 verifica o CHECK de `image_webp`, coluna que desde a 0005 só recebe NULL (0005:37, 93-100) e que nenhum código em server/, shared/, src/, workers/ ou functions/ lê ou grava.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/student-portal/admin/student-photo-1119.postgres.ts:
   - nas linhas 59-65, criar as tabelas-base exigidas por 0003 (função de resolução de referência): `gradebook.aluno(id integer PRIMARY KEY, ano integer, student_uid uuid REFERENCES gradebook.student_identity(id))` e `student_portal.account(..., academic_year integer, student_uid uuid ...)`, como em photo-runtime-catalog-1119.postgres.ts:102-108; ajustar os INSERTs de conta para incluir academic_year=2026;
   - substituir as linhas 67-73.
     ANTES: `await exec(readFileSync('migrations/student-photos/0001_private_delivery_v1.sql', 'utf8')); await exec(`ALTER TABLE ... ADD COLUMN storage_path text; ... DROP POLICY ...; CREATE POLICY ...`);`
     DEPOIS: `for (const file of ['0001_private_delivery_v1.sql','0002_write_journal_v1.sql','0003_runtime_catalog_v1.sql','0004_resumable_payload_v1.sql','0005_supabase_storage_v1.sql','0006_drop_legacy_profile_photo_v1.sql']) await exec(readFileSync('migrations/student-photos/' + file, 'utf8'));`
   - manter as inserções sintéticas das linhas 75-97 depois das migrations, porque a 0005 aborta se portal_delivery_v1 tiver linhas.
2) Remover o teste 169-180 ('rejects oversized or foreign content at the database boundary'), que só exercita o CHECK da coluna sem uso image_webp. Se quiser manter a prova de limite de tamanho, trocá-la por `UPDATE ... SET byte_size=131073` esperando 23514, que exercita o CHECK real da 0005.
3) Manter os testes 108-167, que passam a usar a policy real e a constraint `portal_delivery_revoked_storage_v1`. O caso 'revoked_at=statement_timestamp()' (159) continua dando 23514 por essa constraint.
4) NÃO remover agora tests/student-portal/photos/authorized-read-v1.test.ts:142 (`expect(selection).not.toContain('image_webp')`). Enquanto a coluna existir, a asserção garante que o leitor não seleciona bytes legados. Ela só deve sair junto com uma migration futura, com issue própria, que derrube portal_delivery_v1.image_webp e seu CHECK da 0001.
5) Validar: `PORTAL_TEST_DATABASE_URL=postgres://portal_test_admin@127.0.0.1:5432/portal705_test npx vitest run --config tests/student-portal/admin/vitest.postgres.config.ts tests/student-portal/admin/student-photo-1119.postgres.ts`. Para confirmar que o teste agora protege a policy real, alterar temporariamente authorized_at para um instante futuro numa linha e verificar que readPublishedPortraitV1 retorna 'absent'.

**Ganho**

Os testes de RLS, ACL e CHECK de fotos passam a proteger o schema que realmente está em produção, em vez de uma réplica divergente. Sai um teste sobre coluna sem uso e 15 linhas de DDL paralelo que precisariam de manutenção a cada migration nova.

**Risco / cuidados da correção**

Baixo. A ordem de migrations já é aplicada com sucesso em photo-runtime-catalog-1119; pode ser preciso criar as tabelas-base que a 0006 espera.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em student-photo-1119.postgres.ts:67-73. O teste aplica só a 0001 e recria à mão storage_path, byte_size, uma constraint e uma policy sem as condições `authorized_at <= statement_timestamp()` e `approved_at <= statement_timestamp()`, que existem na 0005:26-29. Em photo-runtime-catalog-1119.postgres.ts, que aplica 0001-0006, não há nenhuma verificação de anon/authenticated/service_role sobre portal_delivery_v1. Ajustes: (a) `approved_source_revision=source_revision` já é exigida por CHECK da tabela (0001:28-29), então a divergência relevante são as duas condições de horário, os privilégios e os objetos de 0002-0004; (b) o passo 4 removia uma guarda ainda válida: authorized-read-v1.test.ts:142 garante que o leitor não seleciona os bytes legados enquanto a coluna existir, e só deve sair junto com a migration que derruba image_webp; (c) a 0005 exige tabelas de entrega vazias, então as inserções do teste precisam vir depois de todas as migrations, como já acontece.

</details>

---

### TST-015 · MÉDIA · Gate de deploy reprova por p95/p99 de relógio real em login-5 com scrypt concorrente

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/load/harness-scenarios-v1.ts:364-382`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-scenarios-v1.ts#L364-L382) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/e2e/quality.postgres.ts:251-292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/e2e/quality.postgres.ts#L251-L292)<br>[`tests/student-portal/load/lock-timeout-harness-v1.ts:62-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/lock-timeout-harness-v1.ts#L62-L70)<br>[`tests/student-portal/load/MEASUREMENTS_V1.md:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/MEASUREMENTS_V1.md#L65)<br>[`tests/student-portal/load/BUDGETS_V1.md:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/BUDGETS_V1.md#L10)<br>[`tests/student-portal/frontend-integration/README.md:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/README.md#L24) |

**Evidência**

`````ts
harness-scenarios-v1.ts:366-375
if (kind.startsWith('self-')) {
  expect(result.p95).toBeLessThanOrEqual(750);
  expect(result.p99).toBeLessThanOrEqual(1500);
...
if (kind.startsWith('login-')) {
  expect(result.p95, `${kind} p95`).toBeLessThanOrEqual(1500);
  expect(result.p99, `${kind} p99`).toBeLessThanOrEqual(2500);

tests/student-portal/load/MEASUREMENTS_V1.md:65
As três tentativas nativas anteriores do [37025626173](...) reprovaram login-5 p95=1562/2731/2117ms. Sem amostras preservadas, sua causa continua indeterminada.

tests/student-portal/e2e/quality.postgres.ts:291-292
expect(p95).toBeLessThanOrEqual(750);
expect(p99).toBeLessThanOrEqual(1500);
`````

**Problema**

O gate `npm run test:student-portal-postgres` (package.json:25), exigido em .github/workflows/deploy-student-portal.yml:85, executa runtime/migrations.postgres.ts, que chama runPortalHarnessScenariosV1. Esse cenário aprova ou reprova por percentis de tempo de parede medidos com Date.now() em runner compartilhado: harness-scenarios-v1.ts:371-374, `if (kind.startsWith('login-')) { expect(result.p95, `${kind} p95`).toBeLessThanOrEqual(1500); expect(result.p99, `${kind} p99`).toBeLessThanOrEqual(2500); ... }`, e os análogos para self-* (366-369) e reconciliation-stage (376-379). O cenário login-5 (219-235) faz 4 rodadas de 5 logins simultâneos, cada um com scrypt real N=32768/r=8/p=3. São 20 amostras: o p99 é o próprio máximo e o p95 o segundo maior, então dois picos de fila de CPU do runner bastam para reprovar sem regressão do produto. O repositório já registra o efeito: MEASUREMENTS_V1.md:65 traz três reprovações seguidas de login-5 (p95=1562/2731/2117 ms) 'Sem amostras preservadas, sua causa continua indeterminada', e frontend-integration/README.md:24 registra p95 de login 2193 ms numa execução local. Os orçamentos determinísticos (maxQueries ≤40/65, maxRows ≤1500, bytes ≤256 KiB, status) não sofrem esse ruído. Em menor grau: e2e/quality.postgres.ts:289-292 aplica p95/p99 a 12 leituras sequenciais (risco baixo), e lock-timeout-harness-v1.ts:62-70 desiste depois de 10×50 ms de polling.

**Correção necessária (passo a passo, linha a linha)**

Pré-requisito: BUDGETS_V1.md:19 diz 'jamais reclassificar retrospectivamente PASS alterando só a meta'. Esta proposta não muda os limites, muda o que bloqueia o gate; mesmo assim, registrar a decisão do responsável na issue antes de aplicar.
1) tests/student-portal/load/harness-scenarios-v1.ts:364-382: manter rígidos os orçamentos determinísticos e tirar do bloqueio os percentis de tempo de parede dos grupos com KDF concorrente.
   ANTES: `if (kind.startsWith('login-')) { expect(result.p95, `${kind} p95`).toBeLessThanOrEqual(1500); expect(result.p99, `${kind} p99`).toBeLessThanOrEqual(2500); expect(result.maxQueries).toBeLessThanOrEqual(40); }`
   DEPOIS: `if (kind.startsWith('login-')) { expect(result.maxQueries).toBeLessThanOrEqual(40); if (kind === 'login-1') { expect(result.p95, `${kind} p95`).toBeLessThanOrEqual(1500); expect(result.p99, `${kind} p99`).toBeLessThanOrEqual(2500); } }`
   Assim o orçamento de latência continua valendo sem fila (concurrency 1), e login-2/login-5 ficam registrados no envelope já exportado por `emitHarnessDiagnosticV1` (harness-diagnostics-v1.ts:167). Como alternativa, aplicar o limite ao `internalMs` (header x-harness-ms, coletado em harness-diagnostics-v1.ts:94) em vez do tempo externo. self-* e reconciliation-stage podem manter os limites atuais, porque self não tem KDF e stage tem margem de 2000/3000 ms.
2) Ajustar tests/student-portal/load/harness-diagnostics-v1.test.ts:237-262: o caso 'login p99' usa login5 com 2501 ms e deixaria de reprovar; trocá-lo para login-1 ou para o critério escolhido.
3) Opcional (risco baixo, sem falha registrada): em tests/student-portal/load/lock-timeout-harness-v1.ts:62-70, trocar o laço fixo `for (let attempt = 0; attempt < 10; attempt++) { ...; await delay(50); }` por espera com prazo: `const deadline = Date.now() + 5000; while (Date.now() < deadline) { const health = await portalMaintenanceHealthV1(observer); if (health.waitingConnections > 0) { observed = true; break; } await delay(50); }`.
4) Opcional: e2e/quality.postgres.ts:289-292 pode ficar como está (12 leituras sequenciais, sem KDF). Se o responsável preferir uniformidade, manter só `statuses.every(200)` e `maxBytes`, porque o stdout de 277-288 já publica p95/p99.
5) Atualizar BUDGETS_V1.md:10 e MEASUREMENTS_V1.md registrando que, no CI, a latência de login concorrente é observada no envelope e não bloqueia, com a referência da decisão.
6) Validar com `npx vitest run tests/student-portal/load` e, no CI, com duas execuções seguidas de `npm run test:student-portal-postgres`, conferindo o envelope exportado.

**Ganho**

Acaba a reprovação intermitente de PR e deploy por ruído de runner (três ocorrências documentadas), sem perder os orçamentos determinísticos de SQL, linhas e bytes. As medições de tempo continuam disponíveis no envelope exportado.

**Risco / cuidados da correção**

Médio: uma regressão real de latência deixa de bloquear o deploy automaticamente e passa a depender de leitura do diagnóstico ou de limite sobre internalMs.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede. harness-scenarios-v1.ts:364-382 reprova o gate (`npm run test:student-portal-postgres`, executado em deploy-student-portal.yml:85) por percentis de tempo de parede. login-5 tem 4 rodadas × 5 = 20 amostras com scrypt real: p99 = máximo, p95 = segundo maior. MEASUREMENTS_V1.md:65 registra três reprovações (1562/2731/2117 ms) com causa indeterminada. Ajustes: (a) o caso de e2e/quality.postgres.ts:251-292 é 12 leituras sequenciais, concurrency 1, contra 750 ms, sem KDF e sem reprovação documentada; deve ficar como opcional, não como parte central; (b) o polling de lock-timeout-harness-v1.ts:62-70 não tem falha registrada, é melhoria de robustez; (c) BUDGETS_V1.md:19 proíbe reclassificar o resultado alterando a meta, então a mudança precisa de decisão registrada do responsável antes de ser aplicada.

</details>

---

### TST-016 · MÉDIA · Sete suítes PostgreSQL de conciliação repetem o bootstrap e aplicam subconjuntos divergentes de migrations, nunca a cadeia de produção

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/runtime/reconciliation-core.postgres.ts:46-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-core.postgres.ts#L46-L87) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/runtime/reconciliation-credentials.postgres.ts:37-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-credentials.postgres.ts#L37-L78)<br>[`tests/student-portal/runtime/reconciliation-homonyms.postgres.ts:38-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-homonyms.postgres.ts#L38-L75)<br>[`tests/student-portal/runtime/reconciliation-pending.postgres.ts:48-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-pending.postgres.ts#L48-L91)<br>[`tests/student-portal/runtime/reconciliation-prepare-response.postgres.ts:45-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-prepare-response.postgres.ts#L45-L74)<br>[`tests/student-portal/runtime/reconciliation-remove.postgres.ts:29-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-remove.postgres.ts#L29-L79)<br>[`tests/student-portal/runtime/reconciliation-reset.postgres.ts:63-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-reset.postgres.ts#L63-L87)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:96-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L96-L102) |

**Evidência**

`````ts
reconciliation-core.postgres.ts:55-70:
  for (const file of readdirSync('migrations/student-portal')
    .filter((f) => /^\d{4}_.*\.sql$/u.test(f) && Number(f.slice(0, 4)) <= 24)
    .sort()) { if (file.startsWith('0019_')) await exec('UPDATE ... enabled=true'); await exec(readFileSync(...)); }
  await exec(readFileSync('migrations/gradebook-simplified/0015_student_reconciliation_v1.sql','utf8'));
  await exec(readFileSync('migrations/student-portal/0025_reconciliation_credentials_v1.sql','utf8'));
  await exec(readFileSync('migrations/gradebook-simplified/0018_smecel_only_source_v1.sql','utf8'));
O mesmo bloco (CREATE DATABASE + applyCurrentGradebookSchemaV1 + laço ≤24 + extras) aparece em 7 arquivos, cada um com um conjunto diferente de extras:
- core: gb0015, sp0025, gb0018 (sem gb0016, gb0020, sp0033)
- credentials (:57-68): gb0015, sp0025, gb0018, sp0033
- homonyms (:54-62): gb0015, sp0025, gb0018
- pending (:81-87): gb0015, sp0025, sp0033, gb0018 (0033 antes de 0018)
- prepare-response (:62): applyReconciliationCandidateSchemaV1 = gb0015, sp0025, gb0016, gb0018, gb0020
- remove (:45-51): gb0015, sp0025, gb0018, gb0020
- reset (:80-86): gb0015, sp0025, gb0016, gb0018
Nenhum aplica student-portal 0026–0032, 0034, 0035, embora 0033 redefina cleanup_reconciliation_pending_v1 e 0035 redefina ensure_year_coordination_v1 (usado pelo reset/record_gradebook_change_v1). O plano oficial já existe em server/gradebook/recovery/current-gradebook-schema-v1.ts:96-102 (GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1).
`````

**Problema**

Os testes de conciliação (homônimos, credenciais, pendências, reset, remoção) validam um esquema que não é o de produção: cada arquivo monta à mão uma combinação própria de migrations, omitindo funções redefinidas depois (0033, 0035) e migrations do próprio domínio (0016 em core/credentials/homonyms/pending/remove; 0020 em core/credentials/homonyms/pending/reset). Uma regressão que só aparece com a cadeia completa (ex.: reset sem a ação 'remove-student' de 0020, ou o cleanup antigo sem 0033) passa verde. Além disso ~30 linhas de bootstrap são copiadas 7 vezes, e cada cópia evolui separadamente (foi assim que as listas divergiram).

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/runtime/reconciliation-database-v1.ts (fixture de teste, não código de produção) com uma única função:
   export async function createReconciliationDatabaseV1(prefix: string) {
     const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://invalid'); /* mesma guarda 127.0.0.1 + /portal705_test */
     const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
     const name = prefix + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
     await cluster.unsafe('CREATE DATABASE ' + name);
     const url = new URL(target); url.pathname = '/' + name;
     const owner = postgres(url.toString(), { max: 1, onnotice: () => undefined });
     const schema = { unsafe: (sql: string, p: readonly unknown[] = []) => owner.unsafe(sql, [...p] as never[], { prepare: false }) };
     await applyCurrentGradebookSchemaV1(schema, process.cwd());
     for (const file of portalMigrations(n => n <= 24)) { if (file.startsWith('0019_')) await schema.unsafe('UPDATE student_portal.publication_control_v2 SET enabled=true'); await schema.unsafe(read(file)); }
     await applyReconciliationCandidateSchemaV1(schema, process.cwd()); // plano oficial :96-102
     for (const file of portalMigrations(n => n >= 26)) await schema.unsafe(read(file)); // 0026..0035, na ordem do ledger migrations/student-portal/README.md
     return { cluster, owner, url, name, async close() { await owner.end({ timeout: 2 }); await cluster.unsafe('DROP DATABASE ' + name); await cluster.end({ timeout: 2 }); } };
   }
2) Em cada arquivo substituir o bloco ANTES (ex. core:46-70 / credentials:37-68 / homonyms:38-62 / pending:48-87 / prepare-response:45-62 / remove:29-51 / reset:63-86) por DEPOIS: `const db = await createReconciliationDatabaseV1('portal1269_core_'); owner = db.owner; ...` mantendo apenas os INSERTs sintéticos específicos de cada suíte; no afterAll trocar o DROP manual por `await db.close()` (após encerrar app/portal/peer).
3) Remover os imports agora ociosos (readFileSync/readdirSync, applyCurrentGradebookSchemaV1) dos 7 arquivos.
4) Validar com `npm run test:student-portal-postgres` (PORTAL_TEST_DATABASE_URL local) e no job 'Portal native PostgreSQL and role isolation'. Se algum cenário falhar com a cadeia completa, corrigir a expectativa do teste ou abrir issue do defeito real — nunca recolocar a omissão da migration.
Sem mudança de contrato, migration ou código de produção.

**Ganho**

Testes de conciliação passam a refletir o esquema de produção; elimina ~180 linhas duplicadas e o risco de novas divergências silenciosas entre as 7 cópias.

**Risco / cuidados da correção**

Médio-baixo: a cadeia completa pode revelar diferenças reais de comportamento (ex.: 0033 muda o cleanup, 0035 a coordenação do ano) e exigir ajuste de expectativas; o tempo de bootstrap aumenta poucos segundos por suíte.

---

### TST-017 · BAIXA · Frequency PostgreSQL V2 não dispara quando muda o teste nativo tests/collector/pairing-admission-v2 (e não tem concurrency)

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/frequency-postgres-v2.yml:3-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L3-L26) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`tests/collector/pairing-admission-v2.integration.test.ts:76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/pairing-admission-v2.integration.test.ts#L76) |

**Evidência**

`````yaml
Filtro de caminhos, linhas 4-14: 'server/attendance/**', 'server/collector/**', 'server/student-identity/reconciliation/**', 'server/student-portal/**', 'server/gradebook/application/settings/year-reset-v1.ts', 'migrations/**', 'shared/attendance-contracts/**', 'tests/attendance/**', o próprio workflow e 'package*.json'. Matriz, linha 26: `- tests/collector/pairing-admission-v2.integration.test.ts`. Fora deste job, o teste é sempre pulado: tests/collector/pairing-admission-v2.integration.test.ts:10 `const url = process.env.ATTENDANCE_TEST_POSTGRES_URL;` e :76 `describe.skipIf(!url)(...)`. O workflow também não tem bloco `concurrency` (compare com validate-pull-request.yml:12-14).
`````

**Problema**

Um PR que altere só esse teste de integração (multiconexão real de pareamento do coletor) não dispara nenhum job com PostgreSQL. No validate-pull-request ele é pulado em silêncio, porque não existe URL de banco ali, então a mudança chega à main sem ter sido executada. Sem `concurrency`, cada novo push num PR que toca migrations/** ou package*.json mantém vivos os 3 jobs da matriz do push anterior (até 15 min cada), que disputam a fila de runners com os gates obrigatórios.

**Correção necessária (passo a passo, linha a linha)**

1) .github/workflows/frequency-postgres-v2.yml, depois da linha 12 (`- 'tests/attendance/**'`), acrescente:
```yaml
      - 'tests/collector/pairing-admission-v2.integration.test.ts'
```
(ou `- 'tests/collector/**'`, se a intenção for cobrir futuros testes nativos do coletor).
2) Depois de `permissions:` (linhas 16-17), acrescente:
```yaml
concurrency:
  group: frequency-postgres-v2-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```
3) Opcional, contra falso verde: depois do passo da linha 56-57, adicione um passo que leia frequency-native-result.json e falhe se `numPassedTests === 0`. Isso detecta a suíte inteira pulada por variável de ambiente renomeada.
4) Validação: actionlint (job static) e um PR de teste que altere só o arquivo do coletor deve mostrar o workflow "Frequency PostgreSQL V2" em execução.

**Ganho**

O teste nativo de admissão de pareamento passa a ser executado sempre que muda, e execuções obsoletas deixam de ocupar runners.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O filtro de caminhos (frequency-postgres-v2.yml:4-14) não inclui tests/collector/**, mas a matriz (linha 26) roda tests/collector/pairing-admission-v2.integration.test.ts. Esse teste usa `describe.skipIf(!url)` com `ATTENDANCE_TEST_POSTGRES_URL` (linhas 10 e 76), e o grep mostra que essa variável só existe neste workflow (linha 42). Um PR que altere só o teste não o executa em lugar nenhum. O workflow também não tem bloco `concurrency`, ao contrário de validate-pull-request.yml:12-14 e deploy-student-portal.yml:16-18. A correção (caminho mais concurrency no padrão já usado no repositório) é segura. Severidade baixa adequada.

</details>

---

### TST-018 · BAIXA · Teste de CI valida o schema legado streams/versions, removido do banco (migrations/postgres)

| Campo | Valor |
|---|---|
| Local | [`migrations/postgres/0002_gradebook_production_v1.sql:1-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/postgres/0002_gradebook_production_v1.sql#L1-L30) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts:7-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts#L7-L117)<br>[`migrations/postgres/0001_bn_benchmark_v1.sql:1-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/postgres/0001_bn_benchmark_v1.sql#L1-L125)<br>[`docs/infra/supabase-reconciliation/REPORT.md:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/REPORT.md#L52)<br>[`docs/infra/supabase-reconciliation/REPORT.md:104-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/REPORT.md#L104-L105)<br>[`docs/infra/supabase-reconciliation/migration-map.json:4-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/migration-map.json#L4-L42) |

**Evidência**

`````sql
migrations/postgres/0002_gradebook_production_v1.sql:1-1036 cria 29 tabelas gradebook.*_streams/*_versions (por exemplo :61 `CREATE TABLE IF NOT EXISTS gradebook.academic_entity_streams`) e migrations/postgres/0001_bn_benchmark_v1.sql:1-125 cria o schema bn_benchmark. O ledger registra que ambos foram destruídos pelo reset 20260908213513 'reset_gradebook_for_simplified_rebuild' (docs/infra/supabase-reconciliation/REPORT.md:52, :63 'DROP SCHEMA/CASCADE ... gradebook/bn_benchmark'), e o mesmo relatório diz que 'As fontes Postgres anteriores pertencem ao modelo legado; não restaurar streams/versions'. O snapshot de produção não tem nenhuma dessas tabelas. Ainda assim, tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts:7-13 lê esse arquivo e, sob o título `describe('PostgreSQL gradebook production schema v1', ...)`, verifica as 29 tabelas, o `authority_mode`, o staging e as seis 'logical migrations'. Ele roda em todo `npm run verify` (vitest.config.ts:6 inclui tests/**/*.test.ts). Nenhum script de CI aplica migrations/postgres.
`````

**Problema**

O CI mantém um teste de 117 linhas que chama de 'production schema' um modelo que não existe mais e que o AGENTS.md declara substituído ('A reconstrução #613 ... governa o modelo relacional, não o antigo schema streams/versions'). O teste não protege nada em produção, gasta manutenção e induz a erro quem procura o schema atual do Banco. O diretório migrations/postgres também não tem README avisando que é legado, ao contrário dos demais módulos (student-photos, student-portal, gradebook-simplified), o que facilita um replay acidental.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts. `grep -rn "0002_gradebook_production_v1" tests scripts` mostra que é a única referência em teste ou script. 2) NÃO editar nem mover migrations/postgres/0001_bn_benchmark_v1.sql nem 0002_gradebook_production_v1.sql: o mapa de reconciliação depende do caminho e do SHA-256 exatos desses arquivos (docs/infra/supabase-reconciliation/migration-map.json:4-42, nível H para a 0002 e B para a 0001), e mudar um byte quebra a evidência. 3) Criar migrations/postgres/README.md com duas linhas: 'Fontes históricas do modelo streams/versions e do benchmark, aplicadas em 20260907172144/20260908103626 e destruídas pelo reset 20260908213513. Mantidas só como proveniência do ledger; não reaplicar.' 4) Validar com npm run verify (o arquivo removido não é importado por outro teste).

**Ganho**

Um teste a menos validando um schema inexistente, menos confusão sobre qual é o schema produtivo do Banco e proteção explícita contra replay de SQL legado.

**Risco / cuidados da correção**

Nenhum para produção. Não alterar os SQL legados, para preservar a reconciliação do ledger.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts:7-13 lê migrations/postgres/0002_gradebook_production_v1.sql e verifica 29 tabelas streams/versions, authority_mode e as migrations lógicas. O arquivo roda em todo npm test (vitest.config.ts:6). O próprio relatório de reconciliação diz 'As fontes Postgres anteriores pertencem ao modelo legado; não restaurar streams/versions' (docs/infra/supabase-reconciliation/REPORT.md:80) e registra o reset 20260908213513 que destruiu os schemas gradebook/bn_benchmark. O teste é a única referência aos SQL legados em tests e scripts. A correção preserva os arquivos usados como evidência no migration-map.json, e o README proposto segue a orientação de migrations/README.md de consultar o README de cada módulo. A severidade baixa é justa.

</details>

---

### TST-019 · BAIXA · Código de produção do Dashboard moldado por um teste que lê o texto-fonte (comentário e NOSONAR)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-dashboard-v5.ts:40-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-dashboard-v5.ts#L40-L45) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:62-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts#L62-L64)<br>[`tests/gradebook/performance/performance-count-proof-852.test.ts:1062-1085`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-count-proof-852.test.ts#L1062-L1085) |

**Evidência**

`````ts
performance-dashboard-v5.ts:40-45:
```
// A UI test reads this exact comparison in the source.
if (buckets.some((bucket) => bucket === 'below'))
  groups.withBelow.push(studentId); // NOSONAR
else if (buckets.length > 0 && buckets.every((bucket) => bucket === 'above')) {
  groups.allAtOrAbove.push(studentId);
} else groups.pending.push(studentId);
```
tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:62-64: `expect(service).toContain("bucket === 'below'"); expect(service).toContain("buckets.every((bucket) => bucket === 'above')");`.
O comportamento já é verificado de forma funcional em tests/gradebook/performance/performance-count-proof-852.test.ts:1062-1085, que compara `buildPerformanceDashboardOverviewV5(analysis).groups` com o oráculo.
`````

**Problema**

Um teste que procura trechos literais do código-fonte trava a forma do código: escrever `buckets.includes('below')` quebraria o teste sem mudar o comportamento. Por isso o arquivo de produção carrega um comentário explicando o teste e um `// NOSONAR` que silencia o Quality Gate, e o estilo de chaves fica inconsistente. A cobertura real já está no teste comportamental 852.

**Correção necessária (passo a passo, linha a linha)**

1) tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:62-64: remover as asserções de texto `expect(service).toContain(...)` sobre buildPerformanceDashboardOverviewV5 e as comparações de buckets. A garantia funcional segue em performance-count-proof-852.test.ts:1062-1085.
2) performance-dashboard-v5.ts:40-45. DEPOIS:
```
if (buckets.includes('below')) groups.withBelow.push(studentId);
else if (buckets.length > 0 && buckets.every((bucket) => bucket === 'above')) groups.allAtOrAbove.push(studentId);
else groups.pending.push(studentId);
```
sem o comentário e sem `// NOSONAR`.
3) Validar com os dois arquivos de teste citados e com o Quality Gate do SonarQube no PR.

**Ganho**

Some o comentário técnico e a supressão de análise estática do código de produção, e o teste deixa de impedir refatorações equivalentes.

**Risco / cuidados da correção**

Muito baixo.

---

### TST-020 · BAIXA · readSealsV1: o caminho individual (sealsOfV1) e o lote sem cache são inalcançáveis em produção e só os testes os exercitam

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/seals-read-v1.ts:103-184`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seals-read-v1.ts#L103-L184) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/admin/queries-v2.ts:43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L43)<br>[`server/student-portal/admin/seal-source-batch-v1.ts:78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seal-source-batch-v1.ts#L78)<br>[`server/student-portal/admin/api-v1.ts:107`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L107)<br>[`tests/student-portal/admin/seals-read-v1.test.ts:101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/seals-read-v1.test.ts#L101)<br>[`tests/student-portal/admin/seal-source-batch-v1.test.ts:193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/seal-source-batch-v1.test.ts#L193) |

**Evidência**

`````ts
api-v1.ts:107-118 sempre passa `const pendingSealWrites: SealCacheWriteV1[] = []` para readAdminV2, que repassa a readSealsV1 (queries-v2.ts:52-53). Em seals-read-v1.ts:116-117, `const useBatch = rows.length > 1 || pendingCacheWrites !== undefined || ...` é sempre true em produção. Por isso as linhas 111-114 (adaptador sql) e 118-124, a função sealsOfV1 (167-184), `pendingCacheWrites !== undefined ? now : undefined` (128) e `plans = pendingCacheWrites ? ... : null` (130) nunca seguem o outro ramo, assim como o fallback `snapshotNow ?? (await authNowV1(tx))` em seal-source-batch-v1.ts:78. Mesmo assim, tests/student-portal/admin/seals-read-v1.test.ts:101-122 ('reads one record...'), seal-source-batch-v1.test.ts:193,216,241,270 e atomic-publication-v2.postgres.ts:342-347 chamam readSealsV1 sem o 5º argumento.
`````

**Problema**

Há dois caminhos de cálculo de selos para uma conta: o individual, via publicationContextV1, e o em lote, via sealContextsBatchV1 com cache. Produção usa só o segundo, e vários testes validam o primeiro ou o lote sem cache. Assim, parte da cobertura não corresponde ao que roda (C2/C3), e o parâmetro opcional esconde que o cache é obrigatório.

**Correção necessária (passo a passo, linha a linha)**

1) seals-read-v1.ts: tornar `pendingCacheWrites: SealCacheWriteV1[]` obrigatório (linha 108). Apagar 111-114, 116-124 e sealsOfV1 (167-184). Trocar 128 por `now` e 130 por `const plans = await readSealCacheV1(tx, [...contexts.values()]);`. Em batchSealsOfV1, os tipos passam a `plans: SealPlansV1` e `pendingCacheWrites: SealCacheWriteV1[]` (linhas 76, 79 e 90 sem `?.`/`&&`). Remover os imports de StudentPortalPostgresPersistenceV1, StudentPortalPostgresSqlV1 e publicationContextV1 se ficarem sem uso.
2) queries-v2.ts:43: `pendingSealWrites: SealCacheWriteV1[]` obrigatório.
3) seal-source-batch-v1.ts:39 e 78: `snapshotNow: Date` obrigatório e `const now = snapshotNow;`.
4) Testes: passar `[]` como 5º argumento nos pontos citados e ajustar as contagens esperadas de SQL, que ganham a leitura de metadados e a do cache. Reescrever 'reads one record...' para o caminho em lote (mockar sealContextsBatchV1/sealSourcesBatchV1 como no primeiro teste).
Validar: npx vitest run tests/student-portal/admin/seals-read-v1.test.ts tests/student-portal/admin/seal-source-batch-v1.test.ts e, no final, npm run verify (inclui o .postgres).

**Ganho**

Cerca de 35 linhas e um caminho de cálculo a menos. Os testes passam a cobrir exatamente o caminho de produção (com cache).

**Risco / cuidados da correção**

Baixo: o comportamento de produção não muda; só os testes precisam de ajuste.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. readAdminV2 tem um único chamador (api-v1.ts:110), que sempre passa `pendingSealWrites` (array, linha 107). Logo `useBatch` (seals-read-v1.ts:116-117) é sempre verdadeiro em produção. As linhas 118-124, a função sealsOfV1 (167-184) e os ramos `pendingCacheWrites !== undefined ? now : undefined` (128) e `? ... : null` (130) só seguem o outro caminho nos testes que chamam readSealsV1 sem o 5º argumento (seal-source-batch-v1.test.ts:193, 216, 241 e 270; seals-read-v1.test.ts:105 e 115; atomic-publication-v2.postgres.ts:342 e 387). sealContextsBatchV1 tem um único chamador (seals-read-v1.ts:60), e o fallback `snapshotNow ?? authNowV1` (seal-source-batch-v1.ts:78) também fica inalcançável. A correção é coerente e não muda o comportamento de produção. A categoria 'testes' é aceitável (também caberia codigo-morto), e baixa é justa.

</details>

---

### TST-021 · BAIXA · Classificação de leitura/escrita do limitador do ADM testada em quatro arquivos, com casos sobrepostos e uma asserção redundante

| Campo | Valor |
|---|---|
| Local | [`tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:68-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts#L68-L82) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/admin-rate-limit-v1.test.ts:166-193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-rate-limit-v1.test.ts#L166-L193),219-234<br>[`tests/admin-groups-v1.test.ts:467-472`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-groups-v1.test.ts#L467-L472)<br>[`tests/admin-rate-limit-coverage-v1.test.ts:63-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-rate-limit-coverage-v1.test.ts#L63-L68) |

**Evidência**

`````ts
69  it.each(['pending-count', 'automatic-report', 'catalog', 'list', 'detail'])(
70    '%s is a read',
71    (operation) => {
72      expect(classifyAdminOperationV1(RECONCILIATION_ROUTE_V1, 'POST', { operation })).toBe('read');
73      expect(RECONCILIATION_READ_OPERATIONS_V1).toContain(operation);

tests/admin-rate-limit-v1.test.ts:179-193  for (const operation of ['catalog', 'list', 'detail']) ... toEqual(['read','read','read','write'])
tests/admin-groups-v1.test.ts:467-472  classifyAdminOperationV1('/api/platform/groups', 'POST', { operation })
tests/admin-rate-limit-coverage-v1.test.ts:63-68  classifyAdminOperationV1(PUBLIC_DEMO_ADMIN_PATH_V1, ...)
`````

**Problema**

Os testes da mesma função pura (server/http/admin-rate-limit-v1.ts:129-160) estão espalhados por um arquivo nomeado pelo evento de revisão ('revisao'), um de grupos, um de cobertura e o próprio do limitador, e repetem 'catalog/list/detail = read' em dois lugares. A linha 73 é tautológica: `classifyAdminOperationV1` devolve 'read' para a rota de conciliação justamente porque a operação está em RECONCILIATION_READ_OPERATIONS_V1 (linha 143 do módulo). Quem muda a regra precisa caçar quatro arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/admin-rate-limit-v1.test.ts, crie um único `describe('classifyAdminOperationV1')` com um `it.each` de linhas `[path, method, payload, esperado]` reunindo: reconciliação (pending-count, automatic-report, catalog, list, detail = read; import/apply = write), grupos (list, members, find-people, history = read; add-member, remove-member, create-group = write), demo pública (`{}` = read; `{enabled:true}` = write), council-workspace (workspace = read; decision = write) e import-diagnostics (GET = read; POST = import), além das linhas 219-234 atuais.
2) Apague o `describe('A26 ...')` em tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:68-82 e os imports das linhas 11-15 que ficarem sem uso. O arquivo fica só com A25 (sessão), que também pode ir para tests/admin-session-revocation-v1.test.ts.
3) Apague tests/admin-groups-v1.test.ts:467-472 e tests/admin-rate-limit-coverage-v1.test.ts:63-68, com seus imports.
Para validar: `npx vitest run tests/admin-*.test.ts`.

**Ganho**

Um único lugar com a tabela completa de leitura e escrita, sem casos repetidos nem asserção tautológica.

**Risco / cuidados da correção**

Nenhum.

---

### TST-022 · BAIXA · Helpers do comentário de frequência duplicados em dois arquivos de teste que podem ser fundidos

| Campo | Valor |
|---|---|
| Local | [`tests/attendance/frequency-comment-open-day-v2.test.ts:10-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/frequency-comment-open-day-v2.test.ts#L10-L37) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/attendance/frequency-comment-v2.test.ts:12-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/frequency-comment-v2.test.ts#L12-L46) |

**Evidência**

`````ts
10 const TODAY = '2026-10-22';
11 const weekdays = (() => {
12   const dates: string[] = [];
13   for (let at = Date.parse('2026-02-23T12:00:00Z'); ; at += 86_400_000) {
...

tests/attendance/frequency-comment-v2.test.ts:
12 const TODAY = '2026-10-22';
14 const weekdays = (() => {
15   const dates: string[] = [];
16   for (let at = Date.parse('2026-02-23T12:00:00Z'); ; at += 86_400_000) {
`````

**Problema**

Os dois arquivos testam a mesma função (`frequencyCommentV2`) com o mesmo calendário sintético, mas mantêm cópias de `TODAY`, `weekdays` e do montador de dias (`comment` em open-day:21-37, `lessonDay`/`year` em comment-v2:24-43). Se a regra de dias letivos da fixture mudar (por exemplo, para incluir sábados simbólicos), as cópias divergem.

**Correção necessária (passo a passo, linha a linha)**

Mova os sete `it` de tests/attendance/frequency-comment-open-day-v2.test.ts para um novo `describe('dia não lido por inteiro', ...)` no fim de tests/attendance/frequency-comment-v2.test.ts, reutilizando `TODAY`, `weekdays` e `lessonDay` (troque `comment(dates, isComplete)` por uma variação de `year` que aceite `complete: isComplete(date)`). Depois apague tests/attendance/frequency-comment-open-day-v2.test.ts. Para validar: `npx vitest run tests/attendance/frequency-comment-v2.test.ts` com 19 testes.

**Ganho**

Um arquivo a menos e um único calendário sintético para a regra do comentário de frequência.

**Risco / cuidados da correção**

Nenhum.

---

### TST-023 · BAIXA · Asserções `rejects.toBeDefined()` aceitam qualquer erro, inclusive falha de fixture ou TypeError

| Campo | Valor |
|---|---|
| Local | [`tests/attendance/postgres-v2.test.ts:1658-1682`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L1658-L1682) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/attendance/postgres-v2.test.ts:2091-2103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L2091-L2103)<br>[`tests/attendance/postgres-v2.test.ts:252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L252) (aceitável: o erro é forçado por SELECT 1/0) |

**Evidência**

`````ts
1659    for (const input of [
1660      collection({ marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 7 as 1, mark: 'X' }] }),
1661      collection({ marks: [{ recordKey: 'wrong', date: '2026-01-05', slot: 1, mark: 'X' }] }),
1662      collection({ observedAt: '2099-01-01T00:00:00Z' }),
...
1674      await expect(service.execute(input, actor)).rejects.toBeDefined();
...
2093    for (const role of ['anon', 'authenticated', 'student_portal_app'])
2094      await expect(
2095        pg.transaction(async (tx) => { await tx.query(`SET LOCAL ROLE ${role}`); ... }),
2099      ).rejects.toBeDefined();
2100    await expect(
2101      database.executeNative("UPDATE attendance.source_mark_v2 SET mark='J'", []),
2102    ).rejects.toBeDefined();
`````

**Problema**

O teste 'rejects future/year/slot/membership/duplicate ... atomically' passa com qualquer rejeição. Se a validação deixar de existir e o caminho quebrar por outro motivo (por exemplo, um TypeError no service ou uma violação de constraint de outra coisa), ele continua verde. O mesmo vale para as linhas 2094-2102: não distingue 'permissão negada' (42501) de erro de sintaxe, nem 'trigger de imutabilidade' (o ERRCODE 23514 de migrations/attendance/0001_frequency_v2.sql:105) de falta de grant. native-stack-v2.integration.test.ts:472-474 já faz o certo com `rejects.toMatchObject({ code: '42501' })`.

**Correção necessária (passo a passo, linha a linha)**

1) Em postgres-v2.test.ts:1659-1674, transforme a lista em pares `[input, code]` e use `await expect(service.execute(input, actor)).rejects.toMatchObject({ code })`. Os códigos esperados, a confirmar ao rodar uma vez: slot 7 e recordKey inexistente => 'invalid-request' ou 'source-invalid'; futuro e ano 2027 => 'source-invalid'; recordKey duplicado => 'invalid-request'. As linhas 1676-1678 já usam `{ code: 'source-invalid' }` como modelo.
2) Em 2094-2099, troque por `.rejects.toMatchObject({ code: '42501' })` (o PGlite expõe `code`, como já usado em tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts:120).
3) Em 2100-2102, use `.rejects.toThrow('frequency-evidence-immutable')`. Se o executeNative rodar como gradebook_app sem grant de UPDATE e o erro for 42501, rode o UPDATE como dono (`pg.exec`) para que o teste prove de fato o trigger.
Para validar: `npx vitest run tests/attendance/postgres-v2.test.ts`.

**Ganho**

Os testes passam a reprovar quando a regra deixa de existir, e não só quando nada falha.

**Risco / cuidados da correção**

Baixo. Exige descobrir os códigos exatos na primeira execução.

---

### TST-024 · BAIXA · Testes de 'voltar' do celular dormem cerca de 14 s de tempo real (ticks de 450/600 ms) e um deles vaza stub global quando falha

| Campo | Valor |
|---|---|
| Local | [`tests/back-heroui-windows-v1.test.tsx:8-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/back-heroui-windows-v1.test.tsx#L8-L201) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/back-layers-and-steps-v1.test.tsx:7-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/back-layers-and-steps-v1.test.tsx#L7-L11),85-95,122<br>[`tests/back-overlay-entries-v1.test.tsx:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/back-overlay-entries-v1.test.tsx#L6),93<br>[`tests/draft-back-guard-v1.test.tsx:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/draft-back-guard-v1.test.tsx#L8),21,35,47,57 |

**Evidência**

`````tsx
8 const tick = (ms = 0) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
9 async function phoneBack() {
10   window.history.back();
11   await tick(80);
...
87    await tick(450);
...
191    vi.stubGlobal('navigator', { ...navigator, userActivation: { isActive: true } });
...
200    vi.unstubAllGlobals();

Soma de tick() por arquivo: back-heroui-windows 5090 ms (+6 phoneBack), back-layers-and-steps 4980 ms (+9 phoneBack), draft-back-guard 1820 ms, back-overlay-entries 860 ms.
`````

**Problema**

Os quatro arquivos esperam o tempo real das janelas de src/shared/ui/history-step-v1.ts:13 (SETTLE_MS_V1 = 400) e src/platform/back-closes-overlay-v1.ts:27 (RELEASE_MS_V1 = 400): mais de 12 s de sleep somados, fora os 80 ms de cada phoneBack. Num CI carregado, margens como 450 ms sobre 400 ms ou 20 ms para o pushState podem estourar e o teste falha sem defeito real. Em back-heroui-windows-v1.test.tsx:190-201, `vi.unstubAllGlobals()` fica dentro do `it`: se uma asserção falhar antes, o navigator falso (cópia rasa sem os getters do protótipo) vaza para os testes seguintes, porque o afterEach (linhas 18-21) só chama `restoreAllMocks`.

**Correção necessária (passo a passo, linha a linha)**

1) Nos quatro arquivos, use relógio falso só para timers e Date: `beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }))` e `const tick = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));` (antes: `new Promise(r => setTimeout(r, ms))`). No afterEach, `vi.useRealTimers()`.
2) Se a travessia de histórico do jsdom não avançar com timers falsos, a alternativa mínima é exportar `SETTLE_MS_V1` e `RELEASE_MS_V1` e usar `tick(SETTLE_MS_V1 + 10)` no lugar de 450/600, removendo os números mágicos.
3) Em back-heroui-windows-v1.test.tsx, mova `vi.unstubAllGlobals()` da linha 200 para o afterEach (linhas 18-21).
Para validar: `npx vitest run tests/back-*.test.tsx tests/draft-back-guard-v1.test.tsx` e compare a duração.

**Ganho**

Cerca de 14 s a menos no `npm test` e menos falsos vermelhos por timing.

**Risco / cuidados da correção**

Médio: o jsdom agenda a travessia de `history.back()` internamente. Confirme que os eventos popstate e hashchange são entregues com timers falsos antes de aplicar a todos os arquivos.

---

### TST-025 · BAIXA · Checagens textuais do workflow de deploy (D1 histórico) duplicam o teste que executa o próprio script do workflow

| Campo | Valor |
|---|---|
| Local | [`tests/cloudflare-paid-runtime.test.ts:28-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/cloudflare-paid-runtime.test.ts#L28-L40) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |

**Evidência**

`````ts
28  it('deploys inherited settings without requiring, binding or deleting historical D1', () => {
...
34    expect(workflow).toContain('d1_databases: []');
35    expect(workflow).toContain("config.vars?.GRADEBOOK_STORAGE_PROVIDER !== 'postgres'");
37    expect(workflow).toContain('config.env.production = {');
38    expect(workflow).not.toContain('cpu_ms');
39    expect(workflow).not.toContain('placement');

tests/collector/production-bindings.test.ts:
37    const result = configure(approved);   // executa o heredoc NODE do workflow
42    expect(result.config.env.production.d1_databases).toEqual([]);
`````

**Problema**

production-bindings.test.ts extrai o script `node --input-type=module <<'NODE'` de .github/workflows/deploy-cloudflare-pages.yml:179-225 e o EXECUTA contra o wrangler.jsonc, verificando o resultado (linhas 35-57). Já cloudflare-paid-runtime.test.ts:34-37 checa os mesmos pontos por substring do YAML. Basta reformatar o script (outra indentação, `config.env.production ={`) para o teste textual quebrar sem mudança de comportamento. E a regra 'provider precisa ser postgres' só é coberta pelo texto, não pela execução.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/cloudflare-paid-runtime.test.ts:28-40, apague as linhas 34-39 (as checagens por substring do workflow) e mantenha 30-33 (wrangler.jsonc sem database_id/GRADEBOOK_D1) e a linha 36 (`not.toMatch(/wrangler\s+d1\s+(delete|execute)/)`), que protege contra um comando destrutivo.
2) Em tests/collector/production-bindings.test.ts, linha 44, acrescente o caso 'non-postgres' ao `it.each`, com `if (kind === 'non-postgres') config.vars.GRADEBOOK_STORAGE_PROVIDER = 'd1';` (cobre o throw do workflow linha 184-186). No primeiro teste (35-43), acrescente `expect(result.config.env.production.limits).toBeUndefined(); expect(result.config.env.production.placement).toBeUndefined();` (cobre as linhas 38-39 removidas).
Para validar, rode os dois arquivos.

**Ganho**

Remove a duplicação e troca asserções frágeis por verificação do resultado real do script, incluindo o caso do provider que hoje só é coberto pelo texto.

**Risco / cuidados da correção**

Baixo.

---

### TST-026 · BAIXA · Teste do workflow OIDC do Entra fixa detalhes cosméticos (horário do cron e textos do resumo) que não são propriedades de segurança

| Campo | Valor |
|---|---|
| Local | [`tests/entra/operations-oidc-workflow.test.ts:29-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/operations-oidc-workflow.test.ts#L29-L81) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |

**Evidência**

`````ts
34    expect(workflow).toContain("cron: '15 10 * * *'");
...
73    expect(workflow).toContain('isolation probe:');
...
78    expect(workflow).toContain('Critical Entra configuration drift detected.');
79    expect(workflow).toContain('"- Drift: "');
`````

**Problema**

As asserções de segurança do arquivo têm valor: id-token write, contents read, ausência de secrets, `test "$GITHUB_REF" = "refs/heads/main"` e ausência de upload-artifact. Já mudar o horário da auditoria diária, reescrever a mensagem do resumo ou o rótulo 'isolation probe:' quebra o teste sem afetar segurança nem comportamento.

**Correção necessária (passo a passo, linha a linha)**

Em tests/entra/operations-oidc-workflow.test.ts, troque a linha 34 por `expect(workflow).toMatch(/schedule:\s*\n\s*- cron:/u)` (garante só que há agenda) e apague as linhas 73, 78 e 79. Mantenha a linha 77 (`.drift.status != "critical"`), que verifica o fail-closed. Para validar: `npx vitest run tests/entra/operations-oidc-workflow.test.ts`.

**Ganho**

Ajustes operacionais do workflow (horário, redação do resumo) deixam de exigir edição do teste.

**Risco / cuidados da correção**

Nenhum.

---

### TST-027 · BAIXA · Testes dependentes da ordem: estado criado num `it` é exigido em outro (Conselho V3 e Tratamento de diagnósticos)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/council-v3/relational-council-service-v3.test.ts:359-449`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-service-v3.test.ts#L359-L449) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/gradebook/audit-treatment/import-diagnostic-treatment-service-v1.test.ts:179-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-treatment/import-diagnostic-treatment-service-v1.test.ts#L179-L205)<br>[`tests/gradebook/audit-treatment/import-diagnostic-treatment-contract-schema-v1.test.ts:135-144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-treatment/import-diagnostic-treatment-contract-schema-v1.test.ts#L135-L144) (apaga o diagnóstico que os testes seguintes reutilizam) |

**Evidência**

`````ts
359  it('serializes concurrent stale writes with CAS and keeps a retry idempotent', async () => {
361    const first = request('reopen', {
362      expectedVersion: 7,   // versão deixada pelo teste anterior (linha 329)
...
419 it('uses the shared presentation for the current decision and vote timeline', async () => {
428        timeline: expect.arrayContaining([ ... action: 'decision-recorded' ... 'vote-recorded' ...

tests/gradebook/audit-treatment/import-diagnostic-treatment-service-v1.test.ts:
191    expect(response.items).toHaveLength(3);   // soma das ações gravadas nos dois testes anteriores
`````

**Problema**

O teste das linhas 359-383 só funciona se o teste de ciclo de vida (132-357) rodar antes e deixar a sessão na versão 7. O das linhas 419-449 depende da decisão e do voto gravados por ele. Em import-diagnostic-treatment-service-v1.test.ts:179-205, o `toHaveLength(3)` depende das ações gravadas nos dois testes anteriores (duas na linha 87/103 e uma na 149). Rodar um teste isolado (`-t`, `it.only`, reordenação, sharding) dá falso vermelho. Além disso, o título 'serializes concurrent stale writes' descreve concorrência, mas as chamadas são sequenciais. A concorrência real não é testada.

**Correção necessária (passo a passo, linha a linha)**

1) Em relational-council-service-v3.test.ts, mova o conteúdo do `it` 359-383 para o fim do teste de ciclo de vida (depois da linha 356) e renomeie para 'recusa CAS obsoleto e mantém o retry idempotente'. Também mova o `it` 419-449 para dentro dele (depois do voto, linha 245) ou crie a decisão e o voto no próprio teste, usando outra turma (por exemplo, `INSERT ... turma 11`) no beforeAll.
2) Em import-diagnostic-treatment-service-v1.test.ts:179-205, troque o `toHaveLength(3)` por uma contagem lida do banco no mesmo teste (`SELECT count(*) FROM gradebook.importacao_diagnostico_tratamento WHERE ano=2026`) ou reconstrua o estado num `beforeEach`.
3) Se quiser testar concorrência real do CAS do Conselho, isso precisa de PostgreSQL nativo com várias conexões, como em tests/collector/pairing-admission-v2.integration.test.ts. O PGlite serializa as consultas.
Para validar, rode cada `it` isoladamente com `-t`.

**Ganho**

Testes independentes e reordenáveis, com títulos fiéis ao que é verificado.

**Risco / cuidados da correção**

Baixo.

---

### TST-028 · BAIXA · Fixture SQL 'student-presentation-relation' substitui a view real por uma versão legada divergente em 8 suítes

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/fixtures/student-presentation-relation.sql:1-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/student-presentation-relation.sql#L1-L10) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/student-portal/revisions/council-revisions-v1.test.ts:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/revisions/council-revisions-v1.test.ts#L20)<br>[`tests/gradebook/performance/parallel-visibility-848-sql.test.ts:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-visibility-848-sql.test.ts#L20)<br>[`tests/gradebook/performance/relational-performance-v2.test.ts:110`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-v2.test.ts#L110)<br>[`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:167-176`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L167-L176) |

**Evidência**

`````sql
:1-4 '-- Legacy read-model fixtures install only schema 0001, before reconciliation tables existed.' e `CREATE VIEW gradebook.student_presentation_v1 AS SELECT id AS student_id, ano AS academic_year, nome AS name FROM gradebook.aluno;`. A view real (migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:167-176) tem `WITH (security_barrier=true)` e `CASE WHEN s.name_source='report' THEN COALESCE(o.name,a.nome) ELSE a.nome END`. É usada por tests/student-portal/revisions/council-revisions-v1.test.ts:20, tests/gradebook/performance/parallel-visibility-848-sql.test.ts:20, relational-performance-v2.test.ts:110 e mais 5 arquivos. Já existe `installReconciliationSchemaFixtureV1` (tests/student-portal/year-reset/schema-fixture.ts:59-76), que aplica a 0015 real.
`````

**Problema**

Compatibilidade de teste com um estado de schema que não existe mais em produção (C3). As suítes de Desempenho e Conselho nunca exercitam o nome vindo do Relatório (`name_source='report'`) e podem passar com uma view diferente da que roda em produção.

**Correção necessária (passo a passo, linha a linha)**

Nos 8 arquivos, trocar ANTES `await pg.exec(readFileSync('tests/gradebook/fixtures/student-presentation-relation.sql', 'utf8'));` por DEPOIS `await installReconciliationSchemaFixtureV1(pg);`, após criar o papel gradebook_app e aplicar a 0001, como já fazem os testes de importação. Depois apagar a fixture .sql. Verificar caso a caso as suítes que aplicam só a 0001 (a 0018 de identidade compartilhada vem junto com o instalador). Validar com `npx vitest run tests/gradebook/performance tests/gradebook/council-v3 tests/student-portal/revisions`.

**Ganho**

As suítes de leitura passam a usar a view de produção, com cobertura do caminho de nome do Relatório e do security_barrier.

**Risco / cuidados da correção**

Médio-baixo: alguma suíte pode depender do schema mínimo e exigir ajuste de seed (student_uid).

---

### TST-029 · BAIXA · import-audit-contract-v1 só afirma valores de literais montados no próprio teste

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts:1-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts#L1-L172) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |

**Evidência**

`````ts
Linhas 72-123: o teste monta `const batch = { ... status: 'review-required', ... } satisfies ImportBatchResultV1;` e depois faz `expect(batch.status).toBe('review-required'); expect(batch.status).not.toBe('failed');`. :146-147 `expect(approvedBatch.summary.criticalErrorCount).toBe(0)`, valor literal. :56 `expect(manifest.sha256).toHaveLength(64)` com `sha256: 'a'.repeat(64)`. :55 usa `SOURCE_CONTRACT_V1.version`, mas a produção grava SOURCE_CONTRACT_V2 (src/features/gradebook/import/file-manifest.ts:50). Nenhuma função de produção é chamada.
`````

**Problema**

Teste tautológico (critério 3): nenhum assert pode falhar, porque todos comparam literais consigo mesmos. A checagem de tipos via `satisfies` já é feita pelo `npm run typecheck` em import-batch.ts, que usa esses tipos. E o teste ainda descreve um manifesto V1 que a produção não emite.

**Correção necessária (passo a passo, linha a linha)**

Apagar tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts (e a pasta, que fica vazia). A cobertura real do lote (status 'review-required' com uma falha, contagens de resumo) já existe em import-manifest.test.ts:156-195 (IMP-003, com `batch.status` e `summary` reais). Validar com `npm run typecheck` e `npx vitest run tests/gradebook`.

**Ganho**

172 linhas a menos e o fim de uma falsa sensação de cobertura do contrato.

**Risco / cuidados da correção**

Nenhum.

---

### TST-030 · BAIXA · Testes de importWorkbookBatch duplicados em três arquivos, cada um com seu próprio SheetJS falso

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import-structure/import-structure.test.ts:146-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-structure/import-structure.test.ts#L146-L196) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/import/synthetic-import-batch.test.ts:88-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L88-L161)<br>[`tests/gradebook/import/synthetic-import-batch.test.ts:465-485`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L465-L485)<br>[`tests/gradebook/import/workbook-reader-equivalence-v1.test.ts:226-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-equivalence-v1.test.ts#L226-L249)<br>[`tests/gradebook/import-manifest/import-manifest.test.ts:16-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-manifest/import-manifest.test.ts#L16-L68) |

**Evidência**

`````ts
Limite de 50: import-structure.test.ts:146-155 e synthetic-import-batch.test.ts:111-119 afirmam ambos `'Selecione no máximo 50 planilhas por lote.'`. Leitura sequencial com isolamento de falha e formatos XLSX/XLSB/XLS: import-structure.test.ts:157-196 (eventos start/end/read) repete synthetic-import-batch.test.ts:88-109, 121-147 e 149-161. Callback do leitor que lança: synthetic-import-batch.test.ts:465-485 e workbook-reader-equivalence-v1.test.ts:226-249 (H-R18) testam a mesma coisa. Os fakes import-structure.test.ts:21-61 e import-manifest.test.ts:16-68 reimplementam createSyntheticFile/createSyntheticSheetJs de tests/gradebook/fixtures/synthetic-teacher-workbooks.ts:352-401.
`````

**Problema**

O mesmo comportamento é mantido em três lugares com fakes divergentes. Uma mudança de mensagem ou de ordem exige editar três arquivos, sem ganho de cobertura.

**Correção necessária (passo a passo, linha a linha)**

1) Manter synthetic-import-batch.test.ts como suíte canônica de importWorkbookBatch.
2) Remover import-structure.test.ts:146-196 e os helpers 21-61 (syntheticFile, syntheticWorkbook, sheetJs). Se o achado de testes de código-fonte também for aplicado, o arquivo some inteiro.
3) Remover synthetic-import-batch.test.ts:465-485 (ou H-R18 em workbook-reader-equivalence-v1.test.ts:226-249, desde que este passe a usar o leitor de produção, conforme o achado do leitor denso).
4) Em import-manifest.test.ts, manter só os casos próprios de manifesto (IMP-006, hash como identidade, FILE-HASH-FAILED, FILE-READ-FAILED, WORKBOOK-RECOGNITION-FAILED), trocando os fakes 16-68 por createSyntheticFile/createSyntheticSheetJs da fixture onde der.
Validar com `npx vitest run tests/gradebook/import tests/gradebook/import-manifest tests/gradebook/import-structure`.

**Ganho**

Menos ~120 linhas e um único lugar para manter o contrato do lote.

**Risco / cuidados da correção**

Baixo.

---

### TST-031 · BAIXA · Testes dependentes da ordem de execução no mesmo arquivo (estado PGlite herdado do teste anterior)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts:215-225`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts#L215-L225) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |

**Evidência**

`````ts
authoritative-snapshot-862-postgres.test.ts:215-225 espera `[{ trimestre: 2, slot: 11, valor: null }]`, estado que só existe depois da sequência numeric→deleted→numeric→blank→deleted do teste anterior (136-213); o beforeAll importa só a Relação. relational-multiyear-rr-v1.test.ts:160-163 importa notes2025() para a turma T25/ano 2025, que só é criada no teste anterior (142-144). relational-import-read-set-v11.test.ts:177-180 depende de notas criadas pelo it.each anterior, e :287-288 diz explicitamente 'Restore the reference snapshot so the subsequent last-block rollback compares the same state'.
`````

**Problema**

Rodar um teste isolado (`-t`), reordenar ou usar `--sequence.shuffle` gera falhas falsas (critério 5). O teste de 862 também não diz o que garante sem o anterior.

**Correção necessária (passo a passo, linha a linha)**

1) 862-postgres: mover o assert de 216-224 para o fim do primeiro teste, logo após a linha 212, e apagar o segundo `it`. Ou fazer o segundo teste executar a própria sequência `notes('numeric')`, `notes('blank')` antes de consultar.
2) multiyear-rr-v1: mover as importações de Relação (139-144) para o beforeAll (após a linha 71), mantendo no primeiro teste só as consultas.
3) read-set-v11: criar um helper `seed()` que garanta `notes(1)` importado (idempotente, 'no-changes' se já existe) e chamá-lo no início de 177, 232, 291, 303 e 328. Remover o comentário/workaround 287-288.
Validar rodando cada teste isoladamente com `npx vitest run <arquivo> -t '<nome>'`.

**Ganho**

Testes independentes e diagnósticos confiáveis ao rodar um caso isolado.

**Risco / cuidados da correção**

Baixo.

---

### TST-032 · BAIXA · Bugs nos próprios testes: ternário sempre null e assert condicional que pode nunca rodar

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/authoritative-snapshot-862.test.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/authoritative-snapshot-862.test.ts#L30) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/import/canonical-partial-hold-v1.test.ts:137-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/canonical-partial-hold-v1.test.ts#L137-L139) |

**Evidência**

`````ts
authoritative-snapshot-862.test.ts:30 `const aaSnapshot = maximumState === 'numeric' ? null : null;`, usado em :97 `AA5: aaSnapshot`; os dois ramos são iguais. canonical-partial-hold-v1.test.ts:137-139 `const recoveryRow = fromTerm.recuperacao?.find(([numero]) => numero === termNumber); if (recoveryRow) expect(recoveryRow[4]).toEqual(['u']);`. Se a fixture deixar de ter recuperação para o aluno, o assert não roda e o teste passa.
`````

**Problema**

O ternário sugere uma variação por estado que não existe e confunde a leitura do cenário do #862. O assert condicional deixa passar regressões em silêncio (critério 3).

**Correção necessária (passo a passo, linha a linha)**

1) authoritative-snapshot-862.test.ts: apagar a linha 30 e, na linha 97, trocar ANTES `AA5: aaSnapshot` por DEPOIS `AA5: null`. O teste da linha 143-144 já espera null para T3.
2) canonical-partial-hold-v1.test.ts:138-139: ANTES `if (recoveryRow) expect(recoveryRow[4]).toEqual(['u']);` → DEPOIS `expect(recoveryRow?.[4]).toEqual(['u']);`. A fixture tem recuperação para o aluno 1 (synthetic-teacher-workbooks.ts:173-192), então o assert passa e passa a falhar se ela sumir.
Validar com `npx vitest run tests/gradebook/import/authoritative-snapshot-862.test.ts tests/gradebook/import/canonical-partial-hold-v1.test.ts`.

**Ganho**

Asserts efetivos e cenário legível.

**Risco / cuidados da correção**

Nenhum.

---

### TST-033 · BAIXA · Ferramental de benchmark dentro de testes de CI: ramo legado morto, console.log em toda execução, escrita em arquivo e perfil 'baseline'

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/bounded-import-queue.test.ts:535-588`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/bounded-import-queue.test.ts#L535-L588) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/import/bounded-import-queue.test.ts:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/bounded-import-queue.test.ts#L3)<br>[`tests/gradebook/import/bounded-import-queue.test.ts:796-806`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/bounded-import-queue.test.ts#L796-L806)<br>[`tests/gradebook/import/relational-import-performance-v11.test.ts:2-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-performance-v11.test.ts#L2-L5)<br>[`tests/gradebook/import/relational-import-performance-v11.test.ts:245-259`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-performance-v11.test.ts#L245-L259)<br>[`tests/gradebook/import/relational-import-performance-v11.test.ts:306-355`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-performance-v11.test.ts#L306-L355) |

**Evidência**

`````ts
bounded-import-queue.test.ts:547 `const legacyTail = (flow as unknown as { timingDiagnostics?: string[] }).timingDiagnostics;`. Busca em src por `timingDiagnostics`: nenhum resultado, então o ramo `legacyTail ? ... : ...` (548, 550-556, 571, 574) é morto. :584 `console.log(measurement);` e :797-806 `console.log(JSON.stringify({ scenario: 'M07-browser-controlled-clock', ... }))` rodam em todo CI. :3 e :585-586 `appendFileSync(process.env.IMPORT_TIMING_MEASUREMENT_PATH_V1, ...)`, e essa variável não aparece em nenhum script, workflow ou doc. relational-import-performance-v11.test.ts:2-5 importa execFileSync/writeFileSync. Em :245-259 `if (!baselineProfile)` desliga asserts. Em :307-354, BENCHMARK_REPETITIONS_V11/BENCHMARK_PROFILE_V11/BENCHMARK_REPORT_PATH_V11, `execFileSync('git', ['rev-parse','HEAD'])` e medianas de tempo. Segundo IMPORT_PERFORMANCE_V11.md:114, o perfil 'baseline' só faz sentido copiando o teste para o checkout fe985de6.
`````

**Problema**

Código morto e efeitos colaterais em testes (critérios 1, 5 e C3): ruído no log de CI, escrita em arquivo controlada por variável sem uso, um ramo que nunca executa e um modo que desliga asserções. O arquivo mistura regressão com bancada de medição.

**Correção necessária (passo a passo, linha a linha)**

1) bounded-import-queue.test.ts: remover o import da linha 3. Nas linhas 546-588, ANTES `const startedAt = performance.now(); const legacyTail = ...; const text = legacyTail ? ... : flow.getTimingReport(); ... console.log(measurement); if (process.env.IMPORT_TIMING_MEASUREMENT_PATH_V1) appendFileSync(...)` → DEPOIS `const copied = JSON.parse(flow.getTimingReport()) as ReturnType<ImportTimingReportV1['snapshot']>; expect(fullCount()).toBe(1); expect(copied.runs[0]!.files).toHaveLength(count);`, mantendo os asserts 557-566. Remover o console.log de 796-806, mantendo o assert 791.
2) relational-import-performance-v11.test.ts: remover o parâmetro `baselineProfile` e a condição 247 (os asserts estruturais passam a valer sempre), `medianV11`, `BenchmarkRecordV11`, `elapsedMs`/`performance.now` (215, 220) e todo o bloco 307-354. O teste fica `await runRepetition()`. Remover os imports 2-5 que sobrarem. Se a bancada histórica ainda for desejada, movê-la para scripts/gradebook/ (fora do vitest include) e atualizar IMPORT_PERFORMANCE_V11.md:114.
Validar com `npx vitest run tests/gradebook/import/bounded-import-queue.test.ts tests/gradebook/import/relational-import-performance-v11.test.ts`.

**Ganho**

Log de CI limpo, sem escrita condicional em disco nem ramos mortos. Os asserts de limite estrutural passam a valer sempre, e são cerca de 80 linhas a menos.

**Risco / cuidados da correção**

Baixo.

---

### TST-034 · BAIXA · Oráculos com as regex antigas (NOSONAR) rodam cerca de 84 mil iterações por CI para provar equivalência já verificada

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/regex-replacements-s8786.test.ts:6-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/regex-replacements-s8786.test.ts#L6-L83) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/import/audit-class-code-v1.test.ts:5-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/audit-class-code-v1.test.ts#L5-L78)<br>[`tests/gradebook/import/audit-declared-term-v1.test.ts:5-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/audit-declared-term-v1.test.ts#L5-L64) |

**Evidência**

`````ts
regex-replacements-s8786.test.ts:6 '// The backtracking regular expressions replaced for Sonar S8786, kept here to prove the same result.', com 4.000 (:44), 20.000 (:56) e 20.000 (:76) textos gerados. audit-class-code-v1.test.ts:5 'kept only as the oracle' e :13 `// NOSONAR: oracle only`, laço de 20.000 em :70. audit-declared-term-v1.test.ts:5-14 `// NOSONAR` e 20.000 em :56. Os dois primeiros arquivos já têm tabelas explícitas de casos (audit-class-code-v1.test.ts:19-37; audit-declared-term-v1.test.ts:20-27).
`````

**Problema**

Depois da troca validada, o oráculo amarra o comportamento à regex antiga sinalizada pelo Sonar: qualquer mudança desejada na leitura de turma ou trimestre obriga a reescrever o oráculo. São cerca de 84 mil `expect` por execução para uma prova de refatoração já concluída (critério 9).

**Correção necessária (passo a passo, linha a linha)**

Manter as tabelas explícitas e transformar os laços em casos fixos representativos: ampliar a tabela de audit-class-code-v1 (19-37) com os casos de borda que o gerador cobria, como '6º ANO - A', '9ANO', '6A1º', 'TURMA 6A' e sequências com '–'. Remover `proposedClassCode`/`formerDeclaredTerm`/`relationStatusBefore` e os laços (audit-class-code-v1.test.ts:5-15 e 40-78; audit-declared-term-v1.test.ts:5-17 e 29-64; regex-replacements-s8786.test.ts:7-13 e 23-83), trocando por `it.each` de 10 a 20 casos com o resultado esperado literal. Se a equipe preferir guardar a prova histórica, reduzir as iterações para cerca de 500 e registrar no PR.
Validar com `npx vitest run tests/gradebook/import/audit-class-code-v1.test.ts tests/gradebook/import/audit-declared-term-v1.test.ts tests/gradebook/import/regex-replacements-s8786.test.ts`.

**Ganho**

Testes mais rápidos e legíveis, sem regex antiga com NOSONAR no repositório, e a especificação fica nos casos esperados.

**Risco / cuidados da correção**

Baixo, desde que os casos de borda sejam preservados nas tabelas.

---

### TST-035 · BAIXA · Bootstrap PGlite do schema repetido em 8 arquivos do lote (15 no repositório), e atomicity-v11 reimplementa a fixture de idempotência

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/relational-import-atomicity-v11.test.ts:86-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-atomicity-v11.test.ts#L86-L180) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/fixtures/relational-import-idempotency-v11.ts:48-129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/relational-import-idempotency-v11.ts#L48-L129)<br>[`tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts:90-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts#L90-L130)<br>[`tests/gradebook/import/relation-movement-review-v9.test.ts:27-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relation-movement-review-v9.test.ts#L27-L71)<br>[`tests/gradebook/import/relation-movement-review-v9.test.ts:181-214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relation-movement-review-v9.test.ts#L181-L214)<br>[`tests/gradebook/import/relational-import-performance-v11.test.ts:168-209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-performance-v11.test.ts#L168-L209)<br>[`tests/gradebook/import/relational-import-read-set-v11.test.ts:101-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-read-set-v11.test.ts#L101-L145)<br>[`tests/gradebook/import/relational-multiyear-rr-v1.test.ts:44-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-multiyear-rr-v1.test.ts#L44-L71)<br>[`tests/gradebook/import/split-identity-repair-v9.test.ts:33-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/split-identity-repair-v9.test.ts#L33-L62)<br>[`tests/gradebook/import/split-identity-repair-v9.test.ts:168-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/split-identity-repair-v9.test.ts#L168-L195) |

**Evidência**

`````ts
A mesma lista de migrations ['0003_council_session_v3.sql', ..., '0009_granular_observations_names_v1.sql', '0021_vinculo_fora_da_relacao_v1.sql'] e a mesma sequência `CREATE ROLE gradebook_app` + `installResetSchemaFixtureV1` + `installReconciliationSchemaFixtureV1` + wrapper `Object.assign(result.rows, { count: result.affectedRows ?? ... })` aparecem em: fixtures/relational-import-idempotency-v11.ts:49-64, authoritative-snapshot-862-postgres.test.ts:90-130, relation-movement-review-v9.test.ts:27-71, relational-import-atomicity-v11.test.ts:112-170, relational-import-performance-v11.test.ts:168-209, relational-import-read-set-v11.test.ts:101-145, relational-multiyear-rr-v1.test.ts:44-71 e split-identity-repair-v9.test.ts:33-62. `grep -l 0021_vinculo_fora_da_relacao_v1.sql tests` retorna 15 arquivos. atomicity-v11 copia a fixture: snapshot (86-104 = fixture 163-175), contadores commits/rollbacks (155-168 = fixture 108-121), falha injetada em `jsonb_to_recordset`/`record_gradebook_change_v1` (134-147 = fixture 89-103). addProtectedResources em split-identity-repair-v9.test.ts:168-195 e protectOrigins em relation-movement-review-v9.test.ts:181-214 fazem as mesmas 4 inserções (account, portal_delivery, qr_credential, session).
`````

**Problema**

A inclusão da 0021 exigiu editar 15 cópias, e a próxima migration exigirá o mesmo. Cada cópia pode divergir em silêncio (por exemplo, quais migrations do Portal entram), e então testes 'equivalentes' passam a rodar contra schemas diferentes.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/gradebook/fixtures/relational-import-idempotency-v11.ts, extrair das linhas 49-64 `export const GRADEBOOK_IMPORT_MIGRATIONS_V1 = [...]` e `export async function installGradebookImportSchemaV1(pg: PGlite, options?: { portalPublication?: boolean })`, além de `export function pgliteSqlV1(pg, onQuery?)` com o wrapper `run`. É código de teste e reaproveita um arquivo existente, sem camada nova em produção.
2) Trocar os blocos citados nos 7 testes por `await installGradebookImportSchemaV1(pg)`.
3) Em relational-import-atomicity-v11.test.ts, ampliar `IdempotencyFailureV11` (fixture 33-34) com 'typed-conflict' | 'sql-conflict' | 'group-count' e usar `createRelationalImportIdempotencyFixtureV11()` no lugar de 86-180.
4) Mover addProtectedResources para a mesma fixture e reutilizar em relation-movement-review-v9 e split-identity-repair-v9.
Validar com `npx vitest run tests/gradebook/import` (todos verdes, mesmos estados).

**Ganho**

Um único ponto para incluir migrations no schema de teste do importador, cerca de 250 linhas a menos e fim da divergência silenciosa entre suítes.

**Risco / cuidados da correção**

Baixo, com atenção às suítes que também aplicam migrations do Portal (862-postgres e performance-v11).

---

### TST-036 · BAIXA · relational-import-native-v9 compara SQL literal, com quebras de linha e indentação, e o número exato de chamadas

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/relational-import-native-v9.test.ts:117-209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-native-v9.test.ts#L117-L209) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |

**Evidência**

`````ts
:119-144 `expect(calls.slice(0, 10)).toEqual([{ text: 'SELECT pg_advisory_xact_lock_shared(613,0)', ... }, { text: `SELECT v.turma_id, v.numero, ...\n     FROM gradebook.vinculo v JOIN ...\n     WHERE v.ano=$1 ORDER BY v.turma_id,v.numero`, ...`. :169 `text: 'INSERT INTO gradebook.turma (...) VALUES ($1, $2, $3, $4, $5)\n         RETURNING id, codigo, nome, etapa, turno'`. :200 `expect(calls).toHaveLength(13)`.
`````

**Problema**

Reformatar uma query, reordenar leituras independentes ou acrescentar uma leitura quebra o teste sem mudar comportamento (critério 9). O que importa (locks antes da leitura, nada escrito em reimportação idêntica, rollback antes de escrever) já é provado em PGlite real em relation-movement-review-v9.test.ts:255-313 e relational-import-idempotency-v11.test.ts:205-226.

**Correção necessária (passo a passo, linha a linha)**

Trocar as comparações literais por asserções semânticas. ANTES `expect(calls.slice(0, 10)).toEqual([...10 objetos com texto exato...])` → DEPOIS `const texts = calls.map(c => c.text); expect(texts.findIndex(t => t.includes('pg_advisory_xact_lock(613'))).toBeLessThan(texts.findIndex(t => t.includes('student_source_observation_v1'))); expect(texts.some(t => /^(INSERT|UPDATE|DELETE)/u.test(t))).toBe(false)` (no caso idêntico). Em 163-180, comparar só operação, tabela e `values` (por exemplo `calls.filter(c=>c.text.startsWith('INSERT')).map(c=>[c.text.split(' ')[2], c.values])`). Remover `toHaveLength(13)` (200). Manter os testes de mapeamento de erro (211-263), que são semânticos.
Validar com `npx vitest run tests/gradebook/import/relational-import-native-v9.test.ts`.

**Ganho**

O escritor pode ser refatorado sem falso vermelho, e as garantias reais ficam mantidas.

**Risco / cuidados da correção**

Baixo.

---

### TST-037 · BAIXA · Testes congelam que a guarda da resposta V9 aceita qualquer 'summary', enquanto a UI lê summary.committedWrites sem checagem; o resumo carrega cerca de 19 campos constantes

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/relational-v10-current-class-filter.test.ts:88-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-v10-current-class-filter.test.ts#L88-L96) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`tests/gradebook/import/manual-name-check-v1.test.ts:124-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/manual-name-check-v1.test.ts#L124-L133)<br>[`tests/gradebook/import/relational-v9-contract.test.ts:140-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-v9-contract.test.ts#L140-L147)<br>[`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:593-596`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L593-L596)<br>[`src/features/gradebook/import/import-panel.tsx:602`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L602)<br>[`server/gradebook/application/import/relational-import-writer.ts:129-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L129-L146) |

**Evidência**

`````ts
relational-v10-current-class-filter.test.ts:89-96 `isGradebookImportPersistenceResponseV9({ transportVersion: 9, state: 'applied', summary: { writes: 1, importRecorded: true }, ... })).toBe(true)`, com campos que não existem em ImportPersistenceSummaryV9. manual-name-check-v1.test.ts:126-132 e relational-v9-contract.test.ts:141-147 usam `summary: {}`. A guarda (shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:593-596) só faz `record(value.summary)`. A UI (src/features/gradebook/import/import-panel.tsx:602) faz `response.summary.committedWrites.academicRecordVersions`. O escritor (server/gradebook/application/import/relational-import-writer.ts:129-146) sempre envia logicalSources/sourceFileVersions/assessmentComponentVersions/logicalSourceRecordAssociationVersions = 0, assessmentDefinitions/assessmentComponents/academicRecords zerados e plannedWrites idêntico a committedWrites. Grep: o único consumidor de summary em src/server é import-panel.tsx:602.
`````

**Problema**

Contrato cliente-servidor divergente (H): uma resposta 'applied' com summary sem committedWrites (servidor antigo durante o deploy, ou regressão) passa na validação e quebra a renderização com TypeError. Os testes travam essa frouxidão e espalham estruturas de zeros sem significado: bounded-import-queue.test.ts:69-101, import-commit-diagnostics-http-v1.test.ts:57-79, import-commit-diagnostics-v1.test.ts:325-350, import-result-rows-v1.test.tsx:8-16 e relational-import-performance-v11.test.ts:224-232.

**Correção necessária (passo a passo, linha a linha)**

Mudar o contrato exige uma issue [BN][CONTRATO] própria (regra do AGENTS.md).
1) Na guarda (transport-v9.ts:594-596): ANTES `record(value.summary) && (...)` → DEPOIS `record(value.summary) && record(value.summary.committedWrites) && Number.isSafeInteger(value.summary.committedWrites.total) && Number.isSafeInteger(value.summary.committedWrites.academicRecordVersions) && (...)`.
2) Atualizar os três testes citados para usar um resumo válido (helper `validSummaryV9()` em uma fixture de teste) e adicionar um caso negativo: `summary: {}` → false.
3) Na mesma issue de contrato, avaliar reduzir ImportPersistenceSummaryV9 (transport-v9.ts:57-87) a `{ committedWrites: { total, academicRecordVersions, importBatchVersions } }` e simplificar relational-import-writer.ts:129-146 e as fixtures de teste citadas.
Validar com `npx vitest run tests/gradebook/import` e `npm run typecheck`.

**Ganho**

Validação coerente com o que a UI consome, sem TypeError por summary malformado e com fixtures de teste menores.

**Risco / cuidados da correção**

Médio-baixo: muda um contrato compartilhado, então cliente e servidor devem ser publicados juntos, com o servidor primeiro, já que ele sempre envia o campo.

---

### TST-038 · BAIXA · historical-memory-boundary exige que o arquivo de memória declare como 'autoridade atual' um arquivo que não existe

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/historical-memory-boundary-v1.test.ts:29-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/historical-memory-boundary-v1.test.ts#L29-L34) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |

**Evidência**

`````ts
:32-33 `expect(archive).toContain('import-relational-service-v11.ts'); expect(archive).toContain('coordena V10/V9');`. Aprendizados/IMPORTADORES-LEGADOS/README.md:29 '3. `import-relational-service-v11.ts` coordena V10/V9;'. `ls server/gradebook/application/import/` não lista esse arquivo; o serviço é import-service.ts. AGENTS.md: 'serviço interno único `server/gradebook/application/import/import-service.ts` (que uniu as antigas camadas V10/V11)'.
`````

**Problema**

O teste obriga a documentação a continuar errada sobre a autoridade do importador, justamente o tipo de confusão que o README de Aprendizados quer evitar. Corrigir o README quebra o CI.

**Correção necessária (passo a passo, linha a linha)**

1) Em Aprendizados/IMPORTADORES-LEGADOS/README.md:29, trocar ANTES '`import-relational-service-v11.ts` coordena V10/V9;' por DEPOIS '`server/gradebook/application/import/import-service.ts` (serviço único que uniu V10/V11) coordena o escritor `relational-import-writer.ts`;'.
2) Na linha 32-33 do teste, ANTES `toContain('import-relational-service-v11.ts')`/`toContain('coordena V10/V9')`. Opção a: remover o teste 29-34 (Aprendizados é memória, não autoridade, segundo o AGENTS.md). Opção b: DEPOIS `expect(archive).toContain('import-service.ts')` e `expect(existsSync(join(root,'server/gradebook/application/import/import-service.ts'))).toBe(true)`.
Validar com `npx vitest run tests/gradebook/integration/historical-memory-boundary-v1.test.ts`.

**Ganho**

A documentação volta a refletir o importador real e some um teste que impedia a correção.

**Risco / cuidados da correção**

Nenhum.

---

### TST-039 · BAIXA · Testes do adaptador PostgreSQL espalhados e redundantes (portas nativas, JSON OID 25, diagnóstico)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/retired-d1-boundary-v1.test.ts:80-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/retired-d1-boundary-v1.test.ts#L80-L102) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/postgres-adapters/postgres-database-v1.test.ts:79-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-adapters/postgres-database-v1.test.ts#L79-L88)<br>[`tests/gradebook/postgres-cutover/native-write-port-v1.test.ts:8-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/native-write-port-v1.test.ts#L8-L32)<br>[`tests/gradebook/postgres-cutover/native-read-port-v1.test.ts:64-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/native-read-port-v1.test.ts#L64-L69) |

**Evidência**

`````ts
retired-d1-boundary-v1:88-94: `for (const method of ['prepare', 'exec', 'batch', 'execute']) expect(method in port, method).toBe(false); expect(port).toHaveProperty('query'); expect(port).toHaveProperty('executeNative');`. postgres-database-v1.test.ts:79-88 faz o mesmo: `for (const retired of ['prepare', 'bind', 'exec', 'batch']) expect(retired in target).toBe(false); expect(typeof target.query)...`. native-write-port-v1.test.ts:8-32 (SQL exato, OID 25, changes) repete postgres-database-v1:104-119 e 204-228. native-read-port-v1:64-69 ('relation-missing') repete o diagnóstico já coberto em postgres-database-v1:153-174 e misc-native-reads-v1:163-179.
`````

**Problema**

A mesma garantia do adaptador está em quatro arquivos e três pastas (integration, postgres-adapters, postgres-cutover). Quem altera o adaptador tem de caçar asserções equivalentes, e falhas aparecem em duplicidade.

**Correção necessária (passo a passo, linha a linha)**

1) retired-d1-boundary-v1.test.ts: apagar o teste 80-102 e os imports 5-6. Os testes 1 e 2 (fronteira de imports) continuam. Acrescentar 'execute' à lista de postgres-database-v1.test.ts:82, ANTES `['prepare', 'bind', 'exec', 'batch']` DEPOIS `['prepare', 'bind', 'exec', 'batch', 'execute']`, e um caso para `lazyGradebookDatabaseV1(create)` com `create` não chamado.
2) native-write-port-v1.test.ts: apagar 8-32 e mover 34-66 (lazy) para postgres-database-v1.test.ts.
3) native-read-port-v1.test.ts: apagar 64-69 e manter 53-62 (isolamento real em PGlite).
4) Validar com `npx vitest run tests/gradebook/postgres-adapters tests/gradebook/postgres-cutover tests/gradebook/integration/retired-d1-boundary-v1.test.ts`.

**Ganho**

Cerca de 70 linhas a menos e uma única suíte do adaptador.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. retired-d1-boundary-v1:80-102 e postgres-database-v1.test.ts:79-88 fazem a mesma checagem de portas nativas; o primeiro só acrescenta 'execute' e o lazy, que a correção leva para o segundo. native-write-port-v1:8-32 repete postgres-database-v1:104-119 e 204-228 (OID 25 e changes na transação). native-read-port-v1:64-69 sobrepõe postgres-database-v1:153-174 e misc-native-reads-v1:163-179. A única perda é validar a categoria 'relation-missing' com um erro real do PGlite em vez de um erro simulado com code 42P01, o que é marginal. A correção é segura.

</details>

---

### TST-040 · BAIXA · Testes 'wave'/'retired-666' comparam texto de código-fonte e documentos históricos, com asserções vazias e duplicadas

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/wave-17-final-integration.test.ts:29-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-17-final-integration.test.ts#L29-L88) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/integration/retired-unmounted-frontends-666.test.ts:33-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/retired-unmounted-frontends-666.test.ts#L33-L68)<br>[`tests/gradebook/integration/wave-15-implementations.integration.test.ts:12-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-15-implementations.integration.test.ts#L12-L38)<br>[`tests/gradebook/integration/wave-16-final-integration.test.ts:11-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-16-final-integration.test.ts#L11-L79)<br>[`tests/gradebook/integration/wave-18-final-integration.test.ts:11-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-18-final-integration.test.ts#L11-L28)<br>[`tests/gradebook/integration/wave-19-final-integration.test.ts:15-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-19-final-integration.test.ts#L15-L88)<br>[`tests/gradebook/integration/wave-21-assessment-fidelity-integration.test.ts:51-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-21-assessment-fidelity-integration.test.ts#L51-L62)<br>[`tests/gradebook/integration/wave-22-final-integration.test.ts:10-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-22-final-integration.test.ts#L10-L46) |

**Evidência**

`````ts
Tautologias: em wave-17:34-40, `for (const imported of ['gradebook-audit-surface','performance-page','gradebook-council-surface']) expect(shell).toContain(imported);` passa só porque 'performance-page' é substring de `relational-performance-page-v2` (gradebook-workspace-shell.tsx:104), enquanto retired-unmounted-frontends-666.test.ts:53 exige o contrário para `performance-page`. Em wave-19:57, `expect(functions.match(/\/api\/gradebook\/operational-workspace/g) ?? []).toHaveLength(0)` é sempre verdadeiro, porque functions/[[path]].ts só importa o handler (linhas 50 e 201). Documentos de memória: wave-19:62-63, 71-75, 84-86 e wave-22:32-44 testam o texto de docs/gradebook/history/pre-final-1/*.md, e wave-16:61-78 testa docs/gradebook/*.md. Duplicatas: `functions.match(/handleOperationalWorkspaceRequestV1/gu)).toHaveLength(2)` em wave-15:20, wave-16:26 e wave-17:65. `not.toContain('handleAuditWorkspaceRequestV1')` em wave-15:18, wave-16:27 e wave-17:66. `handleBulletinRequestV1` em retired-666:66, wave-16:30 e wave-17:69. A regex de localStorage em wave-17:86, wave-18:26, wave-19:59 e wave-22:26, já coberta por f9-shell-security-hardening.test.ts:118-121. `import('./gradebook-workspace-page')` em wave-16:44 e wave-17:33, já presente em f9:43. wave-21:51-62 compara a linha literal `'quantitativeTotal: readGrades ? readNote(sheet, `T${row}`) : null'` do reconhecedor.
`````

**Problema**

Oito arquivos de tests/gradebook/integration (wave-15, 16, 17, 18, 19, 21, 22 e retired-unmounted-frontends-666, 499 linhas) verificam strings de código-fonte e de documentos, não comportamento.

Asserções que não detectam nada:
- wave-17:34-40 exige `shell.toContain('performance-page')`, que passa só porque é substring de `relational-performance-page-v2` (gradebook-workspace-shell.tsx:104);
- wave-19:57 exige zero ocorrências de '/api/gradebook/operational-workspace' em functions/[[path]].ts, que só importa o handler (linhas 50 e 201).

Asserções sobre a memória histórica, que o AGENTS.md declara sem autoridade operacional: wave-19:62-63, 71-75 e 84-86 e wave-22:32-44 (docs/gradebook/history/pre-final-1/*), e wave-16:61-78 (docs/gradebook/*.md).

Duplicatas:
- `functions.match(/handleOperationalWorkspaceRequestV1/gu)` com tamanho 2 em wave-15:20, wave-16:26 e wave-17:65;
- `not.toContain('handleAuditWorkspaceRequestV1')` em wave-15:18, wave-16:27 e wave-17:66;
- `handleBulletinRequestV1` em retired-666:66, wave-16:30 e wave-17:69;
- o regex de localStorage em wave-17:86, wave-18:26, wave-19:59 e wave-22:26;
- `retryDecision|retryEmit|autoRetry`, já em f9-shell-security-hardening.test.ts:174.

wave-21:51-62 compara linhas literais do reconhecedor ('quantitativeTotal: readGrades ? readNote(sheet, `T${row}`) : null'). Qualquer refatoração ou reformatação do shell, das rotas ou do reconhecedor quebra o CI sem efeito para o usuário. A única garantia relevante é 'sem storage persistente no navegador'. Para os arquivos fora das pastas de src/features/gradebook — src/platform/gradebook-year-provider.tsx, gradebook-workspace-shell.tsx, gradebook-council-surface.tsx, pages.tsx e src/features/student-portal-admin/accounts/accounts-client-v2.ts — ela só existe nesses testes, porque f9 (20-25, 118-122) cobre apenas operational-workspace, audit-workspace, performance e council.

**Correção necessária (passo a passo, linha a linha)**

1) Antes de apagar, preservar a garantia de storage com uma lista explícita, sem mexer em surfaceRoots (academicFrontendFiles também alimenta o teste de fetch no-store em f9:124-130). Em tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts, logo após a linha 27, acrescentar:
`const platformAcademicFiles = ['src/platform/gradebook-year-provider.tsx','src/platform/gradebook-workspace-shell.tsx','src/platform/gradebook-council-surface.tsx','src/platform/pages.tsx','src/features/student-portal-admin/accounts/accounts-client-v2.ts'];`
No teste 118-122, ANTES `expect(academicFrontend).not.toMatch(...)` DEPOIS `expect([academicFrontend, ...platformAcademicFiles.map(source)].join('\n')).not.toMatch(...)`, com o mesmo regex. Hoje nenhum desses arquivos usa storage: um Grep por localStorage/sessionStorage/indexedDB/caches.open/serviceWorker em src/platform não encontrou nada.

2) Apagar tests/gradebook/integration/wave-15-implementations.integration.test.ts, wave-16-final-integration.test.ts, wave-17-final-integration.test.ts, wave-18-final-integration.test.ts, wave-19-final-integration.test.ts, wave-22-final-integration.test.ts e retired-unmounted-frontends-666.test.ts. As rotas e o 410 já são cobertos por tests/gradebook/http/legacy-retirement-1079.test.ts, o lazy loading por f9:36-60 e os textos do Conselho por council-v3/relational-council-ui-v3.test.ts:340.

3) wave-21-assessment-fidelity-integration.test.ts: manter só o teste comportamental 21-49, de preferência movido para tests/gradebook/import/assessment-fidelity-v2.test.ts. Apagar 51-62, a função `source` (16-18) e os imports readFileSync/join. A leitura de T/AK/AM/AN já é exercida, por exemplo, em tests/gradebook/import/relational-v9-contract.test.ts e tests/gradebook/source/synthetic-source.test.ts.

4) Atualizar docs/gradebook/SOURCE_CONTRACT.md:338, que cita wave-21 como regressão transversal, para o novo caminho. docs/agents/diagnostics/jules-system-diagnosis-2026-09-19.md:207 é memória e não precisa mudar.

5) Validar com `npx vitest run tests/gradebook/f9-hardening tests/gradebook/http tests/gradebook/import` e com `npm run verify`/CI no head final.

**Ganho**

Cerca de 550 linhas de teste frágil a menos. Refatorar o shell, as rotas e o reconhecedor deixa de exigir preservar strings literais. A suíte perde de 6 a 7 arquivos que sobem o jsdom à toa.

**Risco / cuidados da correção**

Baixo, desde que o passo 3 seja feito antes de apagar as verificações de storage.

<details><summary>Notas da verificação</summary>

Verificador: Os problemas existem: asserções sobre texto de código-fonte, a substring 'performance-page' casando com 'relational-performance-page-v2' (wave-17:34-40), o regex de operational-workspace em functions/[[path]].ts que nunca casa (wave-19:57), checagens sobre docs/gradebook/history e duplicatas. Três pontos precisavam de correção. (a) São 8 arquivos com cerca de 500 linhas (medido com wc: 499), não 9 com 600. (b) A severidade é baixa: só a manutenção dos testes é afetada, sem impacto no produto. (c) A correção estava incompleta e arriscada: docs/gradebook/SOURCE_CONTRACT.md:338 cita wave-21 como 'regressão transversal'. Acrescentar 'src/platform' a surfaceRoots também alteraria academicFrontendFiles, usado pelo teste de fetch no-store (f9:124-130), que poderia quebrar. É preciso uma lista explícita separada.

</details>

---

### TST-041 · BAIXA · Chave RSA-2048 gerada 13 vezes por execução e helper de credencial Graph duplicado

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/onedrive-sync/links-v1.test.ts:1131-1155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/links-v1.test.ts#L1131-L1155) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/onedrive-sync/graph-drive-v1.test.ts:16-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/graph-drive-v1.test.ts#L16-L44) |

**Evidência**

`````ts
links-v1:1131-1155: `async function env() { const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, ...` é chamado com `await env()` em 1189, 1206, 1213, 1220, 1231, 1240 e 1246. graph-drive-v1.test.ts:16-44 tem cópia idêntica (`syntheticCredentialV1`/`syntheticEnvV1`), chamada em 99, 120, 134, 143, 161 e 178. Medido fora do repositório: 13 gerações RSA-2048 custam cerca de 750 ms.
`````

**Problema**

Cada teste gera um par de chaves novo sem precisar (a credencial é sintética e nunca é validada pelo mock). São cerca de 0,75 s a mais por execução e o mesmo helper copiado em dois arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/gradebook/onedrive-sync/graph-env-fixture-v1.ts com o corpo atual de graph-drive-v1:16-44 e memoização: `let cached: Promise<GraphAppEnvV1> | null = null; export const syntheticGraphEnvV1 = () => (cached ??= build());`.
2) graph-drive-v1.test.ts: apagar 16-44 e trocar `await syntheticEnvV1()` por `await syntheticGraphEnvV1()`. links-v1.test.ts: apagar 1131-1155 e trocar `await env()` por `await syntheticGraphEnvV1()`.
3) Conferir que nenhum teste depende de token novo por credencial: os mocks atendem login.microsoftonline.com sem registrar a chamada. Validar com `npx vitest run tests/gradebook/onedrive-sync/graph-drive-v1.test.ts tests/gradebook/onedrive-sync/links-v1.test.ts`.

**Ganho**

Cerca de 0,7 s a menos por execução e cerca de 50 linhas duplicadas a menos.

**Risco / cuidados da correção**

Baixo: se graph-drive-v1 tiver cache de token por credencial no módulo, os testes podem reaproveitar o token. As asserções não contam chamadas de login.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. links-v1.test.ts:1131-1155 gera um par RSA-2048 a cada `await env()` (7 chamadas: 1189, 1206, 1213, 1220, 1231, 1240, 1246), e graph-drive-v1.test.ts:16-44 tem cópia equivalente (6 chamadas). A memoização é segura: o cache de tokens de server/graph/client.ts:62-98 é indexado por tenant/cliente e não é usado quando o teste injeta dependências próprias (`if (dependencies !== graphDefaultsV1) return issue...`), e nenhuma asserção conta chamadas ao login. O ganho é pequeno (menos de 1 s e cerca de 25 linhas duplicadas), compatível com a severidade baixa.

</details>

---

### TST-042 · BAIXA · Teste do coordenador chama métodos privados ligando o protótipo a um objeto falso

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts:418-486`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts#L418-L486) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:333-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L333-L369)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:778`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L778) |

**Evidência**

`````ts
`const proto = NotasSyncCoordinatorV1.prototype as unknown as Record<string, unknown>; const self: Record<string, unknown> = { writer: null, writeQueue: [], writeWatch: null }; for (const name of ['beginWrite', 'endWrite', 'grantWriteV1', 'watchWriteTurnV1']) self[name] = (proto[name] as ...).bind(self);` (421-425). Depois, `self.acknowledgeLinkWrite = (proto.acknowledgeLinkWrite as ...).bind(self);` (483-485), sendo que `acknowledgeLinkWrite` é `private` (sync-coordinator-v1.ts:778) e grantWriteV1/watchWriteTurnV1 também (350 e 358).
`````

**Problema**

O teste da fila de escrita monta um objeto falso `{ writer: null, writeQueue: [], writeWatch: null }` e liga a ele, pelo protótipo, beginWrite, endWrite e os privados grantWriteV1 e watchWriteTurnV1 (sync-coordinator-v1.ts:350 e 358), com `(proto[name] as (...args: unknown[]) => unknown).bind(self)` (418-426). O teste do vínculo faz o mesmo com o privado acknowledgeLinkWrite (sync-coordinator-v1.ts:778), sobre um objeto com `file`/`saveFile` falsos (474-486). Renomear um privado gera TypeError genérico. Acrescentar a beginWrite um campo novo deixa esse campo undefined no objeto falso, e o teste pode continuar passando sem exercitar o comportamento real. O TypeScript não detecta nada, por causa dos casts para unknown.

**Correção necessária (passo a passo, linha a linha)**

1) Fila de escrita, sem mudar produção: em notas-sync-worker-v1.test.ts:419-426, trocar a função `line()` por uma instância real pelo caminho 'retired', que retorna no construtor antes de usar ctx.storage (sync-coordinator-v1.ts:214-218):
```ts
const line = () => new NotasSyncCoordinatorV1({ id: {} } as never, { NOTAS_SYNC: { idFromName: () => ({ equals: () => true }) } } as never);
```
Os campos writer, writeQueue e writeWatch são inicializadores de classe e existem na instância. beginWrite/endWrite são públicos (333-347), então os testes 428-471 passam a chamar a API real sem casts.

2) Vínculo: extrair o corpo de acknowledgeLinkWrite para server/gradebook/onedrive-sync/sync-rules-v1.ts, onde já moram as regras puras de arquivo (rereadFileV1, observeFileV1, newSyncFileV1). Criar `export function acknowledgedLinkWriteV1(file: SyncFileV1 | null, result: LinkRefreshResultV1): SyncFileV1 | null`, com `import type` de LinkRefreshResultV1 para não criar ciclo em tempo de execução. Ela devolve o novo arquivo ou null, seguindo as condições das linhas 779-785. No coordenador, ANTES `private acknowledgeLinkWrite(id, result) { ... this.saveFile({...}) }` DEPOIS `private acknowledgeLinkWrite(id: string, result: LinkRefreshResultV1): void { const next = acknowledgedLinkWriteV1(this.file(id), result); if (next) this.saveFile(next); }`. O chamador da linha 753 não muda.

3) Reescrever 474-550 para chamar acknowledgedLinkWriteV1 diretamente com newSyncFileV1/observeFileV1, sem protótipo.

4) Validar com `npx vitest run tests/gradebook/onedrive-sync` e `npx tsc --noEmit`.

**Ganho**

Testes resistentes a refatoração interna, com verificação de tipos.

**Risco / cuidados da correção**

Baixo: é uma extração mecânica de código já coberto por testes.

<details><summary>Notas da verificação</summary>

Verificador: O acoplamento existe. notas-sync-worker-v1.test.ts:418-426 liga ao objeto falso os privados grantWriteV1 e watchWriteTurnV1 e os campos writer/writeQueue/writeWatch. 474-486 liga o privado acknowledgeLinkWrite (sync-coordinator-v1.ts:778). Os casts para unknown impedem o TypeScript de acusar renomeações. A correção original, porém, propunha criar uma classe nova WriteTurnV1 no código de produção do Durable Object, uma abstração nova que o AGENTS.md desaconselha quando há alternativa mais simples. A classe real pode ser instanciada no teste pelo caminho 'retired' do construtor (214-218 retorna antes de tocar no SQLite), e beginWrite/endWrite já são públicos. Só a regra de acknowledgeLinkWrite precisa virar função pura, no módulo de regras que já existe.

</details>

---

### TST-043 · BAIXA · Testes HTTP de transporte V1 aposentado duplicam legacy-retirement-1079

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts:62-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts#L62-L157) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/operational-workspace/teacher-assignment-maintenance-http-v1.test.ts:53-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/teacher-assignment-maintenance-http-v1.test.ts#L53-L111)<br>[`tests/gradebook/performance-http/performance-routes-v1.test.ts:29-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-http/performance-routes-v1.test.ts#L29-L52)<br>[`tests/gradebook/performance-http/performance-routes-v1.test.ts:120-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-http/performance-routes-v1.test.ts#L120-L147)<br>[`tests/gradebook/http/legacy-retirement-1079.test.ts:98-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/http/legacy-retirement-1079.test.ts#L98-L163) |

**Evidência**

`````ts
operational-workspace-http-v1.test.ts testa 401/403 (63-90), 410 em produção (92-113), 410 local (115-129), 410 com claims extras (131-146) e 405 via Functions (148-156). teacher-assignment-maintenance-http-v1.test.ts:53-111 envia `{ maintenanceVersion: 1, operation: 'teacher-state', ... }`, que cai no mesmo `return retiredGradebookRequestV1(payload)` (operational-workspace-routes-v1.ts:94), porque qualquer objeto sem `contractVersion: 2` dá 410. performance-routes-v1.test.ts:29-52 e 120-147 repetem o 401/403 e o 410 do V1. tests/gradebook/http/legacy-retirement-1079.test.ts já cobre tudo isso: os casos `workspace-v1` e `performance-v1` (15-28), o 410 em local/preview/production (99-111), o guard 401/403 (112-122), o 400/413/405/403 de origem (123-145) e o dispatch por Functions (146-163).
`````

**Problema**

São cerca de 300 linhas e 11 casos que exercitam o mesmo ramo trivial (objeto qualquer gera 410) já coberto de forma mais completa em outro arquivo. Toda mudança no fluxo de aposentadoria exige editar quatro arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts e tests/gradebook/operational-workspace/teacher-assignment-maintenance-http-v1.test.ts.
2) Em tests/gradebook/performance-http/performance-routes-v1.test.ts, apagar os testes 29-52 e 120-147 e manter só 53-118 (dispatch V2-V6, ajustado se o achado V3/V4 for aplicado).
3) Para preservar o caso do payload sem contractVersion, acrescentar ao array `cases` de legacy-retirement-1079.test.ts:13-42 o item `{ name: 'workspace-maintenance-v1', path: 'operational-workspace', handler: handleOperationalWorkspaceRequestV1, body: { maintenanceVersion: 1, operation: 'teacher-state' }, expected: retired }`.
4) Validar com `npx vitest run tests/gradebook/http/legacy-retirement-1079.test.ts tests/gradebook/performance-http`.

**Ganho**

Cerca de 300 linhas de teste a menos e um único lugar para a regra de aposentadoria.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. operational-workspace-http-v1.test.ts (157 linhas), teacher-assignment-maintenance-http-v1.test.ts (111 linhas) e performance-routes-v1.test.ts:29-52/120-147 percorrem o mesmo ramo de retiredGradebookRequestV1 (operational-workspace-routes-v1.ts:94; performance-routes-v1.ts:236), já coberto em legacy-retirement-1079.test.ts:102-162, nos três ambientes, com guard 401/403, 400/413/405/403 e dispatch por Functions. A perda é marginal: os corpos 'text'/null que dão 400 (performance-routes:143-145) e o DTO exato de 401/403. Se quiser preservá-la, basta um item a mais no array `cases`, como a correção sugere.

</details>

---

### TST-044 · BAIXA · performance-dashboard-v5-ui e o teste de CSS do learning conferem classes, regex de JSX e valores de CSS em vez de comportamento

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:21-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts#L21-L96) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/performance/performance-learning-ui-v1.test.tsx:169-185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-ui-v1.test.tsx#L169-L185) |

**Evidência**

`````ts
Exemplos: `expect(page).toMatch(/<Select\s+ref=\{root\}\s+data-performance-select=\{id\}\s+selectedKey=/u);` (23), `expect(page).toContain('<Tabs.ListContainer className="h-10');` (31), `expect(styles).toContain('margin-top: 0.25rem');` (36), `expect(display).toContain('absolute -right-2 -top-1');` (85), `expect(grid).not.toMatch(/drag|sortable|dnd/iu);` (95) e `expect(service).toContain("bucket === 'below'");` (63). Em performance-learning-ui-v1.test.tsx:169-185: `expect(css).toContain('140ms'); ... expect(source).not.toMatch(/key=\{[^}]*readAt/);`.
`````

**Problema**

performance-dashboard-v5-ui.test.ts (97 linhas) lê o código-fonte e exige:
- a ordem de props de JSX: `/<Select\s+ref=\{root\}\s+data-performance-select=\{id\}\s+selectedKey=/u` (23);
- classes Tailwind: `'<Tabs.ListContainer className="h-10'` (31) e `'absolute -right-2 -top-1'` (85);
- valores de CSS: `'margin-top: 0.25rem'` (36) e `'height: 2.25rem'` (86);
- trechos do serviço: `"bucket === 'below'"` (63).

Mudar uma classe, reordenar props ou renomear uma variável quebra o CI sem efeito para o usuário. Os comportamentos já são verificados renderizando componentes:
- o fechamento dos selects por pointerdown, em relational-performance-ui-v2.test.ts:455-470;
- barras, panorama e KPIs, em performance-count-proof-852-ui.test.tsx:489-567;
- a grade, em performance-grid-keyboard-v1.

Em performance-learning-ui-v1.test.tsx:169-185, `toContain('140ms')` (179) trava uma duração. O regex `not.toMatch(/key=\{[^}]*readAt/)` (184) é redundante com o teste comportamental 116-137, que remonta com outro readAt e confere que o DOM, a busca e o foco foram preservados.

Três grupos de asserções protegem regras reais e não podem simplesmente sumir:
- `page.not.toContain('<select')` (29): HeroUI é o sistema visual obrigatório;
- `widgets.not.toContain('minimumApprovalMilli')` e `'valueMilli >='` (60-61): a regra acadêmica fica num único núcleo;
- `prefers-reduced-motion: reduce`/`animation: none` do CSS do learning (177-178): não existe regra global equivalente. src/styles.css:435-439 e 568-578 cobrem só seletores específicos.

**Correção necessária (passo a passo, linha a linha)**

1) Mover as guardas que têm valor para o teste existente de fronteiras, tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts, num novo `it('mantém o Desempenho em HeroUI e sem regra acadêmica nos widgets', ...)`:
`expect(source('src/features/gradebook/performance/relational-performance-page-v2.tsx')).not.toContain('<select');`
`const widgets = source('src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx'); expect(widgets).not.toContain('minimumApprovalMilli'); expect(widgets).not.toContain('valueMilli >=');`

2) Apagar tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts. Se a pasta performance-ui ficar só com parallel-recovery-844-ui.test.ts, ela pode permanecer.

3) tests/gradebook/performance/performance-learning-ui-v1.test.tsx, teste 169-185:
- manter as linhas 170-178 (container queries e reduced motion do módulo);
- apagar a linha 179 (`'140ms'`) e as linhas 180-184 (leitura do .tsx e regex de key/readAt);
- renomear o teste para 'keeps responsive width guards and reduced motion in the learning CSS'.
O import de readFileSync (linha 2) continua necessário.

4) Validar com `npx vitest run tests/gradebook/performance tests/gradebook/performance-ui tests/gradebook/f9-hardening`.

**Ganho**

Cerca de 115 linhas de teste frágil a menos e liberdade para ajustar estilos e JSX sem tocar nos testes.

**Risco / cuidados da correção**

Baixo: perde-se a checagem textual de reduced-motion no CSS do learning. Uma regra global equivalente existe em src/styles.css e é verificada em f9-shell-security-hardening.

<details><summary>Notas da verificação</summary>

Verificador: A fragilidade existe: classes Tailwind, regex de JSX, trechos de CSS e de nomes no serviço. Mas parte da justificativa e da correção estava errada. O fix_risk afirmava que 'uma regra global equivalente existe em src/styles.css'. Isso é falso: os blocos de reduced-motion de styles.css (435-439 e 568-578) cobrem só .performance-grid-pin, .route-stage, .stagger-item e a busca da plataforma. O CSS do learning tem regras próprias (performance-learning-v1.css:431-435 e 555-559), e apagar as linhas 177-178 do teste removeria a única guarda de acessibilidade desse módulo. Também há asserções que protegem regras do projeto e não devem sumir sem substituto: `page.not.toContain('<select')` (HeroUI obrigatório) e widgets sem cálculo do mínimo (regra acadêmica num único núcleo).

</details>

---

### TST-045 · BAIXA · Testes PGlite de Desempenho reconstroem o schema com ALTERs manuais, sem os CHECKs reais, e repetem o mesmo adaptador

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/parallel-recovery-844.test.ts:29-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-recovery-844.test.ts#L29-L83) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/performance/performance-analysis-bounds-v3.test.ts:27-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-analysis-bounds-v3.test.ts#L27-L70)<br>[`tests/gradebook/performance/performance-learning-read-v1.test.ts:23-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-read-v1.test.ts#L23-L80)<br>[`tests/gradebook/performance/relational-performance-bounds-v2.test.ts:25-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-bounds-v2.test.ts#L25-L66)<br>[`tests/gradebook/performance/relational-performance-v2.test.ts:107-175`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-v2.test.ts#L107-L175)<br>[`tests/gradebook/performance/parallel-visibility-848-sql.test.ts:17-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-visibility-848-sql.test.ts#L17-L85)<br>[`tests/gradebook/operational-workspace/relational-workspace-v2.test.ts:45-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/relational-workspace-v2.test.ts#L45-L91)<br>[`tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts:13-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts#L13-L41) |

**Evidência**

`````ts
parallel-recovery-844:33-36: `// Local synthetic schema mirrors the nullable granular facts; no production SQL.` seguido de `ALTER TABLE gradebook.nota ALTER COLUMN valor DROP NOT NULL; ALTER TABLE gradebook.fechamento ADD COLUMN rec_rr_mask SMALLINT NOT NULL DEFAULT 0;`. O mesmo ALTER manual está em performance-analysis-bounds-v3:31-34, performance-learning-read-v1:27-33, relational-performance-bounds-v2:29-32 e relational-performance-v2:111-113. A migration real 0007_multiyear_rr_v1.sql:6-13 também cria `fechamento_rec_rr_mask_ck`, `fechamento_rec1_rr_ck`... e `fechamento_rec_masks_disjuntos_ck`, que esses testes não têm. Enquanto isso, parallel-visibility-848-sql.test.ts:22-34 aplica as migrations reais 0003-0009. O adaptador `createGradebookPostgresDatabaseFromSqlV1({ unsafe(){throw}, begin(op){ return pg.transaction(tx => op({unsafe(sql, values){... Object.assign(result.rows,{count: ...})}})) }, end(){pg.close()} })` aparece quase igual nesses oito arquivos.
`````

**Problema**

Vários testes PGlite aplicam só 0001_current_schema.sql e completam o schema à mão: `ALTER TABLE gradebook.nota ALTER COLUMN valor DROP NOT NULL; ALTER TABLE gradebook.fechamento ADD COLUMN rec_rr_mask SMALLINT NOT NULL DEFAULT 0;` em parallel-recovery-844:33-36, e variantes em performance-analysis-bounds-v3:31-34, relational-performance-bounds-v2:29-32 e relational-performance-v2:111-113.

A migration real 0007_multiyear_rr_v1.sql:8-13 também cria fechamento_rec_rr_mask_ck, fechamento_rec1/2/3_rr_ck e fechamento_rec_masks_disjuntos_ck, e 0009 torna valor nulo. Esses testes não têm os CHECKs, então podem gravar combinações que o banco real recusa, e mudanças futuras nas migrations não chegam até eles.

parallel-visibility-848-sql.test.ts:22-34 aplica 0003-0009, mas também para em 0009, enquanto a produção segue o plano canônico até 0022 (GRADEBOOK_CURRENT_SCHEMA_PLAN_V1, current-gradebook-schema-v1.ts:73-93). Esse plano já tem aplicador próprio, applyCurrentGradebookSchemaV1 (148-169), usado por tests/attendance/native-stack-v2.integration.test.ts:122 e pelos testes .postgres de student-portal.

O adaptador `createGradebookPostgresDatabaseFromSqlV1({ unsafe(){throw}, begin(op){ return pg.transaction(tx => op({ unsafe(sql, values){ queries.push(sql); ... Object.assign(result.rows,{count: ...}) } })) }, end(){ pg.close() } })` aparece quase igual em parallel-recovery-844:63-82, parallel-visibility-848-sql:66-84, performance-analysis-bounds-v3, performance-learning-read-v1, relational-performance-bounds-v2:46-65, relational-performance-v2 e relational-workspace-v2, com pequenas variações (contador de queries, falha de leitura simulada).

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/gradebook/fixtures/pglite-gradebook-v1.ts, reutilizando o aplicador canônico em vez de uma lista nova:
```ts
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { applyCurrentGradebookSchemaV1 } from '../../../server/gradebook/recovery/current-gradebook-schema-v1';
import { createGradebookPostgresDatabaseFromSqlV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
export async function createSyntheticGradebookV1(seed: string, options: { failRead?: () => boolean } = {}) {
  const pg = new PGlite(); const queries: string[] = [];
  await applyCurrentGradebookSchemaV1({ unsafe: async (text, values = []) => values.length ? (await pg.query(text, [...values])).rows : ((await pg.exec(text)).at(-1)?.rows ?? []) }, process.cwd());
  await pg.exec(readFileSync('tests/gradebook/fixtures/student-presentation-relation.sql', 'utf8'));
  await pg.exec(seed);
  const database = createGradebookPostgresDatabaseFromSqlV1({ /* adaptador atual com queries.push e options.failRead */ });
  return { pg, database, queries };
}
```
Antes de migrar os arquivos, rodar um único teste para confirmar que o PGlite aceita todo o plano (DO $$ de roles, RLS de 0011, DML vazio de 0010). Se algum arquivo não rodar no PGlite, registrar a exceção no helper com comentário e aplicar o restante do plano, nunca ALTERs manuais.

2) Substituir os beforeAll e remover todos os ALTERs manuais em parallel-recovery-844:29-83, parallel-visibility-848-sql:17-85, performance-analysis-bounds-v3:27-70, performance-learning-read-v1:23-80, relational-performance-bounds-v2:25-66 e relational-performance-v2:107-175. Os arquivos de operational-workspace (relational-workspace-v2:45-91, relational-council-flag-v2:13-41) podem seguir depois. relational-council-flag-v2 sai se o achado das operações 'center' for aplicado.

3) Revisar as sementes contra os CHECKs reais (rec_rr_mask × rec1/2/3 e × rec_nc_mask). As atualizações de relational-performance-v2.test.ts:290/1122 sobre (10,1) já são válidas (rec1 NULL, rec_nc_mask 0). Se alguma semente for recusada, corrigir a semente, porque a produção também a recusaria.

4) Validar com `npx vitest run tests/gradebook/performance` e `npm run verify`/CI no head final.

**Ganho**

Testes rodam sobre o mesmo esquema da produção, cerca de 150 linhas duplicadas a menos e um único ponto para evoluir a cadeia de migrations.

**Risco / cuidados da correção**

Baixo: algumas sementes podem precisar de ajuste para respeitar os CHECKs reais, o que é desejável.

<details><summary>Notas da verificação</summary>

Verificador: A divergência existe: os testes fazem ALTERs manuais sem os CHECKs de 0007 e só o 848-sql aplica migrations. O adaptador está duplicado. Mas a correção proposta cria uma lista própria 0003-0009, copiada do 848-sql, que também diverge da produção: faltam 0010-0022, incluindo RLS (0011), limpeza de estado (0012), drop de ano_letivo_historico (0017) e drop de boletim (0022). Ela ignora o helper canônico já existente, applyCurrentGradebookSchemaV1 com GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 (server/gradebook/recovery/current-gradebook-schema-v1.ts:73-93 e 148-169), já usado por outros testes, e o AGENTS.md manda reutilizar. Além disso, o exemplo da linha 290 não viola CHECK nenhum: o fechamento (10,1) tem rec1 NULL e rec_nc_mask 0, então rec_rr_mask=1 é válido.

</details>

---

### TST-046 · BAIXA · Cenários de PARA (BN-DEC-035) testados em dobro entre 848 e 850, e o marcador '*' de GradeValue também

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/parallel-visibility-848.test.ts:31-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-visibility-848.test.ts#L31-L94) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/performance/parallel-quantitative-850.test.ts:57-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-quantitative-850.test.ts#L57-L157)<br>[`tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts:63-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts#L63-L74)<br>[`tests/gradebook/performance/parallel-visibility-848-ui.test.tsx:118-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-visibility-848-ui.test.tsx#L118-L134) |

**Evidência**

`````ts
848:47-74 ('uses a recorded exception after either exact exemption limit') usa os mesmos cortes `term === 3 ? 10800 : 8100` / `term === 3 ? 24000 : 18000` e os mesmos dois cenários `{ av1: cutoff - 2000, qualitative: 1000 }` / `{ av1: 2000, qualitative: cutoff - 4000 }` que parallel-quantitative-850.test.ts:57-99, e ainda é coberto pelo oráculo exaustivo de 1.800 combinações em 850:181-215. 848:31-45 (PARA 0/3000/4000/5000) repete 850:120-130. 848:88-94 e 124-127 repetem 850:150-157 (período vazio, PARA 0, includeParallel false). Na UI, parallel-recovery-844-ui.test.ts:63-74 ('compact partial marker') repete parallel-visibility-848-ui.test.tsx:118-134.
`````

**Problema**

A mesma regra acadêmica é verificada em dois ou três lugares com fixtures iguais. Uma mudança legítima na regra do PARA (por decisão BN) exige corrigir asserções equivalentes em vários arquivos, e a cobertura não aumenta.

**Correção necessária (passo a passo, linha a linha)**

1) parallel-visibility-848.test.ts: apagar 31-45, 47-74 e 88-94, e remover as linhas 125-127 do teste 124-134, mantendo as asserções do resultado anual 128-133. Ficam os testes específicos de visibilidade (notDone, 'removes only the PARA pending flag', comparação com AM, analytics e coluna compartilhada).
2) parallel-recovery-844-ui.test.ts: apagar 63-74, já coberto por 848-ui:118-134.
3) Validar com `npx vitest run tests/gradebook/performance/parallel-*.test.ts* tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts`.

**Ganho**

Cerca de 75 linhas a menos e um único lugar por regra de PARA.

**Risco / cuidados da correção**

Muito baixo: o oráculo de 850:181-215 cobre de forma exaustiva as combinações removidas.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no essencial. 848:47-74 repete os mesmos cortes e cenários de 850:57-99, que percorre o mesmo pipeline (projection, detail, analysis, analytics) com mais valores de PARA. 848:31-45 sobrepõe 850:28-55 e 120-130. 848:88-94 equivale a 850:150-154. 848:125-127 equivale a 850:155-156. Na UI, 844-ui:63-74 sobrepõe 848-ui:118-134. Uma ressalva ao fix_risk: o oráculo 850:181-215 testa só resolveSimplifiedTermV1 (domínio), não a projeção/célula. A cobertura do pipeline após a remoção vem de 850:57-130, o que basta. As asserções perdidas (requiredSlots [1,2,11] sem PARA na exceção e o valor '>19' junto ao asterisco) são marginais.

</details>

---

### TST-047 · BAIXA · Variável morta no oráculo de contagens #852 (hasGain / void hasGain)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/performance-count-proof-852.test.ts:116-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-count-proof-852.test.ts#L116-L123) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |

**Evidência**

`````ts
```
const hasGain =
  quantitative &&
  outcomes.some(
    (outcome) => outcome!.quantitativeConsideredMilli > outcome!.quantitativeOriginalMilli,
  );
// BN-DEC-042: a blank instrument was not done, so a dimension always has its value.
const complete = resolved.every(Boolean);
void hasGain;
```
`````

**Problema**

`hasGain` é calculado e descartado com `void`. É um resto da regra anterior à BN-DEC-042. Num oráculo que deveria reimplementar a regra de forma independente, código morto confunde quem o revisa ao mudar uma regra acadêmica (fica a dúvida se o ganho da paralela ainda importa para a completude).

**Correção necessária (passo a passo, linha a linha)**

Apagar as linhas 116-120 e 123 de performance-count-proof-852.test.ts, mantendo o comentário e `const complete = resolved.every(Boolean);`. Validar com `npx vitest run tests/gradebook/performance/performance-count-proof-852.test.ts`.

**Ganho**

O oráculo fica mais legível e alinhado à BN-DEC-042.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. performance-count-proof-852.test.ts:116-120 calcula `hasGain` e a linha 123 o descarta com `void hasGain;`. É um resto anterior à BN-DEC-042, cujo comentário está na linha 121, e não influencia `complete` nem nenhuma asserção. Apagar 116-120 e 123 não muda o resultado do oráculo e remove uma ambiguidade sobre a regra acadêmica.

</details>

---

### TST-048 · BAIXA · Teste de recusa de 1.010 pares e orçamento de 2 MB repetidos entre arquivos de Desempenho

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/relational-performance-bounds-v2.test.ts:93-109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-bounds-v2.test.ts#L93-L109) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/performance/performance-analysis-bounds-v3.test.ts:35-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-analysis-bounds-v3.test.ts#L35-L49)<br>[`tests/gradebook/performance/performance-analysis-bounds-v3.test.ts:102-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-analysis-bounds-v3.test.ts#L102-L146)<br>[`tests/gradebook/performance/performance-learning-v1.test.ts:183-187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-v1.test.ts#L183-L187)<br>[`tests/gradebook/performance/student-dimensions-835.test.tsx:262-270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/student-dimensions-835.test.tsx#L262-L270) |

**Evidência**

`````ts
relational-performance-bounds-v2:33-46 e performance-analysis-bounds-v3:35-49 criam a mesma turma de 100 alunos × 10 ofertas e os mesmos instrumentos e notas. bounds-v2:93-109 `rejects 1,010 pairs before the fact query` e bounds-v3:102-121 `rejects 1,010 pairs before reading facts` inserem o mesmo `(101,2026,'LIMITE SINTETICO')` e conferem `queries.some(sql => sql.includes('LEFT JOIN gradebook.nota'))).toBe(false)`. O orçamento de 2 MB com 1.000 pares aparece de novo em performance-learning-v1.test.ts:183-187 (`performanceAnalyticsFixtureV6({ studentCount: 100, componentCount: 10 })`), em student-dimensions-835.test.tsx:262-270 (`learningFixtureV1({ studentCount: 100, componentCount: 10 })`) e em bounds-v3:123-146.
`````

**Problema**

Dois testes inserem o mesmo aluno 101 'LIMITE SINTETICO' e conferem `scope-too-large`, `queries.length === 5` e a ausência de 'LEFT JOIN gradebook.nota': relational-performance-bounds-v2.test.ts:93-109 (V2) e performance-analysis-bounds-v3.test.ts:102-121 (V3). Os dois serviços passam pelo mesmo pré-limite de readRelationalPerformanceV2, então o segundo não acrescenta cobertura.

O orçamento de 1.000 pares e 2 MB aparece:
- em performance-learning-v1.test.ts:183-187, com fixture sem dimensões;
- em student-dimensions-835.test.tsx:262-270, com learning, dimensões e gzip, o que contém o caso anterior;
- em bounds-v3:123-146, sobre o banco PGlite.

As duas PGlites não são redundantes entre si. A semente do V2 tem 3 slots por trimestre (90 instrumentos e 30 mil notas) e a do V3 tem 13 slots, com descrições e PARA (390 instrumentos e 39 mil notas). A do V3 é necessária para as 39 colunas da lente 'assessments'.

**Correção necessária (passo a passo, linha a linha)**

1) performance-analysis-bounds-v3.test.ts: apagar o teste 102-121 (1.010 pares). O de bounds-v2:93-109 continua cobrindo o pré-limite compartilhado. Se o achado V3/V4 for aplicado, os testes 79-100 e 123-146 desse arquivo migram para createPerformanceDashboardV5/createPerformanceAnalyticsV6, e nesse caso convém manter um único caso de 1.010 pares sobre o V5, já que o V2 também continua coberto em bounds-v2.
2) performance-learning-v1.test.ts: apagar 183-187. student-dimensions-835.test.tsx:262-270 garante o mesmo orçamento com payload maior (learning e dimensões) e também confere gzip.
3) Opcional: unir os dois arquivos de bounds num só, usando a semente do V3 (mais completa), e revalidar no V2 as asserções `completeCells === 1000`, `rows.length === 100` e `queries.length === 6`. Fazer isso só se todas continuarem verdadeiras. Caso contrário, manter dois arquivos.
4) Validar com `npx vitest run tests/gradebook/performance`.

**Ganho**

Uma PGlite e cerca de 60 linhas a menos, e um só lugar para o limite de escopo.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe nos testes de 1.010 pares (bounds-v2:93-109 e bounds-v3:102-121 passam pelo mesmo pré-limite de readRelationalPerformanceV2) e no orçamento de 2 MB (learning-v1:183-187 está contido em dimensions-835:262-270, que é mais rigoroso e inclui dimensões e gzip). Mas a evidência estava errada: as sementes não são idênticas. bounds-v2 cria 3 slots por trimestre (90 instrumentos, 30 mil notas). bounds-v3 cria 13 slots por trimestre, com descrições e PARA (390 instrumentos, 39 mil notas), e sustenta as 39 colunas do teste de avaliações. Unir os arquivos com um beforeAll só exige trocar a semente do V2 e revalidar asserções como completeCells=1000. O ganho é menor que o declarado.

</details>

---

### TST-049 · BAIXA · storage-runtime-boundary-v1.test.ts é inteiramente redundante (config, texto do seletor e documentação)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts:10-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts#L10-L38) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/cloudflare-paid-runtime.test.ts:28-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/cloudflare-paid-runtime.test.ts#L28-L50)<br>[`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:116-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L116-L139) |

**Evidência**

`````ts
O teste 1 (10-16), `expect(wrangler).toContain('"GRADEBOOK_STORAGE_PROVIDER": "postgres"'); expect(wrangler).toContain('"binding": "PROD_DB"');`, duplica tests/cloudflare-paid-runtime.test.ts:28-50 (`config.vars?.GRADEBOOK_STORAGE_PROVIDER).toBe('postgres')`, binding PROD_DB, sem D1). O teste 2 (18-27), `expect(official).toContain("const configured = provider === 'postgres'")`, é texto-fonte de um comportamento já testado de verdade em official-gradebook-database-v1.test.ts:116-139 e 206-216 (mensagens 'provider-required' e 'binding-missing'). O teste 3 (29-38) confere frases de docs/gradebook/*.md.
`````

**Problema**

O arquivo não protege nada que outro teste não proteja melhor. Ele trava a redação de um arquivo de produção e de três documentos: reescrever `const configured = provider === 'postgres'` (por exemplo, para `env.GRADEBOOK_STORAGE_PROVIDER === 'postgres'`) quebra o teste sem mudar o comportamento.

**Correção necessária (passo a passo, linha a linha)**

Apagar tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts. Conferir antes com `grep -rn storage-runtime-boundary docs scripts .github` e atualizar citações em docs/gradebook/TEST_MATRIX.md, se houver. Validar com `npx vitest run tests/cloudflare-paid-runtime.test.ts tests/gradebook/postgres-cutover`.

**Ganho**

Um arquivo de teste a menos, e o seletor e os documentos podem ser editados livremente.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O teste 1 (10-16) duplica tests/cloudflare-paid-runtime.test.ts:28-50, que já cobre o provider 'postgres', o binding PROD_DB, a ausência de database_id/GRADEBOOK_D1 e o workflow. O teste 2 (18-27) trava a redação de official-gradebook-database-v1.ts:49 e das mensagens que official-gradebook-database-v1.test.ts:116-139 e 206-216 exercitam de fato. O teste 3 (29-38) trava frases de documentação. Um Grep por 'storage-runtime-boundary' em docs, scripts e .github não encontra citações. A remoção é segura.

</details>

---

### TST-050 · BAIXA · current-cross-schema-indexes-v1.test.ts repete literalmente current-gradebook-schema-v1.test.ts:99-118

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/postgres-schema/current-cross-schema-indexes-v1.test.ts:16-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-schema/current-cross-schema-indexes-v1.test.ts#L16-L35) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:99-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/recovery/current-gradebook-schema-v1.test.ts#L99-L118) |

**Evidência**

`````ts
Esse arquivo lista os índices `'gradebook_nota_history_student_v3','gradebook_nota_history_instrument_v3','gradebook_closing_history_student_v3','gradebook_closing_history_offer_v3'` e confere `portalMigration`/`supplement` com `toContain(index)` e `toContain('NOT a production migration')`. tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:99-118 lê os mesmos dois arquivos, testa os mesmos quatro índices nos dois e a mesma frase 'NOT a production migration'.
`````

**Problema**

É uma duplicata exata: quem renomeia um índice precisa editar dois testes que garantem a mesma coisa.

**Correção necessária (passo a passo, linha a linha)**

Apagar tests/gradebook/postgres-schema/current-cross-schema-indexes-v1.test.ts e manter a verificação em current-gradebook-schema-v1.test.ts:99-118, que também garante que o arquivo de reconstrução faz parte do plano de schema. Se a pasta postgres-schema ficar só com o arquivo do achado seguinte, avaliar removê-la por inteiro. Validar com `npx vitest run tests/gradebook/recovery/current-gradebook-schema-v1.test.ts`.

**Ganho**

Um arquivo duplicado a menos.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. current-cross-schema-indexes-v1.test.ts lê os mesmos dois arquivos e testa os mesmos quatro índices e a mesma frase 'NOT a production migration' que tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:99-118. Só ficam de fora duas asserções menores (o suplemento cita 'student-portal/0010_incremental_publication_v3.sql' e contém 'CREATE INDEX IF NOT EXISTS'). Se desejado, elas podem ser acrescentadas ao teste mantido, depois da linha 117. A remoção é segura.

</details>

---

### TST-051 · BAIXA · postgres-production-schema-v1.test.ts valida a migration streams/versions aposentada em vez de proteger sua imutabilidade

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts:56-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts#L56-L117) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`migrations/postgres/0002_gradebook_production_v1.sql:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/postgres/0002_gradebook_production_v1.sql#L1)<br>[`docs/infra/supabase-reconciliation/REPORT.md:105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/REPORT.md#L105) |

**Evidência**

`````ts
O teste lê `migrations/postgres/0002_gradebook_production_v1.sql` e exige `CREATE TABLE IF NOT EXISTS gradebook.academic_entity_streams` e as outras 28 tabelas (15-45), as 'six logical schema migrations' (47-54, 98-109) e `authority_mode ... ('imported-source', 'native-engine')` (111-116). O AGENTS.md diz que a reconstrução #613 governa o modelo relacional, 'não o antigo schema streams/versions', e migrations/gradebook-simplified/README.md diz que 'as migrations antigas de streams/versions são memória e não devem ser reaplicadas'. O banco de produção não tem essas tabelas (no snapshot só existem as tabelas relacionais de gradebook). A reconciliação classifica o arquivo como 'H' (o hash bate com o ledger, docs/infra/supabase-reconciliation/REPORT.md:105).
`````

**Problema**

O teste lê migrations/postgres/0002_gradebook_production_v1.sql e exige as 29 tabelas streams/versions (15-45 e 57-67), as 'six logical schema migrations' (47-54 e 98-109) e `authority_mode ... ('imported-source', 'native-engine')` (111-116). O AGENTS.md diz que a reconstrução #613 governa o modelo relacional, 'não o antigo schema streams/versions'. migrations/gradebook-simplified/README.md:30 diz que essas migrations 'são memória e não devem ser reaplicadas'. O nome do describe ('production schema v1') sugere que é o schema atual.

O único interesse real no arquivo é a imutabilidade: docs/infra/supabase-reconciliation/migration-map.json registra para ele `canonical_sql_sha256: 8e3b381a0d28a422a225c2199696666357c9b6b47831ffb86d0cc5c0b5d4348c` (nível H, REPORT.md:105). Substrings não garantem isso: alterar comentários, espaços ou trechos não citados passa no teste e quebra a igualdade com o ledger.

**Correção necessária (passo a passo, linha a linha)**

1) Substituir o conteúdo de tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts (ou criar historical-migration-immutability-v1.test.ts e apagar o atual) por:
```ts
// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
it('keeps the historical streams/versions migration byte-identical to the reconciled ledger', () => {
  const path = 'migrations/postgres/0002_gradebook_production_v1.sql';
  const map = JSON.parse(readFileSync('docs/infra/supabase-reconciliation/migration-map.json', 'utf8')) as { path?: string; canonical_sql_sha256?: string }[];
  const entry = map.find((item) => item.path === path);
  const text = readFileSync(path, 'utf8').replace(/\r\n/gu, '\n');
  expect(createHash('sha256').update(text).digest('hex')).toBe(entry?.canonical_sql_sha256);
});
```
A normalização CRLF→LF é necessária porque .gitattributes não fixa eol para migrations/postgres; o hash registrado corresponde ao conteúdo LF do Git, conferido localmente com sha256sum.

2) Se a pasta tests/gradebook/postgres-schema ficar só com esse arquivo (o current-cross-schema-indexes-v1 sai por duplicidade), mantê-la ou mover o arquivo para tests/gradebook/recovery/.

3) Validar com `npx vitest run tests/gradebook/postgres-schema tests/gradebook/recovery/current-gradebook-schema-v1.test.ts`.

**Ganho**

Remove cerca de 115 linhas que travam um artefato histórico. Se substituído, passa a proteger de fato a imutabilidade do arquivo.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: O teste de fato valida o schema streams/versions aposentado. O mapa de reconciliação classifica o arquivo como 'H', com canonical_sql_sha256 8e3b381a…4348c, e o sha256sum local do arquivo confere. A correção proposta, porém, calculava o hash dos bytes crus. .gitattributes só força eol=lf para migrations/collector, e o próprio teste atual normaliza CRLF (linha 13). Num checkout Windows com autocrlf, o novo teste falharia sem mudança real. migration-map.json é um array, não um objeto. A correção foi ajustada para normalizar antes do hash e localizar a entrada no array.

</details>

---

### TST-052 · BAIXA · Testes que leem código-fonte ou executam git grep em vez de testar comportamento (inclui a confirmação do reset irreversível, sem teste de UI)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/settings/year-reset-http-ui-v1.test.ts:128-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-http-ui-v1.test.ts#L128-L146) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/gradebook/ui/desktop-workspace-spacing.test.ts:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/ui/desktop-workspace-spacing.test.ts#L15)<br>[`tests/live-data/stable-read-status-v1.test.tsx:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/stable-read-status-v1.test.tsx#L36)<br>[`tests/oidc.test.ts:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/oidc.test.ts#L35)<br>[`tests/gradebook/reliability/string-sort-comparators-v1.test.ts:18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/reliability/string-sort-comparators-v1.test.ts#L18)<br>[`tests/live-data/live-consumer-inventory-970.test.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-consumer-inventory-970.test.ts#L31)<br>[`tests/shared/school-time-zone-v1.test.ts:18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/shared/school-time-zone-v1.test.ts#L18) |

**Evidência**

`````ts
year-reset-http-ui-v1.test.ts:137-143 `expect(page).toContain('preview.previewRevision'); expect(page).toContain('understandsIrreversible: true'); expect(page).toContain('confirmation !== preview.confirmationPhrase'); expect(page).toContain('<Checkbox'); expect(page).not.toContain('<input'); expect(grid).toMatch(/student\.status === null\) return 'Em curso'/u);`
desktop-workspace-spacing.test.ts:15-16 `expect(app).toContain('className="shell-main shell-main--service"'); expect(rule('.shell-main--service')).toContain('max-width: none;');`
stable-read-status-v1.test.tsx:46-49 `expect(performance).not.toContain('{state.busy.matrix || state.busy.classes ? ('); expect(publication).toContain('<StableReadStatusV1 busy={view.refreshing}>');`
oidc.test.ts:36-40 `expect(oidcSource).toContain("method: 'POST'"); … toContain('code_verifier: verifier');`
string-sort-comparators-v1.test.ts:20-21 `expect(source, path).not.toMatch(/\.sort\(\s*\)/u);`
live-consumer-inventory-970.test.ts:35-37 `expect(value, path).toContain('useLiveRefreshV1'); expect(value, path).toContain(domains);`
school-time-zone-v1.test.ts:19-23 `execFileSync('git', ['grep', '-lE', "'America/(Sao_Paulo|Bahia)'", '--', 'server', 'src', 'shared', 'workers'], …)`
`````

**Problema**

Estes testes verificam texto de código, não comportamento, e quebram com refatorações equivalentes:
- year-reset-http-ui-v1.test.ts:137-145 (`expect(page).toContain('preview.previewRevision')`, `'understandsIrreversible: true'`, `'confirmation !== preview.confirmationPhrase'`, `'<Checkbox'`, `not.toContain('<input')`, regex 'Em curso');
- tests/gradebook/ui/desktop-workspace-spacing.test.ts:15-16 (classe e regra CSS);
- tests/live-data/stable-read-status-v1.test.tsx:36-50;
- tests/oidc.test.ts:35-41 (`oidcSource` contém `method: 'POST'`, `grant_type` e `code_verifier`);
- tests/gradebook/reliability/string-sort-comparators-v1.test.ts:18-23;
- tests/live-data/live-consumer-inventory-970.test.ts:31-37.
O caso mais relevante é o reset anual irreversível: nenhum teste renderiza a confirmação de GradebookSettingsPageV1. Em tests/gradebook/centers-retirement-v1.test.tsx:31 a página aparece apenas como mock, e a guarda de UI (botão desabilitado até marcar o Checkbox e digitar a frase, em gradebook-settings-page-v1.tsx:97 e :260, e o envio de `previewRevision` e `understandsIrreversible: true`, nas linhas 105-111) só tem cobertura textual. tests/shared/school-time-zone-v1.test.ts:18-27 executa o binário `git grep`: depende de .git e do git instalado e só enxerga arquivos rastreados.

**Correção necessária (passo a passo, linha a linha)**

- year-reset-http-ui-v1.test.ts:128-146: trocar por um teste RTL (jsdom) que renderiza GradebookSettingsPageV1 com `vi.mock('../../../src/features/gradebook/settings/year-reset-client-v1', () => ({ requestYearResetV1: vi.fn() }))`. O preview mockado deve seguir YearResetResponseV1, com `confirmationPhrase: confirmationPhraseForYearResetV1(2025)` ('RESETAR 2025') e um previewRevision sintético. O teste verifica que o botão de executar fica desabilitado até marcar o Checkbox e digitar a frase exata, e que a segunda chamada recebe `previewRevision` e `understandsIrreversible: true`. O 'Em curso' já está coberto em tests/gradebook/performance/relational-performance-ui-v2.test.ts:532 e :851, e `id: 'settings'` em tests/platform-navigation-v2.test.ts:27-31, por isso esses asserts podem sair. `functions` contém `handleYearResetRequestV1` já é coberto pelos testes HTTP do mesmo arquivo.
- desktop-workspace-spacing.test.ts: apagar o arquivo (é aparência).
- stable-read-status-v1.test.tsx:36-50: apagar. O componente é testado no caso 1 e a Publicação em tests/live-data/admin-background-read-v1.test.tsx.
- oidc.test.ts:35-41: trocar por um teste de `exchangeCode` (server/auth/oidc.ts:96) com fetch stubado, verificando `init.method === 'POST'` e que o corpo URLSearchParams contém `grant_type=authorization_code` e `code_verifier=<verifier>`.
- string-sort-comparators-v1.test.ts:18-23: apagar (a regra S2871 é aplicada pelo SonarQube no Quality Gate) e manter 25-28.
- live-consumer-inventory-970.test.ts: apagar o arquivo. Os consumidores têm testes comportamentais próprios, e o teste 4 é tratado no achado 1.
- school-time-zone-v1.test.ts:18-27: NÃO usar o seletor ESLint proposto originalmente. O esquery não aceita '/' dentro de regex de seletor (a gramática é `/[^/]+/`), então `Literal[value=/^America\/(…)$/]` não seria interpretado. A troca mais simples é manter o teste sem git, varrendo os diretórios com `readdirSync(dir, { recursive: true })`, filtrando .ts/.tsx, lendo cada arquivo e testando `/'America\/(Sao_Paulo|Bahia)'/u`, e esperar apenas `shared/school-time-zone-v1.ts`. Alternativa por lint: `no-restricted-syntax` com `Literal[value=/^America.(Sao_Paulo|Bahia)$/]` e `TemplateElement[value.raw=/America.(Sao_Paulo|Bahia)/]`, ignorando shared/school-time-zone-v1.ts.
Validação: `npm run lint` e `npx vitest run` nos arquivos alterados.

**Ganho**

Menos falhas falsas em refatoração, cobertura real da confirmação do reset irreversível e nenhuma dependência de git nos testes.

**Risco / cuidados da correção**

Baixo. O teste RTL novo do reset exige um mock do cliente.

<details><summary>Notas da verificação</summary>

Verificador: Real. Todos os trechos citados existem e são verificações textuais. Também foi confirmado que não há teste RTL da confirmação do reset (o grep por confirmationPhrase em .tsx só acha um mock). Foi preciso ajustar a correção de school-time-zone: o seletor ESLint proposto (`/^America\/(Sao_Paulo|Bahia)$/`) é inválido no esquery, que não admite '/' em regex de seletor. O roteiro passou a propor a varredura por fs, ou um seletor com '.', e a cobrir também template literals.

</details>

---

### TST-053 · BAIXA · source-contract-v1.test.ts tem asserts tautológicos, e a matriz de testes ainda descreve 0,1 como zero oficial, ao contrário do comportamento #837

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/source-contract/source-contract-v1.test.ts:58-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/source-contract/source-contract-v1.test.ts#L58-L161) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/gradebook/source/synthetic-source.test.ts:115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/source/synthetic-source.test.ts#L115)<br>[`shared/gradebook-contracts/source/source-contract-v1.ts:138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v1.ts#L138)<br>[`src/features/gradebook/import/canonical-import-v9.ts:197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L197) |

**Evidência**

`````ts
Linhas 88-95: `const evidence: SourceCellEvidenceV1 = { classification: 'manual-positive-number', provenance, rawValue: 7.5 }; expect(evidence.rawValue).toBe(7.5);` (o mesmo padrão nas linhas 97-105, 107-117, 131-142 e 144-151).
Linhas 65-75: 'CELL-002: 0,1 manual preserva a origem e representa zero oficial' e `expect(SOURCE_CONTRACT_V1.semantics.officialZeroMarker).toEqual({ sourceValue: 0.1, semanticValue: 0 });`
Em contradição, tests/gradebook/source/synthetic-source.test.ts:115-120 'CELL-002/#837: preserva 0,1 como nota decimal comum no leitor atual' (`{ source: 0.1, value: 0.1, kind: 'manual' }`).
src/features/gradebook/import/spreadsheet-recognizer.ts:76 `// official-zero remains readable for historical evidence, never emitted for new 0.1 grades.` e canonical-import-v9.ts:197-199 tratam o marcador como 0,1 (`canonicalMilliV9(observation.rawValue)`), não como zero.
`````

**Problema**

Quase todos os casos CELL-00x criam um literal tipado e conferem a propriedade que acabaram de atribuir: `expect(evidence.rawValue).toBe(7.5)` (88-95) e o mesmo padrão em 59-63, 97-105, 107-117, 131-142 e 144-151. Isso não exercita código de produção; a forma do tipo SourceCellEvidenceV1 já é verificada pelo `npm run typecheck`, porque tsconfig.server.json inclui `tests`. O caso CELL-002 (65-76) afirma 'representa zero oficial' e espera `officialZeroMarker: { sourceValue: 0.1, semanticValue: 0 }`. Pela documentação, isso é aceitável como registro histórico: docs/gradebook/SOURCE_CONTRACT.md:325-327 classifica source-contract-v1.ts como 'Contrato histórico da fonte' e este arquivo como 'Testes V1 históricos', e `SOURCE_CONTRACT_V1.semantics` não tem nenhum consumidor de produção (source-contract-v2.ts:140 usa só `.version`). A divergência real está em docs/gradebook/TEST_MATRIX.md:103, que ainda define CELL-002 como '0,1 manual … vale zero semanticamente'. O comportamento vigente (#837) trata 0,1 como nota decimal comum (tests/gradebook/source/synthetic-source.test.ts:115-121) e o ramo de compatibilidade converte o marcador para 0,1 (src/features/gradebook/import/canonical-import-v9.ts:197-199, `canonicalMilliV9(observation.rawValue)`), não para zero.

**Correção necessária (passo a passo, linha a linha)**

1) Em source-contract-v1.test.ts:58-161, trocar os dez casos por um único teste das constantes históricas, sem literais tautológicos:
```
it('CELL-001..010: vocabulário do contrato V1 (histórico)', () => {
  expect(SOURCE_CONTRACT_V1.semantics).toMatchObject({ empty: 'absence', formulaZero: 'absence', notApplicable: 'not-applicable', missingField: 'missing-field', legacyManualZero: { semanticValue: 0 } });
  expect(new Set(SOURCE_CELL_CLASSIFICATIONS_V1)).toEqual(new Set([…lista atual de shared/gradebook-contracts/source/source-contract-v1.ts…]));
});
```
O assert de `officialZeroMarker.semanticValue: 0` sai do teste, ou fica explicitamente rotulado como 'semântica histórica V1, substituída pela #837'. Manter SRC-003 (linhas 18-56), que verifica o mapa de células.
2) Corrigir docs/gradebook/TEST_MATRIX.md:103. ANTES '`CELL-002`: `0,1` manual preserva origem e vale zero semanticamente.' → DEPOIS '`CELL-002`: `0,1` manual é nota decimal comum (#837); evidência: tests/gradebook/source/synthetic-source.test.ts'.
3) Marcar `officialZeroMarker` (shared/gradebook-contracts/source/source-contract-v1.ts:138-141) como histórico, ou removê-lo junto com o ramo de compatibilidade de canonical-import-v9.ts:197-199, exige uma issue [BN][CONTRATO] própria, conforme o AGENTS.md. Não fazer isso dentro desta limpeza.
Validação: `npx vitest run tests/gradebook/source-contract tests/gradebook/source` e `npm run typecheck`.

**Ganho**

Some a falsa cobertura e a divergência entre contrato V1 e comportamento #837 fica exposta.

**Risco / cuidados da correção**

Baixo para o teste. A mudança de contrato depende de issue própria.

<details><summary>Notas da verificação</summary>

Verificador: Real. Os asserts tautológicos foram confirmados, e SOURCE_CONTRACT_V1.semantics não tem consumidor de produção. O ajuste esclarece que o contrato V1 e este teste estão documentados como históricos em SOURCE_CONTRACT.md:325-327, então o teste fixar a semântica antiga não contradiz por si a documentação. A divergência visível está em TEST_MATRIX.md:103, que o roteiro original não corrigia. A linha final do bloco foi ajustada para 161.

</details>

---

### TST-054 · BAIXA · Testes e documento de resiliência descrevem cadência e leitura por aviso que o ADM mantém desligadas (ADMIN_AUTOMATIC_READS_V1 = false)

| Campo | Valor |
|---|---|
| Local | [`tests/live-data/read-resilience-839.test.ts:25-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/read-resilience-839.test.ts#L25-L48) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/live-data/live-refresh-v1.test.ts:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-refresh-v1.test.ts#L20)<br>[`tests/live-data/live-cost-v1.test.ts:26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-cost-v1.test.ts#L26)<br>[`tests/live-data/live-refresh-scope-839.test.tsx:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-refresh-scope-839.test.tsx#L36)<br>[`tests/live-data/draft-and-cadence-839.test.tsx:103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/draft-and-cadence-839.test.tsx#L103)<br>[`tests/live-data/credentials-live-v1.test.tsx:70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/credentials-live-v1.test.tsx#L70)<br>[`tests/live-data/administrative-shell-839.test.tsx:111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/administrative-shell-839.test.tsx#L111)<br>[`tests/live-data/live-consumer-inventory-970.test.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-consumer-inventory-970.test.ts#L58)<br>[`src/App.tsx:54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L54)<br>[`src/shared/live-data/live-refresh-v1.ts:37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L37) |

**Evidência**

`````ts
src/App.tsx:54 `export const ADMIN_AUTOMATIC_READS_V1 = false;` e :681 `<LiveRefreshAutomaticV1Provider enabled={ADMIN_AUTOMATIC_READS_V1}>` (envolve toda a árvore autenticada).
src/shared/live-data/live-refresh-v1.ts:37 `return entry.automatic() ? from + entry.interval + jitter() : Number.POSITIVE_INFINITY;`
live-refresh-v1.ts:82 `if (entry.domains.includes(domain) && entry.automatic()) request(entry);`
live-refresh-v1.ts:205 `automatic: options.automatic ?? (() => true),` e live-refresh-scope-v1.ts:40 `const LiveRefreshAutomaticV1 = createContext(true);`
No teste (read-resilience-839.test.ts:27-37): `subscribeLiveRefreshV1({ domains: ['gradebook'], refresh, intervalMs: LIVE_HEAVY_READ_INTERVAL_V1 })` … `await vi.advanceTimersByTimeAsync(119_999); expect(refresh).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(1); expect(refresh).toHaveBeenCalledTimes(1);`
credentials-live-v1.test.tsx:91 `act(() => notifyLiveChangeV1('portal'));` seguido de `expect((checkbox as HTMLInputElement).disabled).toBe(false);`
administrative-shell-839.test.tsx:111 `expect(ADMIN_AUTOMATIC_READS_V1).toBe(false);`
`````

**Problema**

src/App.tsx:54 fixa `export const ADMIN_AUTOMATIC_READS_V1 = false;`, e App.tsx:681/692 envolve toda a árvore autenticada em `<LiveRefreshAutomaticV1Provider enabled={ADMIN_AUTOMATIC_READS_V1}>`. Em produção, portanto, `nextCadenceAt` devolve `Number.POSITIVE_INFINITY` (src/shared/live-data/live-refresh-v1.ts:37) e `invalidate()` só chama os ouvintes, sem agendar leitura (live-refresh-v1.ts:81-82). Os testes unitários do módulo (read-resilience-839.test.ts:25-48 e 43-48, live-cost-v1.test.ts:26-48, live-refresh-v1.test.ts:20-40, draft-and-cadence-839.test.tsx:103-145) chamam `subscribeLiveRefreshV1` sem `automatic`, que cai no padrão `() => true` (live-refresh-v1.ts:205), ou montam componentes fora do App, onde o contexto padrão também é `true` (live-refresh-scope-v1.ts:40). O modo automático é um interruptor mantido de propósito, como diz App.tsx:51-53 ('This flag turns the clock back on'). Por isso esses testes não estão errados como testes de unidade, mas também não declaram o modo que exercitam. O problema concreto está em dois pontos. (1) docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md:50-53 registra 'fallback interativo 30s preservado' e 'aviso de commit antecipa polling' como PROVADO EM TESTE, e as invariantes das linhas 62-63 ('uma conexão live não elimina fallback de leitura', 'não há polling zero prometido') afirmam algo que é falso no ADM em produção. (2) credentials-live-v1.test.tsx:70-105 renderiza StudentCredentialsV1 sem o Provider e prova que o painel relê depois de `notifyLiveChangeV1('portal')`, o que não acontece em produção: lá os painéis releem após a própria escrita com `read.reload()` explícito (por exemplo individual-qr-v1.tsx:420 e student-accounts-v1.tsx:930) e, nos demais casos, ao voltar a janela. Correção ao achado original: o comportamento real do App com a flag desligada TEM cobertura em administrative-shell-839.test.tsx:110-120 ('No clock and no change notice reads by itself, not even after five quiet minutes'). O assert da linha 111 é uma guarda que falha se alguém ligar a flag, não uma tautologia. Como não há impacto em produção, a severidade é baixa.

**Correção necessária (passo a passo, linha a linha)**

1) Documentação, em docs/gradebook/LIVE_RESILIENCE_CURRENT_970.md:
- Linhas 50-53: deixar claro que são propriedades do modo automático de live-refresh-v1, desligado no ADM. ANTES `| fallback interativo 30s preservado | tests/live-data/read-resilience-839.test.ts | PROVADO EM TESTE |` → DEPOIS `| modo automático (desligado no ADM, src/App.tsx:54): cadência 30s/120s, backoff e aviso antecipando leitura | tests/live-data/read-resilience-839.test.ts | PROVADO EM TESTE |`.
- Acrescentar a linha `| ADM sem relógio e sem leitura por aviso; relê ao voltar a janela | tests/live-data/administrative-shell-839.test.tsx | PROVADO EM TESTE |`.
- Corrigir ou remover as invariantes das linhas 62-63. ATENÇÃO: tests/live-data/live-resilience-current-state-v1.test.ts:41-42 fixa exatamente essas duas frases e precisa ser editado ou apagado no mesmo PR (achado 1).
2) Os testes passam a declarar o modo:
- Em read-resilience-839.test.ts, live-refresh-v1.test.ts e live-cost-v1.test.ts, nos casos de cadência e aviso, passar `automatic: () => true` em cada `subscribeLiveRefreshV1({...})` e agrupá-los em `describe('modo automático (desligado no ADM por ADMIN_AUTOMATIC_READS_V1)', …)`.
- Em draft-and-cadence-839.test.tsx:103-145 e live-refresh-scope-839.test.tsx, envolver o render em `<LiveRefreshAutomaticV1Provider enabled>`.
3) Em credentials-live-v1.test.tsx:70-105, espelhar produção:
- Envolver o render em `<LiveRefreshAutomaticV1Provider enabled={false}>`, como em tests/student-portal/admin/account-origin-v1.test.tsx:88.
- Trocar o gatilho. ANTES `act(() => notifyLiveChangeV1('portal'));` → DEPOIS `act(() => window.dispatchEvent(new Event('focus')));`. O atraso continua `250 + jitter`, porque `request(entry, false)` usa `lastAt (0) + FOCUS_GAP` (live-refresh-v1.ts:66-70).
- Acrescentar um assert de que `notifyLiveChangeV1('portal')` sozinho não relê com enabled={false}.
4) Remover o modo automático só depois de decisão do responsável em issue própria, já que App.tsx:51-53 mantém o interruptor de propósito. Se a remoção for aprovada, estes são todos os pontos:
- src/App.tsx:46, 51-54, 681 e 692;
- live-refresh-scope-v1.ts:40-57;
- use-live-refresh-v1.ts:8, 28, 31, 34 e 54;
- live-refresh-v1.ts:16, 36-38, 81-82, 121, 194 e 205 (`intervalMs` continua valendo para o backoff, linhas 122-124);
- o comentário em src/platform/platform-data-v2.ts:223;
- os testes que usam o Provider: account-origin-v1.test.tsx:5/88/96, account-record-v1.test.tsx:9/36/45, account-detail-v1.test.tsx:7/40/49, admin-background-read-v1.test.tsx:10/166/197 e relational-current-audit-refresh-v2.test.tsx:6/80/95;
- administrative-shell-839.test.tsx:5 e :111.
Validação: `npx vitest run tests/live-data tests/student-portal/admin tests/gradebook/audit-workspace-ui` e depois `npm run verify`.

**Ganho**

A suíte passa a refletir a configuração que vai para produção, some a falsa garantia de 'fallback de 30 s', saem cerca de 20 testes e alguns ramos de live-refresh-v1.ts, e fica visível se a releitura entre painéis depois de uma escrita (comentário do App) realmente acontece.

**Risco / cuidados da correção**

Mexe na lógica de releitura de produção. Se o relógio voltar a ser ligado, o código sai do histórico do git. A expectativa de releitura entre painéis depois de escrita precisa ser confirmada com o responsável antes de remover os testes de credenciais.

<details><summary>Notas da verificação</summary>

Verificador: Real em parte. O código de produção desliga a cadência e a leitura por aviso, mas os testes do módulo e o documento 970 não deixam isso claro, e o teste de credenciais prova um gatilho que não existe no ADM. O achado, porém, exagera ao falar em 'falsa cobertura': o App real com a flag desligada está testado em administrative-shell-839.test.tsx:110-120, e o assert da linha 111 funciona como guarda. Também não há defeito em produção, porque os painéis releem após escrever via read.reload() explícito. A correção principal proposta (remover o modo) contraria o interruptor documentado em App.tsx:51-53 e exige decisão. Severidade reduzida para baixa, e o roteiro passou a priorizar documentação e declaração explícita do modo nos testes.

</details>

---

### TST-055 · BAIXA · Esperas em tempo real deixam testes lentos e uma margem curta pode falhar com a CI carregada

| Campo | Valor |
|---|---|
| Local | [`tests/mobile-navigation-v1.test.tsx:17-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/mobile-navigation-v1.test.tsx#L17-L73) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/observability/system-health-core-v1.test.ts:268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/system-health-core-v1.test.ts#L268)<br>[`tests/gradebook/student-experience/names-ui-v1.test.tsx:69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/student-experience/names-ui-v1.test.tsx#L69)<br>[`tests/platform-no-clock-v1.test.tsx:89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-no-clock-v1.test.tsx#L89) |

**Evidência**

`````tsx
mobile-navigation-v1.test.tsx:17 `const tick = (ms = 0) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));`, usado como tick(450), tick(200), tick(200), goBack()=tick(60)… (58-66 e 71-73), além de tick(300) e tick(50) no tooltip (262-266): cerca de 2,4 s de espera real no arquivo.
system-health-core-v1.test.ts:59 `const delay = (ms = 8) => new Promise<void>((resolve) => setTimeout(resolve, ms));` e 268-283: o fetcher espera `delay(15)` e o teste espera só `delay(35)` antes de `assert.equal(calls, 1); assert.ok(monitor.getState().snapshot);` (folga de 20 ms).
names-ui-v1.test.tsx:69-71 e 118 esperam o debounce real de 650 ms com `waitFor(…, { timeout: 2500 })`.
platform-no-clock-v1.test.tsx:89 `await new Promise((resolve) => setTimeout(resolve, 20));`
`````

**Problema**

tests/mobile-navigation-v1.test.tsx:17 define `tick = (ms) => act(() => new Promise((r) => setTimeout(r, ms)))`, e o arquivo soma cerca de 2,2 s de espera real: tick(450)×2, tick(200)×3, tick(300), tick(40)×4, tick(20)×3, tick(50) e goBack()=tick(60)×3. tests/observability/system-health-core-v1.test.ts:268-287 faz o fetcher esperar `delay(15)` e o teste só espera `delay(35)` antes de `assert.equal(calls, 1); assert.ok(monitor.getState().snapshot)`. A folga de 20 ms entre timers reais pode estourar com a CI carregada e gerar falha intermitente. tests/gradebook/student-experience/names-ui-v1.test.tsx:69-71 e 118 esperam o debounce real de 650 ms com `waitFor(…, { timeout: 2500 })`. As constantes de tempo vêm do código de produção (por exemplo `SETTLE_MS_V1 = 400` em src/shared/ui/history-step-v1.ts:13), o que permite usar relógio falso. O `setTimeout(resolve, 20)` de tests/platform-no-clock-v1.test.tsx:89 custa um tempo desprezível e garante que a resposta do `recheck()` foi processada antes de comparar a identidade. Trocá-lo por um `waitFor` sobre a contagem de fetch, como propunha o achado original, enfraqueceria o assert, que passaria antes do processamento da resposta.

**Correção necessária (passo a passo, linha a linha)**

- mobile-navigation-v1.test.tsx, no describe 'history steps v1' e no do tooltip: `beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }))` e `afterEach(() => vi.useRealTimers())`.
  - ANTES `const tick = (ms = 0) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));` → DEPOIS `const tick = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));`.
  - Antes de migrar tudo, confirmar com um caso que a travessia de histórico do jsdom (`window.history.back()`, usada em goBack) avança com o relógio falso. Se não avançar, manter só goBack em tempo real (60 ms).
- system-health-core-v1.test.ts:268-287: trocar o `await delay(35)` por um gatilho determinístico, como já se faz nas linhas 332-344: o fetcher devolve uma promessa resolvida manualmente por `finish(Response.json(snapshot()))`, seguida de `await delay()` curto para drenar microtarefas. Assim o assert não depende de 15 contra 35 ms.
- names-ui-v1.test.tsx: `vi.useFakeTimers({ shouldAdvanceTime: true })`, `const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })` e, depois de digitar, `await act(() => vi.advanceTimersByTimeAsync(650))`, no lugar de `waitFor(…, { timeout: 2500 })`. O mesmo vale para a linha 118.
- platform-no-clock-v1.test.tsx:89: manter como está.
Validação: rodar cada arquivo alterado algumas vezes (`npx vitest run <arquivo>`) e comparar a duração. Os asserts devem continuar iguais.

**Ganho**

Segundos a menos por execução e menos testes intermitentes na CI.

**Risco / cuidados da correção**

Baixo-médio. A navegação de histórico do jsdom usa a fila de timers, e é preciso confirmar que ela avança com relógio falso; se não avançar, manter só o goBack em tempo real.

<details><summary>Notas da verificação</summary>

Verificador: Real. As esperas e a margem de 35 contra 15 ms foram confirmadas, e o total de mobile-navigation fica em cerca de 2,2 s. Dois ajustes na correção. (1) A troca proposta para platform-no-clock-v1.test.tsx:89 enfraqueceria o teste, porque esperar a contagem de fetch não garante que a resposta do recheck foi processada antes de comparar a identidade, e os 20 ms são desprezíveis. Esse item sai. (2) Em names-ui, o userEvent precisa de `advanceTimers` para funcionar com relógio falso, o que o roteiro original não mencionava.

</details>

---

### TST-056 · BAIXA · Matriz de origem/cookie do monitoramento repetida em quatro arquivos HTTP que passam pelo mesmo handler e pelo mesmo guarda

| Campo | Valor |
|---|---|
| Local | [`tests/observability/system-health-history-http-v1.test.ts:99-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/system-health-history-http-v1.test.ts#L99-L111) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/observability/system-health-rpc-v1.test.ts:55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/system-health-rpc-v1.test.ts#L55)<br>[`tests/observability/portal-capacity-composition-v1.test.ts:50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/portal-capacity-composition-v1.test.ts#L50)<br>[`tests/observability/health-review-composition-v1.test.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/health-review-composition-v1.test.ts#L36)<br>[`tests/observability/health-review-http-v1.test.ts:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/health-review-http-v1.test.ts#L65)<br>[`tests/observability/portal-capacity-http-v1.test.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/portal-capacity-http-v1.test.ts#L73)<br>[`tests/observability/system-health-history-http-v1.test.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/system-health-history-http-v1.test.ts#L99)<br>[`tests/observability/portal-signals-boundaries-v1.test.ts:55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/portal-signals-boundaries-v1.test.ts#L55) |

**Evidência**

`````ts
Um único guarda de autoridade, server/student-portal/composition/monitoring-v1.ts:11 `export function assertPortalMonitoringContextV1(env, input)`, importado por capacity-v1.ts:9, health-history-v1.ts:13, health-review-v1.ts:8 e signals-v1.ts:10. A mesma matriz (tenant, authenticatedAt antigo ou futuro, capability e campo extra) aparece em system-health-rpc-v1.test.ts:55-67, system-health-history-composition-v1.test.ts:49-60, portal-capacity-composition-v1.test.ts:50-58 e health-review-composition-v1.test.ts:36-43.
Um único guarda HTTP, server/platform/system-health-http-v1.ts:52 `function guardedRequestV1(request, env)`. A mesma matriz de headers e cookies aparece em system-health-http-v1.test.ts:121-146, health-review-http-v1.test.ts:65-83, portal-capacity-http-v1.test.ts:73-86 e system-health-history-http-v1.test.ts:99-111.
portal-signals-boundaries-v1.test.ts:55-66 repete portal-signals-v1.test.ts:33-41 (100 records, `write` chamado 1 vez e depois 2 vezes em +30000).
`````

**Problema**

No lado HTTP, todas as rotas de monitoramento (snapshot, history, signals e capacity) são atendidas por um único handler, `handleSystemHealthRequestV1` (server/platform/system-health-http-v1.ts:193-225). Ele chama `guardedRequestV1(request, env)` (linha 202) antes de despachar por caminho. A mesma matriz de headers, origem e cookie aparece em system-health-http-v1.test.ts:121-146, health-review-http-v1.test.ts:65-83, portal-capacity-http-v1.test.ts:73-86 e system-health-history-http-v1.test.ts:99-111. Como o guarda roda antes da separação por rota, essa repetição é duplicação pura (D1). No lado RPC, o achado original exagera. Cada composição chama `assertPortalMonitoringContextV1` (server/student-portal/composition/monitoring-v1.ts:11), e em capacity e health-review as matrizes também provam que a autorização é refeita antes de um acerto de cache (health-review-composition-v1.test.ts:31-43, portal-capacity-composition-v1.test.ts:47-58), algo específico de cada rota. Por isso essas matrizes não são simples cópia, e reduzi-las a um caso só deixaria de detectar uma composição que substitua o guarda por uma verificação parcial.

**Correção necessária (passo a passo, linha a linha)**

1) HTTP: manter a matriz completa só em tests/observability/system-health-http-v1.test.ts:121-146. Em health-review-http-v1.test.ts:65-83, portal-capacity-http-v1.test.ts:73-86 e system-health-history-http-v1.test.ts:99-111, trocar o it.each por um caso representativo que prove que a rota passa pelo guarda, por exemplo uma Origin estrangeira → 403 e o binding não chamado, mantendo as validações de corpo, que são específicas de cada rota.
2) RPC: em vez de cortar casos em cada arquivo, consolidar a matriz em um único `describe.each` em tests/observability/system-health-rpc-v1.test.ts, iterando sobre `[portalMonitoringRpcV1, portalHistoryRpcV1, portalCapacityRpcV1, portalHealthReviewRpcV1, portalSignalsRpcV1]` com os overrides de tenant, capability, authenticatedAt passado/futuro e campo extra, e esperando `rejects.toThrow('portal-monitor-forbidden')` e `portalDatabaseV1` não chamado. Depois disso, remover as matrizes de system-health-history-composition-v1.test.ts:49-60, e em capacity e health-review deixar um único caso de 'reautoriza antes do acerto de cache' (o cache aquecido seguido de um contexto inválido).
3) Em portal-signals-boundaries-v1.test.ts:55-66, manter: o caso é diferente de portal-signals-v1.test.ts:33-41, porque usa um `write` que lança e prova que a falha de checkpoint não altera o `true` de record e continua respeitando o intervalo de 30 s.
Validação: `npx vitest run tests/observability`.

**Ganho**

Menos casos redundantes e uma única fonte da matriz de segurança, mais fácil de manter.

**Risco / cuidados da correção**

Baixo, desde que se mantenha ao menos um caso por rota provando que ela chama o guarda.

<details><summary>Notas da verificação</summary>

Verificador: Real só em parte. Nos arquivos HTTP a duplicação é integral, porque um único handler aplica o guarda antes de despachar (system-health-http-v1.ts:202). Nas composições RPC, as matrizes também protegem a reautorização antes do cache e a ligação de cada entrada ao guarda, e reduzir a um caso enfraqueceria uma fronteira de segurança. Por isso o roteiro passou a consolidar a matriz RPC em um único lugar, sem cortar cobertura. O caso de portal-signals-boundaries não é duplicado (write que lança) e deve ficar. Arquivo e linhas foram reapontados para o lado HTTP.

</details>

---

### TST-057 · BAIXA · platform-navigation-v2 fixa por regex de código-fonte o comportamento que já é testado em runtime

| Campo | Valor |
|---|---|
| Local | [`tests/platform-navigation-v2.test.ts:127-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-navigation-v2.test.ts#L127-L163) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/platform-shell-isolation-v2.test.tsx:197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-shell-isolation-v2.test.tsx#L197)<br>[`tests/platform-settings-and-navigation-1287.test.tsx:174`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L174) |

**Evidência**

`````ts
Linhas 133-138: `expect(app).toContain("role: 'dialog', 'aria-modal': true"); expect(app).toContain("if (event.key === 'Escape') setMenuOpen(false);"); expect(app).toContain("main?.setAttribute('inert', '');"); expect(app).toContain('menuButtonRef.current?.focus();');`
Linhas 160-162: `expect(styles).toMatch(/\.platform-shell--v2 \.shell-aside \{\n\s+position: relative;\n\s+top: auto;\n\s+grid-row: 1 \/ span 3;/u);`
O mesmo comportamento é testado em runtime: tests/platform-shell-isolation-v2.test.tsx:215-253 (`screen.getByRole('dialog', { name: 'Menu do Centro' })`, inert em main e na topbar, Escape fecha e devolve o foco) e tests/platform-settings-and-navigation-1287.test.tsx:174-197 (aria-current='page' e ausência de role=tab e aria-controls).
`````

**Problema**

O teste quebra com qualquer refatoração de formatação: trocar a ordem das propriedades CSS, renomear uma variável ou reescrever o handler de Escape com outra sintaxe. Ao mesmo tempo, não prova comportamento, e o comportamento já é verificado em runtime nos dois arquivos citados. É duplicação que atrapalha a evolução sem proteger nada (categoria 9).

**Correção necessária (passo a passo, linha a linha)**

tests/platform-navigation-v2.test.ts: remover o `describe('shell with a side column and a top bar', …)` inteiro (linhas 127-164) e o import de readFileSync (linha 2).
Para não perder os dois pontos ainda sem teste de runtime, acrescentar em tests/platform-shell-isolation-v2.test.tsx, logo depois da linha 215: `expect(drawer.getAttribute('aria-modal')).toBe('true');`. Acrescentar também um caso que troque o stub de matchMedia por um MediaQueryList controlável e dispare 'change' de '(min-width: 901px)', esperando `screen.queryByRole('dialog', { name: 'Menu do Centro' })` nulo e `main` sem inert.
As classes CSS (`tabs tabs--secondary…`, `shell-areabar`) são aparência e não pedem teste.
Validação: `npx vitest run tests/platform-navigation-v2.test.ts tests/platform-shell-isolation-v2.test.tsx tests/platform-settings-and-navigation-1287.test.tsx`.

**Ganho**

A CI deixa de quebrar por mudanças cosméticas de código ou CSS, e a cobertura fica onde há comportamento.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. tests/platform-navigation-v2.test.ts:127-163 só faz toContain e toMatch sobre o texto de src/App.tsx, navigation.tsx, section-links-v1.tsx e styles.css, e o regex de CSS da linha 161 quebra se a ordem das propriedades mudar. O comportamento é testado em runtime em tests/platform-shell-isolation-v2.test.tsx:207-253 (dialog 'Menu do Centro', inert em main e .shell-topbar, Escape fecha e devolve o foco) e em tests/platform-settings-and-navigation-1287.test.tsx:174-197 (aria-current='page', sem role=tab nem aria-controls). readFileSync só é usado no describe removido (linhas 2 e 128), então o import pode sair. A linha 215 de platform-shell-isolation-v2.test.tsx é `const drawer = screen.getByRole('dialog', …)` e o stub de matchMedia fica na linha 45, o que torna viáveis as duas coberturas complementares propostas.

</details>

---

### TST-058 · BAIXA · platform-session-settings-ui.test.ts só compara texto de pages.tsx e fixa uma frase explicativa de interface

| Campo | Valor |
|---|---|
| Local | [`tests/platform-session-settings-ui.test.ts:6-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-session-settings-ui.test.ts#L6-L19) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`src/platform/pages.tsx:198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L198)<br>[`tests/routes.test.ts:233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/routes.test.ts#L233) |

**Evidência**

`````ts
Linha 6: `const pages = readFileSync(join(process.cwd(), 'src/platform/pages.tsx'), 'utf8');`
Linhas 15-17: `expect(pages).toContain("fetch('/api/platform/settings/session'"); expect(pages).toContain("method: 'POST'"); expect(pages).toContain('A atividade não renova o prazo indefinidamente.');`
src/platform/pages.tsx:197-200 `<span className="text-xs text-muted">A atividade não renova o prazo indefinidamente. Ao final, será necessário entrar novamente.</span>`
Cobertura real já existe: tests/routes.test.ts:233-303 (GET e POST da política no servidor) e tests/platform-settings-and-navigation-1287.test.tsx:139 (`fetcher.mock.calls.some(([path]) => path === '/api/platform/settings/session')`).
`````

**Problema**

O arquivo inteiro lê src/platform/pages.tsx como texto (linha 6) e verifica substrings. As linhas 15-16 (`fetch('/api/platform/settings/session'` e `method: 'POST'`) não provam que a escolha da duração dispara o POST. Elas só confirmam que esses trechos existem no arquivo. Hoje `method: 'POST'` ocorre uma única vez em pages.tsx (linha 96, justamente no fetch da sessão), então o assert é coerente, mas continua sendo textual. Ele quebra com refatorações equivalentes, como extrair o fetch para um cliente, e não detecta uma regressão em que o botão Salvar deixe de chamar `save`. A linha 17 congela a frase explicativa 'A atividade não renova o prazo indefinidamente.' (pages.tsx:197-200): se o responsável enxugá-la pela regra de textos de interface (#846), a CI quebra sem que o comportamento tenha mudado. A linha 11 (`not.toContain('Registro de configurações')`) verifica a ausência de um texto que não existe em nenhum lugar de src, server, shared ou functions, por isso não pode falhar. A cobertura real está em tests/routes.test.ts:233-303 (GET/POST e autorização no servidor) e em tests/platform-settings-and-navigation-1287.test.tsx:139 (a tela lê a rota). A gravação por POST a partir da tela não tem teste de runtime.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/platform-session-settings-ui.test.ts. Nenhum outro arquivo o referencia.
2) Para não perder a única verificação, hoje textual, do envio, acrescentar em tests/platform-settings-and-navigation-1287.test.tsx um caso RTL. Ele abre a área Configurações (`window.history.replaceState(null, '', '/#/configuracoes')`), escolhe outra duração no Select da Sessão com userEvent, aciona o botão de salvar e espera `fetcher.mock.calls.some(([path, init]) => path === '/api/platform/settings/session' && init?.method === 'POST')`. O handler `network()` dessa suíte (linhas 66-86) já responde a essa rota para qualquer método, com `Response.json(session)`.
3) Não fixar em teste a frase explicativa de pages.tsx:197-200. A decisão de mantê-la ou removê-la pela #846 fica com o responsável.
Validação: `npx vitest run tests/platform-settings-and-navigation-1287.test.tsx tests/routes.test.ts`.

**Ganho**

Sai um teste frágil, e a decisão sobre o texto de interface fica livre de amarras de teste.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Real. O teste é puramente textual e fixa uma frase de interface. O ajuste corrige uma afirmação incorreta do problema: `method: 'POST'` não 'aparece em qualquer fetch do arquivo'. Há uma única ocorrência, em pages.tsx:96, no POST da sessão. Também foi explicitado que nenhum teste de runtime cobre o POST a partir da tela, o que torna obrigatória a substituição por um teste RTL antes de apagar o arquivo.

</details>

---

### TST-059 · BAIXA · Asserts 'lápide' sobre textos, rotas e mocks que não existem mais em lugar nenhum e por isso não podem falhar

| Campo | Valor |
|---|---|
| Local | [`tests/platform-settings-and-navigation-1287.test.tsx:123-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L123-L140) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/platform-contract.test.ts:43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-contract.test.ts#L43)<br>[`tests/platform-search.test.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-search.test.ts#L74)<br>[`tests/platform-navigation-v2.test.ts:157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-navigation-v2.test.ts#L157)<br>[`tests/platform-shell-isolation-v2.test.tsx:104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-shell-isolation-v2.test.tsx#L104)<br>[`tests/platform-snapshot.test.ts:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-snapshot.test.ts#L22)<br>[`tests/public-demo/public-demo.workerd.ts:142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/public-demo/public-demo.workerd.ts#L142)<br>[`tests/gradebook/student-experience/names-http-v1.test.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/student-experience/names-http-v1.test.ts#L17) |

**Evidência**

`````tsx
platform-settings-and-navigation-1287.test.tsx:123-125 `queryByText('Nenhuma configuração cadastrada')`, `'Nenhuma migração registrada'`, `'0 registro(s) encontrado(s).'` → toBeNull(); linhas 133-138 ('Consultando informações Microsoft…', 'Registro de configurações', 'Migrações registradas'); linha 140 `'/api/platform/snapshot-v2'`; linhas 78-79 mock morto `if (path === '/api/platform/live')`.
platform-contract.test.ts:43-46 (rotas 'publicacoes', 'paginas', 'sistemas', 'visao-geral', 'auditoria'); platform-search.test.ts:74-76 e 88-89; platform-navigation-v2.test.ts:157-158 (`not.toContain('shell-side__sections')`, `'.shell-side__search'`); platform-shell-isolation-v2.test.tsx:104-105 ('Acessos e QR'); year-reset-http-ui-v1.test.ts:144 ('Sem situação').
platform-snapshot.test.ts:22-30 usa `not.toHaveProperty(retired)` logo depois de `expect(snapshot).toEqual({ … coreModules })` (14-20), que já falha com qualquer chave extra.
public-demo.workerd.ts:142-143 `for (const method of ['getAccesses', 'recordAccess']) expect((await invoke(method)).status).toBe(403);`. DemoControl (workers/public-portal-demo/index.ts:85-111) tem só getState e setEnabled, e o worker 'caller' (linha 96) devolve 403 para qualquer exceção.
names-http-v1.test.ts:17-22 é um mock com `prepare` e `exec` (forma D1) que a rota não usa.
O Grep dessas strings em src, server, shared e functions não acha nada.
`````

**Problema**

Vários asserts verificam a ausência de algo que nenhum código atual produz. Por isso não falham, e somam ruído e falsa impressão de cobertura:
- platform-settings-and-navigation-1287.test.tsx:123-125, 133-138 e 140;
- o mock morto `/api/platform/live` em 78-79;
- platform-contract.test.ts:41-45;
- platform-search.test.ts:74-76, 84 e 88-89;
- platform-navigation-v2.test.ts:39-41 e 157-158;
- platform-shell-isolation-v2.test.tsx:104-105;
- year-reset-http-ui-v1.test.ts:144;
- public-demo.workerd.ts:142-143 (DemoControl, em workers/public-portal-demo/index.ts:85-111, só tem getState e setEnabled);
- o mock com `prepare` e `exec` em names-http-v1.test.ts:17-22. A rota usa só `transaction`, via GradebookPostgresWritePortV1 em server/gradebook/http/assessment-names-routes-v1.ts:85.
platform-snapshot.test.ts:21-30 é redundante, porque o `toEqual` das linhas 14-20 já falha com qualquer chave extra de valor definido. Exceção ao achado original: platform-navigation-v2.test.ts:42-44 NÃO é lápide. `serviceSectionFromHashV2('banco-de-notas', '#/banco-de-notas?area=reports')` → 'importacao' testa o fallback real de um endereço antigo ou desconhecido para a seção padrão (src/platform/navigation.tsx:123-126) e pode falhar se esse fallback regredir.

**Correção necessária (passo a passo, linha a linha)**

Remover os itens abaixo. Nenhum código de produção muda.
- platform-settings-and-navigation-1287.test.tsx: linhas 78-79, 123-125, 133-138 e 140 (manter a 139).
- platform-contract.test.ts: linhas 40-45, ou seja, o comentário e os dois laços `for (const removed …)` (manter 46-49).
- platform-search.test.ts: linhas 74-76, 83-84 (comentário e assert) e 88-89.
- platform-navigation-v2.test.ts: SOMENTE as linhas 39-41. MANTER 42-44, que testa o fallback de serviceSectionFromHashV2. As linhas 157-158 saem junto com o describe inteiro, se o achado 8 for aplicado.
- platform-shell-isolation-v2.test.tsx: linhas 104-105.
- year-reset-http-ui-v1.test.ts: linha 144, ou o bloco inteiro, se o achado 10 for aplicado.
- platform-snapshot.test.ts: linhas 21-30.
- public-demo.workerd.ts: linhas 142-143.
- names-http-v1.test.ts: linhas 17-22. O mock passa a ser `GRADEBOOK_DATABASE: { transaction }` e o cast `as unknown as RuntimeEnv` continua.
Validação: `npx vitest run tests/platform-settings-and-navigation-1287.test.tsx tests/platform-contract.test.ts tests/platform-search.test.ts tests/platform-navigation-v2.test.ts tests/platform-shell-isolation-v2.test.tsx tests/platform-snapshot.test.ts tests/gradebook/student-experience/names-http-v1.test.ts` e `npm run test:public-demo-runtime`.

**Ganho**

Testes mais curtos e honestos, sem asserts que não podem falhar.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Real na maior parte: as strings e rotas citadas não existem em src, server, shared ou functions, o mock de prepare/exec é resto do formato D1, e o toEqual de platform-snapshot torna as linhas 21-30 redundantes. Foi necessário excluir platform-navigation-v2.test.ts:42-44 da remoção, porque aquelas linhas testam o fallback de hash desconhecido para a seção padrão (navigation.tsx:123-126), um comportamento real. As linhas de platform-contract e platform-search foram ajustadas para incluir os comentários associados.

</details>

---

### TST-060 · BAIXA · identity-migration-v1 cria e valida a tabela aposentada student_portal.profile_photo (SharePoint)

| Campo | Valor |
|---|---|
| Local | [`tests/student-identity/identity-migration-v1.test.ts:73-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/identity-migration-v1.test.ts#L73-L77) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/student-identity/identity-migration-v1.test.ts:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/identity-migration-v1.test.ts#L29)<br>[`tests/student-identity/identity-migration-v1.test.ts:185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/identity-migration-v1.test.ts#L185)<br>[`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L34) |

**Evidência**

`````ts
Linhas 73-77: `CREATE TABLE student_portal.profile_photo ( account_id uuid PRIMARY KEY REFERENCES student_portal.account(id) ON DELETE RESTRICT, sharepoint_drive_id text NOT NULL, sharepoint_item_id text NOT NULL ); INSERT INTO student_portal.profile_photo VALUES (…,'synthetic-drive','synthetic-item');`
Linha 29: `'photos',(SELECT jsonb_agg(to_jsonb(p) ORDER BY account_id) FROM student_portal.profile_photo p),`
Linhas 185-205: insere uma foto e garante que ela continua após o DELETE do aluno.
migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:1-2 e 34: 'Removes the SharePoint photo references left by the #1119 cutover … nothing reads it' e `DROP TABLE student_portal.profile_photo;`
`````

**Problema**

A parte de 'fotos' do teste protege uma tabela que o próprio teste cria e que não existe em produção (as fotos estão em student_photos/Supabase Storage). Os asserts sobre fotos não exercitam nada do sistema atual e induzem o leitor a achar que a preservação de fotos está coberta. Isso é teste de código aposentado (categoria 1).

**Correção necessária (passo a passo, linha a linha)**

Em identity-migration-v1.test.ts:
- Linha 29: remover a chave 'photos' do jsonb_build_object.
- Linhas 73-77: remover o CREATE TABLE e o INSERT de profile_photo.
- Linhas 185-188 e 200-205: remover o INSERT e o assert da foto.
- Títulos das linhas 97 e 184: tirar 'photo'.
Se a preservação da foto ao apagar a linha acadêmica precisar de cobertura, ela pertence aos testes de tests/student-photos/, contra student_photos.photo_family_v1 (chaveada por student_uid).
Validação: `npx vitest run tests/student-identity/identity-migration-v1.test.ts`.

**Ganho**

O teste fica fiel ao esquema atual, sem tabela fantasma.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. identity-migration-v1.test.ts:73-77 cria à mão `student_portal.profile_photo` (nenhuma migration do repositório cria essa tabela neste fluxo) e insere uma foto sintética. A linha 29 inclui 'photos' no snapshot, e as linhas 185-188 e 199-205 inserem e verificam a foto após o DELETE do aluno. migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:34 remove a tabela ('nothing reads it'), e as fotos atuais ficam em student_photos.photo_family_v1, chaveadas por student_uid. O describe se chama 'on the actual private schema', mas usa uma tabela que não existe mais. A preservação de student_identity, que é o que garante a família de fotos atual, já é verificada nas linhas 196-198. Linhas e correção conferem, e a severidade baixa é adequada.

</details>

---

### TST-061 · BAIXA · Teste por regex no texto-fonte congela três construções idênticas de PhotoStorageV1 com cache

| Campo | Valor |
|---|---|
| Local | [`tests/student-photos/adm-photo-cache-v1.test.ts:5-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/adm-photo-cache-v1.test.ts#L5-L18) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`server/student-photos/http/runtime-v1.ts:149-156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L149-L156)<br>[`server/student-photos/catalog-service-v1.ts:15-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-service-v1.ts#L15-L22)<br>[`server/student-portal/photos/http-v1.ts:81-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/http-v1.ts#L81-L88)<br>[`tests/student-photos/storage-v1.test.ts:151-185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/storage-v1.test.ts#L151-L185) |

**Evidência**

`````ts
adm-photo-cache-v1.test.ts:6 `const cached = /new PhotoStorageV1\([\s\S]{0,400}?caches\?\.default,?\s*\)/u;` e :11-13 `expect(source('server/student-photos/http/runtime-v1.ts')).toMatch(cached);` (idem catalog-service-v1.ts e student-portal/photos/http-v1.ts); :17 `expect(source('server/student-photos/runtime-service-v1.ts')).not.toContain('caches');`. Produção tem o mesmo bloco copiado 3×: runtime-v1.ts:149-156, catalog-service-v1.ts:15-22, student-portal/photos/http-v1.ts:81-88 (`new PhotoStorageV1(env.PHOTO_STORAGE_SERVICE_KEY, async () => { throw ... }, fetch, (globalThis as { caches?: { default?: Cache } }).caches?.default)`). O comportamento do cache já é testado em storage-v1.test.ts:151-185.
`````

**Problema**

adm-photo-cache-v1.test.ts:6 define `/new PhotoStorageV1\([\s\S]{0,400}?caches\?\.default,?\s*\)/u` e :11-13 exige esse texto em três arquivos. A produção repete o mesmo bloco de 8 linhas em server/student-photos/http/runtime-v1.ts:149-156, server/student-photos/catalog-service-v1.ts:15-22 e server/student-portal/photos/http-v1.ts:81-88 (`new PhotoStorageV1(env.PHOTO_STORAGE_SERVICE_KEY, async () => { throw ... }, fetch, (globalThis as { caches?: { default?: Cache } }).caches?.default)`). O teste não executa código: quebra com uma refatoração correta (uma fábrica) e passa mesmo se o cache estiver ligado com defeito; o comportamento do cache é testado à parte em storage-v1.test.ts:151-185. A garantia útil do teste é de ligação: a decisão #1473 exige que as três leituras usem o cache do Worker e a escrita (runtime-service-v1.ts) nunca use.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-photos/storage-v1.ts: criar `export function readOnlyPhotoStorageV1(key: string | undefined, deny: () => Promise<never>) { return new PhotoStorageV1(key, deny, fetch, (globalThis as { caches?: { default?: Cache } }).caches?.default); }`.
2) Substituir os três blocos: runtime-v1.ts:149-156 e catalog-service-v1.ts:15-22 → `readOnlyPhotoStorageV1(env.PHOTO_STORAGE_SERVICE_KEY, async () => { throw new PhotoWriteErrorV1('invalid'); })`; student-portal/photos/http-v1.ts:81-88 → `readOnlyPhotoStorageV1(env.PHOTO_STORAGE_SERVICE_KEY, async () => { throw new Error('student-photo-storage-write-forbidden'); })`.
3) tests/student-photos/storage-v1.test.ts: acrescentar teste que faz `vi.stubGlobal('caches', { default: cacheFake })` (reaproveitando o fake de :152-159) e verifica que duas leituras por `readOnlyPhotoStorageV1(...)` fazem 1 fetch.
4) Preservar a garantia de ligação da decisão #1473 sem regex frágil: reduzir adm-photo-cache-v1.test.ts a `expect(source(arquivo)).toContain('readOnlyPhotoStorageV1(')` para os três consumidores e `not.toContain('readOnlyPhotoStorageV1')`/`not.toContain('caches')` para server/student-photos/runtime-service-v1.ts. Como alternativa, testar o handler de avatares (`servePhotoRuntimeV1`) com `caches` stubado. Só o teste da fábrica não prova que os consumidores a usam.
Validação: `npx vitest run tests/student-photos`; `npx tsc -b tsconfig.server.json`.

**Ganho**

Remove duplicação de produção e um teste frágil; o teste novo valida comportamento real.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Duplicação e fragilidade conferidas (três blocos idênticos; regex em adm-photo-cache-v1.test.ts:6). Ajuste no roteiro: apagar o teste e testar só a fábrica perderia a garantia de que os três consumidores usam o cache (decisão #1473 citada no próprio teste, :8). É preciso manter uma verificação de ligação, ainda que simplificada.

</details>

---

### TST-062 · BAIXA · Cabeçalho WebP sintético copiado em três arquivos de teste

| Campo | Valor |
|---|---|
| Local | [`tests/student-photos/codec-proof/guards.test.ts:13-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/codec-proof/guards.test.ts#L13-L25) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-photos/edit-service-v1.test.ts:29-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/edit-service-v1.test.ts#L29-L40)<br>[`tests/student-portal/admin/photo-edit-guard-1119.postgres.ts:101-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-edit-guard-1119.postgres.ts#L101-L113) |

**Evidência**

`````ts
guards.test.ts:13-25 `function plausibleHeader(width = 3, height = 4) { const bytes = new Uint8Array(30) ... bytes.set(encoder.encode('RIFF'), 0); view.setUint32(4, 22, true); bytes.set(encoder.encode('WEBPVP8 '), 8); view.setUint32(16, 10, true); bytes.set([0x9d, 1, 0x2a], 23); view.setUint16(26, width, true); view.setUint16(28, height, true);` — byte a byte igual a tests/student-photos/edit-service-v1.test.ts:29-40 (`function source(width, height)`) e tests/student-portal/admin/photo-edit-guard-1119.postgres.ts:101-113 (`function inputBytes(width, height)`).
`````

**Problema**

Três cópias do mesmo fixture binário; uma correção (ex.: tamanho do chunk) precisa ser feita três vezes e pode divergir silenciosamente.

**Correção necessária (passo a passo, linha a linha)**

Criar tests/student-photos/synthetic-webp-header-v1.ts com `export function syntheticWebpHeaderV1(width = 3, height = 4): Uint8Array` (corpo de guards.test.ts:14-24). Substituir guards.test.ts:13-25 (`plausibleHeader` → import), edit-service-v1.test.ts:29-40 (`source` → `syntheticWebpHeaderV1`) e photo-edit-guard-1119.postgres.ts:101-113 (`inputBytes` → import; ajustar os chamadores :307 e o de edit-service :42, :324-325). Validação: `npx vitest run tests/student-photos` e `npm run test:student-portal-postgres`.

**Ganho**

Um único fixture binário.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: guards.test.ts:13-25 (`plausibleHeader`), edit-service-v1.test.ts:29-40 (`source`) e photo-edit-guard-1119.postgres.ts:101-113 (`inputBytes`) montam o mesmo cabeçalho RIFF/WEBPVP8 de 30 bytes, byte a byte. Os chamadores citados (edit-service :42 e :324-325, photo-edit-guard :307) existem. Observação: o helper pode ser posto no fixture sintético que já existe, tests/student-portal/photos/fixture-v1.ts, em vez de um arquivo novo, mas isso não invalida o roteiro.

</details>

---

### TST-063 · BAIXA · Rejeições verificadas de forma genérica (toThrow()/toBeDefined()) onde o código lança erro específico

| Campo | Valor |
|---|---|
| Local | [`tests/student-photos/edit-service-v1.test.ts:328-349`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/edit-service-v1.test.ts#L328-L349) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-photos/admin-client-fidelity-v1.test.ts:36-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/admin-client-fidelity-v1.test.ts#L36-L38)<br>[`tests/student-photos/admin-client-v1.test.ts:109-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/admin-client-v1.test.ts#L109-L111)<br>[`tests/student-photos/write-contract-v1.test.ts:161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/write-contract-v1.test.ts#L161) |

**Evidência**

`````ts
edit-service-v1.test.ts:330-332 `.rejects.toThrow();` (qualidade 91), :333-341 `.rejects.toThrow();` (kind 'avatar' com retrato), :344-346 `await expect(f.service.preview(..., controller.signal)).rejects.toBeDefined();` (cancelado). O serviço lança erros distintos: server/student-photos/edit-service-v1.ts:110 `photoQualitiesV1.parse` / :112 `assertPhotoQualitiesV1`, :61 `throw new PhotoWriteErrorV1('invalid')`, :113 `signal.throwIfAborted()`. Mesmo padrão em admin-client-fidelity-v1.test.ts:36-38 e admin-client-v1.test.ts:109-111, enquanto o caso vizinho (fidelity :27-29) verifica `{ code: 'unavailable' }`; e write-contract-v1.test.ts:161 `rejects.toThrow()` para o cancelamento.
`````

**Problema**

edit-service-v1.test.ts:330-332 (qualidade 91) e :333-341 (kind 'avatar' com retrato presente) usam `.rejects.toThrow()`, e :344-346 (sinal cancelado) usa `.rejects.toBeDefined()`. O serviço lança erros distintos: qualidade 91 falha em `photoQualitiesV1.parse` (server/student-photos/edit-service-v1.ts:110; shared/student-photos/preview-v1.ts:13 aceita só 92/86/80), o que gera ZodError; com kind 'avatar' e `{ portrait: null, avatar: 80 }`, `assertPhotoQualitiesV1` passa e `snapshot` lança `PhotoWriteErrorV1('invalid')` (edit-service-v1.ts:61); o cancelamento cai em `signal.throwIfAborted()` (:113), o que gera AbortError. O mesmo padrão aparece em admin-client-fidelity-v1.test.ts:36-38 e admin-client-v1.test.ts:109-111 (hash adulterado), nos quais o cliente propaga `PhotoWriteErrorV1('conflict')` de `assertPhotoPreviewBytesV1` (shared/student-photos/admin-http-v1.ts:180, :189, :196; src/features/student-photos/admin-client-v1.ts:101-111), e não 'unavailable' como os casos vizinhos; e em write-contract-v1.test.ts:161, cancelamento antes da autorização (`signal.throwIfAborted()` em server/student-photos/write-coordinator-v1.ts:138). Qualquer exceção, inclusive um TypeError introduzido por defeito, satisfaz essas asserções.

**Correção necessária (passo a passo, linha a linha)**

tests/student-photos/edit-service-v1.test.ts: :332 ANTES `.rejects.toThrow();` → DEPOIS `.rejects.toBeInstanceOf(ZodError);` (acrescentar `import { ZodError } from 'zod'`); :341 ANTES `.rejects.toThrow();` → DEPOIS `.rejects.toMatchObject({ code: 'invalid' });`; :346 ANTES `.rejects.toBeDefined();` → DEPOIS `.rejects.toMatchObject({ name: 'AbortError' });`.
tests/student-photos/admin-client-fidelity-v1.test.ts:38 e tests/student-photos/admin-client-v1.test.ts:111: ANTES `.rejects.toThrow();` → DEPOIS `.rejects.toMatchObject({ code: 'conflict' });` (e não `'unavailable'`, que o achado original sugeria; o código 'conflict' vem de `PhotoWriteErrorV1` em assertPhotoPreviewBytesV1).
tests/student-photos/write-contract-v1.test.ts:161: ANTES `.rejects.toThrow();` → DEPOIS `.rejects.toMatchObject({ name: 'AbortError' });`.
Validação: `npx vitest run tests/student-photos/edit-service-v1.test.ts tests/student-photos/admin-client-fidelity-v1.test.ts tests/student-photos/admin-client-v1.test.ts tests/student-photos/write-contract-v1.test.ts`.

**Ganho**

Os testes passam a detectar rejeições pelo motivo errado.

**Risco / cuidados da correção**

Nenhum (só endurece asserções).

<details><summary>Notas da verificação</summary>

Verificador: As asserções genéricas foram conferidas. Ajuste no roteiro: para os dois testes do cliente ADM, o erro real é `PhotoWriteErrorV1('conflict')` vindo de assertPhotoPreviewBytesV1, e não `{ code: 'unavailable' }`; para qualidade 91 o erro é ZodError, então `toBeInstanceOf(ZodError)` é mais robusto que comparar `name`; o caso kind 'avatar' de fato chega a `snapshot` (`code: 'invalid'`).

</details>

---

### TST-064 · BAIXA · panel-retry e panel-review duplicam mocks, fixture e o mesmo fluxo de remoção

| Campo | Valor |
|---|---|
| Local | [`tests/student-photos/panel-retry-v1.test.tsx:8-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/panel-retry-v1.test.tsx#L8-L85) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-photos/panel-review-v1.test.tsx:8-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/panel-review-v1.test.tsx#L8-L89) |

**Evidência**

`````tsx
panel-retry-v1.test.tsx:8-22 (vi.hoisted + 3 vi.mock) e :24-48 (`subject`, `uid`, `revision`, `function catalog(...)`) são idênticos a panel-review-v1.test.tsx:8-22 e :23-47. O teste panel-retry :67-85 ('depois de salvar com sucesso não aparece "Tentar de novo"') repete passo a passo panel-review :67-89 ('uses the imported revision for direct removal'): mesmas 3 leituras de catálogo, mesmo `spies.save.mockImplementationOnce`, cliques 'Remover' → 'Remover foto' e `waitFor(() => expect(spies.save).toHaveBeenCalledOnce())`; só muda a asserção final.
`````

**Problema**

Dois arquivos para o mesmo componente com setup copiado: qualquer mudança na API do painel exige editar ambos, e o cenário de remoção é renderizado duas vezes.

**Correção necessária (passo a passo, linha a linha)**

1) Mover o teste panel-retry :54-65 ('falha ao abrir...') para panel-review-v1.test.tsx.
2) Acrescentar ao final de panel-review :67-89 as asserções de panel-retry :83-84: `await waitFor(() => expect(screen.queryByText('Processando foto…')).toBeNull()); expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();`.
3) Apagar tests/student-photos/panel-retry-v1.test.tsx.
Validação: `npx vitest run tests/student-photos/panel-review-v1.test.tsx`.

**Ganho**

~85 linhas a menos e um só lugar para os mocks do painel.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido com diff: panel-retry-v1.test.tsx:1-50 e panel-review-v1.test.tsx:1-50 diferem só por um import e uma linha em branco (mocks, `subject`, `uid`, `revision` e `catalog()` idênticos). O teste panel-retry :67-85 repete o fluxo de remoção de panel-review :67-89 (três leituras, mesmo `mockImplementationOnce`, 'Remover' → 'Remover foto') e muda só a asserção final. A terceira leitura difere apenas em `initialized/revision`, sem efeito sobre as asserções de panel-retry :83-84. Fusão segura, severidade baixa adequada.

</details>

---

### TST-065 · BAIXA · Política e contexto do Self copiados três vezes em dois arquivos de teste, com cast as unknown as

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/academic/approved-recovery-848.test.ts:152-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/academic/approved-recovery-848.test.ts#L152-L304) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-portal/academic/approved-recovery-848.test.ts:250-293`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/academic/approved-recovery-848.test.ts#L250-L293)<br>[`tests/student-portal/academic/annual-situation-shown-edition-a2.test.ts:60-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/academic/annual-situation-shown-edition-a2.test.ts#L60-L131) |

**Evidência**

`````ts
approved-recovery-848.test.ts:152-195 e :250-293 e annual-situation-shown-edition-a2.test.ts:78-120 repetem o mesmo bloco: `settingsValueV1.parse({ ...defaults, accessEnabled: true, showPartials: true, ... calendar: { ...defaults.calendar, yearStartsAt: '2026-01-01T00:00:00Z', t1EndsAt: '2026-04-01T00:00:00Z', ... disclosure: { mode: 'single', at: null, periods: [...PERIODS_V1] } } })` e `const context = { account: { id: PARALLEL_ACCOUNT_848, link }, policy: {...}, profile: { ...SYNTHETIC_SELF_V1.profile, ..., name: 'ESTUDANTE SINTETICO', ... }, now: new Date('2026-09-18T00:00:00Z') } as unknown as Parameters<typeof scopedSelfV2>[1];` — só mudam showFinalResult/showTermClosing. As funções `selfWith848` (:228-305) e `selfEditionsA2` (annual-situation :60-131) montam as mesmas `rows` com PERIODS_V1 e chamam `scopedSelfV2(tx, context, id, { scoped, latest, studentKey })`.
`````

**Problema**

O mesmo `settingsValueV1.parse({ ...defaults, accessEnabled: true, showPartials: true, ..., calendar: { ...defaults.calendar, yearStartsAt: '2026-01-01T00:00:00Z', ..., disclosure: { mode: 'single', at: null, periods: [...PERIODS_V1] } } })` e o mesmo `const context = { account: {...}, policy: {...}, profile: { ...SYNTHETIC_SELF_V1.profile, ..., name: 'ESTUDANTE SINTETICO', ... }, now: new Date('2026-09-18T00:00:00Z') } as unknown as Parameters<typeof scopedSelfV2>[1];` aparecem em approved-recovery-848.test.ts:152-195 (showFinalResult true, showTermClosing false), :250-293 (showFinalResult false, showTermClosing true, mais `...policy`) e annual-situation-shown-edition-a2.test.ts:78-120 (ambos false). São cerca de 40 linhas por cópia, e o cast duplo esconde divergências de tipo; uma mudança no contexto do Self exige três correções idênticas. As chamadas a `scopedSelfV2` não são iguais: o primeiro bloco usa um `tx` que devolve as linhas para uma consulta real, sem hooks (:196), o segundo usa hooks com `latest` devolvendo a fonte (:294-304) e o terceiro usa hooks com `latest` nulo (annual-situation :121-130), cada um com um id de aluno próprio.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/academic/scoped-self-fixture-848.ts com:
- `selfPolicy848(overrides: Record<string, unknown> = {})`: corpo de approved-recovery :152-175, com padrões `showFinalResult: false, showTermClosing: false` e `...overrides` aplicado por último (como :250-275 faz com `...policy`);
- `selfContext848(value, link)`: corpo de :177-195, concentrando o único `as unknown as Parameters<typeof scopedSelfV2>[1]`.
2) approved-recovery-848.test.ts:152-195 → `const context = selfContext848(selfPolicy848({ showFinalResult: true }), link);`, mantendo o `tx` próprio e a chamada `scopedSelfV2(tx, context, '84800000-0000-4000-8000-000000000099')` de :196.
3) approved-recovery-848.test.ts:250-293 → `const context = selfContext848(selfPolicy848({ showTermClosing: true, ...policy }), fixture.link);`, mantendo :294-304 (hooks e id ...098).
4) annual-situation-shown-edition-a2.test.ts:78-120 → `const context = selfContext848(selfPolicy848(), link);`, mantendo :121-130 (hooks com `latest` nulo e id ...0a2).
5) Não unificar as chamadas a `scopedSelfV2`, que diferem de propósito.
Validação: `npx vitest run tests/student-portal/academic`; `npx tsc -b tsconfig.server.json`.

**Ganho**

Menos duplicação e um único ponto para evoluir o contexto do Self nos testes.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe nos três blocos citados. Ajuste no roteiro: o helper `scopedSelf848(rows, latest?)` proposto não serve aos três casos, porque o primeiro usa um `tx` real sem hooks e os outros dois têm `latest` e ids diferentes. Só a política e o contexto devem ser extraídos.

</details>

---

### TST-066 · BAIXA · photo-fetch-runtime-1119 está na suíte PostgreSQL, não usa banco e testa um script inline de upload SharePoint que não existe mais

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/photo-fetch-runtime-1119.postgres.ts:17-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-fetch-runtime-1119.postgres.ts#L17-L82) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`server/student-photos/storage-v1.ts:100-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L100-L108)<br>[`docs/student-photos/ADMIN_EDITOR_V1.md:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-photos/ADMIN_EDITOR_V1.md#L23) |

**Evidência**

`````ts
:5 `// Runs in the existing serial native runtime gate. No PostgreSQL or tenant access.`; :28-43 o Worker é um script inline (não importa código do projeto) que faz `fetch('https://synthetic.sharepoint.com/private-transfer', init)` com PUT `'Content-Range': 'bytes 0-3/4'` (protocolo de upload SharePoint). Produção hoje usa Supabase Storage: storage-v1.ts:100-108 `fetcher(url, { method, headers: this.headers(extra), body, redirect: 'manual', credentials: 'omit', signal })`. docs/student-photos/ADMIN_EDITOR_V1.md:23 ainda cita `server/student-photos/sharepoint-download-v1.ts`, inexistente. O arquivo é coletado por vitest.postgres.config.ts (`admin/*.postgres.ts`).
`````

**Problema**

O valor real do teste (provar que o Workerd na compatibility_date do ADM aceita `credentials: 'omit'`) está escondido atrás de um cenário obsoleto e de uma cópia manual do RequestInit: se storage-v1.ts mudar o init, o teste continua passando. Além disso ocupa a suíte serial de PostgreSQL sem precisar de banco.

**Correção necessária (passo a passo, linha a linha)**

1) Mover para tests/student-portal/runtime/photo-storage-fetch.workerd.ts (padrão `*.workerd.ts` de tests/student-portal/runtime/vitest.runtime.config.ts, executado por `npm run test:student-portal-runtime` no verify:build).
2) Reescrever o script inline para reproduzir o pedido real de storage-v1.ts:100-108: métodos GET/POST/DELETE, `redirect: 'manual'`, `credentials: 'omit'`, host sintético `https://synthetic.supabase.co/storage/v1/object/...`; remover o PUT com Content-Range e as referências a SharePoint. Manter a verificação de ausência de Authorization/Cookie/Referer ambientais (ajustando: o Storage envia Authorization explícita, então verificar só Cookie/Referer).
3) Corrigir docs/student-photos/ADMIN_EDITOR_V1.md:23 (arquivo citado não existe).
Validação: `npm run test:student-portal-runtime`.

**Ganho**

Teste passa a cobrir o pedido real ao Storage, sai da suíte de banco e some a referência a fluxo removido.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: photo-fetch-runtime-1119.postgres.ts:5 declara 'No PostgreSQL', mas o arquivo é coletado por tests/student-portal/admin/vitest.postgres.config.ts (`admin/*.postgres.ts`). O script inline (:28-43) copia manualmente um RequestInit de PUT com `Content-Range` para `synthetic.sharepoint.com`, protocolo que não existe mais. O pedido real está em server/student-photos/storage-v1.ts:100-108 (`redirect: 'manual', credentials: 'omit'`) e uma mudança ali não seria detectada. docs/student-photos/ADMIN_EDITOR_V1.md:23 cita `server/student-photos/sharepoint-download-v1.ts`, inexistente (ls server/student-photos). O padrão `*.workerd.ts` de tests/student-portal/runtime/vitest.runtime.config.ts roda em `test:student-portal-runtime`, dentro de `verify:build`. O roteiro é coerente.

</details>

---

### TST-067 · BAIXA · publication-reliability atribui ao leitor de publicação de produção uma barreira de ano que só o modo com publicação por escopo desligada tem

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/publication-reliability.postgres.ts:107-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/publication-reliability.postgres.ts#L107-L131) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`server/student-portal/admin/api-v1.ts:161-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L161-L171)<br>[`server/student-portal/admin/api-v1.ts:208-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L208-L219)<br>[`server/student-portal/publication/publication-service-v1.ts:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-service-v1.ts#L13)<br>[`tests/student-portal/admin/read-fixture-v2.ts:22-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-fixture-v2.ts#L22-L33)<br>[`tests/student-portal/admin/admin-v1.test.ts:625-683`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-v1.test.ts#L625-L683) |

**Evidência**

`````ts
O teste usa `readApiV2(portal)` (read-fixture-v2.ts:22-33), que constrói `new PortalAdminApiV1(sql, {...})` SEM `scopedPublication`, e não instala a migration 0008. Assim cai em api-v1.ts:214-219 `case 'publication': ... (await new PublicationServiceV1(sql).read(...))` dentro de `authTransactionV1(...)` — e publication-service-v1.ts:13 diz `/** Read-only legacy publication states. Publishing is owned by ScopedPublicationServiceV2. */`. Produção: wrangler.student-portal.jsonc:48 `"PORTAL_PUBLICATION_MODE": "scoped-v2"`, composition/admin-v1.ts:68-76 passa `scopedPublication` e api-v1.ts:161-165 responde antes do lock: `if (this.options.scopedPublication && query.operation === 'publication') return ... ScopedPublicationServiceV2(this.sql).read(...)`; scoped-publication-service-v2.ts:66 `/** Release state, receipt and audit commit together. No account loop, job or academic-year lock. */`. O teste 121-131 afirma `expect(result.state).toBe('unavailable')` sob lock exclusivo — comportamento que o caminho de produção não tem; o mesmo vale para 'settings' (api-v1.ts:167-171 vs case 'settings' dentro do lock).
`````

**Problema**

Os testes usam `readApiV2(portal)` (read-fixture-v2.ts:22-33), que constrói `PortalAdminApiV1` sem `scopedPublication`, e a fixture não ativa a 0008. Assim 'publication' e 'settings' caem em api-v1.ts:208-219 (`PublicationServiceV1`/`PolicyServiceV1` dentro de `authTransactionV1`, sujeitos ao lock do ano). Em produção, wrangler.student-portal.jsonc:48 define `"PORTAL_PUBLICATION_MODE": "scoped-v2"` e composition/admin-v1.ts:68-76 passa `scopedPublication = capable && enabled`; com o controle ativo, api-v1.ts:161-171 responde antes do lock (`ScopedPublicationServiceV2(this.sql).read(...)`, um único SELECT, documentado em scoped-publication-service-v2.ts:67-73 como 'No ... academic-year lock'). O teste :121-131 ('keeps writer/reset barriers effective for publication readers') afirma `expect(result.state).toBe('unavailable')` sob lock exclusivo, garantia que o caminho de produção não tem, e :107-120 chama de 'real admin' uma leitura que não é a de produção. Não há bug de produção (a leitura scoped é um snapshot MVCC consistente), mas o teste induz a uma conclusão falsa sobre a concorrência real. Correção em relação ao achado original: admin-v1.test.ts:625-683 testa o fechamento a falha dos comandos quando a publicação por escopo está desligada (api-v1.ts:314 e :369), estado alcançável em produção quando `publication_control_v2.enabled=false`; esse teste é legítimo e o leitor legado não é código morto enquanto esse modo existir.

**Correção necessária (passo a passo, linha a linha)**

1) tests/student-portal/admin/publication-reliability.postgres.ts:107 e :121: renomear os testes para declarar o modo coberto, ex.: ANTES 'allows the real admin %s query while another account holds a shared year' → DEPOIS 'allows the %s query with scoped publication disabled while another account holds a shared year'; ANTES 'keeps writer/reset barriers effective for publication readers' → DEPOIS 'keeps writer/reset barriers for the legacy publication reader (scoped publication disabled)'.
2) Acrescentar o caso de produção: reutilizar a instalação de tests/student-portal/admin/customizations-fixture-827.ts:31 (aplica 0008 e 0013 sobre a fixture de leitura) e `SELECT student_portal.activate_scoped_publication_v2()`, construindo a API com `scopedPublication: true` (aceitar `readApiV2(sql, { scopedPublication: true })` com parâmetro opcional em read-fixture-v2.ts:22, repassado a `new PortalAdminApiV1`). Sob `withYearHeld('exclusive', ...)`, verificar `expect(result.state).toBe('publication')` e `toBe('settings')`, documentando que a leitura scoped não espera o lock do ano.
3) Não apagar admin-v1.test.ts:625-683 nem `PublicationServiceV1`: o modo desligado continua alcançável (composition/admin-v1.ts:68-69). A remoção do leitor legado e da flag `scopedPublication` (api-v1.ts:52, 161, 167, 208-219, 314, 369) só cabe em issue própria, depois de o responsável decidir que desligar `publication_control_v2` deixou de ser um retorno operacional.
Validação: `npm run test:student-portal-postgres` (job 'Portal native PostgreSQL and role isolation').

**Ganho**

Testes passam a proteger o comportamento real de produção e deixam de manter vivo um leitor legado.

**Risco / cuidados da correção**

Baixo no passo 1-2 (só teste); médio no passo 3 (remove rota de rollback do runtime).

<details><summary>Notas da verificação</summary>

Verificador: O caminho percorrido pelo teste foi conferido (readApiV2 sem scopedPublication, ramo dentro de authTransactionV1) e difere do de produção (api-v1.ts:161-171 antes do lock). Ajustes: admin-v1.test.ts:625-683 cobre um ramo de produção legítimo (comandos fechados a falha com o controle desligado), e o leitor legado é alcançável quando publication_control_v2 está desligado. Como não há defeito em produção, apenas uma garantia enganosa, a severidade adequada é baixa.

</details>

---

### TST-068 · BAIXA · Suíte read-cases-v2 roda em PGlite e em PostgreSQL nativo, incluindo o cenário de 5.001 contas (~25 s), e há um teste trivial de 'SELECT 1'

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/read-v2.test.ts:33-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-v2.test.ts#L33-L44) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-portal/admin/read-cases-v2.ts:415-439`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-cases-v2.ts#L415-L439)<br>[`tests/student-portal/admin/read-v2.postgres.ts:78-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-v2.postgres.ts#L78-L86) |

**Evidência**

`````ts
read-v2.test.ts:33-35 `it('opens the disposable database with the read fixture', async () => { expect((await pg.query('SELECT 1 AS one')).rows).toEqual([{ one: 1 }]); });` e :36 `adminReadCasesV2(() => ({ sql, admin: sql, gradebook: sql, ...}))`; read-v2.postgres.ts:78 `adminReadCasesV2(() => ({ sql: portal, admin, gradebook, ...}))`. read-cases-v2.ts:415-439: `// Includes inserting/removing 5,001 fixtures; verifies bounded correctness, not latency.` ... `INSERT ... generate_series(1000,6000)` ... `// 5,001 real students now (closed accounts no longer count): ~25 s alone, more under load.` `}, 90_000);`. vitest.config.ts inclui tests/**/*.test.ts (shards do job 'Unit tests'); vitest.postgres.config.ts inclui admin/*.postgres.ts (deploy-student-portal.yml:85).
`````

**Problema**

read-v2.test.ts:36 registra `adminReadCasesV2(...)` sobre PGlite (incluído em vitest.config.ts `tests/**/*.test.{ts,tsx}`, executado pelos 4 shards do job 'Unit tests' em validate-pull-request.yml:92-115), e read-v2.postgres.ts:78 registra a mesma suíte no PostgreSQL nativo (tests/student-portal/admin/vitest.postgres.config.ts, em `npm run test:student-portal-postgres`). São 17 testes (11 em read-cases-v2.ts e 6 de sessionsCasesV2). O cenário 'refuses an oversized overview instead of returning truncated school totals' (read-cases-v2.ts:415-439) insere e remove 5.001 alunos e contas, com o comentário `~25 s alone, more under load` e timeout de 90 s, e ocupa um shard da suíte de unidade sem provar nada que o nativo não prove. O teste read-v2.test.ts:33-35 (`SELECT 1 AS one`) não exercita código do projeto, pois o beforeAll já falha se a fixture não instalar.

**Correção necessária (passo a passo, linha a linha)**

1) read-v2.test.ts:33-35: apagar `it('opens the disposable database with the read fixture', ...)`.
2) Mover o teste read-cases-v2.ts:415-439 para read-v2.postgres.ts (depois da linha 86), usando `admin` para inserir/apagar e `readApiV2(portal)` para consultar, e removê-lo de read-cases-v2.ts. O PGlite deixa de pagar os ~25 s e o limite continua provado no gate nativo obrigatório do PR.
3) Manter a execução PGlite dos demais casos, que é a única forma de rodá-los localmente sem PostgreSQL.
Validação: `npx vitest run tests/student-portal/admin/read-v2.test.ts` (o tempo deve cair) e `npm run test:student-portal-postgres`.

**Ganho**

Reduz ~25 s+ por execução do npm test/CI e remove um teste que não testa nada.

**Risco / cuidados da correção**

Baixo: o cenário removido do PGlite continua no PostgreSQL nativo, que é o gate obrigatório do PR.

<details><summary>Notas da verificação</summary>

Verificador: Duplicação e custo conferidos (read-v2.test.ts:36 e read-v2.postgres.ts:78; comentário de ~25 s em read-cases-v2.ts:438). Ajustes: são 17 testes, não ~25, e o ganho (um teste lento a menos num shard paralelo e um teste trivial a menos) corresponde a severidade baixa, não média.

</details>

---

### TST-069 · BAIXA · rls-859: asserções sempre verdadeiras (count >= 0, Array.isArray) não detectam linhas ocultadas por RLS

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/rls-859.postgres.ts:177-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/rls-859.postgres.ts#L177-L201) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |

**Evidência**

`````ts
:182-190 `expect((await portal\`SELECT count(*)::integer AS n FROM student_portal.publication_source_v2\`)[0]!.n).toBeGreaterThanOrEqual(0);` (idem publication_job e live_event_outbox_v1) e :197-200 `const synchronized = await portal.unsafe('SELECT * FROM student_portal.synchronize_profiles_v1(false)'); expect(Array.isArray(synchronized)).toBe(true);`.
`````

**Problema**

Em rls-859.postgres.ts:182-190, `expect((await portal`SELECT count(*)::integer AS n FROM student_portal.publication_source_v2`)[0]!.n).toBeGreaterThanOrEqual(0)` (idem `publication_job` e `live_event_outbox_v1`) e, em :197-200, `expect(Array.isArray(synchronized)).toBe(true)` são sempre verdadeiros. A única verificação efetiva é a consulta não lançar (falta de GRANT). Com RLS, uma política ausente ou errada não lança erro e apenas devolve 0 linhas, de modo que `>= 0`, e também `toEqual([{ n: 0 }])` como propunha o achado original, nunca detecta linhas ocultadas para `student_portal_app`. O teste de :136-170 verifica a existência das políticas, mas não a visibilidade efetiva dos dados.

**Correção necessária (passo a passo, linha a linha)**

1) Em :177-201, comparar a contagem do papel restrito com a do dono (RLS não forçado, então o dono vê tudo), depois do `UPDATE student_portal.academic_revision` (:192-196), que dispara a preparação da 0008 e popula `publication_source_v2`. Ex.: `for (const table of ['publication_source_v2','publication_job','live_event_outbox_v1']) { const [own] = await owner.unsafe(`SELECT count(*)::integer AS n FROM student_portal.${table}`); const [app] = await portal.unsafe(`SELECT count(*)::integer AS n FROM student_portal.${table}`); expect(app).toEqual(own); }` (lista fixa no teste, sem entrada externa) e `expect(own.n).toBeGreaterThan(0)` ao menos para `publication_source_v2`, para que a comparação não seja vazia.
2) :197-200: ANTES `expect(Array.isArray(synchronized)).toBe(true);` → DEPOIS `expect(synchronized).toHaveLength(1); expect(synchronized[0]).toMatchObject({ created_count: 0 });`. A função devolve uma linha `(created_count, updated_count, denied_count)` (migrations/student-portal/0019_remove_legacy_projection_v1.sql:22-23) e `p_create=false` não cria contas.
Validação: `npm run test:student-portal-postgres`.

**Ganho**

Asserções honestas; uma regressão de conteúdo passa a ser detectada.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: As asserções tautológicas foram conferidas. Ajuste no roteiro: trocar `>= 0` por valores fixos da fixture (`n: 0`) não detecta RLS escondendo linhas, porque uma política ausente devolve 0 sem erro. A correção útil compara a contagem do papel restrito com a do dono e assegura dados presentes; para a função, o retorno real tem uma linha com `created_count: 0`.

</details>

---

### TST-070 · BAIXA · Testes de nascimento cobrem só o escritor legado da fixture, que a produção recusa

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/birth-year/birth-year-service-v1.test.ts:1-412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/birth-year-service-v1.test.ts#L1-L412) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/load/birth-budget-v1.test.ts:1-183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/birth-budget-v1.test.ts#L1-L183)<br>[`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:100-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts#L100-L111)<br>[`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:230-387`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts#L230-L387)<br>[`tests/student-portal/load/MEASUREMENTS_V1.md:26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/MEASUREMENTS_V1.md#L26)<br>[`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362)<br>[`tests/student-portal/contracts/contracts-v1.test.ts:331-367`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/contracts/contracts-v1.test.ts#L331-L367) |

**Evidência**

`````ts
tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:1
// Synthetic historical fixture only. Production has no manual birth writer.
legacy-birth-fixture-v1.ts:230  async batch(actorId: string, input: unknown) {

tests/student-portal/birth-year/birth-year-service-v1.test.ts:5
import { BirthYearServiceV1 } from '../birth-year/legacy-birth-fixture-v1';

tests/student-portal/load/birth-budget-v1.test.ts:77
const service = () => new BirthYearServiceV1(sql, cryptoPort, 1, budget);

server/student-portal/admin/api-v1.ts:360-362
case 'birth-write':
case 'birth-batch':
  return this.failure(context.requestId, 'invalid-request');
`````

**Problema**

tests/student-portal/birth-year/birth-year-service-v1.test.ts (412 linhas, 9 casos) e tests/student-portal/load/birth-budget-v1.test.ts (182 linhas, 100 contas sintéticas em PGlite) exercitam só a classe BirthYearServiceV1 de tests/student-portal/birth-year/legacy-birth-fixture-v1.ts. A linha 1 desse arquivo diz: '// Synthetic historical fixture only. Production has no manual birth writer.'. Em produção, as operações equivalentes são recusadas: server/student-portal/admin/api-v1.ts:360-362 tem `case 'birth-write': case 'birth-batch': return this.failure(context.requestId, 'invalid-request');`, e docs/gradebook/CONTRACT_VERSION_MAP.md:5 registra os dois comandos como tombstones 'sem escritor produtivo'. Assim, CAS, idempotência, retomada de lote e orçamento de derivações ('birth-budget-unavailable', parâmetro batchDerivations) são verificados em código que só existe na suíte. O método batch() (legacy-birth-fixture-v1.ts:230-387), o parâmetro `batchDerivations` (105, 110) e o callback `takeKdf` de apply() (396, 410) só existem para esses dois arquivos: o grep de `.batch(` em tests/ só encontra birth-budget-v1.test.ts:102,113,139,148,166 e birth-year-service-v1.test.ts:363-405. tests/student-portal/load/MEASUREMENTS_V1.md:26 ainda cita birth-budget-v1.test.ts como evidência de teto de chamadas e SQL. Os métodos write() e readClass() continuam necessários como semente de PIN em outros testes. Não há risco para a produção; o custo é o tempo de dois bancos PGlite em todo `npm test` e uma cobertura que dá a impressão de proteger algo que não existe.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/student-portal/birth-year/birth-year-service-v1.test.ts e tests/student-portal/load/birth-budget-v1.test.ts. Nenhum outro arquivo os importa; o único outro texto que cita birth-budget-v1.test.ts é MEASUREMENTS_V1.md:26.
2) Em tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:
   - remover o método `batch()` (230-387) e o tipo `BatchReceipt` (23);
   - enxugar o construtor.
     ANTES (101-111): `constructor(private readonly sql: StudentPortalPostgresSqlV1, private readonly cryptoPort: CryptoPortV1, private readonly pepperVersion: number, private readonly batchDerivations = 1) { z.number().int().positive().safe().parse(pepperVersion); /* comentário */ z.number().int().min(1).max(4).parse(batchDerivations); }`
     DEPOIS: `constructor(private readonly sql: StudentPortalPostgresSqlV1, private readonly cryptoPort: CryptoPortV1, private readonly pepperVersion: number) { z.number().int().positive().safe().parse(pepperVersion); }`;
   - em `apply()` (389-410), remover o parâmetro `takeKdf?: () => void` e a linha `if (year !== null) takeKdf?.();`;
   - verificar com tsc se `ItemResult`, `ItemState`, `scopeVersion` e `currentClass` continuam usados por write()/readClass(): currentClass e scopeVersion são usados em 122/175/207, então ficam.
3) Manter write() e readClass(), usados como semente em tests/student-portal/auth/auth-service-v1.test.ts:94, smoke/legacy-seed-fixture-v1.ts:20, admin/birth-fast-ack-v1.postgres.ts:88/150/195-196 e runtime/migrations.postgres.ts:1542/1572/1716. Já foi confirmado que nenhum desses passa o 4º argumento.
4) Apagar o parágrafo de tests/student-portal/load/MEASUREMENTS_V1.md:26.
5) Observação relacionada, para decidir depois: runtime/migrations.postgres.ts:1549 ('serializes competing account/field CAS on two synthetic owner fixture connections') também testa a CAS da fixture e não da produção.
6) Não tocar no contrato agora. Os tombstones birth-write/birth-batch (shared/student-portal-contracts/admin-v1.ts:107-123) seguem docs/student-identity/RECONCILIATION_V1.md:80. A retirada exige issue [BN][CONTRATO] própria.
7) Validar: `npx tsc -b tsconfig.server.json`, `npx vitest run tests/student-portal/auth tests/student-portal/load` e, no PostgreSQL descartável, `npm run test:student-portal-postgres` (birth-fast-ack e migrations usam a fixture).

**Ganho**

Remove cerca de 596 linhas de teste e 160 de fixture, mais dois bancos PGlite (um com 100 contas) por execução de `npm test`. A suíte deixa de apresentar como coberto um fluxo que a produção recusa, e cai a evidência de orçamento enganosa do MEASUREMENTS_V1.md.

**Risco / cuidados da correção**

Baixo. Write e readClass continuam disponíveis para os testes que só semeiam PIN. O contrato tombstone não é tocado.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. BirthYearServiceV1 está em tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:100, e a linha 1 diz 'Production has no manual birth writer'. Em produção, birth-write e birth-batch caem em `return this.failure(context.requestId, 'invalid-request')` (server/student-portal/admin/api-v1.ts:360-362), e CONTRACT_VERSION_MAP.md:5 confirma 'sem escritor produtivo'. O grep mostra que `.batch(` só é chamado por birth-budget-v1.test.ts e birth-year-service-v1.test.ts, e nenhum chamador passa o 4º argumento: birth-fast-ack:88/150/195-196, migrations.postgres:1542/1572/1716, auth-service:94, legacy-seed:20 e o próprio teste:78 usam três. Há dois ajustes. (1) A severidade cai para baixa: é teste de código que não roda em produção, sem risco para a produção, só desperdício e cobertura enganosa. (2) A contagem de linhas estava errada (412 e 182, não 413 e 183), e os helpers que ficam sem uso ao remover batch() não estavam listados.

</details>

---

### TST-071 · BAIXA · codecs-v1.test.ts testa só bibliotecas de terceiros, já cobertas via código do produto

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/frontend-foundation/codecs-v1.test.ts:1-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/codecs-v1.test.ts#L1-L34) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/qr-print/qr-artifacts-v1.test.ts:34-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/qr-print/qr-artifacts-v1.test.ts#L34-L79)<br>[`tests/student-portal/qr-reader/qr-reader-v1.test.ts:68-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/qr-reader/qr-reader-v1.test.ts#L68-L77) |

**Evidência**

`````ts
codecs-v1.test.ts:7-9
it('round-trips a synthetic Portal QR with the installed generator and local image decoder', () => {
  const value = `https://aluno.escolaieda.com/access#v1.${'a'.repeat(43)}.1.${'b'.repeat(43)}`;
  const code = QRCode.create(value, { errorCorrectionLevel: 'M' });
codecs-v1.test.ts:28-30
it('creates a local PDF using the installed library without a network renderer', async () => {
  const pdf = await PDFDocument.create();
  pdf.addPage([595.28, 841.89]).drawText('SYNTHETIC CODEC PROOF');
`````

**Problema**

O arquivo não importa nenhum módulo do repositório: só chama `qrcode`, `jsqr` e `pdf-lib`. É uma prova de que as bibliotecas instaladas funcionam, feita na fase de fundação. Hoje a mesma garantia já sai de testes do produto: qr-artifacts-v1.test.ts:58-79 gera bitmap com qrMatrixV1 e decodifica com jsQR; qr-reader-v1.test.ts:68-77 decodifica com decodeQrPixelsV1 num quadro maior; qr-artifacts-v1.test.ts:34-57 gera PDFs reais com renderQrPdfV1 e os relê com PDFDocument.load. O arquivo é redundante e apenas custa tempo em todo `npm test`.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/student-portal/frontend-foundation/codecs-v1.test.ts. Nenhum outro arquivo o importa (grep `codecs-v1` em tests/).
2) Nenhuma alteração em configs: o vitest.config.ts raiz inclui por padrão `tests/**/*.test.{ts,tsx}`.
3) Validar com `npx vitest run tests/student-portal/qr-print tests/student-portal/qr-reader`, que continua exercitando qrcode, jsQR e pdf-lib através de qrMatrixV1, decodeQrPixelsV1 e renderQrPdfV1.

**Ganho**

Remove 34 linhas e um arquivo de teste sem valor de produto; a suíte padrão fica mais curta e o foco fica nos testes que protegem código do repositório.

**Risco / cuidados da correção**

Muito baixo: a cobertura equivalente está nos testes citados.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. codecs-v1.test.ts importa só qrcode, jsqr e pdf-lib, sem nenhum módulo do repositório. A mesma garantia vem de testes do produto: qr-artifacts-v1.test.ts:58-79 (qrMatrixV1 com jsQR), :34-57 (renderQrPdfV1 relido com PDFDocument.load) e qr-reader-v1.test.ts:68-77 (decodeQrPixelsV1). Nenhum arquivo referencia codecs-v1; os acertos do grep são outro arquivo, workbook-reader-real-codecs-v1, citado em docs de import. O vitest.config.ts raiz inclui `tests/**/*.test.{ts,tsx}`, então a remoção não exige mudança de configuração.

</details>

---

### TST-072 · BAIXA · Suítes compostas com PostgreSQL repetem provas de assets/fronteiras e de sessão ausente

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/frontend-integration/composition.postgres.ts:337-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/composition.postgres.ts#L337-L360) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/e2e/quality.postgres.ts:63-120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/e2e/quality.postgres.ts#L63-L120)<br>[`tests/student-portal/e2e/quality.postgres.ts:159-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/e2e/quality.postgres.ts#L159-L180)<br>[`tests/student-portal/frontend-integration/composition.postgres.ts:65-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/composition.postgres.ts#L65-L77)<br>[`tests/student-portal/frontend-integration/composition.postgres.ts:100-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/composition.postgres.ts#L100-L167)<br>[`tests/student-portal/frontend-foundation/composition.postgres.ts:1-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/composition.postgres.ts#L1-L19)<br>[`tests/student-portal/frontend-foundation/vitest.postgres.config.ts:1-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/vitest.postgres.config.ts#L1-L11)<br>[`package.json:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L25) |

**Evidência**

`````ts
frontend-integration/composition.postgres.ts:337-350
it('serves actual compiled HTML/assets and separates public documents from self/admin boundaries', async () => {
  for (const path of ['/', '/access']) { ... 'camera=(self)' ... 'no-store' }
  { surface: 'student', path: '/api/student-portal/admin/query' }, '/not-found', '/assets/not-found.js' → 404

frontend-foundation/assets.workerd.ts:12-60 (mesmo edge/assets, sem banco): '/' e '/access' 200 text/html no-store; camera=(self); 404 para '/unknown', '/api/student-portal/admin/query', '/assets/absent.js'; 403 para origin estrangeira.

e2e/quality.postgres.ts:168-180  for (const extra of [{ anonymous: true, ... }, { role: 'PROFESSOR' }, { origin: 'https://foreign.invalid' }]) ... expect([401, 403])
frame composition.postgres.ts:65-77  for (const extra of [{ anonymous: true }, { role: 'PROFESSOR' }, { origin: 'https://foreign.invalid' }]) ... expect([401, 403])

frontend-foundation/composition.postgres.ts:11  it('passes a synthetic absent session through Pages and the restricted PostgreSQL composition'
`````

**Problema**

Os testes mais caros do gate de deploy (wrangler --dry-run, Miniflare e PostgreSQL nativo, no job com timeout de 10 min em deploy-student-portal.yml:58) repetem provas já feitas. (a) O teste 'serves actual compiled HTML/assets and separates public documents from self/admin boundaries' (frontend-integration/composition.postgres.ts:337-360) verifica '/' e '/access' com 200, text/html, camera=(self) e no-store, e 404 para '/api/student-portal/admin/query', '/not-found' e '/assets/not-found.js'. É o mesmo bundle `node_modules/.cache/student-portal-edge/_worker.js` com os mesmos assets que frontend-foundation/assets.workerd.ts:12-60 já verifica no `verify` sem banco, com o mesmo binding PORTAL_SELF ligado ao portal (frontend-foundation/harness-v1.ts:40-43). A única asserção sem par direto é o 403 em `/api/student/session` com origin estrangeira. (b) tests/student-portal/frontend-foundation/composition.postgres.ts (com sua vitest.postgres.config.ts e um passo em package.json:25) só prova que `/api/student/me` com cookie inexistente devolve 401 pelo caminho edge→portal→PostgreSQL restrito. A integração já percorre esse caminho com sessões reais e recusas por PostgreSQL (frontend-integration/composition.postgres.ts:178-183 devolve 401 para accountId estrangeiro). (c) Os fluxos de ativação em e2e/quality.postgres.ts:63-120 e frontend-integration/composition.postgres.ts:100-167 têm a mesma sequência (birth-years → seedExistingBirthFixtureV1 → settings → settings-set → qr-issue → challenge → activate), com variações nas configurações. Observação: e2e/quality.postgres.ts:159-180 NÃO é duplicado. Ele testa o endpoint de comando com escrita forjada e cookie de aluno, enquanto composition.postgres.ts:65-77 testa só o de consulta.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar frontend-integration/composition.postgres.ts:337-360 e levar a única asserção sem par para tests/student-portal/frontend-foundation/assets.workerd.ts, no teste 'keeps document policy scoped...' (38-60): `expect((await harness.fetch(`${origin}/api/student/session`, { headers: { origin: 'https://invalid.example' } })).status).toBe(403);`.
2) Apagar tests/student-portal/frontend-foundation/composition.postgres.ts e tests/student-portal/frontend-foundation/vitest.postgres.config.ts. Em package.json:25, remover o trecho ` && vitest run --config tests/student-portal/frontend-foundation/vitest.postgres.config.ts`. Depois disso, o parâmetro `databaseUrl` de createPortalFrontendHarnessV1 (frontend-foundation/harness-v1.ts:20-21 e o spread `hyperdrives` em ~51) fica sem chamador e pode sair. `localPortalDatabaseV1` continua usado por frontend-integration/harness-v1.ts:21, composition.postgres.ts:13, e2e/quality.postgres.ts:12 e assets.workerd.ts:69-70.
3) NÃO remover e2e/quality.postgres.ts:159-180 (recusa de comando forjado no ADM).
4) Opcional: em tests/student-portal/frontend-integration/fixture-v1.ts, criar `activateSyntheticAccountV1(deps, accountId, settingsValue, keepConnected)` com a sequência comum e usá-la em quality.postgres.ts:63-120 e composition.postgres.ts:100-167, passando as configurações específicas de cada arquivo (composition usa showPartials/allowedPeriods ['T1']/disclosure e keepConnected:true; quality usa allowedPeriods [] e keepConnected:false).
5) Validar: `npm run test:student-portal-runtime` (assets.workerd) e, no banco descartável, `npm run test:student-portal-postgres`.

**Ganho**

Menos um boot de Miniflare com PostgreSQL, uma config vitest e um passo do gate de deploy (que tem timeout de 10 min no workflow), e cerca de 80 linhas de teste duplicadas; o fluxo de ativação passa a ter uma única implementação.

**Risco / cuidados da correção**

Baixo; as provas removidas seguem cobertas pelos testes citados.

<details><summary>Notas da verificação</summary>

Verificador: (a) Procede. frontend-integration/composition.postgres.ts:337-360 repete com o mesmo bundle edge e os mesmos assets o que frontend-foundation/assets.workerd.ts:12-60 verifica sem banco, e o harness foundation também liga PORTAL_SELF ao portal. (c) Procede: o 401 por sessão ausente pelo caminho edge→portal→PostgreSQL já é percorrido pela integração (composition.postgres.ts:178-183). (b) Está errado: e2e/quality.postgres.ts:159-180 testa `/api/student-portal/admin/command` com um comando de escrita forjado ('block'), inclusive com cookie de aluno numa requisição anônima ao ADM, e confirma que o segundo aluno não foi afetado. composition.postgres.ts:65-77 testa só `/api/student-portal/admin/query`, uma leitura. Não há outra prova composta de recusa do endpoint de comando, então esse bloco deve ficar. A duplicação do fluxo de ativação é parcial: as configurações diferem (showPartials, allowedPeriods, disclosure, keepConnected).

</details>

---

### TST-073 · BAIXA · harness-diagnostics-v1.test.ts testa infraestrutura de teste e duplica o cálculo de percentis

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/load/harness-diagnostics-v1.test.ts:9-432`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-diagnostics-v1.test.ts#L9-L432) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/load/harness-scenarios-v1.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-scenarios-v1.ts#L24)<br>[`tests/student-portal/load/harness-scenarios-v1.ts:75-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-scenarios-v1.ts#L75-L84)<br>[`tests/student-portal/load/harness-scenarios-v1.ts:348-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-scenarios-v1.ts#L348-L363)<br>[`tests/student-portal/load/harness-diagnostics-v1.ts:102-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-diagnostics-v1.ts#L102-L121) |

**Evidência**

`````ts
harness-diagnostics-v1.ts:4  // Test-only, fixed technical vocabulary.
harness-diagnostics-v1.test.ts:34  // Functional regression of reporting only. Scripted responses are not a performance benchmark.
harness-diagnostics-v1.test.ts:222  expect(calls).toHaveLength(99); // 94 measured calls, one CSRF, three invalid QRs, one signed-QR burst rejection.
harness-diagnostics-v1.test.ts:226  expect(inputs.filter((input) => input.operation === 'birth-batch')).toHaveLength(2);

harness-scenarios-v1.ts:348-351
report = [...new Set(samples.map((sample) => sample.kind))].map((kind) => {
  const values = samples.filter((sample) => sample.kind === kind);
  const times = values.map((sample) => sample.ms).sort((a, b) => a - b);
  const percentile = (q: number) => times[Math.ceil(q * times.length) - 1]!;
harness-diagnostics-v1.ts:102-108 (mesma lógica de percentil por kind)
`````

**Problema**

São 528 linhas, rodando em todo `npm test`, que protegem apenas o harness de carga (harness-scenarios-v1.ts e harness-diagnostics-v1.ts), nenhum código de produção. O mock roteirizado de 130 linhas (35-168) reproduz o cenário com contagens exatas (99 chamadas, 94 medidas, 2 birth-batch, 5 challenges, 3 senhas erradas). Qualquer ajuste legítimo do cenário de carga obriga a reescrever esse mock, o que trava a evolução sem proteger comportamento do produto. Ao mesmo tempo, harness-scenarios mantém um segundo array de amostras e calcula percentis, maxQueries, maxRows e maxBytes (24, 75-81, 348-363) com a mesma lógica que HarnessDiagnosticsV1.snapshot já tem (102-121): é duplicação.

**Correção necessária (passo a passo, linha a linha)**

1) harness-scenarios-v1.ts: apagar o array `samples` (24), o push (75-81) e o cálculo de relatório (348-363).
ANTES: report = [...new Set(samples.map((sample) => sample.kind))].map((kind) => { ...percentile... });
DEPOIS: report = diagnostics.snapshot(state).report;
Nas asserções, exigir `expect(result.maxQueries).not.toBeNull()` antes dos limites e, na linha 84, usar `expect(bytes).toBeLessThanOrEqual(256 * 1024)`.
2) harness-diagnostics-v1.test.ts: manter os dois testes unitários de HarnessDiagnosticsV1 (434-527) e, se o responsável quiser preservar a regressão da #1230, um único caso roteirizado que prove que o diagnóstico é emitido no finally quando um orçamento reprova. Remover os demais casos (176-432) e reduzir o mock ao mínimo, sem contagens exatas.
3) Atualizar a menção em MEASUREMENTS_V1.md:63-80.
4) Validar: `npx vitest run tests/student-portal/load` e, no banco descartável, o teste de carga real de runtime/migrations.postgres.ts.

**Ganho**

Cerca de 350 a 400 linhas a menos em `npm test`; o cenário de carga pode evoluir sem reescrever um mock de contagens exatas; o cálculo de percentis fica num só lugar.

**Risco / cuidados da correção**

Baixo: a exportação de diagnóstico continua testada pelos casos unitários e por um caso integrado mínimo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. harness-diagnostics-v1.ts:4 se declara 'Test-only', e harness-diagnostics-v1.test.ts:34 diz 'Functional regression of reporting only'. O mock roteirizado fixa contagens exatas (linhas 222-228: 99 chamadas, 2 birth-batch, 5 challenges, 3 senhas erradas), o que trava a evolução do cenário. O cálculo de percentis e máximos por kind está duplicado entre harness-scenarios-v1.ts:348-363 e HarnessDiagnosticsV1.snapshot (harness-diagnostics-v1.ts:102-121). A versão do diagnóstico é mais correta: distingue header ausente (null) de zero, enquanto o cenário usa `Number(response.headers.get('x-harness-queries'))` (linha 78), que converte ausência em 0 e deixaria passar o orçamento de consultas. A correção proposta já cobre isso com `expect(result.maxQueries).not.toBeNull()`. Severidade baixa é adequada.

</details>

---

### TST-074 · BAIXA · Asserção 'not.toEqual(arrayContaining)' não detecta campos proibidos

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/observability/maintenance-health-v1.test.ts:61-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/observability/maintenance-health-v1.test.ts#L61-L63) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/persistence/live-outbox-v1.test.ts:124-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/live-outbox-v1.test.ts#L124-L130) |

**Evidência**

`````ts
maintenance-health-v1.test.ts:61-63
expect(Object.keys(health)).not.toEqual(
  expect.arrayContaining(['accountId', 'studentId', 'classId', 'payload', 'sql']),
);

live-outbox-v1.test.ts:128-130
expect(columns).not.toEqual(
  expect.arrayContaining(['year', 'confirmation', 'verifier', 'password', 'qr', 'secret']),
);

Prova executada com o expect do vitest: chaves ['status','accountId','sql'] e colunas ['id','qr','secret','password'] → ambas as asserções PASSARAM.
`````

**Problema**

`not.toEqual(expect.arrayContaining(X))` só falha quando todos os itens de X estão presentes. Se a resposta de saúde passasse a expor só `sql` ou `accountId`, ou se a outbox ganhasse uma coluna `qr` ou `password`, o teste continuaria verde. O objetivo declarado, provar que nenhum identificador ou segredo vaza, não é verificado. Confirmei o comportamento rodando o próprio expect do vitest com chaves proibidas presentes, e as duas asserções passaram.

**Correção necessária (passo a passo, linha a linha)**

1) maintenance-health-v1.test.ts:61-63. Trocar por uma lista de permissão exata, que também pega qualquer campo novo não revisado.
ANTES:
  expect(Object.keys(health)).not.toEqual(
    expect.arrayContaining(['accountId', 'studentId', 'classId', 'payload', 'sql']),
  );
DEPOIS:
  expect(Object.keys(health).sort()).toEqual(['backlog','exhausted','expiredAudit','expiredIp','liveBacklog','liveOutboxAvailable','livePending','liveRetrying','oldestLiveDueMs','oldestPublicationDueMs','oldestWaitingQueryMs','publicationDue','status','waitingConnections']);
As chaves vêm de server/student-portal/observability/maintenance-health-v1.ts:92-107.
2) live-outbox-v1.test.ts:128-130.
ANTES: expect(columns).not.toEqual(expect.arrayContaining([...]))
DEPOIS: for (const forbidden of ['year','confirmation','verifier','password','qr','secret']) expect(columns).not.toContain(forbidden);
Se o arquivo for fundido em live-coverage-839 (achado de duplicação), levar a asserção já corrigida.
3) Validar com `npx vitest run tests/student-portal/observability tests/student-portal/persistence`. Para confirmar que agora pega o problema, injetar temporariamente uma chave proibida e ver o teste falhar.

**Ganho**

As duas verificações de não exposição de dados passam a proteger de fato o que dizem proteger.

**Risco / cuidados da correção**

Baixo. A lista de permissão exige atualizar o teste quando um campo legítimo for adicionado à resposta de saúde, e é exatamente essa a revisão desejada.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. `expect(x).not.toEqual(expect.arrayContaining(L))` só falha quando todos os itens de L estão presentes, então a presença de uma única chave proibida passa despercebida. Os trechos estão em maintenance-health-v1.test.ts:61-63 e live-outbox-v1.test.ts:128-130. A lista exata proposta bate com as 14 chaves devolvidas em server/student-portal/observability/maintenance-health-v1.ts:93-107 (status, liveOutboxAvailable, expiredIp, expiredAudit, backlog, exhausted, publicationDue, oldestPublicationDueMs, liveBacklog, livePending, liveRetrying, oldestLiveDueMs, waitingConnections, oldestWaitingQueryMs) e já está na ordem de `.sort()`. Severidade baixa é adequada.

</details>

---

### TST-075 · BAIXA · integration-acl-v1.test.ts repete a montagem de migrations-v1.test.ts e parte da checagem de privilégios

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/persistence/integration-acl-v1.test.ts:8-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/integration-acl-v1.test.ts#L8-L79) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/persistence/migrations-v1.test.ts:15-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/migrations-v1.test.ts#L15-L38)<br>[`tests/student-portal/persistence/migrations-v1.test.ts:217-223`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/migrations-v1.test.ts#L217-L223)<br>[`tests/student-portal/persistence/postgres-persistence-v1.test.ts:29-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/postgres-persistence-v1.test.ts#L29-L52) |

**Evidência**

`````ts
integration-acl-v1.test.ts:47-63
  it('has schema usage and only the two approved function executions', async () => {
      has_function_privilege('gradebook_app','student_portal.inspect_year_reset_guard_v1(smallint)','EXECUTE') AS guard_execute,
      has_function_privilege('gradebook_app','student_portal.record_gradebook_change_v1(uuid,smallint,text,boolean,integer[],timestamptz)','EXECUTE') AS revision_execute`)

migrations-v1.test.ts:217-223
  it('exposes only narrow integration functions to gradebook_app and records an idempotent revision', async () => {
      has_function_privilege('gradebook_app','student_portal.record_gradebook_change_v1(...)','EXECUTE') AS revision_execute,
      has_function_privilege('gradebook_app','student_portal.inspect_year_reset_guard_v1(smallint)','EXECUTE') AS guard_execute`)
`````

**Problema**

A montagem de integration-acl-v1.test.ts:8-40 repete a de migrations-v1.test.ts:15-38 e a de postgres-persistence-v1.test.ts:29-52: schema 0001, roles, application_role_grants.sql, gradebook 0003-0008 e portal 0001-0004. São cerca de 25 linhas copiadas três vezes, e já divergem: migrations-v1 aplica `0009_granular_observations_names_v1.sql` (linha 29) e as outras duas não. Qualquer nova migration da linha de base precisa ser lembrada em três lugares. O primeiro teste de integration-acl (47-63) repete as duas verificações `has_function_privilege` de migrations-v1.test.ts:217-223 (record_gradebook_change_v1 e inspect_year_reset_guard_v1), mas tem três asserções inéditas: schema_usage=true, account_select=false e account_insert=false para gradebook_app. O segundo teste (65-79, guarda do reset sem expor tabelas do Portal) também é inédito. O resultado é um boot extra de PGlite com 11 migrations por `npm test` e uma linha de base duplicada.

**Correção necessária (passo a passo, linha a linha)**

Opção recomendada (menor mudança):
1) Em tests/student-portal/persistence/migrations-v1.test.ts:217-223, ampliar a consulta existente com as asserções inéditas.
   ANTES: `SELECT has_function_privilege('gradebook_app','student_portal.record_gradebook_change_v1(...)','EXECUTE') AS revision_execute, has_function_privilege('gradebook_app','student_portal.inspect_year_reset_guard_v1(smallint)','EXECUTE') AS guard_execute` com `toEqual({ revision_execute: true, guard_execute: true })`
   DEPOIS: incluir `has_schema_privilege('gradebook_app','student_portal','USAGE') AS schema_usage, has_table_privilege('gradebook_app','student_portal.account','SELECT') AS account_select, has_table_privilege('gradebook_app','student_portal.account','INSERT') AS account_insert` e esperar `{ revision_execute: true, guard_execute: true, schema_usage: true, account_select: false, account_insert: false }`.
2) Mover o teste 'returns the reset guard state without exposing Portal tables' (integration-acl-v1.test.ts:65-79) para migrations-v1.test.ts, num `describe` próprio. Como migrations-v1.test.ts:154-183 encerra o vínculo do aluno 1, criar no próprio caso um aluno e uma conta vinculada sintéticos (ex.: aluno 9001 e conta com UUID fixo novo) e esperar `linked_count` coerente com o estado do arquivo naquele ponto, ou posicionar o caso antes do teste de encerramento.
3) Apagar tests/student-portal/persistence/integration-acl-v1.test.ts. Nenhum arquivo o importa.
4) Opcional: extrair `applyGradebookBaseline`/`applyPortalMigrations` de migrations-v1.test.ts:15-38 para tests/student-portal/year-reset/schema-fixture.ts (que já exporta installResetSchemaFixtureV1) e usá-las em postgres-persistence-v1.test.ts:29-52, decidindo explicitamente se a 0009 entra também ali.
5) Validar com `npx vitest run tests/student-portal/persistence`.

**Ganho**

Um único ponto para a linha de base de migrations dos testes PGlite; um teste e possivelmente um boot de PGlite a menos; acabam as divergências silenciosas de sequência entre arquivos.

**Risco / cuidados da correção**

Baixo; atenção à dependência de ordem do migrations-v1 ao mover o caso.

<details><summary>Notas da verificação</summary>

Verificador: A montagem repetida é real: integration-acl-v1.test.ts:8-40 e postgres-persistence-v1.test.ts:29-52 replicam migrations-v1.test.ts:15-38, e os dois primeiros não aplicam a 0009_granular_observations_names_v1.sql, que migrations-v1 aplica (linha 29). O erro está no passo 1 da correção: o primeiro teste de integration-acl (47-63) não é só cópia. Ele também verifica `has_schema_privilege('gradebook_app','student_portal','USAGE')` e `has_table_privilege('gradebook_app','student_portal.account','INSERT')` = false, e migrations-v1.test.ts:217-223 não verifica nenhum dos dois. Apagar o teste inteiro perderia cobertura de ACL.

</details>

---

### TST-076 · BAIXA · live-outbox-v1.test.ts duplica live-coverage-839.test.ts (mesmo banco e mesmos roteamentos)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/persistence/live-outbox-v1.test.ts:1-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/live-outbox-v1.test.ts#L1-L131) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/persistence/live-coverage-839.test.ts:9-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/live-coverage-839.test.ts#L9-L15)<br>[`tests/student-portal/persistence/live-coverage-839.test.ts:28-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/live-coverage-839.test.ts#L28-L114) |

**Evidência**

`````ts
live-outbox-v1.test.ts:10-16 e live-coverage-839.test.ts:9-15 (idênticos):
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await pg.exec('CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;');
  await installResetSchemaFixtureV1(pg);
  await pg.exec(readFileSync('migrations/student-portal/0011_live_event_outbox_v1.sql', 'utf8'));

live-outbox-v1.test.ts:22-24 'marks' → admin/student  ≙ live-coverage-839.test.ts:19 ['marks', true, ['admin','student']]
live-outbox-v1.test.ts:84 'birth-changed' ≙ live-coverage-839.test.ts:58 portalKinds 'birth-changed'
live-outbox-v1.test.ts:113-123 login noise ≙ live-coverage-839.test.ts:93-114
`````

**Problema**

Os dois arquivos montam o mesmo PGlite (schema + roles + fixture + 0011) e verificam o mesmo roteamento da outbox. O roteamento de 'marks' para admin/student, de 'birth-changed' para as duas audiências e o descarte de login aparecem nos dois; o live-coverage-839 cobre isso de forma mais completa (8 causas, 15 tipos, deduplicação de replay). Só três coisas são inéditas em live-outbox-v1: o rollback do evento de revisão (51-67), a propagação de account_id em escopo de conta (70-112) e a checagem de colunas proibidas (124-130), esta última fraca. Resultado: um boot extra de PGlite com migrations em cada `npm test` e dois lugares para atualizar quando o roteamento mudar.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/student-portal/persistence/live-coverage-839.test.ts, acrescentar dois casos copiados de live-outbox-v1.test.ts: (a) `it('rolls back the outbox with its source revision event', ...)`, com o corpo de 51-67 (inclui a constante REVISION da linha 8); (b) `it('copies the account of an account-scoped portal event', ...)`, com o INSERT da conta e do audit_event (71-86) e a asserção de 87-112. Incluir também a checagem de colunas, já corrigida para `for (...) expect(columns).not.toContain(forbidden)`.
2) Apagar tests/student-portal/persistence/live-outbox-v1.test.ts. Nenhum outro arquivo o importa.
3) Validar com `npx vitest run tests/student-portal/persistence`.

**Ganho**

Remove um arquivo de 131 linhas e um boot de PGlite com 3 migrations por execução; o roteamento da outbox passa a ter um único arquivo de referência.

**Risco / cuidados da correção**

Baixo: os casos inéditos são migrados, não perdidos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O beforeAll é idêntico nos dois arquivos (live-outbox-v1.test.ts:10-16 e live-coverage-839.test.ts:9-15). O roteamento de 'marks', de 'birth-changed' e o descarte de login estão cobertos de forma mais ampla em live-coverage-839 (8 causas, 15 tipos, replay). São inéditos em live-outbox-v1 o rollback com revision_event (51-67), a cópia de account_id em evento com escopo de conta (70-112) e a checagem de colunas (124-130). Ao migrar o primeiro caso, convém manter também as asserções `account_id: null, class_id: null` dos eventos gradebook, que live-coverage-839 hoje não verifica. Nenhum outro arquivo importa live-outbox-v1.

</details>

---

### TST-077 · BAIXA · Testes que não exercitam código do produto ou repetem validação já coberta

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/photos/portrait-client-v1.test.ts:28-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/photos/portrait-client-v1.test.ts#L28-L61) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/bn-contract/presentation-v1.test.ts:16-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/bn-contract/presentation-v1.test.ts#L16-L20)<br>[`tests/student-portal/bn-contract/presentation-v1.test.ts:37-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/bn-contract/presentation-v1.test.ts#L37-L41) |

**Evidência**

`````ts
portrait-client-v1.test.ts:28-32
it('preserves the synthetic metadata and binary fixture through the same platform stream and decoding primitives', async () => {
  const cancellation = signal();
  cancellation.throwIfAborted();
  for (const response of [json(), image()]) {
    const reader = response.body!.getReader();

presentation-v1.test.ts:16-20
it('keeps every conformance vector representable without computing in the schema', () => {
  for (const { input, expected } of PRESENTATION_CASES_V1) {
    expect(academicPresentationInputSchemaV1.parse(input)).toEqual(input);
    expect(academicMeetsMinimumSchemaV1.parse(expected)).toBe(expected);

tests/gradebook/domain/student-mark-presentation-v1.test.ts:8-9
it.each(PRESENTATION_CASES_V1)('$name', ({ input, expected }) => {
  expect(resolveStudentMarkPresentationV1(input)).toBe(expected);
`````

**Problema**

O primeiro teste de portrait-client-v1.test.ts não chama createPortraitClientV1. Ele reimplementa dentro do teste o laço de leitura de stream (uma cópia de boundedBody, portrait-client-v1.ts:18-58) e só verifica que Response, ReadableStream, TextDecoder e Blob devolvem o fixture. É tautológico: um defeito no cliente real nunca o faria falhar. Em presentation-v1.test.ts, o teste 16-20 só confirma que constantes tipadas passam no schema (`boolean | null`). O laço de valueMilli inválido (37-41) também repete a verificação já feita por tests/gradebook/domain/student-mark-presentation-v1.test.ts:8-22, cujo resolveStudentMarkPresentationV1 passa cada vetor por academicPresentationInputSchemaV1.parse (resolve-student-mark-presentation-v1.ts:14) e testa os mesmos valores inválidos.

**Correção necessária (passo a passo, linha a linha)**

1) portrait-client-v1.test.ts: remover o teste das linhas 28-61. Manter o stub de TextDecoder (22), porque o cliente real o usa em portrait-client-v1.ts:142. Os testes 63-184 já cobrem leitura limitada, tipo de conteúdo, decodificação e cancelamento.
2) presentation-v1.test.ts: remover o teste 16-20 e o laço 37-41.
ANTES (35-47):
  const input = PRESENTATION_CASES_V1[0]!.input;
  for (const valueMilli of ['0', -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {...}
  expect(...{ ...input, minimumApprovalMilli: 0 }...).toBe(false);
  expect(...{ ...input, percentage: 60 }...).toBe(false);
DEPOIS:
  const input = PRESENTATION_CASES_V1[0]!.input;
  expect(academicPresentationInputSchemaV1.safeParse({ ...input, minimumApprovalMilli: 0 }).success).toBe(false);
  expect(academicPresentationInputSchemaV1.safeParse({ ...input, percentage: 60 }).success).toBe(false);
3) Validar: `npx vitest run tests/student-portal/photos tests/student-portal/bn-contract tests/gradebook/domain/student-mark-presentation-v1.test.ts`.

**Ganho**

Remove cerca de 40 linhas de teste sem poder de detecção; deixa claro qual teste protege qual regra (uma regra acadêmica num único núcleo de teste).

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O teste portrait-client-v1.test.ts:28-61 nunca chama createPortraitClientV1: reimplementa a leitura do stream e só verifica primitivas da plataforma. O stub de TextDecoder (22) continua necessário, porque o cliente o usa em src/features/student-portal/photos/portrait-client-v1.ts:142. Em presentation-v1.test.ts, o teste 16-20 e o laço 37-41 repetem o que tests/gradebook/domain/student-mark-presentation-v1.test.ts:8-22 já cobre: resolveStudentMarkPresentationV1 chama `academicPresentationInputSchemaV1.parse(input)` (resolve-student-mark-presentation-v1.ts:13-14) para cada vetor e para os mesmos valores inválidos. As verificações de extensão de política (minimumApprovalMilli: 0, percentage) são as únicas inéditas e ficam no DEPOIS proposto.

</details>

---

### TST-078 · BAIXA · capacity-1095.workerd.ts e review-1097.workerd.ts são o mesmo teste com outro nome de RPC

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/runtime/capacity-1095.workerd.ts:1-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/capacity-1095.workerd.ts#L1-L64) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/runtime/review-1097.workerd.ts:1-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/review-1097.workerd.ts#L1-L64) |

**Evidência**

`````ts
`diff <(sed -n 7,38p capacity-1095.workerd.ts) <(sed -n 7,36p review-1097.workerd.ts)` só difere no script do caller: `env[input.binding].monitoringCapacity(input.context)` x `env[input.binding].monitoringReview(input.context)`. O resto é igual: Miniflare com 'portal' + 'caller', bindings SELF/ADMIN/DEFAULT, autoridade `capability: 'platform.settings.read'`, laço `for (const binding of ['SELF','DEFAULT']) expect(...status).toBe(403)`, `invoke('ADMIN', {})` → 403 e ADMIN válido → 200 com `state: 'unconfigured'`.
`````

**Problema**

Dois arquivos (e duas instâncias completas de workerd por execução de `npm run verify`) para a mesma verificação de fronteira de RPC administrativo; cada novo RPC de monitoramento tende a copiar mais um arquivo.

**Correção necessária (passo a passo, linha a linha)**

1) Criar um único arquivo (ex.: renomear capacity-1095.workerd.ts para admin-monitoring-rpc.workerd.ts) com o script do caller genérico: `Response.json(await env[input.binding][input.method](input.context))`.
2) Transformar o corpo em `it.each([['monitoringCapacity', { version: 1, source: 'postgresql', state: 'unconfigured', metrics: null }], ['monitoringReview', { state: 'unconfigured', coverage: 'partial', hours: [], operations: [] }]])` reutilizando um só `beforeAll` com Miniflare.
3) Apagar review-1097.workerd.ts.
Validar: `npm run build:student-portal:bundle && npx vitest run --config tests/student-portal/runtime/vitest.runtime.config.ts`.

**Ganho**

-60 linhas e uma instância de workerd a menos por execução do gate de runtime.

**Risco / cuidados da correção**

Muito baixo.

---

### TST-079 · BAIXA · Teste de 600 sockets tem asserção de tempo redundante e promete verificar leituras de banco que não verifica

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/runtime/live-updates.workerd.ts:187-226`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-updates.workerd.ts#L187-L226) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/runtime/live-ordering-839.workerd.ts:177-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-ordering-839.workerd.ts#L177-L202) |

**Evidência**

`````ts
live-updates.workerd.ts:187 `it('fans one grouped notice out to approximately 600 connected students without extra database reads', ...`
:203 `const received = sockets.map((socket) => nextMessage(socket, 5_000));`
:204 `const started = performance.now();`
:224 `expect(performance.now() - started).toBeLessThan(5_000);`
A configuração do worker (linhas 24-38) não tem PORTAL_DB/Hyperdrive e nenhuma asserção conta consultas.
`````

**Problema**

(a) A asserção de tempo é redundante: cada mensagem já rejeita após 5 s contados praticamente do mesmo instante (linha 203), então :224 só acrescenta fragilidade por relógio real em máquina lenta. (b) O título afirma 'without extra database reads', mas o teste não tem banco nem contador — é uma garantia não verificada. O caso roda em todo `npm run verify` (verify:build → test:student-portal-runtime) com 600 WebSockets e timeout de 30 s.

**Correção necessária (passo a passo, linha a linha)**

1) Remover a linha 224 e a variável `started` (:204); o limite por mensagem (:203) continua garantindo a entrega.
2) Corrigir o título para o que é verificado: 'fans one grouped notice out to approximately 600 connected students'.
3) Opcional: reduzir para ~200 sockets se o objetivo for apenas regressão de fan-out (a prova de capacidade de 600 pode ficar documentada na issue), diminuindo o custo do gate.
Validar com o config de runtime.

**Ganho**

Menos falso-vermelho por tempo de máquina e título fiel ao que é testado.

**Risco / cuidados da correção**

Nenhum para (1)/(2); (3) reduz a carga exercitada, decidir com o responsável.

---

### TST-080 · BAIXA · Bloco 'historical owner fixture birth CAS and PIN invalidation' testa apenas a fixture de teste, não código de produção

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/runtime/migrations.postgres.ts:1521-1641`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L1521-L1641) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts#L1)<br>[`tests/student-portal/birth-year/birth-year-service-v1.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/birth-year-service-v1.test.ts#L5)<br>[`tests/student-portal/load/birth-budget-v1.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/birth-budget-v1.test.ts#L5) |

**Evidência**

`````ts
migrations.postgres.ts:1542-1546 `const birth = new BirthYearServiceV1(admin as unknown as StudentPortalPostgresSqlV1, cryptoPort, 1);` (importado de '../birth-year/legacy-birth-fixture-v1', linha 25). A fixture declara na linha 1: `// Synthetic historical fixture only. Production has no manual birth writer.` O conflito esperado em :1583-1585 ('student-portal-birth-version-conflict') é lançado pela própria fixture (legacy-birth-fixture-v1.ts:421/434), e o 'clear' do PIN/consumo de challenges verificado em :1620-1634 é o SQL da fixture (legacy-birth-fixture-v1.ts:422-438: INSERT … pin_version / UPDATE auth_challenge SET consumed_at).
`````

**Problema**

Os dois testes do bloco verificam que o código de teste faz o que o próprio código de teste escreve (CAS da fixture, mensagem da fixture, UPDATE da fixture). Não protegem comportamento real — em produção não existe escritor manual de nascimento (o comando 'birth-batch' é recusado, ver smoke/composition.postgres.ts:204-222) — e dão falsa sensação de cobertura de 'PIN invalidation'.

**Correção necessária (passo a passo, linha a linha)**

1) Remover o describe inteiro migrations.postgres.ts:1521-1641.
2) Manter o import da linha 25 (BirthYearServiceV1 continua usado como semeador em :1716-1720 e :1766/:1899/:1911, que exercitam AuthServiceV1/QrServiceV1 reais).
3) Verificar dependências de estado: o aluno 900022 só é criado nesse bloco (grep 900022 → linhas 1550-1557); a revogação por turma 900011 em :1963-1973 continua válida sem ele.
4) Avaliar na mesma linha os outros testes que só exercitam a fixture: tests/student-portal/birth-year/birth-year-service-v1.test.ts e tests/student-portal/load/birth-budget-v1.test.ts (fora deste lote).
Validar com `npm run test:student-portal-postgres`.

**Ganho**

-120 linhas e menos tempo no gate PostgreSQL, sem perder cobertura de produção.

**Risco / cuidados da correção**

Baixo: nenhum teste posterior lê dados criados pelo bloco.

---

### TST-081 · BAIXA · anonymous-peer-qr-revisao e logout-and-anonymous-limit-revisao duplicam o helper portalEnv/contador e a mesma asserção de IPv4 mapeado

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/security/anonymous-peer-qr-revisao.test.ts:15-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/anonymous-peer-qr-revisao.test.ts#L15-L149) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/security/logout-and-anonymous-limit-revisao.test.ts:12-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/logout-and-anonymous-limit-revisao.test.ts#L12-L30)<br>[`tests/student-portal/security/logout-and-anonymous-limit-revisao.test.ts:101-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/logout-and-anonymous-limit-revisao.test.ts#L101-L135) |

**Evidência**

`````ts
anonymous-peer-qr-revisao.test.ts:30-45 `function portalEnv(overrides = {}) { return { PORTAL_ENVIRONMENT: 'production', PORTAL_ORIGIN: origin, PORTAL_SERVING_ENABLED: 'true', PORTAL_ADMIN_TENANT_ID: '5000…01', PASSWORD_PEPPER: key, QR_HMAC_KEYS: key, TURNSTILE_SECRET_KEY: 'synthetic', PORTAL_PUBLICATION_MODE: 'scoped-v2', PORTAL_AUTH_GLOBAL: allowAll(), ... } }` — idêntico a logout-and-anonymous-limit-revisao.test.ts:16-30 exceto TURNSTILE_SECRET_KEY.
O contador `counting(max)` (anonymous-peer:19-29) é reescrito inline em logout:103-110.
anonymous-peer:145-149 `expect(subject('::ffff:192.0.2.1')).toBe('ip4:192.0.2.1')` repete logout:131 `expect(subject('::ffff:192.0.2.1')).toBe('ip4:192.0.2.1')`.
`````

**Problema**

Duplicação de fixtures de ambiente e de asserções entre dois arquivos da mesma revisão (A9); mudanças no env mínimo do Portal precisam ser feitas em dois lugares e já divergiram (TURNSTILE_SECRET_KEY).

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/security/portal-env-v1.ts exportando `ORIGIN_V1`, `allowAllV1()`, `countingLimiterV1(max)` e `portalEnvV1(overrides)` (com TURNSTILE_SECRET_KEY: 'synthetic').
2) Em anonymous-peer-qr-revisao.test.ts remover :15-45 e importar do helper; remover o teste :145-149 (coberto por logout:124-135, que já testa IPv4 mapeado, /64 e unknown).
3) Em logout-and-anonymous-limit-revisao.test.ts remover :12-30 e o contador inline :103-110, usando countingLimiterV1(3).
Validar: `npx vitest run tests/student-portal/security`.

**Ganho**

Uma fonte para o env de teste do Portal e menos asserções repetidas.

**Risco / cuidados da correção**

Muito baixo.

---

### TST-082 · BAIXA · security-outbox-1102.test.ts (PGlite) é cópia literal da suíte nativa admin/security-outbox-1102.postgres.ts

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/security/security-outbox-1102.test.ts:1-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/security-outbox-1102.test.ts#L1-L124) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/admin/security-outbox-1102.postgres.ts:91-169`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/security-outbox-1102.postgres.ts#L91-L169) |

**Evidência**

`````ts
`diff <(sed -n 45,123p tests/student-portal/security/security-outbox-1102.test.ts) <(sed -n 91,169p tests/student-portal/admin/security-outbox-1102.postgres.ts)` não retorna diferença: os três testes ('keeps old pending entries non-priority…', 'rolls back notices with their source transaction…', 'classifies relation changes as security…') e o beforeAll (0001 + installResetSchemaFixtureV1 + 0011 + 0017 + `expect(await acl()).toEqual(before)`) são idênticos; só muda o adaptador (PGlite x postgres.js).
`````

**Problema**

O mesmo comportamento de banco (prioridade de eventos de segurança na outbox, rollback e ACL) é mantido em dois arquivos. Toda alteração de 0017/outbox precisa ser replicada nos dois; a versão PGlite não acrescenta nada à nativa, que roda em todo PR no job PostgreSQL (deploy-student-portal.yml:53-85) com roles reais.

**Correção necessária (passo a passo, linha a linha)**

Opção preferida (menor impacto): apagar tests/student-portal/security/security-outbox-1102.test.ts; a autoridade passa a ser tests/student-portal/admin/security-outbox-1102.postgres.ts (vitest.postgres.config de admin, executado por `npm run test:student-portal-postgres` e pelo CI). Nenhum outro arquivo importa o PGlite (grep 'security-outbox-1102' retorna só os dois testes).
Alternativa, se a cobertura local sem PostgreSQL for exigida: extrair os 3 corpos de teste para tests/student-portal/admin/security-outbox-cases-v1.ts como `export function securityOutboxCasesV1(pg: () => Query)` e chamá-los dos dois arquivos, mantendo só o bootstrap específico em cada um.
Validar: `npx vitest run tests/student-portal/security` e o job PostgreSQL do PR.

**Ganho**

-124 linhas duplicadas e uma única fonte de verdade para as regras de prioridade da outbox.

**Risco / cuidados da correção**

Baixo: perde-se apenas a execução duplicada em `npm test`; a suíte nativa continua obrigatória no CI.

---

### TST-083 · BAIXA · smoke/composition.postgres.ts depende do esquema e do estado deixados por migrations.postgres.ts em outra execução do vitest

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/smoke/composition.postgres.ts:62-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/smoke/composition.postgres.ts#L62-L83) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/runtime/migrations.postgres.ts:133-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L133-L135)<br>[`package.json:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L28) |

**Evidência**

`````ts
composition.postgres.ts:64 `// The historical native migration suite intentionally stops before the live outbox.`
:71 `// Schema was replayed by the preceding native suite. New synthetic class avoids all H fixture state.`
:72 `await sql.unsafe(`INSERT INTO gradebook.turma(...) VALUES(970001,...)`  (usa o banco compartilhado portal705_test)
Enquanto migrations.postgres.ts:133-135 recusa qualquer banco não vazio: `if (existing[0]?.present) throw new Error('Disposable database must be fresh; refusing to overwrite it.');`
A ordem só é garantida pela sequência de comandos em package.json ('test:student-portal-postgres': runtime/vitest.postgres.config.ts && smoke/vitest.smoke.config.ts && ...).
`````

**Problema**

Acoplamento entre suítes por estado de banco (critério 5): `vitest run --config tests/student-portal/smoke/vitest.smoke.config.ts` isolado falha (não há esquema), e repetir a cadeia localmente exige recriar o banco porque a primeira suíte se recusa a rodar sobre o estado deixado. Falhas aparecem longe da causa e o resultado depende de quais cenários anteriores rodaram (o próprio teste comenta 'avoids all H fixture state'). monitoring-969.postgres.ts, no mesmo config, já mostra o padrão correto (banco descartável próprio).

**Correção necessária (passo a passo, linha a linha)**

1) Fazer composition.postgres.ts criar o próprio banco descartável como monitoring-969.postgres.ts:81-86 (CREATE DATABASE 'portal715_' + uuid; DROP no afterAll), aplicando a cadeia completa com a mesma fixture proposta para as suítes de conciliação (createReconciliationDatabaseV1 → renomear para createPortalTestDatabaseV1 se reutilizada), e trocar `sql` (linha 25) pela conexão do dono desse banco; `restricted` (:108-110) passa a apontar para `url.pathname` do novo banco.
2) Remover o bloco condicional :66-70 (0011/0017) e os comentários :64 e :71, que deixam de ser verdade; manter :77-83 (ativação scoped-v2) sobre o banco novo, dispensando a restauração em :171-174.
3) Validar rodando o config de smoke isoladamente e depois `npm run test:student-portal-postgres` completo.

**Ganho**

Suíte de smoke executável isoladamente e reprodutível, sem dependência implícita de ordem entre configs.

**Risco / cuidados da correção**

Baixo; o bootstrap da suíte fica alguns segundos mais lento.

---

### TST-084 · BAIXA · Testes de layout comparam regex sobre o texto do CSS; parte já é coberta com o CSS real em navigation-822

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui-quality/layout-819.test.ts:5-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/layout-819.test.ts#L5-L37) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/ui-quality/layout-964.test.ts:7-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/layout-964.test.ts#L7-L18)<br>[`tests/student-portal/ui-quality/navigation-822.test.tsx:80-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/navigation-822.test.tsx#L80-L98) |

**Evidência**

`````ts
layout-819.test.ts:24-27 `expect(tabs).toContain('.pa-admin-page .tabs'); expect(tabs).toContain('.performance-workspace .tabs'); expect(tabs).toMatch(/\.tabs__list-container__scroller\s*>\s*\.tabs__list/u); expect(tabs).toMatch(/>\s*\.tabs__tab\s*\{[^}]*width:\s*auto/s);`
:33-36 `expect(styles).toContain('--drawer-enter-duration: 120ms'); ... toContain('--drawer-enter-duration: 0ms')`
layout-964.test.ts:8-17 regex sobre student-workspace-v1.css (`width:\s*max-content`, `flex:\s*0 0 auto`).
navigation-822.test.tsx:21-22 injeta o mesmo workspace-tabs-v1.css no jsdom e :89-95 afirma via getComputedStyle `width: fit-content` no container e `width: auto` em cada aba, para '.pa-admin-page' e '.performance-workspace'.
`````

**Problema**

Critério 9: os testes quebram com reformatação/refatoração inócua do CSS (ordem de propriedades, quebra de linha, variável) e não provam o layout. O segundo caso de layout-819 duplica o que navigation-822 já verifica com o CSS aplicado de verdade.

**Correção necessária (passo a passo, linha a linha)**

1) Remover layout-819.test.ts:19-30 (coberto por navigation-822.test.tsx:80-98); se 'container-type: inline-size' (admin-page-v1.css) e '@container (min-width: 1280px)' precisarem de proteção, adicioná-los ao padrão de navigation-822 (injetar o CSS e checar getComputedStyle(...).containerType).
2) Para layout-819:5-18 e layout-964:7-18, aplicar a mesma técnica de navigation-822: injetar o CSS do módulo num <style>, renderizar o componente real (ou um DOM mínimo com as classes) e afirmar getComputedStyle (display:grid, min-width:0, max-width:100%, white-space:nowrap, flex-shrink 0).
3) layout-819:31-37 (durações de drawer) pode ser removido ou convertido para ler as custom properties com getComputedStyle(document.documentElement).getPropertyValue('--drawer-enter-duration') após injetar src/styles.css.
Validar: `npx vitest run tests/student-portal/ui-quality`.

**Ganho**

Testes que sobrevivem a refatorações de estilo e não duplicam navigation-822.

**Risco / cuidados da correção**

Baixo; o jsdom resolve seletores/propriedades, não geometria — manter as asserções em propriedades computadas.

---

### TST-085 · BAIXA · Testes de UI de StudentBulkV1 criam e descartam um controller que o componente nunca usa

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/accounts/student-bulk-v1.test.tsx:336-496`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/student-bulk-v1.test.tsx#L336-L496) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-bulk-v1.tsx:279-284`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-v1.tsx#L279-L284) |

**Evidência**

`````tsx
student-bulk-v1.test.tsx:49-61 `function setup(fetch) { const client = createPortalAdminClientV1({ fetch }); ... const controller = createStudentBulkControllerV1(client, ..., unauthorized); return { controller, client, unauthorized, state: () => state }; }`
Nos testes de renderização (:336-361, :362-383, :384-423, :424-456, :457-496) só `s.client` e `s.unauthorized` vão ao componente e o fim de cada um chama `s.controller.dispose()`.
O componente cria o próprio controller: src/features/student-portal-admin/accounts/student-bulk-v1.tsx:279-284 `const controller = useRef<...>(null); ... const current = createStudentBulkControllerV1(client, setState, ...)` — não há prop para injetar outro.
`````

**Problema**

Setup morto dentro dos testes (critério 8): o controller criado é independente do que roda na UI, então `s.controller.dispose()` não limpa nada do componente e sugere ao leitor que a UI usa aquele controller.

**Correção necessária (passo a passo, linha a linha)**

1) Adicionar ao arquivo `function uiSetup(fetch) { return { client: createPortalAdminClientV1({ fetch }), unauthorized: vi.fn() }; }`.
2) Nos cinco testes de renderização trocar `const s = setup(...)` por `const s = uiSetup(...)` e apagar as linhas `s.controller.dispose()` (:360, :382, :422, :455, :495); a limpeza da UI já ocorre no `cleanup()` do afterEach (:44-48).
3) Manter `setup()` apenas para os testes do controller (:62-335).
Validar: `npx vitest run tests/student-portal/ui/accounts/student-bulk-v1.test.tsx`.

**Ganho**

Testes mais claros sobre o que de fato é exercitado.

**Risco / cuidados da correção**

Nenhum.

---

### TST-086 · BAIXA · Mesmo cenário pagehide→pageshow de useStudentSessionV1 testado em três arquivos

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/auth/student-auth-v1.test.ts:282-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-auth-v1.test.ts#L282-L306) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/ui/auth/student-refresh-v1.test.tsx:169-188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-refresh-v1.test.tsx#L169-L188)<br>[`tests/student-portal/ui/auth/student-security-v1.test.ts:606-617`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-security-v1.test.ts#L606-L617)<br>[`tests/student-portal/ui-quality/session-entry.test.tsx:79-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/session-entry.test.tsx#L79-L125) |

**Evidência**

`````ts
student-auth-v1.test.ts:282-306 ('clears the DOM on pagehide and reloads a verified copy after pageshow'): dispara pagehide, espera conteúdo vazio, dispara pageshow e afirma `client.session` e `client.me` chamados 2 vezes.
student-refresh-v1.test.tsx:169-188 ('clears history on pagehide and reloads once on return'): mesmo hook, mesmos eventos, mesmas asserções `toHaveBeenCalledTimes(2)`.
student-security-v1.test.ts:606-617 (dentro de 'starts only for authenticated content…'): de novo pagehide → idle, pageshow → ready, `client.me` e `client.session` 2 vezes.
Além disso session-entry.test.tsx:79-125 cobre o mesmo fluxo no app completo (persisted=false/true).
`````

**Problema**

Triplicação do mesmo comportamento no mesmo hook: qualquer ajuste no ciclo pagehide/pageshow obriga a editar três arquivos e o CI paga renderizações redundantes, sem cobertura adicional.

**Correção necessária (passo a passo, linha a linha)**

1) Manter o caso canônico em student-refresh-v1.test.tsx:169-188 (arquivo dedicado à releitura) e o de integração em session-entry.test.tsx:79-125.
2) Remover student-auth-v1.test.ts:282-306; se `useStudentSessionV1` ficar sem uso no arquivo, remover também o import da linha 10.
3) Em student-security-v1.test.ts:588-618 manter apenas a parte própria do canal (linhas 596-605: URL com purpose=security e accountId) e apagar 606-617; ajustar o título para 'starts the security socket only for authenticated content'.
Validar: `npx vitest run tests/student-portal/ui/auth tests/student-portal/ui-quality/session-entry.test.tsx`.

**Ganho**

Menos duplicação e manutenção mais simples do fluxo de retorno pelo histórico.

**Risco / cuidados da correção**

Muito baixo: o comportamento continua coberto pelos dois testes mantidos.

---

### TST-087 · BAIXA · Espera real de 1,3 s (e 150 ms no afterAll) em student-auth-v1.test.ts

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/auth/student-auth-v1.test.ts:333-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-auth-v1.test.ts#L333-L360) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/ui/auth/student-auth-v1.test.ts:40-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-auth-v1.test.ts#L40-L44) |

**Evidência**

`````ts
student-auth-v1.test.ts:347 `await act(() => new Promise((resolve) => setTimeout(resolve, 1300)));` para esperar o mascaramento controlado por `SECRET_REVEAL_MS_V1 = 1200` (src/features/student-portal/auth/student-auth-v1.tsx:29,92).
:40-44 `// input-otp schedules short timers ... afterAll(async () => { await new Promise((resolve) => setTimeout(resolve, 150)); });`
`````

**Problema**

Sleeps em tempo real (critério 5) deixam o arquivo mais lento e sujeito a corrida em máquina carregada (1300 ms contra um timer de 1200 ms deixa só 100 ms de folga). O afterAll de 150 ms é um contorno temporal para timers pendentes do input-otp.

**Correção necessária (passo a passo, linha a linha)**

1) No teste das linhas 333-360: `vi.useFakeTimers({ shouldAdvanceTime: true });` no início, `const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });` (no lugar de `s.user`) e trocar :347 por `await act(() => vi.advanceTimersByTimeAsync(1200));`; restaurar com `vi.useRealTimers()` no finally/afterEach (o beforeEach já faz spy de Date.now, compatível).
2) Substituir o afterAll :42-44 por esvaziar os timers antes do teardown: no afterEach, após cleanup(), `await act(() => new Promise(queueMicrotask))` não basta para setTimeout; usar fake timers no describe e `vi.runOnlyPendingTimers()` antes de `cleanup()`. Se isso não for viável com input-otp, manter o afterAll mas documentar a issue.
3) Validar com `npx vitest run tests/student-portal/ui/auth/student-auth-v1.test.ts` repetido (`--repeat 5` ou laço) para checar estabilidade.

**Ganho**

~1,4 s a menos por execução e teste determinístico.

**Risco / cuidados da correção**

Baixo; userEvent com fake timers exige a opção advanceTimers para não travar.

---

### TST-088 · BAIXA · continuous-819 testa defaults de collectCursorPagesV1 (orçamento de 20 páginas) que a produção nunca usa

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/continuous-819.test.tsx:70-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/continuous-819.test.tsx#L70-L77) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`src/features/student-portal-admin/shared/continuous-read-v1.tsx:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/continuous-read-v1.tsx#L8)<br>[`src/features/student-portal-admin/shared/continuous-read-v1.tsx:24-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/continuous-read-v1.tsx#L24-L42)<br>[`tests/student-portal/ui/continuous-819.test.tsx:19-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/continuous-819.test.tsx#L19-L93)<br>[`tests/student-portal/ui/continuous-822.test.tsx:235-265`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/continuous-822.test.tsx#L235-L265) |

**Evidência**

`````tsx
continuous-819.test.tsx:70-77:
  it('keeps a continuation on many empty filtered pages ...', async () => {
    const page = vi.fn(async () => ({ items: [], nextCursor: String(++count) }));
    const result = await collectCursorPagesV1(page, signal(), 'id');
    expect(result.nextCursor).toBe('20');
    expect(page).toHaveBeenCalledTimes(20);
src/features/student-portal-admin/shared/continuous-read-v1.tsx:28-42:
  seed: P | null = null,
  desired = INITIAL_ROWS,
  options: CollectionOptions = {},
  ...
  const seen = options.cursors ?? new Set<string | undefined>();
  const maxPages = options.maxPages ?? Math.max(20, Math.ceil(desired / 100) + 10);
  if (!Number.isSafeInteger(maxPages) || maxPages < 1) throw ...
O único chamador de produção (continuous-read-v1.tsx:95) sempre passa seed, desired e { maxPages, cursors }, com maxPages ≥ 1 calculado na linha 91. A análise estática lista collectCursorPagesV1 como export usado só por testes.
`````

**Problema**

Os parâmetros padrão (seed, desired, options), os fallbacks `options.cursors ?? new Set()` e `options.maxPages ?? Math.max(20, …)` e a validação da linha 41 só são alcançados pelos testes de continuous-819. O teste das linhas 70-77 prende um comportamento de 20 páginas por chamada que a produção não tem: o hook usa orçamento de uma página, e continuous-822.test.tsx:235-265 já testa esse caminho real. Os testes 1, 2, 3 e 5 do arquivo também dependem desses defaults, então divergem do caminho real.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal-admin/shared/continuous-read-v1.tsx:
   - Linha 8. ANTES: `type CollectionOptions = { maxPages?: number; cursors?: Set<string | undefined> };` DEPOIS: `type CollectionOptions = { maxPages: number; cursors: Set<string | undefined> };`
   - Linhas 28-30. ANTES: `seed: P | null = null, desired = INITIAL_ROWS, options: CollectionOptions = {},` DEPOIS: `seed: P | null, desired: number, { maxPages, cursors: seen }: CollectionOptions,`
   - Apagar as linhas 39-42 (fallbacks e validação). O hook já garante maxPages ≥ 1 na linha 91.
2) tests/student-portal/ui/continuous-819.test.tsx:
   - Apagar o teste 70-77, já coberto por continuous-822.test.tsx:235-265 ('yields after an empty filtered page').
   - Nos testes 19-30, 31-48, 49-69 e 78-93, passar os parâmetros explicitamente, por exemplo `collectCursorPagesV1(page, signal(), 'id', null, 100, { maxPages: 1, cursors })`. No teste 31-48, usar o mesmo `cursors` na segunda chamada com seed `first`. Nos testes de deduplicação e de laço, usar `maxPages: 2`.
   - Se quiser, juntar o que sobrar de continuous-819 e continuous-822 em um só arquivo, continuous-read-v1.test.tsx, porque os dois testam o mesmo módulo.
Validação: `npx vitest run tests/student-portal/ui/continuous-819.test.tsx tests/student-portal/ui/continuous-822.test.tsx` e os testes que montam listas contínuas (accounts, sessions, audit, credentials).

**Ganho**

Remove cerca de 5 linhas de defaults e validação inalcançáveis e um teste que prende um comportamento inexistente. Os testes passam a usar o mesmo orçamento de páginas da produção.

**Risco / cuidados da correção**

Baixo: só existe um chamador de produção, que já passa todos os argumentos.

---

### TST-089 · BAIXA · Teste do QR promete 'cannot export after expiry' mas não tem nenhuma asserção sobre o download

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/credentials/qr-operation-v1.test.ts:198-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/qr-operation-v1.test.ts#L198-L215) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`src/features/student-portal-admin/credentials/qr-operation-v1.ts:331-338`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L331-L338) |

**Evidência**

`````ts
qr-operation-v1.test.ts:198-205:
  it('clears artifacts after five minutes and cannot export after expiry or readonly refusal', async () => {
    vi.useFakeTimers();
    const { op, states, mock } = setup();
    await op.submit(command(), 'pdf');
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(states.at(-1)).toEqual({ state: 'expired' });
    op.download();
    op.clear();
Em produção, qr-operation-v1.ts:331-338:
  download(filename?: string) {
    if (!artifact || state.state !== 'ready') return;
    try { downloads.download(artifact, filename); emit({ ...state, downloadFailed: false }); }
    catch { emit({ ...state, downloadFailed: true }); }
`````

**Problema**

Depois de `op.download()` o teste não confere nada: nem `states`, nem chamadas de URL/anchor. Se a guarda `!artifact || state.state !== 'ready'` for removida, a exportação após a expiração tenta baixar. No ambiente node do arquivo, `document` não existe, o erro cai no catch e vira um `downloadFailed` emitido. Mesmo assim o teste continua verde, então a parte "cannot export after expiry" não está protegida.

**Correção necessária (passo a passo, linha a linha)**

Em tests/student-portal/ui/credentials/qr-operation-v1.test.ts:202-205:
ANTES:
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(states.at(-1)).toEqual({ state: 'expired' });
  op.download();
  op.clear();
DEPOIS:
  // Controle positivo: antes de expirar, download() emite um estado (no node, downloadFailed: true).
  op.download();
  expect(states.at(-1)).toMatchObject({ state: 'ready', downloadFailed: true });
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(states.at(-1)).toEqual({ state: 'expired' });
  const published = states.length;
  op.download();
  expect(states).toHaveLength(published);
  expect(op.imageUrl()).toBeNull();
  op.clear();
Validação: rodar `npx vitest run tests/student-portal/ui/credentials/qr-operation-v1.test.ts` e confirmar que o teste falha ao comentar temporariamente a guarda em qr-operation-v1.ts:332.

**Ganho**

O teste passa a proteger de fato a regra de não exportar artefato expirado, com um controle positivo que mostra que a ausência de emissão tem significado.

**Risco / cuidados da correção**

Nenhum: só acrescenta asserções no teste.

---

### TST-090 · BAIXA · Testes das composições do servidor (frequência, horário, ocorrências) repetem ~60 linhas de vi.mock, estão em tests/…/ui e não verificam o snapshot somente-leitura

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:7-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L7-L70) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/incidents/portal-incidents-v1.test.ts:6-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/incidents/portal-incidents-v1.test.ts#L6-L68)<br>[`tests/student-portal/ui/schedule/portal-schedule-v1.test.ts:8-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/schedule/portal-schedule-v1.test.ts#L8-L64)<br>[`server/student-portal/composition/frequency-v2.ts:119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L119)<br>[`server/student-portal/composition/schedule-v1.ts:109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L109)<br>[`server/student-portal/composition/incidents-v1.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/incidents-v1.ts#L99) |

**Evidência**

`````ts
portal-expiry-v2.test.ts:16-64, portal-schedule-v1.test.ts:15-61 e portal-incidents-v1.test.ts:16-62 têm os mesmos cinco vi.mock: config-v1 `portalKeysV1: () => ({ cryptoPort: {} })`, database-v1 `portalDatabaseV1: async (_env, _operation, run) => run({})`, handler-v1 `sessionCookieTokenV1: () => 'a'.repeat(43)`, operation-burst-v1 e SessionServiceV1, além do mesmo `env` com PORTAL_ORIGIN 'https://aluno.escolaieda.com'.
Só o mock de incidents registra o argumento snapshot (portal-incidents-v1.test.ts:41-43: `constructor(_sql, _crypto, _ip, snapshot: boolean) { mocks.snapshots.push(snapshot); }`). Frequência e horário também passam snapshot=true em produção (frequency-v2.ts:119 e schedule-v1.ts:109: `new SessionServiceV1(sql, keys.cryptoPort, undefined, true, …)`), mas os testes deles não verificam isso.
`````

**Problema**

A mesma infraestrutura de mocks está copiada em três arquivos e as cópias já divergem: só incidents testa que a leitura roda em transação somente-leitura. Uma mudança na assinatura de SessionServiceV1 ou de portalDatabaseV1 exige três edições. Os arquivos testam server/student-portal/composition/*, mas ficam em tests/student-portal/ui/{frequency,schedule,incidents}, o que confunde quem procura os testes da composição.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/composition/portal-composition-mocks-v1.ts exportando um singleton:
   export const compositionMocksV1 = { unsafe: vi.fn<…>(), policy: {} as Record<string, boolean>, snapshots: [] as boolean[], expiresAt: '2026-10-29T13:00:00.000Z' };
   export const COMPOSITION_ENV_V1 = { PORTAL_ENVIRONMENT: 'production', PORTAL_ORIGIN: 'https://aluno.escolaieda.com', PORTAL_ADMIN_TENANT_ID: '11111111-1111-4111-8111-111111111111', PORTAL_SERVING_ENABLED: 'true' } satisfies PortalCompositionEnvV1;
   export const sessionServiceModuleV1 = { SessionServiceV1: class { constructor(_s: unknown, _c: unknown, _i: unknown, snapshot: boolean) { compositionMocksV1.snapshots.push(snapshot); } async withAuthorized(...) { … } } };
   Fazer o mesmo para os mocks de config, database, handler e operation-burst.
2) Em cada teste, trocar as linhas de mock por fábricas assíncronas. O vi.mock é içado, então a fábrica precisa fazer o import dinâmico:
   vi.mock('../../../../server/student-portal/auth/session-service-v1', async () => (await import('../../composition/portal-composition-mocks-v1')).sessionServiceModuleV1);
3) Mover os três arquivos para tests/student-portal/composition/, ajustando os caminhos relativos.
4) Acrescentar `expect(compositionMocksV1.snapshots).toEqual([true])` nos testes de leitura de frequência e horário.
Validação: `npx vitest run tests/student-portal/composition`.

**Ganho**

Remove cerca de 110 linhas duplicadas, cria uma fonte única para os mocks da sessão do Portal e acrescenta cobertura do snapshot somente-leitura em duas rotas.

**Risco / cuidados da correção**

Baixo: só muda organização de teste. O cuidado é manter os vi.mock no topo de cada arquivo, com import dinâmico dentro da fábrica.

---

### TST-091 · BAIXA · Estado global vaza entre testes e cria dependência de ordem (showSchedule, relógio do Portal, Date.now)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:74-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L74-L77) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:423`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L423)<br>[`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:482`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L482)<br>[`tests/student-portal/ui/notices/portal-notices-v1.test.tsx:105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/notices/portal-notices-v1.test.tsx#L105)<br>[`tests/student-portal/ui/redesign/incidents-page-v3-blocked.test.tsx:80-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/incidents-page-v3-blocked.test.tsx#L80-L86)<br>[`src/features/student-portal/shell/portal-notices-v1.tsx:23-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L23-L43) |

**Evidência**

`````ts
portal-expiry-v2.test.ts:74-77:
  beforeEach(() => {
    mocks.unsafe.mockReset();
    mocks.showFrequency = true;
  });
`mocks.showSchedule` vira true nas linhas 423 e 482 e nunca é reiniciado. O teste 331-397 ('answers the whole year so far…') simula só 3 consultas. Se showSchedule estiver true, frequency-v2.ts:162-167 executa `found[0]?.schedule` com `found` undefined e falha.
portal-notices-v1.test.tsx:105: `// Last on purpose: it teaches the module the server clock for the rest of the file.` O módulo guarda `let clockOffsetMsV1` (src/features/student-portal/shell/portal-notices-v1.tsx:23), e o teste da linha 106 o deixa em +10 min.
incidents-page-v3-blocked.test.tsx:80 `vi.spyOn(Date, 'now').mockReturnValue(...)` só é restaurado na linha 86, dentro do próprio teste. O afterEach (16-19) não chama restoreAllMocks.
`````

**Problema**

Os três arquivos só passam na ordem atual. Reordenar, inserir um teste depois dos últimos ou rodar com `--sequence.shuffle` quebra: o teste do ano lê a grade sem mock; as contagens regressivas das linhas 45-103 ganham 10 minutos de deslocamento e passam a mostrar 'Faltam 1 dia, 0 horas e 51 minutos'; uma falha antes da linha 86 deixa Date.now congelado. O comentário da linha 105 admite essa dependência.

**Correção necessária (passo a passo, linha a linha)**

1) portal-expiry-v2.test.ts:74-77. DEPOIS:
   beforeEach(() => {
     mocks.unsafe.mockReset();
     mocks.showFrequency = true;
     mocks.showSchedule = false;
   });
2) portal-notices-v1.test.tsx: importar `syncPortalClockV1` de '../../../../src/features/student-portal/shell/portal-notices-v1' (função já exportada, linha 27). No afterEach (18-22), antes de `vi.useRealTimers()`, acrescentar `syncPortalClockV1(new Date(Date.now()).toISOString());`, que zera o deslocamento. Apagar o comentário da linha 105.
3) incidents-page-v3-blocked.test.tsx: no afterEach (16-19), acrescentar `vi.restoreAllMocks();` e apagar a linha 86.
Opcional em produção: em portal-notices-v1.tsx:42, trocar `clockOffsetMsV1 = Date.parse(response.serverNow) - Date.now();` por `syncPortalClockV1(response.serverNow);`, para ter uma única forma de ajustar o relógio, que também ignora valores não finitos.
Validação: `npx vitest run tests/student-portal/ui/frequency/portal-expiry-v2.test.ts tests/student-portal/ui/notices tests/student-portal/ui/redesign/incidents-page-v3-blocked.test.tsx --sequence.shuffle` várias vezes.

**Ganho**

Os testes ficam independentes de ordem, e uma falha deixa de se propagar para testes não relacionados.

**Risco / cuidados da correção**

Muito baixo: só muda setup e teardown de teste. A mudança opcional em produção é equivalente para valores válidos.

---

### TST-092 · BAIXA · Testes que esperam tempo real (1 s de Retry-After, 300 ms, 120 ms) e timeouts ampliados que tornam as falhas lentas

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/publication/student-publication-v1.test.ts:323-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/student-publication-v1.test.ts#L323-L369) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/settings/link-closure-v1.test.ts:114-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/link-closure-v1.test.ts#L114-L123)<br>[`tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:285-301`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/workspace/student-workspace-v1.test.tsx#L285-L301)<br>[`tests/student-portal/ui/settings/customizations-ui-827.test.tsx:10-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/customizations-ui-827.test.tsx#L10-L15)<br>[`vitest.config.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vitest.config.ts#L10) |

**Evidência**

`````ts
student-publication-v1.test.ts:344 `'Retry-After': '1',` e :368 `await vi.waitFor(() => expect(check.disabled).toBe(false), { timeout: 3000 });`, ou seja, espera de cerca de 1 s de relógio real (useRetryReadyV1 usa setTimeout real).
settings/link-closure-v1.test.ts:114-117 `mock = fixture(2, 300);`: prévia que expira em 300 ms reais, detectada pelo setTimeout de link-closure-v1.tsx:68-73.
workspace/student-workspace-v1.test.tsx:298 `await new Promise((resolve) => setTimeout(resolve, 120));`. O teste anterior (251) já resolve o mesmo problema com `vi.useFakeTimers({ toFake: ['Date', 'performance'] })`.
settings/customizations-ui-827.test.tsx:14-15 `configure({ asyncUtilTimeout: 15_000 }); vi.setConfig({ testTimeout: 30_000 });`, com comentário (10-13) sobre um 'default 5s test budget' que não existe: vitest.config.ts:10 define testTimeout 20_000.
`````

**Problema**

Esperas em relógio real somam tempo a cada execução e ficam sujeitas à carga da máquina de CI. No caso de link-closure, a janela de 300 ms concorre com a renderização. Com asyncUtilTimeout de 15 s, cada consulta que falha em customizations-ui-827 leva 15 s para falhar, e o arquivo inteiro pode passar de minutos quando há regressão. O comentário justificativo está desatualizado.

**Correção necessária (passo a passo, linha a linha)**

1) student-publication-v1.test.ts:323-369: no início do teste, `vi.useFakeTimers({ shouldAdvanceTime: true });` (e `vi.useRealTimers()` no afterEach, linhas 132-136). Trocar a linha 368 por:
   await act(async () => { await vi.advanceTimersByTimeAsync(1_000); });
   expect(check.disabled).toBe(false);
2) link-closure-v1.test.ts:114-123: `fixture(2, 60_000)` com `vi.useFakeTimers({ shouldAdvanceTime: true })` e `await act(() => vi.advanceTimersByTimeAsync(60_000))` antes de procurar 'A prévia expirou…'.
3) student-workspace-v1.test.tsx:285-301: reutilizar o padrão das linhas 251-254 (`vi.useFakeTimers({ toFake: ['Date', 'performance'] })` + onTestFinished) e trocar a linha 298 por `vi.advanceTimersByTime(120);`. O userEvent pode exigir `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`.
4) customizations-ui-827.test.tsx:10-15: apagar o comentário desatualizado. Em vez de ampliar os timeouts, pré-carregar os bundles em `beforeAll(async () => { await import('../../../../src/features/student-portal-admin/student-portal-admin-page'); /* e os módulos lazy da ficha */ })` e voltar ao asyncUtilTimeout global de 5 s (tests/testing-library-v1.ts:13).
Validação: `npx vitest run <arquivos> --reporter=verbose` e comparar a duração antes e depois.

**Ganho**

Testes mais rápidos e determinísticos (cerca de 1,4 s de espera real a menos por execução) e falhas que aparecem em segundos, não em minutos.

**Risco / cuidados da correção**

Baixo. A combinação de fake timers com userEvent e React Aria precisa de ajuste fino (advanceTimers), por isso a confiança é média.

---

### TST-093 · BAIXA · one-preview-v3 valida a prévia do Portal por regex sobre o código-fonte, e o nome do segundo teste contradiz a asserção

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/redesign/one-preview-v3.test.ts:6-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/one-preview-v3.test.ts#L6-L29) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`src/features/student-portal/shell/student-shell-v1.tsx:424-426`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L424-L426)<br>[`src/features/student-portal/shell/student-shell-v1.tsx:489-514`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L489-L514)<br>[`src/student-portal/portal-demo-app-v1.tsx:959-961`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L959-L961)<br>[`src/student-portal/portal-demo-app-v1.tsx:1097-1102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L1097-L1102)<br>[`tests/student-portal/ui/redesign/no-source-name-v3.test.ts:7-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/no-source-name-v3.test.ts#L7-L26) |

**Evidência**

`````ts
one-preview-v3.test.ts:10-20:
  const keys = [...shell.matchAll(/data\.(show[A-Z]\w+) === true/gu)].map((match) => match[1]!);
  const clients = [...shell.matchAll(/^\s*(\w+Client)\?:/gmu)].map((match) => match[1]!);
  ...
  (key) => !preview.includes(`${key}: admin.${key}`) || !preview.includes(`toggle('${key}')`),
  expect(clients.filter((client) => !preview.includes(`${client}={`))).toEqual([]);
:22-27:
  it('there is only one Portal preview', () => {
    ... ).toEqual(['index.html', 'login-preview.html', 'ui-preview.html']);
`````

**Problema**

A cobertura da prévia depende do formato exato do código: `data.showX === true` no shell e `showX: admin.showX`, `toggle('showX')` e `xClient={` na prévia. Trocar para `data.showX ?`, desestruturar ou mover os toggles para um array quebra o teste sem mudar o comportamento. Uma nova página exibida de outra forma, por exemplo `if (data.showGrades)`, passa despercebida. O segundo teste diz 'only one Portal preview' e exige três HTML; na prática é só uma lista de arquivos congelada.

**Correção necessária (passo a passo, linha a linha)**

1) Substituir o primeiro teste (9-20) por um teste de renderização da prévia: montar o componente exportado por src/student-portal/portal-demo-app-v1.tsx e afirmar que existem os toggles 'Frequência', 'Horário' e 'Ocorrências', como nas linhas 1100-1102 da prévia, e que ligar cada um mostra o item correspondente no menu ('Menu do Portal', como em student-shell-v1.test.ts:68-72).
   Alternativa sem teste de texto: exportar do shell uma constante `PORTAL_PAGE_KEYS_V1 = ['showFrequency','showSchedule','showIncidents'] as const` e usá-la para gerar os toggles na prévia, de modo que o compilador garanta a cobertura.
2) Renomear o segundo teste (22) para o que ele verifica ('keeps exactly the three Portal entry pages') ou apagá-lo, já que as entradas HTML são declaradas em vite.student-portal.config.ts.
3) no-source-name-v3.test.ts (mesmo padrão, regex sobre o código para 'smecel') protege uma decisão do responsável e pode ficar. Se for trocado, verificar o bundle gerado em vez do .tsx.
Validação: `npx vitest run tests/student-portal/ui/redesign`.

**Ganho**

O teste deixa de quebrar em refatorações de formato e passa a detectar uma página ausente na prévia pelo que o usuário vê.

**Risco / cuidados da correção**

Baixo.

---
