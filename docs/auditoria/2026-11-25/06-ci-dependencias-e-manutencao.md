# CI/CD, dependências, interface e manutenção

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 99 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 87 · INFO: 4

Parte 1 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [MAN-001](06-ci-dependencias-e-manutencao.md#man-001--média--deploy-de-produção-com-cancel-in-progress-true-é-interrompido-no-meio-da-publicação-e-deixa-produção-em-versões-mistas-já-aconteceu) | MÉDIA | Deploy de produção com cancel-in-progress: true é interrompido no meio da publicação e deixa produção em versões mistas (já aconteceu) | [`.github/workflows/deploy-cloudflare-pages.yml:11-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L11-L13) |
| [MAN-002](06-ci-dependencias-e-manutencao.md#man-002--média--análise-de-desempenho-v3-reimplementa-a-regra-atinge-o-mínimo-fora-do-núcleo-acadêmico) | MÉDIA | Análise de Desempenho V3 reimplementa a regra 'atinge o mínimo' fora do núcleo acadêmico | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:130-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L130-L133) |
| [MAN-003](06-ci-dependencias-e-manutencao.md#man-003--média--a-regra-abaixo-do-mínimo-e-o-máximo-anual-foram-reimplementados-fora-do-núcleo-acadêmico-análises-v6-e-aprendizagem-v1) | MÉDIA | A regra 'abaixo do mínimo' e o máximo anual foram reimplementados fora do núcleo acadêmico (Análises V6 e Aprendizagem V1) | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:371-378`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L371-L378) |
| [MAN-004](06-ci-dependencias-e-manutencao.md#man-004--média--dica-desempenho-atual-do-aluno-diz-que-nota-ausente-não-conta-como-zero-ao-contrário-da-bn-dec-042-e-da-mesma-métrica-na-turma) | MÉDIA | Dica 'Desempenho atual' do aluno diz que nota ausente não conta como zero, ao contrário da BN-DEC-042 e da mesma métrica na turma | [`src/features/gradebook/performance/performance-student-learning-v1.tsx:170-176`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx#L170-L176) |
| [MAN-005](06-ci-dependencias-e-manutencao.md#man-005--média--rodapé-da-comparação-entre-trimestres-diz-que-resultados-parciais-não-são-comparados-mas-o-motor-os-compara-bn-dec-042) | MÉDIA | Rodapé da comparação entre trimestres diz que resultados parciais não são comparados, mas o motor os compara (BN-DEC-042) | [`src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:112-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx#L112-L116) |
| [MAN-006](06-ci-dependencias-e-manutencao.md#man-006--média--editor-de-fotos-depende-de-canvastoblobimagewebp-no-safariwebkit-todos-os-navegadores-do-iphone-a-preparação-sempre-falha-só-depois-do-recorte) | MÉDIA | Editor de fotos depende de canvas.toBlob('image/webp'): no Safari/WebKit (todos os navegadores do iPhone) a preparação sempre falha só depois do recorte | [`src/features/student-photos/browser-v1.ts:117-144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/browser-v1.ts#L117-L144) |
| [MAN-007](06-ci-dependencias-e-manutencao.md#man-007--média--leitor-http-de-saúde-reimplementado-em-6-lugares-com-cópias-que-já-divergem-no-comportamento) | MÉDIA | Leitor HTTP de saúde reimplementado em 6 lugares, com cópias que já divergem no comportamento | [`src/platform/system-health-capacity-panel-v1.tsx:66-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L66-L131) |
| [MAN-008](06-ci-dependencias-e-manutencao.md#man-008--média--listas-de-migrations-e-adaptador-pglite-copiados-em-dezenas-de-testes-divergem-do-esquema-atual-embora-já-exista-um-plano-canônico-em-current-gradebook-schema-v1ts) | MÉDIA | Listas de migrations e adaptador PGlite copiados em dezenas de testes divergem do esquema atual, embora já exista um plano canônico em current-gradebook-schema-v1.ts | [`tests/gradebook/settings/year-reset-contract-v1.test.ts:22-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-contract-v1.test.ts#L22-L32) |
| [MAN-009](06-ci-dependencias-e-manutencao.md#man-009--baixa--templates-de-issue-e-pr-desatualizados-fases-f0f9-extintas-e-pedido-de-feature-flag-contrário-ao-agentsmd) | BAIXA | Templates de issue e PR desatualizados: fases F0–F9 extintas e pedido de 'feature flag' contrário ao AGENTS.md | [`.github/ISSUE_TEMPLATE/gradebook-task.yml:12-126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/ISSUE_TEMPLATE/gradebook-task.yml#L12-L126) |
| [MAN-010](06-ci-dependencias-e-manutencao.md#man-010--baixa--operador-cloudflare-faz-checkout-do-nome-antigo-do-repositório-e-depende-do-redirecionamento-de-renome) | BAIXA | Operador Cloudflare faz checkout do nome antigo do repositório e depende do redirecionamento de renome | [`.github/workflows/cloudflare-on-demand.yml:115-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L115-L122) |
| [MAN-011](06-ci-dependencias-e-manutencao.md#man-011--baixa--jobs-que-executam-typescript-com---experimental-strip-types-usam-o-node-não-fixado-da-imagem-do-runner-diferente-do-node-22-dos-testes) | BAIXA | Jobs que executam TypeScript com --experimental-strip-types usam o Node não fixado da imagem do runner, diferente do Node 22 dos testes | [`.github/workflows/entra-operations-audit.yml:51-126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-operations-audit.yml#L51-L126) |
| [MAN-012](06-ci-dependencias-e-manutencao.md#man-012--baixa--os-testes-nativos-de-postgresql-pareamento-concorrente-e-pilha-completa-da-frequência-não-rodam-quando-mudam-seus-próprios-arquivos-ou-o-adaptador-pg-que-exercitam) | BAIXA | Os testes nativos de PostgreSQL (pareamento concorrente e pilha completa da frequência) não rodam quando mudam seus próprios arquivos ou o adaptador PG que exercitam | [`.github/workflows/frequency-postgres-v2.yml:3-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L3-L14) |
| [MAN-013](06-ci-dependencias-e-manutencao.md#man-013--baixa--workflows-sintéticos-supabase-reconciliation-trial-e-supabase-current-baseline-v1-só-disparam-quando-os-próprios-arquivos-mudam-e-não-testam-código-de-produção-baseline-de-115-mb-está-desatualizado) | BAIXA | Workflows sintéticos supabase-reconciliation-trial e supabase-current-baseline-v1 só disparam quando os próprios arquivos mudam e não testam código de produção; baseline de 1,15 MB está desatualizado | [`.github/workflows/supabase-reconciliation-trial.yml:3-8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-reconciliation-trial.yml#L3-L8) |
| [MAN-014](06-ci-dependencias-e-manutencao.md#man-014--baixa--validate-pull-request-repete-à-mão-a-compatibility-date-e-as-flags-do-wranglerjsonc) | BAIXA | validate-pull-request repete à mão a compatibility date e as flags do wrangler.jsonc | [`.github/workflows/validate-pull-request.yml:153-154`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/validate-pull-request.yml#L153-L154) |
| [MAN-015](06-ci-dependencias-e-manutencao.md#man-015--baixa--sonarcloudproperties-apresenta-como-efetivas-supressões-que-a-análise-automática-ignora-e-sonarsources-omite-configs-com-cabeçalhos-de-segurança) | BAIXA | .sonarcloud.properties apresenta como efetivas supressões que a análise automática ignora, e sonar.sources omite configs com cabeçalhos de segurança | [`.sonarcloud.properties:8-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.sonarcloud.properties#L8-L43) |
| [MAN-016](06-ci-dependencias-e-manutencao.md#man-016--baixa--preview-local-do-adm-duplica-a-rota-de-importação-e-diverge-da-produção-sem-actor-sem-filtro-de-alunos-fora-da-relação-status-sempre-200) | BAIXA | Preview local do ADM duplica a rota de importação e diverge da produção (sem actor, sem filtro de alunos fora da Relação, status sempre 200) | [`build/adm-preview-gradebook-v1.ts:161-206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/adm-preview-gradebook-v1.ts#L161-L206) |
| [MAN-017](06-ci-dependencias-e-manutencao.md#man-017--baixa--falhas-5xx-dos-pages-functions-dedicados-ficam-sem-causa-e-sem-correlationid-nos-logs-e-a-falha-ao-agendar-a-releitura-é-engolida) | BAIXA | Falhas 5xx dos Pages Functions dedicados ficam sem causa e sem correlationId nos logs, e a falha ao agendar a releitura é engolida | [`functions/api/platform/bootstrap.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/platform/bootstrap.ts#L25-L35) |
| [MAN-018](06-ci-dependencias-e-manutencao.md#man-018--baixa--readme-das-migrations-do-banco-desatualizado-00030014-fuso-americasao_paulo-sem-001500160018-e-cabeçalhos-candidato-em-migrations-já-aplicadas) | BAIXA | README das migrations do Banco desatualizado (0003–0014, fuso America/Sao_Paulo, sem 0015/0016/0018) e cabeçalhos 'candidato' em migrations já aplicadas | [`migrations/gradebook-simplified/README.md:28-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/README.md#L28-L34) |
| [MAN-019](06-ci-dependencias-e-manutencao.md#man-019--baixa--o-ledger-de-migrationsstudent-portalreadmemd-diz-que-a-0025-é-candidata-não-aplicada-mas-ela-está-em-produção-e-a-0033-já-aplicada-depende-dela) | BAIXA | O ledger de migrations/student-portal/README.md diz que a 0025 é 'candidata, não aplicada', mas ela está em produção e a 0033, já aplicada, depende dela | [`migrations/student-portal/README.md:33-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/README.md#L33-L55) |
| [MAN-020](06-ci-dependencias-e-manutencao.md#man-020--baixa--o-workflow-collector-auth-trial-reexecuta-em-todo-pr-do-coletor-uma-prova-fixa-das-migrations-00010003-já-imutáveis-por-hash-sem-cobrir-a-cadeia-atual) | BAIXA | O workflow collector-auth-trial reexecuta em todo PR do coletor uma prova fixa das migrations 0001–0003, já imutáveis por hash, sem cobrir a cadeia atual | [`scripts/ci/collector-auth-trial/run.mjs:9-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/collector-auth-trial/run.mjs#L9-L207) |
| [MAN-021](06-ci-dependencias-e-manutencao.md#man-021--baixa--infraestrutura-comum-dos-scripts-entra-graphjson-uuid-baseline-dos-apps-copiada-em-3-arquivos-com-comportamento-divergente) | BAIXA | Infraestrutura comum dos scripts Entra (graphJson, UUID, baseline dos apps) copiada em 3 arquivos com comportamento divergente | [`scripts/entra/operations-audit.ts:444-467`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L444-L467) |
| [MAN-022](06-ci-dependencias-e-manutencao.md#man-022--baixa--validador-de-credencial-reimplementa-o-parser-do-runtime-com-regra-de-data-mais-frouxa-apesar-de-o-teste-dizer-que-usa-the-production-runtime-parser) | BAIXA | Validador de credencial reimplementa o parser do runtime com regra de data mais frouxa, apesar de o teste dizer que usa 'the production runtime parser' | [`scripts/entra/validate-runtime-credential.ts:50-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/validate-runtime-credential.ts#L50-L78) |
| [MAN-023](06-ci-dependencias-e-manutencao.md#man-023--baixa--guarda-de-hyperdrive-do-deploy-não-verifica-o-collector_db-e-só-emite-aviso-quando-a-origem-não-é-o-papel-de-menor-privilégio) | BAIXA | Guarda de Hyperdrive do deploy não verifica o COLLECTOR_DB e só emite aviso quando a origem não é o papel de menor privilégio | [`scripts/hyperdrive-production-v1.ts:4-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/hyperdrive-production-v1.ts#L4-L165) |
| [MAN-024](06-ci-dependencias-e-manutencao.md#man-024--baixa--três-cópias-do-mesmo-acesso-curto-ao-prod_db-withdatabase-binding-hyperdrive-porta-de-teste-e-cache-single-flight) | BAIXA | Três cópias do mesmo acesso curto ao PROD_DB (withDatabase, binding Hyperdrive, porta de teste e cache single-flight) | [`server/auth/access-grants-v1.ts:58-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L58-L305) |
| [MAN-025](06-ci-dependencias-e-manutencao.md#man-025--baixa--rota-administrativa-de-frequência-mantém-cópia-própria-da-lista-de-operações-exclusivas-do-dispositivo-e-repete-checagens-de-origem) | BAIXA | Rota administrativa de frequência mantém cópia própria da lista de operações exclusivas do dispositivo e repete checagens de origem | [`server/collector/frequency-http-v2.ts:119-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/frequency-http-v2.ts#L119-L163) |
| [MAN-026](06-ci-dependencias-e-manutencao.md#man-026--baixa--páginas-do-coletor-exibem-explicações-técnicas-que-a-regra-846-manda-tirar-da-interface) | BAIXA | Páginas do coletor exibem explicações técnicas que a regra #846 manda tirar da interface | [`server/collector/routes-v1.ts:132-379`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L132-L379) |
| [MAN-027](06-ci-dependencias-e-manutencao.md#man-027--baixa--validateenv-descarta-em-silêncio-toda-chave-ou-binding-que-não-estiver-no-schema-strip-do-zod) | BAIXA | validateEnv descarta em silêncio toda chave ou binding que não estiver no schema (strip do zod) | [`server/env.ts:53-159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L53-L159) |
| [MAN-028](06-ci-dependencias-e-manutencao.md#man-028--baixa--as-estatísticas-da-matriz-são-calculadas-em-duas-cópias-que-já-divergem-recoveryunknownrows-e-cinco-campos-não-têm-consumidor) | BAIXA | As estatísticas da matriz são calculadas em duas cópias que já divergem (recoveryUnknownRows), e cinco campos não têm consumidor | [`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:50-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L50-L77) |
| [MAN-029](06-ci-dependencias-e-manutencao.md#man-029--baixa--painel-mostra-função-65-não-calculada-aqui-funções-lidas-pelo-decodificador-sem-nome-na-tabela) | BAIXA | Painel mostra 'função 65 não calculada aqui': funções lidas pelo decodificador sem nome na tabela | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:40-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L40-L103) |
| [MAN-030](06-ci-dependencias-e-manutencao.md#man-030--baixa--primitivas-biff12-a1-relacionamentos-e-área-relativa-duplicadas-em-vários-arquivos-do-módulo-de-vínculos) | BAIXA | Primitivas BIFF12, A1, relacionamentos e área relativa duplicadas em vários arquivos do módulo de vínculos | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:727-746`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L727-L746) |
| [MAN-031](06-ci-dependencias-e-manutencao.md#man-031--baixa--erros-do-recálculo-e-da-leitura-do-uso-dos-vínculos-são-descartados-sem-registro) | BAIXA | Erros do recálculo e da leitura do uso dos vínculos são descartados sem registro | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:565-575`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L565-L575) |
| [MAN-032](06-ci-dependencias-e-manutencao.md#man-032--baixa--limite-de-tamanho-de-planilha-duplicado-e-com-validação-divergente-entre-coordenador-e-worker) | BAIXA | Limite de tamanho de planilha duplicado e com validação divergente entre coordenador e Worker | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L199) |
| [MAN-033](06-ci-dependencias-e-manutencao.md#man-033--baixa--deslocamento-utc3-escrito-à-mão-em-quatro-pontos-e-cinco-implementações-de-datainstante-da-escola-contrariando-o-fuso-único) | BAIXA | Deslocamento UTC−3 escrito à mão em quatro pontos e cinco implementações de 'data/instante da escola', contrariando o fuso único | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:338-365`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L338-L365) |
| [MAN-034](06-ci-dependencias-e-manutencao.md#man-034--baixa--falhas-do-postgresql-no-banco-viram-503-sem-log-no-servidor-o-diagnóstico-só-vai-no-cabeçalho-x-gradebook-postgres-failure-que-nenhum-cliente-lê) | BAIXA | Falhas do PostgreSQL no Banco viram 503 sem log no servidor: o diagnóstico só vai no cabeçalho X-Gradebook-Postgres-Failure, que nenhum cliente lê | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:22-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L22-L76) |
| [MAN-035](06-ci-dependencias-e-manutencao.md#man-035--baixa--buffer-de-importação-reconhece-parte-do-sql-do-escritor-só-pelo-prefixo-se-as-colunas-de-fechamentofechamento_historico-forem-reordenadas-os-valores-podem-ir-para-a-coluna-errada) | BAIXA | Buffer de importação reconhece parte do SQL do escritor só pelo prefixo: se as colunas de fechamento/fechamento_historico forem reordenadas, os valores podem ir para a coluna errada | [`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:225-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L225-L339) |
| [MAN-036](06-ci-dependencias-e-manutencao.md#man-036--baixa--classes-de-erro-sem-name-os-logs-de-grupos-e-acessos-registram-sempre-error-e-graphtokenerrorstageslot-nunca-é-lido) | BAIXA | Classes de erro sem `name`: os logs de grupos e acessos registram sempre "Error", e `GraphTokenError.stage/slot` nunca é lido | [`server/graph/request-policy-v1.ts:10-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/request-policy-v1.ts#L10-L18) |
| [MAN-037](06-ci-dependencias-e-manutencao.md#man-037--baixa--pesquisa-do-centro-mostra-para-configurações-uma-descrição-técnica-e-incorreta-leitura-segura-das-chaves-e-metadados) | BAIXA | Pesquisa do Centro mostra para Configurações uma descrição técnica e incorreta ('Leitura segura das chaves e metadados...') | [`server/platform/manifest.ts:34-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/manifest.ts#L34-L42) |
| [MAN-038](06-ci-dependencias-e-manutencao.md#man-038--baixa--turnstile-hostname-e-action-escritos-como-literais-separados-no-servidor-e-no-cliente-em-vez-de-derivar-do-contrato) | BAIXA | Turnstile: hostname e action escritos como literais separados no servidor e no cliente, em vez de derivar do contrato | [`server/student-portal/auth/turnstile-v1.ts:73-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L73-L74) |
| [MAN-039](06-ci-dependencias-e-manutencao.md#man-039--baixa--validação-do-contexto-administrativo-confiável-repetida-em-seis-lugares-com-divergências-e-validação-dupla-na-mesma-chamada) | BAIXA | Validação do contexto administrativo confiável repetida em seis lugares, com divergências e validação dupla na mesma chamada | [`server/student-portal/composition/admin-rate-limit-v1.ts:28-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-rate-limit-v1.ts#L28-L43) |
| [MAN-040](06-ci-dependencias-e-manutencao.md#man-040--baixa--stub-de-sinais-obtido-com-cast-duplo-as-unknown-as-que-esconde-o-contrato-rpc-do-durable-object) | BAIXA | Stub de sinais obtido com cast duplo 'as unknown as', que esconde o contrato RPC do Durable Object | [`server/student-portal/composition/signals-v1.ts:13-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/signals-v1.ts#L13-L18) |
| [MAN-041](06-ci-dependencias-e-manutencao.md#man-041--baixa--operations_v1md-desatualizado-limite-de-rate-limit-divergente-sinais-da-fila-de-jobs-removida-e-evento-de-métrica-substituído) | BAIXA | OPERATIONS_V1.md desatualizado: limite de rate limit divergente, sinais da fila de jobs removida e evento de métrica substituído | [`server/student-portal/observability/OPERATIONS_V1.md:35-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/OPERATIONS_V1.md#L35-L70) |
| [MAN-042](06-ci-dependencias-e-manutencao.md#man-042--baixa--listas-de-campos-de-política-e-chaves-de-escopo-duplicadas-uma-nova-opção-exige-editar-de-4-a-6-listas-e-esquecer-uma-descarta-o-valor-em-silêncio) | BAIXA | Listas de campos de política e chaves de escopo duplicadas: uma nova opção exige editar de 4 a 6 listas, e esquecer uma descarta o valor em silêncio | [`server/student-portal/policies/policy-service-v1.ts:33-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L33-L92) |
| [MAN-043](06-ci-dependencias-e-manutencao.md#man-043--baixa--contratos-de-desempenho-pegam-variantes-da-união-v2-por-índice-optionsn-e-redefinem-os-mesmos-primitivos-id-milli-count-members-lens-ano-1000) | BAIXA | Contratos de desempenho pegam variantes da união V2 por índice (.options[n]) e redefinem os mesmos primitivos (id, milli, count, members, lens, ano, 1000) | [`shared/gradebook-contracts/performance/performance-analysis-v3.ts:9-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analysis-v3.ts#L9-L20) |
| [MAN-044](06-ci-dependencias-e-manutencao.md#man-044--baixa--classificador-do-máximo-marca-0-negativo-e-não-finito-como-numeric-contra-a-própria-semântica-declarada-quatro-consumidores-refazem-a-checagem-de-formas-diferentes) | BAIXA | Classificador do máximo marca 0, negativo e não finito como 'numeric', contra a própria semântica declarada; quatro consumidores refazem a checagem de formas diferentes | [`shared/gradebook-contracts/source/source-contract-v2.ts:150-182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v2.ts#L150-L182) |
| [MAN-045](06-ci-dependencias-e-manutencao.md#man-045--baixa--esquema-do-módulo-do-centro-definido-duas-vezes-servidor-e-cliente-estado-planned-nunca-é-produzido) | BAIXA | Esquema do módulo do Centro definido duas vezes (servidor e cliente); estado 'planned' nunca é produzido | [`shared/platform-snapshot-v2.ts:11-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-snapshot-v2.ts#L11-L29) |
| [MAN-046](06-ci-dependencias-e-manutencao.md#man-046--baixa--limites-das-fotos-128-kib-64-kib-9001200-320-px-repetidos-como-números-mágicos-apesar-de-existirem-constantes) | BAIXA | Limites das fotos (128 KiB, 64 KiB, 900×1200, 320 px) repetidos como números mágicos apesar de existirem constantes | [`shared/student-photos/write-v1.ts:20-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/write-v1.ts#L20-L93) |
| [MAN-047](06-ci-dependencias-e-manutencao.md#man-047--baixa--telas-de-entrada-e-menu-de-perfil-com-textos-promocionais-ou-redundantes-regra-846) | BAIXA | Telas de entrada e menu de perfil com textos promocionais ou redundantes (regra #846) | [`src/App.tsx:154-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L154-L205) |
| [MAN-048](06-ci-dependencias-e-manutencao.md#man-048--baixa--prévia-local-saudecritical-gera-um-snapshot-que-viola-o-contrato-e-mostra-indisponível-em-vez-de-crítico-respostas-sintéticas-sem-tipo) | BAIXA | Prévia local: '?saude=critical' gera um snapshot que viola o contrato e mostra 'indisponível' em vez de 'crítico'; respostas sintéticas sem tipo | [`src/adm-preview/main.tsx:34-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L34-L67) |
| [MAN-049](06-ci-dependencias-e-manutencao.md#man-049--baixa--conselho-exibe-textos-explicativos-e-jargão-técnico-snapshot-versão-idempotência-contra-a-regra-846) | BAIXA | Conselho exibe textos explicativos e jargão técnico (snapshot, versão, idempotência), contra a regra #846 | [`src/features/gradebook/council/relational-council-page-v3.tsx:40-1065`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L40-L1065) |
| [MAN-050](06-ci-dependencias-e-manutencao.md#man-050--baixa--conselho-renderiza-um-segundo-main-dentro-do-main-do-shell) | BAIXA | Conselho renderiza um segundo <main> dentro do <main> do shell | [`src/features/gradebook/council/relational-council-page-v3.tsx:1044-1056`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L1044-L1056) |
| [MAN-051](06-ci-dependencias-e-manutencao.md#man-051--baixa--fila-de-aguardando-a-relação-depende-da-palavra-relação-no-texto-livre-da-recusa-do-servidor) | BAIXA | Fila de 'aguardando a Relação' depende da palavra 'Relação' no texto livre da recusa do servidor | [`src/features/gradebook/import/import-panel.tsx:313-317`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L313-L317) |
| [MAN-052](06-ci-dependencias-e-manutencao.md#man-052--baixa--link-para-a-auditoria-montado-à-mão-em-vez-do-helper-de-rotas-do-banco) | BAIXA | Link para a Auditoria montado à mão em vez do helper de rotas do Banco | [`src/features/gradebook/import/import-panel.tsx:631`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L631) |
| [MAN-053](06-ci-dependencias-e-manutencao.md#man-053--baixa--batchsuccesssummary-perde-o-tipo-da-relação-três-aliases-summarywithrelationv9-duplicados-e-quatro-casts) | BAIXA | BatchSuccess.summary perde o tipo da Relação: três aliases SummaryWithRelationV9 duplicados e quatro casts | [`src/features/gradebook/import/use-import-batch.ts:235-258`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L235-L258) |
| [MAN-054](06-ci-dependencias-e-manutencao.md#man-054--baixa--normalização-de-nomes-de-aba-duplicada-e-divergente-o-leitor-rápido-não-colapsa-espaços-e-pode-pular-inicio-de-uma-relação-xlsb) | BAIXA | Normalização de nomes de aba duplicada e divergente: o leitor rápido não colapsa espaços e pode pular INICIO de uma Relação .xlsb | [`src/features/gradebook/import/workbook-fast-read-v1.ts:33-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L33-L43) |
| [MAN-055](06-ci-dependencias-e-manutencao.md#man-055--baixa--opção-capturevalues-tem-padrão-false-e-se-esquecida-gera-pacote-com-todas-as-células-indisponíveis-produção-sempre-passa-true) | BAIXA | Opção captureValues tem padrão false e, se esquecida, gera pacote com todas as células 'indisponíveis'; produção sempre passa true | [`src/features/gradebook/import/workbook-reader.ts:82-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L82-L89) |
| [MAN-056](06-ci-dependencias-e-manutencao.md#man-056--baixa--histórico-da-leitura-automática-mostra-identificadores-internos-crus-reread-year-sem-o-ano-source-listing-webhook-renewed-delta-resync) | BAIXA | Histórico da leitura automática mostra identificadores internos crus ('reread-year' sem o ano, 'source-listing', 'webhook-renewed', 'delta-resync') | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:62-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L62-L147) |
| [MAN-057](06-ci-dependencias-e-manutencao.md#man-057--baixa--prévia-da-pasta-exibe-o-código-cru-do-resultado-da-leitura-de-teste-blockedunreadabletoo-largefailed) | BAIXA | Prévia da pasta exibe o código cru do resultado da leitura de teste (blocked/unreadable/too-large/failed) | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:215-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L215-L239) |
| [MAN-058](06-ci-dependencias-e-manutencao.md#man-058--baixa--dica-da-recuperação-mostra-detalhe-interno-de-implementação-vêm-do-motor-existente-contra-a-regra-846) | BAIXA | Dica da Recuperação mostra detalhe interno de implementação ("vêm do motor existente"), contra a regra #846 | [`src/features/gradebook/performance/performance-analytics-charts-v6.tsx:515-520`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-charts-v6.tsx#L515-L520) |
| [MAN-059](06-ci-dependencias-e-manutencao.md#man-059--baixa--a-regra-componente-abaixo--média-da-turma--mínimo-está-calculada-em-duas-telas) | BAIXA | A regra "componente abaixo = média da turma < mínimo" está calculada em duas telas | [`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:338-348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L338-L348) |
| [MAN-060](06-ci-dependencias-e-manutencao.md#man-060--baixa--textos-permanentes-de-justificativa-e-detalhe-de-cálculo-na-visão-geral-contra-a-regra-846) | BAIXA | Textos permanentes de justificativa e detalhe de cálculo na visão geral, contra a regra #846 | [`src/features/gradebook/performance/performance-learning-overview-v1.tsx:667-912`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-overview-v1.tsx#L667-L912) |
| [MAN-061](06-ci-dependencias-e-manutencao.md#man-061--baixa--atualizado-em-no-detalhe-do-aluno-mostra-a-hora-da-consulta-sempre-hoje-não-a-última-atualização-das-notas) | BAIXA | 'Atualizado em' no detalhe do aluno mostra a hora da consulta (sempre hoje), não a última atualização das notas | [`src/features/gradebook/performance/performance-student-detail-v2.tsx:89-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-detail-v2.tsx#L89-L91) |
| [MAN-062](06-ci-dependencias-e-manutencao.md#man-062--baixa--painel-de-comparação-entre-trimestres-exibe-explicação-de-cálculo-contrária-à-regra-846-travada-por-dois-testes) | BAIXA | Painel de comparação entre trimestres exibe explicação de cálculo contrária à regra #846, travada por dois testes | [`src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:83-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx#L83-L86) |
| [MAN-063](06-ci-dependencias-e-manutencao.md#man-063--baixa--textos-de-justificativa-interna-na-ficha-e-no-diálogo-de-confirmação-de-conta-regra-846) | BAIXA | Textos de justificativa interna na ficha e no diálogo de confirmação de conta (regra #846) | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:184-187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L184-L187) |
| [MAN-064](06-ci-dependencias-e-manutencao.md#man-064--baixa--conciliação-mostra-códigos-técnicos-em-inglês-network-error-invalid-response-como-mensagem-de-erro) | BAIXA | Conciliação mostra códigos técnicos em inglês ('network-error', 'invalid-response') como mensagem de erro | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:278-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L278-L290) |
| [MAN-065](06-ci-dependencias-e-manutencao.md#man-065--baixa--texto-explicativo-desnecessário-na-aba-qr-da-ficha-regra-846) | BAIXA | Texto explicativo desnecessário na aba QR da ficha (regra #846) | [`src/features/student-portal-admin/credentials/individual-qr-v1.tsx:307-314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/individual-qr-v1.tsx#L307-L314) |
| [MAN-066](06-ci-dependencias-e-manutencao.md#man-066--baixa--detalhes-internos-hashes-de-revisão-versão-da-prévia-contagem-de-polling-exibidos-ao-operador) | BAIXA | Detalhes internos (hashes de revisão, versão da prévia, contagem de polling) exibidos ao operador | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:179-188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L179-L188) |
| [MAN-067](06-ci-dependencias-e-manutencao.md#man-067--baixa--regra-de-exibição-de-notas-e-de-acesso-reimplementada-no-cliente-em-paralelo-ao-servidor) | BAIXA | Regra de exibição de notas e de acesso reimplementada no cliente em paralelo ao servidor | [`src/features/student-portal-admin/settings/grades-agenda-v1.ts:23-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/grades-agenda-v1.ts#L23-L71) |
| [MAN-068](06-ci-dependencias-e-manutencao.md#man-068--baixa--aba-calendário-das-políticas-fica-vazia-em-turma-turno-e-aluno) | BAIXA | Aba 'Calendário' das Políticas fica vazia em turma, turno e aluno | [`src/features/student-portal-admin/settings/policy-layout-v1.tsx:71-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-layout-v1.tsx#L71-L80) |
| [MAN-069](06-ci-dependencias-e-manutencao.md#man-069--baixa--textos-de-interface-explicativos-ou-imprecisos-além-do-necessário-regra-846) | BAIXA | Textos de interface explicativos ou imprecisos além do necessário (regra #846) | [`src/features/student-portal-admin/settings/school-bells-editor-v1.tsx:249-281`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-bells-editor-v1.tsx#L249-L281) |
| [MAN-070](06-ci-dependencias-e-manutencao.md#man-070--baixa--instantofdate-fixa-utc3-t030000z-em-vez-de-usar-school_time_zone_v1calendarinstantv1-mensagem-cita-o-fuso-de-são-paulo) | BAIXA | instantOfDate fixa UTC−3 ('T03:00:00Z') em vez de usar SCHOOL_TIME_ZONE_V1/calendarInstantV1; mensagem cita o fuso de São Paulo | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:126-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L126-L132) |
| [MAN-071](06-ci-dependencias-e-manutencao.md#man-071--baixa--infov1-serve-para-tooltips-com-justificativas-técnicas-e-detalhes-internos-de-cálculo-contra-a-regra-de-textos-846) | BAIXA | InfoV1 serve para tooltips com justificativas técnicas e detalhes internos de cálculo, contra a regra de textos #846 | [`src/features/student-portal-admin/shared/info-v1.tsx:5-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/info-v1.tsx#L5-L14) |
| [MAN-072](06-ci-dependencias-e-manutencao.md#man-072--baixa--id-da-ficha-restaurado-do-histórico-usa-regex-própria-em-vez-do-validador-de-uuid-de-panel-hash) | BAIXA | Id da ficha restaurado do histórico usa regex própria em vez do validador de UUID de panel-hash | [`src/features/student-portal-admin/student-portal-admin-page.tsx:376-389`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L376-L389) |
| [MAN-073](06-ci-dependencias-e-manutencao.md#man-073--baixa--a-tela-de-entrada-reinterpreta-as-mensagens-do-fluxo-comparando-prefixos-de-texto-em-português-acoplamento-frágil-e-textos-duplicados) | BAIXA | A tela de entrada reinterpreta as mensagens do fluxo comparando prefixos de texto em português (acoplamento frágil e textos duplicados) | [`src/features/student-portal/auth/student-auth-v1.tsx:164-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L164-L216) |
| [MAN-074](06-ci-dependencias-e-manutencao.md#man-074--baixa--etapa-de-verificação-do-portal-repete-a-explicação-nota-não-é-um-erro-redundante-com-riskintrov1-846) | BAIXA | Etapa de verificação do Portal repete a explicação: nota 'Não é um erro' redundante com RiskIntroV1 (#846) | [`src/features/student-portal/auth/student-auth-v1.tsx:530-538`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L530-L538) |
| [MAN-075](06-ci-dependencias-e-manutencao.md#man-075--baixa--widget-turnstile-repete-literais-de-contrato-do-servidor-hostname-e-action-e-deixa-o-temporizador-de-120-s-ativo-após-falha-ou-expiração) | BAIXA | Widget Turnstile repete literais de contrato do servidor (hostname e action) e deixa o temporizador de 120 s ativo após falha ou expiração | [`src/features/student-portal/auth/turnstile-widget-v1.tsx:29-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/turnstile-widget-v1.tsx#L29-L69) |
| [MAN-076](06-ci-dependencias-e-manutencao.md#man-076--baixa--redesign-v3cssdts-declara-um-export-default-inexistente-css-é-importado-só-por-efeito-colateral) | BAIXA | redesign-v3.css.d.ts declara um export default inexistente (CSS é importado só por efeito colateral) | [`src/features/student-portal/redesign/redesign-v3.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css.d.ts#L1-L2) |
| [MAN-077](06-ci-dependencias-e-manutencao.md#man-077--baixa--aviso-sem-aula-hoje-aparece-duas-vezes-na-mesma-tela-do-horário) | BAIXA | Aviso 'Sem aula hoje' aparece duas vezes na mesma tela do Horário | [`src/features/student-portal/redesign/schedule-page-v3.tsx:1069-1070`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1069-L1070) |
| [MAN-078](06-ci-dependencias-e-manutencao.md#man-078--baixa--meta-do-ano-e-a-faixa-mín-do-boletim-adivinham-no-navegador-o-mínimo-de-aprovação-com-constantes-fixas-60303040-e-heurísticas-em-vez-de-receber-o-mínimo-oficial) | BAIXA | 'Meta do ano' e a faixa 'Mín.' do Boletim adivinham no navegador o mínimo de aprovação com constantes fixas (60/30/30/40) e heurísticas, em vez de receber o mínimo oficial | [`src/features/student-portal/workspace/annual-goal-v1.tsx:8-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L8-L77) |
| [MAN-079](06-ci-dependencias-e-manutencao.md#man-079--baixa--subjectinsentencev1-põe-preposições-e-conjunções-em-maiúscula-produção-de-texto-etica-e-cidadania) | BAIXA | subjectInSentenceV1 põe preposições e conjunções em maiúscula ("Produção De Texto", "Etica E Cidadania") | [`src/features/student-portal/workspace/annual-goal-v1.tsx:81-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L81-L93) |
| [MAN-080](06-ci-dependencias-e-manutencao.md#man-080--baixa--rótulos-mínimo-x-do-medidor-e-selo-no-cabeçalho-do-trimestre-com-contraste-abaixo-de-451) | BAIXA | Rótulos 'mínimo X' do medidor e 'selo' no cabeçalho do trimestre com contraste abaixo de 4,5:1 | [`src/features/student-portal/workspace/student-workspace-v1.css:2024-2035`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2024-L2035) |
| [MAN-081](06-ci-dependencias-e-manutencao.md#man-081--baixa--descrições-lidas-por-leitor-de-tela-no-banco-expõem-detalhes-internos-e-duplicam-o-catálogo-de-notessections) | BAIXA | Descrições lidas por leitor de tela no Banco expõem detalhes internos e duplicam o catálogo de notesSections | [`src/platform/gradebook-workspace-shell.tsx:24-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L24-L62) |

## Achados

### MAN-001 · MÉDIA · Deploy de produção com cancel-in-progress: true é interrompido no meio da publicação e deixa produção em versões mistas (já aconteceu)

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/deploy-cloudflare-pages.yml:11-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L11-L13) |
| Categoria | ci-cd |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/workflows/entra-maintenance.yml:525-544`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L525-L544)<br>[`.github/workflows/entra-maintenance.yml:565-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L565-L567) |

**Evidência**

`````yaml
Linhas 11-13:
```yaml
concurrency:
  group: deploy-cloudflare-pages
  cancel-in-progress: true
```
O job publica em sequência cinco superfícies independentes: demo (245-252), backend do Portal (254-258), Worker notas-onedrive-sync (260-264), edge do Portal (266-275) e o Centro no Pages (277-285). Incidente real, consultado via gh: o run 43633032173 (push e9732e1b5a, 14/11/2026 19:36 UTC) terminou como `cancelled`. Os passos tiveram estes estados: "Deploy exact validated isolated demo before the admin consumer=success" e "Deploy compatible Portal backend before consumers=cancelled". O run seguinte (43633129606, 19:37) falhou em "Prove both PR gates tested the production tree". Produção só voltou a ficar coerente às 20:20 (run 43636989312).
`````

**Problema**

Quando um novo push chega à main, o GitHub cancela o deploy em andamento em qualquer passo, inclusive depois de parte das superfícies já ter sido publicada. Se o run novo não publica (merge sem mudança efetiva de árvore, classificado em 30-51, ou proveniência inválida, como no incidente), produção fica com a demo numa versão e o Portal, o notas-sync, o edge e o Centro em outra, sem prazo para reconciliar. O mesmo cancelamento atinge o deploy disparado pela rotação de certificados (entra-maintenance.yml:534-544, `gh run watch --exit-status`). Ali o secret Pages já foi gravado (linhas 435-436, secret_written=true) e a rotação fica pela metade. O cancelamento também é desnecessário para impedir o deploy de um commit velho: o run em andamento já aborta sozinho antes de publicar se a main avançou (linhas 85, 227 e 233).

**Correção necessária (passo a passo, linha a linha)**

1) .github/workflows/deploy-cloudflare-pages.yml:13
ANTES:
```yaml
  cancel-in-progress: true
```
DEPOIS:
```yaml
  cancel-in-progress: false
```
Como fica: o GitHub deixa o run em andamento terminar e mantém no máximo um run pendente por grupo (um push mais novo substitui o pendente, nunca o que está rodando). Se a main avançou antes das verificações das linhas 227/233, o run antigo falha fechado sem publicar nada. Se avançou depois delas, o run antigo termina a publicação coerente do commit dele e o pendente publica o novo na sequência.
2) Não há teste fixando essa chave (grep `cancel-in-progress` em tests/ não encontra nada). Acrescente em tests/cloudflare-paid-runtime.test.ts, junto às asserções de `pagesWorkflow` (linhas 53-70): `expect(pagesWorkflow).toMatch(/group: deploy-cloudflare-pages\n  cancel-in-progress: false/u);`.
3) Não muda nada em entra-maintenance.yml: o `gh run watch` (544) passa a acompanhar um run que não é mais cancelado por pushes concorrentes.
4) Validação: `bash infra/validation/run-actionlint.sh`, `npx vitest run tests/cloudflare-paid-runtime.test.ts` e, depois do merge, conferir na aba Actions que dois merges seguidos produzem um run concluído e outro enfileirado (nenhum `cancelled`).

**Ganho**

Elimina o estado de produção com versões mistas, já observado por cerca de 44 minutos em 14/11/2026, e as rotações de certificado interrompidas por pushes concorrentes. Custo: um deploy pode esperar o anterior terminar, cerca de 95 s.

**Risco / cuidados da correção**

Baixo. O único efeito é serializar deploys. Os gates de cabeça da main (85/227/233) continuam impedindo a publicação de árvore desatualizada.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no commit f0b1f6c. deploy-cloudflare-pages.yml:11-13 tem `cancel-in-progress: true`. Consultei o gh: o run 43633032173 (push e9732e1b5a, 14/11/2026 19:36 UTC) terminou `cancelled`, com o passo 15 "Deploy exact validated isolated demo before the admin consumer" em success e o job cancelado logo depois. O run seguinte, 43633129606 (head 0c3b53e), falhou em "Prove both PR gates tested the production tree". Nos últimos 100 runs do workflow houve 98 success, 1 cancelled e 1 failure. As verificações de cabeça da main (linhas 85, 227 e 233) já impedem a publicação de árvore desatualizada, então `false` apenas serializa os deploys. Nenhum teste fixa a chave (grep `cancel-in-progress` em tests/ não encontra nada), e o novo `toMatch` cabe em tests/cloudflare-paid-runtime.test.ts:53-70. O efeito colateral no entra-maintenance.yml:531-544 está descrito corretamente. A severidade média é justa: houve versões mistas reais em produção, sem perda de dados.

</details>

---

### MAN-002 · MÉDIA · Análise de Desempenho V3 reimplementa a regra 'atinge o mínimo' fora do núcleo acadêmico

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:130-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L130-L133) |
| Categoria | manutencao |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C10 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L17)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L30)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L32)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:376-377`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L376-L377)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:453-454`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L453-L454)<br>[`src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts#L7-L22) |

**Evidência**

`````ts
performance-analysis-v3.ts:17 `import { SIMPLIFIED_TERM_MAXIMUM_MILLI_V1 } from '.../resolve-simplified-academic-engine-v1';`
:30 `const ANNUAL_MAXIMUM = TERMS.reduce((sum, term) => sum + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[term], 0);`
:130-133
  } else if (
    BigInt(raw.valueMilli!) * BigInt(ANNUAL_MAXIMUM) >=
    BigInt(raw.maximumMilli!) * BigInt(minimum)
  ) {
Núcleo: src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:7-22 `return BigInt(valueMilli) * annualMaximum >= BigInt(maximumMilli) * BigInt(minimumApprovalMilli);`. Contrato shared/gradebook-contracts/student-portal/academic-presentation-v1.ts:24: "Implemented only by the BN domain helper, never by this schema/UI."
`````

**Problema**

A mesma regra acadêmica (valor/máximo ≥ mínimo/máximo anual) existe no núcleo e é copiada na análise V3, com sua própria soma de máximos anuais. A cópia também aparece em performance-analytics-v6.ts. O AGENTS.md proíbe cálculos concorrentes ('Uma regra acadêmica existe em um único núcleo'). Uma mudança futura no núcleo, como tolerância, arredondamento ou outro máximo anual, faria a análise do Desempenho classificar 'acima/abaixo' diferente do Portal e da matriz (relational-performance-facts-v2.ts:215-222, que já usa o núcleo).

**Correção necessária (passo a passo, linha a linha)**

1) performance-analysis-v3.ts: importar `resolveStudentMarkPresentationV1` de '../../../../../src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1'.
2) :130-137 ANTES:
  } else if (BigInt(raw.valueMilli!) * BigInt(ANNUAL_MAXIMUM) >= BigInt(raw.maximumMilli!) * BigInt(minimum)) { bucket = 'above'; } else { bucket = 'below'; }
DEPOIS:
  } else if (resolveStudentMarkPresentationV1({ valueMilli: raw.valueMilli, maximumMilli: raw.maximumMilli, minimumApprovalMilli: minimum }) === true) { bucket = 'above'; } else { bucket = 'below'; }
3) Remover a linha 30 (ANNUAL_MAXIMUM) e o import da linha 17, que ficam sem uso no arquivo.
4) Se o parse zod por célula pesar (até 150×40 = 6.000 chamadas), exportar do mesmo arquivo do núcleo um helper interno sem parse (ex.: `meetsMinimumMilliV1(value, maximum, minimum)`), usado tanto por resolveStudentMarkPresentationV1 quanto pela análise. A regra continua em um só lugar.
5) Aplicar o mesmo em performance-analytics-v6.ts:32, 376-377, 412 e 453-454 (outro lote).
6) Testes: os testes de análise em tests/gradebook/performance devem continuar verdes; acrescentar caso de fronteira (valor exatamente no mínimo → 'above').

**Ganho**

A classificação acima/abaixo do mínimo passa a vir de uma única implementação, sem divergência entre Desempenho, matriz e Portal. Remove uma constante duplicada.

**Risco / cuidados da correção**

Baixo. Mesma fórmula; resultados idênticos hoje.

---

### MAN-003 · MÉDIA · A regra 'abaixo do mínimo' e o máximo anual foram reimplementados fora do núcleo acadêmico (Análises V6 e Aprendizagem V1)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:371-378`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L371-L378) |
| Categoria | manutencao |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-learning-v1.ts:61-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L61-L73)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:31-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L31-L32)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L412)<br>[`server/gradebook/application/results/relational-performance-facts-v2.ts:55-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L55-L56)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:29-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L29-L30)<br>[`src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:7-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts#L7-L23)<br>[`server/student-portal/academic/term-closing-v1.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L23) |

**Evidência**

`````ts
performance-analytics-v6.ts:32 `const ANNUAL_MAXIMUM = TERMS.reduce((sum, term) => sum + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[term], 0);`
performance-analytics-v6.ts:371-378:
```
below:
  effectiveMaximum === null
    ? 0
    : recorded.filter(
        ({ fact }) =>
          BigInt(fact.valueMilli!) * BigInt(ANNUAL_MAXIMUM) <
          BigInt(effectiveMaximum) * BigInt(minimum),
      ).length,
```
O mesmo arquivo afirma na linha 403: `// Reuse the existing composition lenses; never reimplement academic rules in analytics.`
performance-learning-v1.ts:70-72 (mesma regra, agora em ponto flutuante):
```
instruments =
  facts.filter((fact) => (fact.valueMilli! / fact.maximumMilli!) * 100 < minimumPercent)
    .length >= 2;
```
Núcleo oficial: src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:7-9 recalcula `annualMaximum` e a linha 22 traz `return BigInt(valueMilli) * annualMaximum >= BigInt(maximumMilli) * BigInt(minimumApprovalMilli);`. Esse núcleo já é usado por relational-performance-facts-v2.ts:217. Há outras cópias de ANNUAL_MAXIMUM em relational-performance-facts-v2.ts:56 e performance-analysis-v3.ts:30, e server/student-portal/academic/term-closing-v1.ts:23 fixa `ANNUAL_MAXIMUM_MILLI = 100_000`.
`````

**Problema**

O AGENTS.md exige que cada regra acadêmica exista em um único núcleo e proíbe que o Desempenho crie cálculos concorrentes. A classificação 'valor × máximo anual < máximo × mínimo' já existe em resolveStudentMarkPresentationV1, que classifica as células. Mesmo assim, ela foi reescrita à mão em dois lugares: em instrumentSummaries (V6), que alimenta `instrument.below` e com ele a lista 'activitiesToReview' da aprendizagem, e em termRecurrenceV1 (V1), que alimenta a 'recorrência', esta com float via `minimumPercent`. O máximo anual (100.000 milli) também é recalculado em quatro módulos, além do valor fixo no Portal. Hoje os resultados coincidem: testei 206.016 combinações de valor, máximo e mínimo, sem divergência entre a versão float e a exata. Porém, qualquer mudança na regra (comparação inclusiva ou exclusiva, mínimo por trimestre, outro máximo por trimestre) teria de ser replicada à mão. Se uma cópia for esquecida, os indicadores de Análises e Aprendizagem passam a discordar, sem aviso, da classificação das células e do Portal.

**Correção necessária (passo a passo, linha a linha)**

1) src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts (após a linha 7): exportar `export const SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1 = SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[1] + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[2] + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[3];`.
2) resolve-student-mark-presentation-v1.ts: extrair a comparação pura, sem zod, para que os laços não paguem uma validação por fato:
```
export function meetsAnnualMinimumMilliV1(valueMilli: number, maximumMilli: number | null, minimumApprovalMilli: number): boolean | null {
  if (maximumMilli === null || maximumMilli <= 0) return null;
  return BigInt(valueMilli) * BigInt(SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1) >= BigInt(maximumMilli) * BigInt(minimumApprovalMilli);
}
```
No mesmo arquivo, resolveStudentMarkPresentationV1 passa a chamar essa função depois do parse (linhas 15-22).
3) performance-analytics-v6.ts:371-378. ANTES: `below: effectiveMaximum === null ? 0 : recorded.filter(({ fact }) => BigInt(...) < BigInt(...)).length`. DEPOIS: `below: recorded.filter(({ fact }) => meetsAnnualMinimumMilliV1(fact.valueMilli!, effectiveMaximum, minimum) === false).length`. Nas linhas 31-32, trocar `ANNUAL_MAXIMUM` pela constante exportada; ela continua usada nas linhas 412 e 453-458.
4) performance-learning-v1.ts:70-72. DEPOIS: `facts.filter((fact) => meetsAnnualMinimumMilliV1(fact.valueMilli!, fact.maximumMilli, projection.minimumApprovalMilli) === false).length >= 2`. Em seguida, remover `minimumPercent` de LearningContextV1 (linha 44), da assinatura de termRecurrenceV1 (linha 63) e de buildPerformanceLearningV1 (linha 243).
5) relational-performance-facts-v2.ts:55-56 e performance-analysis-v3.ts:29-30: usar `SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1`. Opcionalmente, alinhar term-closing-v1.ts:23 do Portal.
6) Validar com `npx vitest run tests/gradebook/performance/performance-count-proof-852.test.ts`, depois performance-learning-read-v1.test.ts e os testes de analytics V6; a saída deve ficar idêntica. Antes da entrega, `npm run verify`. Nenhum contrato em shared/ muda.

**Ganho**

A regra passa a ter uma única fonte, como exige o AGENTS.md. Some o risco de Análises e Aprendizagem divergirem da célula e do Portal numa mudança futura, e saem cerca de seis expressões duplicadas.

**Risco / cuidados da correção**

Baixo: as saídas são matematicamente idênticas (verificado). A mudança toca o núcleo src/gradebook-domain apenas acrescentando exportações, sem alterar nenhuma regra existente.

---

### MAN-004 · MÉDIA · Dica 'Desempenho atual' do aluno diz que nota ausente não conta como zero, ao contrário da BN-DEC-042 e da mesma métrica na turma

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-student-learning-v1.tsx:170-176`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx#L170-L176) |
| Categoria | interface |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-charts-v6.tsx:92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-charts-v6.tsx#L92)<br>[`src/features/gradebook/performance/performance-learning-overview-v1.tsx:850-856`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-overview-v1.tsx#L850-L856)<br>[`server/gradebook/application/results/relational-performance-facts-v2.ts:119-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L119-L134) |

**Evidência**

`````tsx
174: hint="Média das notas finais calculadas dos componentes neste período. Mantém os pesos da escola e não usa nota ausente como zero."
Na mesma métrica da turma (performance-analytics-charts-v6.tsx:92): hint: 'Média dos percentuais dos resultados. Instrumento em branco conta como não feito.'
Na visão geral (performance-learning-overview-v1.tsx:851-852): "instrumentos exigidos em branco contam como não feitos e somam zero".
O motor (server/gradebook/application/results/relational-performance-facts-v2.ts:124-133) devolve 'partial' com `term!.roundedMilli`, isto é, a soma só do que foi lançado, e o branco vale zero.
`````

**Problema**

A BN-DEC-042 define que um instrumento exigido sem nota é "não fez" e soma zero, e que "um período sem lançamento algum vale zero". A dica do cartão do aluno afirma o contrário ("não usa nota ausente como zero"). As duas outras telas da mesma métrica dizem que o branco conta como não feito. Professor e coordenação recebem duas explicações opostas para o mesmo número, e a do aluno não bate com o cálculo.

**Correção necessária (passo a passo, linha a linha)**

1) performance-student-learning-v1.tsx:174. ANTES:
hint="Média das notas finais calculadas dos componentes neste período. Mantém os pesos da escola e não usa nota ausente como zero."
DEPOIS (mesmo texto já usado na turma, em performance-analytics-charts-v6.tsx:92):
hint="Média dos percentuais dos resultados. Instrumento em branco conta como não feito."
2) Nenhum chamador ou contrato muda. Nenhum teste procura o texto antigo (rg "nota ausente" tests não retorna nada).
3) Validação: rodar `npx vitest run tests/gradebook/performance/performance-student-learning-ui-v1.test.tsx` e abrir a dica do cartão 'Desempenho atual' no detalhe analítico de um aluno.

**Ganho**

Uma só explicação, coerente com a regra acadêmica vigente, em todas as telas de Desempenho.

**Risco / cuidados da correção**

Nenhum: troca de texto de dica.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado na linha 174 de performance-student-learning-v1.tsx: hint="... Mantém os pesos da escola e não usa nota ausente como zero." A média vem de analyticsStatsV6(percentages) sobre resultados com estado 'complete'/'partial' (server/.../performance-analytics-v6.ts:260 e 280). O resultado 'partial' é a soma do que foi lançado: o instrumento em branco vale zero (relational-performance-facts-v2.ts:124-133). A BN-DEC-042 diz ainda que um período sem lançamento algum vale zero. A dica contradiz a regra e até o cartão vizinho do mesmo componente (linha 186: "Instrumento em branco conta como não feito."), além do cartão equivalente da turma (performance-analytics-charts-v6.tsx:92). O texto substituto proposto é exatamente o da turma e está correto. Nenhum teste procura 'pesos da escola', 'nota ausente' ou 'Média das notas finais'. A severidade média é aceitável: o texto explica errado um indicador central em toda leitura por aluno.

</details>

---

### MAN-005 · MÉDIA · Rodapé da comparação entre trimestres diz que resultados parciais não são comparados, mas o motor os compara (BN-DEC-042)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:112-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx#L112-L116) |
| Categoria | interface |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:170-189`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L170-L189)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:15-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L15-L16)<br>[`docs/gradebook/DECISIONS.md:280`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md#L280) |

**Evidência**

`````tsx
83-86: <p className="text-xs text-muted">Leitura descritiva da mesma turma, aluno, componente e lente no ano selecionado. A diferença usa pontos percentuais do máximo oficial; não mede evolução pedagógica.</p>
112-116: <p className="text-xs text-muted">“Maior”, “igual” e “menor” descrevem somente o valor proporcional registrado. Dados parciais, N/C, recuperação pendente, não aplicável ou sem máximo positivo não são comparados.</p>
O motor (server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:174-187) só recusa a comparação quando `!performanceResultCountsV2(current.state)`. Em shared/gradebook-contracts/performance/relational-performance-v2.ts:15-16 está `performanceResultCountsV2 = (state) => state === 'complete' || state === 'partial'`. Portanto uma célula 'partial' entra na comparação e recebe Maior/Igual/Menor.
`````

**Problema**

O rodapé fixo da comparação entre trimestres, nas linhas 112-116, diz: "“Maior”, “igual” e “menor” descrevem somente o valor proporcional registrado. Dados parciais, N/C, recuperação pendente, não aplicável ou sem máximo positivo não são comparados." O motor faz o contrário. Em performance-term-comparison-v4.ts:170-187, compare() só devolve 'unavailable' quando !performanceResultCountsV2(current.state ou reference.state), e performanceResultCountsV2 = state === 'complete' || state === 'partial' (relational-performance-v2.ts:15-16). A BN-DEC-042 (DECISIONS.md:288) diz: "resultados parciais entram em médias, trajetória, comparação entre trimestres...". Desde essa decisão, todo trimestre com algum instrumento em branco é 'partial', o que é comum. Essas células recebem Maior/Igual/Menor na grade e entram nos totais do resumo (linhas 29-37). Quem lê a tela conclui que os resultados marcados como parciais ficaram de fora, quando foram contados. O resto do rodapé só repete o que cada célula indisponível já mostra pelo mapa REASON (linhas 13-20), o que a regra #846 do AGENTS.md desaconselha. O primeiro parágrafo (linhas 83-86, 'não mede evolução pedagógica') é verdadeiro e está fixado por dois testes, por isso não entra nesta correção.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:112-116: apagar o parágrafo inteiro.
ANTES:
      <p className="text-xs text-muted">
        “Maior”, “igual” e “menor” descrevem somente o valor proporcional registrado. Dados
        parciais, N/C, recuperação pendente, não aplicável ou sem máximo positivo não são
        comparados.
      </p>
    </section>
DEPOIS:
    </section>
O motivo de cada célula indisponível continua visível na própria célula (REASON, linhas 13-20: 'Atual incompleto', 'Referência sem máximo' etc.).
2) Se o responsável quiser manter uma nota, ela não pode citar dados parciais. Alternativa mínima: "N/C, recuperação pendente, não aplicável ou sem máximo positivo não são comparados." Pela #846, a remoção é preferível.
3) NÃO apagar nesta correção o parágrafo das linhas 83-86 ('Leitura descritiva ... não mede evolução pedagógica.'). Ele está verificado em tests/gradebook/performance/relational-performance-ui-v2.test.ts:788 (expect(host.textContent).toContain('não mede evolução pedagógica')) e em tests/gradebook/integration/wave-22-final-integration.test.ts:25 (expect(comparisonPanel).toContain('não mede evolução pedagógica')). Se o responsável decidir retirá-lo pela #846, faça isso em PR própria, apague essas duas expectativas e registre a decisão.
4) Chamadores: nenhum muda. relational-performance-page-v2.tsx:826 só passa value/open, e tests/gradebook/performance/performance-count-proof-852-ui.test.tsx:593 renderiza o painel sem procurar o texto. `rg "descrevem somente|Dados parciais|parciais, N/C" tests` não encontra nada. Contrato e motor não mudam.
5) Validação: `npx vitest run tests/gradebook/performance/relational-performance-ui-v2.test.ts` (é o arquivo que cobre o painel com T2×T1). No preview, abrir a lente Resultado no 2º trimestre com 'Comparar com' = 1. Uma célula com marcador parcial (*) deve aparecer como Maior/Igual/Menor e o rodapé não deve mais aparecer. Registrar na PR a razão (BN-DEC-042 e #846).

**Ganho**

Some uma afirmação falsa sobre a regra acadêmica vigente e a tela cumpre a #846: menos texto e nenhuma divergência entre o que a tela diz e o que o motor faz.

**Risco / cuidados da correção**

Baixo: só remove texto estático, sem lógica nem contrato.

<details><summary>Notas da verificação</summary>

Verificador: O problema central existe. O rodapé das linhas 112-116 diz que "Dados parciais ... não são comparados". Porém compare() em server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:170-187 só recusa a comparação quando !performanceResultCountsV2(state), e performanceResultCountsV2 devolve true para 'partial' (shared/gradebook-contracts/performance/relational-performance-v2.ts:15-16). A BN-DEC-042 (docs/gradebook/DECISIONS.md:288) inclui expressamente a "comparação entre trimestres". A correção proposta, porém, está errada num ponto: afirma que nenhum teste procura esses textos. O trecho 'não mede evolução pedagógica' do primeiro parágrafo (linha 85) é verificado em tests/gradebook/performance/relational-performance-ui-v2.test.ts:788 e em tests/gradebook/integration/wave-22-final-integration.test.ts:25. Apagar esse parágrafo quebraria dois testes, e a fixação por teste sugere que ele foi pedido de propósito. O parágrafo também não é falso. Por isso o achado fica restrito ao rodapé incorreto, e a retirada do primeiro parágrafo passa a ser decisão separada.

</details>

---

### MAN-006 · MÉDIA · Editor de fotos depende de canvas.toBlob('image/webp'): no Safari/WebKit (todos os navegadores do iPhone) a preparação sempre falha só depois do recorte

| Campo | Valor |
|---|---|
| Local | [`src/features/student-photos/browser-v1.ts:117-144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/browser-v1.ts#L117-L144) |
| Categoria | interface |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/student-photos/student-photo-editor-v1.tsx:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-editor-v1.tsx#L22)<br>[`src/features/student-photos/avatar-backfill-v1.ts:78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/avatar-backfill-v1.ts#L78) |

**Evidência**

`````ts
126:      canvas.toBlob(
127:        (blob) => {
...
133:          if (blob?.type !== 'image/webp') reject(new PhotoPreparationErrorV1('encode'));
134:          else resolve(blob);
135:        },
136:        'image/webp',
137:        quality,

student-photo-editor-v1.tsx:22: encode: 'Não foi possível gerar o WebP. Tente outro arquivo ou navegador.',
docs/student-photos/WEBP_CODEC_PROOF_V1.md:47-48: "Entrada deve ser WebP estático já orientado pelo editor. Não aceitar JPEG/PNG nesta fronteira de upload"
`````

**Problema**

O WebKit não implementa codificação WebP em canvas (toBlob/toDataURL com 'image/webp' devolvem PNG), e todos os navegadores do iOS usam WebKit. Como o servidor só aceita WebP, no Safari (Mac, iPhone, iPad) toda tentativa de "Adicionar/Trocar foto", "Ajustar avatar" e o backfill de miniaturas termina em 'encode' — e só depois de o operador abrir a foto e ajustar os dois enquadramentos. A interface do ADM foi desenhada para uso no celular ("Straight to the explorer or gallery", botões pensados para o polegar), então o fluxo de fotos fica indisponível para quem usa iPhone, sem aviso prévio. A limitação não está registrada na documentação de fotos.

**Correção necessária (passo a passo, linha a linha)**

Correção mínima (sem nova camada): 1) browser-v1.ts — detectar suporte uma vez, antes do recorte: `const webpEncodingV1 = (() => { try { const c = document.createElement('canvas'); c.width = c.height = 1; return c.toDataURL('image/webp').startsWith('data:image/webp'); } catch { return false; } })();` (avaliada de forma preguiçosa, só no navegador); em `loadPhotoSourceV1` (linha 75), após `signal.throwIfAborted()`, quando `browser === defaultBrowser && !webpEncodingV1()` lançar `new PhotoPreparationErrorV1('unsupported')`. Assim o editor mostra de imediato o texto já existente `unsupported` ("Este navegador não oferece as ferramentas necessárias para editar a foto."), sem texto novo. 2) Correção completa (decisão do responsável, registrar em issue): codificar o WebP no navegador com o mesmo módulo libwebp/WASM já compilado e verificado para o servidor (docs/student-photos/WEBP_CODEC_PROOF_V1.md) quando `toBlob` não produzir WebP, mantendo a fronteira de upload só-WebP. 3) Registrar a limitação em docs/student-photos/ADMIN_EDITOR_V1.md. 4) Teste: tests/student-photos/browser-v1.test.ts — com `document.createElement('canvas').toDataURL` mockado para devolver 'data:image/png', `loadPhotoSourceV1` rejeita com código 'unsupported'. Validar em Safari real (macOS/iOS) e com `npm run verify`.

**Ganho**

O operador de Safari/iPhone é avisado antes de perder o trabalho de recorte; abre caminho para suportar esses dispositivos.

**Risco / cuidados da correção**

Baixo para a detecção (só antecipa um erro que já ocorre); a codificação WASM no navegador é mudança maior e exige revisão de bundle/CSP (wasm-unsafe-eval) nos quatro locais da CSP.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O cliente depende de `canvas.toBlob(…, 'image/webp', quality)` e rejeita qualquer blob que não seja WebP (browser-v1.ts:126-137 e 133). O servidor só aceita WebP como entrada (docs/student-photos/WEBP_CODEC_PROOF_V1.md:47-48). O WebKit não codifica WebP em canvas e devolve PNG (dados de compatibilidade do MDN para o tipo 'image/webp' em toBlob/toDataURL: Safari e Safari iOS sem suporte). Nem a documentação de fotos nem o código mencionam Safari ou iOS (Grep). O projeto prevê uso em iPhone (comentário em preloaded-section-v1.tsx:35). A falha só aparece em `prepare()`, depois do recorte. A detecção prévia proposta reaproveita o texto já existente de 'unsupported' (regra #846), e a parte WASM fica corretamente como decisão do responsável, com o alerta de CSP nos quatro locais. Severidade média é adequada.

</details>

---

### MAN-007 · MÉDIA · Leitor HTTP de saúde reimplementado em 6 lugares, com cópias que já divergem no comportamento

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-capacity-panel-v1.tsx:66-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L66-L131) |
| Categoria | manutencao |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/system-health-on-demand-v1.tsx:34-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-on-demand-v1.tsx#L34-L94)<br>[`src/platform/system-health-history-panel-v1.tsx:45-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L45-L74)<br>[`src/platform/system-health-history-panel-v1.tsx:101-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L101-L153)<br>[`src/platform/system-health-signals-panel-v1.tsx:43-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-signals-panel-v1.tsx#L43-L104)<br>[`src/platform/system-health-controller-v1.ts:66-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-controller-v1.ts#L66-L91)<br>[`src/platform/sidebar-health-v1.ts:36-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L36-L57) |

**Evidência**

`````tsx
capacity-panel:88-89 `if (response.status === 401 || response.status === 403) throw new CapacityAccessError();\n if (!response.ok) throw new Error('capacity-unavailable');` e 112-116 `const hide = () => { active.current?.abort(); active.current = null; setState(initial()); };`. Já system-health-on-demand-v1.tsx:78 faz `setState({ ...initial<T>(), error: denied.current ? 'denied' : null });`, e system-health-controller-v1.ts:77-84 cancela o corpo (`void response.body?.cancel().catch(() => undefined); throw denied;`). sidebar-health-v1.ts:36-57 repete o fetch POST '/api/platform/system-health' de controller-v1.ts:66-91 (mesmo método, corpo, credentials, cache, redirect, headers, readHealthJsonV1 e isSystemHealthSnapshotV1).
`````

**Problema**

O mesmo bloco (POST JSON + healthDeadlineV1 + 401/403 → negado + readHealthJsonV1 + validação), com sua máquina de estados (active/denied/pagehide/relógio de 15 s), está copiado em controller, sidebar, capacidade, histórico, ocorrências e no leitor genérico HealthOnDemandPanelV1. As cópias já divergem: (a) Capacidade: depois de um 401/403, basta ocultar e voltar à aba do navegador para hide() apagar o erro 'denied'. A tela passa a mostrar 'Consulte os dados para obter uma medição.' (linha 62), mas o botão 'Atualizar medição' continua desabilitado para sempre (`isDisabled={state.loading || denied.current}`, linha 143), uma instrução impossível de seguir. O leitor genérico, o histórico e as ocorrências preservam o 'denied'. (b) Capacidade e o leitor genérico apagam os dados quando a aba fica oculta (visibilitychange, linhas 117-120 e on-demand 80-83); histórico e ocorrências não. (c) Só controller e sidebar cancelam o corpo das respostas de erro; capacidade (88-89), histórico (60-61), ocorrências (61-62) e o leitor genérico (51-52) lançam o erro sem cancelar. (d) Ocorrências sem consulta (após pagehide) mostram 'Nenhuma observação disponível. Isso não confirma ausência de falhas.' (signals 112-113), enquanto o leitor genérico mostra 'Consulte para obter os dados.'. O painel de capacidade (~130 linhas) é uma cópia do HealthOnDemandPanelV1 com outra chave de data (observedAt em vez de generatedAt) e a mesma regra de frescor: 120 s e tolerância de -5 s, como em capacitySampleFreshV1 e no padrão freshMs=120_000 do on-demand.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/system-health-on-demand-v1.tsx: linha 5 `type Sample = { state: string; generatedAt: string };` → `type Sample = { state: string; generatedAt?: string; observedAt?: string };`. Linha 95: `const age = state.data ? now - Date.parse(state.data.generatedAt) : Infinity;` → `const stamp = state.data?.generatedAt ?? state.data?.observedAt; const age = stamp ? now - Date.parse(stamp) : Infinity;`. Linha 106: trocar `state.data.generatedAt` por `stamp!`. Linhas 51-52: antes de lançar, `void response.body?.cancel().catch(() => undefined);`.
2) src/platform/system-health-capacity-panel-v1.tsx: apagar CapacityAccessError, State, initial, messageFor e CapacityReader (linhas 14-20 e 56-167) e o import de healthDeadlineV1/readHealthJsonV1/capacitySampleFreshV1 (linhas 4 e 8). Manter CapacityValues (22-55) e reescrever o export (168-195) assim: `export function SystemHealthCapacityPanelV1({ onDenied }) { return (<HealthOnDemandPanelV1 title="Banco de dados e conexões" description="Supabase / PostgreSQL" openLabel="Ver banco e conexões" refreshLabel="Atualizar medição" route={CAPACITY_ROUTE_V1} bytes={CAPACITY_BODY_BYTES_V1} validate={isPortalCapacitySampleV1} onDenied={onDenied}>{(data) => (data.state === 'ok' ? <CapacityValues metrics={data.metrics} /> : null)}</HealthOnDemandPanelV1>); }`. capacitySampleFreshV1 continua em shared/portal-capacity-v1.ts, porque server/student-portal/composition/capacity-v1.ts:19,26 o usa.
3) Criar em src/platform/system-health-controller-v1.ts, sem arquivo novo, `export class HealthAccessErrorV1 extends Error {}` e `export async function postHealthV1<T>(route: string, body: unknown, bytes: number, validate: (v: unknown) => v is T, signal: AbortSignal, fetcher: typeof fetch = fetch): Promise<T> { const response = await fetcher(route, { method: 'POST', body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store', redirect: 'error', headers: { 'Content-Type': 'application/json' }, signal }); if (!response.ok) { void response.body?.cancel().catch(() => undefined); if (response.status === 401 || response.status === 403) throw new HealthAccessErrorV1(); throw new Error('health-unavailable'); } const value = await readHealthJsonV1(response, signal, bytes); if (!validate(value)) throw new Error('health-contract'); return value; }`. Usar essa função em controller-v1.ts:66-91 (trocando `throw denied` por HealthAccessErrorV1), sidebar-health-v1.ts:36-57, system-health-on-demand-v1.tsx:40-59, history-panel-v1.tsx:49-73 (mantendo a checagem `before` depois da chamada) e signals-panel-v1.tsx:50-73. JSON.stringify({}) gera '{}', que o servidor exige (system-health-http-v1.ts:218).
4) Opcional: nas linhas 140-144 do histórico e 91-95 das ocorrências, adotar o mesmo hide/visibilitychange do leitor genérico.
Testes: em tests/observability/portal-capacity-ui-v1.test.tsx, trocar 'Medição desatualizada. Atualize os dados.' (linha 80) por 'Consulta desatualizada. Atualize para consultar os dados.' e 'Medição indisponível. Nenhum valor foi estimado.' (linha 136) por 'Consulta indisponível. Nenhum valor foi estimado.'. Acrescentar um caso: após 403, ocultar e voltar mantém 'não autorizado'. Validar com `npx vitest run tests/observability` e `npm run verify`.

**Ganho**

Remove cerca de 200 linhas duplicadas, corrige o estado contraditório do painel de capacidade depois de uma negativa de acesso e faz todas as leituras de saúde terem o mesmo comportamento de cancelamento, negativa e ocultação.

**Risco / cuidados da correção**

Baixo. Muda os textos de status do painel de capacidade para os do leitor genérico, e os testes que conferem textos precisam ser ajustados.

---

### MAN-008 · MÉDIA · Listas de migrations e adaptador PGlite copiados em dezenas de testes divergem do esquema atual, embora já exista um plano canônico em current-gradebook-schema-v1.ts

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/settings/year-reset-contract-v1.test.ts:22-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-contract-v1.test.ts#L22-L32) |
| Categoria | manutencao |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/gradebook/student-experience/decimal-persistence-837.test.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/student-experience/decimal-persistence-837.test.ts#L53)<br>[`tests/gradebook/student-experience/observations-names-v1.test.ts:112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/student-experience/observations-names-v1.test.ts#L112)<br>[`tests/gradebook/settings/year-reset-service-v1.test.ts:155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-service-v1.test.ts#L155)<br>[`tests/student-identity/identity-migration-v1.test.ts:281`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/identity-migration-v1.test.ts#L281)<br>[`tests/gradebook/relational-schema/current-state-cleanup-863.test.ts:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/current-state-cleanup-863.test.ts#L16)<br>[`tests/gradebook/relational-schema/gradebook-rls-856.test.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/gradebook-rls-856.test.ts#L30)<br>[`tests/gradebook/relational-schema/function-execute-1128.test.ts:63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/function-execute-1128.test.ts#L63) |

**Evidência**

`````ts
year-reset-contract-v1.test.ts:22-30 `for (const file of [ '0003_council_session_v3.sql', …, '0007_multiyear_rr_v1.sql', '0009_granular_observations_names_v1.sql', '0008_year_reset_acl_v1.sql', ])`: aplica 0009 antes de 0008 e nunca aplica 0022.
decimal-persistence-837.test.ts:32-41 e observations-names-v1.test.ts:91-100 usam a mesma lista copiada, até 0021, sem 0022.
O adaptador é repetido: decimal-persistence-837.test.ts:53-66 `const run = async (client, sql, values = []) => { const result = await client.query(...); return Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length }); }; const sql: GradebookPostgresSqlV1 = { unsafe: …, begin: …, end: … }`, idêntico em observations-names-v1.test.ts:112-125, year-reset-service-v1.test.ts:155-177 e identity-migration-v1.test.ts:281-299.
No repositório, `grep -rln "affectedRows ?? " tests` dá 28 arquivos e `grep -rln 0001_current_schema.sql tests` dá 64.
`````

**Problema**

Cada teste escolhe à mão subconjunto e ordem de migrations do gradebook. year-reset-contract-v1.test.ts:22-30 aplica 0009 antes de 0008. decimal-persistence-837.test.ts:32-41 e observations-names-v1.test.ts:91-100 aplicam 0003-0009 e 0021, pulando 0010-0020 e 0022. identity-migration-v1.test.ts:51-59 faz o mesmo e ainda cria a tabela aposentada profile_photo. Só year-reset-service-v1.test.ts:113 (e o teste de estado current-project-state-v1.test.ts:61) referenciam 0022_drop_boletim_snapshot. Assim, a maior parte dos testes roda com gradebook.boletim_snapshot, que 0022 removeu em produção: uma consulta de produção a uma tabela removida passaria nesses testes. O adaptador PGlite→GradebookPostgresSqlV1 (`Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length })`) está copiado em 28 arquivos (grep `affectedRows ?? ` em tests), e 64 arquivos leem 0001_current_schema.sql. Ao contrário do que o achado original sugere, a lista canônica já existe em produção: `GRADEBOOK_CURRENT_SCHEMA_PLAN_V1` (server/gradebook/recovery/current-gradebook-schema-v1.ts:73-93, ordem completa até 0022 e current_cross_schema_indexes_v1.sql) e `applyCurrentGradebookSchemaV1` (linhas 149-169, que também provisiona os roles). Os auxiliares de teste compartilhados também já existem em tests/student-portal/year-reset/schema-fixture.ts, usado por 37 arquivos. Ressalva: o adaptador de year-reset-service-v1.test.ts:155-177 não é idêntico aos outros, porque injeta falha em `DELETE FROM gradebook.nota` e recusa `unsafe` fora de transação, e precisa continuar próprio.

**Correção necessária (passo a passo, linha a linha)**

Não criar uma nova lista de migrations. Reutilizar a existente e centralizar só o adaptador.
1) Em tests/student-portal/year-reset/schema-fixture.ts, o módulo de fixtures já compartilhado, acrescentar:
```
export function pgliteGradebookSqlV1(pg: PGlite): GradebookPostgresSqlV1 {
  const run = async (client: Pick<PGlite, 'query'>, sql: string, values: readonly unknown[] = []) => {
    const r = await client.query<Record<string, unknown>>(sql, [...values]);
    return Object.assign(r.rows, { count: r.affectedRows ?? r.rows.length });
  };
  return { unsafe: (q, v) => run(pg, q, v), begin: (op) => pg.transaction((tx) => op({ unsafe: (q, v) => run(tx, q, v) })), end: () => pg.close() };
}
```
2) Nos testes que representam o estado atual (decimal-persistence-837.test.ts:28-41, observations-names-v1.test.ts:87-100 e identity-migration-v1.test.ts:47-59), trocar a lista manual por `await applyCurrentGradebookSchemaV1({ unsafe: (q, p) => p?.length ? pg.query(q, [...p]).then((r) => r.rows) : pg.exec(q).then(() => []) }, process.cwd())`. O caminho por `pg.exec` é obrigatório porque os arquivos de migration têm várias instruções e `PGlite.query` não as executa. Ajustar depois as fixtures que hoje assumem a ausência de 0010-0020, observando que 0015/0016/0018/0020 vêm de `GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1` (linhas 96-102), que exige os pré-requisitos do Portal.
3) Os testes que validam uma migration específica (year-reset-contract-v1 para 0008, function-execute-1128 para 0014, gradebook-rls-856, current-state-cleanup-863, multiyear-rr-migration-v1) devem parar antes dela por recorte do plano canônico, por exemplo `GRADEBOOK_CURRENT_SCHEMA_PLAN_V1.slice(0, GRADEBOOK_CURRENT_SCHEMA_PLAN_V1.indexOf('0008_year_reset_acl_v1.sql'))`. Assim a ordem também sai do plano, corrigindo 0009 antes de 0008 em year-reset-contract-v1.test.ts:28-29.
4) Trocar o adaptador copiado por `pgliteGradebookSqlV1(pg)` nos arquivos listados pelo grep `affectedRows ?? ` em tests/, exceto year-reset-service-v1.test.ts:155-177, que injeta falha.
Validação: `npx vitest run tests/gradebook tests/student-identity tests/student-portal/year-reset` e depois `npm run verify`. Ao final, o grep `affectedRows ?? ` deve listar só a fixture e year-reset-service-v1.

**Ganho**

Uma fonte única da ordem das migrations, testes alinhados ao esquema real (sem tabelas já removidas) e centenas de linhas duplicadas a menos.

**Risco / cuidados da correção**

Médio-baixo. Alguns testes dependem de subconjuntos intencionais, e o parâmetro `through` precisa preservar esses pontos de parada.

<details><summary>Notas da verificação</summary>

Verificador: Real. A divergência e a duplicação foram confirmadas: 28 arquivos com o adaptador, 64 lendo 0001, 0022 ausente na maioria das cadeias e ordem 0009→0008 em year-reset-contract. Três pontos do achado precisavam de correção. (a) Ele propunha criar uma nova lista GRADEBOOK_MIGRATIONS_V1, o que duplicaria o GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 e o applyCurrentGradebookSchemaV1 que já existem em server/gradebook/recovery/current-gradebook-schema-v1.ts, além do módulo de fixtures compartilhado. (b) As listas de decimal-persistence e observations-names não vão 'até 0021' em sequência: pulam de 0009 para 0021. (c) O adaptador de year-reset-service não é idêntico, porque injeta falha. Também faltava o detalhe técnico de que migrations com várias instruções exigem pg.exec.

</details>

---

### MAN-009 · BAIXA · Templates de issue e PR desatualizados: fases F0–F9 extintas e pedido de 'feature flag' contrário ao AGENTS.md

| Campo | Valor |
|---|---|
| Local | [`.github/ISSUE_TEMPLATE/gradebook-task.yml:12-126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/ISSUE_TEMPLATE/gradebook-task.yml#L12-L126) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/pull_request_template.md:50-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/pull_request_template.md#L50-L51)<br>[`docs/gradebook/ROADMAP.md:43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/ROADMAP.md#L43) |

**Evidência**

`````yaml
gradebook-task.yml:12-28 oferece no dropdown 'Fase' as opções "F0 — Fundação e coordenação" … "F9 — Piloto e produção". docs/gradebook/ROADMAP.md:43 diz que "F0–F9 e ondas anteriores continuam registradas em roadmap preservado (history/…)", e PROJECT_STATE.yaml:307-323 usa FINAL-1..FINAL-4, todas concluídas segundo o ROADMAP. gradebook-task.yml:113: `description: Informe rota, feature flag ou “sem mudança visual”.`; pull_request_template.md:50: `- Feature flag ou condição de disponibilidade:`. AGENTS.md (#1128): "Não criar allowlist, flag de piloto, bloqueio por turma ou limite artificial de população sem pedido explícito". pull_request_template.md:51: "Verificação de produção será feita pelo integrador após o merge." e gradebook-task.yml:126 "antes de solicitar integração", ao passo que BN-DEC-023/AGENTS.md mandam o próprio agente integrar, publicar e verificar no site.
`````

**Problema**

Os formulários induzem agentes e pessoas a classificar trabalho em fases extintas e a declarar ou criar feature flags, o que a regra vigente proíbe sem pedido explícito. Também transferem a verificação de produção a um "integrador" que, pelo fluxo atual, é o próprio autor do PR. Isso gera issues e PRs com metadados incoerentes com a autoridade documental.

**Correção necessária (passo a passo, linha a linha)**

1) gradebook-task.yml:12-28: remova o dropdown `phase` ou troque as opções por áreas vigentes, por exemplo `Importação`, `Centrais/Contexto`, `Desempenho`, `Conselho`, `Boletins`, `Auditoria`, `Infra/CI`.
2) gradebook-task.yml:113, ANTES: `Informe rota, feature flag ou “sem mudança visual”.` DEPOIS: `Informe a rota/fluxo afetado ou “sem mudança visual”.`
3) gradebook-task.yml:126, ANTES: `Executarei \`npm run verify\` antes de solicitar integração.` DEPOIS: `Confirmarei \`npm run verify\`/CI no head final antes de integrar (BN-DEC-023).`
4) pull_request_template.md:50-51: apague `- Feature flag ou condição de disponibilidade:` e troque a linha 51 por `- Verificação no site após o deploy oficial (SHA/resultado):`.
5) Não há testes que leiam esses templates (grep por 'ISSUE_TEMPLATE' em tests/ não retorna nada). Validação: abrir "New issue" no GitHub e conferir o formulário renderizado.

**Ganho**

Os formulários passam a refletir as regras vigentes e deixam de induzir a criação de flags de piloto e o uso de fases extintas.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. gradebook-task.yml:12-28 oferece as fases F0-F9, que docs/gradebook/ROADMAP.md:43 trata como histórico preservado. A linha 113 pede "rota, feature flag ou…" e pull_request_template.md:50 pede "Feature flag ou condição de disponibilidade", em conflito com AGENTS.md (#1128: não criar flag de piloto sem pedido explícito). pull_request_template.md:51 delega a verificação de produção a um "integrador", e gradebook-task.yml:126 fala em "solicitar integração", enquanto BN-DEC-023 manda o próprio agente integrar, publicar e verificar. Nenhum teste lê os templates. A correção é textual e segura. Severidade baixa correta.

</details>

---

### MAN-010 · BAIXA · Operador Cloudflare faz checkout do nome antigo do repositório e depende do redirecionamento de renome

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/cloudflare-on-demand.yml:115-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L115-L122) |
| Categoria | ci-cd |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/ISSUE_TEMPLATE/config.yml:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/ISSUE_TEMPLATE/config.yml#L4)<br>[`docs/gradebook/PROJECT_STATE.yaml:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PROJECT_STATE.yaml#L3)<br>[`docs/infra/ENTRA_OPERATIONS_OIDC.md:113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/ENTRA_OPERATIONS_OIDC.md#L113) |

**Evidência**

`````yaml
Linhas 115-122:
```yaml
      - name: Checkout trusted main
        if: steps.request.outputs.run == 'true'
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          repository: mcpmieda/ecossistema-escola
          ref: refs/heads/main
```
O próprio job filtra por `github.repository_id == '1345061518'` (linha 66), e esse ID corresponde hoje a `mcpmieda/ecossistema` (`gh api repos/mcpmieda/ecossistema` → id=1345061518, público). docs/infra/ENTRA_OPERATIONS_OIDC.md:113 registra: "Depois que o repositório foi renomeado de `ecossistema-escola` para `ecossistema`…". Os passos seguintes rodam o código desse checkout com `secrets.CLOUDFLARE_DEPLOY_TOKEN` e `secrets.CLOUDFLARE_HYPERDRIVE_TOKEN` (linhas 141, 152, 163, 174, 183), no environment `production` e com `issues: write`. O link de .github/ISSUE_TEMPLATE/config.yml:4 também usa o nome antigo.
`````

**Problema**

O passo "Checkout trusted main" do job execute fixa o nome anterior ao renome:
```yaml
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1
        with:
          repository: mcpmieda/ecossistema-escola
          ref: refs/heads/main
```
O próprio job exige `github.repository_id == '1345061518'` (linha 66), que é o id de mcpmieda/ecossistema (gh api: id=1345061518, público, owner.type=User). docs/infra/ENTRA_OPERATIONS_OIDC.md:113 registra o renome. O checkout só funciona por causa do redirecionamento do GitHub. O código desse checkout roda em seguida com `secrets.CLOUDFLARE_DEPLOY_TOKEN` e `secrets.CLOUDFLARE_HYPERDRIVE_TOKEN` (linhas 141, 152, 163, 174 e 183), no environment `production` e com `issues: write`.

Como a conta é de usuário, só o próprio dono pode criar um repositório com o nome antigo; não é explorável por terceiros. Mesmo assim, se o dono algum dia criar ou renomear um repositório para `ecossistema-escola`, o redirecionamento some. O operador passa a executar o código desse outro repositório com os tokens de produção, ou quebra sem aviso. O nome fixo também é desnecessário: em `issue_comment` e `workflow_dispatch`, `github.repository` já é o repositório correto. O link de .github/ISSUE_TEMPLATE/config.yml:4 usa o mesmo nome antigo.

**Correção necessária (passo a passo, linha a linha)**

1) .github/workflows/cloudflare-on-demand.yml:119
ANTES: `          repository: mcpmieda/ecossistema-escola`
DEPOIS: `          repository: ${{ github.repository }}`
Alternativa: apagar a linha, já que o padrão do actions/checkout é o repositório do evento. O `ref: refs/heads/main` da linha 120 continua garantindo a main confiável.

2) .github/ISSUE_TEMPLATE/config.yml:4
ANTES: `    url: https://github.com/mcpmieda/ecossistema-escola/blob/main/docs/gradebook/README.md`
DEPOIS: `    url: https://github.com/mcpmieda/ecossistema/blob/main/docs/gradebook/README.md`

3) Teste: em tests/cloudflare-rate-limit-inventory-v1.test.ts, no caso 'keeps the extension in the existing owner-authorized manual Portal diagnostic' (linhas 329-339), acrescente `expect(execute).not.toContain('ecossistema-escola');` e `expect(execute).toContain('repository: ${{ github.repository }}');`.

4) NÃO trocar `mcpmieda/ecossistema-escola:public-demo-v1` em scripts/ci/public-demo-deploy-preflight-v1.ts:3 e wrangler.public-demo.jsonc:18 (fixado em tests/ci/public-demo-deployment-v1.test.ts:57). É um rótulo de propriedade gravado no Worker publicado e conferido pelo preflight; trocá-lo faria o deploy recusar o Worker existente. Também não mexa em `--project-name ecossistema-escola` nem no `name` do wrangler.jsonc: são nomes de recursos Cloudflare. Os links em docs (migrations/README.md, docs/student-portal/*) e o User-Agent de server/platform/system-health-providers-v1.ts:69 são só texto e podem ser atualizados quando esses arquivos forem tocados. docs/gradebook/PROJECT_STATE.yaml só deve mudar na conclusão de uma entrega (AGENTS.md).

5) Validação: `bash infra/validation/run-actionlint.sh` e `npx vitest run tests/cloudflare-rate-limit-inventory-v1.test.ts`. Depois do merge, o dono comenta `/cloudflare` numa issue própria e confere o comentário sanitizado.

**Ganho**

Elimina a dependência de redirecionamento num job que manuseia credenciais de produção e corrige o link quebradiço do template.

**Risco / cuidados da correção**

Nenhum funcional. Mesmo repositório, mesma ref.

<details><summary>Notas da verificação</summary>

Verificador: O nome antigo de fato está em cloudflare-on-demand.yml:119 e .github/ISSUE_TEMPLATE/config.yml:4, e o id 1345061518 é o de mcpmieda/ecossistema (gh api). Porém o dono é uma conta de usuário (`owner.type=User`). Só o próprio dono pode criar `mcpmieda/ecossistema-escola`; forks de terceiros ficam no namespace deles. Não há sequestro externo, apenas fragilidade operacional, então a severidade cai para baixa e a categoria passa a ci-cd. A correção também precisa avisar que o rótulo `mcpmieda/ecossistema-escola:public-demo-v1` não deve ser trocado junto.

</details>

---

### MAN-011 · BAIXA · Jobs que executam TypeScript com --experimental-strip-types usam o Node não fixado da imagem do runner, diferente do Node 22 dos testes

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/entra-operations-audit.yml:51-126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-operations-audit.yml#L51-L126) |
| Categoria | ci-cd |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/workflows/cloudflare-on-demand.yml:63-189`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L63-L189)<br>[`.github/workflows/entra-maintenance.yml:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L84)<br>[`.github/workflows/entra-maintenance.yml:87-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L87-L158)<br>[`tests/entra/operations-oidc-workflow.test.ts:44-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/operations-oidc-workflow.test.ts#L44-L59) |

**Evidência**

`````yaml
entra-operations-audit.yml, job audit (51-126): não tem `actions/setup-node`, e a linha 126 roda `node --experimental-strip-types scripts/entra/operations-audit.ts`. O mesmo acontece em cloudflare-on-demand.yml no job execute (63-189; linhas 144, 155, 166, 177 e 186), em entra-maintenance.yml no job dry-run (87-158, linha 158) e em entra-maintenance.yml:84 (`node --experimental-strip-types -e "import(...)"`). Já os jobs de teste fixam a versão: cloudflare-on-demand.yml:50-53 `node-version: 22`, entra-maintenance.yml:204-208 (job write) e validate-pull-request.yml:68-72. O teste tests/entra/operations-oidc-workflow.test.ts:44-59 existe justamente para garantir "strip-only TypeScript without unsupported syntax", mas roda com o Node 22 do CI, não com o Node do job agendado.
`````

**Problema**

O comportamento de `--experimental-strip-types` depende da versão do Node (sintaxe aceita, avisos, e a flag pode ser removida ou alterada em versões futuras). A auditoria Entra agendada diariamente, o dry-run de manutenção e o operador Cloudflare usam a versão que o GitHub instalar na imagem ubuntu-24.04 no dia. Uma atualização da imagem pode quebrar esses fluxos sem nenhuma mudança no repositório, enquanto os testes, fixados em Node 22, continuam verdes.

**Correção necessária (passo a passo, linha a linha)**

Acrescente o passo abaixo, sem `cache: npm` porque esses jobs não fazem npm ci, logo depois do checkout de cada job afetado:
```yaml
      - name: Set up Node.js
        uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020
        with:
          node-version: 22
```
Pontos de inserção:
1) entra-operations-audit.yml: depois da linha 64 (fim do checkout do job audit).
2) entra-maintenance.yml: depois da linha 63 (validate-definition) e depois da linha 101 (dry-run).
3) cloudflare-on-demand.yml: depois da linha 122 (checkout do job execute).
Teste: em tests/entra/operations-oidc-workflow.test.ts acrescente `expect(workflow).toContain('actions/setup-node@820762786026740c76f36085b0efc47a31fe5020');`.
Validação: actionlint, `npx vitest run tests/entra/operations-oidc-workflow.test.ts` e um `workflow_dispatch` da auditoria Entra.

**Ganho**

Execução e testes usam o mesmo runtime; os fluxos operacionais deixam de quebrar por atualização da imagem do runner.

**Risco / cuidados da correção**

Nenhum. É a mesma action, já fixada por SHA, usada nos outros jobs.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. entra-operations-audit.yml:51-126 (job audit), entra-maintenance.yml:52-85 (linha 84) e :87-158 (linha 158), e cloudflare-on-demand.yml:63-189 executam `node --experimental-strip-types` sem `actions/setup-node`. Os jobs de teste fixam `node-version: 22` (cloudflare-on-demand.yml:50-53, entra-maintenance.yml:204-208, validate-pull-request.yml:68-72). Hoje funcionam: as últimas 10 execuções da auditoria Entra foram success. Mesmo assim, a versão do Node depende da imagem do runner, enquanto tests/entra/operations-oidc-workflow.test.ts:44-59 só prova o strip-types no Node 22 do CI. Os pontos de inserção citados (linhas 64, 63, 101 e 122) estão corretos. A action já está fixada por SHA no repositório. É um endurecimento barato, e a severidade baixa é adequada.

</details>

---

### MAN-012 · BAIXA · Os testes nativos de PostgreSQL (pareamento concorrente e pilha completa da frequência) não rodam quando mudam seus próprios arquivos ou o adaptador PG que exercitam

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/frequency-postgres-v2.yml:3-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L3-L14) |
| Categoria | ci-cd |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/collector/pairing-admission-v2.integration.test.ts:10-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/pairing-admission-v2.integration.test.ts#L10-L18),76<br>[`tests/attendance/native-stack-v2.integration.test.ts:32-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/native-stack-v2.integration.test.ts#L32-L33) |

**Evidência**

`````yaml
3   pull_request:
4     paths:
5       - 'server/attendance/**'
6       - 'server/collector/**'
7       - 'server/student-identity/reconciliation/**'
8       - 'server/student-portal/**'
9       - 'server/gradebook/application/settings/year-reset-v1.ts'
10      - 'migrations/**'
11      - 'shared/attendance-contracts/**'
12      - 'tests/attendance/**'
...
tests/collector/pairing-admission-v2.integration.test.ts:76 describe.skipIf(!url)(...)
tests/attendance/native-stack-v2.integration.test.ts:5-10 import { applyCurrentGradebookSchemaV1 } from '../../server/gradebook/recovery/current-gradebook-schema-v1'; import { createGradebookPostgresDatabaseFromSqlV1 } from '../../server/gradebook/persistence/postgres/postgres-database-v1';
`````

**Problema**

native-stack-v2.integration e pairing-admission-v2.integration só rodam neste workflow (ATTENDANCE_TEST_POSTGRES_URL). No `npm test` ficam em skip. O filtro de caminhos não inclui 'tests/collector/**', 'server/gradebook/persistence/postgres/**' nem 'server/gradebook/recovery/current-gradebook-schema-v1.ts'. Um PR que altere só pairing-admission-v2.integration.test.ts ou o adaptador PostgreSQL usado pela frequência (postgres-database-v1.ts) não executa a única prova com várias conexões reais e grants nativos, e o resultado aparece verde porque o job nem começa.

**Correção necessária (passo a passo, linha a linha)**

Em .github/workflows/frequency-postgres-v2.yml:4-14, acrescente à lista `paths`:
```yaml
      - 'tests/collector/**'
      - 'server/gradebook/persistence/postgres/**'
      - 'server/gradebook/recovery/current-gradebook-schema-v1.ts'
```
Não é preciso mudar mais nada: a matriz já lista os três arquivos de teste. Para validar, abra um PR de teste alterando só um comentário em tests/collector/pairing-admission-v2.integration.test.ts e confira que o job 'native-frequency' é disparado.

**Ganho**

Alterações no adaptador PostgreSQL ou nos testes nativos passam a ser validadas no PostgreSQL 17.6 real antes do merge.

**Risco / cuidados da correção**

Baixo. Pode disparar o job (cerca de 15 min no máximo) em mais PRs.

---

### MAN-013 · BAIXA · Workflows sintéticos supabase-reconciliation-trial e supabase-current-baseline-v1 só disparam quando os próprios arquivos mudam e não testam código de produção; baseline de 1,15 MB está desatualizado

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/supabase-reconciliation-trial.yml:3-8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-reconciliation-trial.yml#L3-L8) |
| Categoria | ci-cd |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`.github/workflows/supabase-current-baseline-v1.yml:3-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-current-baseline-v1.yml#L3-L9)<br>[`scripts/ci/supabase-reconciliation-trial/run.mjs:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-reconciliation-trial/run.mjs#L1)<br>[`scripts/ci/supabase-current-baseline-v1/run.mjs:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-current-baseline-v1/run.mjs#L8)<br>[`docs/infra/supabase-current-baseline-v1/README.md:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/README.md#L3)<br>[`docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md) |

**Evidência**

`````yaml
supabase-reconciliation-trial.yml:3-8 `on: pull_request: paths: ['.github/workflows/supabase-reconciliation-trial.yml', 'scripts/ci/supabase-reconciliation-trial/**']`; o run.mjs (1ª linha: '// Synthetic CI experiment only; not a production migration runner.') cria um schema inventado `trial_private` com ledger de '54 pares sintéticos' e aplica candidate.sql (`CREATE TABLE trial_private.cache_probe`). supabase-current-baseline-v1.yml:3-9 dispara só para o próprio workflow, scripts/ci/supabase-current-baseline-v1/** e docs/infra/supabase-current-baseline-v1/** (baseline.sql 280 KB + snapshot.json 841 KB + manifest etc., ≈1,15 MB). O README do baseline diz que ele é a fotografia 'após PR #1273'; desde então vieram, entre outras, gradebook-simplified 0015–0022, student-portal 0025–0035 e student-photos 0005–0006. docs/infra/supabase-reconciliation/APPROVAL_PLAN.md declara 'Encerrar a etapa documental'.
`````

**Problema**

São provas pontuais de um estudo de reconciliação de migrations já encerrado. Como só rodam quando alguém mexe nelas, não protegem nada do código atual; o baseline congelado não representa mais o banco e pode induzir a erro quem o consultar como 'estrutura atual'. Custo: 2 workflows, 2 runners (~23 KB), 1,15 MB de artefatos versionados e documentação a manter.

**Correção necessária (passo a passo, linha a linha)**

Avaliar com o responsável e, se concordar: apagar .github/workflows/supabase-reconciliation-trial.yml, .github/workflows/supabase-current-baseline-v1.yml, scripts/ci/supabase-reconciliation-trial/ (run.mjs, candidate.sql), scripts/ci/supabase-current-baseline-v1/ (run.mjs, incremental.sql) e docs/infra/supabase-current-baseline-v1/ (README, baseline.sql, snapshot.json, manifest.json, catalog-queries.json, native-results.json, test-manifest.json). Mover para Aprendizados/ (memória, sem autoridade operacional) apenas docs/infra/supabase-reconciliation/REPORT.md e APPROVAL_PLAN.md se o conteúdo ainda for útil, e apagar SYNTHETIC_TRIAL.md, VALIDATION.md, migration-map.json e review-evidence.json. Não há outras referências (grep por 'supabase-current-baseline-v1' e 'supabase-reconciliation-trial' só encontra esses arquivos). Manter collector-auth-trial.yml: ele dispara em server/collector/** e migrations/collector/** e testa código real.
Validação: abrir um PR de teste e confirmar que os checks restantes (validate-pull-request, deploy-student-portal, collector-auth-trial quando aplicável) continuam íntegros.

**Ganho**

Menos 2 workflows e ≈1,3 MB de artefatos versionados sem efeito protetivo; remove uma 'fotografia atual' que já não é atual.

**Risco / cuidados da correção**

Baixo: nenhum gate de produção depende desses arquivos.

---

### MAN-014 · BAIXA · validate-pull-request repete à mão a compatibility date e as flags do wrangler.jsonc

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/validate-pull-request.yml:153-154`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/validate-pull-request.yml#L153-L154) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`wrangler.jsonc:4-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L4-L5)<br>[`tests/gradebook/integration/final-1-documentation.test.ts:202-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L202-L204) |

**Evidência**

`````yaml
Linha 154: `run: ./node_modules/.bin/wrangler pages functions build --outdir node_modules/.cache/photo-pages-build --compatibility-date 2026-08-24 --compatibility-flags nodejs_compat`. A produção usa wrangler.jsonc:4-5, `"compatibility_date": "2026-08-24"` e `"compatibility_flags": ["nodejs_compat"]`. O arquivo de workflow tem o blob fixado em tests/gradebook/integration/final-1-documentation.test.ts:202-204 (`'c575634fb58dcdb9099edf00f1cfa94dc90ccf88'`).
`````

**Problema**

O passo que prova que as Pages Functions empacotam com o codec real usa valores copiados. Quando o wrangler.jsonc avançar a data ou mudar as flags (por exemplo ao adotar `global_fetch_strictly_public`, já usado em wrangler.notas-onedrive-sync.jsonc:12), o gate continua validando o bundle com o runtime antigo, diferente do que o deploy publica, sem nenhum aviso.

**Correção necessária (passo a passo, linha a linha)**

1) validate-pull-request.yml:153-154: substitua por:
```yaml
      - name: Bundle administrative Pages Functions with the actual codec
        run: |
          set -euo pipefail
          date="$(node -p "JSON.parse(require('node:fs').readFileSync('wrangler.jsonc','utf8')).compatibility_date")"
          mapfile -t flags < <(node -p "JSON.parse(require('node:fs').readFileSync('wrangler.jsonc','utf8')).compatibility_flags.join('\\n')")
          ./node_modules/.bin/wrangler pages functions build --outdir node_modules/.cache/photo-pages-build --compatibility-date "$date" --compatibility-flags "${flags[@]}"
```
(wrangler.jsonc já é lido com `JSON.parse` em deploy-cloudflare-pages.yml:183 e em tests/collector/production-bindings.test.ts:16, então é JSON puro).
2) Atualize o blob fixado em tests/gradebook/integration/final-1-documentation.test.ts:202-204 com o valor de `git hash-object .github/workflows/validate-pull-request.yml` depois da edição. As asserções das linhas 195-201 continuam válidas.
3) Validação: actionlint, `npx vitest run tests/gradebook/integration/final-1-documentation.test.ts` e o job "Build and runtime checks" verde no PR.

**Ganho**

O gate passa a validar com a mesma configuração de runtime da produção, com uma única fonte de verdade para data e flags.

**Risco / cuidados da correção**

Baixo. Exige atualizar o hash fixado no teste de documentação, que é intencional.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. validate-pull-request.yml:154 repete `--compatibility-date 2026-08-24 --compatibility-flags nodejs_compat`, copiados de wrangler.jsonc:4-5. O blob atual (`git hash-object`) é c575634fb58dcdb9099edf00f1cfa94dc90ccf88, igual ao fixado em tests/gradebook/integration/final-1-documentation.test.ts:202-204, então o ajuste do hash é necessário e está previsto. Conferi no wrangler 4.156.2: `pages functions build` usa o config só para o nodejsCompatMode (`args.compatibilityDate ?? config2?.compatibility_date`), mas `isNavigatorDefined` e `shouldCheckFetch` usam apenas os argumentos. Por isso a solução correta é ler os valores do wrangler.jsonc e passá-los como argumentos, e não simplesmente removê-los. wrangler.jsonc é JSON puro (já lido com JSON.parse em deploy-cloudflare-pages.yml:183 e nos testes). Severidade baixa correta.

</details>

---

### MAN-015 · BAIXA · .sonarcloud.properties apresenta como efetivas supressões que a análise automática ignora, e sonar.sources omite configs com cabeçalhos de segurança

| Campo | Valor |
|---|---|
| Local | [`.sonarcloud.properties:8-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.sonarcloud.properties#L8-L43) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`.sonarcloud.properties:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.sonarcloud.properties#L8)<br>[`docs/sonar-limpeza.md:68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/sonar-limpeza.md#L68) |

**Evidência**

`````
.sonarcloud.properties:23: sonar.issue.ignore.multicriteria=plsqlLiteral,plsqlExists,asyncPort,awaitLoopTs,awaitLoopJs (e as linhas 24-43).
O próprio projeto registrou em docs/sonar-limpeza.md:68: "sonar.issue.ignore.multicriteria NÃO vale na análise automática. O .sonarcloud.properties só aceita sonar.sources, sonar.exclusions, ... e sonar.cpd.exclusions ... O bloco no .sonarcloud.properties fica como registro do motivo."
Linha 8 (sonar.sources) não inclui vite.admin-preview.config.ts (middleware que serve arquivos locais), vite.public-demo.config.ts (cabeçalhos e CSP da demo), wrangler.notas-onedrive-sync.jsonc, wrangler.public-demo.jsonc nem adm-preview.html, embora inclua os equivalentes vite.config.ts e wrangler.student-portal.jsonc.
`````

**Problema**

As linhas 21-43 configuram sonar.issue.ignore.multicriteria para plsql:S1192/S1138 (**/*.sql), typescript:S7503 e typescript/javascript:S9382 (**/*), com comentários que descrevem a supressão como vigente. O projeto já registrou que esse parâmetro NÃO vale na análise automática: docs/sonar-limpeza.md:68 diz que o arquivo só aceita sonar.sources, sonar.exclusions, sonar.inclusions, sonar.tests e sonar.cpd.exclusions, e que as 5 regras foram cadastradas na tela do SonarCloud em 24/10/2026. O mesmo trecho decide manter o bloco 'como registro do motivo', mas nada no arquivo avisa que ele é inerte. Quem editar o bloco achando que muda a análise, ou quem procurar ali onde as regras são silenciadas, conclui errado. Além disso, sonar.sources (linha 8) lista os arquivos de configuração um a um e deixou de fora vite.admin-preview.config.ts, vite.public-demo.config.ts (CSP e cabeçalhos da demo pública), wrangler.notas-onedrive-sync.jsonc, wrangler.public-demo.jsonc e adm-preview.html. Esses arquivos ficam fora do Quality Gate, inclusive da detecção de segredos, enquanto os equivalentes vite.config.ts, vite.student-portal.config.ts e wrangler.student-portal.jsonc são analisados.

**Correção necessária (passo a passo, linha a linha)**

1) .sonarcloud.properties, antes da linha 21, acrescentar um aviso, preservando o bloco como registro (decisão de docs/sonar-limpeza.md:68): '# ATENÇÃO: a análise automática do SonarQube Cloud ignora sonar.issue.ignore.multicriteria. As regras abaixo valem porque foram cadastradas na tela (Administration > Analysis Scope > Ignore Issues on Multiple Criteria) em 24/10/2026; este bloco é só o registro do motivo (docs/sonar-limpeza.md:68).'. Se o responsável preferir enxugar, a alternativa é trocar as linhas 21-43 por esse comentário, já que o motivo detalhado está em docs/sonar-limpeza.md:36-38 e :68.
2) .sonarcloud.properties:8, ANTES: ...,wrangler.student-portal.jsonc,wrangler.student-portal-edge.jsonc → DEPOIS: ...,wrangler.student-portal.jsonc,wrangler.student-portal-edge.jsonc,vite.admin-preview.config.ts,vite.public-demo.config.ts,wrangler.notas-onedrive-sync.jsonc,wrangler.public-demo.jsonc,adm-preview.html
3) Opcional, decisão do responsável: na tela do SonarCloud, restringir as supressões de S9382/S7503 aos diretórios revisados em 23-24/10/2026, em vez de **/*, para que novos 'await em laço' voltem a ser apontados.
4) Validar pela análise do próprio PR: os novos arquivos aparecem em Code e as supressões continuam valendo. Eventuais issues novas nesses arquivos devem ser tratadas antes do merge, pois falha do Quality Gate bloqueia (AGENTS.md, Revisão automática).

**Ganho**

A configuração versionada passa a refletir a análise real, e mais arquivos com política de segurança entram no Quality Gate.

**Risco / cuidados da correção**

Baixo: novos arquivos analisados podem abrir algumas issues no Quality Gate do PR.

<details><summary>Notas da verificação</summary>

Verificador: Real, mas a correção apaga sem discutir um registro mantido de propósito: docs/sonar-limpeza.md:68 diz 'O bloco no .sonarcloud.properties fica como registro do motivo'. O defeito verificável é que o próprio arquivo apresenta as regras como efetivas (comentários das linhas 21-22, 29-32 e 36-39) e não avisa que a análise automática as ignora. A omissão de fontes também foi confirmada: vite.admin-preview.config.ts (middleware que serve fotos locais de prévia), vite.public-demo.config.ts (CSP da demo), wrangler.notas-onedrive-sync.jsonc, wrangler.public-demo.jsonc e adm-preview.html existem e não estão em sonar.sources:8, enquanto os equivalentes vite.config.ts e wrangler.student-portal.jsonc estão.

</details>

---

### MAN-016 · BAIXA · Preview local do ADM duplica a rota de importação e diverge da produção (sem actor, sem filtro de alunos fora da Relação, status sempre 200)

| Campo | Valor |
|---|---|
| Local | [`build/adm-preview-gradebook-v1.ts:161-206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/adm-preview-gradebook-v1.ts#L161-L206) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`functions/api/gradebook/import-persistence.ts:120-188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L120-L188)<br>[`functions/api/gradebook/import-persistence.ts:199-213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L199-L213) |

**Evidência**

`````ts
Linhas 161-201: `persistImport` reimplementa a rota, chamando `createGradebookImportService(observer.wrap(database), observer)` com dois argumentos (linhas 194-199) e devolvendo sempre `reply(await service.execute(payload))` com status 200 (linha 200). A rota real, functions/api/gradebook/import-persistence.ts:120-188, passa `session.oid` como actor (165), aplica `dropUnboundStudentsV1` e `holdManualNameMismatchesV1` (158-162), anexa avisos (`withUnboundWarningsV1`), mapeia o status por estado (`statusFor`, 85-99: 409/400/403/503) e exige origem e sessão (`enforceOfficialOrigin`, `enforceWriteOrigin`, `requireAuth`, `authorizeGradebookRuntimeV1(session, ['importacao'])`, 128-131). A própria `handle` já lê o banco de `env.GRADEBOOK_DATABASE` (147), exatamente o que o preview fornece (linha 159).
`````

**Problema**

O preview diz servir "from the real route handlers" (linhas 6-9), mas a importação, o fluxo mais sensível, roda por um caminho paralelo. Uma planilha com aluno fora da Relação ou com nome divergente se comporta de um jeito no preview e de outro em produção, e erros 4xx aparecem como 200. A depuração local de importação fica enganosa, e qualquer mudança na rota precisa ser replicada à mão aqui (40 linhas duplicadas).

**Correção necessária (passo a passo, linha a linha)**

1) functions/api/gradebook/import-persistence.ts: exporte o núcleo existente sem mudar o comportamento. Renomeie `async function handle(` (linha 120) para `export async function handleGradebookImportPersistenceV9(` e atualize a chamada da linha 213. Exporte também uma fábrica `export function createImportObservationV1(): ImportObservationV1 { return { observer: null, operation: null, outcome: null, handlerMs: null, payloadBytes: null, offerCount: null, lifecycleCompleted: false }; }` e use-a em `onRequest` (linhas 199-207).
2) build/adm-preview-gradebook-v1.ts: apague as linhas 161-201 (carregamento de import-service, observer e transport, mais `persistImport`) e as linhas 205-206. Dentro de `createBackend`, depois da linha 154, acrescente:
```ts
  const importRoute = await load('/functions/api/gradebook/import-persistence.ts');
  const importHandler = importRoute.handleGradebookImportPersistenceV9 as (
    request: Request, env: unknown, afterCommit: () => void, observation: unknown,
  ) => Promise<Response>;
  const observation = importRoute.createImportObservationV1 as () => unknown;
```
Em `handle`, antes do laço da linha 229, acrescente: `if (pathname === '/api/gradebook/import-persistence') return importHandler(request(), env, () => undefined, observation());`. O `request()` já leva Origin e o cookie selado com papel ADMINISTRADOR, então a autorização real é exercida.
3) Testes: não há teste do preview (`grep -rn adm-preview tests` vazio). Confira manualmente com `npm run dev:admin-preview` importando uma planilha sintética com um aluno fora da Relação: o aviso precisa aparecer igual ao de produção.
4) Validação: `npm run typecheck` e `npm run lint`.

**Ganho**

Cerca de 40 linhas a menos e um preview fiel à produção na importação, sem lógica de rota mantida em dois lugares.

**Risco / cuidados da correção**

Baixo. Só exporta funções já existentes da rota; produção continua passando por `onRequest`.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. build/adm-preview-gradebook-v1.ts:161-201 reimplementa a rota. Chama `createGradebookImportService(observer.wrap(database), observer)` sem actor (linhas 194-199), não aplica `dropUnboundStudentsV1`/`holdManualNameMismatchesV1`/`withUnboundWarningsV1` (rota real: functions/api/gradebook/import-persistence.ts:160-176) e devolve 200 para `invalid-request` (linha 184) e para qualquer estado do serviço (linha 200), enquanto a rota real usa `statusFor` (84-100). O comentário das linhas 161-162 diz que a rota "abre a binding de produção", mas o núcleo `handle` (120-195) lê `env.GRADEBOOK_DATABASE` (linha 148), que o preview já fornece (linha 159). Só `onRequest` abre o PROD_DB, via `withOfficialGradebookDatabaseV1` (209). Exportar `handle` mantém produção igual. Hoje nenhum arquivo de functions/ exporta outros símbolos além de onRequest; o Pages ignora exports que não são handlers. É ferramenta só local, então o ganho é de fidelidade e de deduplicação, com severidade baixa correta.

</details>

---

### MAN-017 · BAIXA · Falhas 5xx dos Pages Functions dedicados ficam sem causa e sem correlationId nos logs, e a falha ao agendar a releitura é engolida

| Campo | Valor |
|---|---|
| Local | [`functions/api/platform/bootstrap.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/platform/bootstrap.ts#L25-L35) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`functions/api/gradebook/import-diagnostics.ts:224-225`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L224-L225)<br>[`functions/api/gradebook/import-persistence.ts:184-189`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L184-L189)<br>[`functions/api/gradebook/import-persistence.ts:247-248`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L247-L248)<br>[`functions/api/gradebook/audit-treatment.ts:51-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L51-L53)<br>[`functions/api/student-photos/[[path]].ts:8-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/student-photos/%5B%5Bpath%5D%5D.ts#L8-L21) |

**Evidência**

`````ts
bootstrap.ts:25-35: no catch, erro inesperado vira 503 com `{ error: 'Platform bootstrap unavailable', correlationId }` e NENHUM console.* — o correlationId mostrado ao usuário não existe em log algum.
import-diagnostics.ts:224-225 `console.error(JSON.stringify({ message: 'gradebook_import_diagnostics_failed' }));`
import-persistence.ts:247-248 `console.error(JSON.stringify({ message: 'gradebook_relational_import_failed' }));`
audit-treatment.ts:51-53 idem — nenhum registra error.message, caminho ou correlação.
import-persistence.ts:184-189: `waitUntil(Promise.resolve().then(() => sync.handle(actor, { action: 'reread-year', year: sent.ano })).catch(() => undefined));` — falha da releitura das planilhas após aplicar a Relação é descartada em silêncio.
functions/api/student-photos/[[path]].ts:8-21 também descarta o erro sem log.
Contraste: functions/[[path]].ts:550-558 registra correlationId, path e error.message.
`````

**Problema**

Quando o bootstrap do Centro, a importação ou os diagnósticos falham com 5xx, o log não diz o motivo nem permite ligar o relato do usuário ao evento: bootstrap.ts:25-35 mostra `{ error: 'Platform bootstrap unavailable', correlationId }` sem nenhum console.*, e import-diagnostics.ts:224-225 / import-persistence.ts:247-248 registram só 'gradebook_import_diagnostics_failed' / 'gradebook_relational_import_failed'. Em import-persistence.ts:184-189 a falha da chamada ao serviço notas-onedrive-sync para reler o ano após aplicar a Relação é descartada; os alunos novos só recebem as notas das planilhas na verificação noturna seguinte, sem nenhum registro do atraso. functions/api/student-photos/[[path]].ts:8-21 também devolve 503 sem log. O padrão correto já existe em functions/[[path]].ts:550-558.

**Correção necessária (passo a passo, linha a linha)**

1. functions/api/platform/bootstrap.ts:25-31: depois de calcular status e antes do return, acrescentar:
  if (status >= 500) console.error(JSON.stringify({ message: 'platform_bootstrap_failed', correlationId, error: error instanceof Error ? error.message.slice(0, 200) : 'unknown' }));
2. functions/api/gradebook/import-diagnostics.ts:224-225 → `console.error(JSON.stringify({ message: 'gradebook_import_diagnostics_failed', error: error instanceof Error ? error.message.slice(0, 200) : 'unknown' }));`; mesmo padrão em functions/api/gradebook/import-persistence.ts:247-248 e, se a rota continuar, em functions/api/gradebook/audit-treatment.ts:51-53 (usar `cause`). Nunca registrar o corpo do pedido nem dados de alunos.
3. functions/api/gradebook/import-persistence.ts:188 → `.catch((cause: unknown) => console.warn(JSON.stringify({ message: 'gradebook_relation_reread_failed', year: sent.ano, error: cause instanceof Error ? cause.message.slice(0, 200) : 'unknown' })))`.
4. functions/api/student-photos/[[path]].ts:8 → `} catch (error) { console.error(JSON.stringify({ message: 'student_photos_runtime_failed', error: error instanceof Error ? error.message.slice(0, 200) : 'unknown' })); return Response.json(...)` mantendo a resposta atual.
Testes: nos testes existentes dessas rotas, usar vi.spyOn(console, 'error'/'warn') num caso de 5xx e conferir o JSON (message e presença de error/correlationId), sem dados pessoais.
Validação: `npm run verify`; após publicar, conferir nos logs do Pages um evento de teste com correlationId.

**Ganho**

Falhas reais passam a ser diagnosticáveis pelo monitoramento existente, sem custo e sem expor dados.

**Risco / cuidados da correção**

Muito baixo; cuidar para registrar só a mensagem do erro (truncada), nunca o payload.

<details><summary>Notas da verificação</summary>

Verificador: As lacunas de log existem: bootstrap.ts:25-35 devolve um correlationId ao usuário sem registrar nada; import-diagnostics.ts:224-225, import-persistence.ts:247-248 e audit-treatment.ts:51-53 registram só um nome de evento, sem mensagem, caminho ou correlação; import-persistence.ts:184-189 descarta com `.catch(() => undefined)` a falha da chamada de releitura; functions/api/student-photos/[[path]].ts:8 descarta o erro. Contraste: functions/[[path]].ts:550-558 registra correlationId, path e mensagem. Ajustes: (a) categoria é manutenção/observabilidade, não bug; (b) a consequência da releitura foi exagerada: 'reread-year' só agenda a releitura no Durable Object (server/gradebook/onedrive-sync/sync-coordinator-v1.ts:483-485, :810-815) e a verificação noturna diária pede releitura completa de todos os arquivos (:410-418, :1011-1015), então uma falha não deixa o aluno sem notas para sempre, apenas atrasa até a noite seguinte sem rastro; (c) audit-treatment.ts só entra se a rota não for retirada (achado 1).

</details>

---

### MAN-018 · BAIXA · README das migrations do Banco desatualizado (0003–0014, fuso America/Sao_Paulo, sem 0015/0016/0018) e cabeçalhos 'candidato' em migrations já aplicadas

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/README.md:28-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/README.md#L28-L34) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`migrations/gradebook-simplified/0014_function_execute_hardening_v1.sql:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0014_function_execute_hardening_v1.sql#L1)<br>[`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L1)<br>[`migrations/gradebook-simplified/0016_reconciliation_year_reset_v1.sql:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0016_reconciliation_year_reset_v1.sql#L1)<br>[`migrations/gradebook-simplified/README.md:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/README.md#L20)<br>[`migrations/gradebook-simplified/README.md:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/README.md#L28)<br>[`migrations/collector/0001_device_authorization.sql:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0001_device_authorization.sql#L1)<br>[`migrations/collector/0002_pending_pairings.sql:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0002_pending_pairings.sql#L1)<br>[`migrations/collector/0004_frequency_bridge_v2.sql:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0004_frequency_bridge_v2.sql#L2)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:73-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L73-L102) |

**Evidência**

`````md
README.md:32-34: 'As extensões correntes `0003` a `0014` são aplicadas em ordem, somente sobre um schema já conferido contra a baseline.' A lista de arquivos (README.md:5-22) para na 0014. As seções seguintes cobrem 0017, 0019, 0020, 0021 e 0022, mas não descrevem 0015, 0016, 0018 nem current_cross_schema_indexes_v1.sql. 0014:1: `-- #1128 / #1249 — CANDIDATO NAO APLICADO.`, enquanto README.md:20 diz '**APLICADA E POSTFLIGHT VERIFICADO (05/10/2026)**'. 0015:1: `-- #1269 / #1276. Candidate only. Apply once after explicit production authorization.` e 0016:1: `-- #1269 / #1276. Candidate, apply once after core 0015 and Portal 0025.`, mas as tabelas e funções existem em produção (snapshot: student_reconciliation_scope_v1, reset_reconciliation_state_v1). O mesmo acontece no coletor: collector/0001:1 `-- Candidate migration only.`, 0002:1 `-- Candidate only.`, 0004:2 `-- Candidate only;`. README.md:28: 'Manter timezone de operação America/Sao_Paulo', enquanto o padrão da escola é America/Bahia.
`````

**Problema**

README.md:32-34 diz que 'as extensões correntes 0003 a 0014 são aplicadas em ordem', e a lista de arquivos (README.md:5-22) termina na 0014. As seções seguintes cobrem 0017, 0019, 0020, 0021 e 0022, mas não descrevem 0015, 0016 e 0018 (a conciliação, que roda num plano separado depois do Portal 0025: GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 em server/gradebook/recovery/current-gradebook-schema-v1.ts:96-102) nem current_cross_schema_indexes_v1.sql. README.md:28 manda 'manter timezone de operação America/Sao_Paulo', mas migrations/attendance/0024_school_time_zone_bahia_v2.sql:1-3 mudou o padrão do banco para America/Bahia por decisão do responsável. Hoje os dois fusos têm o mesmo deslocamento, mas a referência induz configuração errada se o horário de verão voltar. Os cabeçalhos de migrations aplicadas ainda dizem 'CANDIDATO NAO APLICADO' (0014:1, contra README.md:20, que a dá como aplicada) ou 'Candidate only' (0015:1, 0016:1; collector/0001:1, 0002:1, 0004:2). Uma reaplicação acidental de 0015 ou 0016 falharia no primeiro CREATE com rollback, então o efeito é confusão operacional, não dano.

**Correção necessária (passo a passo, linha a linha)**

Alterar só documentação. NÃO editar os cabeçalhos das migrations aplicadas: docs/infra/supabase-reconciliation/migration-map.json registra para elas git_blob_sha1 e canonical_sql_sha256 iguais ao statement do ledger (certeza H; ex.: REPORT.md:157 para a 0014), e mudar um byte invalida essa evidência.
1) migrations/gradebook-simplified/README.md:32-34. ANTES: 'As extensões correntes `0003` a `0014` são aplicadas em ordem, somente sobre um schema já conferido contra a baseline.' DEPOIS: 'As extensões `0003`–`0022` estão aplicadas em produção. O replay do Banco (GRADEBOOK_CURRENT_SCHEMA_PLAN_V1) usa `0003`–`0014`, `0017`, `0019`, `0021`, `0022` e `current_cross_schema_indexes_v1.sql`; a conciliação (`0015`, `0016`, `0018`, `0020`) depende do Portal `0025` e segue GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1.'
2) README.md:5-22: acrescentar uma linha para `0015_student_reconciliation_v1.sql`, uma para `0016_reconciliation_year_reset_v1.sql`, uma para `0018_smecel_only_source_v1.sql` e uma para `current_cross_schema_indexes_v1.sql` (este último não é migration de produção, conforme seu próprio cabeçalho, l.4-7).
3) README.md:28: ANTES 'Manter timezone de operação America/Sao_Paulo por configuração autorizada', DEPOIS 'O fuso padrão do banco é America/Bahia (migrations/attendance/0024_school_time_zone_bahia_v2.sql)'.
4) Acrescentar ao README uma frase dizendo que cabeçalhos 'Candidate'/'CANDIDATO NAO APLICADO' registram o momento da autoria e que o estado aplicado está nas seções deste README e em docs/infra/supabase-reconciliation/REPORT.md. Pôr nota equivalente para o coletor em migrations/README.md, que já existe; não há README em migrations/collector.
Validação: conferir os links do README e rodar `npm run verify`. Nenhum teste lê migrations/gradebook-simplified/README.md (grep).

**Ganho**

Menos risco de reaplicação equivocada e documentação coerente com o estado real e com o padrão de fuso do projeto.

**Risco / cuidados da correção**

Nenhum na execução: muda só documentação e comentários.

<details><summary>Notas da verificação</summary>

Verificador: A deriva de documentação procede: README.md:32-34 fala em '0003 a 0014'; a lista de arquivos (5-22) para na 0014; 0015, 0016, 0018 e current_cross_schema_indexes_v1.sql não são descritos; README.md:28 cita America/Sao_Paulo, embora migrations/attendance/0024_school_time_zone_bahia_v2.sql tenha passado o padrão do banco para America/Bahia; e há cabeçalhos 'Candidate/CANDIDATO NAO APLICADO' em migrations aplicadas. Ajustes: (1) o risco de reaplicação está exagerado, porque 0015 e 0016 rodam dentro de BEGIN/COMMIT e falham no primeiro CREATE com rollback, sem dano; o risco real é confusão; (2) não se deve editar os cabeçalhos de migrations aplicadas, porque docs/infra/supabase-reconciliation/migration-map.json registra para elas SHA256 igual ao statement do ledger (certeza H, ex.: REPORT.md:157 para a 0014), e qualquer byte alterado invalida essa evidência; (3) o teste citado na validação (final-1-documentation.test.ts) cobre docs/gradebook, não este README.

</details>

---

### MAN-019 · BAIXA · O ledger de migrations/student-portal/README.md diz que a 0025 é 'candidata, não aplicada', mas ela está em produção e a 0033, já aplicada, depende dela

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/README.md:33-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/README.md#L33-L55) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`migrations/student-portal/README.md:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/README.md#L41)<br>[`scripts/ci/gradebook-postgres-gate-v1.ts:266-283`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/gradebook-postgres-gate-v1.ts#L266-L283)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:95-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L95-L102) |

**Evidência**

`````md
README.md:33: "`0025_reconciliation_credentials_v1.sql` | #1269 / contrato #1276: candidata, não aplicada em produção. ... Execução produtiva exige autorização posterior."
README.md:41: "`0033_reconciliation_cleanup_idle_v1.sql` | ... Depende da 0025. Aplicada como `20261109110837`".
O snapshot de produção traz student_portal.reconciliation_birth_v1 com 383 linhas, o papel NOLOGIN student_reconciliation_bridge_v1 e as funções apply_reconciliation_credentials_v1 e cleanup_reconciliation_pending_v1, chamadas a cada 10 min por scheduled-v1.ts:40-41.
README.md:55 descreve o EXECUTE de gradebook_app como 'exactly on' 7 funções 'across the current 0001–0015 chain'. O gate scripts/ci/gradebook-postgres-gate-v1.ts:273-282 já espera também apply/clear_reconciliation_credentials_v1, reconciliation_credential_counts_v1, reconciliation_accounts_v1, reconciliation_revision_v1 e reset_reconciliation_state_v1.
`````

**Problema**

O ledger é a referência operacional das migrations do Portal e se contradiz: marca como não aplicada a migration de que depende outra registrada como aplicada, e lista um conjunto de permissões de gradebook_app que não é mais o atual. Isso induz a decisões erradas de operação: tratar a reconciliação como inativa, ou tentar aplicar a 0025, que falharia por CREATE TABLE duplicado.

**Correção necessária (passo a passo, linha a linha)**

1) README.md:33: trocar 'candidata, não aplicada em produção ... Execução produtiva exige autorização posterior.' por 'aplicada em produção como `<versão>`'. O número da versão deve ser lido pelo responsável em supabase_migrations.schema_migrations, consulta só de leitura. Manter a descrição do conteúdo.
2) README.md:55: atualizar a lista de EXECUTE de gradebook_app para a cadeia atual (0001–0035 mais gradebook 0016), acrescentando as 6 funções da reconciliação, igual a scripts/ci/gradebook-postgres-gate-v1.ts:266-283.
3) Opcional: nas linhas 36, 39, 40, 42 e 43 (0028, 0031, 0032, 0034, 0035), registrar 'Aplicada como …' quando o responsável confirmar.
Não há código a alterar; validar relendo o ledger contra o catálogo de produção.

**Ganho**

O ledger volta a ser confiável para operação e auditoria das migrations do Portal.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: migrations/student-portal/README.md:33 afirma que a 0025 é 'candidata, não aplicada em produção ... Execução produtiva exige autorização posterior'. Na mesma tabela, a linha 41 registra a 0033 como 'Depende da 0025. Aplicada como `20261109110837`'. O snapshot de produção mostra reconciliation_birth_v1 com 383 linhas, o papel NOLOGIN student_reconciliation_bridge_v1 e as funções apply/cleanup/clear_reconciliation_*. A linha 55 descreve o EXECUTE de gradebook_app 'across the current 0001–0015 chain' e não inclui as funções concedidas depois (0025:483 e gradebook-simplified/0016:29), que o gate já espera em scripts/ci/gradebook-postgres-gate-v1.ts:272-283. O ledger afirma positivamente algo falso. A correção é só de documentação, sem risco, e a leitura da versão em supabase_migrations.schema_migrations é só leitura. A severidade baixa é adequada.

</details>

---

### MAN-020 · BAIXA · O workflow collector-auth-trial reexecuta em todo PR do coletor uma prova fixa das migrations 0001–0003, já imutáveis por hash, sem cobrir a cadeia atual

| Campo | Valor |
|---|---|
| Local | [`scripts/ci/collector-auth-trial/run.mjs:9-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/collector-auth-trial/run.mjs#L9-L207) |
| Categoria | ci-cd |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`scripts/ci/collector-auth-trial/peer-fixture-v1.ts:1-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/collector-auth-trial/peer-fixture-v1.ts#L1-L40)<br>[`.github/workflows/collector-auth-trial.yml:1-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/collector-auth-trial.yml#L1-L53)<br>.gitattributes:4<br>[`docs/infra/COLLECTOR_AUTH_PREPARATION.md:112-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/COLLECTOR_AUTH_PREPARATION.md#L112-L113)<br>[`migrations/collector/0005_retention_v2.sql:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0005_retention_v2.sql#L6)<br>[`migrations/collector/0012_runtime_role_timeouts_v1.sql:9-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0012_runtime_role_timeouts_v1.sql#L9-L11)<br>[`migrations/collector/0014_runtime_connection_headroom_v1.sql:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0014_runtime_connection_headroom_v1.sql#L9) |

**Evidência**

`````js
run.mjs:129-133: AND NOT rolbypassrls AND rolconnlimit=5 ... FROM pg_authid WHERE rolname='collector_runtime'
run.mjs:135-139: SELECT count(*) FROM pg_db_role_setting WHERE setrole=... → '0'
run.mjs:145: assert.equal(runtimeGrants(), '12');
run.mjs:166-172: nenhum privilégio 'DELETE' em collector_auth → '0'
run.mjs:224-231 grava como evidência runtime_role_exact_twelve_table_grants: true.
Migrations já aplicadas contradizem tudo isso: collector/0005_retention_v2.sql:6 GRANT DELETE ON TABLE collector_auth.challenges,collector_auth.pairings TO collector_runtime; 0006_pairing_rate_v1.sql:13 GRANT SELECT, INSERT, UPDATE, DELETE ON collector_auth.pairing_rate_v1; 0012_runtime_role_timeouts_v1.sql:9-11 ALTER ROLE collector_runtime SET statement_timeout/lock_timeout/idle...; 0014_runtime_connection_headroom_v1.sql:9 CONNECTION LIMIT 8. O snapshot de produção confirma connlimit 8 e statement_timeout 10s.
scripts/ci/collector-auth-trial/peer-fixture-v1.ts (40 linhas) não aparece em nenhum workflow, script de package.json ou teste. Só é citado em .gitattributes:4 e docs/infra/COLLECTOR_AUTH_PREPARATION.md:112; deadcode-unused.txt:567 traz cfgRef=false.
`````

**Problema**

.github/workflows/collector-auth-trial.yml:3-10 dispara em todo PR que toque server/collector/**, tests/collector/**, migrations/collector/** ou o próprio ensaio. O script fixa por SHA-256 os arquivos 0001, 0002 e 0003 (run.mjs:13-26), usa uma imagem fixa (postgres:17.6) e só aplica essas três migrations. Depois afirma o estado intermediário pós-0003: rolconnlimit=5 (:129-133), nenhuma configuração no papel (:135-139), 12 grants (:145 e :207) e nenhum DELETE (:166-172). Como as entradas são imutáveis, o resultado é sempre o mesmo, e cada execução não traz informação nova. O ensaio não exercita o código de server/collector que o dispara nem as migrations 0004–0018, que mudaram exatamente esses invariantes: 0005_retention_v2.sql:6 concede DELETE; 0006_pairing_rate_v1.sql:13; 0012_runtime_role_timeouts_v1.sql:9-11 define configurações no papel; 0014_runtime_connection_headroom_v1.sql:9 usa CONNECTION LIMIT 8. A cadeia completa do coletor já é aplicada em sequência por tests/attendance/native-stack-v2.integration.test.ts:146-158, e os testes de tests/collector/* também a usam. Resultado: um job com serviço PostgreSQL gasto em cada PR do coletor sem proteger nada atual, contra AGENTS.md:34, que pede para não manter laboratórios sintéticos que dupliquem a validação. peer-fixture-v1.ts não tem chamador no repositório (só .gitattributes:4 e a documentação). Ele é descrito como ferramenta de QA manual do coletor desktop (CNG via stdin), por isso deve ficar fora desta remoção, salvo confirmação.

**Correção necessária (passo a passo, linha a linha)**

1) Confirmar com o responsável, sem alterar regras, que o check 'Collector native PostgreSQL 17.6' não é obrigatório na proteção da main. O ruleset legível só exige revisão do Copilot, mas a proteção clássica devolveu 403. Se for obrigatório, a remoção depende de autorização (AGENTS.md:18).
2) Apagar .github/workflows/collector-auth-trial.yml e scripts/ci/collector-auth-trial/run.mjs. Grep confirma que só o próprio workflow os referencia, e results.json é gerado na execução.
3) Manter scripts/ci/collector-auth-trial/peer-fixture-v1.ts e .gitattributes:4, a menos que o responsável confirme que o QA CNG do coletor desktop não o usa mais. Se for confirmado: apagar o arquivo, remover '.gitattributes:4' (scripts/ci/collector-auth-trial/peer-fixture-v1.ts text eol=lf) e o parágrafo de docs/infra/COLLECTOR_AUTH_PREPARATION.md:112-113. Mantido o fixture, a pasta pode ir para scripts/qa/collector/, ajustando .gitattributes:4 e a documentação.
4) Em docs/infra/COLLECTOR_AUTH_PREPARATION.md, registrar que o ensaio 0001–0003 foi retirado e que a cobertura da cadeia está em tests/attendance/native-stack-v2.integration.test.ts e tests/collector/*.
5) Validar com npm run lint && npm run typecheck (os .mjs saem do lint) e, num PR que toque server/collector/**, conferir que o job não aparece mais e que o restante do CI fica verde.

**Ganho**

Menos CI por PR do coletor, sem evidência que contradiz produção, e um arquivo morto a menos no typecheck.

**Risco / cuidados da correção**

Baixo, desde que o check não seja obrigatório.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede: o ensaio reexecuta, em todo PR do coletor, uma prova determinística das migrations 0001–0003, já imutáveis, e não cobre a cadeia atual. Dois pontos estão exagerados ou errados. (a) A evidência não é 'enganosa sobre produção': o JSON se declara synthetic_only:true e production_connected:false (run.mjs:212-214), e o script prova o estado pós-0003, não o de produção. (b) peer-fixture-v1.ts não é código morto comprovado. docs/infra/COLLECTOR_AUTH_PREPARATION.md:112-113 o descreve como par stdin para QA manual CNG do coletor desktop, que fica fora deste repositório, e não é possível provar daqui que esse QA deixou de usá-lo. Apagá-lo exige confirmação do responsável. Também não foi possível ler a proteção clássica da main (HTTP 403); o ruleset visível só exige revisão do Copilot.

</details>

---

### MAN-021 · BAIXA · Infraestrutura comum dos scripts Entra (graphJson, UUID, baseline dos apps) copiada em 3 arquivos com comportamento divergente

| Campo | Valor |
|---|---|
| Local | [`scripts/entra/operations-audit.ts:444-467`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L444-L467) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`scripts/entra/maintenance-plan.ts:116-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-plan.ts#L116-L147)<br>[`scripts/entra/maintenance-rotate.ts:143-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L143-L172)<br>[`scripts/entra/maintenance-plan.ts:5-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-plan.ts#L5-L18)<br>[`scripts/entra/maintenance-rotate.ts:7-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L7-L21)<br>[`scripts/entra/operations-audit.ts:184-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L184-L205)<br>[`scripts/entra/validate-runtime-credential.ts:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/validate-runtime-credential.ts#L16)<br>[`.github/workflows/entra-maintenance.yml:314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L314)<br>[`.github/workflows/entra-maintenance.yml:318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L318)<br>[`tests/entra/graph-read-url-v1.test.ts:114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/graph-read-url-v1.test.ts#L114) |

**Evidência**

`````ts
operations-audit.ts:459-461
```ts
  // graphReadUrlV1 allows only fixed Graph read paths on the Graph origin.
  const response = await fetcher(graphReadUrlV1(path), init); // NOSONAR
  if (!response.ok) throw new EntraOperationsAuditError(stage, response.status);
```
(sem try/catch de transporte e sem cancelar o body)
maintenance-plan.ts:132-141 `try { response = await fetcher(graphReadUrlV1(path), init); } catch { throw new EntraMaintenancePlanError(`${stage}-transport`); }` e `await response.body?.cancel()`
maintenance-rotate.ts:151 `response = await fetcher(`${GRAPH_BASE}${path}`, {` (sem graphReadUrlV1)
tests/entra/graph-read-url-v1.test.ts:114 espera `stage: 'maintenance-app-role-assignments-transport'` para um caminho bloqueado pela allowlist.
O UUID regex aparece idêntico em plan:5, rotate:7, audit:5 e validate:16. requiredUuid em plan:110, rotate:71 e audit:438. appId e displayName de Web e Graph em plan:9-18, rotate:12-21, audit:184-205 e no workflow entra-maintenance.yml:314 e :318.
`````

**Problema**

As três cópias de graphJson se comportam de formas diferentes. (a) No operations-audit, uma falha de transporte ou timeout (AbortSignal.timeout) e a rejeição de URL pela allowlist geram erros crus, e o main (842-846) imprime só 'Entra operations audit failed unexpectedly', sem o estágio, o que dificulta o diagnóstico da auditoria diária. Além disso, o body das respostas de erro não é cancelado (461, inclusive no 403 tratado em readDelegatedGrants:510). (b) No maintenance-plan, a rejeição de destino pela allowlist sai rotulada como '-transport', um rótulo enganoso que o próprio teste consolida. (c) O maintenance-rotate, único script com PATCH, faz os GETs sem passar por graphReadUrlV1. Hoje os caminhos vêm de UUID validado, mas a proteção não é uniforme. A baseline dos apps (appId e displayName) em 4 lugares obriga a alterar todos ao recriar um App Registration.

**Correção necessária (passo a passo, linha a linha)**

Reaproveitar o módulo compartilhado que já existe, scripts/entra/graph-read-url-v1.ts (importado por plan e audit), em vez de criar um arquivo novo.
1) graph-read-url-v1.ts: exportar
```ts
export const ENTRA_UUID_V1 = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
export const ENTRA_TARGETS_V1 = { web: { appId: '78185e20-…', displayName: 'Ecossistema Escolar - Web' }, graph: { appId: '7d565352-…', displayName: 'Ecossistema Escolar - Graph Backend' } } as const;
export async function graphGetJsonV1<T>(fetcher: typeof fetch, token: string, path: string, stage: string, fail: (stage: string, status?: number) => Error): Promise<T> {
  let url: string;
  try { url = graphReadUrlV1(path); } catch { throw fail(`${stage}-url`); }
  let response: Response;
  try { response = await fetcher(url, { method: 'GET', headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, redirect: 'error', signal: AbortSignal.timeout(15_000) }); }
  catch { throw fail(`${stage}-transport`); }
  if (!response.ok) { await response.body?.cancel().catch(() => undefined); throw fail(stage, response.status); }
  try { return (await response.json()) as T; } catch { throw fail(`${stage}-invalid-json`); }
}
```
2) Substituir as cópias locais. maintenance-plan.ts:116-147 vira `const graphJson = <T>(f, t, p, s) => graphGetJsonV1<T>(f, t, p, s, (st, status) => new EntraMaintenancePlanError(st, status));`. Fazer o mesmo em operations-audit.ts:444-467 com EntraOperationsAuditError (readDelegatedGrants:510 continua funcionando, porque status 403 é preservado) e em maintenance-rotate.ts:143-172 com MaintenanceRotationError. Trocar os UUID e EXPECTED_* locais pelas constantes exportadas: plan:5-18, rotate:7-21, audit:5 e 184-205 (lá só appId e displayName; o resto da baseline do audit continua local).
3) .github/workflows/entra-maintenance.yml:6-15: incluir 'scripts/entra/graph-read-url-v1.ts' nos paths do PR, porque plan e rotate passam a depender dele.
4) Testes: tests/entra/graph-read-url-v1.test.ts:114 passa a esperar 'maintenance-app-role-assignments-url'. Acrescentar em tests/entra/operations-audit.test.ts um fetcher que rejeita com TypeError, esperando EntraOperationsAuditError com stage terminado em '-transport'.
Validação: `npx vitest run tests/entra`.

**Ganho**

Uma única implementação do GET ao Graph com erros sempre sanitizados e com estágio, body sempre liberado e allowlist aplicada inclusive no script de escrita. A baseline dos apps passa a ter uma fonte por script em vez de quatro.

**Risco / cuidados da correção**

Baixo e médio só nos rótulos de estágio: dois testes mudam de expectativa. O workflow não depende do texto do estágio.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Há três cópias de graphJson com comportamentos diferentes: (a) operations-audit.ts:444-467 não captura erro de transporte ou de allowlist (linha 459), então o main (840-848) imprime só 'failed unexpectedly', sem estágio, e não cancela o body em respostas não-ok (461); (b) maintenance-plan.ts:132-137 rotula a rejeição de graphReadUrlV1 como '-transport', e o teste consolida isso (tests/entra/graph-read-url-v1.test.ts:114); (c) maintenance-rotate.ts:151 monta a URL direto, sem graphReadUrlV1. O UUID regex aparece em plan:5, rotate:7, audit:5 e validate:16, e o requiredUuid em plan:110, rotate:71 e audit:438. Os appIds se repetem em plan:9-18, rotate:12-21, audit:184-205 e workflow:314/318. A correção reaproveita o módulo existente, sem camada nova, conforme o AGENTS.md. O caminho /applications/{uuid}?$select=... do rotate passa na allowlist (READ_PATHS linha 5), e o PATCH continua fora dela, como deve ser. A observação sobre os paths do PR também procede e já é uma lacuna atual: maintenance-plan.ts importa graph-read-url-v1.ts, mas esse arquivo não está nos paths de entra-maintenance.yml:6-15. Severidade baixa é adequada.

</details>

---

### MAN-022 · BAIXA · Validador de credencial reimplementa o parser do runtime com regra de data mais frouxa, apesar de o teste dizer que usa 'the production runtime parser'

| Campo | Valor |
|---|---|
| Local | [`scripts/entra/validate-runtime-credential.ts:50-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/validate-runtime-credential.ts#L50-L78) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`server/auth/technical-identity.ts:17-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/technical-identity.ts#L17-L22)<br>[`server/auth/client-assertion.ts:3-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/client-assertion.ts#L3-L40)<br>[`tests/entra/validate-runtime-credential.test.ts:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/validate-runtime-credential.test.ts#L38)<br>[`tests/entra/validate-runtime-credential.test.ts:62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/validate-runtime-credential.test.ts#L62)<br>[`.github/workflows/entra-maintenance.yml:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L84) |

**Evidência**

`````ts
scripts/entra/validate-runtime-credential.ts:72-73 `typeof createdAt !== 'string' ||\n    !Number.isFinite(Date.parse(createdAt))`
server/auth/technical-identity.ts:17-22 `const rotatedCredentialSchema = z.object({ privateKeyPkcs8: z.string().min(256), certificateThumbprint: z.string().min(20), keyId: z.string().uuid(), createdAt: z.string().datetime() });`
Verificado com o zod 4 do projeto: '2026-11-25T12:00:00+00:00' resulta em zod=false e Date.parse finito=true. 'Nov 25 2026' também resulta em zod=false e Date.parse finito=true.
tests/entra/validate-runtime-credential.test.ts:38 `it('validates the exact Web slot through the production runtime parser and token request'`
As linhas 88-138 duplicam server/auth/client-assertion.ts:3-40 (pemToBytes e createClientAssertion). As linhas 118-120 copiam de novo bytes que pemToBytes (linha 92) já devolveu numa cópia própria.
`````

**Problema**

A etapa 'prove exact runtime slot' do workflow serve para garantir que a credencial gravada no secret do Pages será aceita pelo runtime. Só que o validador não usa o schema do runtime: aceita qualquer createdAt que Date.parse entenda, enquanto o runtime exige ISO UTC com 'Z' (z.string().datetime()). Se o formato de createdAt mudar algum dia (hoje vem de toISOString via certificate-validity), o validador aprova, o workflow grava o secret e o runtime descarta o slot como 'invalid'. O título do teste afirma que o parser de produção é usado, o que não é verdade, e por isso a divergência fica escondida. A assinatura do client assertion também está duplicada, com outra decodificação de PEM (Buffer em vez de atob).

**Correção necessária (passo a passo, linha a linha)**

Restrição: o job validate-definition (.github/workflows/entra-maintenance.yml:84) importa o script sem `npm ci`. Por isso não dá para importar zod nem server/auth/client-assertion.ts, que tem import sem extensão ('./base64url').
1) scripts/entra/validate-runtime-credential.ts:72-73. Alinhar a regra ao zod.
ANTES: `typeof createdAt !== 'string' || !Number.isFinite(Date.parse(createdAt))`
DEPOIS: `typeof createdAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u.test(createdAt) || !Number.isFinite(Date.parse(createdAt))`
2) Linhas 88-93 e 118-120. Tipar `function pemToBytes(pem: string): Uint8Array<ArrayBuffer>` e passar `pemToBytes(...)` direto para importKey, removendo `stablePrivateKeyBytes` (118-120).
3) tests/entra/validate-runtime-credential.test.ts: trocar os títulos das linhas 38 e 62 ('through the production runtime parser') por uma descrição verdadeira. Acrescentar um caso com createdAt '2026-09-19T13:00:00+00:00' esperando ExactRuntimeLocalError com kind 'credential'.
4) Opcional, em issue própria: mover `pemToBytes` e o montador do JWT para um módulo sem dependências, com imports .ts explícitos, compartilhado por server/auth/client-assertion.ts e pelo script.
Validação: `npx vitest run tests/entra/validate-runtime-credential.test.ts` e o job validate-definition do entra-maintenance.yml, que importa o script sem dependências.

**Ganho**

O validador passa a rejeitar exatamente o que o runtime rejeitaria, o que elimina um caminho latente para gravar no Pages uma credencial que o runtime descarta. Remove também uma cópia redundante de buffer e um teste com título enganoso.

**Risco / cuidados da correção**

Baixo: o formato produzido hoje (toISOString) continua aceito.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. validate-runtime-credential.ts:72-73 aceita qualquer createdAt que Date.parse entenda, enquanto o runtime usa `createdAt: z.string().datetime()` (server/auth/technical-identity.ts:21). Testei com o zod 4.6.7 do projeto: '2026-11-25T12:00:00+00:00' e 'Nov 25 2026' resultam em zod=false e Date.parse finito. Os títulos dos testes nas linhas 38 e 62 afirmam usar 'the production runtime parser', o que não é verdade. Hoje createdAt vem de toISOString (certificate-validity.ts:38), por isso o risco é latente e a severidade baixa é adequada. A restrição citada é real: o job validate-definition importa o script sem npm ci (entra-maintenance.yml:84), e client-assertion.ts:1 importa './base64url' sem extensão. A cópia redundante (118-120) também existe, porque `new Uint8Array(decoded)` na linha 92 já cria um buffer próprio. Ressalva mínima: regex mais Date.parse ainda aceita datas impossíveis como 2026-02-30, que o zod rejeita. É uma diferença irrelevante na prática e não invalida a correção.

</details>

---

### MAN-023 · BAIXA · Guarda de Hyperdrive do deploy não verifica o COLLECTOR_DB e só emite aviso quando a origem não é o papel de menor privilégio

| Campo | Valor |
|---|---|
| Local | [`scripts/hyperdrive-production-v1.ts:4-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/hyperdrive-production-v1.ts#L4-L165) |
| Categoria | ci-cd |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C07 |
| Outros locais | [`.github/workflows/deploy-cloudflare-pages.yml:229-237`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L229-L237)<br>[`wrangler.jsonc:46-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L46-L55)<br>[`tests/hyperdrive-production-v1.test.ts:1-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/hyperdrive-production-v1.test.ts#L1-L150)<br>[`server/collector/authorization-store-v1.ts:19-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L19-L31)<br>[`server/collector/authorization-store-v1.ts:145-151`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L145-L151)<br>[`docs/infra/COLLECTOR_AUTH_PREPARATION.md:74-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/COLLECTOR_AUTH_PREPARATION.md#L74-L77) |

**Evidência**

`````ts
Linhas 4-12: `const configurations = [ { name: 'gradebook', id: '476b417597c84b4c994bd36f1a65cb70', role: 'gradebook_app', maximum: 20 }, { name: 'portal', id: '46ac2fcb25ad4ad5b5662d536ccd968a', role: 'student_portal_app', maximum: 8 } ] as const;`. Não há entrada para o Hyperdrive do coletor, embora wrangler.jsonc:51-54 ligue `"binding": "COLLECTOR_DB", "id": "74fa00272a0b420582ccb5e55be6356f"` e o próprio workflow exija esse binding (deploy-cloudflare-pages.yml:193-194). Linhas 64-69: `try { patch = hyperdrivePatchV1(target.name, body.result); } catch { return { name: target.name, state: 'unexpected-origin' }; }`. Linhas 154-164: o bloco principal só faz `console.log('::warning::Hyperdrive verification remains incomplete ...')` e não altera o código de saída. O passo do workflow (deploy-cloudflare-pages.yml:229-234, `node --experimental-strip-types scripts/hyperdrive-production-v1.ts --apply`) termina com sucesso e o deploy de produção segue. Linhas 32-34: `if (!Number.isInteger(limit) || limit! < 5) throw new Error('Unknown Hyperdrive connection limit');` também cai em 'unexpected-origin'. Linhas 73-76: sem `--apply`, uma configuração fora do padrão sai como `state: 'unavailable'`, o mesmo estado de uma falha de API.
`````

**Problema**

1) A lista `configurations` (linhas 4-12) cobre só `gradebook` (476b…, gradebook_app, máx. 20) e `portal` (46ac…, student_portal_app, máx. 8). O Hyperdrive do coletor, `COLLECTOR_DB` 74fa00272a0b420582ccb5e55be6356f (wrangler.jsonc:51-54), que o próprio workflow exige em deploy-cloudflare-pages.yml:193-194, nunca é lido. A configuração esperada está em docs/infra/COLLECTOR_AUTH_PREPARATION.md:74-77 (cache desligado, limite 5). A migration collector 0014 (#1484) subiu o CONNECTION LIMIT do papel collector_runtime para 8 contando que 'the Hyperdrive limit stays 5'. Se alguém religar o cache ou aumentar o pool desse Hyperdrive no painel, nenhum deploy acusa. Impacto concreto: (a) a autorização em si não é afetada. `consumeAndAuthorize` (server/collector/authorization-store-v1.ts:66-108) e `consumeAndRevoke` (154-186) são CTEs de escrita com `FOR UPDATE`, `d.revoked_at IS NULL` e `clock_timestamp()`, que o Hyperdrive nunca guarda em cache, então um dispositivo revogado não volta a ser autorizado. Mas `revocationStatus` (145-152, exposto pela rota `deviceStatus` em routes-v1.ts:103-111) e `snapshot` (20-33) passam a responder com dados velhos até o TTL do cache: o PC pode ver 'não revogado' depois da revogação, e `fresh`/`renew` (access-service-v1.ts:205-270) podem partir de uma geração antiga e negar sem motivo real. (b) Um pool maior que 5 consome a folga de 3 conexões criada pela 0014 e traz de volta o erro 'too many connections' da #1484. 2) Nas linhas 64-69, qualquer exceção de `hyperdrivePatchV1` vira 'unexpected-origin'. Isso inclui limite ausente ou menor que 5 (linhas 32-34), que nada tem a ver com o papel. Nas linhas 161-164 o resultado só imprime `::warning::`, e o passo do workflow (deploy-cloudflare-pages.yml:229-237) termina com sucesso. Uma origem que aponte para um papel amplo, como `postgres`, em vez do papel de menor privilégio, não gera nenhuma falha visível. 3) Nas linhas 73-76, sem `--apply`, um desvio aparece como 'unavailable', o mesmo estado de uma falha de API. O workflow sempre usa `--apply`, então isso só afeta a execução manual. Observação: o 'connlimit 8' do papel não é desvio, é deliberado (0014). O que está desatualizado é a frase 'a role também possui CONNECTION LIMIT 5' em COLLECTOR_AUTH_PREPARATION.md:76-77.

**Correção necessária (passo a passo, linha a linha)**

1) scripts/hyperdrive-production-v1.ts:4-12. Acrescente o campo `autoPatch` a TODAS as entradas: com `as const`, `target.autoPatch` só compila no tsconfig.server (que inclui `scripts`) se a propriedade existir em todos os membros da união. ANTES: `{ name: 'gradebook', id: '476b417597c84b4c994bd36f1a65cb70', role: 'gradebook_app', maximum: 20 },`. DEPOIS: `{ name: 'gradebook', id: '476b417597c84b4c994bd36f1a65cb70', role: 'gradebook_app', maximum: 20, autoPatch: true },`. Faça o mesmo no portal (`autoPatch: true`) e crie a nova entrada `{ name: 'collector', id: '74fa00272a0b420582ccb5e55be6356f', role: 'collector_runtime', maximum: 5, autoPatch: false }`. Com `autoPatch: false`, o coletor fica apenas verificado (AGENTS.md: não alterar recurso Cloudflare sem autorização explícita). Troque para `true` só com autorização registrada. O tipo `Name` (linha 13) se ajusta sozinho. 2) Linha 21: a união passa a ser `'verified' | 'updated' | 'permission-required' | 'unavailable' | 'unexpected-origin' | 'unexpected-limit' | 'drift'`. Linha 73: `if (compliant || !context.apply)` → `if (compliant || !context.apply || !target.autoPatch)`. Linha 76: `state: compliant ? 'verified' : 'unavailable'` → `state: compliant ? 'verified' : 'drift'`. 3) Linhas 64-69: valide o papel antes de calcular o patch. DEPOIS: `const role = body.result.origin?.user; if (role !== target.role && role !== `${target.role}.<ref-do-projeto-supabase>`) return { name: target.name, state: 'unexpected-origin' }; let patch: ReturnType<typeof hyperdrivePatchV1>; try { patch = hyperdrivePatchV1(target.name, body.result); } catch { return { name: target.name, state: 'unexpected-limit' }; }`. `hyperdrivePatchV1` continua lançando os mesmos erros; o teste da linha 42 segue válido. 4) Linhas 154-165: extraia a decisão para uma função exportada e testável, `export function hyperdriveExitCodeV1(checks: HyperdriveCheckV1[]): number { return checks.some((item) => item.state === 'unexpected-origin') ? 1 : 0; }`. No bloco principal, ANTES: `if (result.some((item) => !['verified', 'updated'].includes(item.state))) console.log('::warning::...')`. DEPOIS: `if (hyperdriveExitCodeV1(result)) { console.log('::error::A Hyperdrive origin is not its least-privilege role.'); process.exitCode = 1; } else if (result.some((item) => !['verified', 'updated'].includes(item.state))) console.log('::warning::...');`. 'permission-required', 'unavailable', 'drift' e 'unexpected-limit' continuam não bloqueantes. O passo usa `shell: bash`, que roda com `-e`, então o código de saída 1 falha o job. Decisão do responsável: bloquear o deploy do ADM por causa da origem do Hyperdrive do Portal acopla os dois deploys. Se preferir, restrinja o bloqueio a gradebook e collector, que são os bindings deste deploy. 5) tests/hyperdrive-production-v1.test.ts. (a) `stored()` (linhas 17-27) passa a aceitar 'collector', com `user: 'collector_runtime'`. (b) 'does not write already compliant settings' (47-61): o fetcher escolhe a configuração pelo id (gradebook, portal ou 74fa…) e devolve `stored('collector', 5, true)` para o coletor. Espere 3 itens, entre eles `{ name: 'collector', state: 'verified', cacheDisabled: true, originConnections: 5 }`, e `toHaveBeenCalledTimes(3)`. (c) 'verifies each successful patch' (62-99): inclua o coletor já conforme `(5, true)` no Map. Troque `every(updated)` por: gradebook e portal 'updated', collector 'verified'; as chamadas passam de 6 para 7 e `writes` não muda. (d) Novo caso: coletor `(10, false)` com `apply: true` → 'drift' e nenhuma chamada PATCH para o id 74fa…. (e) 'stops at permission denial' (100-114): 3 estados e 3 chamadas. (f) 'does not claim a PATCH response proved the final state' (115-132): devolva `stored('collector', 5, true)` para o id do coletor e confira 'unavailable' só em gradebook e portal. (g) Novos casos: `origin.user = 'postgres'` → 'unexpected-origin' e `hyperdriveExitCodeV1` = 1; `origin_connection_limit: 3` → 'unexpected-limit' e saída 0. 6) docs/infra/COLLECTOR_AUTH_PREPARATION.md:76-77. ANTES: 'O limite Hyperdrive de 5 conexões é soft; a role também possui CONNECTION LIMIT 5.' DEPOIS: 'O limite Hyperdrive de 5 conexões é soft e é conferido a cada deploy por scripts/hyperdrive-production-v1.ts; a role possui CONNECTION LIMIT 8 (migration collector 0014, #1484), com 3 conexões de folga.' 7) Validação: `npx vitest run tests/hyperdrive-production-v1.test.ts`, `npm run typecheck` e, no próximo deploy, o log `production-hyperdrive-check-v1` com 3 verificações e o coletor em 'verified'. Se o token CLOUDFLARE_HYPERDRIVE_TOKEN não puder ler o config do coletor, o estado será 'permission-required', que gera só aviso. Não altere as permissões do token sem autorização.

**Ganho**

A guarda automática passa a cobrir os três Hyperdrives de produção, incluindo a autorização do coletor, que depende de leitura sem cache para a revogação valer na hora. O deploy deixa de seguir quando uma origem aponta para um papel que não é o de menor privilégio, e os estados de diagnóstico ficam sem ambiguidade.

**Risco / cuidados da correção**

Baixo no código. Incluir o coletor com --apply faz o deploy corrigir automaticamente a configuração de mais um recurso Cloudflare, o que exige a autorização registrada citada acima. Bloquear em 'unexpected-origin' pode travar um deploy legítimo se o papel de origem for trocado de propósito; nesse caso, atualize primeiro a tabela `configurations`.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede. Em f0b1f6c, `configurations` (scripts/hyperdrive-production-v1.ts:4-12) só tem gradebook e portal, e o Hyperdrive COLLECTOR_DB (wrangler.jsonc:51-54, exigido em deploy-cloudflare-pages.yml:193-194) nunca é lido. 'unexpected-origin' gera apenas ::warning:: (linhas 161-164), e o passo 229-237 termina com sucesso. Dois pontos do achado estavam errados e foram corrigidos. (a) O impacto principal está exagerado: a autorização final do coletor não passa por leitura cacheável. `consumeAndAuthorize` (authorization-store-v1.ts:66-108) e `consumeAndRevoke` (154-186) são CTEs de escrita com `FOR UPDATE`, `d.revoked_at IS NULL` e `clock_timestamp()`, que o Hyperdrive não guarda em cache. Por isso, um dispositivo revogado não volta a ser autorizado. Com o cache ligado, o que fica velho é `revocationStatus`/`snapshot`, gerando status desatualizado e renovações negadas sem motivo real. (b) O 'connlimit 8' não é desvio: migrations/collector/0014_runtime_connection_headroom_v1.sql (#1484) subiu o limite do papel de propósito e manteve o Hyperdrive em 5. O que ficou desatualizado é a frase de COLLECTOR_AUTH_PREPARATION.md:76-77. Além disso, a correção proposta (`apply: false` só numa entrada mais `target.apply === false`) não compila no tsconfig.server, que inclui `scripts`: numa união `as const`, a propriedade precisa existir em todos os membros. Os ajustes dos testes também estavam incompletos, porque os fetchers atuais devolvem o papel do portal para qualquer id que não seja o do gradebook. Severidade reduzida para baixa.

</details>

---

### MAN-024 · BAIXA · Três cópias do mesmo acesso curto ao PROD_DB (withDatabase, binding Hyperdrive, porta de teste e cache single-flight)

| Campo | Valor |
|---|---|
| Local | [`server/auth/access-grants-v1.ts:58-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L58-L305) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/auth/session-revocation-v1.ts:22-168`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L22-L168)<br>[`server/platform/groups/groups-store-v1.ts:43-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L43-L62)<br>[`server/platform/groups/groups-store-v1.ts:170-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L170-L180)<br>[`server/auth/session.ts:143-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L143-L147) |

**Evidência**

`````ts
access-grants-v1.ts:62-75 e session-revocation-v1.ts:34-47 (idênticos):
  const withDatabase = async <T>(run: ...) => {
    const db = await createGradebookPostgresDatabaseV1(connectionString, {
      maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000 });
    try { return await run(db); } finally { await db.close().catch(() => undefined); }
  };
access-grants-v1.ts:212-217 / session-revocation-v1.ts:82-87 / groups-store-v1.ts:176-179:
  const binding = env.PROD_DB as Partial<HyperdriveBindingV1> | undefined;
  if (!binding || typeof binding.connectionString !== 'string' || binding.connectionString === '') return null;
access-grants-v1.ts:220-305 e session-revocation-v1.ts:99-168: mesma máquina CacheEntryV1 { settled, until, startedAt }, remember() com CACHE_LIMIT_V1 e clear, PENDING_SHARE_MS_V1 = 4_000, cache de falha e a guarda `cacheV1.get(key)?.x === read`.
session-revocation-v1.ts:22-29 newSessionIdV1 reimplementa encodeBase64Url (base64url.ts:2-6).
`````

**Problema**

Mudar timeouts (3 s / 3000 ms) ou o tratamento de requisição cancelada exige editar três arquivos (access-grants, session-revocation, groups-store), e as duas máquinas de cache de cerca de 60 linhas cada podem divergir em silêncio. Em readSession (session.ts:143-147), uma requisição de quem não é administrador, com cache frio, abre duas conexões em sequência: primeiro a revogação, depois as áreas, cada uma com createGradebookPostgresDatabaseV1 (import dinâmico, connect e close). Além disso, newSessionIdV1 repete à mão a codificação base64url que já existe em base64url.ts.

**Correção necessária (passo a passo, linha a linha)**

1) Em um módulo existente, ao lado de createGradebookPostgresDatabaseV1 (server/gradebook/persistence/postgres/postgres-database-v1.ts), criar `prodDatabaseConnectionStringV1(env): string | null` e `withShortDatabaseV1<T>(connectionString, run)` (max 1, connect 3 s, statement 3000 ms, try/finally close). Substituir access-grants-v1.ts:58, 62-75 e 214-217; session-revocation-v1.ts:31-47 e 84-87; groups-store-v1.ts:43, 49-62 e 176-179. Manter as funções `set...ForTestsV1`, usadas por tests/admin-session-revocation-v1.test.ts, tests/admin-access-areas-v1.test.ts e tests/admin-groups-v1.test.ts.
2) session-revocation-v1.ts:22-29: ANTES `return btoa(String.fromCodePoint(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');` → DEPOIS `return encodeBase64Url(crypto.getRandomValues(new Uint8Array(16)));` com `import { encodeBase64Url } from './base64url';`.
3) Opcional: extrair um cache curto genérico, usado por isSessionRevokedV1 e accessAreasForV1, só se o resultado ficar menor que as duas cópias.
4) Opcional (desempenho): em session.ts:143-147, quando o papel não é ADMINISTRADOR, iniciar accessAreasForV1 em paralelo com isSessionRevokedV1 (Promise.all), porque a revogação é rara. Isso reduz pela metade a latência fria de quem tem áreas.
Validar com `npx vitest run tests/admin-session-revocation-v1.test.ts tests/admin-access-areas-v1.test.ts tests/admin-groups-v1.test.ts`.

**Ganho**

Cerca de 40 linhas a menos, um só lugar para timeouts e fechamento de conexão, e menor latência de sessão com cache frio.

**Risco / cuidados da correção**

Baixo, desde que as portas de teste continuem substituíveis.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. withDatabase é idêntico nos três arquivos (access-grants-v1.ts:62-75, session-revocation-v1.ts:34-47, groups-store-v1.ts:49-62), com max 1, connect 3 s, statement 3000 ms e close no finally. A guarda do binding PROD_DB e o tipo HyperdriveBindingV1 se repetem (access-grants 58/214-217, session-revocation 31/84-87, groups-store 43/176-179). As duas máquinas de cache curto com joinFlightV1 têm a mesma estrutura, diferindo só nos tempos e no valor de falha (por isso extraí-las fica como opcional na correção). newSessionIdV1 (session-revocation-v1.ts:22-29) refaz encodeBase64Url (base64url.ts:2-6) e produz a mesma saída de 22 caracteres. Em readSession (session.ts:143-147), um não administrador com cache frio faz duas aberturas de conexão em sequência. A correção preserva as portas `set...ForTestsV1` e reaproveita o módulo existente de createGradebookPostgresDatabaseV1, sem camada nova. Severidade baixa e categoria de manutenção são justas.

</details>

---

### MAN-025 · BAIXA · Rota administrativa de frequência mantém cópia própria da lista de operações exclusivas do dispositivo e repete checagens de origem

| Campo | Valor |
|---|---|
| Local | [`server/collector/frequency-http-v2.ts:119-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/frequency-http-v2.ts#L119-L163) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/attendance/service-v2.ts:103-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L103-L113)<br>[`server/attendance/service-v2.ts:2194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2194)<br>[`server/collector/routes-v1.ts:504-505`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L504-L505) |

**Evidência**

`````ts
frequency-http-v2.ts:150-163
    if ([
        'lease','heartbeat','release','collect','collect-unchanged',
        'schedule-collect','incident-collect','student-report-collect','student-report-unchanged',
      ].includes(input.operation))
      return reply({ contractVersion: 2, state: 'not-authorized' }, 403);
server/attendance/service-v2.ts:103-113 const DEVICE_ONLY = new Set([ ... as mesmas 9 operações ... ]);  e :2194 if (DEVICE_ONLY.has(input.operation)) device(actor);
frequency-http-v2.ts:119-121 const official = new URL(request.url).origin === 'https://admin.escolaieda.com' && env.OFFICIAL_ORIGIN === 'https://admin.escolaieda.com';  (único chamador routes-v1.ts:487, já protegido por routes-v1.ts:504-505)
frequency-http-v2.ts:142 if (new URL(request.url).origin !== env.OFFICIAL_ORIGIN)  (já garantido por enforceOfficialOrigin em functions/[[path]].ts:520, antes de routeServicesV1)
`````

**Problema**

Há duas listas iguais para manter em sincronia. Se uma nova operação exclusiva do dispositivo entrar em service-v2.ts e ficar fora da lista HTTP, o serviço ainda bloqueia (device()), mas a requisição administrativa abre o banco acadêmico e grava uma falha em attendance.failure_v2 (o código 'not-authorized' não está em ROUTINE), em vez do 403 antecipado. As checagens de origem pela URL repetem guardas que já rodam antes no único caminho de chamada.

**Correção necessária (passo a passo, linha a linha)**

1) server/attendance/service-v2.ts:103: `export const DEVICE_ONLY_OPERATIONS_V2: ReadonlySet<string> = new Set([...])` e trocar o uso na linha 2194. É um módulo de servidor, não contrato compartilhado.
2) frequency-http-v2.ts:150-163: ANTES `if ([ 'lease', ... ].includes(input.operation))` → DEPOIS `if (DEVICE_ONLY_OPERATIONS_V2.has(input.operation))`, com `import { createFrequencyServiceV2, DEVICE_ONLY_OPERATIONS_V2, FrequencyErrorV2 } from '../attendance/service-v2';`.
3) frequency-http-v2.ts:119-124: manter só a checagem `foreign` (cabeçalho Origin) e remover `official`, já garantido em routes-v1.ts:504. frequency-http-v2.ts:142-143 pode sair porque enforceOfficialOrigin cobre; os testes de tests/collector/frequency-http-v2.test.ts:117-125 e 217-236 testam o cabeçalho Origin, que continua.
Validar com `npx vitest run tests/collector/frequency-http-v2.test.ts` (o teste já faz importOriginal de service-v2).

**Ganho**

Uma fonte única para 'o que só o dispositivo pode fazer' e menos verificações repetidas.

**Risco / cuidados da correção**

Baixo. Se o handler for chamado diretamente em outro ponto no futuro, a checagem de origem pela URL precisaria voltar.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. A lista em frequency-http-v2.ts:150-161 tem as mesmas nove operações de DEVICE_ONLY (server/attendance/service-v2.ts:103-113), usado em authorizeOperation (2194). Se uma lista divergir, o serviço ainda bloqueia por device() (158-161, 'not-authorized' 403), mas execute (frequency-http-v2.ts:93-104) grava a falha em attendance.failure_v2, porque 'not-authorized' não está em ROUTINE (linha 44). O teste `official` (119-121) repete o que routes-v1.ts:504-505 já garante para o único chamador (routes-v1.ts:487). A linha 142 repete enforceOfficialOrigin, que functions/[[path]].ts:520 executa antes de routeServicesV1; em produção ela nunca dispara, porque a checagem anterior já responde 421. Nenhum teste exercita uma URL de origem diferente nesses handlers: os testes de 117-125 e 217-236 usam o cabeçalho Origin, que continua. É um ajuste de manutenção de severidade baixa, com o risco de defesa em profundidade declarado.

</details>

---

### MAN-026 · BAIXA · Páginas do coletor exibem explicações técnicas que a regra #846 manda tirar da interface

| Campo | Valor |
|---|---|
| Local | [`server/collector/routes-v1.ts:132-379`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L132-L379) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/collector/routes-v1.ts:79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L79) |

**Evidência**

`````ts
routes-v1.ts:134 <p>A chave local já pode ter sido apagada. Esta confirmação retira o acesso deste dispositivo no servidor, sem encerrar sessões de outros módulos.</p>
routes-v1.ts:293 <p class="note">O acesso vale enquanto a sua conta fizer parte do grupo da Secretaria; isso é conferido a cada cinco minutos. Nenhuma senha é guardada.</p>
routes-v1.ts:294 <small>Chave pública do pedido: ${escaped(String(view.key_thumbprint))}</small>
routes-v1.ts:305 '<p>A consulta à Microsoft falhou. Espere um minuto e abra o pedido de novo pelo Coletor.</p>'
routes-v1.ts:376 '<p>Volte ao Coletor: ... </p><p>Nenhuma senha ficou guardada no programa nem no servidor.</p>'
`````

**Problema**

A regra #846 do AGENTS.md proíbe explicações, justificativas técnicas e detalhes internos na tela, salvo quando necessários para executar a tarefa. Os trechos acima não mudam o que a pessoa precisa fazer (clicar em 'Autorizar este computador' ou 'Retirar vínculo'). A periodicidade de cinco minutos, o local da chave e o 'nenhuma senha é guardada' são detalhes de implementação. A impressão da chave pública (hash de 43 caracteres) não serve para conferência: a instrução da linha 290 manda comparar só o código de 6 dígitos. Devem ficar o aviso de segurança 'Autorize somente se foi você quem abriu este pedido no Coletor.' (linha 290) e as instruções de ação.

**Correção necessária (passo a passo, linha a linha)**

- routes-v1.ts:134: remover o parágrafo (o título e o rótulo 'Quero retirar o vínculo deste dispositivo.' bastam).
- routes-v1.ts:293-294: remover as duas linhas e tirar `.note{...}` e `small{...}` da constante `style` (linha 79); o grep confirma que só essas linhas usam class="note" e <small.
- routes-v1.ts:305: ANTES '<p>A consulta à Microsoft falhou. Espere um minuto e abra o pedido de novo pelo Coletor.</p>' → DEPOIS '<p>Espere um minuto e abra o pedido de novo pelo Coletor.</p>'.
- routes-v1.ts:376: manter só o primeiro parágrafo.
Registrar a justificativa no PR, não na tela. Nenhum teste em tests/ procura esses textos (grep por 'Nenhuma senha', 'Chave pública', 'cinco minutos'). Rodar `npx vitest run tests/collector/routes-v1.test.ts`.

**Ganho**

Telas mais curtas e conformes à regra #846, com menos detalhes internos expostos.

**Risco / cuidados da correção**

Se o coletor desktop (fora deste repositório) mostrar a mesma impressão da chave para conferência, manter a linha 294.

<details><summary>Notas da verificação</summary>

Verificador: Os textos das linhas 290-294 e 374-376 entraram em 17/11/2026 (commit 5652f80d), depois da regra #846 de 18/09/2026. O roteiro oficial (docs/infra/COLLECTOR_AUTH_PREPARATION.md:8-11 e docs/attendance/README.md:103) diz que a página mostra o nome e o código de 6 dígitos 'só para conferência'; a impressão da chave pública não aparece em nenhum procedimento. A periodicidade de cinco minutos, o 'Nenhuma senha é guardada' e 'A consulta à Microsoft falhou' são detalhes internos que não mudam a ação da pessoa. O aviso de segurança essencial ('Autorize somente se foi você quem abriu este pedido no Coletor.', linha 290) e as confirmações das ações críticas (caixa e botão de retirar vínculo) ficam preservados. O grep confirma que class="note" e <small> só aparecem em 293-294, de modo que `.note{...}` e `small{...}` da linha 79 podem sair, e nenhum teste procura esses textos (routes-v1.test.ts:777 verifica 'grupo da Secretaria' em outra página, a de 403, que não muda). Severidade baixa é justa.

</details>

---

### MAN-027 · BAIXA · validateEnv descarta em silêncio toda chave ou binding que não estiver no schema (strip do zod)

| Campo | Valor |
|---|---|
| Local | [`server/env.ts:53-159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L53-L159) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`functions/[[path]].ts:517`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L517)<br>[`functions/api/student-photos/[[path]].ts:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/student-photos/%5B%5Bpath%5D%5D.ts#L7)<br>[`tests/runtime-env-service-bindings-v1.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/runtime-env-service-bindings-v1.test.ts#L5)<br>[`wrangler.jsonc:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L13) |

**Evidência**

`````ts
server/env.ts:53: `const envSchema = z.object({ ... })` (o padrão do zod 4 é "strip") e env.ts:155-158: `const parsed = envSchema.safeParse(env); ... return parsed.data as RuntimeEnv;`. Teste com o zod do repositório: `z.object({A:z.string()}).superRefine(()=>{}).parse({A:'x',NEW_BINDING:{x:1}})` retorna `{"A":"x"}`. functions/[[path]].ts:517 (`const env = validateEnv(context.env)`) e functions/api/student-photos/[[path]].ts:7 repassam apenas o resultado validado a todas as rotas. O arquivo tests/runtime-env-service-bindings-v1.test.ts existe justamente para garantir que PORTAL_SERVICE, PUBLIC_DEMO_CONTROL e NOTAS_SYNC_SERVICE "keep" após a validação, o que mostra que o problema já ocorreu. A cada novo var/binding (por exemplo GROUP_RULES_* da #1513) é preciso lembrar de editar o schema.
`````

**Problema**

Um binding ou var novo em wrangler.jsonc que não seja adicionado ao envSchema some de `env` sem erro. A funcionalidade correspondente fica "não configurada" (por exemplo `if (!env.X) return unavailable`) só em produção, e os testes não detectam, porque montam o env à mão. O schema e o wrangler.jsonc são duas listas que precisam ser mantidas em sincronia manualmente.

**Correção necessária (passo a passo, linha a linha)**

Opção preferida (mantém a lista branca e acrescenta uma trava): ampliar tests/runtime-env-service-bindings-v1.test.ts para ler wrangler.jsonc, montar um env com cada chave de `vars`, cada `services[].binding` e cada `hyperdrive[].binding` (valores fictícios, mais SESSION_SECRET sintético), chamar validateEnv e exigir que todas as chaves continuem presentes no resultado. Assim, uma chave esquecida no schema falha no CI.
Opção alternativa: env.ts:53 trocar `z.object({` por `z.looseObject({` (zod 4), para que chaves não declaradas passem adiante. Continuam validadas só as declaradas.
Sem mudanças em chamadores. Validação: npm run verify. Remover temporariamente COLLECTOR_DB do schema deve fazer o novo teste falhar.

**Ganho**

Evita uma classe de defeito de configuração silencioso (funcionalidade desligada só em produção), que já exigiu um teste dedicado.

**Risco / cuidados da correção**

Baixo, com o teste: não altera nada em runtime. A opção looseObject passa a repassar também chaves desconhecidas, o que deve ser avaliado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. envSchema é um z.object (strip por padrão) e validateEnv devolve parsed.data (server/env.ts:155-158). Todas as rotas da ADM recebem apenas o env validado: functions/[[path]].ts:517, functions/api/student-photos/[[path]].ts:7 e functions/api/gradebook/audit-treatment.ts:35, import-diagnostics.ts:194 e import-persistence.ts:208. O tipo RuntimeEnv deriva de Cloudflare.Env (worker-configuration.d.ts), então uma var ou binding nova em wrangler.jsonc fica tipada e acessível no código, mas some em runtime se não estiver no schema. Hoje as listas estão em sincronia: conferi todas as vars, services e hyperdrive de wrangler.jsonc contra o schema. Trata-se, portanto, de risco latente, e a severidade baixa é adequada. A afirmação de que 'o problema já ocorreu' não pode ser comprovada com o histórico raso do clone, mas não muda o achado. A correção preferida (um teste que lê wrangler.jsonc com JSON.parse, como tests/collector/production-bindings.test.ts:16 já faz, e exige que cada chave sobreviva a validateEnv) é barata, não muda o runtime e mantém a lista branca. A alternativa looseObject foi corretamente marcada como algo a avaliar.

</details>

---

### MAN-028 · BAIXA · As estatísticas da matriz são calculadas em duas cópias que já divergem (recoveryUnknownRows), e cinco campos não têm consumidor

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:50-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L50-L77) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:519-550`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L519-L550)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:176-187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L176-L187)<br>[`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:97-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L97-L134) |

**Evidência**

`````ts
performance-term-comparison-v4.ts:62-66 (projectReferenceMatrix):
```
recoveryUnknownRows: rows.filter(
  (row) =>
    row.student.indicatorEligible &&
    row.cells.some((cell) => cell.recoveryApplicable === null),
).length,
```
relational-performance-v2.ts:534-538 (original):
```
recoveryUnknownRows: statusRows.filter(
  (value) =>
    value.student.indicatorEligible &&
    value.cells.some((cell) => cell.recoveryApplicable === null),
).length,
```
No modo 'recovery', `rows` já exclui quem não tem célula relevante (relational-performance-v2.ts:511-518), enquanto `statusRows` não exclui. Por isso as duas cópias dão números diferentes para o mesmo conceito. As demais contas (eligibleRows, consideredCells, completeCells, noShowCells, incompleteCells, attentionRows) estão copiadas literalmente entre v4:50-76 e v2:519-550.
Um grep em src, workers e server mostra que `eligibleRows`, `recoveryUnknownRows`, `noShowCells`, `incompleteCells` e `attentionRows` só aparecem no contrato (shared/.../relational-performance-v2.ts:180-186), nos dois cálculos e em fixtures de teste. A interface lê apenas consideredCells, completeCells e visibleRows (performance-dashboard-widgets-v5.tsx:97-134), e o V6 lê classRows (performance-analytics-v6.ts:505).
projectReferenceMatrix ainda refaz `performanceResponseSchemaV2.parse(...) as PerformanceMatrixV2` (linhas 54 e 77), embora a resposta final seja validada de novo em performance-dashboard-v5.ts:186 e performance-term-comparison-v4.ts:122.
`````

**Problema**

A mesma lógica mantida em dois arquivos já divergiu num campo (recoveryUnknownRows), e qualquer ajuste futuro em consideredCells ou completeCells, que aparecem na tela, terá de ser feito duas vezes. Cinco dos campos estatísticos são computados, validados por zod e transmitidos em toda leitura de matriz sem que ninguém os leia. Além disso, a matriz projetada é validada por zod mais de uma vez na mesma requisição.

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-v2.ts: extrair as linhas 519-550 para uma função exportada no mesmo arquivo:
```
export function performanceMatrixStatisticsV2(rows: readonly PerformanceRowV2[], classRows: number, mode: PerformanceModeV2, statusRows: readonly PerformanceRowV2[] = rows) { const eligible = rows.filter(...); const consideredCells = ...; return { classRows, visibleRows: rows.length, ... }; }
```
e usá-la em `statistics: performanceMatrixStatisticsV2(rows, allRows.length, request.mode, statusRows)`.
2) performance-term-comparison-v4.ts:50-76. DEPOIS: `statistics: performanceMatrixStatisticsV2(rows, matrix.statistics.classRows, matrix.mode)`. Decidir na issue qual semântica de recoveryUnknownRows vale para a projeção.
3) Opcional: trocar `performanceResponseSchemaV2.parse({...}) as PerformanceMatrixV2` (linhas 54-77) por um objeto tipado, porque a resposta final já é validada.
4) Abrir uma issue [BN][CONTRATO] para retirar eligibleRows, recoveryUnknownRows, noShowCells, incompleteCells e attentionRows de shared/gradebook-contracts/performance/relational-performance-v2.ts:180-186 e das fixtures (tests/gradebook/performance/learning-fixture-v1.ts:124-131, parallel-visibility-fixture-848.ts:111-116, performance-analytics-fixture-v6.ts:99 e seguintes, relational-performance-v2.test.ts, relational-performance-ui-v2.test.ts, tests/gradebook/import/relational-multiyear-rr-v1.test.ts).
5) Validar com tests/gradebook/performance/relational-performance-v2.test.ts, performance-count-proof-852.test.ts e `npm run verify`.

**Ganho**

As estatísticas passam a ter uma única fonte, a divergência acaba e, com a issue de contrato, o payload fica menor e sai validação redundante.

**Risco / cuidados da correção**

Baixo para a extração. A remoção de campos depende de issue de contrato.

---

### MAN-029 · BAIXA · Painel mostra 'função 65 não calculada aqui': funções lidas pelo decodificador sem nome na tabela

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:40-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L40-L103) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts:124-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts#L124-L162)<br>[`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:299-308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L299-L308)<br>[`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L95) |

**Evidência**

`````ts
formula-tokens-v1.ts:139-145 e 157 decodifica as funções 65 (DATE), 67 (DAY), 68 (MONTH), 69 (YEAR) e 117 (EXACT), mas TAB_NAMES_V1 (functions-v1.ts:44-101) não tem essas chaves. evaluate-v1.ts:306-308 então gera o motivo `function ${name ?? token.tab}`, que fica 'function 65', e run-link-refresh-v1.ts:95 traduz para 'função 65 não calculada aqui', texto que aparece em 'Recálculo: …' no painel (onedrive-sync-page-v1.tsx:713-714) e no Histórico. O comentário de 40-43 diz que a tabela existe 'so the panel names them'.
`````

**Problema**

A nota do painel mostra um número interno do Excel, que o administrador não entende, em vez do nome da função.

**Correção necessária (passo a passo, linha a linha)**

functions-v1.ts:44-101. Acrescentar `[65, 'DATE'], [67, 'DAY'], [68, 'MONTH'], [69, 'YEAR'], [117, 'EXACT']` e mover `[359, 'HYPERLINK']` para depois de 347, mantendo a ordem. Acrescentar um teste que proteja a regra: `for (const tab of FIXED_ARGC_V1.keys()) expect(functionNameV1(tab), String(tab)).not.toBeNull();` em recalc-v1.test.ts, importando FIXED_ARGC_V1 de formula-tokens-v1 e functionNameV1 de functions-v1. Validar com vitest.

**Ganho**

Motivos legíveis no painel e no Histórico, e um teste que impede a volta do problema quando uma função nova for decodificada.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. FIXED_ARGC_V1 decodifica as funções 65, 67, 68 e 69 (formula-tokens-v1.ts:139-142) e a 117 (linha 146, não 157), mas TAB_NAMES_V1 (functions-v1.ts:44-101) não tem essas chaves. callFunctionV1 (evaluate-v1.ts:306-308) então gera 'function 65', que vira 'função 65 não calculada aqui' (run-link-refresh-v1.ts:95) e aparece em onedrive-sync-page-v1.tsx:714. O teste de guarda proposto passa depois da correção e não afeta EXPECTED_LEFT_ASIDE nem o teste 'one formula per function'.

</details>

---

### MAN-030 · BAIXA · Primitivas BIFF12, A1, relacionamentos e área relativa duplicadas em vários arquivos do módulo de vínculos

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:727-746`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L727-L746) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/external-link-cache-v1.ts:584-589`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/external-link-cache-v1.ts#L584-L589)<br>[`server/gradebook/onedrive-sync/links/source-values-v1.ts:49-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/source-values-v1.ts#L49-L54)<br>[`server/gradebook/onedrive-sync/links/biff12-records-v1.ts:51-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/biff12-records-v1.ts#L51-L61)<br>[`server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts:92-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts#L92-L98)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:108-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L108-L167)<br>[`server/gradebook/onedrive-sync/links/formula-references-v1.ts:29-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L29-L32)<br>[`server/gradebook/onedrive-sync/links/formula-references-v1.ts:91-120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L91-L120)<br>[`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:235-244`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L235-L244) |

**Evidência**

`````ts
Cópias encontradas por Grep:
- `a1V1`: recalc-v1.ts:728-733 é idêntica a external-link-cache-v1.ts:584-589, e o mesmo laço aparece em source-values-v1.ts:49-54 (columnLettersV1).
- `headerV1`: recalc-v1.ts:737-746 repete biff12-records-v1.ts:51-61, e a versão de biff12 ainda confere o intervalo do tipo.
- `u16/u32/i32`: formula-tokens-v1.ts:92-98, workbook-model-v1.ts:111-116, formula-references-v1.ts:113-120 e external-link-cache-v1.ts:120-123.
- `MAX_COLUMNS_V1`/`cellKeyV1`: workbook-model-v1.ts:108-109 e formula-references-v1.ts:29-32. refresh-links importa de um, recalc importa do outro.
- Leitura de XLWideString: workbook-model-v1.ts:127-134 (wideV1), external-link-cache-v1.ts:125-132 (wideStringV1) e formula-references-v1.ts:216-221 (wideTextV1).
- `relationshipsV1`: workbook-model-v1.ts:150-167 e formula-references-v1.ts:91-110, que decodifica entidades XML enquanto a outra não decodifica.
- Área relativa: recalc-v1.ts:349-359 (relativeAreaV1/wrapV1) e evaluate-v1.ts:235-244 (resolveAreaNV1).
- Com o recálculo ligado, formula-references-v1.ts:287-307 (readXlsbUseV1) e workbook-model-v1.ts:346-376 leem e varrem o mesmo workbook.bin, os mesmos relacionamentos e todas as abas.
`````

**Problema**

Cópias encontradas:
- a1V1 em recalc-v1.ts:728-733 e em external-link-cache-v1.ts:584-589. O mesmo laço aparece em source-values-v1.ts:49-54 (columnLettersV1).
- headerV1 em recalc-v1.ts:737-746 e em biff12-records-v1.ts:51-61. Só a de biff12 confere o intervalo do tipo.
- MAX_COLUMNS_V1/cellKeyV1 em workbook-model-v1.ts:108-109 e em formula-references-v1.ts:29-32.
- relationshipsV1 em workbook-model-v1.ts:150-167, que não decodifica entidades, e em formula-references-v1.ts:91-110, que decodifica via attributeOfV1.
- Área relativa em recalc-v1.ts:349-359 e em evaluate-v1.ts:235-244.
- Leitores de inteiros u16/u32/i32 em formula-tokens-v1.ts:92-98, workbook-model-v1.ts:111-116 e formula-references-v1.ts:113-120.
Corrigir um caso de borda num lugar não corrige nos outros, e as cópias já divergem: checagem de intervalo e decodificação de entidades XML. Com o recálculo ligado, workbook.bin e as abas ainda são lidos por dois parsers diferentes (readXlsbUseV1 e readWorkbookModelV1).
Nem tudo, porém, é equivalente:
- u32/wideStringV1 de external-link-cache-v1.ts:120-132 checam o tamanho e lançam UnsupportedLinkValueError, que links-v1.test.ts:299 espera;
- wideV1 lança WorkbookModelError;
- wideTextV1 devolve null, inclusive para tamanho 0.

**Correção necessária (passo a passo, linha a linha)**

Consolidar só o que é idêntico, sem mudar o tipo de erro lançado nem criar ciclo de import.
1) biff12-records-v1.ts:51-61. Exportar headerV1 com o nome `biff12HeaderV1`. Em recalc-v1.ts, apagar 737-746 e usar `biff12HeaderV1(type, body.length)` na linha 783. A função ganha a checagem de intervalo do tipo.
2) Letras de coluna. Mover `columnLettersV1` de source-values-v1.ts:49-54 para external-link-cache-v1.ts, exportada. source-values-v1 (linha 5) e recalc-v1 (linhas 1-5) já importam desse arquivo. Em external-link-cache-v1.ts:584-589 e em recalc-v1.ts:728-733, o corpo de a1V1 vira `return `${columnLettersV1(col)}${row + 1}`;`. Outra opção é exportar a1V1 de external-link-cache e apagar a cópia de recalc. Ajustar o import usado em source-values-v1.ts:64. NÃO importar de source-values dentro de external-link-cache, porque isso cria um ciclo.
3) workbook-model-v1.ts:108-109. Importar `MAX_COLUMNS_V1` e `cellKeyV1` de '../formula-references-v1' e reexportá-los, para que recalc-v1.ts:19-29 continue igual. formula-references-v1 não importa workbook-model, então não há ciclo.
4) relationshipsV1. Exportar a versão de formula-references-v1.ts:91-110, que decodifica entidades, apagar a de workbook-model-v1.ts:149-167 e importá-la.
5) evaluate-v1.ts:235-244. Exportar `relativeAreaOfV1(row, col, token)` com o corpo atual de resolveAreaNV1. resolveAreaNV1 passa a chamar `relativeAreaOfV1(ctx.row, ctx.col, token)`, e recalc-v1.ts:349-359 passa a usar `relativeAreaOfV1(unit.row, unit.col, token)`, apagando wrapV1 e relativeAreaV1.
6) NÃO unificar os leitores de texto (wideStringV1, wideV1, wideTextV1) nem o u32 com checagem de external-link-cache. Os u16/u32/i32 sem checagem de formula-tokens, workbook-model e formula-references podem virar exports de biff12-records-v1.ts, mas o ganho é pequeno.
7) Opcional, em outra entrega. Com o recálculo ligado, derivar o uso dos vínculos do modelo já lido, em vez de chamar readLinkUseV1.
Validar com `npx vitest run tests/gradebook/onedrive-sync/links-v1.test.ts tests/gradebook/onedrive-sync/recalc-v1.test.ts`, com `npx tsc --noEmit` e com `npm run verify`.

**Ganho**

Cerca de 80 linhas a menos, uma única regra por formato e o fim das divergências entre cópias.

**Risco / cuidados da correção**

Baixo, por ser refatoração mecânica coberta pelos testes atuais. É preciso tomar cuidado com as funções que hoje devolvem null em vez de lançar erro (wideTextV1).

<details><summary>Notas da verificação</summary>

Verificador: As duplicações existem, mas a correção proposta tem dois problemas. (1) Manda apagar as cópias de u32/wideStringV1 de external-link-cache-v1.ts:120-132. Essas funções checam o tamanho e lançam UnsupportedLinkValueError, que links-v1.test.ts:299 espera. wideV1 lança WorkbookModelError, e wideTextV1 devolve null até para tamanho 0. Unificar isso muda comportamento. (2) Manda trocar a1V1 de external-link-cache por columnLettersV1 importada de source-values-v1. Isso cria um ciclo de import, porque source-values-v1.ts:5 já importa de external-link-cache-v1. O escopo precisa ficar restrito ao que é realmente equivalente.

</details>

---

### MAN-031 · BAIXA · Erros do recálculo e da leitura do uso dos vínculos são descartados sem registro

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:565-575`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L565-L575) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:483-487`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L483-L487)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:517-531`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L517-L531)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:663-668`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L663-L668) |

**Evidência**

`````ts
refresh-links-v1.ts:573-575:
```ts
573  } catch {
574    return blockedRecalcReportV1('recalculation failed');
575  }
```
refresh-links-v1.ts:483-487: `readLinkUseV1(...).catch(() => null);`. refresh-links-v1.ts:528-530 (linkCopiesAfterV1): `} catch { return null; }`. recalc-v1.ts:666-667 transforma qualquer exceção que não seja UnsupportedFormulaError em 'calculation failed'.
`````

**Problema**

Pontos em que o erro é descartado:
- recalculateCellsV1 (refresh-links-v1.ts:573-575) devolve só 'recalculation failed';
- readLinkUseV1 (483-487) termina em `.catch(() => null)`;
- linkCopiesAfterV1 (528-530) tem `catch { return null; }`;
- calculateUnitV1 (recalc-v1.ts:666-667) transforma qualquer exceção que não seja UnsupportedFormulaError em 'calculation failed'.
Nenhum log guarda a classe ou a mensagem da exceção (WorkbookModelError, ZipFormatError, RangeError…). Só pelos registros, não dá para saber por que uma planilha nunca é recalculada. Além disso, 'calculation failed' não tem tradução em REASONS_PT_V1 e aparece em inglês na nota do painel e do Histórico. As mensagens dessas exceções são internas (tipo de registro, nome da parte do ZIP) e não trazem conteúdo de células.

**Correção necessária (passo a passo, linha a linha)**

1) refresh-links-v1.ts:573-575.
ANTES: `} catch {
    return blockedRecalcReportV1('recalculation failed');
  }`
DEPOIS:
```ts
} catch (cause) {
  console.error(JSON.stringify({ event: 'notas-sync-recalc-failed', error: String(cause).slice(0, 300) }));
  return blockedRecalcReportV1('recalculation failed');
}
```
2) refresh-links-v1.ts:483-487. `.catch((cause: unknown) => { console.error(JSON.stringify({ event: 'notas-sync-link-use-failed', error: String(cause).slice(0, 300) })); return null; })`.
3) refresh-links-v1.ts:528-530. Mesmo padrão, com o evento 'notas-sync-link-copy-failed'. Os três pontos seguem o formato de sync-coordinator-v1.ts:716-721, com o corte de 300 caracteres.
4) recalc-v1.ts:666-667. `return cause instanceof UnsupportedFormulaError ? cause.reason : `calculation failed (${cause instanceof Error ? cause.name : 'unknown'})`;`. Vai só o nome da exceção, sem a mensagem.
5) run-link-refresh-v1.ts:93-112. Acrescentar `[/^calculation failed \((\w+)\)$/u, 'falha no cálculo ($1)']`. Hoje não há entrada para esse motivo.
6) Teste em tests/gradebook/onedrive-sync/recalc-v1.test.ts: recalcSummaryV1 com reasons {'calculation failed (RangeError)': 1} e skipped 1 produz a nota em português.
Validar com `npx vitest run tests/gradebook/onedrive-sync/recalc-v1.test.ts` e, depois de publicar, conferir os eventos nos logs do Worker.

**Ganho**

Dá para diagnosticar por que uma planilha não é recalculada sem reproduzir o problema localmente.

**Risco / cuidados da correção**

Nenhum. O comportamento não muda, só passa a haver registro.

<details><summary>Notas da verificação</summary>

Verificador: Os erros são mesmo descartados sem registro, em refresh-links-v1.ts:573-575, 483-487 e 528-530 e em recalc-v1.ts:666-667. A correção, porém, manda 'ajustar a regex de REASONS_PT_V1 para aceitar o sufixo', e essa regex não existe. REASONS_PT_V1 (run-link-refresh-v1.ts:93-112) só traduz 'recalculation failed' (linha 103). 'calculation failed' já aparece hoje em inglês no painel. É preciso acrescentar a tradução.

</details>

---

### MAN-032 · BAIXA · Limite de tamanho de planilha duplicado e com validação divergente entre coordenador e Worker

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L199) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:692`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L692)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1198)<br>[`workers/notas-onedrive-sync/index.ts:102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L102)<br>[`workers/notas-onedrive-sync/index.ts:219-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L219-L224) |

**Evidência**

`````ts
sync-coordinator-v1.ts:199 `const DEFAULT_MAX_BYTES = 8 * 1024 * 1024;`; :692 e :1198 `const maxBytes = Number(this.env.NOTAS_MAX_WORKBOOK_BYTES) || DEFAULT_MAX_BYTES;`.
workers/notas-onedrive-sync/index.ts:102 `const DEFAULT_MAX_WORKBOOK_BYTES = 8 * 1024 * 1024;` e :219-224 `const configured = Number(env.NOTAS_MAX_WORKBOOK_BYTES); return Number.isSafeInteger(configured) && configured > 0 ? configured : DEFAULT_MAX_WORKBOOK_BYTES;`.
`````

**Problema**

A mesma configuração é interpretada de dois jeitos: o Worker (prévia) rejeita valores negativos/não inteiros, o coordenador aceita qualquer número diferente de 0/NaN. Um valor como '-1' ou '1e3' na variável faria o coordenador marcar todas as planilhas como FILE-TOO-LARGE (com processedHash gravado, sem nova tentativa até mudarem) enquanto a prévia continuaria funcionando, e o padrão de 8 MiB está repetido em três lugares.

**Correção necessária (passo a passo, linha a linha)**

1) Exportar uma única função, por exemplo em sync-rules-v1.ts: `export function maxWorkbookBytesV1(value: string | undefined): number { const n = Number(value); return Number.isSafeInteger(n) && n > 0 ? n : 8 * 1024 * 1024; }`.
2) sync-coordinator-v1.ts: remover :199 e trocar :692 e :1198 por `maxWorkbookBytesV1(this.env.NOTAS_MAX_WORKBOOK_BYTES)`.
3) workers/notas-onedrive-sync/index.ts: remover :102 e :219-224 e usar a função importada em :255 e demais usos (grep `maxWorkbookBytesV1(`).
Teste curto em sync-rules-v1.test.ts para '8388608', '-1', 'abc' e undefined. Validar com vitest e `tsc`.

**Ganho**

Uma única fonte para o limite e comportamento coerente entre leitura, vínculos e prévia.

**Risco / cuidados da correção**

Muito baixo.

---

### MAN-033 · BAIXA · Deslocamento UTC−3 escrito à mão em quatro pontos e cinco implementações de 'data/instante da escola', contrariando o fuso único

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:338-365`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L338-L365) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:178`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L178)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:410-412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L410-L412)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:591-597`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L591-L597)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:816`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L816)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:831`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L831)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:126-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L126-L132)<br>[`src/features/student-portal-admin/settings/settings-values-v1.ts:101-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-values-v1.ts#L101-L118)<br>[`src/features/student-portal/redesign/schedule-page-v3.tsx:80-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L80-L98) |

**Evidência**

`````ts
339 export function schoolDayOfV1(now: number): string {
340   return new Date(now - 3 * 3_600_000).toISOString().slice(0, 10);
...
352   const at = (time: string) => Date.parse(`${day}T${HHMM_V1.test(time) ? time : '07:00'}:00-03:00`);
...
364   const weekday = new Date(`${day}T12:00:00-03:00`).getUTCDay();

sync-coordinator-v1.ts:178  const NIGHTLY_UTC_HOUR = 6; // 03:00 at the school (America/Bahia)
frequency-page-v3.tsx:591   const SCHOOL_UTC_OFFSET_MS = -3 * 3_600_000;
frequency-page-v3.tsx:816   at={`${schoolYear.firstDay}T00:00:00-03:00`}
frequency-page-v3.tsx:831   at={`${schoolYear.lastDay}T23:59:59-03:00`}
school-calendar-editor-v1.tsx:131   return `${day}T03:00:00Z`;

shared/school-time-zone-v1.ts:2-4: '...if Brazil brings daylight saving back, the school follows Bahia's rule.'
`````

**Problema**

shared/school-time-zone-v1.ts:1-7 declara SCHOOL_TIME_ZONE_V1 como única fonte e promete seguir a regra da Bahia se o horário de verão voltar. Vários pontos, porém, fixam −03:00 à mão, e a mesma conversão existe em versões diferentes:
(1) sync-rules-v1.ts:340 `new Date(now - 3 * 3_600_000).toISOString().slice(0, 10)`, 352 `Date.parse(`${day}T...:00-03:00`)` e 364 `new Date(`${day}T12:00:00-03:00`).getUTCDay()`;
(2) frequency-page-v3.tsx:591-597: useTodayV3 calcula a meia-noite com SCHOOL_UTC_OFFSET_MS fixo, enquanto schedule-page-v3.tsx:80-98/111 (schoolClockAt) faz o mesmo cálculo com Intl;
(3) frequency-page-v3.tsx:816 e 831: contagens regressivas com '-03:00' literal;
(4) school-calendar-editor-v1.tsx:127-132: instantOfDate devolve `${day}T03:00:00Z`, enquanto o inverso (dateOfInstant, linha 124) usa Intl e settings-values-v1.ts:101-118 (calendarInstantV1) já converte corretamente.
Enquanto a Bahia for UTC−3 os resultados coincidem, mas a mesma regra fica em quatro ou cinco lugares. Se a regra mudar, a sincronização, a meia-noite da Frequência, as contagens e os marcos do calendário passam a divergir em 1 h. Além disso, settings-values-v1.ts:116 traz o texto 'Esse horário não existe no fuso de São Paulo.', que nomeia o fuso errado (o código usa SCHOOL_TIME_ZONE_V1) e é inalcançável com America/Bahia.

**Correção necessária (passo a passo, linha a linha)**

1) shared/school-time-zone-v1.ts (sem imports): mover para cá o formatador e a função de schedule-page-v3.tsx:80-98, exportados como `schoolClockOfV1(at: number): { date: string; seconds: number }`. Mover também o algoritmo de calendarInstantV1 (settings-values-v1.ts:101-118) como `schoolInstantOfV1(date: string, time = '00:00:00'): number`.
2) server/gradebook/onedrive-sync/sync-rules-v1.ts:340. ANTES `return new Date(now - 3 * 3_600_000).toISOString().slice(0, 10);` DEPOIS `return schoolClockOfV1(now).date;`. Linha 352: ANTES `Date.parse(`${day}T${HHMM_V1.test(time) ? time : '07:00'}:00-03:00`)` DEPOIS `schoolInstantOfV1(day, `${HHMM_V1.test(time) ? time : '07:00'}:00`)`. Linha 364: ANTES `new Date(`${day}T12:00:00-03:00`).getUTCDay()` DEPOIS `new Date(`${day}T12:00:00Z`).getUTCDay()`, porque o dia da semana de uma data civil não depende do fuso. Ajustar o comentário da linha 338.
3) src/features/student-portal/redesign/frequency-page-v3.tsx:591-597: remover SCHOOL_UTC_OFFSET_MS e DAY_MS e usar `const untilMidnight = () => (86_400 - schoolClockOfV1(Date.now()).seconds) * 1000 + 1000;`, igual a schedule-page-v3.tsx:111. Linhas 816 e 831: `at={new Date(schoolInstantOfV1(schoolYear.firstDay)).toISOString()}` e `at={new Date(schoolInstantOfV1(schoolYear.lastDay, '23:59:59')).toISOString()}`. Ajustar o comentário das linhas 585-586.
4) src/features/student-portal/redesign/schedule-page-v3.tsx:80-98: apagar SCHOOL_TIME e schoolClockAt locais e importar schoolClockOfV1.
5) src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:131. ANTES `return `${day}T03:00:00Z`;` DEPOIS `return new Date(schoolInstantOfV1(day)).toISOString().replace('.000Z', 'Z');` (mesma string hoje). Ajustar o comentário da linha 126 ('Brasília (UTC−3...)').
6) src/features/student-portal-admin/settings/settings-values-v1.ts:101-118: calendarInstantV1 passa a delegar para schoolInstantOfV1. Mensagem da linha 116: 'Esse horário não existe no fuso da escola.'
7) Não alterar sync-coordinator-v1.ts:178/410-412: o job noturno às 06:00 UTC não depende de precisão civil.
8) Testes: os testes existentes de pollWindowV1/schoolDayOfV1 (tests/gradebook/onedrive-sync), do editor de calendário e de settings-values devem passar sem mudança de expectativa. Acrescentar um teste unitário de schoolClockOfV1/schoolInstantOfV1 com instantes perto da meia-noite (ex.: 2026-11-25T02:59:59Z dá 2026-11-24). Validar com `npx vitest run` em um desses arquivos e com o build do worker notas-onedrive-sync (tsconfig.notas-onedrive-sync.json).

**Ganho**

Uma implementação de 'data/hora da escola' em vez de cinco; a promessa de seguir a regra da Bahia passa a valer em todo o sistema; menos código duplicado.

**Risco / cuidados da correção**

Baixo: resultado idêntico enquanto a Bahia for UTC−3; mexe em código do Worker de sincronização (testar a janela de polling).

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe e as linhas conferem: sync-rules-v1.ts:340/352/364 usa -03:00 literal; frequency-page-v3.tsx:591-597 usa deslocamento fixo enquanto schedule-page-v3.tsx:80-98/111 usa Intl; frequency-page-v3.tsx:816/831 e school-calendar-editor-v1.tsx:131 têm literais; settings-values-v1.ts:101-118 já tem a conversão correta. O risco de horário de verão na Bahia é hipotético. O ganho concreto é tirar 4 a 5 implementações de 'data/instante da escola' e cumprir a promessa de school-time-zone-v1.ts:2-4. Ajustes: (a) retirei a troca no coordenador noturno, porque um job às 06:00 UTC não precisa de precisão civil e a marca do dia em UTC às 06:00 coincide com a data da escola; (b) a mensagem 'fuso de São Paulo' (settings-values-v1.ts:116) está errada mas é inalcançável, já que America/Bahia não tem horário inexistente; (c) a função schoolClockAt já existe em schedule-page-v3.tsx e deve ser movida, não reescrita.

</details>

---

### MAN-034 · BAIXA · Falhas do PostgreSQL no Banco viram 503 sem log no servidor: o diagnóstico só vai no cabeçalho X-Gradebook-Postgres-Failure, que nenhum cliente lê

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:22-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L22-L76) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:108-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L108-L143)<br>[`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L9),92-114 |

**Evidência**

`````ts
official-gradebook-database-v1.ts:22  export const GRADEBOOK_POSTGRES_FAILURE_HEADER_V1 = 'X-Gradebook-Postgres-Failure';
:30-31  if (diagnostic !== null)
    headers.set(GRADEBOOK_POSTGRES_FAILURE_HEADER_V1, JSON.stringify(diagnostic));
:75  response.status >= 500 ? database.lastFailure() : null,
postgres-database-v1.ts:108-143 monta { operation, relation (nome da tabela extraído do SQL), errorType, sqlState, category }.
Grep de 'Postgres-Failure' em src/: nenhum consumidor. Só os testes (tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:110-113) leem o cabeçalho.
`````

**Problema**

As rotas do Banco capturam erros do banco e devolvem 503 sem registrar nada. Exemplos: assessment-names-routes-v1.ts:95-97 (`catch { return failure('unavailable', 503); }`) e council-routes-v1.ts:95-96. O logger global de functions/[[path]].ts:550-558 só registra exceções lançadas, não respostas 5xx devolvidas pelos handlers. O único lugar em que o diagnóstico classificado do PostgreSQL (postgres-database-v1.ts:108-143: operation, relation, errorType, sqlState, category) aparece é o cabeçalho que withOfficialGradebookDatabaseV1 anexa (linhas 22, 30-31 e 75). Um grep em src/ não encontra nenhum leitor desse cabeçalho, ou seja, o diagnóstico só existe no DevTools de quem recebeu o erro e nunca nos Workers Logs. Na prática, o operador perde a causa de cada 503 do Banco (timeout, permissão, relação ausente). A exposição ao cliente tem risco pequeno: é um conjunto fechado, só depois da autenticação, e o esquema é público. Ainda assim, o cabeçalho não tem consumidor. A frequência do coletor não é afetada, porque lá a exceção sai do wrapper e já é gravada por recordFrequencyFailureV2.

**Correção necessária (passo a passo, linha a linha)**

1) official-gradebook-database-v1.ts:72-76, registre o diagnóstico no servidor:
  ANTES:
    return withProviderHeader(
      response,
      configured ? 'postgres' : 'unconfigured',
      response.status >= 500 ? database.lastFailure() : null,
    );
  DEPOIS:
    const diagnostic = response.status >= 500 ? database.lastFailure() : null;
    if (diagnostic !== null)
      console.error(JSON.stringify({ event: 'gradebook-postgres-failure-v1', status: response.status, ...diagnostic }));
    return withProviderHeader(response, configured ? 'postgres' : 'unconfigured');
2) Como o cabeçalho não tem consumidor, remova a linha 22 (GRADEBOOK_POSTGRES_FAILURE_HEADER_V1), o parâmetro `diagnostic` (linha 26) e as linhas 30-31. Se o achado do GRADEBOOK_STORAGE_PROVIDER (índice 4) também for aplicado, withProviderHeader deixa de existir e a Response volta sem cópia.
3) tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts: remova o import da linha 9. No caso das linhas 92-114, troque a leitura do cabeçalho por `const error = vi.spyOn(console, 'error').mockImplementation(() => {});`, `expect(response!.headers.get('X-Gradebook-Postgres-Failure')).toBeNull();`, `expect(error).toHaveBeenCalledWith(expect.stringContaining('"sqlState":"42883"'))` e `expect(String(error.mock.calls[0]?.[0])).not.toContain('hyperdrive')`.
4) Não mexa em frequency-http-v2.ts:70. Ele continua usando lastFailure para gravar a própria falha.
5) Validação: `npx vitest run tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts` e `npm run verify`. Depois do deploy, provoque um 503 do Banco (por exemplo, uma rota com timeout) e confira o evento `gradebook-postgres-failure-v1` nos Workers Logs.

**Ganho**

Menos detalhe interno exposto ao cliente, e o diagnóstico passa a ficar nos logs do servidor, onde o operador consegue consultá-lo.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: O ponto de segurança é fraco. O diagnóstico é um conjunto fechado (operação, nome da tabela, SQLSTATE, categoria), deliberadamente sem segredos: o teste 'exposes only the closed Postgres diagnostic' em official-gradebook-database-v1.test.ts:92-114 confere a ausência de 'hyperdrive'. Ele só aparece depois da autenticação, e o esquema está publicado nas migrations do repositório público. Também está errado incluir a frequência do coletor: em frequency-http-v2.ts:86-104 a exceção é relançada e sai do wrapper, então nenhum cabeçalho é anexado, e a falha já fica gravada por recordFrequencyFailureV2. O problema real é de observabilidade. Os handlers engolem a exceção e devolvem 503 sem log (assessment-names-routes-v1.ts:95-97 `catch { return failure('unavailable', 503); }`, council-routes-v1.ts:95-96), e o onRequest (functions/[[path]].ts:550-558) só registra exceções lançadas. Assim, o lastFailure só chega ao cabeçalho, que nenhum código de src/ lê. A categoria passa para manutenção.

</details>

---

### MAN-035 · BAIXA · Buffer de importação reconhece parte do SQL do escritor só pelo prefixo: se as colunas de fechamento/fechamento_historico forem reordenadas, os valores podem ir para a coluna errada

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:225-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L225-L339) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/gradebook/application/import/relational-import-writer.ts:809-1014`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L809-L1014)<br>[`tests/gradebook/import/relational-import-write-buffer-v11.test.ts:77-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/relational-import-write-buffer-v11.test.ts#L77-L89) |

**Evidência**

`````ts
relational-import-write-buffer-v11.ts:253  if (sql.startsWith('update gradebook.nota set valor = $1 ')) { ... instrumento_id: integer(values[1]!...), aluno_id: integer(values[2]!...)
:276-278  sql.startsWith('insert into gradebook.fechamento_historico ') && /values\s*\([^)]*\)$/u.test(sql)
:296-298  sql.startsWith('insert into gradebook.fechamento (oferta_id, aluno_id,') && /values\s*\([^)]*\)$/u.test(sql)
:304  if (sql.startsWith('update gradebook.fechamento set am1_fonte = $1')) {
:309  if (sql.startsWith('delete from gradebook.fechamento where oferta_id = $1 ')) {
:323-339 closingRow(): posições fixas (offset 0/2, oferta 9/0, aluno 10/1).
Só noteDelete (:265) compara o texto inteiro. Os textos de origem ficam em outro arquivo (relational-import-writer.ts:809, 819, 828, 868, 879, 898-900, 1014), e o teste copia os textos à mão em vez de importá-los (tests/gradebook/import/relational-import-write-buffer-v11.test.ts:77-89).
`````

**Problema**

classifyRun reconhece os comandos do escritor (relational-import-writer.ts:809, 819, 828, 868, 879, 898-900, 1014) comparando texto. Depois, closingRow (linhas 323-339) lê os valores por posição fixa. Os casos têm rigor diferente:
- noteDelete compara o texto inteiro (linha 265).
- noteInsert confere colunas e placeholders (linhas 238-241).
- noteUpdate (linha 253), closingInsert (linhas 296-298: só `(oferta_id, aluno_id,`), closingUpdate (linha 304: só `set am1_fonte = $1`) e closingHistory (linhas 276-278: só o nome da tabela) conferem apenas o prefixo.
Em UPDATE e DELETE, chaves trocadas costumam ser barradas pela checagem de contagem do groupedRun (linhas 483-500). Já nos INSERT e no SET do UPDATE de fechamento, reordenar am1..am3, rec1..rec3, máscaras ou u_fonte no escritor não muda a contagem de linhas. O buffer aceitaria o comando e gravaria cada valor na coluna da posição antiga, sem erro. Os testes de integração em PGlite (relational-multiyear-rr-v1.test.ts:191, authoritative-snapshot-862-postgres.test.ts) conferem só algumas colunas. O teste unitário do buffer copia os textos SQL à mão (relational-import-write-buffer-v11.test.ts:77-89) em vez de importá-los do escritor. Hoje os textos coincidem e o risco é latente: aparece numa mudança futura do escritor.

**Correção necessária (passo a passo, linha a linha)**

1) relational-import-write-buffer-v11.ts, logo depois de compactSql (linhas 99-101): crie uma fonte única com os textos atuais do escritor, copiados exatamente:
  export const BUFFERED_IMPORT_SQL_V11 = {
    noteDelete: 'DELETE FROM gradebook.nota WHERE instrumento_id = $1 AND aluno_id = $2',
    noteInsert: 'INSERT INTO gradebook.nota (instrumento_id, aluno_id, valor) VALUES ($1, $2, $3)',
    noteUpdate: 'UPDATE gradebook.nota SET valor = $1 WHERE instrumento_id = $2 AND aluno_id = $3',
    closingDelete: 'DELETE FROM gradebook.fechamento WHERE oferta_id = $1 AND aluno_id = $2',
    closingInsert: 'INSERT INTO gradebook.fechamento (oferta_id, aluno_id, am1_fonte, am2_fonte, am3_fonte, rec1, rec2, rec3, rec_nc_mask, rec_rr_mask, u_fonte) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)',
    closingUpdate: 'UPDATE gradebook.fechamento SET am1_fonte = $1, am2_fonte = $2, am3_fonte = $3, rec1 = $4, rec2 = $5, rec3 = $6, rec_nc_mask = $7, rec_rr_mask = $8, u_fonte = $9 WHERE oferta_id = $10 AND aluno_id = $11',
    closingHistory: 'INSERT INTO gradebook.fechamento_historico (importacao_id, oferta_id, aluno_id, campo, valor_anterior, valor_novo, estado_anterior, estado_novo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
  } as const;
  const BUFFERED_CATEGORY_BY_SQL_V11 = new Map(Object.entries(BUFFERED_IMPORT_SQL_V11).map(([category, text]) => [compactSql(text), category as keyof BufferedMutationRowsV11]));
2) classifyRun (linhas 225-321): mantenha o guard de histórico granular (linhas 231-236) enquanto essas tabelas existirem. Troque os seis `if` com startsWith/regex por uma busca exata:
  ANTES: if (sql.startsWith('update gradebook.fechamento set am1_fonte = $1')) { assertLength(values, 11, 'closing-update'); ... }
  DEPOIS: const category = BUFFERED_CATEGORY_BY_SQL_V11.get(sql); if (!category) return null; switch (category) { case 'closingUpdate': assertLength(values, 11, 'closing-update'); return { category, row: this.closingRow(values, true) }; ... }
  Em cada caso, mantenha o mesmo assertLength e a mesma conversão de hoje. Um SQL diferente passa a seguir pelo caminho não agrupado (linhas 159-161), que é sempre correto.
3) relational-import-writer.ts:809, 819, 828, 868, 879, 898-900 e 1014: importe BUFFERED_IMPORT_SQL_V11 e use as constantes no lugar dos literais. Depois de compactSql o texto fica idêntico, então o comportamento não muda. O UPDATE multilinha da linha 898 vira uma linha só, o que é equivalente.
4) Testes: em tests/gradebook/import/relational-import-write-buffer-v11.test.ts:77-89, importe as constantes em vez das cópias. Acrescente dois casos negativos: um `INSERT INTO gradebook.fechamento (oferta_id, aluno_id, rec1, am1_fonte, ...)` com as colunas reordenadas e um `UPDATE gradebook.fechamento SET am1_fonte = $1, rec1 = $2, ...` com outra ordem. Os dois devem chegar ao underlying sem `jsonb_to_recordset`.
5) Validação: `npx vitest run tests/gradebook/import/relational-import-write-buffer-v11.test.ts tests/gradebook/import/relational-multiyear-rr-v1.test.ts tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts tests/gradebook/import/relational-import-atomicity-v11.test.ts`, depois `npm run verify`. Não há migration nem mudança de contrato externo.

**Ganho**

Remove a ambiguidade do reconhecimento por prefixo e cria uma fonte única do SQL. Uma mudança futura no escritor passa a cair no caminho não agrupado, que é correto, em vez de corromper notas sem aviso.

**Risco / cuidados da correção**

Baixo, desde que os textos sejam copiados exatamente. O importador homologado não muda de comportamento.

<details><summary>Notas da verificação</summary>

Verificador: O acoplamento por texto existe, mas o achado exagera o efeito. groupedRun (relational-import-write-buffer-v11.ts:483-500) recusa o lote quando `resultChanges(result) !== chunk.rows`. Assim, trocar a ordem do WHERE em UPDATE/DELETE de nota ou de fechamento quase sempre termina em `gradebook-import-buffer-write-count-mismatch`, não em corrupção silenciosa. Além disso, há testes de integração em PGlite que passam pelo escritor real e pelo buffer e conferem os valores gravados: relational-multiyear-rr-v1.test.ts:191 (rec_rr_mask, rec_nc_mask, rec1) e authoritative-snapshot-862-postgres.test.ts (valor da nota). Logo, a frase "nenhum teste quebraria" está errada. O risco que sobra é a reordenação de colunas nos INSERT de fechamento e fechamento_historico e no SET do UPDATE de fechamento, que só são conferidos pelo prefixo. A severidade cai para baixa.

</details>

---

### MAN-036 · BAIXA · Classes de erro sem `name`: os logs de grupos e acessos registram sempre "Error", e `GraphTokenError.stage/slot` nunca é lido

| Campo | Valor |
|---|---|
| Local | [`server/graph/request-policy-v1.ts:10-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/request-policy-v1.ts#L10-L18) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/graph/client.ts:19-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/client.ts#L19-L26)<br>[`server/http/security.ts:131-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/security.ts#L131-L138)<br>[`server/platform/groups/groups-store-v1.ts:37-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L37-L41)<br>[`server/platform/groups/groups-http-v1.ts:462-471`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L462-L471)<br>[`server/platform/access-http-v1.ts:157-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/access-http-v1.ts#L157-L166)<br>[`server/platform/groups/group-rules-v1.ts:77-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/group-rules-v1.ts#L77-L83)<br>[`server/platform/groups/groups-context-v1.ts:86-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-context-v1.ts#L86-L93)<br>[`server/platform/groups/groups-delete-v1.ts:158-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-delete-v1.ts#L158-L160) |

**Evidência**

`````ts
request-policy-v1.ts:10-18: `export class GraphError extends Error { constructor(readonly status..., readonly correlationId..., readonly retryAfterSeconds?) { super(`Graph request failed (${status})`); } }`, sem `name`. Também sem `name`: client.ts:19-26 (`GraphTokenError`, com `stage` e `slot`), security.ts:131-138 (`HttpError`) e groups-store-v1.ts:37-41 (`RuleLockUnreachableV1`).
Os logs usam `name`: groups-http-v1.ts:464-470 `message: error instanceof Error ? error.name : 'unknown'`; access-http-v1.ts:160-165; group-rules-v1.ts:77-83; groups-context-v1.ts:87-93; groups-delete-v1.ts:160 `token:${cause instanceof Error ? cause.name : 'unknown'}`.
Grep: nenhum arquivo importa `GraphTokenError` nem lê `.stage` ou `.slot` desse erro.
`````

**Problema**

Uma subclasse de Error herda `name === 'Error'`. Quando Grupos ou Acessos respondem 503, o log `groups_failed`/`access_grants_failed` registra `"message":"Error"` tanto para Graph 5xx/403/401 quanto para falha de emissão do token ou recusa de certificado. Não dá para distinguir a causa sem reproduzir. A informação segura que já existe (status HTTP, estágio do token, id de correlação enviado ao Graph) é perdida, e os campos `stage`/`slot` de `GraphTokenError` viram dados mortos.

**Correção necessária (passo a passo, linha a linha)**

1) request-policy-v1.ts:10: na classe, `override readonly name = 'GraphError';`.
2) client.ts:19: `override readonly name = 'GraphTokenError';`.
3) security.ts:131: `override readonly name = 'HttpError';`. groups-store-v1.ts:37: `override readonly name = 'RuleLockUnreachableV1';`.
4) Nos logs de 5xx, acrescente só dados técnicos não pessoais. Por exemplo, em groups-http-v1.ts:466-469 e access-http-v1.ts:161-164:
```
message: error instanceof Error ? error.name : 'unknown',
...(error instanceof GraphError ? { graphStatus: error.status, graphRequestId: error.correlationId } : {}),
...(error instanceof GraphTokenError ? { tokenStage: error.stage, slot: error.slot } : {}),
```
(`graphRequestId` é o UUID aleatório enviado como client-request-id; não é dado pessoal.)
5) Confira com Grep que nenhum código compara `error.name === 'Error'`; não há ocorrências.
6) Teste: `expect(new GraphError(503, 'x').name).toBe('GraphError')` e uma asserção de que o log de `groups_failed` contém `graphStatus` quando o port simulado lança GraphError.
7) Validação: `npm run verify`.

**Ganho**

Diagnóstico direto pelos logs das falhas de Grupos e Acessos (Graph, token ou banco), sem expor PII, e os campos já existentes passam a servir para algo.

**Risco / cuidados da correção**

Muito baixo: `instanceof` não muda; só o `name` e campos extras de log.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. GraphError (request-policy-v1.ts:10-18), GraphTokenError (client.ts:19-26), HttpError (security.ts:131-138) e RuleLockUnreachableV1 (groups-store-v1.ts:37-41) não definem `name` e herdam 'Error'. Os logs de 5xx de Grupos e Acessos registram `error.name` (groups-http-v1.ts:469, access-http-v1.ts:163, group-rules-v1.ts:81, groups-context-v1.ts:91), o que hoje produz "Error" para causas diferentes. Nenhum arquivo importa GraphTokenError nem lê `.stage`/`.slot`. Não há código que compare `error.name === 'Error'` com essas classes: os testes que esperam 'Error' (por exemplo tests/student-portal/admin/admin-failure-detail-v1.test.ts:18-22) usam `new Error` puro. tsconfig.server.json tem `noImplicitOverride: true`, então o `override readonly name = '...'` sugerido é obrigatório e compila. Os campos extras de log (status, client-request-id aleatório, estágio do token) não contêm dados pessoais. A severidade baixa é adequada.

</details>

---

### MAN-037 · BAIXA · Pesquisa do Centro mostra para Configurações uma descrição técnica e incorreta ('Leitura segura das chaves e metadados...')

| Campo | Valor |
|---|---|
| Local | [`server/platform/manifest.ts:34-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/manifest.ts#L34-L42) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`src/platform/search.tsx:61-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx#L61-L63)<br>[`src/platform/search-model.ts:32-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L32-L36)<br>[`shared/platform-contract.ts:41-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-contract.ts#L41-L66)<br>[`shared/platform-snapshot-v2.ts:13-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-snapshot-v2.ts#L13-L27)<br>[`server/platform/snapshot.ts:11-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/snapshot.ts#L11-L12)<br>[`tests/capabilities.test.ts:40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/capabilities.test.ts#L40) |

**Evidência**

`````ts
manifest.ts:35-41:
```
id: 'platform.settings',
name: 'Configurações',
description: 'Leitura segura das chaves e metadados de configuração da plataforma.',
...
requiredRole: 'ADMINISTRADOR',
```
src/platform/search-model.ts:32-36 copia `module.description`, e src/platform/search.tsx:61-63 exibe o texto em `<span className="... text-xs text-muted">{item.description}</span>`. Configurações hoje contém Acessos e Grupos (src/platform/pages.tsx:265-266), com escrita e não só leitura.
manifest.ts:23 `z.array(coreModuleSchema).parse([...])` roda a cada carga do isolate sobre um literal fixo. O módulo 'Saúde' (25-33) exige `area.saude`, concedível a quem não é administrador (server/auth/capabilities.ts:36-41), mas declara `requiredRole: 'ADMINISTRADOR'`; nenhuma tela lê `requiredRole` (grep em src: só a definição em src/platform/notes-module.ts:10).
`````

**Problema**

server/platform/manifest.ts:37 define para o módulo 'platform.settings' a descrição 'Leitura segura das chaves e metadados de configuração da plataforma.'. Esse texto vai no snapshot e é exibido pela pesquisa do Centro: `buildSearchItems` copia `module.description` (src/platform/search-model.ts:32-36), e src/platform/search.tsx:61-63 o renderiza sob o rótulo. A área Configurações, porém, contém Ano letivo, Duração da sessão, Acessos, Grupos e Regras de grupos (src/platform/pages.tsx:253-266), com operações de escrita (conceder acessos, criar e excluir grupos), e não 'leitura de chaves e metadados'. O texto é técnico e incorreto, contrariando a regra #846 (textos de interface úteis à operação). A própria página já usa um subtítulo correto e enxuto: 'Ano letivo, duração da sessão, acessos e grupos do Centro.' (src/platform/pages.tsx:250).

Observação, sem ação aqui: o `requiredRole: 'ADMINISTRADOR'` fixo do módulo Saúde (manifest.ts:31), cuja capacidade `area.saude` pode ser concedida a quem não é administrador, faz parte do contrato da plataforma (shared/platform-contract.ts:47 e 57, shared/platform-snapshot-v2.ts:24, tests/capabilities.test.ts:38-44, tests/platform-contract.test.ts:21-23). A remoção exige issue de contrato própria. O `parse` do zod na linha 23 roda uma vez por isolate sobre três objetos e não tem custo relevante.

**Correção necessária (passo a passo, linha a linha)**

1) server/platform/manifest.ts:37
   ANTES: `description: 'Leitura segura das chaves e metadados de configuração da plataforma.',`
   DEPOIS: `description: 'Ano letivo, duração da sessão, acessos e grupos do Centro.',`
   (mesmo texto do subtítulo da página em src/platform/pages.tsx:250; nenhum texto novo é criado).
2) Não há chamadores a ajustar: o texto só é lido por src/platform/search-model.ts:35 e entra no `searchText` (linha 42). Quem procura por 'acessos', 'grupos' ou 'sessão' passa a encontrar a área, o que é desejável. Grep em tests/ não encontra asserções do texto antigo ('Leitura segura', 'chaves e metadados').
3) Não mexa em `requiredRole`, `state` nem no `parse` nesta correção. Uma eventual retirada de `requiredRole` mexe em shared/platform-contract.ts:41-66, shared/platform-snapshot-v2.ts:13-27, src/platform/notes-module.ts:10, tests/capabilities.test.ts:38-44 e tests/platform-contract.test.ts:21-28, e deve ter issue de contrato própria.
4) Validação: `npm run verify`. Na pesquisa do Centro, digite 'Configurações' (e 'grupos') e confira a nova descrição.

**Ganho**

Texto de interface correto e enxuto na pesquisa, e menos trabalho em runtime na carga do módulo.

**Risco / cuidados da correção**

Baixo para o texto e o `satisfies`; a remoção de campos do contrato exige issue própria.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo do achado está correto: a descrição de 'Configurações' (manifest.ts:37) só aparece na pesquisa (src/platform/search-model.ts:32-36 → src/platform/search.tsx:61-63) e está tecnicamente errada para uma área que concede acessos e cria ou exclui grupos (src/platform/pages.tsx:263-266). O texto proposto, porém, inventa uma frase nova, quando a própria página já tem um subtítulo aprovado: 'Ano letivo, duração da sessão, acessos e grupos do Centro.' (src/platform/pages.tsx:250). Reutilizá-lo atende à regra #846 sem criar texto novo. A troca de `z.array(coreModuleSchema).parse` por `satisfies` não traz ganho mensurável: são três objetos, uma vez por isolate, e coreModuleSchema é usado em tests/platform-contract.test.ts:8 e 27. O ponto sobre `requiredRole` mexe no contrato da plataforma e não deve entrar nesta correção.

</details>

---

### MAN-038 · BAIXA · Turnstile: hostname e action escritos como literais separados no servidor e no cliente, em vez de derivar do contrato

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/turnstile-v1.ts:73-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L73-L74) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`src/features/student-portal/auth/turnstile-widget-v1.tsx:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/turnstile-widget-v1.tsx#L41)<br>[`server/student-portal/runtime/http-v1.ts:81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L81)<br>[`shared/student-portal-contracts/core-v1.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/core-v1.ts#L4) |

**Evidência**

`````ts
turnstile-v1.ts:74: `result.hostname === 'aluno.escolaieda.com' && result.action === TURNSTILE_ACTION_V1`; turnstile-v1.ts:8: `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';`; o widget define o mesmo valor à parte em src/features/student-portal/auth/turnstile-widget-v1.tsx:41: `action: 'student_portal_auth'`. O contrato já tem `PORTAL_ORIGIN_V1 = 'https://aluno.escolaieda.com'` (shared/student-portal-contracts/core-v1.ts:4), usado por qrUrlV1 e qr-service.
`````

**Problema**

Configuração duplicada entre cliente e servidor (H). Se a action mudar só no widget, ou a origem do Portal mudar só em PORTAL_ORIGIN_V1, toda verificação de risco passa a 'rejected', e as famílias que atingem challengeAfter não conseguem mais entrar. Nada no build detecta a divergência.

**Correção necessária (passo a passo, linha a linha)**

1) Mover `TURNSTILE_ACTION_V1` para shared/student-portal-contracts/auth-v1.ts e importá-lo em turnstile-v1.ts (que pode reexportar para os testes atuais em tests/student-portal/auth/turnstile-v1.test.ts) e em turnstile-widget-v1.tsx:41 (`action: TURNSTILE_ACTION_V1`).
2) turnstile-v1.ts:74 → `result.hostname === new URL(PORTAL_ORIGIN_V1).hostname`, com a constante calculada uma vez no módulo: `const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;`.
3) Opcional: runtime/http-v1.ts:81 e 119 comparam com o literal 'https://aluno.escolaieda.com' e podem usar PORTAL_ORIGIN_V1.
Validar com tests/student-portal/auth/turnstile-v1.test.ts e npm run verify.

**Ganho**

Um único ponto de verdade para origem e action, evitando um bloqueio silencioso do desafio de risco.

**Risco / cuidados da correção**

Muito baixo (mesmos valores).

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: o servidor compara `result.hostname === 'aluno.escolaieda.com'` (turnstile-v1.ts:74), enquanto a origem oficial já está em PORTAL_ORIGIN_V1 (core-v1.ts:4). O widget repete a action como literal `action: 'student_portal_auth'` (turnstile-widget-v1.tsx:41) em vez de importar TURNSTILE_ACTION_V1 (turnstile-v1.ts:8). O teste turnstile-v1.test.ts usa a constante do servidor e não detectaria uma divergência só no widget. A correção usa os mesmos valores e tem risco mínimo. Como sugestão, colocar a constante em core-v1.ts, ao lado de PORTAL_ORIGIN_V1, evita puxar os schemas de auth-v1 para o chunk do widget. Severidade baixa adequada.

</details>

---

### MAN-039 · BAIXA · Validação do contexto administrativo confiável repetida em seis lugares, com divergências e validação dupla na mesma chamada

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/admin-rate-limit-v1.ts:28-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-rate-limit-v1.ts#L28-L43) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/composition/admin-v1.ts:24-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-v1.ts#L24-L51)<br>[`server/student-portal/composition/reconciliation-v1.ts:17-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/reconciliation-v1.ts#L17-L36)<br>[`server/student-portal/composition/monitoring-v1.ts:11-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/monitoring-v1.ts#L11-L23)<br>[`server/student-portal/composition/live-drain-v1.ts:5-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/live-drain-v1.ts#L5-L16)<br>[`server/student-portal/admin/api-v1.ts:74-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L74-L87) |

**Evidência**

`````ts
O mesmo bloco `trustedAdminContextV1.safeParse(...)`, `const age = Date.now() - Date.parse(...authenticatedAt)`, `age < 0 || age > 300_000` e comparação de tenant aparece em admin-rate-limit-v1.ts:28-43, admin-v1.ts:24-38, reconciliation-v1.ts:17-31, monitoring-v1.ts:11-23, live-drain-v1.ts:5-16 e admin/api-v1.ts:74-87. Há divergências: admin-rate-limit-v1.ts:38 aceita `['production', 'local']`, enquanto os demais exigem 'production'; admin-v1.ts:33, reconciliation-v1.ts:26 e admin-rate-limit-v1.ts:39 chamam `env.PORTAL_ADMIN_TENANT_ID.toLowerCase()` sem `?.`, e monitoring-v1.ts:20 e live-drain-v1.ts:14 usam `?.`. Em admin-v1.ts:47-51 e reconciliation-v1.ts:35, depois de validar, chamam `limitAdminOperationV1(env, trusted.data, ...)`, que repete o parse e as mesmas checagens.
`````

**Problema**

Uma regra de segurança da fronteira RPC (frescor de 5 min, tenant, ambiente, capability) mantida em seis cópias tende a divergir, e já divergiu em ambiente e no tratamento de tenant indefinido. A validação dupla por chamada é trabalho repetido. Uma futura mudança (por exemplo, no prazo de 300 s) pode ficar incompleta e abrir ou fechar uma das rotas sem querer.

**Correção necessária (passo a passo, linha a linha)**

1) Em monitoring-v1.ts (arquivo existente, sem camada nova), substitua `assertPortalMonitoringContextV1` por uma função reutilizável: `export function trustedPortalContextV1(env: PortalCompositionEnvV1, input: unknown, options: { write?: boolean; environments?: readonly string[] } = {}) { const parsed = trustedAdminContextV1.safeParse(input); if (!parsed.success) return null; const age = Date.now() - Date.parse(parsed.data.authenticatedAt); if (!(options.environments ?? ['production']).includes(env.PORTAL_ENVIRONMENT) || age < 0 || age > 300_000 || parsed.data.tenantId.toLowerCase() !== env.PORTAL_ADMIN_TENANT_ID?.toLowerCase() || (options.write && parsed.data.capability !== 'platform.settings.write')) return null; return parsed.data; }` e mantenha `assertPortalMonitoringContextV1 = (env, input) => { if (!trustedPortalContextV1(env, input)) throw new Error('portal-monitor-forbidden'); }`. 2) admin-v1.ts:24-38 e reconciliation-v1.ts:17-31: use `trustedPortalContextV1(env, context, { write: kind === 'command' })`. 3) admin-rate-limit-v1.ts: separe `limitTrustedOperationV1(env, trusted, family)` (linhas 44-51) da validação. `limitAdminOperationV1` (RPC pública `limitOperation`) valida com `trustedPortalContextV1(env, context, { environments: ['production', 'local'] })` e chama a interna; admin-v1.ts e reconciliation-v1.ts chamam direto a interna com o contexto já validado. 4) live-drain-v1.ts:5-16: reaproveite a função, mantendo o schema `liveDrainContextV1` e o gate `PORTAL_SERVING_ENABLED`. 5) Testes: tests/student-portal/runtime/admin-pages-rate-limit.workerd.ts, tests/admin-rate-limit-v1.test.ts e os testes RPC de monitoramento devem continuar verdes. Acrescente um caso com `authenticatedAt` de 301 s, que deve dar 'forbidden' em todas as RPCs. Validação: `npm run verify`.

**Ganho**

Uma única regra de fronteira RPC, menos divergência e um parse a menos por chamada administrativa.

**Risco / cuidados da correção**

Baixo, se as diferenças intencionais ('local' só no limitador, serving gate no drain) forem preservadas como opções.

---

### MAN-040 · BAIXA · Stub de sinais obtido com cast duplo 'as unknown as', que esconde o contrato RPC do Durable Object

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/signals-v1.ts:13-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/signals-v1.ts#L13-L18) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/live/live-connect-v1.ts:10-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-connect-v1.ts#L10-L17)<br>[`server/student-portal/live/live-updates-v1.ts:129-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L129-L134) |

**Evidência**

`````ts
signals-v1.ts:17-18: `export const portalSignalStubV1 = (env: PortalCompositionEnvV1) => portalLiveStubV1(env, 'admin') as unknown as PortalSignalStubV1;`. A interface do stub (live/live-connect-v1.ts:10-17, `LiveStubV1`) declara só `fetch`, `renewSecurity`, `publish` e `presence`, enquanto o DO implementa também `recordOperationalSignal` e `operationalSignals` (live-updates-v1.ts:129-134).
`````

**Problema**

O cast duplo desliga a checagem de tipos entre a composição e o Durable Object. Se `recordOperationalSignal` ou `operationalSignals` mudarem de nome ou assinatura em live-updates-v1.ts, o TypeScript não acusa, e as falhas viram silenciosamente 'sem sinais', porque os chamadores engolem erros (observed-self-v1.ts:32-34 e signals-v1.ts:46-48).

**Correção necessária (passo a passo, linha a linha)**

1) live/live-connect-v1.ts:10-17: acrescente à interface `LiveStubV1`: `recordOperationalSignal(input: unknown): Promise<boolean>; operationalSignals(): Promise<unknown>;`. 2) signals-v1.ts:13-18: apague a interface local `PortalSignalStubV1` e troque por `export const portalSignalStubV1 = (env: PortalCompositionEnvV1) => portalLiveStubV1(env, 'admin');`. 3) Opcionalmente, para que a interface acompanhe a classe, declare em live-updates-v1.ts `export class PortalLiveUpdatesV1 extends DurableObject<...> implements Omit<LiveStubV1, 'fetch'>`. Validação: `npm run typecheck`/`npm run verify`.

**Ganho**

O contrato entre composição e DO volta a ser verificado em tempo de compilação.

**Risco / cuidados da correção**

Nenhum: só tipos.

---

### MAN-041 · BAIXA · OPERATIONS_V1.md desatualizado: limite de rate limit divergente, sinais da fila de jobs removida e evento de métrica substituído

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/OPERATIONS_V1.md:35-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/OPERATIONS_V1.md#L35-L70) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`wrangler.student-portal.jsonc:59-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L59-L60)<br>[`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84)<br>[`server/student-portal/observability/metrics-v1.ts:282`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L282)<br>[`docs/student-portal/README.md:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/README.md#L7) |

**Evidência**

`````md
A linha 68 diz "Proposta: global600/min e sujeito30/min", mas produção usa `{ "name": "PORTAL_AUTH_GLOBAL", ... "simple": { "limit": 3000, "period": 60 } }` (wrangler.student-portal.jsonc:59). As linhas 51-52 ("Job sem lease válido e atrasado", "Job esgotado | failed e attempts≥5"), 57 ("Fila de publicação devida") e 70 ("Consumir publicação por claim/lease ... Não executar lote100 de KDF") descrevem a fila student_portal.publication_job, que não recebe INSERT desde o cutover (trigger da migration 0009:18-20) e tem 1119 linhas congeladas. A linha 35 diz que `student-portal-db-lifecycle-v1` valeu só "até 14/11/2026". Mesmo assim, emitPortalDbLifecycleMetricV1 (metrics-v1.ts:282) continua no código, usado apenas por tests/student-portal/security/metrics-v1.test.ts.
`````

**Problema**

O roteiro de operação, referenciado em docs/student-portal/README.md:7 como o guia de abertura e contenção, orienta reações a sinais que não medem mais nada e cita um limite de autenticação cinco vezes menor que o real. Num incidente, o operador pode concluir errado sobre capacidade ou backlog (C5).

**Correção necessária (passo a passo, linha a linha)**

1) Linha 68: troque por "global 3000/min (PORTAL_AUTH_GLOBAL) e sujeito 30/min (PORTAL_AUTH_SUBJECT), conforme wrangler.student-portal.jsonc", ou remova os números e aponte para o wrangler.
2) Linhas 51-52, 57 e 70: remova as linhas da fila de jobs, junto com a remoção dos agregados em maintenance-health-v1.ts (ver achado da fila legada), ou marque-as como legado sem efeito.
3) Linha 35: registre só o evento atual `student-portal-operation-v1` com openRoleMs/applicationMs/attempts. Em issue do arquivo metrics-v1.ts, remova emitPortalDbLifecycleMetricV1/portalDbLifecycleMetricV1 (metrics-v1.ts:130-140, 282-290) e o teste correspondente.
Validação: revisão do diff da documentação. Nenhum código depende do .md.

**Ganho**

Um roteiro operacional que bate com a configuração e os sinais reais.

**Risco / cuidados da correção**

Nenhum para produção; só documentação.

---

### MAN-042 · BAIXA · Listas de campos de política e chaves de escopo duplicadas: uma nova opção exige editar de 4 a 6 listas, e esquecer uma descarta o valor em silêncio

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/policies/policy-service-v1.ts:33-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L33-L92) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`shared/student-portal-contracts/policy-v1.ts:188-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L188-L219)<br>[`server/student-portal/policies/policy-service-v1.ts:583-589`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L583-L589)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:129-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L129-L140)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:636-659`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L636-L659)<br>[`server/student-portal/publication/scoped-source-v2.ts:8-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-source-v2.ts#L8-L16)<br>[`shared/student-portal-contracts/customizations-v1.ts:61-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/customizations-v1.ts#L61-L65) |

**Evidência**

`````ts
policy-service-v1.ts:33-47 define FIELDS com os mesmos 13 campos e na mesma ordem de POLICY_FIELDS_V1 (shared/student-portal-contracts/policy-v1.ts:205-219). OPTIONAL_SCHOOL_FIELDS (50-57) repete as chaves de OPTIONAL_STORED_POLICY_DEFAULTS_V1 (policy-v1.ts:188-199), e OPTIONAL_SCHOOL_DEFAULTS_V1 (62-63) é só um alias. initializeDefaults repete 3 delas como lista de exclusão (583-589). postgres-persistence-v1.ts:636-659 tem uma quarta cópia. Chave de escopo: `key()` (87-92: `'school:2026'`, `` `class:2026:${scope.classId}` ``...) duplica scopedKeyV2 (scoped-source-v2.ts:8-16), scopeKey (postgres-persistence-v1.ts:129-140) e shared/student-portal-contracts/customizations-v1.ts:61-65. applySettingsSetV1 (425-440) itera só sobre FIELDS: `for (const field of FIELDS) { if (!(field in command.value)) continue; ...`.
`````

**Problema**

As migrations 0020, 0021, 0027, 0028 e 0032 mostram que novas opções aparecem com frequência. Se alguém acrescentar o campo em POLICY_FIELDS_V1/settingsValueV1 e esquecer FIELDS, o comando settings-set é validado pelo contrato, mas o campo é ignorado sem erro e nunca é salvo. Se esquecer OPTIONAL_SCHOOL_FIELDS, schoolDefaultsV1 passa a rejeitar a escola inteira ('student-portal-policy-defaults-unavailable').

**Correção necessária (passo a passo, linha a linha)**

1) policy-service-v1.ts:33-47: troque o literal por `const FIELDS = POLICY_FIELDS_V1;`, importado de policy-v1.
2) Linhas 50-57: `const OPTIONAL_SCHOOL_FIELDS: ReadonlySet<Field> = new Set(Object.keys(OPTIONAL_STORED_POLICY_DEFAULTS_V1) as Field[]);`. Remova o alias 62-63 e use OPTIONAL_STORED_POLICY_DEFAULTS_V1 direto na linha 299.
3) Linhas 583-589 (se initializeDefaults permanecer): troque a lista fixa por `!(field in OPTIONAL_STORED_POLICY_DEFAULTS_V1) || defaults[field] === true`, ou remova junto com o achado de código usado só por testes.
4) Chave de escopo: concentre num único `policyScopeKeyV1(scope: PolicyScopeV1)` exportado (o switch de customizations-v1.ts:61-65 já cobre os quatro tipos) e use-o em key(), em scopedKeyV2 e no contrato. Mexer em shared exige issue de contrato.
5) A cópia em postgres-persistence-v1.ts:636-659 some ao remover compareAndSetSettings (código morto).
Validação: tests/student-portal/policies/*.test.ts e tests/student-portal/admin/shift-policies-v1.test.ts.

**Ganho**

Uma fonte única para a lista de opções e para o formato das chaves, eliminando a classe de erro em que a opção é aceita pela API mas não é persistida.

**Risco / cuidados da correção**

Baixo. As listas são idênticas hoje, e a troca não muda a ordem nem o conteúdo.

---

### MAN-043 · BAIXA · Contratos de desempenho pegam variantes da união V2 por índice (.options[n]) e redefinem os mesmos primitivos (id, milli, count, members, lens, ano, 1000)

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/performance/performance-analysis-v3.ts:9-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analysis-v3.ts#L9-L20) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`shared/gradebook-contracts/performance/performance-analytics-v6.ts:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L8)<br>[`shared/gradebook-contracts/performance/performance-dashboard-v5.ts:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-dashboard-v5.ts#L16)<br>[`shared/gradebook-contracts/performance/performance-dashboard-v5.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-dashboard-v5.ts#L36)<br>[`shared/gradebook-contracts/performance/performance-term-comparison-v4.ts:12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-term-comparison-v4.ts#L12)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L25)<br>[`shared/gradebook-contracts/settings/assessment-names-v1.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/settings/assessment-names-v1.ts#L32)<br>[`shared/gradebook-contracts/settings/year-reset-contract-v1.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/settings/year-reset-contract-v1.ts#L10)<br>[`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L12)<br>[`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L122) |

**Evidência**

`````ts
Acesso posicional: analysis-v3.ts:9 `const matrixRequest = performanceRequestSchemaV2.options[1];`, :10 `const matrixResponse = performanceResponseSchemaV2.options[2];`, :202 `performanceResponseSchemaV2.options[0].shape.state`. O mesmo padrão aparece em analytics-v6.ts:8, 90 e 287; dashboard-v5.ts:16, 132-133 e 241; term-comparison-v4.ts:12, 94 e 197; e server/.../performance-term-comparison-v4.ts:122.
Primitivos redefinidos: `const id = z.number().int().positive().max(2_147_483_647)` em analysis-v3.ts:18, analytics-v6.ts:12, dashboard-v5.ts:37, term-comparison-v4.ts:16 e learning-v1.ts:4 (e `min(1)` em relational-performance-v2.ts:24). `milli` em analysis-v3.ts:19 e dashboard-v5.ts:39. `members` em analysis-v3.ts:74-77, dashboard-v5.ts:40-43 e term-comparison-v4.ts:72-75. dashboard-v5.ts:36 `z.enum(['result', 'quantitative', 'qualitative', 'assessments'])` duplica `PERFORMANCE_LENSES_V3` (analysis-v3.ts:11). analytics-v6.ts:204 `> 1000` duplica `PERFORMANCE_LIMITS_V2.pairs`. O esquema do ano `z.number().int().min(GRADEBOOK_ACADEMIC_YEAR_MIN_V2).max(GRADEBOOK_ACADEMIC_YEAR_MAX_V2)` se repete em relational-performance-v2.ts:25-29, assessment-names-v1.ts:32-36 e year-reset-contract-v1.ts:10-14, e onedrive-sync-contract-v1.ts:12 escreve os literais `min(2000).max(9999)`.
`````

**Problema**

Inserir ou reordenar uma variante em performanceResponseSchemaV2/performanceRequestSchemaV2 troca silenciosamente o schema usado por quatro contratos (o TypeScript só acusa quando as formas divergem). Os primitivos copiados em cinco arquivos podem divergir num ajuste de limite, e o OneDrive já fixa os literais do intervalo de ano em vez das constantes.

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-v2.ts: nomear e exportar `performanceIdSchemaV2 = id`, `performanceMilliSchemaV2 = milli`, `performanceCountSchemaV2 = count`, `performanceFailureSchemaV2 = failure`, `performanceMatrixRequestSchemaV2 = z.object({...scope, operation: z.literal('matrix'), statuses: ...}).strict()` e `performanceMatrixResponseSchemaV2 = z.object({...ready, ...selected, operation: z.literal('matrix'), ...}).strict()`, e montar as uniões das linhas 49-80 e 243-292 com essas constantes.
2) Substituir `performanceRequestSchemaV2.options[1]` por `performanceMatrixRequestSchemaV2` (analysis-v3.ts:9, analytics-v6.ts:90, dashboard-v5.ts:16, term-comparison-v4.ts:12), `performanceResponseSchemaV2.options[2]` por `performanceMatrixResponseSchemaV2` (analysis-v3.ts:10, analytics-v6.ts:8) e `performanceResponseSchemaV2.options[0]` por `performanceFailureSchemaV2` (analysis-v3.ts:202, analytics-v6.ts:287, dashboard-v5.ts:241, term-comparison-v4.ts:197).
3) Importar id, milli, count e members nos demais arquivos. Em dashboard-v5.ts:36, `const lens = z.enum(PERFORMANCE_LENSES_V3);`. Em analytics-v6.ts:204, `PERFORMANCE_LIMITS_V2.pairs`.
4) shared/gradebook-contracts/academic-year-v2.ts: exportar `gradebookAcademicYearSchemaV2 = z.number().int().min(GRADEBOOK_ACADEMIC_YEAR_MIN_V2).max(GRADEBOOK_ACADEMIC_YEAR_MAX_V2)` e usá-lo em relational-performance-v2.ts:25, assessment-names-v1.ts:32, year-reset-contract-v1.ts:10, onedrive-sync-contract-v1.ts:12, council/relational-council-v3.ts:28 e audit/import-diagnostic-treatment-v1.ts:32. Não altera nenhuma trava de ano corrente, só o intervalo 2000-9999 já existente.
Validação: `npm run verify`. O wire não muda, porque os schemas resultantes são idênticos.

**Ganho**

Remove a dependência frágil da ordem das variantes e cerca de 30 linhas de primitivos repetidos, com uma fonte única para limites e ano.

**Risco / cuidados da correção**

Muito baixo: refatoração estrutural sem mudança de formato. O tsc e os testes de contrato existentes detectam qualquer desvio.

---

### MAN-044 · BAIXA · Classificador do máximo marca 0, negativo e não finito como 'numeric', contra a própria semântica declarada; quatro consumidores refazem a checagem de formas diferentes

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/source/source-contract-v2.ts:150-182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v2.ts#L150-L182) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C22 |
| Outros locais | [`src/features/gradebook/import/canonical-import-v9.ts:220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L220)<br>[`src/features/gradebook/import/audit-rules-v1.ts:162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L162)<br>[`src/features/gradebook/import/import-diagnostics-v1.ts:279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L279)<br>[`src/features/gradebook/import/import-diagnostics-v1.ts:303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L303) |

**Evidência**

`````ts
source-contract-v2.ts:154 declara `nonPositiveNumericMaximum: 'insufficient-data',`, mas source-contract-v2.ts:180 classifica qualquer número como válido: `if (typeof rawValue === 'number') return { state: 'numeric', rawValue, provenance };`.
Cada consumidor refaz a regra à sua maneira:
- canonical-import-v9.ts:220-222 `if (configuration.state !== 'numeric') return null; if (!Number.isFinite(configuration.rawValue) || configuration.rawValue <= 0) return null; return canonicalMilliV9(configuration.rawValue);` (lança erro se houver mais de 3 casas decimais, linha 122);
- audit-rules-v1.ts:162 `configuration?.state === 'numeric' && positive(configuration.rawValue)`;
- import-diagnostics-v1.ts:279-280 `if (configuration?.state !== 'numeric' || configuration.rawValue <= 0) return null; return Math.round(configuration.rawValue * 1000);` (sem Number.isFinite e sem a guarda de 3 casas);
- import-diagnostics-v1.ts:303 `configuration?.state === 'numeric' && configuration.rawValue > 0`.
`````

**Problema**

A regra "máximo só vale se for positivo" está espalhada por quatro lugares, com conversões diferentes para milésimos: canonicalMilliV9 com guarda de 3 casas em um, Math.round(x*1000) em outro. Diagnóstico e importação podem discordar sobre o mesmo máximo; com 4 casas decimais, por exemplo, o diagnóstico aceita e a importação canônica lança erro. O estado 'numeric' do contrato não diz o que promete.

**Correção necessária (passo a passo, linha a linha)**

Abrir issue [BN][CONTRATO].
1) source-contract-v2.ts:52-77: acrescentar a variante `| { readonly state: 'non-positive'; readonly rawValue: number; readonly provenance: SourceCellProvenanceV1 }`.
2) source-contract-v2.ts:180: antes `if (typeof rawValue === 'number') return { state: 'numeric', rawValue, provenance };`; depois `if (typeof rawValue === 'number') return Number.isFinite(rawValue) && rawValue > 0 ? { state: 'numeric', rawValue, provenance } : { state: 'non-positive', rawValue, provenance };`.
3) Consumidores: canonical-import-v9.ts:221, remover a linha da checagem extra. audit-rules-v1.ts:162 → `configuration?.state === 'numeric' ? configuration.rawValue : null`. import-diagnostics-v1.ts:279-280 → `configuration?.state === 'numeric' ? canonicalMilliV9(configuration.rawValue) : null` (ou exportar um único conversor compartilhado). import-diagnostics-v1.ts:303 e :452 → `state === 'numeric'`. No mapa de textos por estado (import-diagnostics-v1.ts:341), incluir 'non-positive' com o mesmo texto de máximo inválido.
4) Testes: tests/gradebook/source-contract/source-contract-v2.test.ts, com casos 0, -1 e NaN → 'non-positive'.
Validação: `npm run verify` e uma importação de planilha real.

**Ganho**

Uma única regra de validade do máximo no contrato e conversão consistente entre diagnóstico e importação.

**Risco / cuidados da correção**

Baixo. Mudança de união discriminada: o TypeScript aponta todos os switch afetados.

---

### MAN-045 · BAIXA · Esquema do módulo do Centro definido duas vezes (servidor e cliente); estado 'planned' nunca é produzido

| Campo | Valor |
|---|---|
| Local | [`shared/platform-snapshot-v2.ts:11-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-snapshot-v2.ts#L11-L29) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`server/platform/manifest.ts:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/manifest.ts#L9)<br>[`shared/platform-contract.ts:39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-contract.ts#L39)<br>[`shared/public-demo-control-v1.ts:12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/public-demo-control-v1.ts#L12)<br>[`workers/public-portal-demo/index.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L14) |

**Evidência**

`````ts
shared/platform-snapshot-v2.ts:17-27
  coreModules: z.array(z.object({ id: text, name: text, description: text, route: z.enum(PLATFORM_ROUTES), state: z.enum(['ready', 'planned']), requiredRole: z.literal('ADMINISTRADOR'), capabilities })),
29: export type PlatformSnapshotV2 = PlatformSnapshotContract;

server/platform/manifest.ts:9-21 (cópia com .min(1)):
  const moduleStateSchema = z.enum(['ready', 'planned']);
  export const coreModuleSchema = z.object({ id: z.string().min(1), ..., state: moduleStateSchema, requiredRole: z.literal('ADMINISTRADOR'), capabilities: z.array(platformCapabilitySchema).min(1) });

shared/platform-contract.ts:39-49 declara o mesmo formato pela terceira vez como tipo TS (ModuleState, CoreModuleContract). Todos os módulos de manifest.ts usam state: 'ready'; grep por "'planned'" só encontra as três declarações.
Caso análogo: shared/public-demo-control-v1.ts:12-18 (tipo PublicDemoAuthorityV1) × workers/public-portal-demo/index.ts:14-22 (authoritySchema zod com os mesmos campos).
`````

**Problema**

O formato de um módulo do Centro existe em três lugares: tipo TS em platform-contract, zod do servidor e zod do cliente. As restrições já divergem: o servidor exige strings não vazias e pelo menos uma capability, o cliente não. Um campo novo precisa ser lembrado em três pontos, e o estado 'planned' é código morto mantido em todos eles. O arquivo se chama 'v2' mas o tipo é apenas um alias do contrato v1 e o servidor envia version '1.0.0'. O mesmo padrão aparece na autoridade da demo pública: o tipo fica em shared e o zod equivalente fica escrito à mão no worker.

**Correção necessária (passo a passo, linha a linha)**

1) shared/platform-snapshot-v2.ts: exporte um único `coreModuleSchemaV2 = z.object({ id: z.string().min(1), name: z.string().min(1), description: z.string().min(1), route: z.enum(PLATFORM_ROUTES), state: z.literal('ready'), requiredRole: z.literal('ADMINISTRADOR'), capabilities: z.array(z.enum(PLATFORM_CAPABILITIES)).min(1) })` e use `coreModules: z.array(coreModuleSchemaV2)` no snapshot. Derive `export type CoreModuleContract = z.infer<typeof coreModuleSchemaV2>` e `PlatformSnapshotV2 = z.infer<typeof platformSnapshotSchemaV2>`.
2) server/platform/manifest.ts:9-21: apague `platformRouteSchema`, `platformCapabilitySchema`, `moduleStateSchema` e `coreModuleSchema`, e importe `coreModuleSchemaV2`.
3) shared/platform-contract.ts:39-49 e 61-67: remova `ModuleState`, `CoreModuleContract` e `PlatformSnapshotContract`, ou reexporte-os de platform-snapshot-v2. Atualize src/platform/search-model.ts:1 e src/platform/search.tsx:4, que importam `PlatformSnapshotContract`. Atenção ao ciclo de import: platform-snapshot-v2 já importa platform-contract, então mova STUDENT_PORTAL_MODULE para tipar com o novo tipo sem importar de volta.
4) Demo pública: em shared/public-demo-control-v1.ts, defina `publicDemoAuthoritySchemaV1` (zod) e `type PublicDemoAuthorityV1 = z.infer<...>`. Em workers/public-portal-demo/index.ts:14-22, troque `authoritySchema` pelo import.
5) Validar: `npx vitest run tests/capabilities.test.ts tests/platform-search.test.ts` e `npm run verify`.

**Ganho**

Uma única fonte de verdade para o formato do catálogo e para a autoridade da demo. Remove estado morto e evita divergência entre cliente e servidor.

**Risco / cuidados da correção**

Baixo. Tipos e schemas equivalentes; atenção ao ciclo de imports.

---

### MAN-046 · BAIXA · Limites das fotos (128 KiB, 64 KiB, 900×1200, 320 px) repetidos como números mágicos apesar de existirem constantes

| Campo | Valor |
|---|---|
| Local | [`shared/student-photos/write-v1.ts:20-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/write-v1.ts#L20-L93) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`shared/student-photos/admin-http-v1.ts:31-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/admin-http-v1.ts#L31-L36)<br>[`shared/student-photos/admin-http-v1.ts:146-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/admin-http-v1.ts#L146-L163)<br>[`shared/student-photos/crop-v1.ts:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/crop-v1.ts#L72)<br>[`server/student-photos/write-coordinator-v1.ts:76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L76)<br>[`server/student-photos/webp-codec-v1.ts:79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/webp-codec-v1.ts#L79)<br>[`server/student-photos/storage-v1.ts:128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L128)<br>[`src/features/student-photos/catalog-client-v1.ts:105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/catalog-client-v1.ts#L105) |

**Evidência**

`````ts
Constantes existentes: portrait-v1.ts:6-8 STUDENT_PHOTO_MAX_BYTES_V1 = 128 * 1024, STUDENT_PHOTO_MAX_WIDTH_V1 = 900, STUDENT_PHOTO_MAX_HEIGHT_V1 = 1200; crop-v1.ts:3 PHOTO_AVATAR_MAX_BYTES_V1 = 64 * 1024.
Literais repetidos: write-v1.ts:23 '.max(131072)', :24 '.max(900)', :25 '.max(1200)', :90 'plan.avatar.width > 320', :91 'plan.avatar.byteSize > 65536'; admin-http-v1.ts:31 'Math.ceil(131072 / 3)', :36 'Math.ceil(65536 / 3)', :148 'encode(images.portrait, 131072)', :149 'encode(images.avatar, 65536)', :160 'variant === \'portrait\' ? 131072 : 65536'; crop-v1.ts:72 'Math.min(width, height, 320)'. Fora do lote: server/student-photos/write-coordinator-v1.ts:76, storage-v1.ts:128, webp-codec-v1.ts:79, src/features/student-photos/catalog-client-v1.ts:105.
`````

**Problema**

O mesmo limite aparece em pelo menos 12 lugares, metade em código compartilhado de contrato. Uma mudança de orçamento de bytes ou do lado máximo do avatar exigiria caçar literais; esquecer um faria o navegador gerar uma imagem que o transporte, o esquema do plano ou o servidor recusa (ou aceitar o que outro ponto rejeita).

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-photos/crop-v1.ts: acrescentar 'export const PHOTO_AVATAR_MAX_SIDE_V1 = 320;' ao lado de PHOTO_AVATAR_MAX_BYTES_V1 (linha 3) e usar na linha 72: Math.min(width, height, PHOTO_AVATAR_MAX_SIDE_V1).
2) write-v1.ts: importar STUDENT_PHOTO_MAX_BYTES_V1/STUDENT_PHOTO_MAX_WIDTH_V1/STUDENT_PHOTO_MAX_HEIGHT_V1 de './portrait-v1' e PHOTO_AVATAR_MAX_BYTES_V1/PHOTO_AVATAR_MAX_SIDE_V1 de './crop-v1'; linhas 23-25 -> .max(STUDENT_PHOTO_MAX_BYTES_V1), .max(STUDENT_PHOTO_MAX_WIDTH_V1), .max(STUDENT_PHOTO_MAX_HEIGHT_V1); linhas 90-91 -> > PHOTO_AVATAR_MAX_SIDE_V1 e > PHOTO_AVATAR_MAX_BYTES_V1.
3) admin-http-v1.ts: criar 'const MAX_BYTES = { portrait: STUDENT_PHOTO_MAX_BYTES_V1, avatar: PHOTO_AVATAR_MAX_BYTES_V1 } as const;' e usar em 31, 36 (4 * Math.ceil(MAX_BYTES.x / 3)), 148-149 e 160 (max = MAX_BYTES[variant]).
4) Na mesma linha, trocar os literais dos arquivos de server/src listados em other_locations (entrega separada se a issue restringir caminhos).
5) Sem import circular: portrait-v1 depende só de zod e core-v1; crop-v1 não tem imports. Validar com npm run verify.

**Ganho**

Limites de foto com uma única fonte; evita divergência entre cliente, contrato e servidor numa futura mudança de orçamento.

**Risco / cuidados da correção**

Muito baixo: valores idênticos, só passam a vir de uma fonte.

---

### MAN-047 · BAIXA · Telas de entrada e menu de perfil com textos promocionais ou redundantes (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:154-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L154-L205) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`src/App.tsx:235`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L235)<br>[`src/App.tsx:250-252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L250-L252)<br>[`src/App.tsx:289-291`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L289-L291)<br>[`src/App.tsx:471-484`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L471-L484) |

**Evidência**

`````tsx
160 <p className="mt-4 max-w-xl text-base leading-7 text-muted">
161   Uma plataforma administrativa modular e protegida para operar os sistemas da escola em
162   uma única experiência.
166 {[
167   [ShieldCheck, 'Acesso institucional protegido'],
168   [Boxes, 'Módulos integrados à mesma experiência'],
169   [Activity, 'Operação rastreável e evolutiva'],
170 ].map(([Icon, label]) => { const FeatureIcon = Icon as typeof ShieldCheck; ... key={label as string}
197 <Chip color="accent" variant="soft" size="sm">Acesso institucional</Chip>
203 <p className="mt-3 text-sm leading-6 text-muted">
204   Use sua conta institucional da escola para continuar.
250 <Chip color="danger" ...>Entrada não concluída</Chip>  (Alert.Title na 256: 'Não foi possível concluir sua entrada.')
289 <Chip color="warning" ...>Acesso restrito</Chip>  (Alert.Title na 295: 'Você não tem acesso a esta área')
472 Administrador · sessão institucional
483 <Description>Encerrar a sessão institucional</Description>
`````

**Problema**

A regra #846 (AGENTS.md) pede manter só rótulos, estados e mensagens indispensáveis. O painel lateral da entrada traz um slogan (160-163) e três frases de apresentação (165-183) sem função operacional, montadas num array de tuplas que obriga a casts inseguros (`Icon as typeof ShieldCheck`, `label as string`). O parágrafo 203-205 repete o título 'Entre para continuar' e o botão 'Entrar com conta institucional'. Os Chips 197-199, 250-252 e 289-291 repetem o título do Alert logo abaixo, e as Descriptions do menu (472 e 483) repetem o rótulo 'Sair'. Os avisos de segurança e erro (Alerts e a nota de senha em 235) devem ficar.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx:160-163 e 165-183: apague o parágrafo e a lista de recursos. Se o painel lateral (147-184) ficar só com BrandMark, Chip da escola e título, simplifique-o ou retire-o (e retire também os imports ShieldCheck, Boxes e Activity da linha 14).
2) Linhas 203-205: apague o parágrafo redundante.
3) Linhas 197-199, 250-252 e 289-291: apague os Chips que repetem o título do Alert.
4) Linha 483: apague `<Description>Encerrar a sessão institucional</Description>`. Para a linha 472, veja o achado do rótulo 'Administrador'.
5) Registre a decisão na issue, conforme #846. Em seguida, `npm run verify`; tests/ui-hardening.test.ts não verifica esses textos.

**Ganho**

Telas mais limpas e alinhadas à regra de textos mínimos, com menos casts de tipo.

**Risco / cuidados da correção**

Baixo. É uma decisão editorial a confirmar com o responsável.

---

### MAN-048 · BAIXA · Prévia local: '?saude=critical' gera um snapshot que viola o contrato e mostra 'indisponível' em vez de 'crítico'; respostas sintéticas sem tipo

| Campo | Valor |
|---|---|
| Local | [`src/adm-preview/main.tsx:34-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L34-L67) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`shared/system-health-v1.ts:101-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L101-L125)<br>[`src/platform/system-health-controller-v1.ts:86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-controller-v1.ts#L86)<br>[`src/platform/sidebar-health-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L52)<br>[`src/adm-preview/main.tsx:135-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L135-L150) |

**Evidência**

`````tsx
// main.tsx:34-63
function syntheticHealth() {
  ...
  database: status === 'critical' ? 'unavailable' : 'ok',
  readDurationMs: 40,
  maintenance: { status: status === 'attention' ? 'attention' : 'normal', liveOutboxAvailable: true, ... },
// main.tsx:244-245
// A healthy system; `?saude=attention` or `?saude=critical` in the address shows the others.
if (path === '/api/platform/system-health') return json(syntheticHealth());
// shared/system-health-v1.ts (isPortalMonitorSampleV1)
(value.database === 'ok' ? isPortalMaintenanceSampleV1(value.maintenance) : value.maintenance === null)
// src/platform/system-health-controller-v1.ts:86 e sidebar-health-v1.ts:52
if (!isSystemHealthSnapshotV1(payload)) throw new Error('health-contract');
`````

**Problema**

O contrato exige `maintenance === null` quando `database !== 'ok'`. Com `?saude=critical`, a prévia devolve `database: 'unavailable'` com `maintenance` preenchido. O validador recusa, os dois leitores lançam 'health-contract' e a tela mostra o estado de falha de leitura, e não o estado 'crítico' que o comentário da linha 244 promete. Isso engana quem usa a prévia para revisar a tela de Saúde. A causa é estrutural: `syntheticHealth()`, `identity`, `automaticReportV1()`, `previewAccessV1()` e a resposta de 'pending-count' são objetos sem tipo, passados a `json(body: unknown)` (linha 31), então o `tsc` não percebe quando o contrato muda. Por exemplo, `?pendencias=abc` gera `pending: NaN`, também recusado pelo schema.

**Correção necessária (passo a passo, linha a linha)**

1) main.tsx: `import type { SystemHealthSnapshotV1 } from '../../shared/system-health-v1';` e `function syntheticHealth(): SystemHealthSnapshotV1 {`.
2) Nas linhas 46-63: `database: status === 'critical' ? 'unavailable' : 'ok', readDurationMs: 40, maintenance: status === 'critical' ? null : { status: status === 'attention' ? 'attention' : 'normal', ... }` (manter os demais campos).
3) Tipar as outras respostas: `const identity = {...} satisfies <tipo de /api/me>`; em reconciliationV1 (136-145), `const pending = Number(new URLSearchParams(window.location.search).get('pendencias') ?? 12); ... pending: Number.isInteger(pending) && pending >= 0 ? Math.min(51, pending) : 12` e `satisfies ReconciliationResponseV1` (shared/student-identity/reconciliation-v1.ts). Em automaticReportV1, usar `satisfies` com o tipo de resposta 'automatic-report'.
4) Validar: `npm run dev:admin-preview`, abrir http://127.0.0.1:4175/adm-preview.html?saude=critical e conferir o estado crítico; `npx tsc -p tsconfig.app.json --noEmit`.

**Ganho**

A prévia volta a mostrar os três estados de saúde, e o compilador passa a avisar quando a prévia divergir dos contratos.

**Risco / cuidados da correção**

Nenhum em produção (arquivo só de desenvolvimento local).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Com ?saude=critical, syntheticHealth() (src/adm-preview/main.tsx:34-63) devolve database 'unavailable' com maintenance preenchido. isPortalMonitorSampleV1 (shared/system-health-v1.ts:101-125) exige `maintenance === null` quando database !== 'ok'. Os leitores (system-health-controller-v1.ts:86 e sidebar-health-v1.ts:52) lançam 'health-contract' e mostram falha de leitura em vez do estado crítico prometido pelo comentário da linha 244. As respostas sintéticas passam por json(body: unknown) sem tipo, e SystemHealthSnapshotV1 é exportado (shared/system-health-v1.ts:34). Detalhe: com ?pendencias=abc o valor NaN é serializado como null por JSON.stringify, e o schema também o recusa. O arquivo só existe na prévia local (vite.admin-preview.config.ts / adm-preview.html), sem efeito em produção; severidade baixa adequada.

</details>

---

### MAN-049 · BAIXA · Conselho exibe textos explicativos e jargão técnico (snapshot, versão, idempotência), contra a regra #846

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/relational-council-page-v3.tsx:40-1065`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L40-L1065) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C25 |

**Evidência**

`````tsx
45-47: unavailable: 'O Conselho está temporariamente indisponível; nenhuma alteração parcial foi mantida.', 'scope-too-large': 'A turma excede o limite seguro desta leitura e não foi truncada.'
49: 'idempotency-conflict': 'A chave desta ação já foi usada com outro conteúdo.'
94-95: reopen: 'Reunião reaberta; o snapshot anterior foi preservado.', close: 'Reunião fechada com novo snapshot imutável.'
371-372: 'O resultado calculado ainda não emite decisão humana.'
435-437: <Card.Description>O sistema registra a deliberação; não a infere pelas notas ou pelos votos.</Card.Description>
501: 'Decisão humana registrada com histórico.'
514-516: 'Somente votos favoráveis e contrários. Presentes é calculado pela soma.'
599: 'Contagem registrada; nenhuma decisão foi criada automaticamente.'
647: 'Carregando a leitura segura do Conselho…'
690-691: Versão institucional {workspace.session.version} · {snapshotCount} fechamento(s) preservado(s)
792-794: 'Histórico de ações humanas, sem participantes nominais da votação.'
811 e 844: <Chip.Label>v{event.version}</Chip.Label> / v{closure.version}
833: 'Cada reabertura mantém os snapshots anteriores.'
922-924: 'Deliberação humana auditável sobre a elegibilidade calculada do ano selecionado.'
927: {state.year} · decisão explícita
961-963: 'A fila, os resultados e o histórico serão carregados no mesmo snapshot.'
1062-1065: 'Os motivos calculados permanecem disponíveis abaixo; nenhuma decisão foi inventada.'
`````

**Problema**

A regra #846 (AGENTS.md, 'Textos nas interfaces') proíbe na tela justificativas técnicas, notas de implantação e detalhes internos, salvo quando indispensáveis. O Conselho tem cerca de 18 textos desse tipo. Justificativas de projeto: 435-437 'O sistema registra a deliberação; não a infere pelas notas ou pelos votos.', 1062-1065 '...nenhuma decisão foi inventada.', 792-794 '...sem participantes nominais da votação.', 922-924 'Deliberação humana auditável sobre a elegibilidade calculada do ano selecionado.', 514-516 'Somente votos favoráveis e contrários. Presentes é calculado pela soma.'. Jargão interno: 94-95 'o snapshot anterior foi preservado' / 'novo snapshot imutável', 690-691 'Versão institucional {version}', 811 e 844 'v{version}', 49 'A chave desta ação já foi usada', 647 'leitura segura', 47 'não foi truncada', 833 'Cada reabertura mantém os snapshots anteriores.', 961-963 '...no mesmo snapshot.', 927 '· decisão explícita'. Há ainda confirmações com explicação embutida: 501 'Decisão humana registrada com histórico.' e 599 'Contagem registrada; nenhuma decisão foi criada automaticamente.'. Esses textos poluem a tela usada durante a reunião e expõem conceitos internos (versão otimista, idempotência, snapshot). Devem ficar: as mensagens de conflito ('Outra alteração foi salva antes desta'), a confirmação de fechamento (756-760, ação crítica) e o aviso de rascunho mantido (280).

**Correção necessária (passo a passo, linha a linha)**

Em src/features/gradebook/council/relational-council-page-v3.tsx:
- 45-46 → unavailable: 'O Conselho está indisponível agora. Tente novamente.'
- 47 → 'scope-too-large': 'A turma é grande demais para esta tela.'
- 49 → 'idempotency-conflict': 'Esta ação já foi enviada com outro conteúdo. Atualize a tela.'
- 55 → 'student-not-eligible': 'Este aluno não é elegível ao Conselho Final.'
- 94-95 → reopen: 'Reunião reaberta com sucesso.', close: 'Reunião fechada com sucesso.' (não usar só 'Reunião reaberta.'/'Reunião fechada.', que repetem TIMELINE_LABEL nas linhas 102-103).
- 370-373 → renderizar <Alert.Description> só quando student.calculatedResult existir: `{student.calculatedResult ? <Alert.Description>{student.calculatedResult}</Alert.Description> : null}`.
- 433-438 → remover o <Card.Description> e manter só <Card.Title>Decisão humana</Card.Title> (ou 'Decisão').
- 501 → onMessage('Decisão salva.'). Não usar 'Decisão registrada', que é o rótulo 'decision-recorded' da linha do tempo (linha 100).
- 512-517 → remover o <Card.Description> ('Contagem opcional' continua como título).
- 599 → onMessage('Contagem salva.'). Não usar 'Contagem registrada', que é o rótulo 'vote-recorded' (linha 101).
- 647 → 'Carregando…'
- 689-692 → <Card.Description>{workspace.session.snapshotCount} fechamento(s)</Card.Description>, sem 'Versão institucional'.
- 809-812 e 842-845 → remover os <Chip> com v{event.version} e v{closure.version}.
- 792-794 e 833 → remover os <Card.Description>.
- 920-925 → manter só <h2 className="sr-only">Conselho de Classe</h2>; remover o <p>.
- 927 → <Chip.Label>{state.year}</Chip.Label>.
- 961-963 → remover o <p>; o título 'Escolha uma turma para abrir a pauta' basta.
- 1062-1065 → remover o <Alert.Description>; o <details> 'Não elegíveis' logo abaixo já mostra os motivos.
Testes obrigatórios: em tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:352 e :446, trocar `host.textContent?.includes('Decisão humana registrada')` por `host.textContent?.includes('Decisão salva.')`. Os demais asserts (relational-council-ui-v3.test.ts:334-387; review-fixes: 'Outra alteração foi salva antes desta.', 'Outra pessoa alterou este aluno', '4 presente(s)', 'Empate · decisão fora do sistema') não mudam. Revisar o diff conferindo cada texto que sobra. Validar com `npx vitest run tests/gradebook/council-v3` e revisão visual no preview (`npm run dev:admin-preview`, #/banco-de-notas, área Conselho); depois `npm run verify` no head final.

**Ganho**

Tela mais limpa para a reunião, em conformidade com a regra #846, sem expor conceitos internos.

**Risco / cuidados da correção**

Muito baixo: só texto. Nenhum teste depende dessas frases.

<details><summary>Notas da verificação</summary>

Verificador: Os textos existem nas linhas citadas e contrariam a regra #846. Porém a afirmação 'nenhum teste verifica esses textos' é falsa: tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:352 e :446 esperam host.textContent incluir 'Decisão humana registrada'. Além disso, os textos sugeridos 'Decisão registrada.', 'Contagem registrada.', 'Reunião reaberta.' e 'Reunião fechada.' coincidem com os rótulos da linha do tempo (TIMELINE_LABEL, linhas 98-104). Nos testes, isso faria o waitFor casar com a linha do tempo e não com a confirmação. A correção precisa usar textos que não colidam e atualizar os testes.

</details>

---

### MAN-050 · BAIXA · Conselho renderiza um segundo <main> dentro do <main> do shell

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/relational-council-page-v3.tsx:1044-1056`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L1044-L1056) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`src/App.tsx:598`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L598) |

**Evidência**

`````tsx
// relational-council-page-v3.tsx:1044
<main className="min-w-0">
  {selected ? (<StudentPanel ... />) : null}
</main>
// src/App.tsx:598 — o shell do Centro já envolve todas as áreas em
<main ref={mainRef} className="shell-main shell-main--service">
`````

**Problema**

O HTML só permite um <main> visível por documento, e ele não pode ficar dentro de <section>/<aside>. O Conselho cria um segundo landmark 'main' dentro do <main> do shell e de uma <section aria-label='Conselho de Classe relacional'>. Leitores de tela anunciam dois 'conteúdo principal' e o atalho de landmark pode levar ao painel do aluno em vez do início da área. Validadores de acessibilidade (axe: landmark-no-duplicate-main / landmark-main-is-top-level) apontam erro.

**Correção necessária (passo a passo, linha a linha)**

relational-council-page-v3.tsx:1044 e 1056: trocar `<main className="min-w-0">` … `</main>` por `<div className="min-w-0">` … `</div>` (ou `<section aria-label="Aluno selecionado" className="min-w-0">`). Nenhum CSS usa esse seletor (council-v3.css/styles.css só usam classes). Conferir com o teste de UI do Conselho, que não consulta 'main': `npx vitest run tests/gradebook/council-v3/relational-council-ui-v3.test.ts`.

**Ganho**

Estrutura de landmarks correta para leitores de tela.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O shell do Centro já renderiza `<main ref={mainRef} className="shell-main shell-main--service">` (src/App.tsx:598). O Conselho cria outro `<main className="min-w-0">` (relational-council-page-v3.tsx:1044-1056) dentro dele e de uma <section aria-label>, o que gera dois landmarks 'main' aninhados. Grep: nenhum CSS de council-v3.css/styles.css usa o seletor `main` nesse contexto, e nenhum teste do Conselho consulta 'main'. A troca por <div> (ou <section aria-label>) não tem risco. Severidade baixa adequada.

</details>

---

### MAN-051 · BAIXA · Fila de 'aguardando a Relação' depende da palavra 'Relação' no texto livre da recusa do servidor

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-panel.tsx:313-317`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L313-L317) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`server/gradebook/application/import/relational-import-writer.ts:1040-1069`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L1040-L1069)<br>[`server/gradebook/application/import/relational-import-writer.ts:1185-1200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L1185-L1200)<br>[`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:249-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L249-L254) |

**Evidência**

`````tsx
import-panel.tsx:313-317 `/** The three server refusals a Relação resolves: missing year, class or student number. */ const waitsForRelationV1 = (state) => state?.state === 'completed' && state.response.state === 'blocked' && state.response.reason.includes('Relação');`. As mensagens vêm de server/gradebook/application/import/relational-import-writer.ts:1068 `Relação ${request.ano} ainda não foi importada.` e :1043-1044 `Turma ${offer.turmaCodigo} não existe na Relação ${request.ano}.`; as de número de aluno (:931-933 `Aluno número ${numero} não existe na turma ...` e :946-948 `Aluno REC número ...`) NÃO contêm 'Relação', e hoje quase não chegam porque dropUnboundStudentsV1 (unbound-students-v1.ts:16-46) remove esses alunos antes — o comentário 'three refusals ... student number' está desatualizado.
`````

**Problema**

waitsForRelationV1 (l.313-317) decide quais planilhas ficam guardadas na aba e são reenviadas depois da Relação com `state.response.reason.includes('Relação')`. As recusas que ele precisa reconhecer vêm de mensagens livres do servidor: relational-import-writer.ts:1068 (`Relação ${request.ano} ainda não foi importada.`), :1044 (`Turma ... não existe na Relação ${request.ano}.`) e :793 (`Aluno número ... Importe a Relação primeiro.`). Já as recusas equivalentes de :931-933 e :946-948 (`Aluno número ... não existe na turma ...` e `Aluno REC número ...`) não contêm a palavra e não entram na espera. Não há marcador estruturado em GradebookImportPersistenceResponseV9 (shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:249-254), nem teste que ligue as mensagens do servidor ao predicado do cliente. Qualquer revisão de texto no servidor, como 'relação' minúscula ou outra redação, faz as planilhas deixarem de esperar sem aviso. O inverso também acontece: uma nova recusa que cite 'Relação' por outro motivo passa a ser retida indevidamente.

**Correção necessária (passo a passo, linha a linha)**

1) Abrir issue [BN][CONTRATO], como exige o AGENTS.md, para acrescentar à variante bloqueada em shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:249-254 o campo opcional `readonly waitsFor?: 'relation'`. Validá-lo no validador da resposta (isGradebookImportPersistenceResponseV9), aceitando ausência ou exatamente 'relation'.
2) server/gradebook/application/import/relational-import-writer.ts: nas recusas de :793, :931-933, :946-948, :1043-1044 e :1068, lançar RelationalImportErrorV9 com esse marcador, por exemplo com um terceiro parâmetro `{ waitsFor: 'relation' }`, e propagá-lo na montagem da resposta bloqueada (bloco de :1185-1200).
3) src/features/gradebook/import/import-panel.tsx:313-317. ANTES: `state.response.reason.includes('Relação')`. DEPOIS: `'waitsFor' in state.response && state.response.waitsFor === 'relation'`. Atualizar o comentário da l.313 para 'Recusas que a Relação resolve: ano, turma ou aluno ausentes na Relação.'
4) Testes: no teste do painel/useRelationWaitV1 em tests/gradebook/import, um caso com `{ state: 'blocked', reason: 'texto qualquer', waitsFor: 'relation' }` deve deixar a planilha em espera, e outro com reason contendo 'Relação' sem marcador não deve. No servidor, garantir que as cinco recusas carregam o marcador.
Cliente e Pages Functions são publicados juntos pelo workflow oficial. Validar com tsc e os testes de import-panel e relational-import-writer. Até a issue de contrato, a ação mínima é registrar no comentário da l.313 a dependência do texto do servidor.

**Ganho**

Remove acoplamento frágil por texto entre servidor e cliente num fluxo que decide reenvio de planilhas.

**Risco / cuidados da correção**

Baixo; requer coordenação de contrato (cliente e Functions publicam juntos).

<details><summary>Notas da verificação</summary>

Verificador: O acoplamento por texto existe (import-panel.tsx:313-317) e é frágil, mas a evidência tem um erro. A recusa por número de aluno em relational-import-writer.ts:793 ('Aluno número ... não existe na turma ... Importe a Relação primeiro.') contém 'Relação'. Por isso o comentário 'três recusas: ano, turma ou número' está correto para 1068, 1044 e 793. Só as mensagens de 931-933 e 946-948, do fechamento e da REC, não contêm a palavra. Na prática, essas recusas de número quase não acontecem, porque dropUnboundStudentsV1 retira os alunos antes. O risco depende de uma mudança futura de texto, então a severidade baixa se mantém. A correção estrutural exige issue [BN][CONTRATO].

</details>

---

### MAN-052 · BAIXA · Link para a Auditoria montado à mão em vez do helper de rotas do Banco

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-panel.tsx:631`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L631) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/platform/notes-module.ts:29-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-module.ts#L29-L32)<br>[`tests/platform-navigation-v2.test.ts:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-navigation-v2.test.ts#L35) |

**Evidência**

`````tsx
import-panel.tsx:631 `<a href="#/banco-de-notas?area=audit" className="import-audit-link no-underline">`. O módulo já centraliza esses endereços: src/platform/notes-module.ts:29-32 `const notesHref = platformHref('banco-de-notas'); const notesAreaHref = (area: string): string => `${notesHref}?area=${encodeURIComponent(area)}`; export const reconciliationHrefV1 = notesAreaHref('reconciliation');` — e o painel de Frequência já usa `reconciliationHrefV1` (frequency-panel-v2.tsx:16, 537).
`````

**Problema**

Rota duplicada como string literal: se a rota do Banco (`banco-de-notas`) ou o id da área ('audit') mudar em notes-module.ts, o link da linha de resultado da importação quebra sem erro de compilação.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/notes-module.ts após a linha 32: `/** A Auditoria do Banco. */ export const auditHrefV1 = notesAreaHref('audit');` (e usar `auditHrefV1` também no item 'audit' de notesSections, se desejado).
2) src/features/gradebook/import/import-panel.tsx: importar `import { auditHrefV1 } from '../../../platform/notes-module';` e trocar a linha 631: ANTES `href="#/banco-de-notas?area=audit"` DEPOIS `href={auditHrefV1}`.
O valor gerado é idêntico ('#/banco-de-notas?area=audit', ver tests/platform-navigation-v2.test.ts:35). Validar com tsc e o teste de navegação existente.

**Ganho**

Uma única fonte para o endereço da Auditoria.

**Risco / cuidados da correção**

Nenhum: mesma string resultante.

<details><summary>Notas da verificação</summary>

Verificador: import-panel.tsx:631 monta à mão `#/banco-de-notas?area=audit`, e notes-module.ts:29-32 já centraliza notesAreaHref e exporta reconciliationHrefV1, usado em frequency-panel-v2.tsx:16 e 537. O valor gerado é idêntico (tests/platform-navigation-v2.test.ts:35), então a correção não tem risco. Ressalva: há outros literais de '#/banco-de-notas' na plataforma (App.tsx, navigation.tsx, search-model.ts), e esta mudança cobre só o caso do módulo de importação. Por isso o ganho é pequeno, compatível com a severidade baixa.

</details>

---

### MAN-053 · BAIXA · BatchSuccess.summary perde o tipo da Relação: três aliases SummaryWithRelationV9 duplicados e quatro casts

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/use-import-batch.ts:235-258`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L235-L258) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/workbook-reader.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L28)<br>[`src/features/gradebook/import/import-batch.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L30)<br>[`src/features/gradebook/import/canonical-import-v9.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L99)<br>[`src/features/gradebook/import/import-diagnostics-v1.ts:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L29) |

**Evidência**

`````ts
use-import-batch.ts:235-237:
type SummaryWithRelationV9 = BatchSuccess['summary'] & {
  readonly masterRelationV9?: MasterRelationRecognitionV9;
};
:255-257  // A property cannot be a type predicate target; callers read the summary as the relation one.
export function isMasterRelationResult(result: BatchSuccess): boolean /* NOSONAR */ {
  return Boolean((result.summary as SummaryWithRelationV9).masterRelationV9);
workbook-reader.ts:28-30 `export interface WorkbookSummaryWithRelationV9 extends WorkbookSummary { readonly masterRelationV9?: MasterRelationRecognitionV9; }` (tipo de retorno de readWorkbookData, linha 89)
import-batch.ts:28-32 `export type BatchSuccess = { id: ImportFileId; summary: WorkbookSummary; manifest: SourceFileManifestV1; };`
canonical-import-v9.ts:99-101 e import-diagnostics-v1.ts:29-31 redeclaram o mesmo tipo; casts em canonical-import-v9.ts:644 e import-diagnostics-v1.ts:682,734.
`````

**Problema**

readWorkbookData já devolve WorkbookSummaryWithRelationV9 (workbook-reader.ts:28-30 e 89), mas BatchSuccess guarda o resumo como WorkbookSummary simples (import-batch.ts:28-32). Por isso, cada consumidor redeclara o mesmo tipo (use-import-batch.ts:235-237, canonical-import-v9.ts:99-101, import-diagnostics-v1.ts:29-31) e faz cast (canonical-import-v9.ts:644, import-diagnostics-v1.ts:682 e 734, use-import-batch.ts:257). Os casts silenciam o compilador: se masterRelationV9 mudar de nome ou de tipo, nenhum consumidor quebra na compilação e a Relação passaria a ser tratada como planilha de professor.

**Correção necessária (passo a passo, linha a linha)**

1) import-batch.ts. Linha 24 → `import { readWorkbookData, type WorkbookReadTimingV1, type WorkbookSummaryWithRelationV9 } from './workbook-reader';`. Linha 31: ANTES `summary: WorkbookSummary;` → DEPOIS `summary: WorkbookSummaryWithRelationV9;`. O campo é opcional, então literais de teste com WorkbookSummary continuam válidos.
2) use-import-batch.ts. Apagar 235-237 e o import da linha 36. Linhas 255-258 → `export function isMasterRelationResult(result: BatchSuccess): boolean { return Boolean(result.summary.masterRelationV9); }`. Manter `/* NOSONAR */` só se o SonarQube voltar a acusar a função.
3) canonical-import-v9.ts. Apagar 99-101. Linha 577 → `relation: MasterRelationRecognitionV9,` (o import da linha 22 permanece). Linha 599 → `summary: WorkbookSummary,` (readableOffersV9 só repassa a auditWorkbookV1). Linha 644 → `const summary = result.summary;`.
4) import-diagnostics-v1.ts. Apagar 29-31 e o import da linha 20. Linhas 682 e 734 → `const summary = result.summary;`.
5) Validar com tsc (aponta qualquer uso restante) e tests/gradebook/import; npm run verify no head final.

**Ganho**

Tipagem correta de ponta a ponta, menos duplicação e remoção de casts que escondem erros.

**Risco / cuidados da correção**

Muito baixo (só tipos).

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: readWorkbookData já devolve WorkbookSummaryWithRelationV9 (workbook-reader.ts:28-30, 89), mas BatchSuccess.summary é WorkbookSummary (import-batch.ts:28-32). Por isso há três aliases idênticos (use-import-batch.ts:235-237, canonical-import-v9.ts:99-101, import-diagnostics-v1.ts:29-31) e casts em canonical-import-v9.ts:644, import-diagnostics-v1.ts:682/734 e use-import-batch.ts:257. A correção estava incompleta: apagar o alias de canonical-import-v9.ts quebra outros dois usos não citados (577 `NonNullable<SummaryWithRelationV9['masterRelationV9']>` e 599 `summary: SummaryWithRelationV9`), e os imports de MasterRelationRecognitionV9 em import-diagnostics-v1.ts:20 e use-import-batch.ts:36 ficam sem uso. Remover o NOSONAR também é condicional: se o Quality Gate voltar a acusar a função booleana (regra de type predicate), o comentário deve ser mantido.

</details>

---

### MAN-054 · BAIXA · Normalização de nomes de aba duplicada e divergente: o leitor rápido não colapsa espaços e pode pular INICIO de uma Relação .xlsb

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/workbook-fast-read-v1.ts:33-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L33-L43) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/spreadsheet-recognizer.ts:239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L239)<br>[`src/features/gradebook/import/master-relation-v9.ts:115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/master-relation-v9.ts#L115)<br>[`shared/student-identity/reconciliation-normalization-v1.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-normalization-v1.ts#L1) |

**Evidência**

`````ts
workbook-fast-read-v1.ts:33-35:
function normalizedSheetNameV1(name: string): string {
  return name.normalize('NFD').replace(/[̀-ͯ]/gu, '').toUpperCase().trim();
}
:239  if (names.some((name) => normalizedSheetNameV1(name).includes('VINCULO AGENDA'))) return null;
spreadsheet-recognizer.ts:239-245 `function normalizeText(value: string): string { return value.normalize('NFD').replaceAll(/[̀-ͯ]/gu, '').trim().toUpperCase(); }`
master-relation-v9.ts:7 `import { normalizeStudentNameV1 as normalize } from '../../../../shared/student-identity/reconciliation-normalization-v1';` e :115 `normalize(name).includes('VINCULO AGENDA')`
reconciliation-normalization-v1.ts:1-8: normalizeStudentNameV1 faz NFD, remove acentos, trim, `.replace(/\s+/gu, ' ')` e toUpperCase.
`````

**Problema**

Três implementações da mesma normalização convivem no importador; duas (recognizer e leitor rápido) não colapsam espaços internos/NBSP, a terceira (Relação, import-batch) colapsa. Se a aba de agenda da Relação mestre em .xlsb tiver espaço duplo ou NBSP no nome ("VÍNCULO  AGENDA"), o leitor rápido não reconhece a Relação, pula INICIO e RELAÇÃO, e recognizeMasterRelationV9 encontra o nome de INICIO mas não a aba (`workbook.Sheets[inicioName]` indefinida) e devolve null: a Relação falha com 'Nenhuma guia corresponde ao padrão de notas configurado.', enquanto a leitura completa funcionaria.

**Correção necessária (passo a passo, linha a linha)**

1) workbook-fast-read-v1.ts: apagar normalizedSheetNameV1 (33-35) e importar `normalizeStudentNameV1` de '../../../../shared/student-identity/reconciliation-normalization-v1'; trocar os usos nas linhas 42 e 239.
2) spreadsheet-recognizer.ts: apagar normalizeText (239-245) e usar o mesmo normalizeStudentNameV1 nas linhas 863, 878, 931, 934 (o colapso de espaços não altera 'RELACAO', 'CONFIGURACAO', 'INICIO' nem as chaves de classe).
3) Teste em tests/gradebook/import/workbook-fast-read-v1.test.ts (caso 'master Relação'): usar o nome 'VÍNCULO  AGENDA' (dois espaços) e esperar o mesmo resultado da leitura completa.
4) Validar com tests/gradebook/import/workbook-fast-read-v1.test.ts e tests de master-relation.

**Ganho**

Uma única regra de normalização para nomes de abas e eliminação de um caso em que a Relação .xlsb deixaria de ser reconhecida.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Há três normalizações diferentes. normalizedSheetNameV1 (workbook-fast-read-v1.ts:33-35) e normalizeText (spreadsheet-recognizer.ts:239-245) não colapsam espaços internos; normalizeStudentNameV1 (reconciliation-normalization-v1.ts:1-8), usada por recognizeMasterRelationV9 (master-relation-v9.ts:115-120), colapsa. O cenário descrito se confirma: o teste de nome em fastReadV1 (239) falha, INICIO é pulada (37-42) mas continua em SheetNames, recognizeMasterRelationV9 encontra inicioName e agendaName, `workbook.Sheets[inicioName]` fica indefinida (119-120) e a função devolve null, de modo que readWorkbookData lança 'Nenhuma guia corresponde...'. O caso depende de nome de aba com espaço duplo ou NBSP, o que é pouco provável, por isso a severidade baixa e a categoria manutenção são adequadas. A correção reutiliza uma função compartilhada existente, sem nova camada, e não altera 'RELACAO', 'CONFIGURACAO' nem 'INICIO'.

</details>

---

### MAN-055 · BAIXA · Opção captureValues tem padrão false e, se esquecida, gera pacote com todas as células 'indisponíveis'; produção sempre passa true

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/workbook-reader.ts:82-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L82-L89) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/spreadsheet-recognizer.ts:925`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L925)<br>[`src/features/gradebook/import/import-batch.ts:93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L93)<br>[`src/features/gradebook/import/canonical-import-v9.ts:127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L127) |

**Evidência**

`````ts
workbook-reader.ts:88  captureValues = false,
spreadsheet-recognizer.ts:131 `readonly captureValues?: boolean;` e :925-926 `if (recognized && source.captureValues) recognized.snapshotCellsV8 = snapshotCellsOfV8(recognized, sheet);`
use-import-batch.ts:1305 `captureValues: true,`; server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:65 `captureValues: true,` (únicos chamadores de produção de importWorkbookBatch).
canonical-import-v9.ts:127-134 `function snapshot(sheet, address) { return sheet.snapshotCellsV8?.[address]; }` ... `if (raw === undefined) return ['u'];`
`````

**Problema**

Sem o snapshot, o builder canônico trata cada célula granular como indisponível (['u']) e a Auditoria perde os valores, sem erro. Os dois chamadores de produção passam true; o padrão false só serve a testes. Qualquer novo chamador (ou refatoração que deixe de repassar a opção) produziria silenciosamente um pacote inútil.

**Correção necessária (passo a passo, linha a linha)**

Tornar a captura incondicional: spreadsheet-recognizer.ts:925-926 → `if (recognized) recognized.snapshotCellsV8 = snapshotCellsOfV8(recognized, sheet);` e remover captureValues de WorkbookRecognitionSourceV2 (131); workbook-reader.ts remover o parâmetro (88) e o repasse (126); import-batch.ts remover a opção (93) e o repasse (444); remover `captureValues: true` em use-import-batch.ts:1305 e teacher-workbook-preparation-v1.ts:65. Testes: retirar o 6º argumento `true` das chamadas de readWorkbookData e `captureValues` dos runtimes nos testes listados por `grep -rn captureValues tests`; apagar o caso de tests/gradebook/student-experience/observed-source-819.test.ts:111 que verifica o snapshot ausente. (Alternativa mínima: inverter o padrão para true.) Validar com tests/gradebook/import/* e onedrive-sync.

**Ganho**

Elimina uma armadilha que levaria a importação 'vazia' sem erro e simplifica a assinatura de três funções.

**Risco / cuidados da correção**

Baixo; o comportamento de produção não muda.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O padrão é captureValues = false (workbook-reader.ts:88; spreadsheet-recognizer.ts:131 e 925-926), e os dois únicos chamadores de produção de importWorkbookBatch passam true (use-import-batch.ts:1305 e teacher-workbook-preparation-v1.ts:65). Sem o snapshot, cellFromSnapshot devolve ['u'] para toda célula granular (canonical-import-v9.ts:421-423), e a Auditoria perde os valores (snapshotNumber), sem erro. O único teste que depende do padrão false é observed-source-819.test.ts:111. A correção não muda o comportamento de produção e remove uma armadilha. A alternativa mínima (padrão true) também serve.

</details>

---

### MAN-056 · BAIXA · Histórico da leitura automática mostra identificadores internos crus ('reread-year' sem o ano, 'source-listing', 'webhook-renewed', 'delta-resync')

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:62-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L62-L147) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:509`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L509)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1124)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1175`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1175)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1360)<br>[`functions/api/gradebook/import-persistence.ts:187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L187) |

**Evidência**

`````tsx
onedrive-sync-page-v1.tsx:123-127
  if (event.kind === 'control') {
    const action = typeof detail.action === 'string' ? detail.action : '';
    const extra = CONTROL_DETAILS[action]?.(detail) ?? '';
    return `${ACTION_LABELS[action] ?? action}${extra}`;
  }
...
:146  return event.kind;
ACTION_LABELS (62-82) não tem 'reread-year', e eventText não trata 'source-listing', 'webhook-renewed' nem 'delta-resync'. O servidor grava esses eventos: sync-coordinator-v1.ts:1124 `this.event('delta-resync', {});`, :1175 `this.event(nightly ? 'full-check' : 'source-listing', { files: listed.length });`, :1360 `this.event('webhook-renewed', { expiresAt: renewed });` e :509 `this.event('control', { ...command }, actor.name);`. O comando `{ action: 'reread-year', year }` é enviado por functions/api/gradebook/import-persistence.ts:187 sempre que uma Relação é importada manualmente.
`````

**Problema**

O Histórico da aba OneDrive (linhas 1114-1145) monta cada linha com eventText (linhas 115-147). Para eventos 'control', ele usa ACTION_LABELS[action] ?? action (linha 126). Para os demais tipos, cai em `return event.kind;` (linha 146). Três casos chegam ao texto cru:
1) 'reread-year': o servidor grava `this.event('control', { ...command }, actor.name)` (sync-coordinator-v1.ts:509) para o comando `{ action: 'reread-year', year }`, enviado por functions/api/gradebook/import-persistence.ts:180-189 sempre que uma Relação é aplicada por importação manual. ACTION_LABELS não tem essa chave e CONTROL_DETAILS não acrescenta o ano, então a secretaria lê "<nome> reread-year". É o caso mais frequente: acontece a cada importação da Relação.
2) 'webhook-renewed' (sync-coordinator-v1.ts:1360): aparece "Sistema webhook-renewed" a cada renovação da assinatura da Graph. A assinatura dura cerca de 29,3 dias (DRIVE_SUBSCRIPTION_MAX_MINUTES_V1 - 60, sync-coordinator-v1.ts:1326) e é renovada 3 dias antes de expirar (SUBSCRIPTION_RENEW_BEFORE_MS, :177 e :1316), ou seja, uma vez a cada ~26 dias.
3) 'source-listing' (:1175) e 'delta-resync' (:1124): aparecem como "Sistema source-listing" ao ligar a leitura (o 'enable' zera o deltaLink, :458-463) e quando a Graph invalida o cursor (410) e as fontes são listadas de novo.
Nenhum teste em tests/ ou fixture em src/adm-preview cobre esses tipos. O tipo `Record<string, string>` de ACTION_LABELS também não acusa a falta de rótulo para ações do contrato.

**Correção necessária (passo a passo, linha a linha)**

Tudo em src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx (servidor e contrato não mudam):
1) Linhas 62-82, acrescentar o rótulo em ACTION_LABELS:
  ANTES:   'links-recalc-off': 'desligou o recálculo das células',
  DEPOIS:  'links-recalc-off': 'desligou o recálculo das células',
           'reread-year': 'aplicou a Relação; planilhas do ano lidas de novo',
2) Linhas 85-91, acrescentar o ano em CONTROL_DETAILS:
  'reread-year': (detail) => ` (${String(detail.year)})`,
3) Linhas 128-146, tratar os três tipos que faltam. A troca da cadeia de if por um mapa é opcional e não muda comportamento:
  if (event.kind === 'webhook-renewed') return 'aviso da Graph renovado';
  if (event.kind === 'delta-resync') return 'OneDrive pediu nova listagem das fontes';
  if (event.kind === 'source-listing') return `fontes listadas (${String(detail.files)} arquivos)`;
  Alternativa compatível com a regra #846, se o responsável preferir: não exibir os eventos puramente técnicos ('webhook-renewed', 'delta-resync', 'source-listing'). Nesse caso, filtre `status.events` antes do map da linha 1128, por exemplo com `const HIDDEN_EVENTS = new Set(['webhook-renewed', 'delta-resync', 'source-listing'])` e `status.events.filter((event) => !HIDDEN_EVENTS.has(event.kind))`. Também ajuste a condição de vazio da linha 1122 para usar a lista filtrada.
4) Opcional: tipar ACTION_LABELS como `Record<OneDriveSyncCommandV1['action'], string>` (o tipo já é exportado pelo contrato, linhas 58-60), para que o TypeScript acuse ações sem rótulo. Assim seria preciso manter também as chaves históricas ('set-wait', 'set-parallel') num mapa à parte enquanto houver eventos delas.
5) Teste: em tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx (o mock já usa previewOneDriveSyncV1), ou num teste novo na mesma pasta, renderizar OneDriveSyncPageV1 com status.events contendo {kind:'control', actor:'Pessoa Sintética', detail:'{"action":"reread-year","year":2026}'} e {kind:'webhook-renewed', actor:null, detail:'{}'}. Abrir "Histórico" e verificar que aparece 'aplicou a Relação; planilhas do ano lidas de novo (2026)' e que 'reread-year' e 'webhook-renewed' não aparecem no texto.
6) Fixture do preview local: acrescentar esses eventos em src/adm-preview/onedrive-sync-preview-v1.ts:114-134 para conferência visual.
Validação: `npx vitest run tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx`, typecheck do `npm run verify` e conferência visual da seção Histórico no preview local.

**Ganho**

A secretaria passa a ler um histórico compreensível, sem códigos internos, inclusive nas importações manuais da Relação, que hoje aparecem como "reread-year" sem o ano.

**Risco / cuidados da correção**

Muito baixo: só muda o texto exibido. Contrato e servidor não mudam.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe: ACTION_LABELS (linhas 62-82) não tem 'reread-year' e eventText (linhas 115-147) não trata 'source-listing', 'webhook-renewed' nem 'delta-resync', que o coordenador grava (sync-coordinator-v1.ts:509, 1124, 1175, 1360). O comando 'reread-year' é enviado a cada Relação aplicada por importação manual (functions/api/gradebook/import-persistence.ts:180-189), e o Histórico mostra 'Fulano reread-year' sem o ano. Nenhum teste cobre esses tipos. O texto original, porém, exagera a frequência de 'webhook-renewed' e de 'source-listing'. A assinatura é pedida com DRIVE_SUBSCRIPTION_MAX_MINUTES_V1 - 60 = 42.240 min, cerca de 29,3 dias (graph-drive-v1.ts:345 e sync-coordinator-v1.ts:1326), e renovada quando faltam 3 dias (:177 e :1316). Isso dá uma renovação a cada ~26 dias. 'source-listing' só aparece ao ligar a leitura ('enable' zera deltaLink, :458-463) ou depois de um 'delta-resync'. O caso frequente e mais visível é o 'reread-year'. A severidade baixa e a correção se mantêm.

</details>

---

### MAN-057 · BAIXA · Prévia da pasta exibe o código cru do resultado da leitura de teste (blocked/unreadable/too-large/failed)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:215-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L215-L239) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`workers/notas-onedrive-sync/index.ts:248`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L248)<br>[`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L208) |

**Evidência**

`````tsx
onedrive-sync-page-v1.tsx:215-218
const SAMPLE_LABELS: Readonly<Record<string, string>> = {
  ready: 'reconhecida',
  none: 'nenhuma planilha',
};
:235  Leitura de teste (sem gravar): {SAMPLE_LABELS[sample.outcome] ?? sample.outcome}
O Worker devolve também 'blocked', 'unreadable', 'too-large' e 'failed' (workers/notas-onedrive-sync/index.ts:248 `outcome: 'ready' | 'blocked' | 'unreadable' | 'too-large' | 'failed' | 'none'`, :264 `outcome: prepared.outcome`, :271 `outcome: cause instanceof WorkbookTooLargeError ? 'too-large' : 'failed'`). O contrato confirma esses valores em onedrive-sync-contract-v1.ts:208.
`````

**Problema**

PreviewSummary mostra `Leitura de teste (sem gravar): {SAMPLE_LABELS[sample.outcome] ?? sample.outcome}` (linha 235), mas SAMPLE_LABELS (linhas 215-218) só traduz 'ready' e 'none'. A prévia do Worker (workers/notas-onedrive-sync/index.ts:243-287) também devolve 'blocked' (planilha reconhecida, mas com diagnósticos que impediriam o lançamento), 'unreadable', 'too-large' e 'failed' (index.ts:248, 264 e 271; contrato onedrive-sync-contract-v1.ts:208). Nesses casos a tela mostra "Leitura de teste (sem gravar): unreadable" (ou blocked, too-large, failed). São justamente os resultados que a pessoa precisa entender antes de clicar em "Ler esta pasta inteira". O tipo `Readonly<Record<string, string>>` impede o TypeScript de apontar os casos faltantes.

**Correção necessária (passo a passo, linha a linha)**

src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:
1) Linhas 215-218, tipar o mapa com o enum do contrato (o tipo PreviewV1 já existe na linha 30):
  ANTES:
  const SAMPLE_LABELS: Readonly<Record<string, string>> = {
    ready: 'reconhecida',
    none: 'nenhuma planilha',
  };
  DEPOIS:
  const SAMPLE_LABELS: Readonly<Record<PreviewV1['sample']['outcome'], string>> = {
    ready: 'reconhecida',
    none: 'nenhuma planilha',
    blocked: 'reconhecida, com pendências que impedem o lançamento',
    unreadable: 'planilha não reconhecida',
    'too-large': 'arquivo grande demais',
    failed: 'falhou',
  };
  Não use 'ver Auditoria' aqui: a prévia não grava diagnósticos (index.ts:254-260 só prepara a planilha), então a Auditoria não teria nada sobre essa leitura. 'unreadable' e 'too-large' seguem o vocabulário de OUTCOME_LABELS (linhas 51-60).
2) Linha 235:
  ANTES:  Leitura de teste (sem gravar): {SAMPLE_LABELS[sample.outcome] ?? sample.outcome}
  DEPOIS: Leitura de teste (sem gravar): {SAMPLE_LABELS[sample.outcome]}
3) Teste: em tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx (ou num teste novo na mesma pasta), fazer o mock de requestOneDriveSyncV1 devolver {contractVersion:1, state:'preview', preview:{..., sample:{outcome:'unreadable', code:null, readMs:null, diagnostics:null}}} para action 'preview'. Em Fontes, clicar em "Adicionar", navegar até uma pasta, clicar em "Ver prévia desta pasta" e verificar o texto 'planilha não reconhecida'.
Contrato e servidor não mudam.
Validação: `npx vitest run tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx` e o typecheck do `npm run verify`.

**Ganho**

A prévia passa a explicar em português por que a pasta não está pronta, e o TypeScript impede que um novo resultado do contrato fique sem rótulo.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: SAMPLE_LABELS (linhas 215-218) só tem 'ready' e 'none', e a linha 235 cai em `?? sample.outcome`. O Worker devolve também 'blocked', 'unreadable', 'too-large' e 'failed' (workers/notas-onedrive-sync/index.ts:248, 264 e 271), e o contrato lista esses valores (onedrive-sync-contract-v1.ts:208). Um ponto da correção está errado: o rótulo proposto para 'blocked' manda 'ver Auditoria', mas a prévia só chama prepareTeacherWorkbookV1 (index.ts:254-260) e não grava nada, nem diagnósticos. A Auditoria não teria nada sobre essa leitura de teste. O rótulo deve dizer apenas que a planilha foi reconhecida com pendências que impedem o lançamento. O resto da correção está certo.

</details>

---

### MAN-058 · BAIXA · Dica da Recuperação mostra detalhe interno de implementação ("vêm do motor existente"), contra a regra #846

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-analytics-charts-v6.tsx:515-520`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-charts-v6.tsx#L515-L520) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`docs/gradebook/PERFORMANCE_ANALYTICS_V6.md:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PERFORMANCE_ANALYTICS_V6.md#L28) |

**Evidência**

`````tsx
performance-analytics-charts-v6.tsx:516-519
        <AnalyticsHintV6 label="Sobre recuperação">
          Contagem por aluno, componente e trimestre. Aplicabilidade e substituição vêm do motor
          existente.
        </AnalyticsHintV6>
O texto copia a documentação técnica docs/gradebook/PERFORMANCE_ANALYTICS_V6.md:28 ("aplicabilidade, valores considerados e substituições vêm do motor existente").
`````

**Problema**

A frase "vêm do motor existente" é uma justificativa técnica sobre a arquitetura, sem utilidade para quem consulta o painel. AGENTS.md (#846) proíbe "justificativas técnicas, notas sobre correções/implantações ou detalhes internos de cálculo" nas telas; esse registro pertence à documentação, onde já está.

**Correção necessária (passo a passo, linha a linha)**

performance-analytics-charts-v6.tsx:516-519
  ANTES:
          Contagem por aluno, componente e trimestre. Aplicabilidade e substituição vêm do motor
          existente.
  DEPOIS:
          Contagem por aluno, componente e trimestre.
Nenhum teste depende desse texto (grep 'motor existente' em tests/ não encontra nada). AnalyticsRecoveryV6 é usado em performance-analytics-workspace-v6.tsx:432, performance-learning-overview-v1.tsx:837 e performance-student-learning-v1.tsx:354; todos herdam a correção.
Validação: `npx vitest run tests/gradebook/performance/performance-count-proof-852-ui.test.tsx`.

**Ganho**

Tira da interface texto técnico sem valor operacional, conforme a regra do projeto.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: O texto existe em performance-analytics-charts-v6.tsx:516-519 ("Aplicabilidade e substituição vêm do motor existente.") e repete a documentação técnica docs/gradebook/PERFORMANCE_ANALYTICS_V6.md:28. É uma justificativa de arquitetura sem valor operacional, contrária à regra #846 do AGENTS.md. O grep por 'motor existente' em tests/ não encontra nada, e a primeira frase da dica, útil, é mantida. A correção é segura e AnalyticsRecoveryV6 é compartilhado pelas três telas citadas.

</details>

---

### MAN-059 · BAIXA · A regra "componente abaixo = média da turma < mínimo" está calculada em duas telas

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:338-348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L338-L348) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/performance/performance-learning-overview-v1.tsx:714-722`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-overview-v1.tsx#L714-L722) |

**Evidência**

`````tsx
performance-analytics-workspace-v6.tsx:340-345
      items={components.map((item) => ({
        id: item.offer.id,
        label: item.offer.subject.label,
        value: item.summary.result.mean,
        below: item.summary.result.mean !== null && item.summary.result.mean < value.minimumPercent,
performance-learning-overview-v1.tsx:715-721 (cópia)
              items={value.components.map((item) => ({
                id: item.offer.id,
                label: item.offer.subject.label,
                value: item.summary.result.mean,
                below:
                  item.summary.result.mean !== null &&
                  item.summary.result.mean < value.minimumPercent,
`````

**Problema**

A classificação que pinta o componente de vermelho (média dos percentuais abaixo do mínimo da escola) é derivada no cliente e repetida em duas telas. AGENTS.md pede que Interface e Desempenho não criem cálculos concorrentes: se a regra mudar (por exemplo, para comparar com a contagem `summary.below` ou com o limite em BigInt, como o servidor faz em performance-analysis-v3.ts:130-133), as duas cópias podem divergir.

**Correção necessária (passo a passo, linha a linha)**

Solução mínima (sem contrato): criar em analytics-format-v6.ts uma função única e usá-la nas duas telas:
  export const analyticsMeanBelowV6 = (mean: number | null, minimumPercent: number) =>
    mean !== null && mean < minimumPercent;
  workspace-v6:344 → `below: analyticsMeanBelowV6(item.summary.result.mean, value.minimumPercent),`
  learning-overview-v1:718-721 → idem.
Se possível, extrair também `componentBarItemsV6(value, components, secondary)` para tirar a duplicação do map inteiro.
Solução definitiva (exige issue [BN][CONTRATO]): o servidor devolver `meanBelow` no summary do componente (server/gradebook/application/read-models/performance/performance-analytics-v6.ts) e o cliente só exibi-lo.
Validação: `npx vitest run tests/gradebook/performance/performance-learning-ui-v1.test.tsx tests/gradebook/performance/performance-count-proof-852-ui.test.tsx`.

**Ganho**

Um só lugar para a regra de destaque do componente; as duas telas não podem mais divergir.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: A mesma classificação `item.summary.result.mean !== null && item.summary.result.mean < value.minimumPercent` aparece em performance-analytics-workspace-v6.tsx:344 e em performance-learning-overview-v1.tsx:719-721. O servidor não devolve esse destaque por componente: só a contagem summary.below e, por leitura, o bucket calculado em BigInt (performance-analysis-v3.ts:130-133). É uma derivação feita no cliente e repetida, o que o AGENTS.md desaconselha ('não criam cálculos concorrentes'). A solução mínima (uma função única) e a definitiva (campo no contrato, via issue [BN][CONTRATO]) estão corretas. O ganho é pequeno, compatível com a severidade baixa.

</details>

---

### MAN-060 · BAIXA · Textos permanentes de justificativa e detalhe de cálculo na visão geral, contra a regra #846

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-learning-overview-v1.tsx:667-912`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-overview-v1.tsx#L667-L912) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/features/gradebook/performance/performance-student-learning-v1.tsx:379`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx#L379)<br>[`AGENTS.md:41-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/AGENTS.md#L41-L47) |

**Evidência**

`````tsx
850-856: <p className="learning-muted">Nos resultados e na participação, instrumentos exigidos em branco contam como não feitos e somam zero, sem alterar os dados originais. A participação usa instrumentos com pontuação máxima válida e é comparada entre trimestres mesmo com campos em branco; instrumentos sem escala válida ficam fora do percentual. Avaliações e atividades para revisar consideram apenas notas lançadas.</p>
835: "Isso descreve a nota, não prova a causa da melhora."
911: <span>Notas calculadas para acompanhamento, não diagnóstico.</span>
667: note="Com tudo contando, quase nenhum aluno fica sem conclusão."
`````

**Problema**

A regra #846 do AGENTS.md proíbe "justificativas técnicas, notas sobre correções/implantações ou detalhes internos de cálculo" nas telas. O parágrafo das linhas 850-856 é a descrição interna da BN-DEC-042, com a justificativa "sem alterar os dados originais". O rodapé da linha 911 e a frase da linha 835 são ressalvas genéricas. A nota da linha 667 comenta o efeito de uma mudança de regra. Nada disso ajuda a executar uma tarefa, e esse conteúdo pertence à BN-DEC-042 e às PRs.

**Correção necessária (passo a passo, linha a linha)**

1) performance-learning-overview-v1.tsx:850-856: remover o <p>; o acordeão mantém só <AnalyticsCoverageV6 .../> (857-864).
2) Linhas 832-836: ANTES "... Ganho médio nesses casos: {delta(...)} do máximo quantitativo. Isso descreve a nota, não prova a causa da melhora." DEPOIS: terminar em "do máximo quantitativo." (sem a última frase).
3) Linhas 906-912: remover `<span>Notas calculadas para acompanhamento, não diagnóstico.</span>` e deixar só o span com contagem, período e referência. Fazer o mesmo em performance-student-learning-v1.tsx:379.
4) Linha 667: remover a prop `note` da dica "Situação nas notas".
5) Não remover rótulos, estados nem a linha 637 "Já incluída no qualitativo.", que é verificada em tests/gradebook/performance/performance-learning-ui-v1.test.tsx:43; decidir essa à parte.
6) Nenhum teste procura os textos removidos (rg "sem alterar os dados originais|Notas calculadas para acompanhamento|Com tudo contando|não prova a causa" tests não retorna nada). Rodar performance-learning-ui-v1.test.tsx e performance-student-learning-ui-v1.test.tsx. Registrar na PR as razões que saíram da tela (#846).

**Ganho**

Interface mais enxuta, como pede a #846; o histórico das regras fica nas decisões e PRs, não na tela.

**Risco / cuidados da correção**

Baixo: só texto. Convém confirmar com o responsável que esses avisos não foram pedidos explicitamente.

<details><summary>Notas da verificação</summary>

Verificador: Os textos existem nas linhas citadas: 850-856 (descrição interna da BN-DEC-042 com 'sem alterar os dados originais'), 835 ('Isso descreve a nota, não prova a causa da melhora.'), 911 e performance-student-learning-v1.tsx:379 ('Notas calculadas para acompanhamento, não diagnóstico.') e 667 (nota sobre o efeito da mudança de regra: 'Com tudo contando, quase nenhum aluno fica sem conclusão.'). São justificativas e detalhes de cálculo do tipo que a regra #846 do AGENTS.md manda manter fora das telas. A frase 'não diagnóstico' do docs/gradebook/LEARNING_OVERVIEW.md:5 define o escopo das métricas e não exige um aviso visível. Os avisos que a especificação pede de fato (por exemplo 'Resultado parcial das notas disponíveis.', perto da linha 648, e 'Já incluída no qualitativo.', linha 637, verificada no teste performance-learning-ui-v1.test.tsx:43) são preservados pela correção. `rg` não encontra nenhum desses textos em tests, então a remoção não quebra testes. A ressalva de confirmar com o responsável, já registrada no achado, é adequada. Severidade baixa justa.

</details>

---

### MAN-061 · BAIXA · 'Atualizado em' no detalhe do aluno mostra a hora da consulta (sempre hoje), não a última atualização das notas

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-student-detail-v2.tsx:89-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-detail-v2.tsx#L89-L91) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:406`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L406) |

**Evidência**

`````tsx
89-91: <p className="mt-1 text-xs text-muted">
  Atualizado em {new Date(detail.readAt).toLocaleDateString('pt-BR')}
</p>
`readAt` vem de server/gradebook/application/read-models/performance/relational-performance-v2.ts:406: `to_char(transaction_timestamp() AT TIME ZONE 'UTC', ...) AS read_at`.
`````

**Problema**

`readAt` é o instante da transação da própria leitura. Logo, "Atualizado em" exibe sempre a data de hoje, mesmo que as notas não mudem há semanas. O texto sugere uma data de atualização dos dados que não existe e não informa nada útil (regra #846: só textos úteis à operação). A data também é formatada sem `timeZone`, ao contrário das telas que usam o fuso da escola (schoolShortDateTimeTextV1).

**Correção necessária (passo a passo, linha a linha)**

1) performance-student-detail-v2.tsx: apagar as linhas 89-91 (o <p> "Atualizado em ..."). O cabeçalho fica com nome, turma e, no cell-detail, componente e professor.
2) Nenhum chamador usa esse texto. Nenhum teste procura "Atualizado em" no Desempenho; os testes com esse texto são do Portal (schedule/frequency).
3) Se o responsável quiser um indicador de atualização real, ele precisa de uma data de importação ou lançamento vinda do servidor (mudança de contrato com issue [BN][CONTRATO]), não do readAt.
4) Validação: abrir o detalhe de um aluno e conferir o cabeçalho; rodar `npx vitest run tests/gradebook/performance/student-detail-no-photo-edit-v1.test.tsx`.

**Ganho**

Remove um texto enganoso e inútil do cabeçalho do detalhe.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. readAt vem de to_char(transaction_timestamp() ...) AS read_at na própria consulta (server/.../relational-performance-v2.ts:402-407). O detalhe é relido a cada abertura (use-relational-performance-v2.ts:296-317, readDetail com o alvo atual), então 'Atualizado em' sempre mostra a data de hoje. Isso não diz nada sobre quando as notas mudaram e pode sugerir que a planilha foi sincronizada hoje mesmo com a sincronização parada. Nenhum teste de Desempenho procura 'Atualizado em' (as ocorrências em testes são do Portal: schedule-page-v3 e frequency-page-v3). Apagar as linhas 89-91 não afeta chamadores. Severidade baixa adequada.

</details>

---

### MAN-062 · BAIXA · Painel de comparação entre trimestres exibe explicação de cálculo contrária à regra #846, travada por dois testes

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:83-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx#L83-L86) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/performance/relational-performance-ui-v2.test.ts:788`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-ui-v2.test.ts#L788)<br>[`src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:83-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx#L83-L86) |

**Evidência**

`````tsx
`expect(comparisonPanel).toContain('não mede evolução pedagógica');` (wave-22:25) e `expect(host.textContent).toContain('não mede evolução pedagógica');` (relational-performance-ui-v2.test.ts:788). O texto travado é o parágrafo de performance-term-comparison-panel-v4.tsx:83-86: `<p className="text-xs text-muted">Leitura descritiva da mesma turma, aluno, componente e lente no ano selecionado. A diferença usa pontos percentuais do máximo oficial; não mede evolução pedagógica.</p>`.
`````

**Problema**

O painel montado na tela de Desempenho (relational-performance-page-v2.tsx:17 e 826) mostra, abaixo do título 'T{current} comparado ao T{reference}', o parágrafo `<p className="text-xs text-muted">Leitura descritiva da mesma turma, aluno, componente e lente no ano selecionado. A diferença usa pontos percentuais do máximo oficial; não mede evolução pedagógica.</p>`. A regra #846 do AGENTS.md proíbe na tela 'justificativas técnicas' e 'detalhes internos de cálculo' que não sejam absolutamente necessários, e manda registrá-los em issue, PR ou documentação. O parágrafo explica a base de cálculo (pontos percentuais do máximo oficial) e o escopo da comparação, o que já está claro pelo título, pelos rótulos 'Maior no T…/Igual/Menor no T…' e pelos valores '+10 p.p.'. Dois testes exigem o texto (wave-22-final-integration.test.ts:25 e relational-performance-ui-v2.test.ts:788), então qualquer limpeza seguindo a #846 quebra o CI. Eles protegem o texto, não um comportamento.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:83-86: remover o `<p className="text-xs text-muted">…</p>` e manter o `<h3>` (80-82). O `<div>` envoltório (79-87) pode ficar só com o h3. Se o responsável considerar a ressalva 'não mede evolução pedagógica' indispensável para a interpretação segura, manter apenas essa frase curta e apagar o resto (escopo e base de cálculo). Registrar a explicação removida em docs/gradebook/TERM_COMPARISON_2026_V4.md, como manda a #846.
2) tests/gradebook/integration/wave-22-final-integration.test.ts:25: remover a linha. O arquivo inteiro sai se a limpeza dos testes 'wave' for aplicada.
3) tests/gradebook/performance/relational-performance-ui-v2.test.ts:788: remover a linha e manter 786-787 ('T2 comparado ao T1', '+10 p.p.').
4) Validar com `npx vitest run tests/gradebook/performance/relational-performance-ui-v2.test.ts tests/gradebook/performance/performance-count-proof-852-ui.test.tsx` e revisar o painel no ambiente real com o responsável.

**Ganho**

Interface alinhada à #846, e os testes deixam de impedir a remoção de textos técnicos.

**Risco / cuidados da correção**

Baixo: muda só o texto. Se o responsável quiser manter a ressalva, ela pode ir para um AnalyticsHint sob demanda, que já existe no V6.

<details><summary>Notas da verificação</summary>

Verificador: O texto existe, está montado (relational-performance-page-v2.tsx:17 e 826) e é travado por wave-22:25 e relational-performance-ui-v2.test.ts:788. Nenhuma decisão em docs/gradebook exige a frase (Grep por 'evolução pedagógica' em docs: nada). O problema principal, porém, é de interface (regra #846), não de teste. Por isso a categoria, o arquivo e as linhas passam a apontar para o componente. A correção também deve ressalvar que 'não mede evolução pedagógica' é uma ressalva metodológica que o responsável pode querer manter.

</details>

---

### MAN-063 · BAIXA · Textos de justificativa interna na ficha e no diálogo de confirmação de conta (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:184-187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L184-L187) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:392`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L392)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:462`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L462)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:600`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L600)<br>[`src/features/student-portal-admin/accounts/account-close-v1.tsx:111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-close-v1.tsx#L111)<br>[`src/features/student-portal-admin/accounts/account-closing-preview-v1.tsx:109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-closing-preview-v1.tsx#L109) |

**Evidência**

`````tsx
account-detail-v1.tsx:184-187
        <p>
          As ações de credenciais estão indisponíveis para este vínculo. Corrija a origem ou use o
          procedimento administrativo próprio; não há associação por nome.
        </p>
account-detail-v1.tsx:462
              Conta não encontrada neste escopo. Nenhuma conta foi criada ou associada pelo nome.
account-detail-v1.tsx:392
              <p>Conta encerrada. Ela saiu da lista e dos totais; o registro fica na Auditoria.</p>
   (repete a descrição já mostrada na confirmação, accounts-values-v1.ts:47)
account-detail-v1.tsx:600 e account-close-v1.tsx:111
                <p>Mudanças em outra sessão exigem uma nova confirmação.</p>
account-closing-preview-v1.tsx:109
        Alunos assistidos ou especiais não recebem esta leitura.
`````

**Problema**

AGENTS.md (#846) pede manter só rótulos, resultados, estados e avisos indispensáveis, sem justificativas técnicas. Na ficha: '; não há associação por nome' (account-detail-v1.tsx:185-186) e 'Nenhuma conta foi criada ou associada pelo nome.' (linha 462) explicam um princípio interno de projeto e não orientam ação. 'Mudanças em outra sessão exigem uma nova confirmação.' (account-detail-v1.tsx:600 e account-close-v1.tsx:111) descreve o controle de concorrência em todo diálogo, e o conflito real já é comunicado por failureText ('A conta mudou. Recarregue e revise uma nova ação.'). A nota pós-encerramento 'Ela saiu da lista e dos totais; o registro fica na Auditoria.' (linha 392) repete a descrição exibida na confirmação (accounts-values-v1.ts:47). A frase 'Alunos assistidos ou especiais não recebem esta leitura.' (account-closing-preview-v1.tsx:109) NÃO entra aqui: ela explica por que a prévia fica vazia para esses alunos (term-closing-self-v1.ts:46-47), e o contrato não permite condicioná-la.

**Correção necessária (passo a passo, linha a linha)**

1) account-detail-v1.tsx:185-186 → `As ações de credenciais estão indisponíveis para este vínculo. Corrija a origem ou use o procedimento administrativo próprio.` (remover '; não há associação por nome').
2) account-detail-v1.tsx:462 → `Conta não encontrada neste escopo.`
3) account-detail-v1.tsx:392 → `<p>Conta encerrada.</p>`. O detalhe continua em ACCOUNT_ACTIONS_V1['account-close'].description, mostrado no diálogo. Esta é uma escolha de texto que vale confirmar com o responsável no PR.
4) account-detail-v1.tsx:600 e account-close-v1.tsx:111: remover o parágrafo. Se o achado 7 for aplicado, a remoção ocorre num só lugar, no diálogo compartilhado.
5) Manter account-closing-preview-v1.tsx:109 como está. Condicionar a frase ao estado acadêmico exigiria acrescentar campo ao contrato closing-preview (admin-read-v2.ts:290-310), o que pede uma issue [BN][CONTRATO] própria.
6) Não substituir nada por tooltip ou aviso novo. Registrar a razão no PR, não na tela. Grep de conferência: nenhum teste em tests/ usa essas frases (o teste de reconciliation-account-close-v1.test.tsx:145 usa outro texto). Validar com `npm run verify`.

**Ganho**

Telas mais limpas e alinhadas à regra #846, sem perder nenhum aviso de erro, conflito ou confirmação crítica.

**Risco / cuidados da correção**

Baixo; decisão de texto pode ser confirmada com o responsável no PR.

<details><summary>Notas da verificação</summary>

Verificador: Os itens 1, 2 e 4 são justificativas internas que a regra #846 manda tirar da tela, e o item 3 repete a descrição já lida na confirmação (accounts-values-v1.ts:47). Nenhum teste depende desses textos: o 'Conta encerrada.' testado em reconciliation-account-close-v1.test.tsx:145 é outro texto, da Conciliação. O item 5 está errado. 'Alunos assistidos ou especiais não recebem esta leitura.' (account-closing-preview-v1.tsx:109) explica um estado vazio real: termClosingTargetsV1 não devolve trimestres quando academicState !== 'regular' (server/student-portal/publication/term-closing-self-v1.ts:46-47). Sem essa frase, um aluno assistido veria 'Nenhum trimestre encerrado ainda...', o que seria enganoso. O contrato closing-preview (admin-read-v2.ts:290-310) não traz o estado acadêmico, então exibir a frase só nesse caso exige uma issue [BN][CONTRATO]. O item 5 deve sair da correção.

</details>

---

### MAN-064 · BAIXA · Conciliação mostra códigos técnicos em inglês ('network-error', 'invalid-response') como mensagem de erro

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:278-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L278-L290) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:358-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L358-L363)<br>[`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:56-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L56-L101)<br>[`src/features/student-portal-admin/accounts/accounts-presentation-v1.tsx:46-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-presentation-v1.tsx#L46-L72) |

**Evidência**

`````tsx
student-reconciliation-v1.tsx:289: `setError(cause instanceof Error ? cause.message : 'Consulta indisponível.');`
linha 362, igual em open(): `setError(cause instanceof Error ? cause.message : 'Consulta indisponível.');`
transport-v1.ts:11-18: `export class PortalClientErrorV1 extends Error { constructor(readonly state: ...) { super(state); ...` (a message é o próprio código).
reconciliation-client-v1.ts:58, 67, 77, 93 e 101 lançam PortalClientErrorV1('invalid-response' | 'rate-limited' | 'network-error').
`````

**Problema**

Só as falhas lançadas de propósito (linhas 274 e 355, `new Error(reconciliationMessageV1(result))`) trazem texto para o operador. Qualquer falha de transporte (rede, limite temporário, resposta inválida, serviço indisponível) chega como PortalClientErrorV1, cuja message é o código interno. A tela então exibe, em um alerta com foco, textos como 'network-error', 'rate-limited' ou 'invalid-response'. As demais telas do painel traduzem esses estados (accounts-presentation-v1.tsx:55-72).

**Correção necessária (passo a passo, linha a linha)**

1) student-reconciliation-v1.tsx: importar `PortalClientErrorV1` de '../../student-portal/shared/transport-v1' e criar um auxiliar local:
function failureMessageV1(cause: unknown) {
  if (cause instanceof PortalClientErrorV1)
    return cause.state === 'rate-limited'
      ? 'Limite temporário. Aguarde para consultar novamente.'
      : 'Consulta indisponível. Tente novamente.';
  return cause instanceof Error ? cause.message : 'Consulta indisponível.';
}
2) Linhas 289 e 362. ANTES `setError(cause instanceof Error ? cause.message : 'Consulta indisponível.');` → DEPOIS `setError(failureMessageV1(cause));`.
3) Os testes que lançam `new Error('Busca sintética indisponível.')` (tests/student-identity/reconciliation-ui-v1.test.tsx:235-255) continuam válidos. Acrescentar um caso em que o request rejeita com `new PortalClientErrorV1('network-error')` e o alerta deve mostrar 'Consulta indisponível. Tente novamente.'.
4) Validar com `npx vitest run tests/student-identity/reconciliation-ui-v1.test.tsx`.

**Ganho**

Mensagens de erro compreensíveis para a secretaria e consistentes com o resto do painel, sem expor códigos internos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. PortalClientErrorV1 usa o código como message (`super(state)`, transport-v1.ts:11-21). O cliente da Conciliação lança PortalClientErrorV1('invalid-response' | 'rate-limited' | 'network-error') em reconciliation-client-v1.ts:58, 67, 77, 93 e 101, e readReconciliationListV1 lança 'invalid-response' (reconciliation-list-read-v1.ts:21). Os catches de student-reconciliation-v1.tsx:289 e :362 exibem `cause.message` num alerta com foco (ReconciliationFeedbackV1, role=alert). O operador vê, por exemplo, 'network-error'. As outras telas do painel traduzem esses estados (accounts-presentation-v1.tsx:55-72). A correção é local e segura, e os testes existentes com `new Error('Busca sintética indisponível.')` continuam válidos. Melhoria opcional: o auxiliar pode mapear também 'unauthenticated' e 'forbidden' para os mesmos textos de AccountsErrorV1. Severidade baixa adequada.

</details>

---

### MAN-065 · BAIXA · Texto explicativo desnecessário na aba QR da ficha (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/individual-qr-v1.tsx:307-314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/individual-qr-v1.tsx#L307-L314) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/audit/student-audit-v1.tsx:189-193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/student-audit-v1.tsx#L189-L193) |

**Evidência**

`````tsx
individual-qr-v1.tsx:307-314:
{canWrite && read.state.state === 'ready' && !read.state.data?.firstAccess.qrIssued ? (
  <p>
    <output className="contents">
      Nenhum QR emitido. Use a emissão pela turma; abrir esta ficha não cria nem troca
      credenciais.
    </output>
  </p>
) : null}
`````

**Problema**

A segunda oração ('abrir esta ficha não cria nem troca credenciais') descreve um comportamento interno do sistema. É uma justificativa técnica, não um estado nem uma instrução necessária à tarefa, o que a regra #846 do AGENTS.md pede para não colocar na tela. O estado ('Nenhum QR emitido') e a orientação ('Use a emissão pela turma') já bastam.

**Correção necessária (passo a passo, linha a linha)**

1) individual-qr-v1.tsx:310-311. ANTES `Nenhum QR emitido. Use a emissão pela turma; abrir esta ficha não cria nem troca credenciais.` → DEPOIS `Nenhum QR emitido. Use a emissão pela turma.`
2) O teste tests/student-portal/ui/credentials/student-credentials-v1.test.ts:351 usa `/Nenhum QR emitido/` e continua passando.
3) Na mesma revisão, avaliar o tooltip de student-audit-v1.tsx:189-193 ('Detalhes de IP por até 90 dias, apenas para operadores autorizados.'), que explica uma regra de retenção.

**Ganho**

Interface mais enxuta, de acordo com a orientação #846.

**Risco / cuidados da correção**

Nenhum funcional.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em individual-qr-v1.tsx:307-314. A segunda oração ('abrir esta ficha não cria nem troca credenciais') descreve o comportamento interno da tela. Não é um estado, uma instrução necessária nem um aviso de segurança ou perda de dados, e a orientação #846 do AGENTS.md pede para não colocar esse tipo de texto na interface. 'Nenhum QR emitido. Use a emissão pela turma.' já informa o estado e o caminho. O teste em tests/student-portal/ui/credentials/student-credentials-v1.test.ts:351 usa /Nenhum QR emitido/ e continua passando. O passo 3 da correção (avaliar o tooltip de auditoria) é só uma sugestão opcional, fora do achado. Severidade baixa adequada.

</details>

---

### MAN-066 · BAIXA · Detalhes internos (hashes de revisão, versão da prévia, contagem de polling) exibidos ao operador

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:179-188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L179-L188) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:347-349`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L347-L349)<br>[`src/features/student-portal-admin/publication/student-publication-v1.tsx:465-469`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L465-L469)<br>[`src/features/student-portal-admin/settings/link-closure-v1.tsx:169-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/link-closure-v1.tsx#L169-L172) |

**Evidência**

`````tsx
student-publication-v1.tsx:179-188
  <Tooltip.Trigger ...>Versões das notas</Tooltip.Trigger>
  <Tooltip.Content>Disponível: {revisionLabel(item.availableRevision)}<br />Publicada: {revisionLabel(item.publishedRevision)}</Tooltip.Content>
(revisões são identificadores técnicos: scoped-source-v2.ts:241-248 usa dataVersion ou `mixed:${publicationDigestV1(...)}`)
:465-469 `Revisão dos dados aprovada: <strong>{command.targetDataVersion}</strong>.`
:347-349 `Consultas de acompanhamento: {mutation.checks} de até {PUBLICATION_CHECKS_V1}.`
link-closure-v1.tsx:169-170 `Versão da prévia: {load.data.version}.`
`````

**Problema**

A regra #846 do AGENTS.md pede não expor detalhes internos nas telas. Estes trechos mostram ao operador identificadores técnicos de revisão (digests), o número de versão CAS da prévia e a contagem interna de consultas de acompanhamento — informações que não ajudam a decidir nem executar a ação (o estado já é dito por 'Publicada', 'Há notas novas no Banco', 'Publicada em parte' e pela contagem de vínculos).

**Correção necessária (passo a passo, linha a linha)**

1) student-publication-v1.tsx: remover `versions` (l.179-188) e seus usos (l.223, l.255) e revisionLabel (l.62-65) se ficar sem uso.
2) Modal: remover l.465-469 (a revisão continua no comando enviado, apenas não é exibida).
3) Acompanhamento: trocar l.347-349 por nada (o texto de l.346 'Conferindo…' e o botão 'Parar acompanhamento' bastam).
4) link-closure-v1.tsx:169-172: manter somente 'Válida até …' — ANTES `Versão da prévia: {load.data.version}. Válida até{' '}…` → DEPOIS `Válida até{' '}…`.
5) Conferir com grep que nenhum teste busca esses textos (hoje não há asserções de 'Versões das notas'/'Revisão dos dados aprovada'); rodar testes de publicação e link-closure.

**Ganho**

Telas mais limpas e aderentes à regra de textos mínimos, sem expor identificadores internos.

**Risco / cuidados da correção**

Baixo; só remove texto. Se o responsável quiser manter as revisões para suporte, deixá-las apenas na auditoria/documentação.

---

### MAN-067 · BAIXA · Regra de exibição de notas e de acesso reimplementada no cliente em paralelo ao servidor

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/grades-agenda-v1.ts:23-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/grades-agenda-v1.ts#L23-L71) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/access-plan-v1.tsx:36-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/access-plan-v1.tsx#L36-L57)<br>[`server/student-portal/policies/calendar-v1.ts:154-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/calendar-v1.ts#L154-L201)<br>[`server/student-portal/policies/calendar-v1.ts:318-338`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/calendar-v1.ts#L318-L338)<br>[`server/student-portal/policies/school-access-v1.ts:26-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/school-access-v1.ts#L26-L58) |

**Evidência**

`````ts
grades-agenda-v1.ts:23 `/** Same period starts as the server (calendar-v1 periodStartV1). */ function periodStartV1(...)` — cópia de server/student-portal/policies/calendar-v1.ts:154-165.
:31-35 `Same as the server (calendar-v1 periodDisclosureV1)` — legacyPeriodPlanV1 replica periodDisclosureV1 (servidor l.178-201).
:60-71 gradePlanOfV1('final') replica mayDiscloseFinalV1 (servidor l.318-338).
access-plan-v1.tsx:36-57 accessPlanOfSettingsV1 replica a regra 'switch e agenda são uma unidade' de server/student-portal/policies/school-access-v1.ts:26-35 e 51-58 (sameLevel vs scopeKeyV1).
`````

**Problema**

A decisão de quando as notas e o resultado anual ficam visíveis (e quando o Portal está aberto) existe em dois núcleos: um no servidor (que decide de fato) e outro no cliente (que exibe 'Os alunos veem agora', 'Aparece em…'). Os próprios comentários admitem a cópia. Há teste de paridade (tests/student-portal/policies/grades-agenda-v1.test.ts), o que reduz o risco, mas qualquer ajuste na regra do servidor exige alteração casada no cliente; se divergir, o ADM mostra um estado diferente do que o aluno vê. Isso contraria a orientação do projeto de manter cada regra em um único núcleo.

**Correção necessária (passo a passo, linha a linha)**

Mover para shared/student-portal-contracts/access-schedule-v1.ts (arquivo compartilhado já importado por cliente e servidor; sem nova camada) as funções puras: `periodStartV1(calendar, period)`, `periodPlanV1(value, period): AccessPlanV1` (atual legacyPeriodPlanV1 + ramo agenda), `finalPlanV1(value): AccessPlanV1` e `accessPlanOfV1(value, sameLevel)`.
- grades-agenda-v1.ts: remover l.23-58 e l.60-71, reexportando `gradePlanOfV1 = (v, k) => k === 'final' ? finalPlanV1(v) : periodPlanV1(v, k)`.
- server calendar-v1.ts: periodStartV1 (l.154-165) passa a importar do shared; periodDisclosureV1 pode usar periodPlanV1 para 'allowed'/'not-yet'/'disabled', mantendo o caso 'unavailable' (start === null) explícito; mayDiscloseFinalV1 usa finalPlanV1 && officialSourceAuthorized.
- access-plan-v1.tsx:36-57 e school-access-v1.ts:26-35 passam a usar accessPlanOfV1.
Como isso toca código compartilhado usado pelo servidor, abrir issue própria antes (regra de contratos compartilhados). Validar com tests/student-portal/policies/grades-agenda-v1.test.ts (paridade), testes de calendar-v1/school-access e npm run verify.

**Ganho**

Uma única regra de exibição/acesso para servidor e ADM, eliminando ~60 linhas duplicadas e o risco de a tela mostrar estado diferente do aplicado.

**Risco / cuidados da correção**

Médio: mexe na regra executada pelo servidor; a suíte de paridade existente deve passar inalterada.

---

### MAN-068 · BAIXA · Aba 'Calendário' das Políticas fica vazia em turma, turno e aluno

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/policy-layout-v1.tsx:71-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-layout-v1.tsx#L71-L80) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:740-763`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L740-L763) |

**Evidência**

`````tsx
policy-layout-v1.tsx:71-80
  { id: 'calendar', label: 'Calendário', icon: CalendarDays, title: 'Datas e horários', description: 'Dias letivos, datas principais do ano e o horário das aulas. Notas e resultado anual ficam na aba Notas.', fields: [] },
:226-233 o conteúdo é só `{schoolCalendar?.(calendarEditing)}{schoolBells?.(calendarEditing)}`.
student-settings-v1.tsx:740-741 `const schoolEditors = fixedScope.kind === 'school' ? schoolEditorsV1(...) : undefined;` e :762-763 passa schoolCalendar/schoolBells apenas na escola.
`````

**Problema**

A lista de categorias é fixa e sempre inclui 'Calendário'. Fora do escopo escola não há campos (fields: []) nem editores (schoolCalendar/schoolBells undefined), então a aba abre apenas com título e descrição, sem nenhum dado nem ação. É uma aba morta em toda ficha de turma, turno e aluno, que gasta um clique do operador e sugere uma configuração que não existe nesse nível.

**Correção necessária (passo a passo, linha a linha)**

policy-layout-v1.tsx: filtrar a categoria quando não há conteúdo.
  ANTES (l.160 e l.176): `categories.map(...)`
  DEPOIS: `const visible = categories.filter((c) => c.id !== 'calendar' || schoolCalendar || schoolBells);` e usar `visible.map(...)` nas duas iterações (abas e painéis).
Também validar em useHistoryStepV1 (l.141-149) que a categoria restaurada pertence a `visible` (ex.: `if (!visible.some((c) => c.id === restored.category) && restored.category !== 'customizations') return;`).
Validar: teste em tests/student-portal/ui/settings/policy-categories-v1.test.tsx renderizando escopo de turma e esperando ausência da aba 'Calendário'; escopo escola mantém a aba.

**Ganho**

Remove uma aba sem conteúdo das fichas de turma/turno/aluno, simplificando a navegação.

**Risco / cuidados da correção**

Baixo; nenhuma funcionalidade existe na aba removida para esses escopos.

---

### MAN-069 · BAIXA · Textos de interface explicativos ou imprecisos além do necessário (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-bells-editor-v1.tsx:249-281`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-bells-editor-v1.tsx#L249-L281) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L98)<br>[`src/features/student-portal-admin/settings/security-duration-v1.tsx:4-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/security-duration-v1.tsx#L4-L19)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L144)<br>[`src/features/student-portal-admin/audit/student-audit-v1.tsx:195-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/student-audit-v1.tsx#L195-L196)<br>[`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L146) |

**Evidência**

`````tsx
school-bells-editor-v1.tsx:249-253
```tsx
<Card.Description>
  Vale para a escola inteira. O Portal mostra a hora de cada aula, o intervalo e a
  parada no lugar certo e a aula de agora. A ordem se ajusta sozinha pela hora de
  início.
</Card.Description>
```
:280-281 `Estes são os horários de 2026 (folhas de 22/06). Confira e clique em Salvar horários...` (proveniência interna).
student-settings-v1.tsx:98 `risk: 'Os limites de sessão e proteção são uma configuração única. A sessão curta não pode exceder a persistente; a verificação deve começar antes do bloqueio.'`, exibido no card de Segurança (171-175), repete as dicas de cada campo em security-duration-v1.tsx:7-8 ('Não pode ser maior que o tempo acima.') e :11-12 ('Deve ser maior que o número para pedir verificação.').
settings-editors-v1.tsx:144 `aria-description="Horário de Brasília. O encerramento ocorre no instante informado."` é aplicado a todo DateInputV1, inclusive aos filtros "Desde"/"Até" da auditoria (student-audit-v1.tsx:195-196) e aos agendamentos de abertura (schedule-editor-v1.tsx:146).
`````

**Problema**

AGENTS.md (regra #846) pede apenas textos úteis à operação, sem explicações de funcionamento interno ou proveniência. A descrição dos horários explica o que o Portal faz e o ordenamento automático; "(folhas de 22/06)" é histórico interno; a ajuda de Segurança duplica as dicas por campo. A descrição acessível do DateInputV1 informa a leitores de tela que "o encerramento ocorre no instante informado" em campos que não são encerramento ("Desde", "Abrir"), o que é informação errada.

**Correção necessária (passo a passo, linha a linha)**

1) school-bells-editor-v1.tsx:249-253 → `<Card.Description>Vale para a escola inteira.</Card.Description>` (ou remover).
2) :280-281 → 'Estes são os horários de 2026. Confira e clique em Salvar horários para valerem no Portal.'
3) student-settings-v1.tsx:98 → remover a entrada (tornar fieldHelp `Partial`) ou reduzir a 'Tempo de conexão e limites de tentativas.' – as restrições já estão nas dicas por campo.
4) settings-editors-v1.tsx:144 → `aria-description="Horário de Brasília."`, ou aceitar uma prop `description` só onde a frase de encerramento é verdadeira.
5) Ajustar testes que procurem esses textos (rg "aula de agora|folhas de 22/06|configuração única" tests).
Validação: revisão visual do Calendário/Segurança e leitura com leitor de tela dos filtros da Auditoria.

**Ganho**

Interface mais enxuta, alinhada à regra #846, e descrição acessível correta.

**Risco / cuidados da correção**

Muito baixo; apenas texto.

---

### MAN-070 · BAIXA · instantOfDate fixa UTC−3 ('T03:00:00Z') em vez de usar SCHOOL_TIME_ZONE_V1/calendarInstantV1; mensagem cita o fuso de São Paulo

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:126-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L126-L132) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/settings-values-v1.ts:101-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-values-v1.ts#L101-L118)<br>[`shared/school-time-zone-v1.ts:1-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/school-time-zone-v1.ts#L1-L7)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:122-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L122-L125) |

**Evidência**

`````tsx
school-calendar-editor-v1.tsx:126-132
```ts
/** Back to the instant, at the day's first moment in Brasília (UTC−3, no daylight saving). */
const instantOfDate = (date: string, end: boolean) => {
  const day = end ? new Date(Date.parse(`${date}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10) : date;
  return `${day}T03:00:00Z`;
};
```
shared/school-time-zone-v1.ts:2-7: "The school's time zone: the only source for every date and time in the code ... if Brazil brings daylight saving back, the school follows Bahia's rule" e `SCHOOL_TIME_ZONE_V1 = 'America/Bahia'`. settings-values-v1.ts:116: `throw new Error('Esse horário não existe no fuso de São Paulo.');` enquanto o formatter (83-92) usa SCHOOL_TIME_ZONE_V1.
`````

**Problema**

A conversão inversa do editor (dateOfInstant, 124-125) usa o fuso da escola, mas a ida (instantOfDate) usa um deslocamento fixo, duplicando a lógica que já existe em calendarInstantV1 e violando a regra de fonte única do fuso. Se o fuso tiver horário de verão, os fins de trimestre/ano gravados ficariam uma hora deslocados e a ida/volta deixaria de ser simétrica. A mensagem de erro de calendarInstantV1 cita São Paulo, que não é o fuso usado (America/Bahia).

**Correção necessária (passo a passo, linha a linha)**

1) school-calendar-editor-v1.tsx:126-132 – DEPOIS:
```ts
const instantOfDate = (date: string, end: boolean) => {
  const day = end ? new Date(Date.parse(`${date}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10) : date;
  return calendarInstantV1(`${day}T00:00`)!;
};
```
e acrescentar `calendarInstantV1` ao import da linha 26; atualizar o comentário 126 ("meia-noite no fuso da escola"). Hoje o resultado é idêntico ('YYYY-MM-DDT03:00:00Z', calendarInstantV1 remove '.000').
2) settings-values-v1.ts:116: 'Esse horário não existe no fuso de São Paulo.' → 'Esse horário não existe no fuso da escola.' (nenhum teste usa o texto).
Validação: rodar tests/student-portal/admin/school-calendar-marker-state-v1.test.ts, school-calendar-editor-v1.test.tsx e tests/student-portal/ui/settings/settings-values-v1.test.ts sem alteração de expectativas.

**Ganho**

Uma única fonte de fuso para as datas principais, sem mudança de comportamento hoje e sem divergência futura.

**Risco / cuidados da correção**

Muito baixo.

---

### MAN-071 · BAIXA · InfoV1 serve para tooltips com justificativas técnicas e detalhes internos de cálculo, contra a regra de textos #846

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/shared/info-v1.tsx:5-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/info-v1.tsx#L5-L14) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:16-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L16-L51)<br>[`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L65)<br>[`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:82-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L82-L85)<br>[`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:125-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L125-L128)<br>[`src/features/student-portal-admin/overview/student-overview-v1.tsx:183-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-overview-v1.tsx#L183-L186)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:261-264`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L261-L264)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:337`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L337)<br>[`src/features/student-portal-admin/settings/customized-settings-v1.tsx:86-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customized-settings-v1.tsx#L86-L90)<br>[`src/features/student-portal-admin/shared/admin-page-v1.css:55-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-page-v1.css#L55-L70) |

**Evidência**

`````tsx
info-v1.tsx:5-13 renderiza um ícone (i) com Tooltip de texto livre. Usos:
- overview/overview-dashboard-v1.tsx:82-85 'Acesso ativado é a configuração. Permitido agora considera também cadastro, bloqueio e calendário. Os grupos não devem ser somados.'
- overview/overview-dashboard-v1.tsx:125-128 '... Valores indisponíveis não são tratados como zero.'
- overview/student-overview-v1.tsx:183-186 'Situação do serviço e das tarefas automáticas, independente das permissões de cada aluno.'
- overview/overview-dashboard-v1.tsx:16-51 e 65: tooltips que só repetem o rótulo ('Alunos cadastrados' → 'Total de contas no recorte selecionado.'; 'Senha a redefinir' → 'Contas que precisam cadastrar uma nova senha.').
- settings/settings-editors-v1.tsx:261-264 e 337; settings/customized-settings-v1.tsx:86-90.
CSS dedicado em admin-page-v1.css:55-70 (.pa-info).
`````

**Problema**

AGENTS.md (regra #846) proíbe comentários explicativos, justificativas técnicas e detalhes internos de cálculo na interface, e diz explicitamente para não trocar um texto removido por 'tooltip'. Vários usos de InfoV1 são exatamente isso: regras internas de agregação ('os grupos não devem ser somados', 'valores indisponíveis não são tratados como zero') ou repetição do rótulo. Isso acrescenta botões focáveis e ruído visual no Painel sem ajudar a operação.

**Correção necessária (passo a passo, linha a linha)**

1. Remover InfoV1 dos usos sem valor operacional: overview-dashboard-v1.tsx:65 (e o 5º item `help` de cada tupla em `stats`, linhas 16-51, ajustando a desestruturação da linha 59 `[key, label, tone, Icon, help]` → `[key, label, tone, Icon]`), :82-85 e :125-128; student-overview-v1.tsx:183-186. Remover os imports de InfoV1 nesses arquivos (overview-dashboard-v1.tsx:13, student-overview-v1.tsx:3).
2. Revisar com o responsável os usos de configurações (settings-editors-v1.tsx:261-264 e 337, customized-settings-v1.tsx:86-90). Manter apenas os indispensáveis para executar a tarefa com segurança, como o aviso de que a lixeira não apaga notas ou auditoria (perda de dados).
3. Se não restar nenhum uso (`grep -rn "InfoV1" src`), apagar src/features/student-portal-admin/shared/info-v1.tsx e o bloco `.pa-info` em admin-page-v1.css:55-70.
4. Registrar a razão na issue/PR, não na tela.
Validação: npm run verify e revisão visual da Visão geral e das Configurações do Painel.

**Ganho**

Interface mais enxuta e conforme a regra do projeto. Menos elementos focáveis e menos texto para manter.

**Risco / cuidados da correção**

Baixo; depende de decisão de produto para os usos em Configurações.

---

### MAN-072 · BAIXA · Id da ficha restaurado do histórico usa regex própria em vez do validador de UUID de panel-hash

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/student-portal-admin-page.tsx:376-389`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L376-L389) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/shared/panel-hash-v1.ts:22-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/panel-hash-v1.ts#L22-L26)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:199-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L199-L202) |

**Evidência**

`````tsx
student-portal-admin-page.tsx:379-387
      const turma =
        typeof stored.turma === 'number' && Number.isSafeInteger(stored.turma) && stored.turma > 0
          ? stored.turma
          : null;
      const turno = PANEL_SHIFTS_V1.find((item) => item === stored.turno) ?? null;
      const ficha =
        typeof stored.ficha === 'string' && /^[0-9a-f-]{36}$/u.test(stored.ficha)
          ? stored.ficha
          : null;

shared/panel-hash-v1.ts:22-26
  const ACCOUNT_ID_V1 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
  export function panelHashAccountIdV1(key: string): string | null {
    const value = readPanelHashParamV1(key);
    return value && ACCOUNT_ID_V1.test(value) ? value.toLowerCase() : null;

A regra da turma também está repetida em page.tsx:199-202.
`````

**Problema**

O id da conta aberta na ficha é validado por duas regras. O parse do histórico (page.tsx:384-387) aceita qualquer sequência de 36 caracteres hexadecimais ou hífens e não normaliza maiúsculas. O leitor do endereço (panel-hash-v1.ts:22-26) exige o formato UUID e normaliza para minúsculas. Hoje isso não causa defeito observável: o history.state é escrito pelo próprio app (useHistoryStepV1, page.tsx:348-350) a partir de ids já válidos e minúsculos. Ainda assim, são duas regras para o mesmo dado, e a do histórico é mais frouxa. A regra 'inteiro seguro positivo' da turma também está repetida (page.tsx:199-202 e 379-382).

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal-admin/shared/panel-hash-v1.ts: exportar `export function panelAccountIdV1(value: unknown): string | null { return typeof value === 'string' && ACCOUNT_ID_V1.test(value) ? value.toLowerCase() : null; }` e reescrever panelHashAccountIdV1 como `return panelAccountIdV1(readPanelHashParamV1(key));`.
2) student-portal-admin-page.tsx:384-387. ANTES: `const ficha = typeof stored.ficha === 'string' && /^[0-9a-f-]{36}$/u.test(stored.ficha) ? stored.ficha : null;`. DEPOIS: `const ficha = panelAccountIdV1(stored.ficha);`. Ajustar o import de './shared/panel-hash-v1'.
3) Opcional: `const positiveIdV1 = (value: unknown) => (typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null);`, usado em page.tsx:199-202 (com `Number(readPanelHashParamV1('turma'))`) e em 379-382.
4) Validar com os testes que usam panel-hash e useHistoryStepV1 (grep em tests/ por 'panel-hash' e 'panel-scope') e `npm run verify`. O comportamento não muda para os ids que o app grava hoje.

**Ganho**

Uma única regra de validação para o mesmo dado, sem divergência entre recarga e navegação pelo histórico.

**Risco / cuidados da correção**

Nulo.

<details><summary>Notas da verificação</summary>

Verificador: As duas regras existem e divergem: `/^[0-9a-f-]{36}$/u` em student-portal-admin-page.tsx:384-387 e ACCOUNT_ID_V1 com toLowerCase em panel-hash-v1.ts:22-26. Mas o impacto descrito não se realiza. O valor validado em page.tsx:376-389 vem de window.history.state, escrito pelo próprio app (useHistoryStepV1, linhas 348-350) a partir de openedAccount.id. Esse id vem do servidor (UUID minúsculo do PostgreSQL) ou de panelHashAccountIdV1, que já normaliza. Não há caminho em que um id 'de 36 hífens' ou maiúsculo chegue ao parse, então recarregar a página e usar o botão Voltar não se comportam diferente hoje. Resta só uma limpeza de consistência, de ganho pequeno.

</details>

---

### MAN-073 · BAIXA · A tela de entrada reinterpreta as mensagens do fluxo comparando prefixos de texto em português (acoplamento frágil e textos duplicados)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-auth-v1.tsx:164-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L164-L216) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal/auth/auth-flow-v1.ts:28-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L28-L39)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L92)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:230`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L230)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L247)<br>[`tests/student-portal/ui/auth/auth-flow-v1.test.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/auth-flow-v1.test.ts#L28) |

**Evidência**

`````tsx
student-auth-v1.tsx:174 `if (message.startsWith('Muitas tentativas'))`, :180 `if (message === 'Acesso ao Portal fechado.')`, :182 `if (message.startsWith('O serviço de acesso'))`, :188 `if (message.startsWith('Não foi possível conectar'))`, :196/203/209 `if (message.startsWith('Não foi possível entrar') ...)`.
auth-flow-v1.ts:28-39 `failureMessage` gera exatamente esses textos ('Muitas tentativas. Aguarde antes de tentar novamente.', 'O serviço de acesso está temporariamente indisponível. Tente novamente.' etc.), que nunca são exibidos nos casos mapeados: AuthNoticeV1 (linhas 230-240) mostra notice.title/notice.text.
`````

**Problema**

O 'contrato' entre o fluxo e a tela é o texto em português. Se alguém corrigir uma frase em failureMessage (por exemplo trocar 'Muitas tentativas' por 'Tentativas demais'), o aviso cai silenciosamente no ramo padrão (`{ tone: 'info', title: message }`). Some o tom correto e o texto amigável, e nenhum erro de tipo avisa. Há também duas camadas de texto para o mesmo estado: o fluxo escreve frases que só servem de chave, e a tela escreve as frases exibidas.

**Correção necessária (passo a passo, linha a linha)**

1. auth-flow-v1.ts:14-22: em StudentAuthStateV1, trocar `message?: string` por `notice?: 'rate-limited' | 'access-closed' | 'unavailable' | 'network' | 'wrong' | 'create-failed' | 'expired' | 'qr-replaced'`.
2. auth-flow-v1.ts:28-39: renomear failureMessage para `failureNoticeV1(error, attemptedStep)`, que devolve o código ('rate-limited', 'access-closed', 'unavailable', 'network', 'create-failed' quando attemptedStep==='create', senão 'wrong'). Ajustar emit/reset nas linhas 68-72, 92 ('expired'), 117, 230 ('qr-replaced'), 237 e 247 ('expired').
3. student-auth-v1.tsx:169-216: `noticeOfV1(notice, step)` vira um switch sobre o código. Os textos dos casos hoje não mapeados ('Não foi possível concluir o acesso. Leia o QR novamente.', 'O prazo para criar a senha terminou...', 'Não foi possível usar este QR...') passam para essa função. O invalidQr (linha 665) vira o código 'invalid-qr'.
4. student-auth-v1.tsx:489: `state.message && ...` → `state.notice && ...`.
5. Testes: tests/student-portal/ui/auth/auth-flow-v1.test.ts:28, 89, 211 e 226-233 passam a verificar `notice`. student-auth-v1.test.ts continua verificando o texto exibido ('Cartão não reconhecido').
Validação: npm run verify, mais os dois arquivos de teste de auth.

**Ganho**

Remove a duplicação de textos e torna a correspondência verificada pelo TypeScript. Uma mudança de redação não quebra mais o aviso.

**Risco / cuidados da correção**

Baixo, restrito ao fluxo de entrada do Portal e aos seus testes.

---

### MAN-074 · BAIXA · Etapa de verificação do Portal repete a explicação: nota 'Não é um erro' redundante com RiskIntroV1 (#846)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-auth-v1.tsx:530-538`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L530-L538) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal/auth/student-auth-v1.tsx:586-599`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L586-L599)<br>[`src/features/student-portal/auth/student-auth-v1.css:634-642`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css#L634-L642)<br>[`src/features/student-portal/auth/student-auth-v1.css:717-721`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css#L717-L721) |

**Evidência**

`````tsx
student-auth-v1.tsx:530-538:
      {state.step === 'risk' ? (
        <p className="pa-risk-note">
          <Info size={15} aria-hidden="true" />
          <span>
            Essa verificação aparece de vez em quando, por exemplo depois de várias tentativas ou
            numa conexão nova. Não é um erro.
          </span>
        </p>
      ) : null}
Na mesma etapa: eyebrow 'Só um instante' (linha 548), título 'Verificação rápida' (555) e RiskIntroV1 (593-596): 'Para proteger sua conta, precisamos confirmar que é você mesmo usando o portal. Leva só alguns segundos.'
`````

**Problema**

A etapa 'risk' tem quatro camadas de texto para o mesmo fato. A nota final é justificativa do comportamento do sistema (quando a verificação aparece e por quê), o tipo de texto que a regra #846 manda deixar fora da tela, e repete o que RiskIntroV1 já diz. Num celular, ela empurra o botão para baixo sem acrescentar ação.

**Correção necessária (passo a passo, linha a linha)**

1. student-auth-v1.tsx: remover as linhas 530-538. O import `Info` (linha 17) continua necessário por NOTICE_ICONS_V1 (linha 223).
2. student-auth-v1.css: remover `.pa-auth-card .pa-risk-note {...}` (634-638), `.pa-risk-note svg {...}` (639-642) e o seletor `.pa-auth-card .pa-risk-note,` da linha 718.
3. `grep -rn "pa-risk-note\|Não é um erro" src tests` deve ficar vazio (hoje nenhum teste usa).
Validação: npm run verify, mais o teste tests/student-portal/ui/auth/student-auth-v1.test.ts.

**Ganho**

Etapa de verificação mais curta e conforme a regra de textos mínimos.

**Risco / cuidados da correção**

Muito baixo.

---

### MAN-075 · BAIXA · Widget Turnstile repete literais de contrato do servidor (hostname e action) e deixa o temporizador de 120 s ativo após falha ou expiração

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/turnstile-widget-v1.tsx:29-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/turnstile-widget-v1.tsx#L29-L69) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`server/student-portal/auth/turnstile-v1.ts:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L8)<br>[`server/student-portal/auth/turnstile-v1.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L74)<br>[`server/student-portal/runtime/http-v1.ts:81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L81)<br>[`server/student-portal/runtime/http-v1.ts:119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L119)<br>[`shared/student-portal-contracts/core-v1.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/core-v1.ts#L4) |

**Evidência**

`````tsx
41         action: 'student_portal_auth',
68   const timer = setTimeout(fail, 120000);
69   if (!sitekey || location.hostname !== 'aluno.escolaieda.com') fail();
29   const fail = () => {
30     if (!disposed) callbacks.unavailable();

Servidor: server/student-portal/auth/turnstile-v1.ts:8 `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';` e 74 `result.hostname === 'aluno.escolaieda.com' && result.action === TURNSTILE_ACTION_V1`. Contrato compartilhado já existente: shared/student-portal-contracts/core-v1.ts:4 `export const PORTAL_ORIGIN_V1 = 'https://aluno.escolaieda.com';`.
`````

**Problema**

O servidor só aceita um token cujo `hostname` seja 'aluno.escolaieda.com' e cujo `action` seja TURNSTILE_ACTION_V1 (server/student-portal/auth/turnstile-v1.ts:8 e 74). O cliente repete esses valores como literais soltos: `action: 'student_portal_auth'` (41) e `location.hostname !== 'aluno.escolaieda.com'` (69). Se um lado mudar sem o outro, todo login com verificação de risco passa a falhar com "A verificação de segurança está indisponível.", sem erro de compilação. Já existe `PORTAL_ORIGIN_V1` no contrato compartilhado (shared/student-portal-contracts/core-v1.ts:4), usado inclusive por auth-v1.ts:29. O mesmo literal de origem aparece ainda em server/student-portal/runtime/http-v1.ts:81 e 119. TURNSTILE_ACTION_V1 também é importado pelos testes (tests/student-portal/auth/turnstile-v1.test.ts:4, 14, 26 e 73). Além disso, `const timer = setTimeout(fail, 120000)` (68) só é cancelado no `callback` de token (50) e no cleanup (81). Quando `fail()` roda pelo hostname (69), pela falha do script (76) ou pelo `error-callback`, ou quando o `timeout-callback` chama `callbacks.expired()` (59-61), o temporizador continua ativo e, ao vencer, chama `callbacks.unavailable()`. No caso do timeout, isso troca a orientação correta "A verificação terminou. Faça uma nova verificação." por "A verificação de segurança está indisponível.", além de repetir onToken(null).

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-portal-contracts/auth-v1.ts, contrato já compartilhado entre cliente e servidor: acrescentar `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';`.
2) server/student-portal/auth/turnstile-v1.ts:8: ANTES `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';`; DEPOIS `import { TURNSTILE_ACTION_V1 } from '../../../shared/student-portal-contracts/auth-v1';` e `export { TURNSTILE_ACTION_V1 };`. A reexportação mantém o import de tests/student-portal/auth/turnstile-v1.test.ts:4. Linha 74: ANTES `result.hostname === 'aluno.escolaieda.com'`; DEPOIS `result.hostname === PORTAL_HOSTNAME_V1`, com `const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;` no topo do módulo e PORTAL_ORIGIN_V1 importado de core-v1.
3) turnstile-widget-v1.tsx: importar `PORTAL_ORIGIN_V1` de core-v1 e `TURNSTILE_ACTION_V1` de auth-v1, e declarar `const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;`. Linha 41: ANTES `action: 'student_portal_auth',`; DEPOIS `action: TURNSTILE_ACTION_V1,`. Linha 69: ANTES `location.hostname !== 'aluno.escolaieda.com'`; DEPOIS `location.hostname !== PORTAL_HOSTNAME_V1`.
4) Temporizador: declarar `let timer: ReturnType<typeof setTimeout> | undefined;` antes de `fail` (linha 29), com `const fail = () => { clearTimeout(timer); if (!disposed) callbacks.unavailable(); };`. No 'expired-callback' e no 'timeout-callback' (56-61), chamar `clearTimeout(timer)` antes de `callbacks.expired()`. Na linha 68: `timer = setTimeout(fail, 120_000);`. O `clearTimeout(timer)` do token (50) e do cleanup (81) continua.
5) Opcional: em server/student-portal/runtime/http-v1.ts:81 e 119, trocar `origin !== 'https://aluno.escolaieda.com'` por `origin !== PORTAL_ORIGIN_V1`.
6) Validar com `npx vitest run tests/student-portal/auth/turnstile-v1.test.ts tests/student-portal/ui/auth/student-auth-v1.test.ts` (este monta StudentRiskWidgetV1) e depois `npm run verify`. Os valores não mudam, então não há impacto em CSP, configuração Cloudflare ou sitekey.

**Ganho**

Elimina a classe de falha "login quebrado por divergência de literal" entre cliente e servidor e evita callbacks duplicados após falha.

**Risco / cuidados da correção**

Muito baixo: os valores não mudam, só passam a vir de uma fonte única.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação de literais é real. O cliente usa 'student_portal_auth' (turnstile-widget-v1.tsx:41) e 'aluno.escolaieda.com' (69), e o servidor confere esses mesmos valores (turnstile-v1.ts:8 e 74), sem fonte comum, embora PORTAL_ORIGIN_V1 já exista em shared/student-portal-contracts/core-v1.ts:4. O temporizador de 120 s também continua ativo depois de fail(). Duas correções no texto do achado: (1) TURNSTILE_ACTION_V1 não é usado só no próprio arquivo; tests/student-portal/auth/turnstile-v1.test.ts:4, 14, 26 e 73 o importam do servidor, e por isso a reexportação proposta é necessária. (2) O efeito do temporizador não é só repetir callbacks. Se o 'timeout-callback' ocorrer antes de 120 s da montagem, a mensagem "A verificação terminou. Faça uma nova verificação." é trocada depois por "A verificação de segurança está indisponível.", que é uma orientação errada. Severidade baixa mantida.

</details>

---

### MAN-076 · BAIXA · redesign-v3.css.d.ts declara um export default inexistente (CSS é importado só por efeito colateral)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css.d.ts#L1-L2) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/gradebook/import/frequency-panel-v2.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.css.d.ts#L1-L2)<br>[`src/features/student-portal-admin/shared/admin-page-v1.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-page-v1.css.d.ts#L1-L2)<br>[`src/features/student-portal-admin/overview/student-operations-v1.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-operations-v1.css.d.ts#L1-L2) |

**Evidência**

`````ts
redesign-v3.css.d.ts:1-2
declare const styles: { readonly [key: string]: string };
export default styles;
O arquivo é importado apenas como efeito colateral (portal-pages-v3.tsx:17 `import './redesign-v3.css';`), não é CSS Module (nome sem `.module.css`), e o par do mesmo lote portal-notices-v1.css.d.ts:1-2 usa `/** CSS side-effect module ... */ export {};` — padrão seguido por student-shell-v1.css.d.ts, student-grades-v1.css.d.ts etc.
`````

**Problema**

A declaração de tipos promete `import styles from './redesign-v3.css'` com um mapa de classes, o que não existe em tempo de execução (o Vite não gera mapa para CSS comum). Um uso futuro compilaria sem erro e quebraria silenciosamente (classes `undefined`). É uma divergência entre tipo e runtime.

**Correção necessária (passo a passo, linha a linha)**

Substituir o conteúdo de src/features/student-portal/redesign/redesign-v3.css.d.ts por:
/** CSS side-effect module shared by browser builds and the server test typecheck. */
export {};
Conferir com Grep que não há `import ... from './redesign-v3.css'` com default (hoje não há). O mesmo padrão incorreto existe em src/features/gradebook/import/frequency-panel-v2.css.d.ts, src/features/student-portal-admin/shared/admin-page-v1.css.d.ts, student-avatar-v1.css.d.ts, credentials/student-credentials-v1.css.d.ts e overview/student-operations-v1.css.d.ts — verificar em cada um se o CSS é importado só por efeito colateral antes de trocar.
Validação: `npx tsc -p <tsconfig do servidor/testes> --noEmit` (o typecheck citado no comentário) e `npm run verify` no head final.

**Ganho**

Tipos fiéis ao runtime, evitando erros silenciosos de classes indefinidas.

**Risco / cuidados da correção**

Nulo se nenhum import default existir (confirmado por Grep).

---

### MAN-077 · BAIXA · Aviso 'Sem aula hoje' aparece duas vezes na mesma tela do Horário

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/schedule-page-v3.tsx:1069-1070`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1069-L1070) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/redesign/schedule-page-v3.tsx:924`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L924)<br>[`src/features/student-portal/redesign/schedule-page-v3.tsx:1131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1131)<br>[`tests/student-portal/ui/redesign/schedule-page-v3.test.tsx:192-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/schedule-page-v3.test.tsx#L192-L207) |

**Evidência**

`````tsx
schedule-page-v3.tsx:1069-1070
          {/* Today without school: why (ADM calendar). Otherwise the lesson going on now. */}
          {todayOff ? <DayOffV3 day={todayOff} today /> : null}
E, para o mesmo dia, no painel do celular (924): `{dayOff ? <DayOffV3 day={dayOff} today={isToday(weekday)} /> : null}` e na coluna do computador (1131): `{dayOff ? <DayOffV3 day={dayOff} today={isToday(day.weekday)} /> : null}`.
O teste confirma a duplicidade: tests/student-portal/ui/redesign/schedule-page-v3.test.tsx:198 `expect(screen.getAllByText('Sem aula hoje')[0]).toBeTruthy();`
`````

**Problema**

Num dia útil marcado como feriado/recesso no calendário do ADM, `todayOff` é exibido no topo e o painel do dia de hoje (que é o painel aberto por padrão no celular, `shown` = hoje) exibe o mesmo alerta 'Sem aula hoje' + 'Feriado · …' logo abaixo dos chips; no computador, o alerta do topo repete o da coluna de hoje. Com duas turmas (regular + integral), o alerta do painel ainda se repete por turma. Isso contraria a regra #846 (não repetir textos/avisos na interface): o motivo já está junto do horário esmaecido daquele dia.

**Correção necessária (passo a passo, linha a linha)**

1. schedule-page-v3.tsx:1069-1070 — remover as duas linhas (comentário e `{todayOff ? <DayOffV3 day={todayOff} today /> : null}`). Manter a variável `todayOff` (1049), que continua necessária em `lessonsToday` (1051).
   Alternativa equivalente, se a responsável preferir o aviso no topo: manter 1070 e, em 924 e 1131, trocar `dayOff ?` por `dayOff && !isToday(weekday) ?` / `dayOff && !isToday(day.weekday) ?`.
2. Teste: em tests/student-portal/ui/redesign/schedule-page-v3.test.tsx:198-199, trocar `getAllByText(...)[0]` por uma verificação de contagem (ex.: no painel do celular, `within(screen.getByRole('list', { name: 'Aulas de segunda-feira' }).parentElement!)` contém exatamente um 'Sem aula hoje'), garantindo que a duplicação não volte.
Validação: `npx vitest run tests/student-portal/ui/redesign/schedule-page-v3.test.tsx` e conferência visual num feriado (ex.: relógio do preview em 2026-10-12).

**Ganho**

Tela mais limpa e alinhada à regra #846; menos elementos renderizados por segundo.

**Risco / cuidados da correção**

Baixo; apenas remoção de um alerta repetido.

---

### MAN-078 · BAIXA · 'Meta do ano' e a faixa 'Mín.' do Boletim adivinham no navegador o mínimo de aprovação com constantes fixas (60/30/30/40) e heurísticas, em vez de receber o mínimo oficial

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/annual-goal-v1.tsx:8-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L8-L77) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:63-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L63-L92)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:811-827`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L811-L827)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:213-214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L213-L214)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:392-395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L392-L395)<br>[`server/gradebook/application/import/relational-import-writer.ts:623`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L623) |

**Evidência**

`````tsx
8  /* Meta do ano (2º trimestre only). Same rule as the gradebook engine
9   * (resolve-simplified-academic-engine-v1): a subject is approved directly when T1 + T2 + T3 reach
10  * 60 of 100 (30 + 30 + 40). ...
14 const ANNUAL_MINIMUM_MILLI_V1 = 60_000;
15 const TERM_MAXIMUM_MILLI_V1 = { T1: 30_000, T2: 30_000, T3: 40_000 } as const;
22 const agreesWithAnnualMinimumV1 = (mark: ScoreMarkV1) =>
...
25   mark.value * 100_000 >= mark.maximum * ANNUAL_MINIMUM_MILLI_V1 - 1e-6 === mark.meetsMinimum;
...
69   const neededMilli = ANNUAL_MINIMUM_MILLI_V1 - soFarMilli;

student-workspace-v1.tsx:69  const TERM_VALUE_V1 = { T1: 30, T2: 30, T3: 40 };
student-workspace-v1.tsx:811 const METER_MINIMUM_PERCENT_V1 = 60;
Motor: resolve-simplified-academic-engine-v1.ts:395  recoveryRequired && term.roundedMilli * 5 < term.termMaximumMilli * 3
relational-import-writer.ts:623  INSERT INTO gradebook.ano_letivo (ano, minimo_aprovacao, max_componentes_conselho) VALUES ($1, 60000, 2)
`````

**Problema**

O mínimo de aprovação é dado do BN (gradebook.ano_letivo.minimo_aprovacao, lido em academic-reader-v1.ts como `minimum`). Mesmo assim, o bundle do Portal o reconstrói com constantes e heurísticas:
- annual-goal-v1.tsx:14-15 fixa `ANNUAL_MINIMUM_MILLI_V1 = 60_000` e `TERM_MAXIMUM_MILLI_V1 = { T1: 30_000, T2: 30_000, T3: 40_000 }`. agreesWithAnnualMinimumV1 (22-25) tenta detectar outro mínimo comparando `meetsMinimum` com 60% e esconde a meta se discordar;
- student-workspace-v1.tsx:69 (TERM_VALUE_V1), 84-92 (agreesWithSixtyPercentV1/minimumIsSixtyPercentV1) e 811 (METER_MINIMUM_PERCENT_V1 = 60) repetem a mesma adivinhação para 'Mín. 18 · Máx. 30'.
A heurística só detecta outro mínimo quando alguma nota cai na faixa entre os dois mínimos. O código de guarda existe para uma configurabilidade que não existe de ponta a ponta: o único escritor grava 60000 (relational-import-writer.ts:623) e nenhuma operação altera minimo_aprovacao. O resultado é um cálculo da regra de aprovação na interface, que o AGENTS.md proíbe ('Interface ... não criam cálculos concorrentes'), mais 25 a 30 linhas de heurística. O uso das notas publicadas (am1/am2) para a meta é correto e deve ser mantido: o card só pode usar o que está na tela (spec R1/D3). Hoje não há resultado errado.

**Correção necessária (passo a passo, linha a linha)**

1) Abrir issue [BN][CONTRATO], porque o Self é contrato compartilhado. Em shared/student-portal-contracts/self-v1.ts (perfil), acrescentar o campo opcional `minimumApprovalMilli: z.number().int().positive().optional()`, com o mesmo campo no contrato interno shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts (profile).
2) server/student-portal/academic/academic-reader-v1.ts: incluir `minimumApprovalMilli: minimum` no profile montado pelo leitor e projetá-lo em academicToSelfV1 (linhas 246-301). Não usar terms[].roundedMilli: a meta continua somando só as notas publicadas e exibidas (periods[].final).
3) src/features/student-portal/workspace/annual-goal-v1.tsx: remover ANNUAL_MINIMUM_MILLI_V1 (14) e agreesWithAnnualMinimumV1 (16-25). annualGoalV1 recebe `profile.minimumApprovalMilli` (devolve null se ausente, compatível com servidor antigo durante o deploy) e calcula `neededMilli = profile.minimumApprovalMilli - soFarMilli` (linha 69). Acrescentar 'minimumApprovalMilli' ao Pick da assinatura (linha 50).
4) src/features/student-portal/workspace/student-workspace-v1.tsx: remover agreesWithSixtyPercentV1/minimumIsSixtyPercentV1 (84-92) e METER_MINIMUM_PERCENT_V1 (811). O 'Mín.' passa a `maximum * minimumApprovalMilli / 100_000` com o valor do perfil e é ocultado se o campo vier ausente.
5) TERM_VALUE_V1 (69) e TERM_MAXIMUM_MILLI_V1 podem ficar como fallback de exibição do máximo, que já vem em cada nota (`final.maximum`).
6) Testes: em tests/student-portal/ui, cobrir o card da meta e 'Mín. 18 · Máx. 30' com minimumApprovalMilli = 60000 (mesmo resultado de hoje) e sem o campo (card oculto). Em tests/student-portal/academic, conferir que o Self carrega o mínimo do ano. Validar com `npx vitest run` desses dois arquivos.

**Ganho**

Remove a cópia da regra acadêmica do navegador e as heurísticas que tentam adivinhar o mínimo; a meta passa a seguir exatamente o motor.

**Risco / cuidados da correção**

Baixo; exige mudança de contrato do Self (campo opcional, compatível).

<details><summary>Notas da verificação</summary>

Verificador: Real: a 'Meta do ano' replica no navegador a regra de aprovação direta com constantes fixas (annual-goal-v1.tsx:14-15) e heurísticas para adivinhar o mínimo (22-25; student-workspace-v1.tsx:84-92, 69 e 811). Isso contraria a regra do AGENTS.md de que a interface não cria cálculos concorrentes. Partes do achado, porém, estão erradas: (a) o cenário com minimo_aprovacao = 50000 não ocorre, porque o único escritor grava 60000 (relational-import-writer.ts:623) e nenhum UPDATE altera minimo_aprovacao (assessment-names-v1.ts:71 só muda nomes); (b) somar os AM publicados é intencional e obrigatório, pois o card só pode usar notas exibidas (comentário das linhas 10-12; spec R1/D3). A 'Opção A' com terms[].roundedMilli do motor usaria revisões não aprovadas e parciais ocultas e poderia divergir das notas da tela, exatamente o que sourceAgrees (academic-reader-v1.ts:486-492) checa. Por isso é insegura. (c) Os limiares 3/5 da PARA e da recuperação por trimestre são regra institucional (BN-DEC-035), não uma inconsistência. A correção foi reescrita para só enviar o mínimo oficial no Self e eliminar as heurísticas.

</details>

---

### MAN-079 · BAIXA · subjectInSentenceV1 põe preposições e conjunções em maiúscula ("Produção De Texto", "Etica E Cidadania")

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/annual-goal-v1.tsx:81-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L81-L93) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C39 |
| Outros locais | [`tests/student-portal/ui/workspace/annual-goal-v1.test.ts:121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/workspace/annual-goal-v1.test.ts#L121)<br>[`src/student-portal/demo-data-v3.ts:356`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L356) |

**Evidência**

`````tsx
85: export function subjectInSentenceV1(label: string): string {
86:   if (label !== label.toLocaleUpperCase('pt-BR')) return label;
87:   return label
88:     .toLocaleLowerCase('pt-BR')
89:     .replace(
90:       /(^|[\s.(/-])(\p{L})/gu,
91:       (_, before: string, letter: string) => before + letter.toLocaleUpperCase('pt-BR'),
107: goalText = `... o que você precisa no 3º trimestre para fechar o ano em ${subjectInSentenceV1(subjectLabel)}.`;
`````

**Problema**

A função põe em maiúscula a primeira letra de toda palavra, inclusive conectivos. Executei a mesma expressão: 'PRODUÇÃO DE TEXTO' vira 'Produção De Texto', 'ETICA E CIDADANIA' vira 'Etica E Cidadania' e 'HISTÓRIA DA BAHIA' vira 'História Da Bahia'. Rótulos com conectivos existem nos dados de demonstração modelados nas disciplinas reais (src/student-portal/portal-demo-app-v1.tsx:502 e src/student-portal/demo-data-v3.ts:356). Assim, a frase da Meta do ano mostra ao aluno uma grafia incorreta em pt-BR. Os testes (annual-goal-v1.test.ts:124-127) só cobrem nomes de uma ou duas palavras sem conectivo.

**Correção necessária (passo a passo, linha a linha)**

Em annual-goal-v1.tsx:85-93, manter os conectivos em minúscula, exceto no início:
ANTES: `.replace(/(^|[\s.(/-])(\p{L})/gu, (_, before: string, letter: string) => before + letter.toLocaleUpperCase('pt-BR'))`
DEPOIS:
```ts
const CONNECTIVES_V1 = new Set(['a','à','ao','aos','as','às','com','da','das','de','do','dos','e','em','na','nas','no','nos','o','os','ou','para','por']);
...
.replace(/(^|[\s.(/-])(\p{L}+)/gu, (match: string, before: string, word: string, offset: number) =>
  offset > 0 && CONNECTIVES_V1.has(word)
    ? match
    : before + word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1),
)
```
Acrescentar em tests/student-portal/ui/workspace/annual-goal-v1.test.ts (bloco das linhas 120-129): `expect(subjectInSentenceV1('PRODUÇÃO DE TEXTO')).toBe('Produção de Texto')` e `expect(subjectInSentenceV1('ETICA E CIDADANIA')).toBe('Etica e Cidadania')`, mantendo os casos atuais ('Ed. Física' continua igual). Validar rodando só esse arquivo de teste.

**Ganho**

A frase da Meta do ano passa a mostrar o nome da disciplina com a grafia correta em pt-BR.

**Risco / cuidados da correção**

Baixo: muda só a apresentação do nome dentro da frase.

---

### MAN-080 · BAIXA · Rótulos 'mínimo X' do medidor e 'selo' no cabeçalho do trimestre com contraste abaixo de 4,5:1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:2024-2035`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2024-L2035) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:829-848`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L829-L848)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2259-2263`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2259-L2263) |

**Evidência**

`````css
2024 .pa-score-meter-minimum-label {
2025   position: absolute;
2026   top: calc(100% + 0.2rem);
2027   color: var(--pa-head-ink, #0f2747);
2028   font-size: 0.55rem;
2029   font-weight: 650;
...
2032   opacity: 0.6;
...
2045 .pa-score-head--brilliant .pa-score-meter-value,
2046 .pa-score-head--brilliant .pa-score-meter-minimum-label {
2047   color: #854f0b;
...
1975 .pa-status-seal {
...
1979   color: #a2620f;
1980   font-size: 0.48em;
`````

**Problema**

O texto visível "mínimo 18,0" sob o medidor (TSX 843–848) tem 0,55rem (~8,8 px) com `opacity: 0.6`. Contrastes calculados pela fórmula WCAG sobre o fundo real do cabeçalho (`--pa-head-fill`): acima do mínimo, #0c447c a 60% sobre #eaf3fc = 3,22:1; abaixo do mínimo, #791f1f a 60% sobre #fcefef = 3,44:1; Brilhante, #854f0b a 60% sobre o dourado (#fff3d6/#fde9b5/#fac775) = 2,66/2,55/2,24:1. O "selo" (1975–1984), #a2620f sobre o mesmo dourado, fica em 4,44/4,08/3,14:1. A WCAG 1.4.3 exige 4,5:1 para texto pequeno, e o próprio arquivo registra metas AA (linhas 266–267 e 282–283). O aria-label do medidor (TSX 832) atende leitores de tela, mas quem tem baixa visão lê o texto visível. Em segundo plano, #854f0b (2047 e 2259–2263) cai a 4,32:1 na parada #fac775 do gradiente.

**Correção necessária (passo a passo, linha a linha)**

1) 2027–2032. ANTES: `color: var(--pa-head-ink, #0f2747); ... opacity: 0.6;` DEPOIS: `color: var(--pa-head-soft, #475569);` e apagar `opacity: 0.6;` (linha 2032). Ficam #185fa5 sobre #eaf3fc = 5,82:1 e #a32d2d sobre #fcefef = 6,31:1, mantendo a hierarquia pelo tamanho e pela cor mais suave.
2) 2047: `color: #854f0b;` → `color: #7a4a0a;` (≥ 4,80:1 em todas as paradas douradas). Aplicar a mesma troca em 2262 (rótulo, legenda da nota e tendência do cabeçalho Brilhante).
3) 1979: `color: #a2620f;` → `color: #7a4a0a;`.
Nada muda em TSX, testes ou contratos.
Validação: medir com o seletor de contraste do DevTools ou com o axe na tela Disciplina para cada faixa (acima, abaixo e Brilhante, com o gradiente em movimento).

**Ganho**

Texto informativo legível para quem tem baixa visão (WCAG 1.4.3 AA), mantendo o visual.

**Risco / cuidados da correção**

Visual leve: o rótulo fica um pouco mais escuro. Validar com o responsável.

---

### MAN-081 · BAIXA · Descrições lidas por leitor de tela no Banco expõem detalhes internos e duplicam o catálogo de notesSections

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-shell.tsx:24-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L24-L62) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/notes-module.ts:35-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-module.ts#L35-L85)<br>[`tests/gradebook/centers-retirement-v1.test.tsx:41-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/centers-retirement-v1.test.tsx#L41-L43) |

**Evidência**

`````tsx
28:     description: 'Importe e reconheça planilhas sem persistir dados acadêmicos no navegador.',
33:     description: 'Explore as lentes oficiais de desempenho sem recalcular resultados na interface.',
39:       'Abra a fila oficial, registre decisões humanas e feche a turma institucionalmente.',
45:       'Entenda pendências atuais da fonte e as ações sugeridas, sem correção automática.',
60:     description: 'Administre com segurança o ciclo de vida dos anos letivos materializados.',
...
400:         <p className="sr-only">{surface.description}</p>

src/platform/notes-module.ts:35-85 (mesmas 7 seções com outros textos):
39:     description: 'Importar e reconhecer planilhas de notas XLSB, XLSX e XLS.',
81:     description: 'Administrar o ciclo de vida dos anos letivos do Banco de Notas.',
`````

**Problema**

Cada painel do Banco começa com um parágrafo sr-only (linha 400) que o leitor de tela anuncia ao entrar na área. Os textos são notas de implementação ('sem persistir dados acadêmicos no navegador', 'sem recalcular resultados na interface', 'anos letivos materializados', 'sem correção automática'), exatamente o tipo de detalhe interno que a regra #846 (AGENTS.md, 'Textos nas interfaces') manda manter fora das telas. O nome do painel já vem do rótulo da área.

Além disso, GRADEBOOK_WORKSPACE_SURFACES repete id/rótulo/descrição das mesmas sete seções que notes-module.ts:notesSections, com textos diferentes ('Importação' × 'Importação manual', descrições distintas). Um teste (centers-retirement-v1.test.tsx:41-43) só garante que os ids coincidem. Nenhum teste lê essas descrições (grep confirma).

**Correção necessária (passo a passo, linha a linha)**

1) gradebook-workspace-shell.tsx:24-62: remover o campo `description` de todos os itens, deixando `{ id, label }`.
2) Linha 400: apagar `<p className="sr-only">{surface.description}</p>`.
3) (Opcional, menos duplicação) Derivar ids e rótulos de notesSections: `export const GRADEBOOK_WORKSPACE_SURFACES = notesSections.map(({ id, label }) => ({ id, label: id === defaultNotesSectionId ? 'Importação' : label }))`. Isso exige tipar `id` em notes-module.ts como união literal (`as const satisfies NotesSection[]`) para manter GradebookWorkspaceSurfaceId. Se fizer, o teste centers-retirement-v1.test.tsx:41-43 vira redundante e pode ser simplificado.
4) Conferir com `grep -rn "description" src/platform/gradebook-workspace-shell.tsx` que não sobra uso.
Validação: com leitor de tela (NVDA/VoiceOver), abrir #/banco-de-notas?area=audit e conferir que só o rótulo da área é anunciado.

**Ganho**

Cumpre a regra #846, tira jargão técnico do que o leitor de tela anuncia e elimina 15 linhas de textos paralelos ao catálogo oficial de seções.

**Risco / cuidados da correção**

Muito baixo; não há teste nem consumidor desses textos.

---
